// The central window group has two sidelights on each upper floor.
// Only the opening immediately over the porch has a round head.
import { archTrim, arched, arc, disk, rail, stroke } from "../district-stonework.mjs";
import { brick, cream, stone, ledge, red, cornice, courses, stack, sash } from "./macht-sash.mjs";
import { glazing } from "./glazing.mjs";
import { screenedGlass } from "../screened-glass.mjs";

const shadow = 0x443c32,
  lightGlass = 0x435960;
const center = 23.96;

function oculus(f, p, x, y, carved) {
  disk(p, x, y, 0.144, 2.86, stone);
  disk(p, x, y, 0.173, 2.432, cream);
  disk(p, x, y, 0.238, 2.08, lightGlass);
  for (const d of [-1, 1]) {
    const length = Math.sqrt(2.08 ** 2 - 0.698 ** 2);
    p.box(x + d * 0.698, y - length, 0.295, 0.094, length * 2, 0.06, ledge);
  }
  p.box(x, y - 0.05, 0.296, 4.155, 0.111, 0.062, cream);
  if (!carved) return;
  for (const d of [-1, 1]) {
    p.box(x + 3.99 * d, y - 2.97, 0.088, 1.03, 4.46, 0.317, stone);
    for (const y0 of [y - 2.83, y + 1.12]) disk(p, x + 3.99 * d, y0, 0.273, 0.353, ledge, 12);
    const curve = (deep) =>
      Array.from({ length: 12 }, (_, i) => {
        const t = i / 11;
        return [x + d * (2.58 + 1.41 * t), y + 0.128 * t - 1.065 * (1 - t) - Math.sin(Math.PI * t) * deep];
      });
    p.form([...curve(0.91), ...curve(1.83).reverse()], 0.264, stone);
    if (f.dist < 213)
      for (let j = 0; j < 6; j++) {
        const a = (0.381 + 0.049 * j) * Math.PI;
        disk(p, x + d * (3.014 * Math.sin(a)), y + 3.014 * Math.cos(a), 0.22, 0.225, ledge, 9);
      }
  }
  for (const d of [-1, 1]) p.box(x, y - 0.39 + d * 2.948, 0.128, 0.93, 0.776, 0.39, stone);
  p.box(x, y - 3.233, 0.245, 2.78, 0.476, 0.381, ledge);
}

function gable(f, p) {
  // The ridge in the City shell runs a little off the axis of the window.
  const { w, front } = f,
    top = front ? 23.254 : w - 23.254;
  for (const [a, b, c, d] of [
    [-0.83, 55.91, top, 65.258],
    [top, 65.258, w + 0.83, 55.91],
  ]) {
    rail(p, a, b - 0.886, c, d - 0.886, 0.427, 0.42, 1.44, ledge);
    rail(p, a, b - 0.34, c, d - 0.34, 0.427, 0.61, 1.87, cream);
    rail(p, a, b + 0.044, c, d + 0.044, 0.428, 0.232, 2.273, ledge);
    if (f.dist < 217) {
      const n = Math.round((c - a) / 1.05);
      for (let i = 0; i < n; i++) {
        const t = (i + 0.52) / n;
        p.box(a + t * (c - a), b + t * (d - b) - 1.59, 0.484, 0.462, 0.593, 1.36, cream);
      }
    }
  }
  for (const x of [2.47, w - 2.47]) {
    cornice(f, p, x, 5.11);
    p.box(x, 49.67, 0.16, 4.628, 5.58, 0.475, brick);
    p.box(x, 55.17, 0.35, 5.02, 0.455, 1.06, ledge);
    p.box(x, 55.59, 0.48, 5.69, 0.407, 1.54, cream);
  }
  p.box(w / 2, 48.21, 0.094, w - 9.67, 0.367, 0.252, red);
  oculus(f, p, front ? center : w - center, 55.78, front);
}

function triplet(f, p) {
  const x = center;
  for (let i = 1; i < 4; i++) {
    for (const d of [-1, 1]) sash(f, p, x + d * 3.11, i, 0.951, false);
    if (i > 1) sash(f, p, x, i, 2.89);
  }
  glazing(f, p, x, 21.88, 2.92, 5.18, { z: 0.197, tint: cream, kind: screenedGlass });
  arched(p, x, 27, 0.208, 1.455, 1.55, 26.977, lightGlass);
  archTrim(p, x, 27, 0.274, 1.44, 1.53, 0.222, cream);
  archTrim(p, x, 27, 0.111, 1.69, 1.76, 0.872, red);
  archTrim(p, x, 27, 0.16, 2.542, 2.61, 0.567, stone);
  p.box(x, 24.977, 0.317, 2.935, 0.229, 0.131, cream);
  p.box(x, 21.514, 0.225, 3.61, 0.264, 0.541, ledge);
  for (const d of [-1, 1]) {
    p.box(x + d * 3.131, 27.084, 0.126, 1.445, 1.236, 0.244, stone);
    disk(p, x + d * 3.131, 27.686, 0.326, 0.408, ledge, 14);
  }
}

// Dark panel across the ridge in both the 2021 and 2026 orthophotos.
// Use the two measured pitches independently: this is not a level box.
function ridgePanel(f, p) {
  const x = 23.254;
  for (const [u, k] of [
    [19.84, 9.046 / x],
    [27.08, -9.046 / (f.w - x)],
  ]) {
    const level = (t) => 65.249 + k * (t - x);
    const a = Math.min(x, u),
      b = Math.max(x, u),
      tint = 0x8f999b;
    rail(p, a, level(a) + 0.111, b, level(b) + 0.111, -21.21, 0.221, 7.56, tint);
    p.form(
      [
        [a, level(a) + 0.245, -24.76],
        [b, level(b) + 0.245, -24.76],
        [b, level(b) + 0.245, -17.66],
        [a, level(a) + 0.245, -17.66],
      ],
      0,
      0x44555a,
      "plan",
    );
    for (const z of [-24.8, -23.01, -21.21, -19.41, -17.62])
      rail(p, a, level(a) + 0.265, b, level(b) + 0.265, z, 0.113, 0.105, tint);
    for (const t of [u, (a + b) * 0.5]) p.box(t, level(t) + 0.222, -21.21, 0.113, 0.135, 7.21, tint);
  }
  p.box(x, 65.454, -21.21, 0.241, 0.162, 7.52, ledge);
}

export function centralBlock(f, p) {
  courses(f, p);
  gable(f, p);
  if (f.front) {
    for (const x of [8.14, 13.36, 34.58, 39.8]) stack(f, p, x);
    triplet(f, p);
    ridgePanel(f, p);
  } else {
    for (const x of [8.28, 13.47, 21.71, 26.52, 34.76, 39.95]) stack(f, p, x);
  }
}

function door(f, p, x, y) {
  p.box(x, y, 0.11, 7.28, 17.19 - y, 0.307, shadow);
  p.box(x, y, 0.27, 6.77, 16.31 - y, 0.343, cream);
  for (const s of [-1, 1]) {
    glazing(f, p, x + s * 1.413, y + 0.39, 2.58, 15.18 - y, { z: 0.53, tint: ledge, kind: 3, bar: 0.116 });
    p.box(x + s * 1.404, y + 3.33, 0.59, 2.78, 0.27, 0.19, ledge);
    p.box(x + s * 0.398, y + 2.628, 0.657, 0.112, 1.681, 0.161, stone);
  }
  p.box(x, 15.44, 0.48, 6.87, 0.626, 0.483, ledge);
  arched(p, x, 16.01, 0.313, 3.021, 2.55, 15.943, cream);
  arched(p, x, 16.01, 0.365, 2.665, 2.182, 15.982, shadow);
  if (f.fine)
    for (const a of [0.22, 0.38, 0.62, 0.78])
      stroke(
        p,
        x,
        16.06,
        x + 2.59 * Math.cos(a * Math.PI),
        16.06 + 2.18 * Math.sin(a * Math.PI),
        0.423,
        0.072,
        ledge,
      );
}

export function portico(f, p, y) {
  const x = center;
  door(f, p, x, y);
  // Narrow rectangular return and a segmental, projecting bow.
  const outline = (over) => [
    [x - 6.56 - over, 0],
    [x + 6.56 + over, 0],
    ...arc(x, 3.14, 6.56 + over, 4.648 + over, 18, 0, Math.PI),
  ];
  const fascia = (bottom, height, over, color) => {
    const pts = outline(over);
    p.form(
      pts.map(([u, v]) => [u, bottom, v]),
      0,
      color,
      "plan",
    );
    p.form(
      pts.map(([u, v]) => [u, bottom + height, v]),
      0,
      color,
      "plan",
    );
    for (let i = 1; i < pts.length; i++) {
      const [a, b] = pts[i - 1],
        [c, d] = pts[i];
      p.form(
        [
          [a, bottom, b],
          [c, bottom, d],
          [c, bottom + height, d],
          [a, bottom + height, b],
        ],
        0,
        color,
        a === c ? "side" : "wall",
      );
    }
  };
  fascia(18.59, 0.44, 0.03, ledge);
  fascia(19.025, 1.31, 0.009, cream);
  fascia(20.321, 0.383, 0.317, ledge);
  fascia(20.693, 0.224, 0.514, cream);
  if (f.dist < 149)
    for (const [u, v] of arc(x, 3.155, 6.69, 4.776, 37)) p.box(u, 20.13, v, 0.206, 0.232, 0.275, cream);
  for (const s of [-1, 1]) {
    p.box(x + s * 6.02, y, 0.329, 0.897, 18.61 - y, 0.896, cream);
    // Leave the approach from the turned ramp between the rear
    // column and the two supporting the arc of the porch.
    for (const [a, v] of [
      [5.973, 1.52],
      [5.08, 5.94],
      [3.49, 6.58],
    ]) {
      const u = x + s * a;
      p.box(u, y, v, 1.27, 0.264, 1.27, ledge);
      p.column(u, y + 0.19, v, 1.062, 0.49, cream);
      p.column(u, y + 0.538, v, 0.793, 17.997 - y, cream);
      if (f.dist < 200) for (const j of [y + 0.638, 17.764, 18.06]) p.column(u, j, v, 1.066, 0.137, ledge);
      p.box(u, 18.192, v, 1.242, 0.411, 1.221, cream);
    }
  }
}
