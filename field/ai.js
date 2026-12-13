import { aiAvailability } from "../creation/generate.js";
import { runStudy } from "./ai-study.js";

const $ = (id) => document.getElementById(id);
let availability = "unavailable",
  running,
  report;
const number = (n, d) => n + " / " + d;
function element(parent, tag, text) {
  const node = document.createElement(tag);
  if (text !== undefined) node.textContent = text;
  parent.append(node);
  return node;
}
function save(data, name) {
  const a = document.createElement("a");
  a.download = name + ".json";
  a.href = URL.createObjectURL(
    new Blob([JSON.stringify(data)], { type: "application/json" }),
  );
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 60000);
}
function controls() {
  const download = ["downloadable", "downloading"].includes(availability);
  $("offline").disabled = Boolean(running);
  $("paired").disabled =
    Boolean(running) ||
    availability === "unavailable" ||
    (download && !$("allow").checked);
  $("allow").disabled = Boolean(running);
  $("consent").hidden = !download;
  $("stop").hidden = !running;
  $("save").disabled = !report;
}
async function discover() {
  availability = await aiAvailability();
  $("availability").textContent = {
    unavailable: "Unavailable here",
    available: "Ready",
    downloading: "Download in progress",
    downloadable: "Download required",
  }[availability];
  $("notice").textContent =
    availability === "unavailable"
      ? "Use a compatible browser with the Prompt API on HTTPS or localhost for paired runs. Offline mode needs no model."
      : "Only the comparison uses your browser’s local Prompt API. First use can take time. All prompts and results stay on this device.";
  controls();
}

function stats(id, m) {
  const host = $(id);
  host.replaceChildren();
  if (!m?.attempts) {
    host.textContent = "No results";
    return;
  }
  const list = element(host, "dl");
  const rows = [
    ["Requirements met", number(m.passed, m.checks)],
    ["Exact prompts", number(m.exact, m.attempts)],
    ["Valid without fallback", number(m.validWithoutFallback, m.attempts)],
    ["Fallbacks / errors", m.fallbacks + " / " + m.errors],
  ];
  for (const [title, value] of rows) {
    const cell = element(list, "div");
    element(cell, "dt", title);
    element(cell, "dd", value);
  }
}
function render(data) {
  const { local, ai, validPairs, modelHigher, tied, localHigher } =
    data.summary;
  stats("localStats", local);
  stats("aiStats", ai);
  $("pairing").textContent = !ai
    ? "Offline only. No model comparison was made."
    : validPairs
      ? validPairs +
        " valid pairs · Model higher on " +
        modelHigher +
        " · Tied on " +
        tied +
        " · Offline higher on " +
        localHigher
      : "No valid model pairs. No comparative conclusion is available.";
  const host = $("results");
  host.replaceChildren();
  for (const task of data.cases) {
    const rows = data.trials.filter((r) => r.id === task.id);
    if (!rows.length) continue;
    const row = element(host, "details");
    const title = element(row, "summary");
    element(title, "span", task.id + " / " + task.family).className = "code";
    title.append(task.prompt);
    for (const run of rows) {
      const line = element(row, "div");
      line.className = "trial";
      const path =
        run.requested === "local"
          ? "Offline"
          : run.fallback
            ? "AI → fallback"
            : "AI";
      element(line, "b", path + " · " + number(run.earned, run.possible));
      if (run.valid) {
        const differences = run.checks
          .filter((c) => !c.pass)
          .map(
            (c) =>
              c.key +
              " expected " +
              c.expected +
              ", got " +
              (c.actual ?? "none"),
          );
        const msg = run.fallback
          ? "Offline fallback. No model credit. "
          : differences.length
            ? ""
            : "All checks passed";
        element(line, "span", msg + differences.join(" · ")).className =
          differences.length || run.fallback ? "bad" : "";
        const button = element(line, "button", "Save project");
        button.onclick = () =>
          save(
            run.project,
            "Genesis-" +
              task.id +
              "-" +
              run.requested +
              (run.fallback ? "-fallback" : ""),
          );
      } else element(line, "span", run.error + " failed").className = "bad";
    }
  }
}
async function start(paired) {
  if (running || (paired && $("paired").disabled)) return;
  running = new AbortController();
  report = null;
  controls();
  $("progress").value = 0;
  $("results").replaceChildren();
  $("pairing").textContent = "";
  stats("localStats", null);
  stats("aiStats", null);
  try {
    report = await runStudy({
      sdk: globalThis.AGPlus,
      paired,
      availability,
      signal: running.signal,
      onProgress: (s, t) => {
        $("progress").max = s.planned;
        $("progress").value = s.trials.length;
        $("state").textContent =
          number(s.trials.length, s.planned) +
          " finished" +
          (t
            ? " · " +
              t.id +
              " · " +
              (t.requested === "local" ? "Offline" : "On-device AI")
            : "");
      },
      pause: () => new Promise((resolve) => setTimeout(resolve, 10)),
    });
    render(report);
    $("state").textContent =
      (report.status === "cancelled"
        ? "Stopped · Partial report"
        : "Complete") +
      " · " +
      number(report.trials.length, report.planned) +
      " attempts";
  } catch {
    $("state").textContent =
      "Study unavailable. Check the local SDK and browser support.";
  } finally {
    running = null;
    $("allow").checked = false;
    controls();
    void discover();
  }
}
$("allow").onchange = controls;
$("offline").onclick = () => start(false);
$("paired").onclick = () => start(true);
$("stop").onclick = () => running?.abort();
$("save").onclick = () =>
  report &&
  save(
    report,
    "AG-Genesis-G1-" +
      (report.paired ? "paired" : "offline") +
      "-" +
      report.status,
  );
void discover();
