import { starRoom } from "./levels.js";
import { tideLock } from "./doors.js";
import { beacon } from "./project.js";

export function levelMenu(game, act) {
  const root = document.getElementById("level-menu");
  root.replaceChildren();
  function el(parent, tag, text = "", style = "") {
    const e = document.createElement(tag);
    e.className = style;
    e.textContent = text;
    parent.append(e);
    return e;
  }
  function button(parent, text, fn, label) {
    const b = el(parent, "button", text);
    b.onclick = fn;
    if (label) b.setAttribute("aria-label", label);
    return b;
  }
  const head = el(root, "div", "", "logic-head");
  el(head, "strong", "Levels");
  button(head, "Done", () => root.close());
  if (game.levels.length > 1) {
    const input = el(el(root, "label", "Game title"), "input");
    input.maxLength = 72;
    input.value = game.title;
    input.onchange = () => act("title", game.active, input.value);
    const label = el(root, "label");
    const checkpoints = el(label, "input");
    checkpoints.type = "checkbox";
    checkpoints.checked = game.checkpoints === true;
    label.append("Save level checkpoints in exported games");
    checkpoints.onchange = () =>
      act("checkpoints", game.active, checkpoints.checked);
  }
  el(
    root,
    "p",
    "Play starts at the selected level. New games start at level 1. Checkpoints let returning players resume on the same browser. Finish all objectives to advance, or choose Continue in a free exploration scene.",
  );
  const list = el(root, "div", "", "level-list");
  game.levels.forEach((level, i) => {
    const line = el(list, "div", "", "level-item");
    if (i === game.active) line.classList.add("current");
    const num = i + 1;
    el(line, "b", String(num).padStart(2, "0"));
    const info = el(line, "div");
    el(info, "div", level.title);
    const count = level.actions.filter((a) => a.type === "collect").length,
      doors = level.doors?.length ?? 0;
    el(
      info,
      "small",
      count || doors
        ? [count ? count + " to collect" : "", doors ? doors + " to open" : ""]
            .filter(Boolean)
            .join(" · ")
        : "Explore freely",
    );
    const tools = el(line, "div", "", "level-tools");
    button(
      tools,
      "↑",
      () => act("up", i),
      "Move level " + num + " up",
    ).disabled = i === 0;
    button(
      tools,
      "↓",
      () => act("down", i),
      "Move level " + num + " down",
    ).disabled = i === game.levels.length - 1;
    button(
      tools,
      "Copy",
      () => act("duplicate", i),
      "Copy level " + num,
    ).disabled = game.levels.length === 12;
    button(
      tools,
      "Remove",
      () => act("remove", i),
      "Remove level " + num,
    ).disabled = game.levels.length === 1;
    button(tools, "Edit", () => act("edit", i), "Edit level " + num);
  });
  el(root, "h3", "Add a level");
  const add = el(root, "div", "", "level-tools");
  for (const [name, make] of [
    ["Star Gate", starRoom],
    ["Tide Lock", tideLock],
    ["Beacon Isle", beacon],
    [
      "Blank",
      () => ({
        format: "genesis-1",
        title: "Untitled",
        actions: [],
        scene: { format: "ag-scene-1", nodes: [], meshes: [] },
      }),
    ],
  ]) {
    button(add, "+ " + name, () =>
      act("append", game.active, make()),
    ).disabled = game.levels.length === 12;
  }
  button(add, "Import JSON", () => act("import")).disabled =
    game.levels.length === 12;
  el(root, "p", "", "level-warning").setAttribute("role", "alert");
  button(root, "Play from level 1", () => act("play")).className = "primary";
  if (!root.open) root.showModal();
}
