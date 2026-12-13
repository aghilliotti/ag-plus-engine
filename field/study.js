import "../benchmarks/device-lab.js";
const $ = (id) => document.getElementById(id);
const rows = [
  ["blank", "Start a blank scene"],
  ["import", "Import GLB"],
  ["collectible", "Create collectible"],
  ["undo", "Move and undo"],
  ["restore", "Recover after reload"],
  ["export", "Export HTML"],
  ["win", "Collect offline"],
];
let started, report, clock;
if (navigator.webdriver) {
  $("source").value = "synthetic";
  $("source").disabled = true;
}
const tasks = rows.map(([id, title]) => {
  const label = document.createElement("label");
  label.textContent = title;
  const choice = document.createElement("select");
  choice.disabled = true;
  for (const [text, value] of [
    ["Unobserved", "unobserved"],
    ["Unaided", "unaided"],
    ["With help", "assisted"],
    ["Stuck", "stuck"],
  ])
    choice.add(new Option(text, value));
  const task = { id, outcome: "unobserved", elapsedSeconds: null };
  choice.onchange = () => {
    task.outcome = choice.value;
    task.elapsedSeconds = choice.value === "unobserved" ? null : seconds();
  };
  label.append(choice);
  $("tasks").append(label);
  return { choice, task };
});
function seconds() {
  return Math.round((performance.now() - started) / 1000);
}
$("start").onclick = () => {
  started = performance.now();
  $("start").disabled = true;
  $("source").disabled = true;
  $("finish").disabled = false;
  for (const { choice } of tasks) choice.disabled = false;
  const update = () => {
    $("elapsed").textContent = seconds() + " seconds elapsed";
  };
  update();
  clock = setInterval(update, 1000);
};
$("finish").onclick = () => {
  clearInterval(clock);
  const durationSeconds = seconds();
  $("finish").disabled = true;
  for (const { choice } of tasks) choice.disabled = true;
  report = {
    schema: "ag-creator-1",
    source: navigator.webdriver ? "synthetic" : $("source").value,
    sessionId: Array.from(crypto.getRandomValues(new Uint8Array(16)), (b) =>
      b.toString(16).padStart(2, "0"),
    ).join(""),
    durationSeconds,
    tasks: tasks.map((row) => row.task),
  };
  const success = report.tasks.filter((t) => t.outcome === "unaided").length;
  const observed = report.tasks.filter(
    (t) => t.outcome !== "unobserved",
  ).length;
  $("elapsed").textContent = [
    observed
      ? success + " of " + observed + " observed tasks unaided"
      : "No tasks observed",
    tasks.length - observed + " unobserved",
    durationSeconds + " s",
  ].join(" · ");
  $("save").disabled = false;
};
$("save").onclick = () => {
  const link = document.createElement("a");
  link.href = URL.createObjectURL(
    new Blob([JSON.stringify(report, null, 2)], { type: "application/json" }),
  );
  link.download = "ag-creator.json";
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 2000);
};
