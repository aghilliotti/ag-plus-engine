import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createHash } from "node:crypto";

const report = JSON.parse(
  readFileSync(new URL("../connected/jitter.json", import.meta.url)),
);

test("delayed Journey fixture matches the archived recovery trace", () => {
  for (const path of ["connected/jitter.mjs", "connected/jitter.py"]) {
    const content = readFileSync(new URL("../" + path, import.meta.url));
    assert.equal(
      createHash("sha256").update(content).digest("hex"),
      report.sha256[path],
    );
  }
  assert.equal(report.profile.seed, 417);
  for (const stats of Object.values(report.observedQueueMs)) {
    assert(stats.samples > 0);
    assert(
      stats.p50 >= report.profile.minimumMs &&
        stats.p50 <= stats.p95 &&
        stats.p95 <= stats.p99 &&
        stats.p99 <= stats.max,
    );
  }
});

test("delayed Journey clients recovered the same partial hold before either won", () => {
  const trace = report.events;
  const event = (type, connection) =>
    trace.find((e) => e.type === type && e.connection === connection);
  const cut = event("cut", 2),
    resumed = event("resumed", 1),
    paused = event("paused", 1);
  assert.equal(trace.filter((e) => e.type === "welcome").length, 3);
  assert.equal(trace.filter((e) => e.type === "cut").length, 1);
  assert.notEqual(event("welcome", 2).player, event("welcome", 3).player);
  assert.equal(cut.remaining, 2);
  assert.equal(cut.remaining, paused.remaining);
  assert.equal(paused.remaining, resumed.remaining);
  assert(cut.ms <= paused.ms && paused.ms < resumed.ms);
  assert(event("enlisted", 2).ms < cut.ms);
  assert(event("enlisted", 3).ms >= event("welcome", 3).ms);
  assert(event("enlisted", 3).ms < resumed.ms);
  assert.equal(report.cutToWelcomeMs, event("welcome", 3).ms - cut.ms);
  assert.equal(report.cutToResumedMs, resumed.ms - cut.ms);
  assert(resumed.ms < event("won", 1).ms && resumed.ms < event("won", 3).ms);
  assert.deepEqual(report.after, { players: 0, sockets: 0, rooms: 0 });
});
