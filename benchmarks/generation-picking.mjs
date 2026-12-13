// Sample target centers at CSS pixel granularity. We use the authored sequence
// even after a miss so a single failure does not hide downstream targets.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { cases } from "../field/ai-cases.js";
import { generateScene } from "../creation/generate.js";
import { compileScene } from "../src/project.js";
import { view } from "../src/stage.js";
import { pick, cameraRay } from "../src/scene-pick.js";
import { doorRuntime } from "../genesis/doors.js";
import { loadProject } from "../genesis/project.js";
import { pose } from "../genesis/player.js";
const prompts = [
  ...cases,
  ...JSON.parse(readFileSync(new URL("../field/g2.json", import.meta.url))),
];
const viewports = [
  [1280, 720],
  [390, 844],
];
const reports = [];
for (const [width, height] of viewports) {
  const report = {
    width,
    height,
    samples: 0,
    objectives: 0,
    targets: 0,
    projected: 0,
    hit: 0,
    failures: [],
  };
  for (const { id, prompt } of prompts) {
    const { scene: spec, actions, doors, hint } = await generateScene(prompt);
    if (!actions.length && !doors?.length) continue;
    report.objectives++;
    for (const time of [0, 1, 2]) {
      report.samples++;
      const {
        compiled: { camera, scene, physics },
      } = loadProject(
        { format: "genesis-1", title: id, scene: spec, actions, doors, hint },
        { compileScene },
      );
      const animations = actions.map((a) => ({
        ...a,
        ...scene.get(a.id),
        write: scene.bindTransform(a.id),
      }));
      pose(animations, time);
      const aspect = width / height,
        { m } = view(camera, aspect);
      function check(name) {
        const [x, y, z] = scene.worldMatrix(name).slice(12, 15);
        const clip = (i) => x * m[i] + y * m[4 + i] + z * m[8 + i] + m[12 + i];
        const w = clip(3),
          u = clip(0) / w,
          v = clip(1) / w;
        report.targets++;
        const inside =
          w > 0 &&
          Math.abs(u) <= 1 &&
          Math.abs(v) <= 1 &&
          Math.abs(clip(2)) <= w;
        const pixel = (q, n) =>
          (2 * (Math.floor(((q + 1) * n) / 2) + 0.5)) / n - 1;
        const ray = cameraRay(
          camera,
          aspect,
          pixel(u, width),
          pixel(v, height),
        );
        const actual = pick(scene, ray.origin, ray.direction)?.id ?? null;
        if (inside) report.projected++;
        if (actual === name && inside) report.hit++;
        else report.failures.push({ id, time, name, inside, actual });
      }
      if (doors?.length) {
        const runtime = doorRuntime(doors, scene, physics);
        for (const name of doors[0].switches) {
          check(name);
          runtime.press(name);
          if (runtime.complete) break;
        }
        if (!runtime.complete) throw Error(id);
      }
      for (const { id: name } of actions) {
        check(name);
        scene.set(name, { visible: false });
      }
    }
  }
  reports.push(report);
}
console.log(JSON.stringify(reports, null, 2));
for (const r of reports) {
  assert.equal(r.objectives, 20);
  assert.equal(r.targets, 273);
  assert.equal(r.hit, r.targets);
}
