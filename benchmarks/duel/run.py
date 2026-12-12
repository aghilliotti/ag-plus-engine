"""From repo root run node benchmarks/duel/build.js then python benchmarks/duel/run.py."""
import json
import os
import statistics
from pathlib import Path
from playwright.sync_api import sync_playwright

FRAMES, WARMUP = 36, 10
ENGINES = {
    "ag": ("AG+", "."),
    "three": ("Three.js", "node_modules/three"),
    "babylon": ("Babylon.js", "node_modules/@babylonjs/core"),
    "playcanvas": ("PlayCanvas", "node_modules/playcanvas"),
}
# Every adapter occupies each slot once and follows every other adapter once.
ORDERS = [[0, 1, 3, 2], [1, 2, 0, 3], [2, 3, 1, 0], [3, 0, 2, 1]]
SCENES = {"dense": "Dense grid", "sparse": "Sparse field", "overdraw": "Layered overdraw"}


def measure():
    versions = {
        name: json.loads((Path(folder) / "package.json").read_text())["version"]
        for name, folder in ENGINES.values()
    }
    with sync_playwright() as p:
        browser = p.chromium.launch(
            executable_path=os.getenv("CHROME"),
            args=["--enable-unsafe-swiftshader", "--use-angle=swiftshader"],
        )
        report = dict(
            browser=browser.version, backend="WebGL2", width=512, height=288,
            trials=len(ORDERS), frames=FRAMES, warmup=WARMUP, versions=versions, scenes=[],
        )
        for scene_id, label in SCENES.items():
            engines = [
                dict(name=name, version=versions[name], trials=[])
                for name, _ in ENGINES.values()
            ]
            scene = dict(id=scene_id, label=label, objects=9216, engines=engines)
            for trial, order in enumerate(ORDERS):
                for slot, idx in enumerate(order):
                    slug = list(ENGINES)[idx]
                    page = browser.new_page(viewport=dict(width=512, height=288))
                    errors = []
                    page.on("pageerror", lambda error: errors.append(str(error)))
                    page.on("console", lambda msg: errors.append(msg.text) if msg.type == "error" else None)
                    page.goto(Path(f"dist/duel/{slug}.html").resolve().as_uri())
                    result = page.evaluate(
                        "args=>window.duel(...args)", [scene_id, FRAMES, WARMUP]
                    )
                    page.close()
                    renderer = result.pop("renderer")
                    if errors or renderer != report.setdefault("renderer", renderer):
                        raise RuntimeError((errors, renderer))
                    if result.pop("objects") != scene["objects"] or result["checked"] != list(range(0, FRAMES, 6)):
                        raise RuntimeError("Incomplete validation")
                    if len(result["samples"]) != FRAMES or min(result["samples"]) <= 0:
                        raise RuntimeError("Invalid timing")
                    engines[idx]["trials"].append(dict(trial=trial, slot=slot, **result))
                    print(scene_id, trial, slug, round(result["meanMs"], 2), flush=True)
            for engine in engines:
                for metric in ["meanMs", "p95Ms"]:
                    engine[metric] = round(statistics.median(t[metric] for t in engine["trials"]), 3)
            report["scenes"].append(scene)
        browser.close()
    Path("dist/duel/results.json").write_text(json.dumps(report, indent=2) + "\n")


if __name__ == "__main__":
    measure()
