"""Create and play both starter projects and the exact exported HTML outside the repo."""
import hashlib, json, os, subprocess, sys, tempfile
from pathlib import Path

root = Path(__file__).resolve().parents[1]
results=[]
with tempfile.TemporaryDirectory(prefix="AG Plus QA ") as temp:
    base = Path(temp)
    for template in ("gold", "beacon"):
        project=base/("My "+template)
        entry=json.loads(subprocess.check_output(["node", root/"tools/create.mjs",project,template],cwd=base))
        assert Path(entry["entry"]) == project/"index.html"
        for example in json.loads((project/"api.json").read_text())["examples"]:
            assert (project/example).is_file()
        # Change only the generated copy, and demand that the export reflects it.
        marker="<!-- release check for "+template+" -->"
        with (project/"index.html").open("a") as f:
            f.write(marker)
        def verify(path):
            subprocess.run([sys.executable,project/"verify.py",path],cwd=project,check=True,timeout=180)
        verify(project/"index.html")
        output=base/(template+" release.html")
        meta=json.loads(subprocess.check_output(["node",project/"export.mjs",output],cwd=base))
        assert hashlib.sha256(output.read_bytes()).hexdigest()==meta["sha256"]
        assert marker in output.read_text() and 'src="./ag-plus.js"' not in output.read_text()
        # Move the sources away. A relative dependency cannot accidentally pass.
        archived=project.rename(base/("archive-"+template))
        project=archived
        verify(output)
        results.append(dict(template=template,bytes=meta["bytes"],generated=True,offline=True))
print(json.dumps(results))
