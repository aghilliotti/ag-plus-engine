// The same control and scoring simulation with a painted Canvas 2D landscape.
import { center, rings } from "./course.js";
const { PI, sin, cos, abs, max, min, floor, exp } = Math,
  turn = PI * 2;
function fill(c, color, x, y, w, h) {
  c.fillStyle = color;
  c.fillRect(x, y, w, h);
}
function disc(c, color, x, y, r, ry = r) {
  c.fillStyle = color;
  c.beginPath();
  c.ellipse(x, y, r, ry, 0, 0, turn);
  c.fill();
}
function poly(c, color, ...list) {
  c.fillStyle = color;
  c.beginPath();
  for (let i = 0; i < list.length; i += 2) c.lineTo(list[i], list[i + 1]);
  c.closePath();
  c.fill();
}
function grad(c, y, h, ...colors) {
  const g = c.createLinearGradient(0, y, 0, y + h);
  colors.forEach((color, i) => g.addColorStop(i / (colors.length - 1), color));
  return g;
}
function halo(c, x, y, r, color) {
  const g = c.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, color);
  g.addColorStop(1, "transparent");
  fill(c, g, x - r, y - r, r * 2, r * 2);
}
function image(w, h, draw) {
  const el = document.createElement("canvas");
  el.width = w;
  el.height = h;
  draw(el.getContext("2d"));
  return el;
}
function island(random, k) {
  return image(480, 580, (c) => {
    const h = 150 + random() * 145;
    const edge = (x) =>
      551 -
      (545 - h) * max(0, 1 - (abs(x - 241) / 192) ** (3 + (k % 3))) ** 0.42 +
      10 * sin(x * 0.11) +
      9 * cos(x * 0.043 + k);
    disc(c, "#ffead780", 240, 554, 234, 18);
    disc(c, "#428f8c", 240, 554, 216, 11);
    for (let x = 49; x < 433; x += 6) {
      const y = edge(x);
      const light = sin(x * 0.12) + sin(x * 0.04) + random() * 0.9;
      const tint =
        light > 1.5 ? "#305764" : light > 0.3 ? "#204157" : "#112539";
      poly(c, tint, x, y, x + 9, y + 3, x + 20, 553, x - 5, 553);
      poly(c, "#091c374a", x, y, x + 5, y, x - 4, 546);
      if (light > 1.8) fill(c, "#e2986c59", x + 1, y, 1, random() * 58);
    }
    if (k % 2 === 1) {
      const x = 141 + random() * 120,
        y = edge(x);
      fill(
        c,
        grad(c, y, 552 - y, "#eaded3", "#70d7e8", "#eefefe"),
        x,
        y,
        20,
        552 - y,
      );
      for (let i = 0; i < 11; i++)
        fill(c, "#e7ffff66", x + random() * 18, y, 1, 552 - y);
      halo(c, x + 10, 535, 64, "#a7f9ff92");
      for (let i = 0; i < 30; i++)
        disc(
          c,
          "#d0f8ec57",
          x - 18 + random() * 56,
          545 - random() * 13,
          random() * 9,
        );
    }
    for (let j = 0; j < 210; j++) {
      const x = 60 + random() * 360,
        y = edge(x) + random() * 40;
      const r = 6 + random() * 31;
      disc(c, random() < 0.4 ? "#184b4a" : "#10383e", x, y, r, r * 0.8);
      disc(
        c,
        random() < 0.33 ? "#648954" : "#2c6551",
        x + r * 0.2,
        y - r * 0.53,
        r * 0.75,
        r * 0.47,
      );
      disc(c, "#efc76557", x + r * 0.4, y - r * 0.78, r * 0.42, r * 0.16);
    }
    for (let j = 0; j < 14; j++) {
      const x = 95 + random() * 294,
        y = edge(x),
        a = x + random() * 43 - 19,
        b = y - 36 - random() * 67;
      poly(c, "#112635", x - 3, y, x + 3, y, a + 1, b, a - 1, b);
      for (let n = 0; n < 12; n++) {
        const ang = (turn * n) / 12,
          l = 24 + random() * 27,
          dx = cos(ang) * l,
          dy = sin(ang) * l * 0.7;
        poly(
          c,
          n % 2 ? "#193939" : "#0b2a32",
          a,
          b,
          a + dx * 0.44 - 4,
          b + dy * 0.6 - 9,
          a + dx,
          b + dy + 12,
          a + dx * 0.45 + 3,
          b + dy * 0.44,
        );
      }
    }
  });
}
function gate(c, r, final) {
  const arc = (a, b, radius, width, color) => {
    c.beginPath();
    c.arc(0, 0, radius, a, b);
    c.lineWidth = width;
    c.strokeStyle = color;
    c.stroke();
  };
  c.shadowColor = final ? "#fffde0" : "#ff9231";
  c.shadowBlur = min(24, r * 0.24);
  arc(0, turn, r * 1.04, 0.09 * r, final ? "#f1ff90" : "#ffb352");
  c.shadowBlur = 0;
  arc(0, turn, r, 0.026 * r, "#fffae0");
  arc(0, turn, 1.15 * r, 0.013 * r, "#40fffa");
  for (let i = 0; i < 12; i++) {
    const a = (i * turn) / 12;
    arc(a - 0.186, a + 0.186, r * 1.116, 0.111 * r, "#182f3b");
    arc(a - 0.154, a + 0.154, r * 1.116, 0.014 * r, "#ebc663");
    if (i % 3 === 0) {
      c.save();
      c.rotate(a);
      c.scale(r, r);
      poly(c, "#ffdf86", 0.95, 0, 1.1, -0.059, 1.37, 0, 1.1, 0.059);
      poly(c, "#4f5050", 1.08, 0, 1.1, 0.059, 1.37, 0);
      c.restore();
    }
  }
}
export function compat(canvas, pilotInput, audio, advance) {
  const c = canvas.getContext("2d", { alpha: false });
  const title = document.querySelector("#edenHud h1");
  title.innerHTML =
    'EDEN<small style="display:block;font:10px system-ui;letter-spacing:.08em;margin-top:3px">Flight · 2D</small>';
  document.querySelector("#edenHud .replay").hidden = true;
  let seed = 996;
  const random = () =>
    (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
  const islands = Array.from({ length: 7 }, (_, k) => island(random, k));
  const objects = rings.map(([x, y, z], index) => ({ x, y, z, index }));
  for (let z = -20; z > -990; z -= 16 + random() * 21) {
    const side = random() > 0.5 ? 1 : -1;
    const half = 12 + random() * 24;
    objects.push({
      x: center(z)[0] + side * (half + 16 + random() * 16),
      z,
      half,
      img: islands[floor(random() * 7)],
    });
  }
  objects.sort((a, b) => a.z - b.z);
  const water = Array.from({ length: 530 }, () => [
    random(),
    random(),
    random(),
  ]);
  const sky = image(2048, 880, (b) => {
    fill(
      b,
      grad(
        b,
        0,
        880,
        "#082340",
        "#254c7c",
        "#7d789d",
        "#e08c94",
        "#fea86b",
        "#ffe5ab",
      ),
      0,
      0,
      2048,
      880,
    );
    for (let i = 0; i < 220; i++)
      disc(b, "#fffbdacc", random() * 2048, random() * 510, random() * 1.5);
    for (let i = 0; i < 40; i++) {
      const x = random() * 2048,
        y = 310 + random() * 510,
        w = random() * 90 + 26;
      for (let j = 0; j < 18; j++)
        disc(
          b,
          "#ffd49931",
          x + random() * w * 2,
          y + random() * 12,
          w * random(),
          random() * 8,
        );
      for (let j = 0; j < 12; j++)
        disc(
          b,
          "#825b8844",
          x + random() * w * 2,
          y - 9 + random() * 12,
          w * random(),
          random() * 12,
        );
    }
    halo(b, 1180, 774, 274, "#ffdd89");
    disc(b, "#fff7cd", 1180, 774, 63);
    for (let j = 0; j < 3; j++) {
      const curve = [0, 880];
      for (let x = 0; x <= 2048; x += 5)
        curve.push(
          x,
          871 -
            (1 + sin(x * 0.016 + j * 2.6)) *
              (1 + sin(x * 0.048 - j) * 0.4) *
              (38 - 10 * j) -
            random() * 12,
        );
      poly(b, ["#ae7584ad", "#8f6481a9", "#514465aa"][j], ...curve, 2048, 880);
    }
  });
  if (!pilotInput.state().flight) pilotInput.launch();
  let last,
    time = 0;
  document.addEventListener("visibilitychange", () => {
    last = undefined;
  });
  function frame(now) {
    const dt = last === undefined ? 0 : min(1, max(0, (now - last) / 1000));
    last = now;
    if (!pilotInput.state().flight) pilotInput.launch();
    const s = advance(pilotInput, dt);
    if (!s.paused) time += dt;
    s.weatherTime = time;
    audio(s.mask, s.charge, s.qualified, s);
    const scale = min(
      devicePixelRatio,
      1.5,
      Math.sqrt(1650000 / (innerWidth * innerHeight)),
    );
    const w = Math.round(innerWidth * scale),
      h = Math.round(innerHeight * scale);
    if (w !== canvas.width || h !== canvas.height) {
      canvas.width = w;
      canvas.height = h;
    }
    const [x, y, z] = s.eye,
      f = min(h * 0.93, w * 0.99) * (1 - s.boost * 0.1),
      span = max(w, h);
    pilotInput.projectGhost(s, null, 1, (dx, dy, dz, bank) => {
      if (dz >= -2) return null;
      const u = f * (-dx / dz - s.yaw),
        v = f * (dy / dz + s.pitch);
      const angle = -s.bank * 0.72;
      return [
        innerWidth / 2 + (u * cos(angle) - v * sin(angle)) / scale,
        innerHeight / 2 + (u * sin(angle) + v * cos(angle)) / scale,
        -dz,
        angle - bank,
        f / scale,
      ];
    });
    c.setTransform(1, 0, 0, 1, w * 0.5, h * 0.5);
    c.rotate(-s.bank * 0.72);
    c.translate(-s.yaw * f, s.pitch * f);
    const sw = max(h * 2.48, w + h * 1.45),
      sh = (sw * 880) / 2048;
    c.drawImage(sky, -sw / 2, -sh, sw, sh + 1);
    fill(
      c,
      grad(c, 0, h * 0.8, "#d98682", "#388791", "#175373", "#072b46"),
      -2 * span,
      0,
      4 * span,
      h * 1.6,
    );
    const sun = (sw * 156) / 2048;
    for (const [a, b, d] of water) {
      const u = (a - z * 0.002) % 1,
        v = u * u * h * 0.93,
        dx = (b - 0.5) * span * 2;
      const bright = abs(dx - sun) < (0.03 + u * 0.22) * span * (0.2 + 0.8 * d);
      const shimmer = 0.65 + 0.35 * cos(time * 3 + b * 118);
      fill(
        c,
        bright ? "#fff0b5a5" : d > 0.6 ? "#b4eff552" : "#1d416d62",
        dx,
        v,
        (d + 0.25) * u * span * 0.073 * shimmer,
        1 + u * 2,
      );
    }
    for (const o of objects) {
      const dz = z - o.z;
      if (dz < 0.5 || dz > 400) continue;
      const k = f / dz,
        px = (o.x - x) * k;
      if (o.img) {
        const r = k * o.half;
        if (abs(px) - r > span * 1.16) continue;
        c.save();
        c.globalAlpha = 0.36 * exp(-dz / 220);
        c.save();
        c.translate(px, y * k);
        c.scale(1, -0.48);
        c.drawImage(o.img, -r, -r * 2.31, 2 * r, r * 2.42);
        c.restore();
        c.globalAlpha = min(1, 1.14 * exp(-dz / 178));
        c.drawImage(o.img, px - r, y * k - r * 2.31, 2 * r, r * 2.42);
        c.restore();
      } else if (dz < 158) {
        c.save();
        c.translate(px, (y - o.y) * k);
        c.globalAlpha = min(1, (158 - dz) / 112);
        gate(c, k * 5, o.index === rings.length - 1);
        c.restore();
      }
    }
    if (s.boost > 0.04) {
      c.globalAlpha = s.boost * 0.44;
      c.strokeStyle = "#e4ffef";
      c.lineWidth = 1;
      c.beginPath();
      for (let j = 0; j < 53; j++) {
        const a = j * 3.82,
          r = span * (0.22 + ((j * 0.384 + time * 1.52) % 1) * 0.65);
        c.moveTo(cos(a) * r, sin(a) * r);
        c.lineTo(cos(a) * r * 1.15, sin(a) * r * 1.15);
      }
      c.stroke();
      c.globalAlpha = 1;
    }
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}
