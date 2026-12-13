// Only the two Genesis recipe schemas are supported. Keep the contract explicit
// so a new field, range, or constraint cannot silently widen the decoder.
const recipe = {
  biome: ["island", "city", "snow", "forest", "desert", "volcano"],
  focus: ["portal", "temple", "lighthouse", "cave", "none"],
  props: ["palms", "pines", "cacti", "crystals", "towers"],
  time: ["day", "sunset", "night"],
  accent: ["gold", "pink", "cyan", "green", "red", "violet", "blue"],
  count: [0, 24],
  collectibles: [0, 12],
  waterfall: [true, false],
  bridge: [true, false],
};
const puzzle = {
  ...recipe,
  switchCount: [2, 6],
  condition: ["sequence", "all", "any"],
  pattern: ["ascending", "descending", "alternating"],
};

function requireSchema(ok) {
  if (!ok) throw new TypeError("Unsupported Genesis response schema");
}

function exactKeys(object, names) {
  requireSchema(
    object &&
      Object.getPrototypeOf(object) === Object.prototype &&
      Reflect.ownKeys(object).length === names.length &&
      names.every((name) => Object.hasOwn(object, name)),
  );
}

function sameMembers(list, members) {
  requireSchema(
    Array.isArray(list) &&
      list.length === members.length &&
      members.every((value) => list.includes(value)),
  );
}

function choices(field, values) {
  if (typeof values[0] === "number") {
    exactKeys(field, ["type", "minimum", "maximum"]);
    const [min, max] = values;
    requireSchema(
      field.type === "integer" &&
        field.minimum === min &&
        field.maximum === max,
    );
    return Array.from({ length: max - min + 1 }, (_, i) => min + i);
  }
  if (typeof values[0] === "boolean") {
    exactKeys(field, ["type"]);
    requireSchema(field.type === "boolean");
  } else {
    exactKeys(field, ["type", "enum"]);
    requireSchema(field.type === "string");
    sameMembers(field.enum, values);
  }
  return values;
}

// First encode a JSON token, then quote the literal characters in GBNF.
function literal(value) {
  return JSON.stringify(JSON.stringify(value));
}

export function grammar(schema) {
  exactKeys(schema, ["type", "properties", "required", "additionalProperties"]);
  requireSchema(
    schema.type === "object" && schema.additionalProperties === false,
  );
  const fields =
    schema.properties && Object.hasOwn(schema.properties, "switchCount")
      ? puzzle
      : recipe;
  const names = Object.keys(fields);
  exactKeys(schema.properties, names);
  sameMembers(schema.required, names);
  const rules = [];
  const pairs = names.map((key, i) => {
    const options = choices(schema.properties[key], fields[key]);
    const name = "value-" + i;
    rules.push(name + " ::= " + options.map(literal).join(" | "));
    return literal(key) + ' ":" " "? ' + name;
  });
  const root = 'root ::= "{" ' + pairs.join(' "," " "? ') + ' "}"';
  return [root, ...rules].join("\n") + "\n";
}
