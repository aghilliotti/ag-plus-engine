import { analyze } from "../field/eden-report.mjs";
import test from "node:test";
import assert from "node:assert/strict";
const row = {
  code: "P-A22EFF",
  synthetic: false,
  durationMs: 4000,
  firstActionMs: 1000,
  confusion: 1,
  help: 0,
  route: "wind-first",
  outcome: "completed",
  replay: "yes",
  enjoyment: 9,
};
const data = {
  schema: "eden-playtest/1",
  build: "a".repeat(64),
  synthetic: false,
  sessions: [row],
};
test("EDEN cumulative exports keep missing outcomes separate and count a participant once", () => {
  const second = {
    ...row,
    code: "P-100000",
    help: 1,
    firstActionMs: null,
    replay: "unobserved",
    enjoyment: null,
    outcome: "stalled",
  };
  const {
    duplicates,
    groups: [g],
  } = analyze([data, { ...data, sessions: [row, second] }]);
  assert.equal(duplicates, 1);
  assert.equal(g.sessions, 2);
  assert.equal(g.unaidedCompletions, 1);
  assert.equal(g.stalled, 1);
  assert.deepEqual(g.enjoyment, { observed: 1, missing: 1, median: 9 });
  assert.equal(g.firstActionMs.missing, 1);
  assert.equal(g.replay.observedFraction, 1);
  assert.equal(g.replay.minimumFraction, 0.5);
});
test("EDEN cohorts separate builds and simulations", () => {
  const simulation = {
    ...data,
    synthetic: true,
    sessions: [
      {
        ...row,
        synthetic: true,
        code: "P-000001",
        replay: "unobserved",
        enjoyment: null,
      },
    ],
  };
  const { groups } = analyze([
    data,
    simulation,
    { ...data, build: "unknown", sessions: [{ ...row, code: "P-000002" }] },
  ]);
  assert.equal(groups.length, 3);
  assert.equal(groups[1].source, "synthetic");
  assert.equal(groups[1].replay.observedFraction, null);
  assert.equal(groups[1].enjoyment.median, null);
});
test("EDEN rejects conflicting duplicate codes, malformed counts, times, labels and private fields", () => {
  assert.throws(
    () => analyze([data, { ...data, build: "unknown" }]),
    /Conflicting/,
  );
  for (const patch of [
    { help: 1 },
    { synthetic: true },
    { enjoyment: 0 },
    { enjoyment: 11 },
    { code: "name" },
    { name: "private" },
    { firstActionMs: 4001 },
    { durationMs: -1 },
    { confusion: 0.1 },
    { replay: "maybe" },
    { route: "other" },
  ]) {
    assert.throws(() =>
      analyze([data, { ...data, sessions: [{ ...row, ...patch }] }]),
    );
  }
});
