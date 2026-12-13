// Compare cohorts only after reviewing provenance and the playtest protocol.
import { readFileSync, statSync } from "node:fs";
import { createHash } from "node:crypto";
import { pathToFileURL } from "node:url";
import { isDeepStrictEqual } from "node:util";

function check(ok, reason) {
  if (!ok) throw Error(reason);
}
function exact(row, keys) {
  check(
    row &&
      Object.getPrototypeOf(row) === Object.prototype &&
      Object.keys(row).length === keys.length &&
      keys.every((k) => Object.hasOwn(row, k)),
    "Unexpected fields",
  );
}
const routes = ["shell-first", "wind-first", "neither", "unobserved"];
const count = (n) => Number.isSafeInteger(n) && n >= 0;
function validate(s, synthetic) {
  exact(s, [
    "code",
    "synthetic",
    "durationMs",
    "firstActionMs",
    "confusion",
    "help",
    "route",
    "outcome",
    "replay",
    "enjoyment",
  ]);
  check(
    typeof s.code === "string" && /^P-[0-9A-F]{6}$/.test(s.code),
    "Invalid code",
  );
  check(s.synthetic === synthetic, "Inconsistent synthetic label");
  check(
    count(s.durationMs) &&
      (s.firstActionMs === null ||
        (count(s.firstActionMs) && s.firstActionMs <= s.durationMs)),
    "Invalid elapsed time",
  );
  check(count(s.confusion) && count(s.help), "Invalid event count");
  check(
    routes.includes(s.route) &&
      ["completed", "stalled"].includes(s.outcome) &&
      ["yes", "no", "unobserved"].includes(s.replay),
    "Invalid outcome",
  );
  check(
    s.enjoyment === null ||
      (Number.isInteger(s.enjoyment) && s.enjoyment >= 1 && s.enjoyment <= 10),
    "Invalid rating",
  );
}
function distribution(rows, key) {
  const xs = rows
    .map((s) => s[key])
    .filter((x) => x !== null)
    .sort((a, b) => a - b);
  const mid = xs.length >> 1;
  return {
    observed: xs.length,
    missing: rows.length - xs.length,
    median: xs.length ? (xs[mid] + xs[(xs.length - 1) >> 1]) / 2 : null,
  };
}
function summarize({ build, synthetic, rows }) {
  const n = rows.length,
    completed = rows.filter((s) => s.outcome === "completed").length;
  const yes = rows.filter((s) => s.replay === "yes").length,
    no = rows.filter((s) => s.replay === "no").length;
  return {
    build,
    source: synthetic ? "synthetic" : "declared-observer",
    sessions: n,
    completed,
    stalled: n - completed,
    unaidedCompletions: rows.filter(
      (s) => s.outcome === "completed" && s.help === 0,
    ).length,
    withHelp: rows.filter((s) => s.help > 0).length,
    withConfusion: rows.filter((s) => s.confusion > 0).length,
    firstActionMs: distribution(rows, "firstActionMs"),
    durationMs: distribution(rows, "durationMs"),
    route: Object.fromEntries(
      routes.map((r) => [r, rows.filter((s) => s.route === r).length]),
    ),
    enjoyment: distribution(rows, "enjoyment"),
    replay: {
      yes,
      no,
      unobserved: n - yes - no,
      observedFraction: yes + no ? yes / (yes + no) : null,
      minimumFraction: yes / n,
    },
  };
}
export function analyze(reports) {
  check(Array.isArray(reports) && reports.length, "Supply at least one report");
  const groups = new Map(),
    seen = new Map();
  let duplicates = 0;
  for (const report of reports) {
    exact(report, ["schema", "build", "synthetic", "sessions"]);
    const { schema, build, synthetic, sessions } = report;
    check(
      schema === "eden-playtest/1" && typeof synthetic === "boolean",
      "Invalid report",
    );
    check(
      typeof build === "string" &&
        (build === "unknown" || /^[a-f0-9]{64}$/.test(build)),
      "Invalid build",
    );
    check(Array.isArray(sessions) && sessions.length, "Missing sessions");
    const key = build + "/" + synthetic;
    if (!groups.has(key)) groups.set(key, { build, synthetic, rows: [] });
    for (const s of sessions) {
      validate(s, synthetic);
      const previous = seen.get(s.code);
      if (previous) {
        check(
          previous.key === key && isDeepStrictEqual(previous.s, s),
          "Conflicting participant code",
        );
        duplicates++;
        continue;
      }
      seen.set(s.code, { key, s });
      groups.get(key).rows.push(s);
    }
  }
  return {
    schema: "eden-summary/1",
    duplicates,
    groups: Array.from(groups.values(), summarize),
    warning:
      "Labels are self-reported. Verify build hashes, independent participation and observation records separately.",
  };
}
if (
  process.argv[1] &&
  pathToFileURL(process.argv[1]).href === import.meta.url
) {
  try {
    const inputs = [];
    const rows = process.argv.slice(2).map((file) => {
      check(statSync(file).size <= 4 * 1024 * 1024, "File exceeds 4 MiB");
      const bytes = readFileSync(file);
      inputs.push(createHash("sha256").update(bytes).digest("hex"));
      return JSON.parse(bytes);
    });
    console.log(JSON.stringify({ ...analyze(rows), inputs }, null, 2));
  } catch (e) {
    console.error(e instanceof SyntaxError ? "Invalid JSON" : e.message);
    process.exitCode = 1;
  }
}
