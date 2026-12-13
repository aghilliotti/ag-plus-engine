import { cases } from "./ai-cases.js";
import { generateScene } from "../creation/generate.js";
import { refineScene } from "../creation/refine.js";
import { loadProject } from "../genesis/project.js";
import { doorRuntime } from "../genesis/doors.js";

export const corpusHash =
  "b58fba0b6b96e90d22c64cd6a23d7035db30f5f01dc874ff42ff2c425026e98b";
const landmarks = {
  Shrine: "temple",
  Grotto: "cave",
  Portal: "portal",
  Beacon: "lighthouse",
};
// Independent reference for the rendered terrain palette of this corpus.
const ground = {
  island: "ffe19c",
  volcano: "513b4a",
  city: "333a58",
  forest: "79a76e",
  desert: "ffb762",
  snow: "e3f1ff",
};

function inspect(project, compiled) {
  const { scene, physics } = compiled;
  const visible = new Set(scene.update().map((n) => n.id));
  const groups = new Set(
    project.scene.nodes.filter((n) => visible.has(n.id)).map((n) => n.parent),
  );
  const focus = Object.keys(landmarks).filter((id) => groups.has(id));
  const props = [...groups].filter((id) =>
    /^(palms|pines|towers|cacti|crystals) \d+$/.test(id),
  );
  const types = new Set(props.map((id) => id.split(" ")[0]));
  const time = visible.has("Horizon moon")
    ? "night"
    : visible.has("Horizon sunset")
      ? "sunset"
      : visible.has("Horizon sun")
        ? "day"
        : null;
  const factor = time === "sunset" ? 0.82 : time === "night" ? 0.34 : 1;
  const color = scene.get("Terraces ridge").material.color;
  const biome = Object.keys(ground).find((name) =>
    ground[name]
      .match(/../g)
      .every(
        (pair, i) =>
          Math.abs(color[i] - (parseInt(pair, 16) / 255) ** 2.2 * factor) <
          1e-6,
      ),
  );
  const rule = project.doors?.[0];
  if (rule) {
    if (!project.hint || project.doors.length !== 1)
      throw Error("Unexpected door configuration");
    const controller = doorRuntime(project.doors, scene, physics);
    for (const id of rule.switches) {
      if (!visible.has(id) || !controller.press(id))
        throw Error("Switch unavailable");
      if (controller.complete) break;
    }
    if (!controller.complete || scene.get(rule.door).visible)
      throw Error("Door did not open");
  }
  return {
    biome: biome ?? null,
    time,
    focus:
      focus.length === 1 ? landmarks[focus[0]] : focus.length ? null : "none",
    props: types.size === 1 ? [...types][0] : null,
    count: props.length,
    bridge: groups.has("Footbridge"),
    waterfall: groups.has("Cascade"),
    collectibles: project.actions.filter(
      (a) => a.type === "collect" && visible.has(a.id),
    ).length,
    condition: rule?.mode ?? null,
    switchCount: rule?.switches.length ?? 0,
    order:
      rule?.switches.map((id) => id.replace(/^Switch /, "")).join("-") ?? null,
  };
}

// Round-trip exactly what a creator can import. Mutate a group on a second
// document and compile again, leaving the original available for inspection.
export async function evaluate(item, generated, sdk) {
  const { scene, actions, doors, hint } = generated;
  const serialized = JSON.stringify({
    format: "genesis-1",
    title: item.id,
    scene,
    actions,
    doors,
    hint,
  });
  const project = JSON.parse(serialized);
  const { compiled } = loadProject(project, sdk);
  const actual = inspect(project, compiled);
  const edit = await refineScene(project.scene, 'Move "Terraces" up 0.125');
  const { compiled: amended } = loadProject(
    { ...project, scene: edit.scene },
    sdk,
  );
  const rise =
    amended.scene.worldMatrix("Terraces ridge")[13] -
    compiled.scene.worldMatrix("Terraces ridge")[13];
  if (
    Math.abs(rise - 0.125) > 1e-6 ||
    JSON.stringify(project) !== serialized ||
    amended.scene.size !== compiled.scene.size
  )
    throw Error("Edit did not round-trip");
  const checks = Object.entries(item.expected).map(([key, expected]) => ({
    key,
    expected,
    actual: actual[key],
    pass: actual[key] === expected,
  }));
  return {
    project,
    checks,
    passed: checks.filter((c) => c.pass).length,
    exact: checks.every((c) => c.pass),
  };
}

function metrics(rows) {
  const earned = rows.filter((r) => r.valid && !r.fallback);
  const checks = rows.reduce((sum, r) => sum + r.possible, 0);
  const passed = earned.reduce((sum, r) => sum + r.passed, 0);
  const equal = earned.filter((r) => r.exact).length;
  return {
    attempts: rows.length,
    validOutputs: rows.filter((r) => r.valid).length,
    validWithoutFallback: earned.length,
    fallbacks: rows.filter((r) => r.fallback).length,
    errors: rows.filter((r) => r.error).length,
    exact: equal,
    passed,
    checks,
    fraction: checks ? passed / checks : null,
  };
}

export function summarize(study) {
  const offline = study.trials.filter((r) => r.requested === "local");
  const model = study.trials.filter((r) => r.requested === "ai");
  const comparisons = [];
  for (const a of model) {
    const b = offline.find((r) => r.id === a.id);
    if (a.valid && b?.valid && !a.fallback)
      comparisons.push(a.passed - b.passed);
  }
  return {
    local: metrics(offline),
    ai: study.paired ? metrics(model) : null,
    validPairs: comparisons.length,
    modelHigher: comparisons.filter((d) => d > 0).length,
    tied: comparisons.filter((d) => d === 0).length,
    localHigher: comparisons.filter((d) => d < 0).length,
  };
}

export async function runStudy({
  sdk,
  paired = false,
  availability = "unavailable",
  signal,
  generate = generateScene,
  onProgress = () => {},
  pause = () => Promise.resolve(),
}) {
  if (!sdk?.compileScene) throw Error("Genesis SDK unavailable");
  if (
    paired &&
    !["available", "downloadable", "downloading"].includes(availability)
  )
    throw Error("No on-device Prompt API is available");
  const study = {
    format: "ag-genesis-study-1",
    generatorVersion: "10.9.0-alpha.7",
    corpus: "G1",
    corpusHash,
    paired,
    availability,
    automation: globalThis.navigator?.webdriver === true,
    planned: cases.length * (paired ? 2 : 1),
    status: "running",
    rubric:
      "Each requested field counts once. Invalid outputs and fallbacks earn zero. Pairs require two valid outputs without fallback.",
    cases,
    trials: [],
  };
  try {
    for (const [index, item] of cases.entries()) {
      // First inference starts within the user gesture that requested the run.
      const order = paired
        ? index % 2
          ? ["local", "ai"]
          : ["ai", "local"]
        : ["local"];
      for (const requested of order) {
        signal?.throwIfAborted();
        const trial = {
          id: item.id,
          requested,
          actual: null,
          valid: false,
          fallback: false,
          possible: Object.keys(item.expected).length,
          earned: 0,
        };
        onProgress(study, trial);
        const start = performance.now();
        try {
          const result = await generate(item.prompt, {
            useAI: requested === "ai",
            signal,
          });
          trial.actual = result.mode;
          trial.fallback = requested === "ai" && result.mode === "local";
          if (!trial.fallback && result.mode !== requested)
            throw Error("Incorrect execution mode");
          const score = await evaluate(item, result, sdk);
          Object.assign(trial, score, {
            valid: true,
            earned: trial.fallback ? 0 : score.passed,
          });
        } catch (e) {
          if (signal?.aborted || e?.name === "AbortError") throw e;
          trial.error = trial.actual ? "validation" : "generation";
        }
        signal?.throwIfAborted();
        trial.elapsedMs = performance.now() - start;
        study.trials.push(trial);
        onProgress(study, null);
        await pause();
      }
    }
    study.status = "complete";
  } catch (e) {
    if (!signal?.aborted && e?.name !== "AbortError") throw e;
    study.status = "cancelled";
  }
  study.summary = summarize(study);
  return study;
}
