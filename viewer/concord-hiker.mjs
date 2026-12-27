// "The Hiker" at Concord Avenue and Garden Street: the bronze soldier on his
// granite pedestal, the paved cross around it and the granite rail fence. The
// City's 2026 aerial and fence lines give the layout. The figure, plaque and
// stonework follow a photograph of December 27, 2026. See walk/concord-avenue.md.
import * as T from "three";
import { batch, panel, postAndRail } from "./place-kit.mjs";

export const hiker = { x: -3295.8, y: 267, out: [-0.69, -0.724] };
export const fences = new Map([
  [9955, [-32781,2753,-32454,2160,-32526,2104,-32711,2236,-33072,2503]],
  [9956, [-33138,2551,-33362,2715,-33396,2747,-33404,2802,-33389,2856,-33263,2973,-33084,3126,-33032,3127,-32981,3105,-32945,3054,-32825,2832]],
]);
// The paved cross, clockwise from the Garden Street entrance.
export const paved = [[-3315.8, 255.2], [-3307, 262.7], [-3308.8, 266.5], [-3294, 279.5], [-3289.5, 276.5], [-3283.3, 283.2], [-3279, 276], [-3284, 270.2], [-3282, 266.5], [-3297, 252.7], [-3300.8, 256], [-3307.8, 249]];

export const lawn = [[-3342.9, 284.6], [-3339.9, 292.3], [-3310.8, 314.6], [-3302, 314], [-3293.8, 302.6], [-3282.9, 283.8], [-3278.6, 276.4], [-3245.5, 212.8], [-3251.3, 207.7], [-3307, 248.7], [-3315.9, 255.1], [-3338.6, 273]];

const granite = 0xb0a99a,
  dressed = 0xb9b2a3,
  bronze = 0x3b3834,
  lit = 0x4a4640,
  dim = 0x2e2c2a;

function cross(c, w) {
  c.clearRect(0, 0, w, w);
  const arm = (x, y, a, b, color) => {
    c.fillStyle = color;
    c.fillRect(x, y, a, b);
  };
  for (const [inset, color] of [[0, "#2f2822"], [10, "#6a5b4a"], [18, "#40372f"]]) {
    arm(w * 0.27 + inset, inset, w * 0.46 - inset * 2, w - inset * 2, color);
    arm(inset, w * 0.27 + inset, w - inset * 2, w * 0.46 - inset * 2, color);
  }
  for (const [r, color] of [[0.35, "#6a5b4a"], [0.33, "#332b25"], [0.25, "#6a5b4a"], [0.235, "#40372f"]]) {
    c.fillStyle = color;
    c.beginPath();
    c.arc(w / 2, w / 2, w * r, 0, 7);
    c.fill();
  }
  // The small raised figures and lettering are only suggested.
  c.fillStyle = "#7d6d58";
  for (const [x, h] of [[0.43, 0.24], [0.5, 0.3], [0.57, 0.24]]) {
    c.fillRect(w * x - 9, w * (0.62 - h * 0.75), 18, w * h * 0.75);
    c.beginPath();
    c.arc(w * x, w * (0.6 - h * 0.75), 11, 0, 7);
    c.fill();
  }
}

// A figure about 8 ft tall, standing square with a rifle held across him.
function soldier(b, at) {
  const t = (a, q, r, R = r, color = bronze, sides = 9) => b.tube(at(...a), at(...q), r, color, R, sides);
  for (const k of [-1, 1]) {
    t([k * 0.62, 0.25, 0], [k * 0.62, 0.05, 0.36], 0.34, 0.27, dim);
    t([k * 0.62, 0.55, 0], [k * 0.62, 0.1, 0.42], 0.24, 0.24, dim);
    t([k * 0.61, 0.02, 0.3], [k * 0.52, 0.06, 2.05], 0.3, 0.36, lit);
    t([k * 0.52, 0.06, 2.0], [k * 0.4, 0, 3.75], 0.41, 0.52);
    // Rolled sleeve, forearm and hand.
    t([k * 0.95, -0.02, 5.95], [k * 1.27, 0.02, 4.75], 0.37, 0.33);
    t([k * 1.27, 0.02, 4.85], [k * 1.24, 0.42, 3.95], 0.24, 0.18, lit);
    t([k * 1.24, 0.36, 4.02], [k * 1.2, 0.62, 3.75], 0.2, 0.17, lit);
  }
  t([0, 0, 3.5], [0, 0, 4.25], 0.82, 0.78, dim, 12);
  t([0, 0, 4.2], [0, 0, 5.4], 0.78, 1.0, lit, 12);
  t([0, 0, 5.4], [0, 0, 6.25], 1.0, 0.62, bronze, 12);
  t([0, 0, 4.12], [0, 0, 4.38], 0.88, 0.88, dim, 12);
  for (let i = 0; i < 9; i++) {
    const a = ((i - 4) * 0.38);
    t([Math.sin(a) * 0.86, Math.cos(a) * 0.86, 4.02], [Math.sin(a) * 0.86, Math.cos(a) * 0.86, 4.46], 0.15, 0.15, lit, 5);
  }
  for (const k of [-1, 1]) t([k * 0.45, 0.8, 5.35], [k * 0.45, 0.86, 5.72], 0.2, 0.2, dim, 5);
  t([0, 0, 6.15], [0, 0.04, 6.55], 0.3, 0.27);
  t([0, 0.05, 6.5], [0, 0.08, 7.0], 0.3, 0.41, lit, 11);
  t([0, 0.08, 7.0], [0, 0.06, 7.3], 0.41, 0.4, lit, 11);
  t([0, 0.42, 6.86], [0, 0.55, 6.82], 0.07, 0.05, lit, 5);
  // Campaign hat with a dented crown.
  t([0, 0.06, 7.24], [0, 0.06, 7.33], 0.95, 0.9, dim, 16);
  t([0, 0.06, 7.33], [0, 0.04, 7.72], 0.47, 0.42, bronze, 12);
  t([0, 0.04, 7.72], [0, 0.02, 8.02], 0.42, 0.18, bronze, 12);
  // The rifle slopes up to his left.
  t([-2.0, 0.62, 3.15], [-0.7, 0.66, 3.62], 0.2, 0.15, dim, 6);
  t([-0.8, 0.66, 3.58], [2.9, 0.7, 4.38], 0.13, 0.07, dim, 6);
  t([-0.9, 0.7, 3.4], [1.3, 0.75, 3.75], 0.035, 0.035, lit, 4);
}

// Drawn, and its City fences hidden, only within this range.
export const nearHiker = (x, y) => Math.hypot(x - hiker.x, y - hiker.y) <= 900;

export function concordHiker(group, x, y, terrain) {
  if (!nearHiker(x, y)) return;
  const ground = (a, b) => terrain.elevationAt(a, b),
    b = batch(),
    out = hiker.out,
    dir = [-out[1], out[0]],
    z = ground(hiker.x, hiker.y) + 0.5,
    at = (a, o, h) => [hiker.x + dir[0] * a + out[0] * o, hiker.y + dir[1] * a + out[1] * o, z + h];
  b.flat(lawn.map(([X, Y]) => [X, Y, ground(X, Y) + 0.44]), 0x4f6339);
  b.flat(paved.map(([X, Y]) => [X, Y, ground(X, Y) + 0.5]), 0x8a8b8a);
  // Small granite setts edge the paving, except at the two open ends.
  paved.forEach((p, i) => {
    if (i === 5 || i === paved.length - 1) return;
    const q = paved[(i + 1) % paved.length],
      l = Math.hypot(q[0] - p[0], q[1] - p[1]),
      n = Math.round(l / 0.85),
      along = [(q[0] - p[0]) / l, (q[1] - p[1]) / l];
    for (let k = 0; k < n; k++) {
      const [X, Y] = [0, 1].map((j) => p[j] + ((q[j] - p[j]) * (k + 0.5)) / n);
      b.block([X, Y, ground(X, Y)], along, 0.74, 0.5, 0.85 + ((k * 7) % 4) * 0.03, k % 3 ? 0xa9a59a : 0x97938a);
    }
  });
  b.block(at(0, 0, -0.9), dir, 9.4, 9.4, 1.75, granite, dressed);
  b.block(at(0, 0, 0.85), dir, 7.1, 7.1, 0.95, 0xaaa394, dressed);
  // Rock-faced sides taper to a smooth collar.
  const half = (h) => 2.62 - (h - 1.8) * 0.085;
  const ring = (h, k = 1) => [[-1, 1], [1, 1], [1, -1], [-1, -1]].map(([a, o]) => at(a * half(h) * k, o * half(h) * k, h));
  b.loft(ring(1.8), ring(8), granite, dressed);
  for (let s = 0; s < 4; s++)
    for (let j = 0; j < 9; j++)
      for (let i = 0; i < 7; i++) {
        const n = ((i * 41 + j * 59 + s * 23) % 29) / 29,
          h = 1.95 + j * 0.64,
          e = half(h + 0.3),
          a = ((i + 0.5) / 7 - 0.5) * 2 * (e - 0.32);
        if (s === 0 && Math.abs(a) < 1.25 && h > 3.1 && h < 6.4) continue;
        const [p, q] = [[a, e], [e, -a], [-a, -e], [-e, a]][s],
          turn = s % 2 ? out : dir;
        b.block(at(p, q, h), turn, (e * 2 - 0.6) / 7, 0.12 + n * 0.3, 0.64, [0xa79f8f, 0xb7af9f, 0x9c9586][Math.floor(n * 3)]);
      }
  b.block(at(0, 0, 8), dir, 3.7, 3.7, 0.38, 0x55504a, 0x5f5a52);
  const lift = (a, o, h) => at(a, o, h + 8.38);
  soldier(b, lift);
  for (const line of fences.values()) postAndRail(b, line, ground, { gap: 8.5, post: 0xb2ada0, rail: 0xc4bfb2, heights: [1.3, 2.4], size: 0.7, tall: 2.9, bar: 0.2 });
  const c = at(0, half(4.8) + 0.26, 4.8);
  group.add(
    b.mesh("The Hiker"),
    panel("Bronze cross on the Hiker's pedestal", c, out, 2.75, 2.75, [384, 384], cross, { transparent: true, alphaTest: 0.5, side: T.DoubleSide }),
  );
}
