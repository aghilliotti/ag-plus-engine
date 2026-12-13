import { spawn } from "node:child_process";
import { once } from "node:events";
import { createJourneyServer } from "../connected/server.js";

const server = createJourneyServer();
server.listen(0, "127.0.0.1");
await once(server, "listening");
const origin = "http://127.0.0.1:" + server.address().port;
try {
  for (const args of [
    ["benchmarks/preview.py"],
    ["field/ai-check.py", "dist/preview/AI.html"],
    ["journey/playtest-check.py", "dist/preview/Playtest.html"],
    ["benchmarks/columns/live.py"],
    ["genesis/check.py"],
    ["genesis/animation-check.py"],
    ["genesis/logic-check.py"],
    ["genesis/levels-check.py"],
    ["genesis/checkpoints-check.py"],
    ["genesis/preview-check.py", "dist/preview/Genesis.html"],
    ["benchmarks/creation.py"],
    ["benchmarks/creation-puzzle.py"],
    ["benchmarks/prism.py"],
    ["benchmarks/skylocks.py"],
    ["journey/check.py"],
    ["journey/kite-check.py"],
    ["journey/ferry-check.py"],
    ["journey/access-check.py"],
    ["journey/atlas-check.py"],
    ["journey/graphics-check.py"],
    ["test/journey-world-browser.py"],
    ["connected/check.py", "--live"],
    ["velocity/check.py"],
  ]) {
    console.log("Checking", args[0]);
    const child = spawn("python", args, {
      stdio: "inherit",
      env: {
        ...process.env,
        GENESIS_FILE: "1",
        AG_URL: origin,
        JOURNEY_URL: origin + "/Journey.html",
      },
    });
    const [code] = await once(child, "exit");
    if (code !== 0) throw Error(args[0] + " failed");
  }
} finally {
  await server.shutdown();
}
