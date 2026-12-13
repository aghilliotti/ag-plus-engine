"""Negative tests for the Journey benchmark validator, using a real run."""
import json
from copy import deepcopy
from pathlib import Path
import sys

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "benchmarks/journey-perf"))
from check import validate

report = json.loads(Path(sys.argv[1]).read_text())
validate(report)
cases = [
    lambda r: r["trace"]["frames"].pop(),
    lambda r: r["trace"]["frames"][20].update(id=19),
    lambda r: r["trace"]["frames"][3].update(width=280),
    lambda r: r["trace"]["frames"][17].update(submitMs=float("nan")),
    lambda r: r["trace"]["frames"][1].update(intervalMs=-1),
    lambda r: r["trace"]["frames"][9].update(visible=0),
    lambda r: r["checkpoints"][1]["save"].update(x=1),
    lambda r: r["checkpoints"][-1]["save"].update(route=[]),
    lambda r: r["summary"]["route"].update(drawRate=9999),
    lambda r: r["sources"].update({"ag-native.js": "stale"}),
]
for index, mutate in enumerate(cases):
    broken = deepcopy(report)
    mutate(broken)
    try:
        validate(broken)
    except ValueError:
        continue
    raise RuntimeError(f"Validator accepted modification {index}")
print("Rejected all", len(cases), "corrupt reports.")
