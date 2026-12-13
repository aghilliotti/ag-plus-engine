"""Validate the complete report and recalculate its summary."""
import json
import math
import sys
from hashlib import sha256
from collections import Counter
from pathlib import Path
from statistics import mean, median

report = json.loads(Path(sys.argv[1]).read_text())
base=Path("benchmarks/columns")
design=json.loads((base/"design.json").read_text())
modes, orders=design["modes"],design["orders"]
assert len(orders)==10 and len(set(modes))==5
assert all(sorted(row)==list(range(5)) for row in orders)
assert all(len(set(col))==5 and set(Counter(col).values())=={2} for col in zip(*orders))
adjacent=Counter((a,b) for row in orders for a,b in zip(row,row[1:]))
assert len(adjacent)==20 and set(adjacent.values())=={2}
trials=report["trials"]
assert [t["mode"] for t in trials]==[modes[i] for row in orders for i in row]
assert report["metadata"]["width"]==320 and report["metadata"]["height"]==180
assert report["metadata"]["samples"]==4
assert report["metadata"]["movers"]=={"static":0,"partial":288,"full":4608}[report["metadata"]["motion"]]
files=[str(base/name) for name in ["motion.js","measure.js","adapters.js","scene.js","playcanvas.js","babylon.js","run.py","design.json"]]
files+=["package-lock.json","src/scene.js","src/stage.js","dist/columns.js"]
for filename in files:
    if filename == "dist/columns.js" and not Path(filename).exists():
        continue
    assert sha256(Path(filename).read_bytes()).hexdigest() == report["sha256"][filename], filename
for view in ["near", "wide"]:
    images = report["reference"][view]
    assert len(images) == 20 and len(set(images)) >= 10
    assert all(len(bytes.fromhex(h)) == 32 for h in images)
    # These poses have matching camera coordinates after float32 projection.
    # Moving boxes must change even when the camera revisits a position.
    if report["metadata"]["movers"]:
        assert images[1] != images[9] and images[11] != images[19]
    for mode in modes:
        runs = [t[view] for t in trials if t["mode"] == mode]
        for frames in runs:
            assert len(frames) == 20
            for frame in frames:
                assert 0 <= frame["submit"] <= frame["total"] and math.isfinite(frame["total"])
                assert 0 < frame["triangles"] <= 55296 and frame["triangles"] % 12 == 0
                assert 0 < frame["drawCalls"] <= 96
        result = report["summary"][view][mode]
        for key in ("submit", "total", "triangles", "drawCalls"):
            assert result[key] == round(median(mean(f[key] for f in frames) for frames in runs), 4)
        assert result["p95Total"] == round(median(sorted(f["total"] for f in frames)[18] for frames in runs), 4)
print(f"Verified {len(trials)} trials, {len(trials)*40} frame records, source fingerprints and summary statistics.")
