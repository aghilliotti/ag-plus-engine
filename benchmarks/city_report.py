"""Summarize one or more exported Afterlight runs without mixing resolutions."""
import json
import math
import statistics
import sys
from pathlib import Path


def summarize(run):
    n = run["buildings"]
    poses = run["poses"]
    rounds = run["rounds"]
    if run["matched"] != poses or poses < 1 or rounds < 1:
        raise ValueError("Incomplete frame verification")
    measurements = {}
    for flag in (False, True):
        rows = [r for r in run["runs"] if r["paged"] is flag]
        if sorted(row["r"] for row in rows) != list(range(rounds)):
            raise ValueError("Missing trial")
        for row in rows:
            if [s["i"] for s in row["samples"]] != list(range(poses)):
                raise ValueError("Mismatched camera sequence")
        samples = [s for row in rows for s in row["samples"]]
        for s in samples:
            if s["possible"] != 2*n or not 0 < s["submitted"] <= 2*n:
                raise ValueError("Invalid instance count")
            if s["uploadedBytes"] != (0 if flag else 48*n):
                raise ValueError("Unexpected transform upload")
        times = sorted(s["ms"] for s in samples)
        if not all(math.isfinite(t) and t > 0 for t in times):
            raise ValueError("Invalid time sample")
        measurements[flag] = (
            statistics.mean(times), times[math.ceil(.95*len(times))-1],
            statistics.mean(s["submitted"] for s in samples),
            statistics.mean(s["calls"] for s in samples),
        )
    (full, tail, count, calls) = measurements[False]
    (fast, fast_tail, reduced, fast_calls) = measurements[True]
    return (f"| {n:,} | {run['width']} × {run['height']} | {full:.2f} / {tail:.2f} "
            f"| {fast:.2f} / {fast_tail:.2f} | {full/fast:.2f}× "
            f"| {100*(1-reduced/count):.1f}% | {calls:.0f} → {fast_calls:.1f} |")


if __name__ == "__main__":
    if len(sys.argv) < 2:
        raise SystemExit("Pass one or more Afterlight JSON files")
    print("| Buildings | Resolution | Full ms | Paged ms | Speedup | Submissions skipped | Model draws |")
    print("| ---: | ---: | ---: | ---: | ---: | ---: | ---: |")
    for source in sys.argv[1:]:
        print(summarize(json.loads(Path(source).read_text())))
