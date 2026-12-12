// node tools/adventure.mjs play/lumen.json [--replay play/route.json] [--out game.html]
import { readFileSync, writeFileSync } from "node:fs";
import { createAdventure, validateAdventure } from "../src/adventure.js";

function requireField(ok, path, message) {
  if (!ok) throw Object.assign(new Error(message), { path });
}
function read(file) {
  try {
    return JSON.parse(readFileSync(file, "utf8"));
  } catch (e) {
    throw Object.assign(e, { path: file });
  }
}
function replay(doc, commands) {
  requireField(Array.isArray(commands), "replay", "expected an array");
  const sim = createAdventure(doc);
  let total = 0;
  for (const [i, c] of commands.entries()) {
    const at = "replay[" + i + "]";
    requireField(
      c &&
        typeof c === "object" &&
        !Array.isArray(c) &&
        Object.keys(c).every((k) => ["ticks", "x", "z", "dash"].includes(k)),
      at,
      "expected {ticks,x,z,dash}",
    );
    requireField(
      Number.isSafeInteger(c.ticks) && c.ticks > 0,
      at + ".ticks",
      "expected positive integer",
    );
    total += c.ticks;
    requireField(
      total <= 1000000,
      at + ".ticks",
      "replay exceeds one million steps",
    );
    for (const axis of ["x", "z"])
      requireField(
        Number.isFinite(c[axis]) && Math.abs(c[axis]) <= 1,
        at + "." + axis,
        "expected number in [-1,1]",
      );
    requireField(typeof c.dash === "boolean", at + ".dash", "expected boolean");
    for (let j = 0; j < c.ticks; j++) sim.step(c);
  }
  return sim.state();
}
try {
  const [file, ...args] = process.argv.slice(2);
  const options = new Map();
  const usage =
    "node tools/adventure.mjs PROJECT.json [--replay ROUTE.json] [--out NEW.html]";
  requireField(file && !file.startsWith("--"), "args", usage);
  for (let i = 0; i < args.length; i += 2) {
    const flag = args[i],
      value = args[i + 1];
    requireField(
      ["--replay", "--out"].includes(flag) &&
        !options.has(flag) &&
        value &&
        !value.startsWith("--"),
      "args",
      usage,
    );
    options.set(flag, value);
  }
  const doc = validateAdventure(read(file));
  const result = { ok: true, title: doc.title, objects: doc.objects.length };
  if (options.has("--replay"))
    result.state = replay(doc, read(options.get("--replay")));
  if (options.has("--out")) {
    const { compileGame } = await import("../play/build.js");
    const render = await compileGame();
    result.output = options.get("--out");
    writeFileSync(result.output, render(doc), { flag: "wx" });
  }
  console.log(JSON.stringify(result));
} catch (e) {
  console.error(
    JSON.stringify({ ok: false, path: e.path ?? "$", message: e.message }),
  );
  process.exitCode = 1;
}
