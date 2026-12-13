"""Paired bootstrap of the ratio of median trial means. Run after check.py."""
import json
import random
import sys
from statistics import mean, median
from pathlib import Path

report = json.loads(Path(sys.argv[1]).read_text())
modes = list(report["summary"]["near"])
trials = report["trials"]
groups = [trials[i:i+len(modes)] for i in range(0,len(trials),len(modes))]
rng = random.Random(427)
samples = [rng.choices(range(len(groups)), k=len(groups)) for _ in range(10000)]
for view in ["near", "wide"]:
    pairs = [{t["mode"]: mean(f["total"] for f in t[view]) for t in group}
             for group in groups]
    for other in modes:
        if other == "AG+":
            continue
        def ratio(indices):
            return median(pairs[i]["AG+"] for i in indices) / median(pairs[i][other] for i in indices)
        estimates = sorted(map(ratio, samples))
        print(f'{view} AG+ / {other}  {ratio(range(len(groups))):.3f}  '
              f'[{estimates[249]:.3f}, {estimates[9749]:.3f}]')
