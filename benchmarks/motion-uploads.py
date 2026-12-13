"""Compare two native bundles in one browser. Run from the repository root:
git show 8eebbdf:ag-native.js > /tmp/ag-108.js
CHROME=/usr/bin/chromium python benchmarks/motion-uploads.py /tmp/ag-108.js dist/ag-native.js
"""
import hashlib
import json
import os
import sys
from pathlib import Path

from playwright.sync_api import sync_playwright

WORKLOAD = """() => {
  const { Scene, boxGeometry, createStage } = AGPlus;
  const scene = new Scene();
  const material = { color: [0.1, 0.9, 0.6] };
  const mesh = boxGeometry(0.75, 0.75, 0.3);
  for (let y = 0; y < 32; y++) {
    for (let x = 0; x < 96; x++) {
      scene.add({ id: x + '/' + y, mesh, material, position: [x, y, 0] });
    }
  }
  const canvas = document.createElement('canvas');
  canvas.width = 192;
  canvas.height = 128;
  const stage = createStage(canvas, { hdr: { taa: true } });
  const gl = canvas.getContext('webgl2');
  let target, bytes, calls, binds;
  const bind = gl.bindBuffer.bind(gl);
  gl.bindBuffer = (...args) => {
    if (args[0] === gl.ARRAY_BUFFER) binds++;
    bind(...args);
  };
  const drawBuffers = gl.drawBuffers.bind(gl);
  gl.drawBuffers = attachments => {
    if (attachments.includes(gl.COLOR_ATTACHMENT1))
      target = gl.getParameter(gl.DRAW_FRAMEBUFFER_BINDING);
    drawBuffers(attachments);
  };
  const upload = gl.bufferSubData.bind(gl);
  gl.bufferSubData = (...args) => {
    const [, , src, start = 0, count] = args;
    bytes += ((count || (src.length - start)) * src.BYTES_PER_ELEMENT);
    calls++;
    upload(...args);
  };
  const results = [];
  function draw(kind, x) {
    bytes = calls = binds = 0;
    const { visible } = stage.draw(scene, {
      eye: [x, 15.5, 17], target: [x, 15.5, 0], fov: Math.PI / 2
    });
    const rgba = new Uint8Array(canvas.width * canvas.height * 4);
    const motion = new Float32Array(rgba.length);
    gl.readPixels(0, 0, canvas.width, canvas.height, gl.RGBA, gl.UNSIGNED_BYTE, rgba);
    gl.bindFramebuffer(gl.READ_FRAMEBUFFER, target);
    gl.readBuffer(gl.COLOR_ATTACHMENT1);
    gl.readPixels(0, 0, canvas.width, canvas.height, gl.RGBA, gl.FLOAT, motion);
    gl.readBuffer(gl.COLOR_ATTACHMENT0);
    gl.bindFramebuffer(gl.READ_FRAMEBUFFER, null);
    if (gl.getError() || !visible || !motion.some(v => v > 0))
      throw Error('Invalid frame or empty scene');
    window.samples.push([rgba, new Uint8Array(motion.buffer)]);
    results.push({ kind, visible, bytes, calls, binds });
  }
  draw('warmup', 40);
  draw('warmup', 40);
  for (let i = 1; i <= 16; i++) draw('pan', 40 + i * 0.75);
  draw('settle', 52);
  for (let i = 0; i < 10; i++) {
    for (const y of [1, 9, 22, 30])
      scene.set('49/' + y, { position: [49, y, i * 0.1 + 0.5] });
    draw('sparse', 52);
  }
  draw('settle', 52);
  scene.set('47/4', { visible: false });
  draw('remap', 52);
  scene.set('47/4', { visible: true });
  draw('remap', 52);
  draw('settle', 52);
  draw('idle', 52);
  stage.dispose();
  return results;
}"""

CHECK = """() => {
  const frames = samples.length / 2;
  for (let i = 0; i < frames; ++i) {
    for (const channel of [0, 1]) {
      const a = samples[i][channel], b = samples[i + frames][channel];
      if (a.length !== b.length || !a.every((value, j) => value === b[j]))
        throw Error('Frame ' + i + ' differs on channel ' + channel);
    }
  }
  return frames;
}"""


def measure(page, path):
    data = path.read_bytes()
    page.add_script_tag(content=data.decode())
    frames = page.evaluate(WORKLOAD)
    summary = {}
    for frame in frames:
        totals = summary.setdefault(frame["kind"], {"bytes": 0, "calls": 0, "binds": 0, "frames": 0})
        totals["bytes"] += frame["bytes"]
        totals["calls"] += frame["calls"]
        totals["binds"] += frame["binds"]
        totals["frames"] += 1
    return {"sha256": hashlib.sha256(data).hexdigest(), "summary": summary, "frames": frames}


def main():
    baseline, candidate = map(Path, sys.argv[1:])
    args = ["--enable-unsafe-swiftshader", "--use-angle=swiftshader"]
    with sync_playwright() as p:
        browser = p.chromium.launch(executable_path=os.getenv("CHROME"), args=args)
        page = browser.new_page(offline=True)
        page.evaluate("window.samples = []")
        report = {
            "browser": browser.version, "args": args,
            "baseline": measure(page, baseline),
            "candidate": measure(page, candidate),
            "identicalColorAndMotionFrames": page.evaluate(CHECK),
        }
        browser.close()
    before, after = report["baseline"], report["candidate"]
    print(before["summary"], after["summary"], sep="\n")
    assert report["identicalColorAndMotionFrames"] == len(before["frames"]) == len(after["frames"])
    assert [f["visible"] for f in before["frames"]] == [f["visible"] for f in after["frames"]]
    for key in ("pan", "sparse"):
        assert after["summary"][key]["bytes"] < before["summary"][key]["bytes"]
    assert after["summary"]["idle"]["bytes"] == 0
    Path("dist").mkdir(exist_ok=True)
    Path("dist/motion-uploads.json").write_text(json.dumps(report, indent=2) + "\n")


if __name__ == "__main__":
    main()
