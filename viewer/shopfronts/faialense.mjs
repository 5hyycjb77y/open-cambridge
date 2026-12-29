// Faialense Club. The two levels share a straight frontage and a line of
// inset panels. The panels below the roof step span both City faces.
import { ground } from "../neighborhood-east-joinery.mjs";
import { arcade } from "./arcade.mjs";
import { band, clapboards, facing, letters, light } from "./joinery.mjs";
import { surface } from "./shed-parts.mjs";

const stone = 0xb9b9b8,
  cream = 0xeee1c9,
  wood = 0x97574b,
  reveal = 0x75493e,
  black = 0x272929,
  pewter = 0x87867f;
export const faialense = {
  7290: {
    bearing: 189.81,
    frontWidth: 22.09,
    kind: "stucco",
    tone: stone,
    floors: 2,
    paint: exterior,
    exteriorNote:
      "The September 2024 photograph shows two entrances, one high display, two sash windows and a band of outlined panels continuing across the step in the roof. The 2021 laser survey places the parapet above the lower roof. The door depths, colors and panel divisions behind the parked truck and tree are estimates.",
  },
};

function entrance(f, p, x, w, d) {
  const y = ground(f, x),
    lintel = 8.196;
  f.recess = arcade(f, lintel, [
    [-Infinity, x - w / 2, 0],
    [x - w / 2, x + w / 2, d],
    [x + w / 2, Infinity, 0],
  ]);
  p.box(x, -0.082, 0.141 - d / 2, w, y + 0.203, d + 0.493, stone);
  p.box(x, lintel - 0.087, 0.058 - d / 2, w, 0.209, d + 0.305, cream);
  p.box(x, lintel + 0.08, 0.182, w + 0.683, 0.133, 0.551, cream);
  p.box(x, y + 0.11, 0.107 - d, w, lintel - y - 0.178, 0.159, black);
  for (const k of [-1, 1]) {
    const a = x + (k * w) / 2;
    p.box(a, -0.117, 0.048 - d / 2, 0.153, lintel + 0.141, d + 0.173, cream);
    p.box(a + k * 0.126, -0.111, 0.136, 0.241, lintel + 0.12, 0.319, cream);
  }
  const z = 0.252 - d;
  // A dark lower panel, narrow mail slot and two upper lights instead
  // of full-height storefront glass.
  light(f, p, x, 4.884, w - 0.74, 2.726, { frame: black, kind: 4, cols: 2, z });
  if (f.fine) {
    p.box(x, y + 0.338, z - 0.031, w - 0.525, 3.106 - y, 0.108, 0x343431);
    p.box(x, y + 0.596, z + 0.038, w - 0.933, 2.651 - y, 0.066, black);
    p.box(x, 4.29, z + 0.039, 1.38, 0.128, 0.091, pewter);
    p.box(x + w * 0.293, 2.74, z + 0.145, 0.081, 1.064, 0.105, pewter);
  }
}

function panel(f, p, l, r, b, t) {
  const x = (l + r) / 2,
    w = r - l;
  if (f.fine) p.box(x, b, 0.079, w, t - b, 0.132, reveal);
  const a = l === 0 ? l : l + 0.082,
    c = r === f.w ? r : r - 0.082;
  p.box((a + c) / 2, b + 0.085, 0.151, c - a, t - b - 0.17, 0.1, stone);
}

function lamp(f, p, x, y) {
  p.box(x, y, 0.31, 0.167, 0.12, 0.559, black);
  if (!f.fine) return;
  p.column(x, y - 0.235, 0.596, 0.361, 0.375, black);
  p.column(x, y - 0.25, 0.603, 0.327, 0.06, cream);
}

function higher(f, p) {
  clapboards(f, p, 12.28, wood, cream);
  band(f, p, 12.011, 0.262, 0.476, black);
  band(f, p, f.h - 0.883, 0.718, 0.507, cream);
  band(f, p, f.h - 1.022, 0.145, 0.773, black);
  band(f, p, f.h - 0.203, 0.244, 0.847, cream);
  for (const x of [5.91, 16.64]) {
    light(f, p, x, 16.46, 2.521, 4.628, { kind: 0, frame: black, z: 0.248 });
    for (const k of [-1, 1]) {
      p.box(x + k * 1.517, 16.124, 0.185, 0.287, 5.327, 0.361, cream);
      p.box(x, k < 0 ? 16.124 : 21.198, 0.174, 3.322, 0.267, 0.441, cream);
    }
  }
  entrance(f, p, 6.614, 3.836, 1.171);
  light(f, p, 16.906, 4.992, 4.646, 3.748, { kind: 4, frame: black, z: 0.217 });
  p.box(16.9, 4.497, 0.127, 5.569, 0.381, 0.338, cream);
  for (const a of [14.367, 19.45]) p.box(a, 4.698, 0.126, 0.352, 4.347, 0.346, cream);
  p.box(16.903, 8.845, 0.173, 5.644, 0.245, 0.479, cream);
  for (const [a, b] of [
    [0.093, 1.304],
    [2.011, 4.354],
    [9.032, 12.581],
    [13.053, 16.587],
    [17.027, 20.51],
    [21.165, f.w],
  ])
    panel(f, p, a, b, 1.092, 4.027);
  panel(f, p, 1.972, 4.336, 4.62, 8.093);
  panel(f, p, 2.014, 4.376, 8.519, 11.899);
  for (const [b, t] of [
    [4.596, 8.094],
    [8.511, 11.91],
  ]) {
    panel(f, p, 0.092, 1.298, b, t);
    panel(f, p, 21.171, f.w, b, t);
  }
  for (const x of [0.199, 5.928, 8.213, 10.624, 12.948, 15.226, 17.491]) lamp(f, p, x, 12.091);
  letters(f, p, 11.803, 10.151, 0.278, 12.801, 1.057, "CLUBE DESPORTIVO", black);
  letters(f, p, 12.711, 9.208, 0.281, 6.807, 0.962, "FAIALENSE", black);
  letters(f, p, 6.593, 8.442, 0.242, 1.656, 0.398, "1123", black);
}

function lower(f, p) {
  // Only the street edge rises above the lower City surface.
  const top = 17.185;
  p.box(f.w / 2, f.h - 0.161, -0.404, f.w, top - f.h + 0.16, 0.783, wood);
  clapboards({ ...f, h: top }, p, 12.28, wood, cream);
  band(f, p, 12.011, 0.262, 0.476, black);
  p.box(f.w / 2, top - 0.118, -0.353, f.w, 0.218, 1.041, cream);
  entrance(f, p, 11.976, 4.514, 1.149);
  for (const [b, t] of [
    [1.092, 4.027],
    [4.596, 8.094],
    [8.511, 11.91],
  ])
    panel(f, p, 0, 1.479, b, t);
  for (const [a, b] of [
    [2.034, 4.185],
    [4.594, 6.958],
    [7.432, 9.237],
    [14.842, 17.161],
    [17.62, 20.017],
    [20.503, 22.789],
    [23.231, 25.27],
  ])
    panel(f, p, a, b, 1.092, 4.027);
  for (const x of [9.042, 13.773, 17.966]) lamp(f, p, x, 12.014);
  letters(f, p, 11.787, 10.207, 0.265, 6.981, 0.996, "FAIALENSE", black);
}

function exterior(f, p) {
  if (!f.base && facing(f, 190, 1)) {
    const a = f.front ? 1.19 : 1.121,
      b = f.front ? 1.121 : 1.048;
    surface(
      f,
      p,
      [
        [0, 0],
        [f.w, 0],
        [f.w, b],
        [0, a],
      ],
      0xb9ad9e,
    );
  }
  if (f.front) higher(f, p);
  else if (facing(f, 190, 1) && !f.base) lower(f, p);
  else if (f.base > 15 && f.h < 9.1) {
    clapboards(f, p, 0.158, wood, cream);
    if (facing(f, 100, 1) && f.w < 8)
      light(f, p, f.w / 2, 1.201, 2.68, 4.64, { kind: 0, frame: cream, rows: 2, sill: pewter });
  }
  return true;
}
