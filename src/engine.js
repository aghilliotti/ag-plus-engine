import {
  AppBase,
  AppOptions,
  CameraComponentSystem,
  LightComponentSystem,
  RenderComponentSystem,
  createGraphicsDevice,
} from "playcanvas";
import { Clock, Resolution, stats } from "./timing.js";

export async function start(
  canvas,
  createScene,
  { webgpu = true, onStats = () => {} } = {},
) {
  const device = await createGraphicsDevice(canvas, {
    deviceTypes: webgpu ? ["webgpu"] : [],
    alpha: true,
    antialias: true,
  });
  const app = new AppBase(canvas);
  const options = new AppOptions();
  options.graphicsDevice = device;
  options.componentSystems = [
    CameraComponentSystem,
    LightComponentSystem,
    RenderComponentSystem,
  ];
  app.init(options);
  const quality = new Resolution(),
    clock = new Clock();
  const scene = createScene(app);
  let mode = "Auto",
    last = 0,
    windowMs = 0,
    frames = [],
    run = null;
  function resize() {
    const ratio =
      Math.min(devicePixelRatio, 2) *
      (mode === "Auto" ? quality.scale : Number(mode));
    device.resizeCanvas(
      Math.max(1, Math.round(canvas.clientWidth * ratio)),
      Math.max(1, Math.round(canvas.clientHeight * ratio)),
    );
  }
  const observer = new ResizeObserver(() => {
    cancel("Viewport changed");
    resize();
  });
  observer.observe(canvas);
  resize();
  function cancel(reason) {
    run?.reject(new Error(reason));
    run = null;
    last = 0;
    windowMs = 0;
    frames = [];
  }
  function visibility() {
    cancel("Visibility changed");
  }
  document.addEventListener("visibilitychange", visibility);
  function inspect() {
    return {
      backend: device.deviceType,
      width: device.width,
      height: device.height,
      mode,
      scale: mode === "Auto" ? quality.scale : Number(mode),
      drawCalls: app.stats.drawCalls.total,
      scene: scene.describe?.(),
    };
  }
  app.on("update", (dt) => {
    const now = performance.now(),
      ms = now - last;
    clock.advance(dt, (s) => scene.step?.(s));
    scene.render?.(dt);
    if (last && ms > 0) {
      if (run) {
        if (last >= run.start) {
          run.samples.push(ms);
          if (now - run.start >= run.duration) {
            const { samples, resolve } = run;
            run = null;
            resolve({ ...inspect(), ...stats(samples), samples });
          }
        }
      }
      frames.push(ms);
      windowMs += ms;
      if (windowMs >= 1000) {
        const summary = stats(frames);
        onStats({ ...inspect(), ...summary });
        if (!run && mode === "Auto") {
          const old = quality.scale;
          if (quality.adjust(summary.meanMs) !== old) resize();
        }
        frames = [];
        windowMs = 0;
      }
    }
    last = now;
  });
  app.start();
  return {
    app,
    scene,
    inspect,
    setResolution(value) {
      if (run) throw Error("Benchmark active");
      mode = value;
      resize();
    },
    benchmark(duration = 10000) {
      if (run) return Promise.reject(Error("Benchmark active"));
      return new Promise((resolve, reject) => {
        run = {
          duration,
          start: performance.now() + 2000,
          samples: [],
          resolve,
          reject,
        };
      });
    },
    destroy() {
      cancel("Stopped");
      observer.disconnect();
      document.removeEventListener("visibilitychange", visibility);
      scene.destroy?.();
      app.destroy();
    },
  };
}
