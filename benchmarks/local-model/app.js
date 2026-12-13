import { Wllama } from "./node_modules/@wllama/wllama/esm/index.js";
import { grammar } from "./grammar.js";
import { generateScene } from "../../creation/generate.js";
import { compileScene } from "../../src/project.js";
import { runStudy, evaluate } from "../../field/ai-study.js";

const $ = (id) => document.getElementById(id);
const status = (text) => ($("status").textContent = text);
const result = (text) => ($("result").textContent = text);
const sha = "74a4da8c9fdbcd15bd1f6d01d621410d31c6fc00986f5eb687824e7b93d7a9db";
const sdk = { compileScene };
const config = { n_ctx: 1024, n_batch: 256, n_threads: 3, seed: 42 };
let model,
  controller,
  project,
  alternative,
  study,
  records = [],
  loadMs;
function busy(active) {
  $("make").disabled = $("run").disabled = active || !model;
  $("load").disabled = $("file").disabled = active || !!model;
  $("stop").disabled = !active || !controller;
  $("report").disabled = active || !study;
  $("project").disabled = active || !project;
  $("rules").disabled = active || !alternative;
  $("prompt").disabled = active;
}
function save(data, name) {
  const url = URL.createObjectURL(
    new Blob([JSON.stringify(data)], { type: "application/json" }),
  );
  const link = document.createElement("a");
  link.href = url;
  link.download = name;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 10000);
}
$("load").onclick = async () => {
  const file = $("file").files[0];
  if (!file) return status("Choose the model file first.");
  busy(true);
  try {
    status("Checking model file…");
    if (file.size !== 491400032)
      throw Error(
        "Wrong file size. Select Q4_K_M from Qwen2.5-0.5B-Instruct-GGUF.",
      );
    const digest = await crypto.subtle.digest(
      "SHA-256",
      await file.arrayBuffer(),
    );
    if (
      Array.from(new Uint8Array(digest), (v) =>
        v.toString(16).padStart(2, "0"),
      ).join("") !== sha
    )
      throw Error("Model SHA-256 mismatch.");
    status("Loading Qwen in this tab…");
    const start = performance.now();
    const candidate = new Wllama(
      { default: "/runtime.wasm" },
      { suppressNativeLog: true },
    );
    await candidate.loadModel([file], config);
    model = candidate;
    loadMs = performance.now() - start;
    status("Ready · Qwen on CPU");
  } catch (e) {
    status("Load failed · " + e.message);
  } finally {
    busy(false);
  }
};
globalThis.genesisLabProvider = {
  async create() {
    if (!model) throw Error("Load a model first");
    return {
      async prompt(instruction, { responseConstraint, signal }) {
        const puzzle = !!responseConstraint.properties.switchCount;
        const fields = Object.entries(responseConstraint.properties)
          .map(
            ([k, f]) =>
              k +
              "=" +
              (f.enum?.join("|") ??
                (f.type === "boolean"
                  ? "true|false"
                  : f.minimum + ".." + f.maximum)),
          )
          .join(", ");
        const prompt =
          "<|im_start|>system\nYou translate scenes into compact JSON. Use only these choices: " +
          fields +
          ". Return one JSON object.<|im_end|>\n<|im_start|>user\n" +
          instruction +
          "<|im_end|>\n<|im_start|>assistant\n";
        const t = performance.now(),
          record = { puzzle, tokens: 0 };
        records.push(record);
        try {
          const answer = await model.createCompletion({
            prompt,
            max_tokens: 150,
            abortSignal: signal,
            temperature: 0,
            seed: 42,
            grammar: grammar(responseConstraint),
          });
          const reply = answer.choices[0].text;
          record.tokens = answer.usage.completion_tokens;
          record.reply = reply;
          return reply;
        } catch (e) {
          record.error = e.message;
          console.error(e.message);
          throw e;
        } finally {
          record.ms = performance.now() - t;
        }
      },
      destroy() {},
    };
  },
};
async function perform(compare) {
  controller = new AbortController();
  const { signal } = controller;
  if (compare) study = null;
  project = alternative = null;
  records = [];
  busy(true);
  result("");
  try {
    if (compare) {
      const data = await runStudy({
        sdk,
        paired: true,
        availability: "available",
        signal,
        onProgress: (s, t) => {
          if (t)
            status(
              t.id + " · " + (t.requested === "ai" ? "Qwen" : "offline rules"),
            );
          else
            result(
              s.trials
                .map(
                  (r) =>
                    r.id +
                    "  " +
                    r.requested +
                    "  " +
                    r.earned +
                    "/" +
                    r.possible +
                    (r.fallback ? " fallback" : r.error ? " failed" : ""),
                )
                .join("\n"),
            );
        },
      });
      study = {
        format: "ag-wasm-study-1",
        model: "Qwen2.5-0.5B-Instruct-Q4_K_M",
        sha256: sha,
        engine: "wllama 4.0.0",
        config,
        threads: model.getNumThreads(),
        loadMs,
        records,
        data,
      };
      status(data.status + " · " + data.summary.validPairs + " valid pairs");
      result(JSON.stringify(data.summary, null, 2));
    } else {
      const prompt = $("prompt").value;
      status("Generating scene…");
      const generated = await generateScene(prompt, { useAI: true, signal });
      const checked = await evaluate(
        { id: prompt.slice(0, 64), expected: {} },
        generated,
        sdk,
      );
      project = checked.project;
      status(
        generated.mode === "ai"
          ? "Qwen · Editable scene ready"
          : "Offline fallback · Model output unavailable",
      );
      if (generated.mode === "ai") {
        const local = await generateScene(prompt, { signal });
        alternative = (
          await evaluate({ id: prompt.slice(0, 64), expected: {} }, local, sdk)
        ).project;
        const describe = (value) =>
          typeof value === "object" ? JSON.stringify(value) : String(value);
        const rows = Object.keys(local.recipe).map((k) => {
          const a = describe(generated.recipe[k]),
            b = describe(local.recipe[k]);
          return k.padEnd(15) + a.padEnd(14) + b + (a === b ? "" : "  *");
        });
        result(
          [
            "Field          Qwen          Rules",
            "",
            ...rows,
            "",
            "* Different choices. Save project uses Qwen.",
          ].join("\n"),
        );
      } else result(JSON.stringify(generated.recipe, null, 2));
    }
  } catch (e) {
    status(signal.aborted ? "Stopped" : "Failed · " + e.message);
  } finally {
    controller = null;
    busy(false);
  }
}
$("rules").onclick = () => save(alternative, "Genesis-rules.json");
$("prompt").oninput = () => {
  project = alternative = null;
  $("project").disabled = $("rules").disabled = true;
  result("");
};
$("make").onclick = () => perform(false);
$("run").onclick = () => perform(true);
$("stop").onclick = () => controller?.abort();
$("project").onclick = () => save(project, "Genesis-local.json");
$("report").onclick = () => save(study, "Genesis-WASM-G1.json");
busy(false);
