"""Offline RGBA parity and submission counts. Invoke via tide-cull.mjs."""
import base64
import hashlib
from importlib.metadata import version
import json
import os
from pathlib import Path
import platform
import sys
from playwright.sync_api import sync_playwright

WIDTH, HEIGHT = 480, 270
VIEWS = [
    dict(eye=[0, 1.6, 0], yaw=0, pitch=0),
    dict(eye=[2, 1.6, -6], yaw=1.23, pitch=-.2, mask=7, elapsed=4.2),
    dict(eye=[0, 18, -180], yaw=0, pitch=0, flight=True, mask=7),
    dict(eye=[2, 15, -385], yaw=.35, pitch=-.15, flight=True, mask=7, bank=.24),
    dict(eye=[0, 1.58, 19], yaw=0, pitch=.045, tide=True),
    dict(eye=[-18, 1.58, 8], yaw=.9, pitch=.3, tide=True, mask=3, pearls=5),
    dict(eye=[0, 1.58, -18], yaw=1.7, pitch=.32, tide=True, mask=7, pearls=15),
    dict(eye=[21, 1.58, -15], yaw=3.5, pitch=-.35, tide=True, mask=6, pearls=9),
    *[dict(eye=[0, 1.58, -8], yaw=yaw, pitch=.25, tide=True)
      for yaw in (-1.2, -.6, 0, .6, 1.2)],
]
DRAW = """([state,time,w,h])=>{
    // Enter the race so both references start with the same lantern transforms.
    if (state.tide && !eden.state().tide) eden.tide();
    const info=eden.draw(state,time,w,h);
    const gl=document.querySelector("canvas").getContext("webgl2");
    const data=new Uint8Array(w*h*4);
    gl.readPixels(0,0,w,h,gl.RGBA,gl.UNSIGNED_BYTE,data);
    let str="";
    for(let j=0;j<data.length;j+=8192)
      str+=String.fromCharCode(...data.subarray(j,j+8192));
    return {...info,bytes:btoa(str),readError:gl.getError(),
      buffer:[gl.drawingBufferWidth,gl.drawingBufferHeight],
      multiDraw:!!gl.getExtension("WEBGL_multi_draw")};
}"""


def capture(browser, directory, mode):
    errors = []
    page = browser.new_page(viewport=dict(width=WIDTH, height=HEIGHT), offline=True)
    page.on("pageerror", lambda exc: errors.append(str(exc)))
    page.goto((directory / (mode + ".html")).as_uri() + "#test")
    rows = []
    for index, state in enumerate(VIEWS):
        # The old shader bounds predate Tidefall. Never score that combination.
        if mode == "prior" and state.get("tide"):
            break
        time = 1 + index * 5
        row = page.evaluate(DRAW, [state, time, WIDTH, HEIGHT])
        pixels = base64.b64decode(row.pop("bytes"), validate=True)
        if (errors or row["error"] or row["readError"] or
                row["buffer"] != [WIDTH, HEIGHT] or
                len(pixels) != WIDTH * HEIGHT * 4 or len(set(pixels)) < 8 or
                not 0 < row["submitted"] <= row["triangles"] or
                not 0 < row["reflected"] <= row["triangles"]):
            raise RuntimeError((mode, index, row, errors))
        row.update(view=index, time=time, rgbaSha256=hashlib.sha256(pixels).hexdigest())
        rows.append(row)
        print(mode, index, row["submitted"], row["reflected"], row["rgbaSha256"][:12], flush=True)
    page.close()
    return rows


def totals(rows):
    main = sum(r["submitted"] for r in rows)
    mirror = sum(r["reflected"] for r in rows)
    return dict(main=main, mirror=mirror, combined=main + mirror)


def run(directory):
    report = json.loads((directory / "builds.json").read_text())
    flags = ["--enable-unsafe-swiftshader", "--use-gl=angle", "--use-angle=swiftshader"]
    with sync_playwright() as playwright:
        browser = playwright.chromium.launch(executable_path=os.getenv("CHROME"), args=flags)
        report.update(
            python=platform.python_version(), playwright=version("playwright"),
            chromium=browser.version, flags=flags, viewport=[WIDTH, HEIGHT], views=VIEWS,
            scope="Same renderer, prior visibility module on classic views only. "
                  "Full submits every scene triangle in main and mirror passes. "
                  "Hashes cover final RGBA output. Counts exclude shadows, sky, water "
                  "and post. No timing or hardware performance inference.",
        )
        results = {mode: capture(browser, directory, mode)
                   for mode in ("prior", "candidate", "full")}
        browser.close()

    failures = []
    for i, full in enumerate(results["full"]):
        if full["submitted"] != full["triangles"] or full["reflected"] != full["triangles"]:
            failures.append(f"reference did not submit all triangles at {i}")
        for mode in ("candidate", "prior"):
            if mode == "prior" and VIEWS[i].get("tide"):
                continue
            for field in ("rgbaSha256", "triangles", "meshBytes", "multiDraw"):
                if results[mode][i][field] != full[field]:
                    failures.append(f"{mode} {field} mismatch at {i}")

    summary = {}
    for name, start, end, reference in (
        ("grove", 0, 2, "prior"), ("flight", 2, 4, "prior"),
        ("tidefall", 4, len(VIEWS), "full")
    ):
        before = totals(results[reference][start:end])
        after = totals(results["candidate"][start:end])
        summary[name] = {reference: before, "candidate": after,
                         "reduction": 1 - after["combined"] / before["combined"]}
        for field in ("main", "mirror"):
            if after[field] >= before[field]:
                failures.append(f"{name} {field} did not reduce submissions")
    report.update(results=results, summary=summary, failures=failures, passed=not failures)
    Path("dist/tide-cull.json").write_text(json.dumps(report, indent=2) + "\n")
    print(json.dumps(summary, indent=2))
    if failures:
        raise RuntimeError(failures)


if __name__ == "__main__":
    run(Path(sys.argv[1]))
