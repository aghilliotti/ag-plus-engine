"""Run two real Journey pages against a local relay with delayed WebSocket messages."""
from contextlib import redirect_stdout
import hashlib
import json
import os
from pathlib import Path
import subprocess
import sys

from playwright.sync_api import sync_playwright

from check import check_live

ROOT = Path(__file__).resolve().parents[1]


def sources():
    files = ["connected/" + name for name in
             ("jitter.py", "jitter.mjs", "check.py", "load.mjs", "server.js", "client.js",
              "lobby.js", "protocol.js", "beacons.js")]
    files += ["Journey.html", "journey/game.js", "journey/voyage.js", "ag-native.js"]
    return {name: hashlib.sha256((ROOT / name).read_bytes()).hexdigest() for name in files}


def run():
    before = sources()
    with subprocess.Popen(["node", "connected/jitter.mjs"], cwd=ROOT, text=True,
                          stdin=subprocess.PIPE, stdout=subprocess.PIPE) as fixture:
        try:
            url = fixture.stdout.readline().strip()
            assert url.startswith("http://127.0.0.1:")
            with sync_playwright() as pw:
                browser = pw.chromium.launch(executable_path=os.getenv("CHROME"), args=[
                    "--enable-unsafe-swiftshader", "--use-angle=swiftshader"])
                version = browser.version
                with redirect_stdout(sys.stderr):
                    check_live(browser, url)
                browser.close()
            output, _ = fixture.communicate("finish\n", timeout=15)
            assert fixture.returncode == 0
            report = json.loads(output)
        finally:
            if fixture.poll() is None:
                fixture.terminate()
    assert sources() == before, "Journey or relay changed during the run"
    report.update(browser=version, node=subprocess.check_output(["node","-v"],text=True).strip(),
                  sha256=before, gameCheck="Both HUDs displayed Beacon flight. The first player received the second player’s keyboard movement and observed departure.")
    print(json.dumps(report, indent=2))


if __name__ == "__main__":
    run()
