"""Validate the complete report and recalculate its summary."""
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
if "baselineSHA256" in report:
    assert report["baselineSHA256"] == "b6cccbefcca6a7426b0337ca0d4ddc1fba847c3a389d98276877d0ad485accf2"
    modes.append("Alpha 2")
    expected=[modes[(i+j)%4] for i in (0,1,2,3,3,2,1,0) for j in (0,1,3,2)]
else:
    expected=[m for order in permutations(modes) for m in order]
assert [t["mode"] for t in trials] == expected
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
print(f"Verified {len(trials)} trials, {len(trials)*40} frame records, source fingerprints and summary statistics.")
