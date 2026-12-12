import { validateBlueprint, solveBlueprint } from "../src/blueprint.js";
import atlas from "./atlas.json";
const $ = (s) => document.querySelector(s),
  input = $("#source"),
  result = $("#result"),
  report = $("#report"),
  badge = $("#badge");
let revision = 0,
  game = "",
  name = "Puzzle";
function message(msg, error = false) {
  result.textContent = msg;
  result.classList.toggle("error", error);
}
function dirty() {
  revision++;
  game = "";
  $("#export").disabled = true;
  badge.textContent = "Previous build";
  report.replaceChildren();
  message("Changes pending");
}
function download(file, body, type) {
  const a = document.createElement("a");
  a.download = file;
  a.href = URL.createObjectURL(new Blob([body], { type }));
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 30000);
}
function format(doc) {
  return JSON.stringify(doc, null, 2);
}
async function run(scroll = true) {
  dirty();
  const token = revision;
  try {
    const doc = validateBlueprint(JSON.parse(input.value));
    const solutions = [];
    for (const [index, level] of doc.levels.entries()) {
      message("Checking " + (index + 1) + " / " + doc.levels.length + "…");
      await new Promise((resolve) => setTimeout(resolve, 0));
      if (token !== revision) return;
      const solved = solveBlueprint(doc, index);
      if (solved.status !== "solved")
        throw Error(
          "Level " +
            (index + 1) +
            (solved.status === "budget"
              ? " exceeded 50,000 states. Simplify the map."
              : " has no solution."),
        );
      solutions.push(solved.moves);
    }
    name = doc.title.replace(/[^a-zA-Z0-9_-]+/g, "-").slice(0, 40) || "Puzzle";
    game = GAME_TEMPLATE.replace("GAME_DATA", () =>
      JSON.stringify(doc).replaceAll("<", "\\u003c"),
    );
    $("iframe").srcdoc = game;
    for (const [i, seq] of solutions.entries()) {
      const line = document.createElement("li"),
        code = document.createElement("code");
      line.textContent = doc.levels[i].name + " · " + seq.length + " moves";
      code.textContent = seq.replace(
        /[UDLR]/g,
        (c) => ({ U: "↑", D: "↓", L: "←", R: "→" })[c],
      );
      line.append(code);
      report.append(line);
    }
    badge.textContent = doc.title;
    message(solutions.length + " / " + solutions.length + " solvable");
    $("#export").disabled = false;
    if (scroll && innerWidth <= 820) $("#preview").scrollIntoView();
  } catch (e) {
    message(e.message, true);
  }
}
input.oninput = dirty;
input.onkeydown = (e) => {
  if ((e.metaKey || e.ctrlKey) && e.key === "Enter") {
    e.preventDefault();
    run();
  }
};
$("#run").onclick = () => run();
$("#sample").onclick = () => {
  if (
    input.value !== format(atlas) &&
    !confirm("Replace the current JSON with Atlas?")
  )
    return;
  input.value = format(atlas);
  run(false);
};
$("#export").onclick = () => {
  if (game) download(name + ".html", game, "text/html");
};
$("#save").onclick = () => {
  try {
    const doc = JSON.parse(input.value);
    download(
      "blueprint.json",
      JSON.stringify(doc, null, 2),
      "application/json",
    );
  } catch (e) {
    message(e.message, true);
  }
};
$("#import").onclick = () => $("#file").click();
$("#file").onchange = async (e) => {
  const file = e.target.files[0];
  e.target.value = "";
  if (!file) return;
  try {
    if (file.size > 256000) throw Error("Choose JSON smaller than 256 KB.");
    const text = await file.text();
    const doc = JSON.parse(text);
    input.value = format(doc);
    run(false);
  } catch (e) {
    message(e.message, true);
  }
};
input.value = format(atlas);
run(false);
