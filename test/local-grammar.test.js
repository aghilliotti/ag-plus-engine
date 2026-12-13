import test from "node:test";
import assert from "node:assert/strict";
import { generateScene } from "../creation/generate.js";
import { grammar } from "../benchmarks/local-model/grammar.js";

async function captureSchemas() {
  const saved = Object.getOwnPropertyDescriptor(globalThis, "LanguageModel");
  const schemas = [];
  Object.defineProperty(globalThis, "LanguageModel", {
    configurable: true,
    value: {
      create: () => ({
        prompt(_, { responseConstraint }) {
          schemas.push(structuredClone(responseConstraint));
          return "{}";
        },
        destroy() {},
      }),
    },
  });
  try {
    for (const prompt of ["A forest", "A puzzle in a forest"]) {
      await generateScene(prompt, { useAI: true });
    }
    assert.equal(schemas.length, 2);
    return schemas;
  } finally {
    if (saved) Object.defineProperty(globalThis, "LanguageModel", saved);
    else delete globalThis.LanguageModel;
  }
}

// Interpret just the emitted GBNF subset. Reject unfamiliar syntax rather than
// silently skipping a token when testing for extra fields or trailing text.
function readRules(source) {
  const [root, ...lines] = source.trimEnd().split("\n");
  const options = new Map();
  for (const line of lines) {
    const [name, values] = line.split(" ::= ");
    assert.match(name, /^value-\d+$/);
    assert.ok(!options.has(name));
    options.set(
      name,
      values.split(" | ").map((value) => JSON.parse(value)),
    );
  }
  assert.ok(root.startsWith("root ::= "));
  let rest = root.slice("root ::= ".length);
  let pattern = "^";
  while (rest) {
    const match = /^("(?:\\.|[^"\\])*"|value-\d+)(\??)(?: |$)/.exec(rest);
    assert.ok(match, rest);
    const [, term, optional] = match;
    const items = term.startsWith('"') ? [JSON.parse(term)] : options.get(term);
    const escaped = items.map((item) =>
      item.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"),
    );
    pattern += "(?:" + escaped.join("|") + ")" + optional;
    rest = rest.slice(match[0].length);
  }
  return { options, accepts: new RegExp(pattern + "(?![\\s\\S])") };
}

test("GBNF exactly covers every value in both live Genesis schemas", async () => {
  for (const schema of await captureSchemas()) {
    const original = structuredClone(schema);
    const source = grammar(schema);
    assert.deepEqual(schema, original);
    const { options, accepts } = readRules(source);
    const sample = {};
    const values = [];
    for (const [name, field] of Object.entries(schema.properties)) {
      const allowed =
        field.enum ??
        (field.type === "boolean"
          ? [true, false]
          : Array.from(
              { length: field.maximum - field.minimum + 1 },
              (_, i) => field.minimum + i,
            ));
      assert.deepEqual(
        options.get("value-" + values.length),
        allowed.map((v) => JSON.stringify(v)),
      );
      values.push([name, allowed]);
      sample[name] = allowed[0];
    }
    assert.equal(options.size, values.length);
    const json = JSON.stringify(sample);
    assert.match(json, accepts);
    assert.match(json.replaceAll(",", ", ").replaceAll(":", ": "), accepts);
    for (const [name, allowed] of values)
      for (const value of allowed)
        assert.match(JSON.stringify({ ...sample, [name]: value }), accepts);
    for (const invalid of [
      json + "\n",
      json + " extra",
      json + json,
      " " + json,
      "{}",
      json.replace('"count":0', '"count":25'),
      json.replace('"bridge":true', '"bridge":1'),
      json.replace("}", ',"x":0}'),
      json.replace("}", ',"count":0}'),
      JSON.stringify({ ...sample, biome: undefined }),
    ])
      assert.doesNotMatch(invalid, accepts);
    schema.required.reverse();
    schema.properties = Object.fromEntries(
      Object.entries(schema.properties).reverse(),
    );
    schema.properties.time.enum.reverse();
    assert.equal(grammar(schema), source);
  }
});

test("unsupported response constraints fail closed", async () => {
  for (const value of [null, undefined, {}, [], false, "recipe"])
    assert.throws(() => grammar(value), TypeError);
  for (const schema of await captureSchemas()) {
    for (const mutate of [
      (s) => s.required.pop(),
      (s) => (s.required[0] = s.required[1]),
      (s) => s.properties.time.enum.push('x"\nroot ::= "junk"'),
      (s) => (s.properties.biome.enum[0] = "unlisted"),
      (s) => (s.additionalProperties = true),
      (s) => (s.anyOf = []),
      (s) => (s.properties.count.maximum = Infinity),
      (s) => (s.properties.count.minimum = -1),
      (s) => (s.properties.waterfall.type = "number"),
      (s) => (s.properties.collectibles.multipleOf = 2),
      (s) => (s.properties.extra = { type: "boolean" }),
      (s) => delete s.properties.bridge,
    ]) {
      const copy = structuredClone(schema);
      mutate(copy);
      assert.throws(() => grammar(copy), TypeError);
    }
  }
});
