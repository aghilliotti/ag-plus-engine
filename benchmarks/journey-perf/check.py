"""Validate EDEN Journey checkpoints, trace coverage and summary calculations."""
from hashlib import sha256
import json
import math
from pathlib import Path
from statistics import mean, median
import sys

ROOT = Path(__file__).resolve().parents[2]
WARMUP, TAIL = 65, 2
VIEW = dict(width=640, height=360)
STEPS = [
    ("harbor", ["w"], 8, "Walk", 0, 22, 1),
    ("crossing", ["w", "a", "Space"], 16, "Flight", -12.445079, 9.554921, 1/3),
    ("channel", ["w", "a"], 14, "Swim", -15.414928, 6.585072, 0.599333),
    ("landing", ["w", "a", "Space"], 8, "Flight", -21.637468, 0.362532, 0.266),
    ("temple", ["w", "a"], 10, "Walk", -25.173001, -3.173001, 0.716),
    ("departure", ["d", "Space"], 12, "Flight", -11.973001, -3.173001, 0.5),
]


def fingerprint(data):
    return sha256(data).hexdigest()


def stats(values):
    values = sorted(v for v in values if v is not None)
    if not values:
        return None
    n = len(values)
    return dict(samples=n, mean=round(mean(values), 4), p50=values[(n-1)//2],
                p95=values[math.ceil(0.95*n)-1], maximum=values[-1])


def group(rows):
    # The first frame of each leg follows keyboard and UI automation. Its
    # counters still matter, but that gap isn't a gameplay frame interval.
    intervals = [r["intervalMs"] for r in rows if not r["boundary"]]
    return dict(frames=len(rows), interval=stats(intervals),
                drawRate=round(1000 / mean(intervals), 3),
                misses45=sum(x > 1000/45 for x in intervals),
                **{k: stats([r[k] for r in rows]) for k in
                   ("submitMs", "gpuMs", "triangles", "drawCalls", "uploadedBytes",
                    "instances", "visible", "culled")})


def summarize(report):
    frames = report["trace"]["frames"]
    legs, route = {}, []
    for name, _, count, *_ in STEPS:
        start = len(route)
        rows = [dict(frame, boundary=i == 0) for i, frame in
                enumerate(frames[start:start+count])]
        legs[name] = group(rows)
        route.extend(rows)
    return dict(route=group(route), legs=legs)


def require(ok, label):
    if not ok:
        raise ValueError(label)


def validate(report):
    require(report["schema"] == "journey-perf/1" and report["status"] == "pass",
            "Unsupported or failed run")
    require(report["viewport"] == VIEW and report["stepMs"] == 100 and
            report["quality"] in ("standard", "lite") and report["warmup"] == WARMUP and
            report["tail"] == TAIL, "Configuration changed")
    sources = report["sources"]
    require({"Journey.html", "journey/game.js", "journey/voyage.js", "ag-native.js",
             "velocity/profiler.js", "world/living.js", "journey/art.js",
             "benchmarks/journey-perf/run.py"} <= sources.keys(), "Missing source hashes")
    for filename, digest in sources.items():
        path = (ROOT / filename).resolve()
        require(path.is_relative_to(ROOT) and path.is_file()
                and fingerprint(path.read_bytes()) == digest,
                "Stale source " + filename)
    require(len(report["checkpoints"]) == len(STEPS), "Missing checkpoint")
    count = 0
    for check, (name, keys, n, stance, x, z, energy) in zip(report["checkpoints"], STEPS):
        count += n
        last = name == "departure"
        require(check["name"] == name and check["keys"] == keys and check["frames"] == n
                and check["stance"] == stance and
                check["goal"] == ("Find the last temple" if last else "Find either temple"),
                "Incorrect checkpoint " + name)
        save = check["save"]
        require(save["version"] == 1 and save["route"] == (["shell"] if last else [])
                and save["done"] is False and abs(save["x"] - x) < 1e-5
                and abs(save["z"] - z) < 1e-5 and abs(save["energy"] - energy) < 1e-5
                and -1e-5 <= save["time"] - (WARMUP-1+count)/10 <= 0.10001,
                "Incorrect voyage save at " + name)
    trace = report["trace"]
    frames = trace["frames"]
    require(trace["schema"] == "ag-velocity/1" and trace["label"] == "Journey"
            and trace["backend"] == "webgl2" and trace["gpuSource"] in
            (None, "webgl2-time-elapsed") and trace["totalDraws"] == len(frames)
            == count + TAIL, "Invalid trace identity or coverage")
    previous = None
    for i, frame in enumerate(frames):
        require(frame["id"] == i and frame["contextLost"] is False
                and (frame["width"], frame["height"]) == ((288,162) if report["quality"]=="lite" else (320,180)),
                f"Invalid draw {i}")
        for key in ("triangles", "drawCalls", "uploadedBytes", "instances", "visible", "culled"):
            require(type(frame[key]) is int and frame[key] >= 0, f"Invalid {key} in draw {i}")
        require(frame["visible"] + frame["culled"] == frame["instances"]
                and min(frame["visible"], frame["drawCalls"], frame["triangles"]) > 0
                and frame["batches"] == frame["drawCalls"], f"Counter mismatch {i}")
        for key in ("time", "submitMs", "gpuMs"):
            if key == "gpuMs" and frame[key] is None:
                continue
            require(math.isfinite(frame[key]) and frame[key] >= 0, f"Invalid {key} in draw {i}")
        if previous is None:
            require(frame["intervalMs"] is None, "First interval must be absent")
        else:
            gap = frame["time"] - previous
            require(gap > 0 and math.isclose(gap, frame["intervalMs"], abs_tol=1e-5),
                    f"Invalid interval at {i}")
        previous = frame["time"]
    require(len({r["triangles"] for r in frames}) >= 10, "Static run")
    require(report["summary"] == summarize(report), "Route summary mismatch")
    totals = trace["summary"]
    require(totals["totalUploaded"] == sum(f["uploadedBytes"] for f in frames),
            "Velocity upload total mismatch")
    for key, field in (("gpu", "gpuMs"), ("submit", "submitMs"), ("interval", "intervalMs")):
        expected = stats([r[field] for r in frames])
        actual = totals[key]
        if expected is None:
            require(actual is None, "Unexpected readings")
        else:
            require(all(actual[k] == expected[k] for k in ("samples", "p50", "p95"))
                    and math.isclose(actual["mean"], expected["mean"], abs_tol=0.000051),
                    "Velocity distribution mismatch " + key)


if __name__ == "__main__":
    report = json.loads(Path(sys.argv[1]).read_text())
    validate(report)
    print("PASS: six checkpoints, 68 gameplay draws, 62 within-leg intervals and two tail draws.")
