import { createBlueprint } from "../src/blueprint.js";
const $ = (s) => document.querySelector(s),
  doc = JSON.parse($("#data").textContent),
  map = $("#map"),
  status = $("#status"),
  hint = $("#hint");
let index = 0,
  level,
  width,
  tiles,
  game,
  s;
document.title = doc.title + " • AG+";
$("b").textContent = doc.title;
function resize() {
  const size = Math.max(
    12,
    Math.min(
      74,
      (Math.min(innerWidth * 0.89, 640) - 3 * (width - 1)) / width,
      (innerHeight * 0.9 - 245) / level.map.length,
    ),
  );
  map.style.gridTemplateColumns = "repeat(" + width + "," + size + "px)";
  map.style.gridAutoRows = size + "px";
  map.style.width = "max-content";
  map.style.fontSize = size * 0.54 + "px";
  const canvas = $("canvas");
  canvas.width = innerWidth;
  canvas.height = innerHeight;
  const ctx = canvas.getContext("2d");
  for (let i = 0; i < 350; i++) {
    ctx.fillStyle = "rgba(191,222,255," + (i % 10) / 18 + ")";
    ctx.beginPath();
    ctx.arc(
      Math.random() * innerWidth,
      Math.random() * innerHeight,
      0.4 + Math.random(),
      0,
      2 * Math.PI,
    );
    ctx.fill();
  }
}
function load(i) {
  index = i;
  level = doc.levels[i];
  width = level.map[0].length;
  tiles = level.map.join("");
  game = createBlueprint(doc, i);
  document.body.style.setProperty("--c", level.color);
  $("h1").textContent = level.name;
  $("#rule").textContent = [
    tiles.includes("*") ? "Collect gold stars" : "",
    tiles.includes("O") ? "Push blocks onto diamonds" : "",
    tiles.includes("~") ? "Slide across ice" : "",
    "Reach the portal",
  ]
    .filter(Boolean)
    .join(" · ");
  map.replaceChildren(
    ...Array.from(tiles, () => document.createElement("div")),
  );
  resize();
  render(game.state());
}
function render(state) {
  s = state;
  $("header span").textContent =
    index + 1 + " / " + doc.levels.length + "  ·  " + s.moves + " moves";
  status.textContent = s.won
    ? "Orbit complete in " + s.moves + " moves"
    : s.open
      ? "Portal open"
      : "";
  hint.textContent = s.won
    ? index + 1 < doc.levels.length
      ? "Next level"
      : "Play again"
    : "Hint";
  for (let i = 0; i < tiles.length; i++) {
    const cell = map.children[i],
      t = tiles[i],
      cube = s.cubes.includes(i),
      star = s.stars.includes(i);
    cell.className =
      "tile " +
      ({ "#": "wall", "~": "ice", E: s.open ? "exit open" : "exit" }[t] || "") +
      (cube ? " cube" : "") +
      (s.player === i ? " hero" : "") +
      (star ? " star" : "");
    cell.textContent = t === "E" ? "◎" : star ? "✦" : t === "X" ? "◇" : "";
    if (cube && t === "X") cell.style.boxShadow = "0 0 .4em var(--c)";
    else cell.style.boxShadow = "";
  }
}
function move(dir) {
  render(game.move(dir));
}
$("#reset").onclick = () => render(game.reset());
$("#undo").onclick = () => render(game.undo());
hint.onclick = () => {
  if (s.won) return load((index + 1) % doc.levels.length);
  const result = game.hint(50000);
  status.textContent =
    result.status === "solved"
      ? "Move " +
        { U: "up ↑", D: "down ↓", L: "left ←", R: "right →" }[result.moves[0]]
      : result.status === "impossible"
        ? "Blocked. Undo a move."
        : "Hint search limit reached.";
};
addEventListener("keydown", (e) => {
  const dir = {
    ArrowUp: "U",
    ArrowDown: "D",
    ArrowLeft: "L",
    ArrowRight: "R",
    KeyW: "U",
    KeyA: "L",
    KeyS: "D",
    KeyD: "R",
  }[e.code];
  if (dir) {
    e.preventDefault();
    move(dir);
  }
  if (e.code === "KeyZ") $("#undo").click();
  if (e.code === "KeyR") $("#reset").click();
});
let down;
map.onpointerdown = (e) => {
  map.setPointerCapture(e.pointerId);
  down = [e.clientX, e.clientY];
};
map.onpointerup = (e) => {
  if (!down) return;
  let x = e.clientX - down[0],
    y = e.clientY - down[1];
  down = null;
  if (Math.hypot(x, y) < 10) {
    const r = map.children[s.player].getBoundingClientRect();
    x = e.clientX - r.left - r.width / 2;
    y = e.clientY - r.top - r.height / 2;
    if (Math.hypot(x, y) < r.width * 0.4) return;
  }
  move(Math.abs(x) > Math.abs(y) ? (x > 0 ? "R" : "L") : y > 0 ? "D" : "U");
};
map.onpointercancel = () => (down = null);
addEventListener("resize", resize);
load(0);
