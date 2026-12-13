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
function newGame() {
  wall = null;
  run = begin();
  save();
  resume();
  notify("Two temples are calling. Sail west for water or east for wind.");
}
function victory() {
  const rare = run.route.includes("pearl");
  show(
    rare ? "Hidden ending · The lost verse" : "Journey complete",
    rare ? "The sea remembers" : "Home by starlight",
    (rare
      ? "The pearl hums the names of every lost tidekeeper. Across the sea, lanterns rise to answer."
      : "The star settles between the old lanterns. Fishing boats turn for home, following your light.") +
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
function pause() {
  if (menu.open || finale) return;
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
      [
        "Directions",
        () => {
          resume();
          guide();
        },
      ],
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
    state.pause
  )
    controllerHints(true);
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
  } else if (state.pause) pause();
  else if (state.use) use();
  else if (state.guide) guide();
  else if (state.accept && prefs.toggle) latched = !latched;
}
const map = $("chart").getContext("2d");
function chart(peers) {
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
  const goals = available(run);
  for (const [id, { x, z }] of Object.entries(sites)) {
    circle(x, z, 27, "#497873", "#84aaa0");
    circle(x, z, 19, "#659687");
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
  if (!run.summit && !run.done) {
    c.fillStyle = "#ffdd7a";
    c.fillText("▲", cliff.x * 3, cliff.z * 3 + 6);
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
    chart(peers);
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
  if (atCliff(run)) {
    $("use").hidden = false;
    text("use", key + "Climb Watch Rock");
  }
  $("power").value = run.energy;
  text("stance", mode.flying ? "Flight" : mode.swimming ? "Swim" : "Walk");
  chart(peers);
}
function launch() {
  const canvas = $("sea"),
    AG = globalThis.AGPlus;
  const high = new URLSearchParams(location.search).get("quality") === "high";
  const scene = new AG.Scene(),
    options = stageOptions(high ? "high" : "standard");
  const world = createWorld(scene, AG, options),
    animate = dress(scene, world, AG);
  const stage = profileStage(
    AG.createStage(canvas, options),
    canvas,
    "Journey",
    "webgl2",
  );
  const governor = AG.createFrameGovernor({
    targetFPS: high ? 60 : 45,
    maxPixels: high ? 2073600 : 1280000,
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
    const wasOpen = menu.open;
    if (!finale && !document.hidden && !lobbyOpen) padActions(input);
    if (wasOpen || menu.open || document.hidden || lobbyOpen) {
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
    if (wall) {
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
    const { x, z, yaw } = run;
    const ground = world.height(x, z);
    if (!wall)
      altitude +=
        (Number(Boolean(mode.flying)) * 3.1 - altitude) *
        (1 - Math.exp(-dt * 6));
    const y =
      ground +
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
    world.update(now, [x, y, z], "cycle", quiet);
    club.update({ x, y, z, yaw });
    const peers = club.peers();
    mode.beacon = challenge?.won;
    animate(run, y, quiet ? 0 : now, mode, peers);
    const cameraHeight = quiet ? 1.4 : ground + altitude;
    camera.eye = [x, 7 + cameraHeight, z + 9];
    camera.target = [x, 1 + cameraHeight, z - 4];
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
