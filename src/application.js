import { createFrameGovernor } from "./frame-governor.js";
import { Runtime } from "./runtime.js";
import { Scene } from "./scene.js";
import { PhysicsWorld } from "./physics.js";
import { createStage } from "./stage.js";
import { createGPUStage } from "./gpu-stage.js";

// The same step function runs with or without a canvas. Input, scenes and
// models are caller-owned. The engine owns the stage, observer and clock.
export function createEngine(options = {}) {
  return application(options);
}

// WebGPU initialization is asynchronous. Keep the synchronous WebGL 2 and
// headless entry point intact, including its original stats contract.
export async function createGPUEngine(options = {}) {
  const { canvas, graphics } = options;
  if (!canvas) throw TypeError("WebGPU requires a canvas");
  const gpu = await createGPUStage(
    canvas,
    options.lights?.length && graphics?.lights === undefined
      ? { ...graphics, lights: options.lights }
      : graphics,
  );
  try {
    return application(options, gpu);
  } catch (error) {
    gpu.dispose();
    throw error;
  }
}

function application(
  {
    canvas,
    scene = new Scene(),
    physics = new PhysicsWorld(),
    camera = {},
    graphics,
    lights,
    pixelRatio = 1,
    adaptiveResolution = false,
    step,
    render,
    hz,
    maxSteps,
    capacity,
    playback,
  },
  gpu,
) {
  if (!Number.isFinite(pixelRatio) || pixelRatio <= 0)
    throw RangeError("Invalid pixel ratio");
  if (step !== undefined && typeof step !== "function")
    throw TypeError("Expected step callback");
  if (render !== undefined && typeof render !== "function")
    throw TypeError("Expected render callback");
  if (adaptiveResolution !== false && adaptiveResolution !== true &&
      (!adaptiveResolution || typeof adaptiveResolution !== "object" ||
        Array.isArray(adaptiveResolution)))
    throw TypeError("Expected adaptive resolution options");
  const resolution = adaptiveResolution === false ? null :
    createFrameGovernor(adaptiveResolution === true ? {} : adaptiveResolution);
  let lastFrame;
  let disposed = false,
    stage,
    observer,
    lastDraw = null,
    suspended = false,
    manual = false;
  const life = new AbortController();
  const runtime = new Runtime({
    hz,
    maxSteps,
    capacity,
    playback,
    step: (dt, actions, tick) => step?.(app, dt, actions, tick),
    render: (alpha) => {
      if (stage && resolution && runtime.running && !suspended) {
        const now = performance.now();
        if (lastFrame !== undefined && resolution.sample(now - lastFrame))
          syncSize(undefined, false);
        lastFrame = now;
      }
      render?.(app, alpha);
      if (stage && !disposed) draw();
    },
  });
  function requireLive() {
    if (disposed) throw Error("Engine disposed");
  }
  function resize() {
    requireLive();
    if (!canvas) return;
    syncSize();
  }
  function syncSize(rect, repaint = true) {
    const css = getComputedStyle(canvas);
    const cssW =
      rect?.width ??
      canvas.clientWidth -
        parseFloat(css.paddingLeft) -
        parseFloat(css.paddingRight);
    const cssH =
      rect?.height ??
      canvas.clientHeight -
        parseFloat(css.paddingTop) -
        parseFloat(css.paddingBottom);
    if (!(cssW > 0 && cssH > 0)) return;
    const { width, height } = resolution
      ? resolution.size(cssW, cssH, pixelRatio)
      : { width: Math.round(cssW * pixelRatio), height: Math.round(cssH * pixelRatio) };
    if (
      !(width > 0 && height > 0) ||
      (canvas.width === width && canvas.height === height)
    )
      return;
    const originalW = css.width,
      originalH = css.height;
    if (canvas.width !== width) canvas.width = width;
    if (canvas.height !== height) canvas.height = height;
    // A canvas with intrinsic layout must keep its original CSS dimensions.
    // Leave responsive stylesheet values alone if the layout is unchanged.
    if (css.width !== originalW) canvas.style.width = originalW;
    if (css.height !== originalH) canvas.style.height = originalH;
    if (repaint && lastDraw && !suspended) draw();
  }
  function draw() {
    requireLive();
    if (!stage) throw Error("Drawing requires a canvas");
    lastDraw = stage.draw(scene, camera);
    return lastDraw;
  }
  function reconcile() {
    const hidden = canvas && (document.hidden || suspended);
    if (hidden || manual) {
      lastFrame = undefined;
      resolution?.reset(resolution.scale);
      runtime.pause();
    }
    else if (runtime.paused) {
      stage?.resetHistory?.();
      runtime.resume();
    }
  }
  const app = {
    scene,
    physics,
    camera,
    runtime,
    resolution,
    ...(gpu ? { gpu } : {}),
    get stats() {
      return lastDraw;
    },
    get disposed() {
      return disposed;
    },
    draw,
    resize,
    resetHistory() {
      requireLive();
      stage?.resetHistory?.();
    },
    start(input) {
      requireLive();
      runtime.start(input);
      reconcile();
      return app;
    },
    stop() {
      requireLive();
      runtime.stop();
      lastFrame = undefined;
      resolution?.reset(resolution.scale);
      return app;
    },
    pause() {
      requireLive();
      manual = true;
      reconcile();
      return app;
    },
    resume() {
      requireLive();
      manual = false;
      reconcile();
      return app;
    },
    advance(seconds, actions) {
      requireLive();
      return runtime.advance(seconds, actions);
    },
    dispose() {
      if (disposed) return;
      disposed = true;
      life.abort();
      observer?.disconnect();
      runtime.dispose();
      stage?.dispose();
      stage = undefined;
    },
  };
  if (canvas) {
    try {
      resize();
      stage =
        gpu ??
        createStage(
          canvas,
          lights?.length && graphics?.lights === undefined
            ? { ...graphics, lights }
            : graphics,
        );
      const events = { signal: life.signal };
      if (gpu) {
        gpu.whenLost.then(() => {
          if (!disposed) {
            suspended = true;
            reconcile();
          }
        });
      } else {
        canvas.addEventListener(
          "webglcontextlost",
          () => {
            suspended = true;
            reconcile();
          },
          events,
        );
        canvas.addEventListener(
          "webglcontextrestored",
          () => {
            suspended = false;
            reconcile();
            draw();
          },
          events,
        );
      }
      document.addEventListener("visibilitychange", reconcile, events);
      if (typeof ResizeObserver !== "undefined") {
        observer = new ResizeObserver(([entry]) => {
          if (!disposed) syncSize(entry.contentRect);
        });
        observer.observe(canvas);
      }
    } catch (error) {
      app.dispose();
      throw error;
    }
  }
  return app;
}
