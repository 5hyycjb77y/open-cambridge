// Robert and Janet Moses Youth Center. Two storeys and a sunken band
// of windows face Harvard. The entry is on the other side of the corner.
import { pivot } from "../neighborhood-joinery.mjs";
import { arcade } from "../shopfronts/arcade.mjs";
import { glazing } from "./glazing.mjs";
import { seamedPlane } from "./standing-seams.mjs";
import { mosesCourt, screenWall } from "./moses-court.mjs";
import { redWindow, door, longBay, red, light, stone, ink } from "./moses-entry.mjs";

const terra = 0xaf7656,
  side = 0xad7453,
  frame = 0x6a6d66,
  screen = 0x323937;
export const moses = {
  name: "Robert and Janet Moses Youth Center",
  frontWidth: 23.64,
  bearing: 205.4342,
  kind: "brick",
  tone: terra,
  roof: 0x757774,
  floors: 2,
  seams: true,
  minW: 2.14,
  minH: 4.2,
  groundSection: true,
  terrace: true,
  shapeNote:
    "The colored band marks the scale of the community mosaic. See Cambridge Arts for David Fichter’s work. The entrance is shown before the 2026–27 upgrades.",
  draw,
};
const zinc = { tone: 0x74736c, spacing: 1.837, seam: 0x444442, lip: 0xa4a598 };
function finish({ low, center }) {
  return center > 42 ? { ...zinc, tone: low > 40 ? 0x63736b : 0x7d736d, spacing: 1.271 } : zinc;
}
function roof(f, p) {
  if (f.roof?.length !== 83) return;
  const { X, Y, u, v } = f;
  for (const tri of f.roof) {
    const plate = tri.map(([x, y, h]) => [(x - X) * u + (y - Y) * v, (x - X) * v - (y - Y) * u, h]);
    seamedPlane(f, p, plate, finish);
  }
}
function grille(f, p, x, y, w, h) {
  p.box(x, y, 0.334, w, h, 0.373, screen);
  const n = f.dist < 173 ? Math.ceil(h / 0.231) : 4;
  for (let i = 0; i < n; i++) p.box(x, y + (i * h) / n, 0.571, w - 0.055, 0.081, 0.122, 0x55584e);
  p.box(x, y, 0.567, 0.156, h, 0.198, ink);
}
function surround(f, p, y, h, tint = stone) {
  p.box(f.w / 2, y, 0.301, f.w + 0.171, h, 1.219, tint);
}
function post(p, x, y, h, width = 1.92) {
  p.box(x, y, 0.37, width, h, 1.267, stone);
}
function cap(f, p) {
  const { w, h } = f;
  p.box(w / 2, h - 0.744, 1.268, w + 0.573, 0.69, 3.15, ink);
  p.box(w / 2, h - 0.427, 2.631, w + 0.613, 0.526, 0.486, frame);
  p.box(w / 2, h - 0.099, 2.771, w + 0.779, 0.157, 0.588, light);
  if (f.dist < 290)
    for (let j = 0; j < Math.ceil(w / 4); j++) p.box(1.789 + 4 * j, h - 0.871, 1.354, 0.171, 0.334, 3.11, frame);
}
function endWall(f, p, rear) {
  const { w, h } = f,
    x = w / 2;
  const mid = w > 22;
  const step = mid ? 1.56 : 1.08;
  const width = w - step * 2 - 1;
  const base = rear ? 5.68 : 0.28;
  for (const a of [step * 0.55, w - step * 0.55]) post(p, a, -0.43, h + 0.31, step + 0.458);
  if (!rear) {
    redWindow(f, p, x, 0.287, width, 5.884, 0.421);
    grille(f, p, x, 4.49, width * 0.582, 1.781);
    surround(f, p, 6.457, 1.62);
    grille(f, p, x, 8.1, width * 0.586, 2.84);
    for (const s of [-1, 1]) {
      p.box(x + s * width * 0.4, 8.099, 0.223, width * 0.2, 2.94, 0.641, terra);
      p.box(x + s * width * 0.303, 8.033, 0.49, 0.236, 3.3, 0.274, red);
    }
  } else {
    surround(f, p, base - 0.59, 1.22);
    grille(f, p, x, base + 1.784, width * 0.634, 3.441);
  }
  redWindow(f, p, x, 11.338, width, 8.711, 0.496);
  surround(f, p, 20.337, 1.435);
  // Tall brick spandrel above the windows. A concrete band carries the eave.
  surround(f, p, mid ? 31.03 : 31.22, h - (mid ? 31.21 : 31.39), 0xbcb2a2);
  p.box(x, h - 1.581, 0.828, w, 0.272, 0.419, ink);
  if (f.dist < 262) {
    for (let u = 2.5; u < w - 1; u += 3.286) p.box(u, 31.42, 0.964, 0.064, h - 32.92, 0.149, 0x918675);
  }
  cap(f, p);
}

function sideEnd(f, p) {
  const { w } = f;
  for (const a of [0.799, w - 0.799]) post(p, a, -0.37, 39.05, 1.573);
  redWindow(f, p, w / 2, 11.26, w - 3.27, 8.714);
  surround(f, p, 20.422, 1.386);
  glazing(f, p, w / 2, 31.366, w - 3.27, 6.553, { cols: 6, rows: 2, tint: ink, kind: 5 });
  p.box(w / 2, 31.01, 0.312, w, 0.489, 0.718, light);
  cap(f, p);
}

function west(f, p) {
  const { w, h } = f;
  // The wall above the lower level strides over the old ramp.
  f.recess = arcade(f, 20.53, [[-Infinity, Infinity, 4.171]]);
  p.box(w / 2, 20.14, -1.82, w + 0.347, 1.264, 5.64, stone);
  p.box(w / 2, h - 0.704, 0.52, w + 0.63, 0.611, 1.676, ink);
  for (const a of [0.36, w - 0.47]) p.box(a, -0.24, -1.59, 1.248, 20.63, 4.983, stone);
  for (const a of [8.44, w - 9.09]) redWindow(f, p, a, 7.1, 13.68, 10.272, -3.716);
  // The narrow folded lights jut out of the two ends of the gym.
  for (const s of [-1, 1]) {
    const a = s < 0 ? 1.846 : w - 1.846;
    p.box(a, 24.773, 1.11, 3.663, 0.497, 3.29, light);
    p.box(a, 25.219, 1.119, 3.436, 10.021, 3.371, red);
    glazing(f, p, a, 25.615, 2.942, 9.135, { z: 2.84, rows: 3, tint: red });
    const q = pivot(p, a + s * 1.754, 1.547, (s * Math.PI) / 2);
    glazing(f, q, 0, 25.635, 2.168, 9.119, { z: 0.084, rows: 3, tint: red });
    p.box(a, 35.241, 1.305, 3.776, 0.504, 3.415, light);
  }
  for (let i = 0; i < 5; i++) {
    const x = 4.49 + i * 9.65;
    p.box(x, -0.2, -1.63, 9.649, 5.799, 4.298, 0x806954);
    p.box(x, 5.569, -1.526, 9.635, 0.326, 4.468, 0xbdac93);
  }
}
function tower(f, p) {
  const { w, h } = f;
  f.tone = 0xb6a387;
  f.kind = "stone";
  for (const x of [0.919, w - 0.919]) post(p, x, 0, h - 0.27, 1.738);
  const span = w - 4.02;
  if (span > 2.45) {
    for (const y of [8.53, 20.67, 32.89]) {
      redWindow(f, p, w / 2, y, Math.min(span, 7.931), 7.686);
      surround(f, p, y - 0.992, 0.689);
    }
  }
  cap(f, p);
}

function draw(f, p) {
  const { w, bearing, base, h } = f;
  if (base > 0) {
    if (w > 17 && h > 4.3) {
      f.tone = side;
      cap(f, p);
      if (w > 40) glazing(f, p, w / 2, 0.421, w - 0.88, h - 1.57, { kind: 5, tint: ink, cols: 11 });
    }
    return;
  }
  if (f.front) {
    endWall(f, p, false);
    mosesCourt(f, p);
    screenWall(f, p);
    roof(f, p);
  } else if (bearing > 203 && bearing < 207 && w > 17) endWall(f, p, false);
  else if (bearing > 24 && bearing < 27 && w > 17) endWall(f, p, true);
  else if (bearing > 293 && bearing < 298) {
    if (w > 46) west(f, p);
    else if (w > 22) sideEnd(f, p);
  } else if (bearing > 113 && bearing < 117) {
    if (w > 29 && w < 31) longBay(f, p);
    else if (w > 18 && w < 20) {
      surround(f, p, 15.871, 2.814);
      redWindow(f, p, w / 2, 18.962, w - 3.546, 7.649);
      cap(f, p);
    } else if (w > 4 && h < 32) surround(f, p, 15.87, 1.386);
  } else if (bearing > 163 && bearing < 166 && w > 8 && w < 9) door(f, p);
  else if (h > 40.6 && w > 6) tower(f, p);
  else if (w > 5 && h > 24 && h < 31) {
    f.tone = 0xb69d80;
    p.box(w / 2, h - 0.41, 0.402, w + 0.471, 0.438, 1.118, frame);
    redWindow(f, p, w / 2, 17.72, w - 2.18, 8.311);
  }
}
