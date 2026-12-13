# Genesis local model lab for AG+ Alpha 7

Run `node start.mjs` in the unpacked lab with Node 22.12 or later. Open the printed local address in a current desktop Chromium browser with WebAssembly SIMD. Keep the terminal open while using the lab. Use `node start.mjs 0` for an automatically selected port. Stop the server with Ctrl+C.

Select the separate [Qwen2.5 0.5B Instruct Q4_K_M GGUF file](https://huggingface.co/Qwen/Qwen2.5-0.5B-Instruct-GGUF/resolve/main/qwen2.5-0.5b-instruct-q4_k_m.gguf) and choose **Load model**. Review the [model card and terms](https://huggingface.co/Qwen/Qwen2.5-0.5B-Instruct-GGUF) first. The lab only accepts a file of 491,400,032 bytes with SHA-256 `74a4da8c9fdbcd15bd1f6d01d621410d31c6fc00986f5eb687824e7b93d7a9db`. Model files are not included in this kit. The browser needs additional memory for verification, loading and inference. No model downloads occur automatically.

**Compare scenes** shows what Qwen and the offline rules would build from your description. Check quantities and objectives before saving. **Save project** saves the model result when available. If the status reports fallback, it saves the offline version. **Save rules version** exports the alternative when Qwen succeeds. Open Genesis from the lab, use Open to load the chosen JSON, then Preview or Export HTML. The exported game needs no model.

**Compare 12 prompts** runs G1. **Save study** downloads a report containing both projects for each attempted pair, model replies, scores and timings. Stop may take until the current processing step completes. A new comparison replaces unsaved results. To replay a complete report run `node audit.mjs Genesis-WASM-G1.json`. The included run can be checked with `node audit.mjs results.json`. The audit runs without weights. It validates saved data. It cannot authenticate the device or person.

The launcher binds to loopback only. The lab uses wllama 4.0.0 in Chromium, a separate integration from the browser's native Prompt API. The page runs inference in a local worker. The local server supplies static files and accepts no uploads. Keep study reports private if you add sensitive data.

## What happened on this host

Two automated runs in Chromium 156.0.8078.79 on Linux used three CPU threads, seed 42, greedy decoding, a 1,024-token context and a 150-token response cap. The compiled lab supplied the same Genesis instructions to the Qwen chat template and restricted allowed JSON keys and values with a grammar. The second run from the packaged launcher returned the same 12 reply strings. Inspect `results.json` and `repeat.json` or run the bundled audit on either file.

| G1 measure | Offline rules | Qwen |
| --- | ---: | ---: |
| Valid editable projects | 12/12 | 12/12 |
| Requirements matched | 70/70 | 47/70 |
| Fully matched prompts | 12/12 | 1/12 |

The first run took 2.09 s to initialize after file verification. Median model request duration was 2.52 s, excluding compilation and validation. The second run measured 1.98 s and 2.55 s respectively. Neither run used a fallback. A preliminary compatibility test on wllama 2.3.7 fell back on the initial example. We switched to 4.0.0 before running the paired study.

G1 was used to improve the rules. This comparison tests a familiar vocabulary and cannot rank general language understanding. The grammar enforces a valid recipe shape but cannot guarantee correct counts or creative quality. In the separate example, Qwen generated two palms and no rewards for a request for six palms and two gems. Review both recipes before you export. The generated project was imported into Genesis, retitled and exported to a disconnected player. The lab runs separately from AI.html. Its measurements do not establish Chrome Prompt API compatibility, hardware graphics performance or independent usability.

## Reproduce from the source archive

From the repository root, with Node 22.12+, Python Playwright and Chromium installed, run these commands. The optional dependency has its own lockfile. The engine SDK and normal preview do not install it.

```sh
npm ci
npm run build:preview
npm ci --prefix benchmarks/local-model --ignore-scripts --no-audit --no-fund
node benchmarks/local-model/pack.mjs
CHROME=/usr/bin/chromium python benchmarks/local-model/check.py /path/to/qwen.gguf dist/qwen-lab/start.mjs
node benchmarks/local-model/audit.mjs dist/local-model/study.json
node --test test/local-grammar.test.js test/local-model.test.js
```

The browser test writes to dist/local-model and leaves the original evidence untouched. The distributable is dist/qwen-lab. The embedded runtime includes wllama and llama.cpp with license notices in the kit. The weights remain separate.
