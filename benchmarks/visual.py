"""Paired EDEN screenshots. See VISUAL.md for definitions and limitations."""
import base64
import hashlib
import io
import json
import os
from pathlib import Path
import subprocess
import tempfile

import numpy as np
from PIL import Image, ImageDraw, ImageFont
from playwright.sync_api import sync_playwright

BASE = "33e5cf66f0476c0619b6d1bf9212da236be1e797"
LANDSCAPE, PORTRAIT = (640, 360), (288, 512)
CASES = [
    ("Grove", LANDSCAPE, 1.0, dict(eye=[-.8, 1.19, 9], yaw=.042, pitch=.127)),
    ("Charged gate", LANDSCAPE, 3.6, dict(eye=[.43, 1.7, -2.21], yaw=-.036,
                                         pitch=.304, mask=7, charge=1, elapsed=1.7)),
    ("Flight", LANDSCAPE, 3.3, dict(eye=[17.77, 7.61, -118], yaw=.095, pitch=.081,
                                    flight=True, mask=7, boost=1)),
    ("Banked flight", LANDSCAPE, 6.9, dict(eye=[-2.53, 20.72, -237.22], yaw=-.234,
                                           pitch=-.01, flight=True, bank=.222, mask=7, boost=1)),
    ("Mobile grove", PORTRAIT, 1.5, dict(eye=[.42, 1.5, 5], yaw=-.03, pitch=.14)),
    ("Mobile flight", PORTRAIT, 8.7, dict(eye=[-18.85, 12.94, -298.4], yaw=.014, pitch=-.103,
                                          flight=True, mask=7, bank=-.052, boost=1)),
]

CAPTURE = """([pose,t,w,h])=>{
    const info=eden.draw(pose,t,w,h)
    const canvas=document.querySelector('canvas')
    const gl=canvas.getContext('webgl2')
    const png=canvas.toDataURL('image/png').split(',')[1]
    if(info.error || gl.getError() || gl.isContextLost() ||
       gl.drawingBufferWidth!==w || gl.drawingBufferHeight!==h)
        throw Error('WebGL capture failed')
    const ext=gl.getExtension('WEBGL_debug_renderer_info')
    return [png,gl.getParameter(ext?ext.UNMASKED_RENDERER_WEBGL:gl.RENDERER)]
}"""


def measure(frame):
    rgb = np.asarray(frame, dtype=np.float64)
    y = rgb @ [.2126, .7152, .0722]
    lap = (y[2:, 1:-1] + y[:-2, 1:-1] + y[1:-1, 2:] + y[1:-1, :-2]
           - 4 * y[1:-1, 1:-1])
    return y, dict(meanLuma=float(y.mean()), contrast=float(y.std()),
                   sharpness=float(lap.std()), blackFraction=float((y <= 2).mean()),
                   whiteFraction=float((y >= 253).mean()),
                   sha256RGB=hashlib.sha256(frame.tobytes()).hexdigest())


def ssim(a, b):
    """Block SSIM with population covariance and full-range 8-bit constants."""
    def blocks(x):
        h, w = x.shape
        return x.reshape(h // 8, 8, w // 8, 8).transpose(0, 2, 1, 3).reshape(-1, 64)
    x, y = blocks(a), blocks(b)
    u, v = x.mean(axis=1), y.mean(axis=1)
    dx, dy = x - u[:, None], y - v[:, None]
    c1, c2 = (255 * .01) ** 2, (255 * .03) ** 2
    structure = (2 * (dx * dy).mean(axis=1) + c2) / ((dx**2 + dy**2).mean(axis=1) + c2)
    return float(((2 * u * v + c1) / (u**2 + v**2 + c1) * structure).mean())


def compare(a, b):
    y0, base = measure(a)
    y1, current = measure(b)
    similarity = ssim(y0, y1)
    delta = np.abs(np.asarray(a, dtype=float) - np.asarray(b, dtype=float))
    flags = []
    if similarity < .85 or delta.mean() > 20:
        flags.append("large visual change")
    for metric in ("contrast", "sharpness"):
        if current[metric] < base[metric] * .7:
            flags.append(metric + " dropped")
    for metric in ("blackFraction", "whiteFraction"):
        if current[metric] > base[metric] + .05:
            flags.append(metric + " increased")
    return dict(baseline=base, candidate=current, ssim=similarity,
                meanAbsoluteRGB=float(delta.mean()), review=flags)


def sheet(pairs, rows, version):
    out = Image.new("RGB", (1344, 92 + sum(a.height + 64 for a, _ in pairs)), "#0c1115")
    draw = ImageDraw.Draw(out)
    def label(x, y, text, size=22, color="#eef2f4"):
        draw.text((x, y), text, fill=color, font=ImageFont.load_default(size=size))
    label(20, 18, "EDEN    /    AG+ 4.5", 30)
    label(684, 18, "AG+ " + version, 30)
    y = 74
    for (a, b), row in zip(pairs, rows):
        label(20, y, row["scene"])
        label(684, y, f'SSIM   {row["ssim"]:.4f}        Mean RGB error   {row["meanAbsoluteRGB"]:.3f}',
              20, "#a5d4c4")
        for x, frame in ((20, a), (684, b)):
            out.paste(frame, (x + (640 - frame.width) // 2, y + 36))
        y += a.height + 64
    out.save("dist/eden-visual.jpg", quality=94, subsampling=0)


def main():
    rows, pairs, errors, devices = [], [], [], set()
    version = json.loads(Path("package.json").read_text())["version"]
    with tempfile.TemporaryDirectory() as folder, sync_playwright() as pw:
        baseline = Path(folder) / "baseline.html"
        baseline.write_bytes(subprocess.check_output(["git", "show", BASE + ":Eden.html"]))
        files = dict(baseline=baseline, candidate=Path("dist/Eden.html"))
        source = {k: p.read_bytes() for k, p in files.items()}
        browser = pw.chromium.launch(executable_path=os.getenv("CHROME"),
                                     args=["--enable-unsafe-swiftshader", "--use-angle=swiftshader"])
        for mobile in (False, True):
            w, h = PORTRAIT if mobile else LANDSCAPE
            pages = []
            for name, data in source.items():
                path = Path(folder) / (name + ".html")
                path.write_bytes(data)
                page = browser.new_page(viewport=dict(width=w, height=h), is_mobile=mobile,
                                        has_touch=mobile, device_scale_factor=1)
                page.on("pageerror", lambda e: errors.append(str(e)))
                page.goto(path.as_uri() + "#test")
                pages.append(page)
            for scene, size, t, overrides in CASES:
                if size != (w, h):
                    continue
                pose = dict(flight=False, mask=0, charge=0, boost=0, elapsed=t, bank=0)
                pose.update(overrides)
                frames = []
                for page in pages:
                    png, renderer = page.evaluate(CAPTURE, [pose, t, w, h])
                    devices.add(renderer)
                    frame = Image.open(io.BytesIO(base64.b64decode(png))).convert("RGB")
                    if frame.size != size:
                        raise RuntimeError("Unexpected screenshot size")
                    frames.append(frame)
                row = dict(scene=scene, viewport=size, time=t, pose=pose, **compare(*frames))
                rows.append(row)
                pairs.append(frames)
                print(scene, round(row["ssim"], 5), row["review"], flush=True)
            for page in pages:
                page.context.close()
        browser.close()
    if errors or len(devices) != 1 or len(rows) != len(CASES):
        raise RuntimeError((errors, devices, len(rows)))
    report = dict(baselineCommit=BASE, candidateVersion=version, browser=browser.version,
                  renderer=devices.pop(), sha256={k: hashlib.sha256(v).hexdigest() for k, v in source.items()},
                  minSSIM=min(r["ssim"] for r in rows), reviewCount=sum(bool(r["review"]) for r in rows),
                  samples=rows)
    sheet(pairs, rows, version)
    Path("dist/eden-visual.json").write_text(json.dumps(report, indent=2) + "\n")
    if any(r[k]["contrast"] < 2 for r in rows for k in files):
        raise RuntimeError("Near-constant frame")
    if report["reviewCount"] and os.getenv("STRICT_VISUAL") == "1":
        raise RuntimeError("Visual review required")


if __name__ == "__main__":
    main()
