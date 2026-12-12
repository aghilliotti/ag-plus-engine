// Blueprint 1: discrete puzzle grids. The same transitions drive play and search.
const axis = { U: [0, -1], D: [0, 1], L: [-1, 0], R: [1, 0] };
function fields(object, keys, path) {
  if (!object || Object.getPrototypeOf(object) !== Object.prototype)
    throw TypeError(path + " must be an object");
  for (const key of Object.keys(object))
    if (!keys.includes(key)) throw TypeError(path + "." + key + " is unknown");
}
function label(value, path) {
  if (
    typeof value !== "string" ||
    !value.trim() ||
    value.length > 48 ||
    /[\x00-\x1f]/.test(value)
  )
    throw TypeError(path + " must contain 1–48 printable characters");
}
export function validateBlueprint(doc) {
  fields(doc, ["version", "title", "levels"], "game");
  if (doc.version !== 1) throw TypeError("version must be 1");
  label(doc.title, "title");
  if (
    !Array.isArray(doc.levels) ||
    !doc.levels.length ||
    doc.levels.length > 32
  )
    throw RangeError("levels must contain 1–32 entries");
  for (const [index, level] of doc.levels.entries()) {
    const p = "levels[" + index + "]";
    fields(level, ["name", "color", "map"], p);
    label(level.name, p + ".name");
    if (typeof level.color !== "string" || !/^#[0-9a-f]{6}$/i.test(level.color))
      throw TypeError(p + ".color needs #RRGGBB");
    const rows = level.map;
    if (!Array.isArray(rows) || rows.length < 3 || rows.length > 12)
      throw RangeError(p + ".map needs 3–12 rows");
    for (const [i, row] of rows.entries()) {
      if (
        typeof row !== "string" ||
        row.length !== rows[0].length ||
        !/^[.#@*OX~E]{3,12}$/.test(row)
      )
        throw TypeError(
          p + ".map[" + i + "] needs 3–12 tiles, equal width, using .#@*OX~E",
        );
    }
    const count = (c) => rows.join("").split(c).length - 1;
    if (count("@") !== 1 || count("E") !== 1)
      throw RangeError(p + " needs exactly one @ and one E");
    if (count("O") !== count("X") || count("O") > 5)
      throw RangeError(p + " needs matching O and X counts, up to 5 pairs");
    if (count("*") > 12) throw RangeError(p + " has more than 12 stars");
  }
  return doc;
}
function board(doc, index) {
  const level = validateBlueprint(doc).levels[index];
  if (!Number.isInteger(index) || index < 0 || !level)
    throw RangeError("Invalid level number");
  const tiles = level.map.join(""),
    width = level.map[0].length;
  const locate = (c) =>
    Array.from({ length: tiles.length }, (_, i) => i).filter(
      (i) => tiles[i] === c,
    );
  const initial = {
    player: tiles.indexOf("@"),
    cubes: locate("O"),
    stars: locate("*"),
  };
  function open(s) {
    return s.stars.length === 0 && s.cubes.every((i) => tiles[i] === "X");
  }
  function step(s, dir) {
    if (!Object.hasOwn(axis, dir)) throw TypeError("Use U, D, L or R");
    if (tiles[s.player] === "E") return s;
    const [dx, dy] = axis[dir],
      next = (i) => i + dx + dy * width;
    const blocked = (i) =>
      (i % width) + dx < 0 ||
      (i % width) + dx >= width ||
      !tiles[next(i)] ||
      tiles[next(i)] === "#";
    let { player, stars, cubes } = s;
    do {
      const dest = next(player);
      if (blocked(player) || (tiles[dest] === "E" && !open({ stars, cubes })))
        break;
      if (cubes.includes(dest)) {
        const push = next(dest);
        if (blocked(dest) || tiles[push] === "E" || cubes.includes(push)) break;
        cubes = cubes.map((c) => (c === dest ? push : c)).sort((a, b) => a - b);
      }
      player = dest;
      if (stars.includes(player)) stars = stars.filter((i) => i !== player);
    } while (tiles[player] === "~");
    return player === s.player ? s : { player, stars, cubes };
  }
  return { initial, open, step, won: (s) => tiles[s.player] === "E" };
}
function search(b, start, limit) {
  if (!Number.isInteger(limit) || limit < 1 || limit > 250000)
    throw RangeError("Search budget must be 1–250000 states");
  const key = (s) =>
    s.player + "|" + s.cubes.join(",") + "|" + s.stars.join(",");
  const seen = new Set([key(start)]),
    queue = [{ s: start, moves: "" }];
  for (let i = 0; i < queue.length; i++) {
    const { s, moves } = queue[i];
    if (b.won(s)) return { status: "solved", moves, visited: seen.size };
    for (const dir of Object.keys(axis)) {
      const dest = b.step(s, dir);
      if (s === dest) continue;
      const k = key(dest);
      if (seen.has(k)) continue;
      if (seen.size >= limit) return { status: "budget", visited: seen.size };
      seen.add(k);
      queue.push({ s: dest, moves: moves + dir });
    }
  }
  return { status: "impossible", visited: seen.size };
}
export function solveBlueprint(doc, index = 0, limit = 50000) {
  const b = board(doc, index);
  return search(b, b.initial, limit);
}
export function createBlueprint(doc, index = 0) {
  const b = board(doc, index);
  const history = [b.initial];
  function state() {
    const s = history.at(-1);
    return {
      player: s.player,
      cubes: [...s.cubes],
      stars: [...s.stars],
      moves: history.length - 1,
      won: b.won(s),
      open: b.open(s),
    };
  }
  return {
    state,
    move(dir) {
      const s = history.at(-1),
        to = b.step(s, dir);
      if (s !== to) history.push(to);
      return state();
    },
    undo() {
      if (history.length > 1) history.pop();
      return state();
    },
    reset() {
      history.length = 1;
      return state();
    },
    hint(limit = 10000) {
      return search(b, history.at(-1), limit);
    },
  };
}
