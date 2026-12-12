// On-demand WebGL 2 comparison. Both paths run the same poses in the same order.
(() => {
  const byId = (id) => document.getElementById(id);
  const button = byId("skinStart"),
    info = byId("skinInfo"),
    save = byId("skinSave");
  const order = ["cpu", "gpu", "gpu", "cpu"];
  const percentile = (samples, p) =>
    [...samples].sort((a, b) => a - b)[Math.ceil(p * samples.length) - 1];
  let stop, url;
  button.addEventListener("click", () => {
    if (stop) return stop("Stopped. Start again for a fresh sample.");
    if (document.hidden) return;
    if (url) URL.revokeObjectURL(url);
    save.hidden = true;
    save.removeAttribute("href");
    const canvas = byId("skinView");
    let stage,
      frame,
      pass = 0,
      origin,
      prev,
      tick = 0,
      samples = [],
      bytes = 0;
    const startedUTC = new Date().toISOString();
    const rows = [];
    const interrupted = () => {
      if (document.hidden) finish("Test interrupted. Keep this tab visible.");
    };
    const failed = () =>
      finish("Graphics context lost. Start again after recovery.");
    function finish(text) {
      if (!stop) return;
      cancelAnimationFrame(frame);
      stage?.dispose();
      document.removeEventListener("visibilitychange", interrupted);
      canvas.removeEventListener("webglcontextlost", failed);
      button.textContent = "Compare skinning";
      byId("nativeStart").disabled = false;
      info.textContent = text;
      stop = null;
    }
    try {
      stop = finish;
      button.textContent = "Stop comparison";
      byId("nativeStart").disabled = true;
      canvas.addEventListener("webglcontextlost", failed);
      document.addEventListener("visibilitychange", interrupted);
      const { Scene, createStage, sphereGeometry } = AGPlus;
      const scene = new Scene(),
        mesh = sphereGeometry(1, 360);
      const count = mesh.positions.length / 3;
      const weights = new Float32Array(count * 4),
        jointIndices = new Uint8Array(count * 4);
      const joints = Array.from({ length: 64 }, (_, i) => String(i));
      const move = joints.map((id) => scene.add({ id }).bindTransform(id));
      for (let i = 0; i < count; i++) {
        const t = 63 * mesh.uvs[2 * i + 1],
          k = Math.min(62, Math.floor(t));
        jointIndices[4 * i] = k;
        jointIndices[4 * i + 1] = k + 1;
        weights[4 * i] = 1 - (t - k);
        weights[4 * i + 1] = t - k;
      }
      scene.add({
        id: "skin",
        mesh,
        material: {
          color: [0.04, 0.58, 0.62],
          roughness: 0.21,
          metallic: 0.52,
        },
      });
      scene.attachSkin("skin", { joints, weights, jointIndices });
      const camera = { eye: [0, 0, 2.8] };
      function draw(now) {
        try {
          if (document.hidden) return interrupted();
          const skinning = order[pass];
          if (!stage) {
            stage = createStage(canvas, {
              skinning,
              ambient: 0.5,
              background: [0.006, 0.006, 0.012],
            });
            canvas.hidden = false;
            origin = now;
            info.textContent =
              "Pass " +
              (pass + 1) +
              " of 4 · " +
              skinning.toUpperCase() +
              " skinning";
          }
          const phase = tick++ * 0.045;
          for (let i = 0; i < 64; i++)
            move[i]([
              0.31 * Math.cos(i * 0.09 + phase),
              0,
              0.06 * Math.sin(i * 0.09 + phase),
            ]);
          const stats = stage.draw(scene, camera);
          if (
            stats.contextLost ||
            stats.visible !== 1 ||
            stats.triangles !== 128880 ||
            stats.gpuSkins !== Number(skinning === "gpu")
          )
            throw Error("Unexpected skinning path. Test discarded.");
          if (prev !== undefined && prev - origin >= 1000) {
            samples.push(now - prev);
            bytes += stats.uploadedBytes;
          }
          prev = now;
          if (now - origin >= 3000 && samples.length) {
            rows.push({
              skinning,
              medianMs: percentile(samples, 0.5),
              p95Ms: percentile(samples, 0.95),
              meanUploadBytes: bytes / samples.length,
              intervalsMs: samples,
            });
            stage.dispose();
            stage = null;
            prev = undefined;
            samples = [];
            bytes = tick = 0;
            if (++pass === order.length) {
              const report = {
                format: "ag-native-skin-1",
                startedUTC,
                width: canvas.width,
                height: canvas.height,
                vertices: count,
                joints: joints.length,
                method:
                  "Four passes in CPU, GPU, GPU, CPU order. One second warmup, two seconds of animation frame intervals per pass. Includes display scheduling and JavaScript. No GPU timer.",
                rows,
              };
              url = URL.createObjectURL(
                new Blob([JSON.stringify(report, null, 2)], {
                  type: "application/json",
                }),
              );
              save.href = url;
              save.hidden = false;
              return finish(
                rows
                  .map(
                    (r, i) =>
                      i +
                      1 +
                      " · " +
                      r.skinning.toUpperCase() +
                      " · " +
                      r.medianMs.toFixed(1) +
                      " ms median · " +
                      r.p95Ms.toFixed(1) +
                      " ms p95 · " +
                      Math.round(r.meanUploadBytes).toLocaleString("en-US") +
                      " B/frame",
                  )
                  .join("\n"),
              );
            }
          }
          frame = requestAnimationFrame(draw);
        } catch (e) {
          if (e.message === "Stage requires WebGL 2") canvas.hidden = true;
          finish(
            e.message === "Stage requires WebGL 2"
              ? "This comparison needs WebGL 2. See the recorded results above."
              : e.message,
          );
        }
      }
      frame = requestAnimationFrame(draw);
    } catch (e) {
      finish(e.message);
    }
  });
})();
