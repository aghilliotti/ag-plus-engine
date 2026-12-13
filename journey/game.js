import { atlasUI, location as landmark } from "./atlas.js";
import {
  channel,
  arrived,
  journal,
  ferryTarget,
  ferryAction,
  acceptClue,
  board,
  steer,
  returnHome,
} from "./ferry.js";
import {
  launchPoint,
  clock,
  medal,
  trialKey,
  kiteRun,
  flyKite,
  recording,
  replay,
} from "./kite.js";
import {
  accessSettings,
  readController,
  beaconStatus,
  directions,
} from "./access.js";
import { createWorld, stageOptions } from "../world/living.js";
import { profileStage } from "../velocity/profiler.js";
import { connectJourney } from "../connected/client.js";
import { dress } from "./art.js";
import {
  sites,
  discover,
  cliff,
  climb,
  atCliff,
  startClimb,
  begin,
  restore,
  travel,
  available,
  approach,
  finish,
  strike,
  nextStop,
  distance,
} from "./voyage.js";

const $ = (id) => document.getElementById(id);
const text = (id, value) => {
  if ($(id).textContent !== value) $(id).textContent = value;
};
const saveKey = "ag.eden.tidekeeper.v1";
let run = begin(),
  saved = true,
  snapshot,
  conflict = false;
try {
  snapshot = localStorage.getItem(saveKey);
  run = restore(snapshot);
} catch {
  saved = false;
}
function save() {
  try {
    // In a same-origin crew, do not overwrite a newer trip from another tab.
    if (conflict) return;
    if (localStorage.getItem(saveKey) !== snapshot) {
      conflict = true;
      saved = false;
      notify(
        "Another tab saved this voyage. This tab will play without saving.",
      );
      return;
    }
    const data = JSON.stringify(run);
    localStorage.setItem(saveKey, data);
    snapshot = data;
    saved = true;
  } catch {
    saved = false;
  }
}
let toast;
function notify(line) {
  text("message", line);
  $("message").hidden = false;
  clearTimeout(toast);
  toast = setTimeout(() => ($("message").hidden = true), 4400);
}
const accessKey = "ag.eden.access.v1";
let prefs = accessSettings();
try {
  prefs = accessSettings(localStorage.getItem(accessKey));
} catch {}
const prefersReduced = matchMedia("(prefers-reduced-motion: reduce)");
let quiet,
  latched = false,
  padActive = false,
  challenge = null;
function applyPrefs() {
  quiet =
    prefs.motion === "system"
      ? prefersReduced.matches
      : prefs.motion === "reduced";
  document.body.classList.toggle("reduced", quiet);
  document.body.classList.toggle("contrast", prefs.contrast);
  latched = false;
}
applyPrefs();
prefersReduced.addEventListener?.("change", applyPrefs);
function settings() {
  const options = [
    ["motion", "Motion"],
    ["contrast", "High contrast"],
    ["untimed", "Unlimited grip"],
    ["toggle", "Toggle flight"],
  ];
  function label(key, name) {
    return (
      name +
      " · " +
      (key === "motion"
        ? { system: "System", full: "Full", reduced: "Reduced" }[prefs.motion]
        : prefs[key]
          ? "On"
          : "Off")
    );
  }
  show(
    "Preferences",
    "Accessibility",
    "Reduced motion keeps the sky still and skips the camera orbit. Toggle flight lets you press once to fly, then again to land.",
    [
      [
        "Back",
        () => {
          resume();
          pause();
        },
      ],
      ...options.map(([key, name]) => [
        label(key, name),
        (e) => {
          prefs[key] =
            key === "motion"
              ? { system: "reduced", reduced: "full", full: "system" }[
                  prefs.motion
                ]
              : !prefs[key];
          applyPrefs();
          e.currentTarget.textContent = label(key, name);
          try {
            localStorage.setItem(accessKey, JSON.stringify(prefs));
          } catch {
            text("kicker", "Preferences · This visit only");
          }
        },
      ]),
    ],
  );
}
function guide() {
  if (!trial && !boat && !wall && run.chart?.pin) {
    const pin = landmark(run.chart.pin, run);
    notify(pin.name + " · " + directions(run, pin));
    return;
  }
  if (boat || (!wall && !trial && run.follow)) {
    notify(ferryDirections());
    return;
  }
  if (trial) {
    notify(
      "Ring " +
        (trial.gate + 1) +
        " · " +
        directions(trial.pose, trial.gates[trial.gate]),
    );
    return;
  }
  if (wall) {
    notify(
      $("goal").textContent + " · " + Math.ceil(wall.grip * 100) + "% grip",
    );
    return;
  }
  const near = approach(run);
  if (near) {
    notify(
      sites[near].name +
        " · " +
        (padActive ? "Press X" : "Press E") +
        " to interact",
    );
    return;
  }
  const targets =
    challenge && !challenge.won ? ["shell", "wind"] : available(run);
  const route = targets
    .map((id) => sites[id].name + " · " + directions(run, sites[id]))
    .join(" / ");
  notify(route || "South Haven · " + directions(run, sites.port));
}
let audio,
  muted = true;
function chime(note, offset = 0) {
  if (muted) return;
  const at = audio.currentTime + offset;
  const tone = audio.createOscillator(),
    volume = audio.createGain();
  tone.frequency.value = [0, 392, 493.88, 587.33, 783.99][note];
  volume.gain.setValueAtTime(0.001, at);
  volume.gain.exponentialRampToValueAtTime(0.12, at + 0.02);
  volume.gain.exponentialRampToValueAtTime(0.001, at + 0.72);
  tone.connect(volume).connect(audio.destination);
  tone.start(at);
  tone.stop(at + 0.73);
}
$("sound").onclick = () => {
  if (!globalThis.AudioContext) return notify("Sound isn't available here.");
  audio ??= new AudioContext();
  audio.resume();
  muted = !muted;
  text("sound", muted ? "Sound off" : "Sound on");
  $("sound").setAttribute(
    "aria-label",
    muted ? "Turn sound on" : "Turn sound off",
  );
  $("sound").setAttribute("aria-pressed", String(!muted));
  chime(2);
};

let finale = 0,
  wall = null;
let keys = new Set(),
  stick = [0, 0],
  finger = null,
  wing = null;
const menu = $("menu");
function clearInput() {
  latched = false;
  keys.clear();
  wing = finger = null;
  stick = [0, 0];
  $("pad").firstElementChild.style.transform = "";
}
function show(kicker, title, body, choices, puzzle = false) {
  clearInput();
  save();
  text("kicker", kicker);
  text("heading", title);
  text("story", body);
  $("puzzle").hidden = !puzzle;
  $("choices").replaceChildren(
    ...choices.map(([label, onclick], i) => {
      const b = document.createElement("button");
      b.textContent = label;
      b.onclick = onclick;
      if (!i && !puzzle) b.className = "primary";
      return b;
    }),
  );
  if (!menu.open) menu.showModal();
  menu.querySelector(puzzle ? "#notes button" : "#choices button").focus();
}
function resume() {
  menu.close();
  clearInput();
}
let trial = null,
  ghost = null;
function personal(reverse) {
  try {
    return replay(localStorage.getItem(trialKey(reverse)), reverse);
  } catch {
    return null;
  }
}
const records = [personal(false), personal(true)];
function startTrial(reverse = false, practice = false) {
  trial = kiteRun(reverse, practice);
  ghost = practice ? null : records[Number(reverse)];
  $("message").hidden = true;
  resume();
}
function leaveTrial() {
  trial = null;
  ghost = null;
  resume();
}
function raceMenu() {
  const line = (name, record) =>
    name +
    " · " +
    (record ? medal(record.tick) + " " + clock(record.tick) : "No time yet");
  const choices = [["East circuit", () => startTrial()]];
  if (records[0]) choices.push(["Reverse circuit", () => startTrial(true)]);
  choices.push(
    ["Untimed practice", () => startTrial(false, true)],
    ["Back to voyage", resume],
  );
  show(
    "South Haven · Time trial",
    "Kite Run",
    "Steer through eight gold rings in 60 seconds. Move to start. Use flight to boost. Each ring refills your meter. Follow the map and watch the teal ring for your next turn.\n\n" +
      line("East", records[0]) +
      "\n" +
      (records[0]
        ? line("Reverse", records[1])
        : "Finish East to unlock Reverse.") +
      "\nEarn gold in 13 seconds for golden wings.",
    choices,
  );
}
function raceResult() {
  const completed = trial;
  trial = null;
  ghost = null;
  const { tick, reverse, outcome, practice, gate } = completed;
  const slot = Number(reverse);
  let heading = "Time’s up",
    lines = [gate + " of 8 rings"];
  if (outcome === "finish") {
    chime(4);
    if (practice) {
      heading = "Course learned";
      lines = ["All eight rings cleared. Try a timed run to earn a medal."];
    } else {
      heading = medal(tick) + " · " + clock(tick);
      const existing = personal(reverse);
      if (existing && (!records[slot] || existing.tick < records[slot].tick))
        records[slot] = existing;
      const previous = records[slot];
      if (!previous || tick < previous.tick) {
        const tape = recording(completed);
        records[slot] = replay(tape, reverse);
        lines.push(
          previous
            ? "Personal best by " + clock(previous.tick - tick)
            : "Your first finish",
        );
        if (!previous && !reverse) lines.push("Reverse circuit unlocked.");
        if (medal(tick) === "Gold")
          lines.push("Golden wings unlocked for solo exploration.");
        try {
          localStorage.setItem(trialKey(reverse), tape);
        } catch {
          lines.push("Record available for this visit only.");
        }
      } else lines.push("Personal best · " + clock(previous.tick));
    }
  }
  show(
    reverse ? "Kite Run · Reverse" : "Kite Run · East",
    heading,
    lines.join("\n"),
    [
      ["Fly again", () => startTrial(reverse, practice)],
      ["Courses", raceMenu],
      ["Back to voyage", resume],
    ],
  );
}
function newGame() {
  trial = null;
  ghost = null;
  wall = null;
  run = begin();
  discover(run);
  save();
  resume();
  notify("Two temples are calling. Sail west for water or east for wind.");
}
let boat = null;
function ferryDirections() {
  const target = ferryTarget(run.ferry, !!boat);
  return (target.name ?? "West bell") + " · " + directions(boat ?? run, target);
}
function logbook(page = run.ferry) {
  const choices = [];
  if (boat) choices.push(["Resume sailing", resume]);
  else if (run.ferry === arrived)
    choices.push([
      "Call ferry to South Haven",
      () => {
        returnHome(run);
        save();
        resume();
        chime(3);
        notify("Nima rings twice. Welcome home.");
      },
    ]);
  else
    choices.push([
      run.follow ? "Hide ferry directions" : "Track the ferry",
      () => {
        run.follow = !run.follow;
        save();
        resume();
        if (run.follow) guide();
      },
    ]);
  if (page > 0) choices.push(["Previous entry", () => logbook(page - 1)]);
  if (page < run.ferry) choices.push(["Next entry", () => logbook(page + 1)]);
  choices.push(["Close journal", resume]);
  show(
    "Voyage journal · " + (page + 1) + " / " + (run.ferry + 1),
    "The Last Ferry",
    journal[page] +
      (page === run.ferry && page !== arrived
        ? "\n\n" + ferryDirections()
        : ""),
    choices,
  );
}
function ferryDialog() {
  if (run.ferry === arrived) {
    logbook();
    return;
  }
  if (run.ferry < 2) {
    const pier = run.ferry === 0;
    show(
      "The Last Ferry · Optional",
      pier ? "Two bowls" : "A star in the cloth",
      pier
        ? "“Dad promised he’d be back for supper. Then he heard someone calling from the water.” Nima sets a second bowl on the bench. “I saw a bit of our red sail catch on Mending Bell. Can you find him?”"
        : "A strip of red canvas twists around the buoy. There’s a blue star stitched over a patch. Splinters drift in from the north. You could rig a small sail with what’s left.",
      [
        [
          pier ? "Help Nima" : "Gather the sail",
          () => {
            if (acceptClue(run)) {
              save();
              chime(3);
              notify(ferryDirections());
            }
            resume();
          },
        ],
        ["Leave for now", resume],
      ],
    );
    return;
  }
  show(
    "The Last Ferry · " + (run.ferry - 2) + " / 5 bells",
    run.ferry === 2 ? "A torn rig" : "Take the helm",
    (run.ferry === 2
      ? "“I can tie the sail with one good hand,” the ferryman says. “Can you steer? We’ve got six people down below. And a cat.”\n\n"
      : "") +
      "Follow the lit buoys home. Use movement to steer and the flight control to raise sail for speed. Coast around headlands. Each bell saves your passage.",
    [
      [
        "Set sail",
        () => {
          boat = board(run);
          save();
          resume();
        },
      ],
      ["Stay ashore", resume],
    ],
  );
}
function dropAnchor() {
  boat = null;
  save();
  resume();
  notify(
    "Moored at " +
      ferryTarget(run.ferry).name +
      ". Board again whenever you’re ready.",
  );
}
function victory() {
  const rare = run.route.includes("pearl");
  show(
    rare ? "Hidden ending · The lost verse" : "Journey complete",
    rare ? "The sea remembers" : "Home by starlight",
    (rare
      ? "The pearl hums the names of every lost tidekeeper. Across the sea, lanterns rise to answer."
      : "The star settles between the old lanterns. Fishing boats turn for home, following your light.") +
      (run.ferry === arrived
        ? "\nNima rings the west bell. Her father answers from the ferry."
        : "") +
      "\n\n" +
      Math.floor(run.time / 60) +
      "m " +
      Math.floor(run.time % 60) +
      "s · " +
      (run.route[0] === "pearl" ? "Pearl" : sites[run.route[0]].name) +
      " first",
    [
      ["Explore freely", resume],
      ["New voyage", newGame],
    ],
  );
}
const atlasModal = $("atlas");
let atlas,
  crewPositions = [];
function openAtlas() {
  if (!atlas || finale || atlasModal.open) return;
  if (menu.open) resume();
  clearInput();
  save();
  atlas.open({
    run,
    pose: trial?.pose ?? boat ?? run,
    peers: crewPositions,
    highScore: !!records[0],
    trial,
    boat,
    wall,
  });
}
$("openChart").onclick = openAtlas;
const qualityKey = "ag.eden.graphics.v1";
const presets = new Map([
  ["lite", "Lite"],
  ["standard", "Standard"],
  ["high", "High"],
]);
let quality = new URLSearchParams(location.search).get("quality");
if (!quality) {
  try {
    quality = localStorage.getItem(qualityKey);
  } catch {}
}
if (!presets.has(quality)) quality = "standard";
let rebuildGraphics;
function graphics() {
  show(
    "Current · " + presets.get(quality),
    "Graphics",
    "Lite uses fewer pixels and simpler scenery. Standard adds mist, local lights and wildflowers. High adds reflections, shadows and bloom. Switching keeps your current activity.",
    [
      [
        "Back",
        () => {
          resume();
          pause();
        },
      ],
      ...Array.from(presets, ([key, name]) => [
        name,
        () => {
          if (quality !== key) rebuildGraphics(key);
          quality = key;
          let message = name + " graphics";
          try {
            localStorage.setItem(qualityKey, key);
          } catch {
            message += " · This visit only";
          }
          // Keep an explicit launch override accurate across a reload.
          const url = new URL(location.href);
          if (url.searchParams.has("quality")) {
            url.searchParams.set("quality", key);
            try {
              history.replaceState(history.state, "", url);
            } catch {}
          }
          resume();
          notify(message);
        },
      ]),
    ],
  );
}
function pause() {
  if (menu.open || finale || atlasModal.open) return;
  if (boat) {
    show(
      "The Last Ferry · " + (run.ferry - 2) + " / 5 bells",
      "Helm paused",
      ferryDirections() +
        "\n\nMove to steer. Use the flight control for extra speed. Drop anchor to return to the last bell and continue on foot.",
      [
        ["Resume sailing", resume],
        ["Accessibility", settings],
        ["Graphics · " + presets.get(quality), graphics],
        ["Island chart", openAtlas],
        ["Read journal", () => logbook()],
        ["Drop anchor", dropAnchor],
      ],
    );
    return;
  }
  if (trial) {
    show(
      "Kite Run · " + (trial.practice ? "Practice" : clock(trial.tick)),
      "Flight paused",
      "Use movement to steer. Fly boosts your speed. G or gamepad Y reads the next bearing.",
      [
        ["Resume", resume],
        ["Accessibility", settings],
        ["Graphics · " + presets.get(quality), graphics],
        ["Island chart", openAtlas],
        ["Restart circuit", () => startTrial(trial.reverse, trial.practice)],
        ["Back to voyage", leaveTrial],
      ],
    );
    return;
  }
  save();
  show(
    conflict
      ? "Guest session · No saves"
      : saved
        ? "Voyage saved on this device"
        : "Storage unavailable",
    "Tidekeeper",
    "Find both temples, then carry a star home from the observatory. Look for a pearl in the west or climb the tower on the middle island from its south side.\n\nMove with WASD, arrows, touch or the left stick. Fly with Space, Fly or gamepad A. Interact with E, gamepad X or the prompt. Press G or gamepad Y for directions. Use the D-pad and A in menus, B to close.",
    [
      [run.done ? "Keep exploring" : "Resume", resume],
      ["Accessibility", settings],
      ["Graphics · " + presets.get(quality), graphics],
      ["Island chart", openAtlas],
      [
        "Directions",
        () => {
          resume();
          guide();
        },
      ],
      ...(!wall
        ? [
            ["Kite Run · Flight trial", raceMenu],
            [
              run.ferry === arrived
                ? "Ferry pass · Journal"
                : "The Last Ferry · Journal",
              () => logbook(),
            ],
          ]
        : []),
      ...(run.done ? [["See ending", victory]] : []),
      [
        "Start again",
        () =>
          show(
            "New voyage",
            "Leave this voyage?",
            saved
              ? "This will replace your current save."
              : "This will end your current session.",
            [
              ["Keep playing", resume],
              [saved ? "Replace save" : "Restart", newGame],
            ],
          ),
      ],
    ],
  );
}
$("pause").onclick = pause;
let melody, index;
function use() {
  if (boat) {
    pause();
    return;
  }
  if (!trial && !wall && !approach(run) && ferryAction(run)) {
    ferryDialog();
    return;
  }
  if (trial) {
    pause();
    return;
  }
  if (distance(run, launchPoint) <= 2.5 && !approach(run)) {
    raceMenu();
    return;
  }
  if (wall) {
    wall = null;
    clearInput();
    return;
  }
  if (atCliff(run)) {
    wall = startClimb(run);
    clearInput();
    return;
  }
  const id = approach(run);
  if (!id) return;
  if (finish(run)) {
    [1, 2, 3, 4].forEach((n, i) => chime(n, i * 0.17));
    clearInput();
    save();
    if (quiet) {
      victory();
      return;
    }
    finale = 4;
    $("hud").hidden = true;
    return;
  }
  melody = id;
  index = 0;
  $("score").setAttribute("aria-label", "Notes " + sites[id].song.join(", "));
  $("score").replaceChildren(
    ...sites[id].song.map((n) => {
      const el = document.createElement("span");
      el.textContent = n;
      return el;
    }),
  );
  text("hint", "");
  show(
    "Temple song",
    sites[id].name,
    padActive
      ? "Play the notes in order. Use the D-pad to choose a drum and A to strike."
      : "Play the carved notes in order. Tap a drum or use keys 1 to 3.",
    [["Leave shrine", resume]],
    true,
  );
}
function play(note) {
  const next = strike(run, melody, index, note);
  if (next === null) return;
  chime(note);
  index = next;
  [...$("score").children].forEach((el, i) =>
    el.classList.toggle("hit", i < index),
  );
  text(
    "hint",
    index
      ? index + " of " + sites[melody].song.length + " correct"
      : "The echo faded. Start at the first note.",
  );
  if (index === sites[melody].song.length) {
    save();
    resume();
    chime(4, 0.2);
    notify(sites[melody].reward);
  }
}
$("use").onclick = use;
[...$("notes").children].forEach((el, i) => (el.onclick = () => play(i + 1)));
const controls = [
  "KeyW",
  "KeyS",
  "KeyA",
  "KeyD",
  "ArrowUp",
  "ArrowDown",
  "ArrowLeft",
  "ArrowRight",
  "Space",
  "KeyE",
  "KeyG",
  "Escape",
];
addEventListener("keydown", (e) => {
  if (finale) return;
  if (e.target.closest("#crew") || e.metaKey || e.altKey || e.ctrlKey) return;
  if (e.code === "KeyM" && !menu.open) {
    e.preventDefault();
    if (!e.repeat) {
      if (atlasModal.open) atlasModal.close();
      else openAtlas();
    }
    return;
  }
  if (atlasModal.open) return;
  if (menu.open) {
    if (!$("puzzle").hidden && !e.repeat && /^[123]$/.test(e.key))
      play(Number(e.key));
    return;
  }
  if (!controls.includes(e.code)) return;
  if (e.code === "Space" && e.target.matches("button:focus-visible")) return;
  // Return keyboard focus to play after using a HUD button. Otherwise
  // Space can keep reopening Pause while the player is trying to fly.
  if (
    (e.code.startsWith("Arrow") || /^Key[WASD]$/.test(e.code)) &&
    e.target.matches("button")
  )
    e.target.blur();
  controllerHints(false);
  e.preventDefault();
  if (e.repeat) return;
  if (e.code === "Escape") pause();
  else if (e.code === "KeyE") use();
  else if (e.code === "KeyG") guide();
  else if (e.code === "Space" && prefs.toggle) latched = !latched;
  else keys.add(e.code);
});
addEventListener("keyup", (e) => keys.delete(e.code));
addEventListener("blur", clearInput);
$("crew").addEventListener("click", clearInput);
const pad = $("pad");
function aim(e) {
  if (e.pointerId !== finger) return;
  const box = pad.getBoundingClientRect();
  const dx = e.clientX - box.left - box.width / 2,
    dz = e.clientY - box.top - box.height / 2;
  const len = Math.max(box.width * 0.27, Math.hypot(dx, dz));
  stick = [dx / len, dz / len];
  pad.firstElementChild.style.transform =
    "translate(" + stick[0] * 28 + "px," + stick[1] * 28 + "px)";
}
pad.onpointerdown = (e) => {
  pad.setPointerCapture(e.pointerId);
  finger = e.pointerId;
  aim(e);
};
pad.onpointermove = aim;
pad.onlostpointercapture = (e) => {
  if (e.pointerId === finger) {
    finger = null;
    stick = [0, 0];
    pad.firstElementChild.style.transform = "";
  }
};
$("fly").onpointerdown = (e) => {
  $("fly").setPointerCapture(e.pointerId);
  if (prefs.toggle) latched = !latched;
  wing = e.pointerId;
};
$("fly").onlostpointercapture = (e) => {
  if (e.pointerId === wing) wing = null;
};

const readPad = readController();
function controllerHints(active) {
  if (padActive === active) return;
  padActive = active;
  $("hints").hidden = active;
  $("padHints").hidden = !active;
  document.body.classList.toggle("controller", active);
}
function padActions(state) {
  if (state.disconnected && padActive) {
    controllerHints(false);
    if (!menu.open) pause();
    return;
  }
  if (!state.connected) return;
  if (
    state.x ||
    state.z ||
    state.accept ||
    state.cancel ||
    state.use ||
    state.guide ||
    state.pause ||
    state.map
  )
    controllerHints(true);
  if (atlasModal.open) {
    atlas.handle(state);
    return;
  }
  if (menu.open) {
    if (state.cancel || state.pause) {
      resume();
      return;
    }
    if (state.navigate) {
      const buttons = [...menu.querySelectorAll("button")].filter(
        (b) => b.getClientRects().length,
      );
      const next =
        (buttons.indexOf(document.activeElement) +
          state.navigate +
          buttons.length) %
        buttons.length;
      buttons[next]?.focus();
    }
    if (state.accept && menu.contains(document.activeElement))
      document.activeElement.click();
  } else if (state.map) openAtlas();
  else if (state.pause) pause();
  else if (state.use) use();
  else if (state.guide) guide();
  else if (state.accept && prefs.toggle) latched = !latched;
}
const map = $("chart").getContext("2d");
function chart(peers, run) {
  const c = map;
  c.setTransform(1, 0, 0, 1, 188, 188);
  c.clearRect(-188, -188, 376, 376);
  function circle(x, z, r, color, border) {
    c.fillStyle = color;
    c.beginPath();
    c.arc(x * 3, z * 3, r, 0, Math.PI * 2);
    c.fill();
    if (border) {
      c.strokeStyle = border;
      c.lineWidth = 3;
      c.stroke();
    }
  }
  circle(0, 0, 181, "#082f39d9", "#fcf4cb99");
  circle(0, 0, 169, "transparent", "#fcf4cb44");
  circle(0, 0, 95, "transparent", "#fcf4cb22");
  c.font = "bold 22px system-ui";
  c.fillStyle = "#fff9e4";
  c.textAlign = "center";
  c.fillText("N", 0, -138);
  const goals = trial || boat ? [] : available(run);
  for (const [id, { x, z }] of Object.entries(sites)) {
    circle(x, z, 27, "#497873", "#84aaa0");
    circle(x, z, 19, "#659687");
    if (trial || boat) continue;
    if (challenge && (id === "wind" || id === "shell")) {
      circle(x, z, 33, "transparent", challenge[id] ? "#aaffeb" : "#fff");
      if (challenge[id]) circle(x, z, 15, "#015949", "#aaffeb");
    }
    if (goals.includes(id)) {
      c.beginPath();
      c.strokeStyle = "#ffe28d";
      c.setLineDash([5, 7]);
      c.moveTo(run.x * 3, run.z * 3);
      c.lineTo(x * 3, z * 3);
      c.stroke();
      c.setLineDash([]);
      c.save();
      c.translate(x * 3, z * 3);
      c.rotate(Math.PI / 4);
      c.fillStyle = "#ffdb73";
      c.fillRect(-10, -10, 20, 20);
      c.restore();
    } else if (run.route.includes(id)) circle(x, z, 8, "#aefff2");
    else if (id === "pearl") {
      c.fillStyle = "white";
      c.fillText("?", x * 3, z * 3 + 8);
    }
  }
  if (trial) {
    c.beginPath();
    c.moveTo(run.x * 3, run.z * 3);
    for (const target of trial.gates.slice(trial.gate))
      c.lineTo(target.x * 3, target.z * 3);
    c.strokeStyle = "#e4ebe7";
    c.lineWidth = 3;
    c.stroke();
    for (let i = trial.gate; i < trial.gates.length; i++) {
      const target = trial.gates[i],
        active = i === trial.gate;
      circle(
        target.x,
        target.z,
        active ? 14 : 7,
        active ? "#ffe074" : "#6dd7ce",
        "#092b3b",
      );
    }
    const other = ghost?.frames[trial.tick];
    if (other) circle(other.x, other.z, 9, "#86f9ef", "#0e5754");
  } else {
    c.fillStyle = "#ffdf80";
    c.fillText("⚑", launchPoint.x * 3, launchPoint.z * 3 + 6);
  }
  if (!trial && run.ferry < arrived) {
    const target = ferryTarget(run.ferry, !!boat);
    if (run.follow) {
      c.beginPath();
      c.moveTo(run.x * 3, run.z * 3);
      c.lineTo(target.x * 3, target.z * 3);
      if (boat)
        for (const pt of channel.slice(run.ferry)) c.lineTo(pt.x * 3, pt.z * 3);
      c.strokeStyle = "#ffad9a";
      c.lineWidth = 4;
      c.stroke();
    }
    circle(target.x, target.z, run.follow ? 13 : 8, "#ee735c", "#fff8c4");
  }
  if (!boat && !trial && !run.summit && !run.done) {
    c.fillStyle = "#ffdd7a";
    c.fillText("▲", cliff.x * 3, cliff.z * 3 + 6);
  }
  if (!trial && !boat && run.chart?.pin) {
    const pin = landmark(run.chart.pin, run);
    c.beginPath();
    c.moveTo(run.x * 3, run.z * 3);
    c.lineTo(pin.x * 3, pin.z * 3);
    c.strokeStyle = "#8effec";
    c.lineWidth = 3;
    c.stroke();
    circle(pin.x, pin.z, 15, "#04323d99", "#90ffeb");
    circle(pin.x, pin.z, 5, "#a6fff1");
  }
  for (const p of peers) circle(p.x, p.z, 8, "#f5a1db", "#132d30");
  c.save();
  c.translate(run.x * 3, run.z * 3);
  c.rotate(-run.yaw);
  c.fillStyle = "white";
  c.strokeStyle = "#063238";
  c.lineWidth = 3;
  c.beginPath();
  c.moveTo(0, -17);
  c.lineTo(12, 12);
  c.lineTo(0, 7);
  c.lineTo(-12, 12);
  c.closePath();
  c.stroke();
  c.fill();
  c.restore();
}
function hud(mode, peers) {
  const key = padActive ? "X · " : "E · ";
  const pin = !boat && !trial && !wall && landmark(run.chart?.pin, run);
  $("pinBearing").hidden = !pin;
  if (pin) text("pinBearing", "⚑ " + pin.name + " · " + directions(run, pin));
  $("side").hidden = !!pin || !run.follow || !!boat || !!trial || !!wall;
  if (!$("side").hidden) text("side", "Ferry · " + ferryDirections());
  text("verb", boat ? "Sail" : trial ? "Boost" : "Fly");
  text("padVerb", boat ? "Sail" : trial ? "Boost" : "Fly");
  $("courseNeedle").hidden =
    !trial && !boat && (!pin || distance(pin, run) < 1.5);
  if (pin) {
    const angle = Math.atan2(pin.x - run.x, run.z - pin.z);
    $("courseNeedle").style.transform =
      "rotate(" +
      (quiet ? (Math.round(angle / (Math.PI / 4)) * Math.PI) / 4 : angle) +
      "rad)";
  }
  if (boat) {
    const next = ferryTarget(run.ferry, true);
    const angle = Math.atan2(next.x - boat.x, boat.z - next.z);
    $("courseNeedle").style.transform =
      "rotate(" +
      (quiet ? (Math.round(angle / (Math.PI / 4)) * Math.PI) / 4 : angle) +
      "rad)";
    text("chapter", "The Last Ferry · " + (run.ferry - 1) + " / 5");
    text("goal", next.name);
    text("bearing", directions(boat, next));
    text(
      "challenge",
      mode.shore
        ? "Shallows · Turn toward open water"
        : "Move to steer · Sail for speed",
    );
    $("challenge").hidden = false;
    text("stance", "Speed");
    text("flyLabel", latched ? "Reef" : "Sail");
    $("power").setAttribute("aria-label", "Boat speed");
    $("power").value = Math.hypot(boat.vx, boat.vz) / 8;
    $("use").hidden = true;
    chart(peers, { ...run, ...boat });
    return;
  }
  if (trial) {
    const { gate, pose, tick, practice, reverse, splits, gates } = trial;
    const angle = Math.atan2(gates[gate].x - pose.x, pose.z - gates[gate].z);
    const quarter = Math.PI / 4;
    $("courseNeedle").style.transform =
      "rotate(" +
      (quiet ? Math.round(angle / quarter) * quarter : angle) +
      "rad)";
    const time = practice ? "Practice" : tick ? clock(tick) : "Move to start";
    text("chapter", (reverse ? "Reverse" : "Kite Run") + " · " + time);
    text("goal", "Ring " + (gate + 1) + " of 8");
    text("bearing", directions(pose, gates[gate]));
    const delta = ghost && gate ? splits.at(-1) - ghost.splits[gate - 1] : null;
    text(
      "challenge",
      delta !== null
        ? (delta < 0 ? "Ahead by " : delta === 0 ? "Level · " : "Behind by ") +
            clock(Math.abs(delta))
        : practice
          ? "No time limit"
          : "Limit 60 s · Gold 13 s",
    );
    $("challenge").hidden = false;
    text("stance", "Boost");
    $("power").setAttribute("aria-label", "Boost remaining");
    $("power").value = pose.energy;
    text("flyLabel", latched ? "Coast" : "Boost");
    $("use").hidden = true;
    chart(peers, pose);
    return;
  }
  $("power").setAttribute(
    "aria-label",
    wall ? "Grip remaining" : "Flight energy",
  );
  text("flyLabel", latched ? "Land" : "Fly");
  $("challenge").hidden = !challenge;
  text("challenge", beaconStatus(challenge));
  if (wall) {
    const i = Math.floor(wall.rise);
    const gap = cliff.holds[i] + cliff.x - run.x;
    text("chapter", "Watch Rock · " + i + " / " + cliff.holds.length);
    text(
      "goal",
      Math.abs(gap) < 0.45
        ? "↑ Climb"
        : gap < 0
          ? "← Move left"
          : "Move right →",
    );
    text(
      "bearing",
      prefs.untimed ? "Unlimited grip" : "Reach the top before grip runs out",
    );
    text("stance", "Grip");
    $("power").value = wall.grip;
    $("use").hidden = false;
    text("use", key + "Drop");
    chart(peers, run);
    return;
  }
  const dest = nextStop(run),
    site = sites[dest],
    near = approach(run);
  text(
    "chapter",
    run.done
      ? "Epilogue"
      : dest === "port"
        ? "III  /  Homecoming"
        : dest === "crown"
          ? "II  /  Starlight"
          : "I  /  The two songs",
  );
  text(
    "goal",
    run.done
      ? "The lanterns are lit"
      : dest === "port"
        ? "Return the star"
        : dest === "crown"
          ? "Wake the observatory"
          : available(run).length === 2
            ? "Find either temple"
            : "Find the last temple",
  );
  if (site) {
    const cardinal = ["N", "NE", "E", "SE", "S", "SW", "W", "NW"][
      (Math.round((Math.atan2(site.x - run.x, run.z - site.z) * 4) / Math.PI) +
        8) %
        8
    ];
    text(
      "bearing",
      available(run).length === 2
        ? "Shell in the west · Wind in the east"
        : site.name + " · " + Math.ceil(distance(run, site)) + " m " + cardinal,
    );
  } else text("bearing", "Free exploration");
  $("use").hidden = !near;
  if (near)
    text(
      "use",
      key + (near === "port" ? "Light the lanterns" : sites[near].name),
    );
  if (!near && ferryAction(run)) {
    $("use").hidden = false;
    text("use", key + ferryAction(run));
  }
  if (!near && distance(run, launchPoint) <= 2.5) {
    $("use").hidden = false;
    text("use", key + "Kite Run");
  }
  if (atCliff(run)) {
    $("use").hidden = false;
    text("use", key + "Climb Watch Rock");
  }
  $("power").value = run.energy;
  text("stance", mode.flying ? "Flight" : mode.swimming ? "Swim" : "Walk");
  chart(peers, run);
}
function launch() {
  const canvas = $("sea"),
    AG = globalThis.AGPlus;
  // The simulation, crew, audio and input live outside this renderer. Switching
  // quality never reconstructs the trip from a save or restarts a flight.
  let scene, world, animate, stage, governor;
  rebuildGraphics = (key) => {
    const nextScene = new AG.Scene();
    const options = stageOptions(key);
    const nextWorld = createWorld(nextScene, AG, options);
    const nextAnimate = dress(nextScene, nextWorld, AG);
    const nextStage = AG.createStage(canvas, options);
    world?.stream?.dispose();
    stage?.dispose();
    scene = nextScene;
    world = nextWorld;
    animate = nextAnimate;
    stage = profileStage(nextStage, canvas, "Journey", "webgl2");
    governor = AG.createFrameGovernor(
      key === "lite"
        ? {
            targetFPS: 45,
            maxPixels: 460800,
            maxDPR: 1,
            maxScale: 0.8,
            minScale: 0.45,
          }
        : {
            targetFPS: key === "high" ? 60 : 45,
            maxPixels: key === "high" ? 2073600 : 1280000,
          },
    );
    canvas.dataset.quality = key;
  };
  rebuildGraphics(quality);
  discover(run);
  atlas = atlasUI(world.height, (pin) => {
    clearInput();
    save();
    notify(
      pin ? landmark(pin, run).name + " · Waypoint set" : "Waypoint cleared",
    );
  });
  const club = connectJourney();
  club.mount($("crew"));
  club.subscribe((state) => {
    if (!challenge?.won && state.challenge?.won) {
      notify(
        "Both beacons lit! Teal wings grant 30% faster flight in this crew.",
      );
      chime(3);
      chime(4, 0.2);
    }
    challenge = state.challenge;
  });
  let last = performance.now(),
    altitude = 0,
    lastSave = 0,
    now = 0,
    lastHUD = -1,
    paused = false;
  const camera = { near: 0.12, far: 230, fov: (Math.PI * 65) / 180 };
  function frame(ms) {
    const gap = ms - last;
    last = ms;
    const input = readPad();
    const lobbyOpen =
      $("crew").firstElementChild?.shadowRoot?.querySelector("dialog")?.open;
    const wasOpen = menu.open || atlasModal.open;
    if (!finale && !document.hidden && !lobbyOpen) padActions(input);
    if (
      wasOpen ||
      menu.open ||
      atlasModal.open ||
      document.hidden ||
      lobbyOpen
    ) {
      paused = true;
      requestAnimationFrame(frame);
      return;
    }
    const dt = paused ? 0 : Math.max(0, Math.min(gap * 0.001, 0.1));
    if (!paused) governor.sample(gap);
    paused = false;
    now += dt;
    const { width, height } = governor.size(
      canvas.clientWidth || 1,
      canvas.clientHeight || 1,
      devicePixelRatio,
    );
    if (canvas.width !== width || canvas.height !== height) {
      canvas.width = width;
      canvas.height = height;
    }
    const held = (a, b) => Number(keys.has(a) || keys.has(b));
    const dx =
      held("KeyD", "ArrowRight") -
      held("KeyA", "ArrowLeft") +
      stick[0] +
      input.x;
    const dz =
      held("KeyS", "ArrowDown") - held("KeyW", "ArrowUp") + stick[1] + input.z;
    let mode;
    if (boat) {
      const sail = prefs.toggle
        ? latched
        : keys.has("Space") || wing !== null || input.fly;
      const result = steer(run, boat, dt, dx, dz, sail, world.height);
      if (result === "home") {
        boat = null;
        altitude = 0;
        chime(3);
        chime(4, 0.2);
        show(
          "The Last Ferry · Homecoming",
          "Supper at last",
          journal[arrived] +
            "\n\nYou can now call the ferry from the pause menu to return to South Haven.",
          [
            ["Continue voyage", resume],
            ["Read journal", () => logbook()],
          ],
        );
      } else if (result === "bell") {
        save();
        chime(1 + (run.ferry % 3));
        notify(journal[run.ferry]);
      }
      mode = { boat, shore: result === "shore" };
    } else if (trial) {
      const before = trial.gate;
      const boost = prefs.toggle
        ? latched
        : keys.has("Space") || wing !== null || input.fly;
      flyKite(trial, dt, dx, dz, boost);
      if (trial.outcome) {
        raceResult();
        requestAnimationFrame(frame);
        return;
      }
      if (before !== trial.gate) chime(1 + (trial.gate % 3));
      mode = {
        flying: true,
        moving: !!(dx || dz),
        trial,
        ghost: quiet ? null : ghost?.frames[trial.tick],
      };
    } else if (wall) {
      const move = climb(run, wall, dt, dx, dz, prefs.untimed);
      altitude = wall.rise;
      mode = { moving: move !== "wait", rung: Math.floor(wall.rise) };
      if (move === "grip") chime(1 + (mode.rung % 3));
      if (move === "summit" || move === "fell") {
        wall = null;
        clearInput();
        if (move === "summit") {
          chime(4);
          save();
          notify(
            "Summit feather · Your flight energy now recharges twice as fast.",
          );
        } else notify("Grip lost. Try again at the foot of the tower.");
      }
    } else
      mode = finale
        ? {}
        : travel(
            run,
            dt,
            dx,
            dz,
            prefs.toggle
              ? latched
              : keys.has("Space") || wing !== null || input.fly,
            world.height,
            challenge?.won,
          );
    const { x, z, yaw } = trial?.pose ?? boat ?? run;
    const ground = world.height(x, z);
    if (!wall && !trial)
      altitude +=
        (Number(Boolean(mode.flying)) * 3.1 - altitude) *
        (1 - Math.exp(-dt * 6));
    const y = boat
      ? 0.56
      : trial
        ? 6
        : ground +
          altitude +
          (quiet
            ? mode.swimming
              ? -0.81
              : 0
            : mode.swimming
              ? -0.81 + 0.08 * Math.sin(now * 4)
              : mode.moving
                ? 0.07 * Math.abs(Math.sin(now * 12))
                : 0);
    world.update(
      now,
      [x, y, z],
      "cycle",
      quiet,
      !trial && !run.done && run.route.includes("crown"),
    );
    club.update({ x, y, z, yaw });
    const peers = (crewPositions = club.peers());
    mode.beacon = !trial && challenge?.won;
    mode.laurel =
      !trial &&
      records.some((record) => record && medal(record.tick) === "Gold");
    animate(
      trial
        ? {
            ...trial.pose,
            route: [],
            done: false,
            summit: run.summit,
            ferry: run.ferry,
          }
        : boat
          ? { ...run, ...boat }
          : run,
      y,
      quiet ? 0 : now,
      mode,
      peers,
    );
    const cameraHeight = quiet ? 1.4 : ground + altitude;
    camera.eye = [x, 7 + cameraHeight, z + 9];
    camera.target = [x, 1 + cameraHeight, z - 4];
    if (trial) {
      camera.eye = [x, 22, z + 9];
      camera.target = [x, 6, z];
    }
    if (boat) {
      camera.eye = [x, 14, z + 9];
      camera.target = [x, 0.5, z];
    }
    if (wall) {
      camera.eye = [cliff.x, ground + altitude + 2.7, z + 6];
      camera.target = [cliff.x, ground + altitude + 1.3, z];
    }
    if (finale) {
      const a = (4 - finale) * 0.55;
      camera.eye = [
        x + Math.sin(a) * 6,
        ground + 3 + Math.sin(a) * 2,
        z + Math.cos(a) * 6,
      ];
      camera.target = [x, ground + 2, z];
      finale = Math.max(0, finale - dt);
      if (!finale) {
        $("hud").hidden = false;
        victory();
      }
    }
    stage.draw(scene, camera);
    if (now - lastHUD > 0.065) {
      if (!trial && !boat) {
        const found = discover(run);
        if (found) {
          save();
          if ($("message").hidden && !menu.open)
            notify(
              sites[found].name +
                " · " +
                run.chart.visited.length +
                " / 6 islands charted",
            );
        }
      }
      hud(mode, peers);
      lastHUD = now;
    }
    if (now - lastSave > 2) {
      save();
      lastSave = now;
    }
    requestAnimationFrame(frame);
  }
  canvas.addEventListener("webglcontextlost", (e) => {
    e.preventDefault();
    save();
    notify("Graphics paused. Restoring the last save…");
  });
  canvas.addEventListener("webglcontextrestored", () => location.reload());
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) {
      save();
      clearInput();
    }
  });
  addEventListener("pagehide", (e) => {
    save();
    if (!e.persisted) {
      club.close();
      world.stream?.dispose();
      stage.dispose();
    }
  });
  frame(performance.now());
  $("loading").hidden = true;
  if (run.done && !location.hash) victory();
  else if (!saved)
    notify("Storage is unavailable. Progress will last for this visit.");
}
try {
  launch();
} catch (error) {
  console.error(error);
  text(
    "loading",
    "Journey requires WebGL 2. Enable hardware acceleration and reload to try again.",
  );
}
