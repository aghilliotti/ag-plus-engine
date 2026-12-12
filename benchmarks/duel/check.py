"""Recompute every published statistic from the individual samples."""
import json
import math
import statistics
import sys
from pathlib import Path

from run import ENGINES, FRAMES, ORDERS, SCENES, WARMUP


def check(report):
    assert report["backend"] == "WebGL2" and report["renderer"]
    assert (report["width"], report["height"]) == (512, 288)
    assert (report["frames"], report["warmup"], report["trials"]) == (FRAMES, WARMUP, len(ORDERS))
    assert [scene["id"] for scene in report["scenes"]] == list(SCENES)
    for scene in report["scenes"]:
        assert scene["objects"] == 9216 and scene["label"] == SCENES[scene["id"]]
        assert [e["name"] for e in scene["engines"]] == [name for name, _ in ENGINES.values()]
        print(scene["label"])
        for idx, engine in enumerate(scene["engines"]):
            assert engine["version"] == report["versions"][engine["name"]]
            assert len(engine["trials"]) == len(ORDERS)
            for round_id, trial in enumerate(engine["trials"]):
                assert trial["trial"] == round_id and trial["slot"] == ORDERS[round_id].index(idx)
                assert trial["checked"] == list(range(0, FRAMES, 6))
                samples = trial["samples"]
                assert len(samples) == FRAMES and all(math.isfinite(t) and t > 0 for t in samples)
                assert math.isclose(trial["meanMs"], statistics.mean(samples))
                assert trial["p95Ms"] == sorted(samples)[math.ceil(FRAMES*.95)-1]
            for metric in ["meanMs", "p95Ms"]:
                values = [t[metric] for t in engine["trials"]]
                assert engine[metric] == round(statistics.median(values), 3)
            means = [t["meanMs"] for t in engine["trials"]]
            print(f"{engine['name']:<12} mean {engine['meanMs']:.3f} p95 {engine['p95Ms']:.3f} trial means {min(means):.2f}–{max(means):.2f} ms")


if __name__ == "__main__":
    if not __debug__:
        raise RuntimeError("Run without -O to enable validation")
    check(json.loads(Path(sys.argv[1]).read_text()))
