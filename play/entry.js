import { mountEditor } from "./editor.js";
import { mountPlayer } from "./player.js";
import { validateAdventure } from "../src/adventure.js";

const root = document.getElementById("root");
async function start() {
  const doc = validateAdventure(
    JSON.parse(document.getElementById("project").textContent),
  );
  const mount =
    document.body.dataset.mode === "editor" ? mountEditor : mountPlayer;
  await mount(root, doc);
}
start().catch((error) => {
  const message = document.createElement("p");
  message.setAttribute("role", "alert");
  message.textContent = "Could not open the game. " + error.message;
  root.replaceChildren(message);
  console.error(error);
});
