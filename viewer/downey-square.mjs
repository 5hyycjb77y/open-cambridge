// Francis T. Downey MD Square, where Huron Avenue meets the Taylor Square end
// of Garden Street: granite seat walls and steps, planting, the square's sign
// and the bicycle dock. The City's 2026 aerial gives positions. Looks follow
// photographs of December 27, 2026. See walk/downey-square.md.
import { batch, panel } from "./place-kit.mjs";

// Aerial pixels, eight to the foot, turned into local feet.
export const place = (px, py) => [-6078.75 + px / 8, 1393.1 - py / 8];
export const bed = [[208, 540], [199, 565], [242, 728], [272, 756], [650, 760], [685, 742], [648, 716], [236, 534]];
export const sign = [308, 780];

const granite = 0x868a89,
  top = 0x9da19f,
  teak = 0x9a9186,
  mulch = 0x4a3529;

function name(c, w, h) {
  c.fillStyle = "#1d3044";
  c.fillRect(0, 0, w, h);
  c.fillStyle = "#c8d0d4";
  c.beginPath();
  c.arc(w / 2, 82, 50, 0, 7);
  c.fill();
  // The City seal is only suggested by its rings.
  c.strokeStyle = "#1d3044";
  c.lineWidth = 5;
  for (const r of [41, 25]) {
    c.beginPath();
    c.arc(w / 2, 82, r, 0, 7);
    c.stroke();
  }
  c.fillStyle = "#f0f0ea";
  c.font = "600 62px Georgia,serif";
  ["Francis T.", "Downey", "MD", "Square"].forEach((q, i) => c.fillText(q, 34, 208 + i * 66, w - 60));
  c.fillRect(34, 432, w - 68, 3);
  c.font = "italic 34px Georgia,serif";
  c.fillText("Family Physician", 34, 476, w - 60);
}

function bush(b, [x, y, z], r, h, tones, seed) {
  for (let i = 0; i < 60; i++) {
    const t = i * 2.4 + seed,
      q = r * Math.sqrt((i + 0.5) / 60),
      e = [x + q * Math.cos(t), y + q * Math.sin(t)],
      s = h * (0.55 + (((i * 7 + seed * 5) % 9) / 9) * 0.45);
    b.tube([e[0], e[1], z], [e[0] + Math.cos(t) * 0.7, e[1] + Math.sin(t) * 0.7, z + s * 0.85], r * 0.17, tones[i % tones.length], r * 0.05, 5);
  }
}
// Bare winter stems that keep their russet leaves.
function shrub(b, [x, y, z], h, seed) {
  for (let i = 0; i < 26; i++) {
    const t = i * 2.4 + seed,
      o = 0.25 + ((i * 13) % 10) / 9;
    const tip = [x + Math.cos(t) * o * 1.25, y + Math.sin(t) * o * 1.25, z + h * (0.65 + ((i * 5) % 7) / 20)];
    b.tube([x + Math.cos(t) * 0.25, y + Math.sin(t) * 0.25, z], tip, 0.05, 0x6d4b3c, 0.03, 4);
    for (const k of [0.45, 0.58, 0.7, 0.82, 0.96]) {
      const q = [x + (tip[0] - x) * k, y + (tip[1] - y) * k, z + (tip[2] - z) * k];
      b.tube(q, [q[0] + Math.cos(t + k * 9) * 0.3, q[1] + Math.sin(t + k * 9) * 0.3, q[2] + 0.2], 0.13, [0xa0604c, 0x8d5040, 0xb0745c][(i + seed) % 3], 0.03, 4);
    }
  }
}

function bench(b, a, c, z, back) {
  const l = Math.hypot(c[0] - a[0], c[1] - a[1]),
    d = [(c[0] - a[0]) / l, (c[1] - a[1]) / l],
    n = [-d[1] * back, d[0] * back],
    m = [(a[0] + c[0]) / 2, (a[1] + c[1]) / 2];
  for (let i = 0; i < 4; i++) b.block([m[0] + n[0] * (i * 0.38 - 0.35), m[1] + n[1] * (i * 0.38 - 0.35), z + 0.12], d, l, 0.3, 0.13, teak);
  for (let i = 0; i < 4; i++) b.block([m[0] + n[0] * (1.12 + i * 0.07), m[1] + n[1] * (1.12 + i * 0.07), z + 0.35 + i * 0.36], d, l, 0.12, 0.28, teak);
  for (let k = 0; k <= 3; k++) {
    const q = [a[0] + d[0] * (0.4 + ((l - 0.8) * k) / 3) + n[0] * 1.3, a[1] + d[1] * (0.4 + ((l - 0.8) * k) / 3) + n[1] * 1.3];
    b.block([...q, z], d, 0.14, 0.14, 1.75, 0x6f7275);
  }
}

function dock(b, ground) {
  const [a, c] = [place(268, 536), place(640, 712)],
    l = Math.hypot(c[0] - a[0], c[1] - a[1]),
    d = [(c[0] - a[0]) / l, (c[1] - a[1]) / l],
    n = [-d[1], d[0]],
    blue = 0x2674a8,
    at = (u, o, h) => {
      const [x, y] = [a[0] + d[0] * u + n[0] * o, a[1] + d[1] * u + n[1] * o];
      return [x, y, ground(x, y) + 0.55 + h];
    };
  b.block(at(l / 2, 1.2, 0), d, l, 1.6, 0.12, 0x777b7d);
  const count = 19;
  for (let i = 0; i < count; i++) {
    const u = ((i + 0.5) * (l - 4)) / count;
    b.block(at(u, 1.2, 0.1), d, 0.55, 0.75, 2.4, 0x4c5358, 0x9da3a5);
    // Some docks are empty.
    if ([3, 8, 9, 14].includes(i)) continue;
    for (const o of [2.2, 5.6]) {
      const r = 1.05,
        p = (k) => at(u, o + r * Math.cos((k * Math.PI) / 6), 1.1 + r * Math.sin((k * Math.PI) / 6));
      for (let k = 0; k < 12; k++) b.tube(p(k), p(k + 1), 0.07, 0x25282a, 0.07, 4);
    }
    b.tube(at(u, 2.2, 1.1), at(u, 2.5, 2.9), 0.1, 0x3b4042, 0.1, 5);
    b.tube(at(u, 2.5, 2.3), at(u, 4.2, 1.2), 0.2, blue, 0.17, 6);
    b.tube(at(u, 4.2, 1.2), at(u, 4.6, 3.0), 0.09, blue, 0.07, 5);
    b.tube(at(u, 4.2, 1.2), at(u, 5.6, 1.1), 0.1, blue, 0.08, 5);
    b.tube(at(u, 4.9, 2.3), at(u, 6.6, 1.9), 0.3, blue, 0.16, 5);
    b.block(at(u, 4.65, 3), n, 0.85, 0.45, 0.2, 0x202325);
    b.tube(at(u - 0.85, 2.7, 3.3), at(u + 0.85, 2.7, 3.3), 0.06, 0x202325, 0.06, 5);
  }
  b.block(at(l - 1.2, 1.2, 0), d, 2.1, 1.1, 6.6, 0x2b6f9a, 0x2f3437);
  b.block(at(l - 1.2, 0.62, 3.2), d, 1.6, 0.1, 2.6, 0xd9dfdf);
}

export function downeySquare(group, x, y, terrain) {
  if (Math.hypot(x + 6024, y - 1312) > 900) return;
  const ground = (a, b) => terrain.elevationAt(a, b),
    b = batch(),
    at = (px, py, h = 0) => {
      const q = place(px, py);
      return [...q, ground(...q) + 0.55 + h];
    };
  // Planting bed, mounded behind a granite curb.
  const middle = at(430, 672, 1.55);
  const rim = bed.map((q) => at(...q, 0.5));
  rim.forEach((p, i) => b.quad([p, rim[(i + 1) % rim.length], middle], mulch));
  bed.forEach((q, i) => b.tube(at(...q, 0.2), at(...bed[(i + 1) % bed.length], 0.2), 0.36, top, 0.36, 4));
  const run = (from, to, w, d, h, color, cap) => {
    const [p, q] = [at(...from), at(...to)],
      l = Math.hypot(q[0] - p[0], q[1] - p[1]),
      dir = [(q[0] - p[0]) / l, (q[1] - p[1]) / l],
      n = Math.max(1, Math.round(l / w));
    for (let k = 0; k < n; k++) {
      const u = (k + 0.5) / n;
      b.block([p[0] + (q[0] - p[0]) * u, p[1] + (q[1] - p[1]) * u, Math.min(p[2], q[2]) - 0.6], dir, l / n - 0.05, d, h + 0.6, color, cap);
    }
  };
  // Seat walls on Huron Avenue, with slatted benches along their backs.
  for (const [a, c] of [[286, 386], [512, 604]]) {
    run([a, 754], [c, 755], 4.6, 1.9, 1.75, granite, top);
    bench(b, place(a + 8, 750).map((q) => q), place(c - 8, 751), at(a, 754)[2] + 1.75, 1);
  }
  // Broad steps between them, and narrower ones on the west side.
  for (let i = 0; i < 5; i++) {
    run([390, 751 - i * 11], [508, 752 - i * 11], 5, 1.5, 0.45 + i * 0.42, i % 2 ? 0xa7a9a6 : granite, top);
    run([214 + i * 10, 596 - i * 2], [240 + i * 10, 692 - i * 2], 5, 1.35, 0.4 + i * 0.38, i % 2 ? 0xa7a9a6 : granite, top);
  }
  [[318, 718], [362, 722], [340, 700], [540, 726], [588, 732], [562, 712]].forEach(([p, q], i) => bush(b, at(p, q, 0.9), 2.1, 2.4, [0x3e5a34, 0x4b683c, 0x344d2e], i));
  [[300, 610], [330, 640], [292, 662], [372, 640], [402, 668], [352, 610], [455, 672], [500, 690]].forEach(([p, q], i) => shrub(b, at(p, q, 0.9), 4.6, i));
  dock(b, ground);
  // Twin compactor bins.
  for (const p of [664, 684]) {
    const q = at(p, 772);
    b.block(q, [1, 0], 2.2, 2.2, 4.1, 0x24282b, 0x33383b);
    b.block([q[0], q[1] - 1.14, q[2] + 2.9], [1, 0], 1.5, 0.06, 0.55, 0x3f474b);
  }
  const s = at(...sign),
    facing = [-1, -0.12].map((q) => q / Math.hypot(1, 0.12));
  b.tube([s[0], s[1], s[2] - 0.6], [s[0], s[1], s[2] + 10.8], 0.13, 0x1c2023, 0.13, 8);
  b.tube([s[0], s[1], s[2] + 10.8], [s[0], s[1], s[2] + 11.15], 0.2, 0x1c2023, 0.06, 8);
  const boards = [1, -1].map((k) => {
    const out = facing.map((q) => q * k),
      mid = [s[0] + facing[1] * -1.15, s[1] + facing[0] * 1.15];
    return panel("Francis T. Downey MD Square sign", [mid[0] + out[0] * 0.05, mid[1] + out[1] * 0.05, s[2] + 9], out, 1.95, 3.1, [320, 510], name);
  });
  for (const h of [7.45, 10.55]) b.tube([s[0], s[1], s[2] + h], [s[0] - facing[1] * 2.2, s[1] + facing[0] * 2.2, s[2] + h], 0.05, 0x1c2023, 0.05, 5);
  group.add(b.mesh("Downey Square"), ...boards);
}
