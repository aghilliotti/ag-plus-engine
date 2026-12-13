# AG+ Alpha 7 field kit

Extract the folder and open **Start.html**. The games and forms work offline in a WebGL 2 browser. For a local server, run `node launch.mjs` with Node 22.12 or newer in the extracted folder. It verifies preview files, prints the build digest, and serves only the application pages on this computer. Open the printed address. Stop with Ctrl+C. Keep the same port to reuse saved work. Analysis also requires Node. The included command-line tools require no package installation. Run them from the extracted folder. For a source checkout, run `npm ci`, `npm run build:preview` and `node tools/pack-study.mjs` to produce this kit in `dist/study`.

## Choose a study

| Question | Page | Record |
| --- | --- | --- |
| Can someone build and export a game unaided? | Field.html and Genesis.html | [Creator protocol](docs/field-study.md) |
| What do new players do in EDEN? | Playtest.html and Journey.html | [Observer protocol](docs/eden-study.md) |
| Does a browser model improve editable generation? | AI.html | [Prompt study](docs/ai-study.md) |
| Does performance hold up over time? | Field.html | [Sustained device run](docs/device-lab.md) |
| How do four engines compare on one machine? | Compare.html | Use Quick to check compatibility, then Full for measurement. Keep the tab visible. |

Ask permission before observing someone. Use a fresh profile for each participant. Keep observer controls out of the player's view. Keep test runs separate from human observations. Save each report before leaving its page. No participant names are needed. These tools do not upload reports. Model provisioning may require a separate browser download.

## Analyze saved files

Use a dedicated directory per study. Replace example paths with the actual JSON downloads. Avoid mixing generated summaries with raw reports.

```sh
node field/analyze.mjs reports/field/*.json > field-summary.json
node field/eden-report.mjs reports/eden/*.json > eden-summary.json
node field/ai-report.mjs reports/ai/*.json > ai-summary.json
node benchmarks/columns/check-live.mjs reports/columns/run.json
```

To verify the kit on Linux run `sha256sum -c SHA256SUMS`. The original preview manifest is named `preview.sha256` in this kit. Use its SHA-256 for Field build labels. The EDEN observer records the Journey.html digest. The AI study records the generator version and a corpus hash. Record its preview digest separately. Review provenance separately. Each analyzer checks consistency and cannot authenticate people, devices or model execution. A hardware claim requires separate confirmation of graphics acceleration. Browser automation provides software checks only. Source and development links in the protocol notes refer to the matching source archive.
