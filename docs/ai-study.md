# Genesis prompt study G1

[Open the study](../AI.html) to evaluate the offline generator or compare it with a local browser model. The same 12 fixed prompts run in both modes. The app makes no inference requests to a server and never uploads a report. Model provisioning is managed by the browser.

## Collect a device report

1. Use the same preview build for all trials. For best compatibility, serve the folder on localhost or a trusted HTTPS origin. Open AI.html in the browser under test. Keep the page visible.
2. Choose **Run offline** for the local keyword parser. This path checks for API availability but never creates a language model session.
3. To measure on-device AI, choose **Compare with on-device AI**. It runs both paths from the beginning. If the browser reports that a download is needed, read and select the download checkbox before starting. A model can require several gigabytes of storage and bandwidth. Browser support depends on device, storage, browser settings and origin. A disabled comparison is not a benchmark result.
4. Use **Stop study** to cancel. **Save report JSON** includes completed attempts and a cancellation flag. Save each report before starting another run. Use the prompt review rows to inspect differences. **Save project** downloads that exact editable scene and its actions, rules and hints. Open it in Genesis.
5. Record the build digest, device and browser version, model details if known, power mode, and whether the model was already installed in separate notes. Keep trials with failures. Report first-run and warm runs separately. The app records the availability response and whether WebDriver was detected. It cannot authenticate the model, the device or the person running the study.

## What is fixed

[The corpus](../field/ai-cases.js) contains four direct descriptions, four paraphrases and four switch puzzles. These descriptions were written separately from the existing deterministic regression sweep. The 70 field expectations were frozen before running the study. Only the prompt goes to the generator. The test UI withholds the text until the run finishes or stops. Source code and saved reports contain all prompts and expectations. The corpus is public, and model training exposure is unknown. Do not describe repeat runs as independent blind evaluations.

The SHA-256 of the UTF-8 encoding of `JSON.stringify(cases)` is `b58fba0b6b96e90d22c64cd6a23d7035db30f5f01dc874ff42ff2c425026e98b`. Keep this version intact for regression checks. Freeze another corpus before assessing changes tuned to G1.

## How scoring works

A paired run uses the same text twice per task. The model runs first on odd-numbered tasks, the offline parser first on even-numbered tasks. Calls run one at a time. For each attempt the study serializes a Genesis project, imports it, compiles the native scene and checks its visible geometry. It applies a deterministic 0.125-unit move to the Terraces group on a copy, recompiles and checks the child transform, node count and unchanged original document.

The scorer reads the document and runtime instead of trusting the generated recipe. It identifies terrain from its palette, lighting preset from horizon geometry, repeated objects and landmarks from visible mesh groups, rewards from visible collectible actions, and door conditions and button order from the rule graph. Switch puzzles must include a hint. The test invokes their rules in the specified order and checks that the door opens. This checks rule wiring. It cannot establish that every button is easy to see, reach or click.

Each requested field earns one point for an exact match. An exact prompt satisfies all its requested fields. Invalid projects, generation errors and AI requests that return the offline fallback earn zero while remaining in the attempted denominator. Reports retain the fallback project and raw checks for diagnosis. Use `earned` for the credited score. Each usable pair requires two valid projects and a real AI path reported by the generator. Compare `modelHigher`, `localHigher` and `tied` together with `validPairs` and the total fallback and error counts. An incomplete run uses only finished attempts. An empty denominator produces a null fraction. Per-attempt elapsed time includes model setup, generation and verification. It cannot isolate inference time.

G1 measures this generator’s supported vocabulary and editability. It does not measure aesthetic quality, independent creator success, speech comprehension, general game development ability or superiority over other engines. Changing the generated naming convention or palette requires reviewing the scorer and versioning the study.

## Audit saved reports offline

Use the source checkout matching the tested build. From its root, run

```sh
node field/ai-report.mjs AG-Genesis-G1-*.json > audit.json
```

The analyzer uses Node alone. It checks the frozen corpus, metadata, trial order and completion status. It rebuilds the offline reference from all 12 prompts and compares each saved offline or fallback project against its reference, rounding numbers to nine decimal places for browser math differences. It reimports every valid project, including model outputs, reruns the edit and rule checks and recomputes scores. A mismatched project, trial or summary, unreadable file or file larger than 8 MiB causes a nonzero exit with no partial results. A different generator revision may fail the reference comparison.

Each entry identifies the one-based input position and file SHA-256. Byte-identical files count once. Reports remain separate because repeated trials may come from the same device. `offlineMatches` includes valid fallbacks. `replayedProjects` covers every successful import. `misses` lists unmet fields, failures and fallbacks by prompt and requested path. A cancelled report covers only its completed attempts. Failed attempts have no saved project to recheck.

**A successful replay cannot authenticate a device or prove that a model ran.** WebDriver-flagged reports carry an automation warning. Simulated responses and edited metadata can also appear in unflagged reports. Corroborate provenance with the original device notes before interpreting any comparison. No model calls or downloads occur during replay.

## Reproduce the checks

Run these commands from the repository root with Node, Python Playwright and Chromium available. Supply the actual Chromium executable path.

```sh
node --test test/ai-study.test.js test/ai-report.test.js
CHROME=/usr/bin/chromium python field/ai-check.py
CHROME=/usr/bin/chromium python field/ai-check.py dist/preview/AI.html
```

The browser check runs the source page offline against local files, then tests either an in-memory bundle or the supplied packed page with a simulated model. It exercises the explicit download gate, project and report downloads, cancellation-independent fallback accounting and session disposal. It never provisions a real model. The Node checks also cover partial runs and invalid scenes.

The initial local Chromium run produced 12 editable projects, 9 exact prompts and 64 of 70 checks. G05 missed two quantities, G07 missed sunset, and G08 missed the snow biome, tree count and omitted bridge. The browser reported the model unavailable. The simulated comparison verifies the interface only. There is no measured AI result in this baseline.

## Offline language comparison for Alpha 7

Reports now record the generator version. Use the analyzer from the same release for each download. Earlier G1 reports still work with the Alpha 6 field kit.

[The second set](../field/g2.json) contains 24 descriptions with 151 requirements. Four prompts cover each environment and six ask for a playable switch puzzle. A separate agent wrote the prompts from the documented concepts without reading the parser or running the generator. The parser author had access to G1 and did not see G2. G2 was frozen before either generator was evaluated on it. These are synthetic descriptions, and repeated runs are regression checks. The raw G2 file SHA-256 is `e4d0a6de540abcbf87a36d4dbf7b85227ffb52ec726d7edb362a416dda016b8b`.

The [comparison](../field/language-results.json) scores each generated scene with the same Alpha 7 project loader, editor operation and G1 inspection logic. It does not read a generator's self-reported recipe to award points. Failed compilation, editing or puzzle checks score zero. Each corpus hash in the comparison covers its JSON serialization without indentation. The comparison uses the offline parser only. Browser inference requires a separate run of AI.html on a supported device.

From the Alpha 7 source root, extract the previous SDK into a fresh directory and compare the result with the recorded file.

```sh
previous=$(mktemp -d)
tar -xf ../ag-plus-native-10.9.0-alpha.6.tgz -C "$previous"
node field/compare-language.mjs "$previous/package/creation/generate.js" > "$previous/comparison.json"
cmp "$previous/comparison.json" field/language-results.json
node --test test/language-study.test.js
```

| Release | Set | Editable | Exact prompts | Fields matched |
| --- | --- | ---: | ---: | ---: |
| 10.9.0-alpha.6 | G1 | 12/12 | 9/12 | 64/70 |
| 10.9.0-alpha.6 | G2 | 24/24 | 9/24 | 124/151 |
| 10.9.0-alpha.7 | G1 | 12/12 | 12/12 | 70/70 |
| 10.9.0-alpha.7 | G2 | 24/24 | 21/24 | 148/151 |

The held-out cases missed two collectible counts (H03, H23) and one sunset (H10). Every output passed the structural editing check. Matching scene properties does not establish whether a player can understand or enjoy the result.
