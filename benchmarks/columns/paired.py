"""Paired bootstrap of the ratio of median trial means. Run after check.py."""
import json
import random
import sys
from statistics import mean, median
from pathlib import Path


def comparisons(report):
    modes = list(report["summary"]["near"])
    trials = report["trials"]
    groups = [trials[i:i+len(modes)] for i in range(0, len(trials), len(modes))]
    rng = random.Random(427)
    samples = [rng.choices(range(len(groups)), k=len(groups)) for _ in range(10000)]
    for view in ["near", "wide"]:
        pairs = [{t["mode"]: mean(f["total"] for f in t[view]) for t in group}
                 for group in groups]
        for other in modes:
            if other == "AG+":
                continue

            def ratio(indices):
                ours = median(pairs[i]["AG+"] for i in indices)
                return ours / median(pairs[i][other] for i in indices)

            estimates = sorted(map(ratio, samples))
            yield view, other, ratio(range(len(groups))), estimates[249], estimates[9749]


if __name__ == "__main__":
    report = json.loads(Path(sys.argv[1]).read_text())
    for view, other, ratio, lo, hi in comparisons(report):
        print(f"{view} AG+ / {other}  {ratio:.3f}  [{lo:.3f}, {hi:.3f}]")
    print("Leave one complete order out, median time range (ms)")
    count = len(report["summary"]["near"])
    groups = [report["trials"][i:i+count] for i in range(0, len(report["trials"]), count)]
    for view in ["near", "wide"]:
        winners = set()
        medians = {name: [] for name in report["summary"][view]}
        for i in range(len(groups)):
            reduced = groups[:i] + groups[i+1:]
            for name in medians:
                medians[name].append(median(
                    mean(f["total"] for f in trial[view])
                    for group in reduced for trial in group if trial["mode"] == name
                ))
            winners.add(min(medians, key=lambda name: medians[name][-1]))
        for name, values in medians.items():
            print(f"{view} {name} {min(values):.2f}–{max(values):.2f}")
        print(f"{view} lowest medians across omissions: {', '.join(sorted(winners))}")
