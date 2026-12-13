import { islands, sites, available, nextStop, cliff, clamp } from "./voyage.js";
import { ferryTarget, arrived, channel } from "./ferry.js";
import { launchPoint } from "./kite.js";
import { directions } from "./access.js";

const teal = "#79ebd8",
  ink = "#082d36",
  paper = "#fff9e4",
  gold = "#ffe28d",
  coral = "#ffb394";
const scale = 6.25,
  centerX = 300,
  centerZ = 270;
const point = (p) => [centerX + p.x * scale, centerZ + p.z * scale];
const entries = [
  "port",
  "shell",
  "wind",
  "crown",
  "isle",
  "pearl",
  "watch",
  "kite",
  "ferry",
];
const clues = {
  port: "Return here with the star to light the lanterns.",
  shell: "Recover the song that lets you swim faster.",
  wind: "Recover the song that gives your cape longer flight.",
  crown: "Recover both temple songs before visiting the observatory.",
  isle: "Watch Rock rises on the west side of this island.",
  pearl: "A pale reef breaks the waves in the southwest.",
  watch: "Reach the eighth ledge to recharge twice as fast.",
  kite: "Start a flight trial at the gold pennant.",
  ferry: "Follow Nima’s trail. This pin moves with the rescue.",
};
export function location(id, run) {
  if (!id) return null;
  if (typeof id === "object") return { ...id, name: "Custom waypoint" };
  if (id === "watch") return { x: cliff.x, z: cliff.z + 1, name: "Watch Rock" };
  if (id === "ferry")
    return { ...ferryTarget(run.ferry), name: "The Last Ferry" };
  if (id === "kite") return { ...launchPoint, name: "Kite Run" };
  if (id === "pearl" && !run.chart.visited.includes(id))
    return { ...sites.pearl, name: "Unknown cove" };
  return sites[id];
}
export function chartPoint(x, y) {
  return {
    x: clamp(Math.round((x - centerX) / scale), -42, 42),
    z: clamp(Math.round((y - centerZ) / scale), -38, 38),
  };
}
function status(id, run, highScore) {
  if (id === "ferry")
    return run.ferry === arrived
      ? "Rescued"
      : run.ferry
        ? "In progress"
        : "Optional";
  if (id === "watch") return run.summit ? "Climbed" : "Optional";
  if (id === "kite") return highScore ? "Medal earned" : "Trial";
  if (run.route.includes(id) || (id === "port" && run.done)) return "Complete";
  if (available(run).includes(id)) return "Objective";
  return run.chart.visited.includes(id) ? "Visited" : "Unvisited";
}
function note(id, run) {
  if (typeof id === "object")
    return "Direct bearing only. Look out for islands and other obstacles.";
  if (id === "ferry" && run.ferry === arrived)
    return "Your ferry pass grants passage home from the pause menu.";
  if (id === "pearl" && run.chart.visited.includes(id))
    return run.route.includes("pearl")
      ? "The pearl has given you unlimited flight."
      : run.done
        ? "The cove is quiet. Visit before the finale on another voyage."
        : "Play the lost verse before lighting the lanterns.";
  if (id === "crown" && available(run).includes("crown"))
    return "The observatory is open. Collect the star.";
  if (id === "port" && run.done)
    return "The lanterns are lit. Explore at your own pace.";
  if (id === "watch" && run.summit)
    return "The summit feather doubles your recharge speed.";
  if (run.route.includes(id)) return sites[id].reward;
  return clues[id];
}
function path(c, coords, fill, stroke, width = 1, close = false) {
  c.beginPath();
  coords.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
  if (close) c.closePath();
  if (fill) {
    c.fillStyle = fill;
    c.fill();
  }
  if (stroke) {
    c.strokeStyle = stroke;
    c.lineWidth = width;
    c.stroke();
  }
}
function disc(c, x, y, r, fill, border, width = 1) {
  c.beginPath();
  c.arc(x, y, r, 0, 2 * Math.PI);
  if (fill) {
    c.fillStyle = fill;
    c.fill();
  }
  if (border) {
    c.strokeStyle = border;
    c.lineWidth = width;
    c.stroke();
  }
}
function label(c, str, x, y, size = 14, color = paper) {
  c.font = "600 " + size + "px system-ui";
  c.textAlign = "center";
  c.lineJoin = "round";
  c.strokeStyle = ink;
  c.lineWidth = 4;
  c.strokeText(str, x, y);
  c.fillStyle = color;
  c.fillText(str, x, y);
}
// Use the actual beach radii at 96 bearings. Cache only a bounded set of
// vertices, never GPU resources, and do no chart work in the render loop.
export function contour(site, height) {
  return Array.from({ length: 96 }, (_, i) => {
    const a = (i * Math.PI) / 48,
      dx = Math.cos(a),
      dz = Math.sin(a);
    let lo = 0,
      hi = 12;
    for (let j = 0; j < 12; j++) {
      const r = (lo + hi) * 0.5;
      if (height(site.x + r * dx, site.z + r * dz) > 0) lo = r;
      else hi = r;
    }
    return [lo * dx * scale, lo * dz * scale];
  });
}
function sea(c) {
  c.setTransform(2, 0, 0, 2, 0, 0);
  const wash = c.createLinearGradient(0, 0, 600, 540);
  wash.addColorStop(0, "#154f5b");
  wash.addColorStop(0.56, "#0b3846");
  wash.addColorStop(1, "#062c38");
  c.fillStyle = wash;
  c.fillRect(0, 0, 600, 540);
  for (let i = -5; i <= 5; i++) {
    path(
      c,
      [
        [centerX + i * 62.5, 0],
        [centerX + i * 62.5, 540],
      ],
      null,
      "#9cd8df22",
    );
    path(
      c,
      [
        [0, centerZ + i * 62.5],
        [600, centerZ + i * 62.5],
      ],
      null,
      "#9cd8df22",
    );
  }
  for (let i = 0; i < 60; i++) {
    const x = 15 + ((i * 173) % 570),
      y = 10 + ((i * 67) % 520);
    path(
      c,
      [
        [x - 7, y],
        [x - 3, y - 2],
        [x + 1, y],
        [x + 5, y - 2],
        [x + 9, y],
      ],
      null,
      "#9cd8df40",
      1.1,
    );
  }
  // Compass and graduated ten-meter scale.
  c.save();
  c.translate(530, 77);
  disc(c, 0, 0, 32, null, "#d3cfa366");
  for (let i = 0; i < 8; i++) {
    c.rotate(Math.PI / 4);
    const length = i % 2 ? 40 : 22;
    path(
      c,
      [
        [0, 0],
        [-6, -6],
        [0, -length],
      ],
      i % 2 ? gold : "#96cec9",
    );
    path(
      c,
      [
        [0, 0],
        [6, -6],
        [0, -length],
      ],
      "#548d95",
    );
  }
  c.restore();
  label(c, "N", 530, 29, 14, gold);
  path(
    c,
    [
      [24, 505],
      [24, 512],
      [86.5, 512],
      [86.5, 505],
    ],
    null,
    paper,
    2,
  );
  label(c, "10 m", 55, 499, 13);
}
function draw(c, ctx, selected, shapes) {
  const { run, pose, trial, boat, peers } = ctx;
  sea(c);
  for (const id of islands) {
    const [x, y] = point(sites[id]);
    c.save();
    c.translate(x, y);
    const shape = shapes[id],
      known = run.chart.visited.includes(id);
    for (const k of [1.34, 1.22, 1.11]) {
      c.save();
      c.scale(k, k);
      path(c, shape, "#5cbda227", "#75dac055", 1, true);
      c.restore();
    }
    path(
      c,
      shape,
      known ? "#e9c682" : "#719b99",
      known ? "#f8e5a6" : "#a2c7bc",
      2,
      true,
    );
    for (const [k, shade] of [
      [0.88, known ? "#86ac6c" : "#416e70"],
      [0.67, known ? "#497955" : "#365c60"],
    ]) {
      c.save();
      c.scale(k, k);
      path(c, shape, shade, null, 1, true);
      c.restore();
    }
    if (known) {
      for (let i = 0; i < 6; i++) {
        const a = (i * Math.PI) / 3;
        disc(c, 38 * Math.cos(a), 36 * Math.sin(a), 5, "#275c4a");
        disc(c, 38 * Math.cos(a) - 1, 36 * Math.sin(a) - 2, 3, "#a6cc72");
      }
    }
    c.restore();
  }
  if ((run.ferry > 0 && run.ferry < arrived) || boat) {
    c.setLineDash([2, 6]);
    path(c, channel.map(point), null, coral, 2);
    c.setLineDash([]);
    for (const p of channel) {
      const [x, y] = point(p);
      disc(c, x, y, 3, coral);
    }
  }
  if (trial) {
    path(c, [pose, ...trial.gates.slice(trial.gate)].map(point), null, teal, 2);
    for (const p of trial.gates.slice(trial.gate)) {
      const [x, y] = point(p);
      disc(c, x, y, 6, ink, gold, 2);
    }
  }
  const target = location(selected, run);
  const [tx, ty] = point(target);
  c.setLineDash([6, 5]);
  path(c, [point(pose), [tx, ty]], null, gold, 2.5);
  c.setLineDash([]);
  for (const id of entries) {
    const dest = location(id, run),
      [x, y] = point(dest);
    const objective = available(run).includes(id);
    const visited = run.chart.visited.includes(id);
    const symbol =
      id === "watch"
        ? "▲"
        : id === "kite"
          ? "⚑"
          : id === "ferry"
            ? "⚓"
            : run.route.includes(id)
              ? "✓"
              : objective
                ? "◆"
                : visited
                  ? "●"
                  : "?";
    disc(
      c,
      x,
      y,
      11,
      ink,
      id === "ferry" ? coral : objective ? gold : teal,
      1.8,
    );
    label(
      c,
      symbol,
      x,
      y + 5,
      14,
      id === "ferry" ? coral : objective ? gold : teal,
    );
    if (islands.includes(id))
      label(
        c,
        dest.name,
        x,
        y + (id === "port" ? 58 : id === "isle" ? 44 : 32),
        15,
      );
  }
  if (typeof selected === "object") disc(c, tx, ty, 5, gold, ink, 2);
  disc(c, tx, ty, 17, null, ink, 5);
  disc(c, tx, ty, 17, null, gold, 3);
  for (const p of peers) {
    const [x, y] = point(p);
    disc(c, x, y, 7, "#f69ace", ink, 2);
  }
  c.save();
  c.translate(...point(pose));
  c.rotate(-pose.yaw);
  path(
    c,
    [
      [0, -13],
      [9, 10],
      [0, 6],
      [-9, 10],
    ],
    "white",
    ink,
    2.5,
    true,
  );
  c.restore();
}

export function atlasUI(height, onSave) {
  const $ = (id) => document.getElementById(id);
  const modal = $("atlas"),
    canvas = $("atlasMap"),
    c = canvas.getContext("2d");
  let selected, ctx, shapes;
  function choose(id) {
    const { run, pose, highScore, trial, boat, wall } = ctx;
    selected = id;
    const target = location(id, run);
    $("chartType").textContent =
      typeof id === "object" ? "Custom" : status(id, run, highScore);
    $("chartLabel").textContent = target.name;
    $("chartDistance").textContent = directions(pose, target);
    $("chartNote").textContent =
      trial || boat || wall
        ? "Waypoint guidance resumes when you return to free exploration."
        : note(id, run);
    for (const button of $("chartPlaces").children)
      button.setAttribute("aria-pressed", String(button.dataset.place === id));
    draw(c, ctx, id, shapes);
  }
  function confirm(pin) {
    ctx.run.chart.pin = pin;
    modal.close();
    onSave(pin);
  }
  $("chartClose").onclick = () => modal.close();
  $("chartPin").onclick = () => confirm(selected);
  $("chartClear").onclick = () => confirm(null);
  canvas.onclick = (event) => {
    const rect = canvas.getBoundingClientRect();
    const x = (600 * (event.clientX - rect.left)) / rect.width,
      y = (540 * (event.clientY - rect.top)) / rect.height;
    let closest = chartPoint(x, y),
      best = 22;
    for (const id of entries) {
      const [mx, my] = point(location(id, ctx.run)),
        dist = Math.hypot(x - mx, y - my);
      if (dist < best) {
        best = dist;
        closest = id;
      }
    }
    choose(closest);
  };
  canvas.onkeydown = (e) => {
    const keys = {
      ArrowUp: [0, -1],
      ArrowDown: [0, 1],
      ArrowLeft: [-1, 0],
      ArrowRight: [1, 0],
    };
    if (e.key === "Enter") {
      e.preventDefault();
      confirm(selected);
      return;
    }
    if (!Object.hasOwn(keys, e.key)) return;
    e.preventDefault();
    const [dx, dz] = keys[e.key],
      step = e.shiftKey ? 5 : 1;
    const [x, z] = point(location(selected, ctx.run));
    choose(chartPoint(x + dx * step * scale, z + dz * step * scale));
  };
  function move(dir) {
    const buttons = [...modal.querySelectorAll("button:not(:disabled)")];
    const focus = Math.max(0, buttons.indexOf(document.activeElement));
    buttons[(focus + dir + buttons.length) % buttons.length]?.focus();
  }
  $("chartPlaces").onkeydown = (e) => {
    if (!["ArrowUp", "ArrowDown"].includes(e.key)) return;
    e.preventDefault();
    move(e.key === "ArrowUp" ? -1 : 1);
  };
  return {
    open(context) {
      ctx = context;
      const { run, highScore } = ctx;
      shapes ??= Object.fromEntries(
        islands.map((id) => [id, contour(sites[id], height)]),
      );
      $("coverage").textContent =
        run.chart.visited.length + " / 6 islands charted";
      $("chartClear").disabled = !run.chart.pin;
      $("chartPlaces").replaceChildren(
        ...entries.map((id) => {
          const button = document.createElement("button");
          const label = document.createElement("span");
          button.dataset.place = id;
          button.textContent = location(id, run).name;
          label.textContent = status(id, run, highScore);
          button.append(label);
          button.onclick = () => {
            choose(id);
            $("chartPin").focus();
          };
          button.onfocus = () => choose(id);
          return button;
        }),
      );
      modal.showModal();
      choose(run.chart.pin ?? (run.follow ? "ferry" : nextStop(run)) ?? "port");
      $("chartPin").focus();
    },
    handle(input) {
      if (input.cancel || input.pause || input.map) modal.close();
      else if (input.navigate) move(input.navigate);
      else if (input.accept && modal.contains(document.activeElement))
        document.activeElement.click();
    },
  };
}
