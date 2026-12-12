"""Annotate the paired camera samples. No rerender or resampling of pixels."""
import json
import sys
from pathlib import Path
import numpy as np

path = Path(sys.argv[1] if len(sys.argv) > 1 else "dist/tide-balanced.json")
report = json.loads(path.read_text())
for scene, samples in report["samples"].items():
    # Resample complete camera pairs so the two releases see the same views.
    # Nearby frames may be correlated. These are descriptive bounds only.
    indices = np.random.default_rng(0).integers(0, len(samples), size=(10000,len(samples)))
    before, after = [np.array([s[key]["ms"] for s in samples]) for key in ("baseline","candidate")]
    ratios = np.median(before[indices],axis=1) / np.median(after[indices],axis=1)
    summary = report["summary"][scene]
    assert abs(np.median(before)/np.median(after) - summary["medianSpeedup"]) < 1e-9
    summary["medianSpeedupRange"] = np.quantile(ratios,[.025,.975]).tolist()
    summary["changedPixels"] = sum(round(s["changedFraction"] * np.prod(report["viewport"])) for s in samples)
    summary["peakChannelDelta"] = max(s["maxChannelError"] for s in samples)
    print(scene, summary["medianSpeedupRange"],summary["changedPixels"])
report["resampling"] = ("10,000 paired camera resamples with replacement per scene, NumPy default_rng seed 0. "
                        "2.5th and 97.5th percentiles of the ratio of median times. "
                        "Descriptive only. Camera samples can be correlated and represent one software renderer run.")
path.write_text(json.dumps(report,indent=2)+"\n")
