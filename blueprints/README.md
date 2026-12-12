# Blueprint 1

An agent can generate a grid puzzle by editing JSON alone. Atlas includes a collection puzzle, an ice maze and a block puzzle. No model runs in the game.

1. Copy [atlas.json](atlas.json) and edit its levels.
2. Run `node tools/blueprint.mjs blueprints/atlas.json` to validate and search. A successful JSON report contains one shortest U/D/L/R sequence per level.
3. Run `node tools/blueprint.mjs blueprints/atlas.json Atlas.html` to write a playable offline file. Use a dedicated output path. The compiler replaces it after all puzzles pass. Invalid JSON or an unsuccessful search returns exit status 1 and leaves the previous output unchanged.
4. Open the HTML, swipe or tap toward a destination. Keyboard controls include arrows, WASD, Z for undo and R for restart. A hint searches from the current position.

## Authoring contract

Use version 1, a title and 1–32 levels. Give each level a name, a six-digit hex color with a leading # and a rectangular map of 3–12 rows and 3–12 columns. Labels must be 1–48 characters. Extra keys fail validation.

| Tile | Effect |
| --- | --- |
| @ | Player start, exactly one |
| E | Portal, exactly one. Collect all stars and cover every socket to enter. |
| # | Wall. The outer boundary also blocks movement. |
| . | Floor |
| * | Star, up to twelve. Pushing a cube over a star leaves the star under it. |
| O | Cube. Push one cube at a time. Cubes cannot enter the portal. |
| X | Socket. Include equal counts of sockets and cubes, up to five pairs. |
| ~ | Ice. Movement continues in the same direction until blocked or off ice. |

## Runtime

Import `validateBlueprint`, `solveBlueprint` and `createBlueprint` from the SDK. Validation checks shape and tile counts. Search uses breadth first traversal. `solveBlueprint(doc, levelIndex, maxStates)` defaults to level zero and 50,000 states. A budget result is inconclusive. A solved sequence proves reachability, without measuring puzzle quality or difficulty. An impossible result means the search exhausted the reachable states.

`createBlueprint(doc, levelIndex)` returns a simulation with state(), move(direction), undo(), reset() and hint(maxStates). Tile indices are row-major starting from zero. Run `node --test test/blueprint.test.js` to check each solution against the runtime and test rejection paths.

## Forge

Run `node blueprints/editor.mjs` from the repository root, then open `dist/Forge.html`. The editor imports JSON, validates and solves every level and runs the resulting game in a sandbox. Use Save JSON to keep a draft. Download game exports an offline HTML file after validation succeeds. The preview continues showing the previous build until the next successful compile.
