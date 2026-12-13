"""Validate the complete 18-trial report and recalculate its summary."""
import json
import math
import sys
from hashlib import sha256
from itertools import permutations
from pathlib import Path
from statistics import mean, median

report = json.loads(Path(sys.argv[1]).read_text())
modes = ["AG+", "Three single", "Three tiles"]
trials = report["trials"]
assert [t["mode"] for t in trials] == [m for order in permutations(modes) for m in order]
for filename in ("benchmarks/columns/run.py", "benchmarks/columns/scene.js", "package-lock.json", "dist/columns.js"):
    if filename == "dist/columns.js" and not Path(filename).exists():
        continue
    assert sha256(Path(filename).read_bytes()).hexdigest() == report["sha256"][filename], filename
for view in ["near", "wide"]:
    images = report["reference"][view]
    assert len(images) == 20 and len(set(images)) >= 10
    assert all(len(bytes.fromhex(h)) == 32 for h in images)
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
print("Verified six orders, 720 frame records, source fingerprints and summary statistics.")
