import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { distribution } from "../connected/load.mjs";

test("load percentiles use nearest rank and preserve the input", () => {
  const values = Array.from({ length: 100 }, (_, i) => 100 - i);
  assert.deepEqual(distribution(values), {
    samples: 100,
    p50: 50,
    p95: 95,
    p99: 99,
    max: 100,
  });
  assert.equal(values[0], 100);
  assert.throws(() => distribution([]), /Missing samples/);
});

for (const file of ["load.json", "load-2.json", "load-3.json"])
  test(
    file + " accounts for every room, directed path and skipped pose",
    () => {
      const report = JSON.parse(
        readFileSync(new URL("../connected/" + file, import.meta.url)),
      );
      assert.equal(report.warmup, report.hz);
      assert.equal(report.frames, 4 * report.hz);
      assert.equal(report.seats, 8);
      assert.deepEqual(
        report.results.map((r) => r.players),
        [8, 64, 256],
      );
      for (const r of report.results) {
        assert.equal(r.rooms * report.seats, r.players);
        assert.equal(r.updatesSent, report.frames * r.players);
        assert.equal(r.finalPeerPaths, r.players * (report.seats - 1));
        assert.equal(r.expectedPeerUpdates, r.finalPeerPaths * report.frames);
        assert.equal(r.overflowCloseCode, r.players === 256 ? 1013 : 4001);
        assert.deepEqual(r.after, { rooms: 0, sockets: 0, players: 0 });
        assert(r.observedPeerUpdates <= r.expectedPeerUpdates);
        assert.equal(
          r.skippedPeerPct,
          Math.round(
            (100000 * (r.expectedPeerUpdates - r.observedPeerUpdates)) /
              r.expectedPeerUpdates,
          ) / 1000,
        );
        assert.equal(r.sendToPeerMs.samples, r.observedPeerUpdates);
        assert.equal(
          r.peerUpdateGapMs.samples,
          r.observedPeerUpdates - r.finalPeerPaths,
        );
        assert.equal(r.peakAgeMs.samples, r.peerUpdateGapMs.samples);
        assert.equal(r.phaseLatenessMs.samples, report.frames * report.seats);
        for (const stats of [
          r.sendToPeerMs,
          r.peakAgeMs,
          r.peerUpdateGapMs,
          r.phaseLatenessMs,
        ]) {
          assert(stats.samples > 0 && Number.isFinite(stats.max));
          assert(
            stats.p50 <= stats.p95 &&
              stats.p95 <= stats.p99 &&
              stats.p99 <= stats.max,
          );
        }
        assert(r.worstReceiverP95Ms >= r.sendToPeerMs.p95);
        assert(r.peakAgeMs.p95 >= r.peerUpdateGapMs.p95);
      }
    },
  );
