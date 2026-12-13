"""Run from a checkout with installed dependencies. Set CHROME for a custom Chromium."""
import os, sys, subprocess, time, json
from pathlib import Path

root = Path(__file__).resolve().parents[1]
os.chdir(root)
report = []
for check in ["native-check", "native-pipeline", "native-renderer", "native-quality", "native-detail", "device-lab", "rigid-device", "verify-projects", "beacon-native", "lux", "iris-native", "test/sprite-state", "eden/recovery", "eden/flight-qa", "eden/verify", "eden/tide-qa", "scene-app/check", "play/verify"]:
    script = ("benchmarks/" if "/" not in check else "") + check + ".py"
    start = time.monotonic()
    print("Running", script, flush=True)
    subprocess.run([sys.executable, script], check=True, timeout=480 if check in ("play/verify", "lux") else 360)
    report.append({"check": script, "elapsedSeconds": round(time.monotonic()-start, 2)})
Path("dist/release-check.json").write_text(json.dumps(report,indent=2)+"\n")
# Smoke-test the publishable unit without a registry or a populated npm cache.
import tempfile
with tempfile.TemporaryDirectory(prefix="SDK package ") as folder:
    subprocess.run(["node", "tools/pack-native.mjs", folder], check=True, timeout=90)
    archive, = Path(folder).glob("*.tgz")
    subprocess.run(["node", "benchmarks/native-install.mjs", str(archive)], check=True, timeout=90)
