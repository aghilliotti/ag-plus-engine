// Use identical, self-contained game code for the download and the hosted arcade.
import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { pathToFileURL } from "node:url";
import "./pack-showcase.mjs";

export function packArcade(out = "dist") {
  const games = JSON.parse(readFileSync("tools/arcade.json", "utf8"));
  const covers = { Summit: "summit-alpine", EDEN: "rain-alpine" };
  for (const game of games) {
    const { title } = game;
    const image = covers[title]
      ? "docs/captures/" + covers[title] + ".jpg"
      : join(out, "alpine-" + title.toLowerCase() + ".jpg");
    game.poster = "data:image/jpeg;base64," + readFileSync(image).toString("base64");
    const file = (title === "EDEN" ? "Eden" : title) + ".html";
    game.html = readFileSync(join("dist/showcase", file), "utf8");
    if (title === "LUX") {
      game.html = game.html.replace('href="./"',
        `href="#" onclick="parent.postMessage('return-to-arcade','*');return false"`);
    }
  }
  const source = readFileSync("tools/arcade.html", "utf8");
  if (source.split("ARCADE_DATA").length !== 2) throw Error("Invalid arcade template");
  const data = JSON.stringify(games).replaceAll("<", "\\u003c");
  writeFileSync(join(out, "AG-Plus-Arcade.html"), source.replace("ARCADE_DATA", () => data));
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href)
  packArcade();
