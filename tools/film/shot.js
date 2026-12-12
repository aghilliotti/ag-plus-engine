// Browser entry point for offline capture. Use the live scene shaders and geometry.
import { city } from "../../city/world.js";
import * as skyline from "../../city/shaders.js";
import { flight } from "../../demo/flight.js";
import { world } from "../../demo/world.js";
import * as basin from "../../demo/shaders.js";
import { renderer } from "../../src/render.js";

const canvas = document.querySelector("canvas");
const isCity = location.hash === "#city";
const blocks = isCity ? city(64) : [];
const draw = renderer(canvas, isCity ? [] : world(), isCity ? skyline : basin);
const gl = canvas.getContext("webgl2");

window.shot = (f) => {
  const a = 2 * Math.PI * f;
  if (isCity) {
    draw({
      eye: [6 * Math.sin(a), 12 - 5 * Math.cos(a), -25 + 24 * Math.sin(a)],
      yaw: -0.25 + 0.09 * Math.sin(a),
      pitch: 0.015 - 0.046 * (1 - Math.cos(a)),
      fov: 0.89,
      night: 0.95,
      time: 1 + 1.6 * Math.sin(a),
      instances: blocks,
    });
  } else {
    draw({ ...flight(36 * f), fov: 0.93, time: 10 * f, effects: true });
  }
  if (gl.getError() || gl.isContextLost())
    throw Error("Graphics context error");
  return canvas.toDataURL("image/jpeg", 0.96).split(",")[1];
};
