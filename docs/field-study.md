# Field reports

Use [Field.html](../Field.html) in a preview build to collect local JSON files. Use the included analyzer in the extracted kit or in a source checkout with Node 22 or newer. It reads files locally and makes no requests. Keep raw reports in a separate directory so shell expansion never picks up a previous summary or the label map.

```sh
node field/analyze.mjs reports/*.json > summary.json
# In a source checkout only
node --test test/field.test.js
```

The command accepts a mix of `ag-creator-1` and `ag-orbit-1` files. It writes one `ag-field-analysis-1` JSON object to standard output. Any invalid file or conflicting evidence stops the batch with a nonzero exit code. Inspect the message on standard error. Keep a record of all excluded files and the reasons. The analyzer never edits its inputs.

## Creator sessions

1. Use a fresh browser profile and the same preview and Helix.glb for every session. Keep the field sheet open in its own tab. Explain the task before starting the clock. Only choose **Observed first use** if you are observing a real first-time Genesis user. Choose **Practice or automation** for a rehearsal. Otherwise leave **Unverified** selected.
2. Give each creator the same instructions. Record each task separately. Mark **With help** if the creator needed assistance. Mark **Stuck** for a blocked attempt. Leave a step **Unobserved** if you did not see its outcome, including steps after the participant stopped.
3. Finish and save once per session. A repeated download retains its random session ID. Reload the field sheet between sessions. An ID identifies a sheet, never a person. If one person participates twice the analyzer cannot detect that.
4. Keep practice and pilot attempts separate from formal observations. WebDriver-controlled sessions carry the synthetic label automatically. Other automation may be indistinguishable from manual activity.

Each creator group reports session counts, coverage and outcomes. A session counts toward `allSevenUnaided` only when all seven tasks were marked unaided. `completedWithOrWithoutHelp` requires every step to be unaided or assisted. Only these completed sessions contribute to `completedSessionMedianSeconds`. Report the number of completed sessions beside that median. It excludes abandoned or incomplete sessions and may favor faster creators.

Each task has four outcome counts. Its observed fraction divides unaided attempts by unaided, assisted and stuck attempts combined. With no observed attempts the fraction is null. Always inspect `unobserved` alongside this fraction. Observer timestamps indicate when an outcome was marked. They cannot measure the duration of individual tasks.

## Orbit runs

Follow the [device protocol](device-lab.md). Keep separate notes on browser version, device, adapter, rendering mode, display refresh rate, charging, power settings and run order. Change the profile code if any condition changes. Label hardware only after independently confirming physical graphics acceleration. Browser family and reported pixel ratio cannot identify a GPU.

The analyzer checks the 960 × 540 workload, warmup, duration, effects, final passes, visible count and upload counters. It recomputes the full summary and every window from the raw samples. A run must reach its target in its final interval. Each input is limited to 48 MiB and 1,500,000 intervals.

Unlabeled orbit runs stay separate. With labels, groups require matching source, build digest, profile, SDK identifier, backend, effects, antialiasing, browser family, pixel ratio and duration. Within a group, each run contributes one value per available metric. For example, the median p95 is the median of individual runs’ 95th percentiles. `lastMinusFirstMinuteP95Ms` is available only when all 20 one-minute windows contain samples. Its sign indicates a change in frame pacing. Timing alone cannot identify a cause such as thermal throttling.

## Attach provenance without modifying reports

The first pass lists each file’s SHA-256 digest in `inputs` in argument order. Use exact file digests as keys in a separate JSON object. For `build`, use the SHA-256 of the tested preview’s SHA256SUMS file, or of the exact build archive for other distributions. Use the same convention throughout the study. On Linux, run `sha256sum preview.sha256 reports/*.json` from the extracted kit to inspect both. Labels are optional and can cover a subset of files. The following placeholders illustrate the shape only.

```json
{
  "<creator report SHA-256>": {
    "source": "observer",
    "build": "<build SHA-256>"
  },
  "<orbit report SHA-256>": {
    "source": "software",
    "build": "<build SHA-256>",
    "profile": "desktop-b"
  }
}
```

```sh
node field/analyze.mjs --labels labels.json reports/*.json > labeled-summary.json
```

Use lowercase 64-character hex digests. For creator files use `observer` or `synthetic`. For orbit files use `hardware`, `software` or `synthetic` and a 1–64 character profile code made of letters, digits, dots, underscores or hyphens. Omit personal information. The label map is limited to 2 MiB. Unknown hashes, contradictory sources and inconsistent labels on duplicate files are rejected. Do not change a synthetic result into an observation.

The summary labels operator assertions as `declared-observer`, `declared-hardware` or `declared-software`. It separates synthetic and unverified data. A digest ties a label to a file. It cannot authenticate the measurements, participant independence or hardware. Unlabeled creator sessions with the same source share a group even when the build is unknown. Analyze only one build per batch or supply explicit build labels.

## Duplicate handling

The first valid copy counts once. Further copies appear in `inputs` with `duplicateOf`. Creator sheets with the same random ID must agree on task outcomes, elapsed times and duration. Legacy sheets without IDs use those values in fixed task order. Orbit duplicates share the same measured intervals, uploads and configuration. Identical streams can occur by coincidence, especially in synthetic runs. Keep the raw files for review. Different session IDs or modified raw samples cannot prove two independent observations.

## Rehearse the packaged workflow

From a source checkout with Python Playwright and Chromium installed, set CHROME to the browser path when needed. Build the preview, then run the following checks.

```sh
node tools/pack-study.mjs
python field/launch-check.py
python field/creator-check.py
python field/orbit-check.py
node dist/study/field/analyze.mjs dist/creator-practice.json dist/orbit-practice/web*.json
```

The creator rehearsal verifies all seven tasks through the UI. It checks the imported GLB bytes and the project before and after undo, reload and export. The exported game must register the final click. The device check uses real animation callbacks in software-rendered Chromium for each 20-second backend and effects combination. The launcher check opens an actual local server on a temporary port. Run these separately from participant studies. A successful rehearsal verifies the tools only. Neither the timing nor the automated completion counts represent users or physical devices.
