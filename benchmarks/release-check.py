"""Run from a checkout with installed dependencies. Set CHROME for a custom Chromium."""
import os, sys, subprocess, time, json
from pathlib import Path

root = Path(__file__).resolve().parents[1]
os.chdir(root)
report = []
for check in ["verify-projects", "test/sprite-state", "eden/recovery", "eden/flight-qa", "eden/verify", "eden/tide-qa", "scene-app/check", "play/verify"]:
    script = ("benchmarks/" if "/" not in check else "") + check + ".py"
    start = time.monotonic()
    print("Running", script, flush=True)
    subprocess.run([sys.executable, script], check=True, timeout=480 if check == "play/verify" else 360)
    report.append({"check": script, "elapsedSeconds": round(time.monotonic()-start, 2)})
Path("dist/release-check.json").write_text(json.dumps(report,indent=2)+"\n")
