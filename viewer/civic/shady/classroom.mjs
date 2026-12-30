// 505 at Shady Hill. The existing plan gives the room number but
// assigns no grade. Three shallow hips above the windows face south.
import { sectionShell } from "../survey-section.mjs";
import fitted from "./classroom-roof.json" with { type: "json" };
import { ramp, level } from "./classroom-ramp.mjs";
import { glazing } from "../glazing.mjs";

export const classroom = {
  name: "Shady Hill School · 505",
  kind: "wood",
  tone: 0xb8b5ad,
  roof: 0x636465,
  floors: 1,
  bearing: 167.6364,
  frontWidth: 32.3877,
  minH: 1.72,
  minW: 3.71,
  groundSection: "piers",
  surveyBase: 9.9081,
  peak: 18.106,
  terrace: true,
  displayShape: (shape, size) =>
    sectionShell(
      shape,
      size,
      fitted,
      [57, 97],
      [
        [0, 10.992, -10.183, 16.455],
        [7, 63.181, -17.547, 16.455],
        [14, 32.388, -10.182, 14],
        [20, 66.646, -13.746, 18.448],
        [24, 51.701, -13.746, 18.448],
        [28, 32.388, -1.567, 10.155],
        [39, 62.78, -38.516, 9.405],
        [49, 32.387, -0.001, 10.605],
        [56, 66.646, -13.746, 15.188],
      ],
    ),
  shapeNote:
    "The illustration fits the linked shoulders, ridge lines and eaves to the 2021 laser survey. Geometry keeps the original 2010 shell.",
  draw,
};

const white = 0xd2cebf,
  trim = 0xbbb5a9,
  zinc = 0x88857f,
  base = 0xa39b8d;
function group(f, p, x, y, n, pitch, h, z = 0.293, kind = 1) {
  for (let i = 0; i < n; i++)
    glazing(f, p, x + (i - (n - 1) / 2) * pitch, y, pitch - 0.291, h, { tint: white, bar: 0.126, z, kind });
  const width = n * pitch;
  p.box(x, y - 0.257, z - 0.061, width + 0.132, 0.174, 0.326, white);
  p.box(x, y + h + 0.151, z - 0.046, width + 0.03, 0.115, 0.196, trim);
}

function lights(f, p) {
  // The center band has a wider unglazed pier separating two
  // groups of three. The lower roof has a different slope here.
  for (const [a, b, sill] of [
    [10.992, 24.34, 14.137],
    [32.388, 55.708, 13.292],
    [63.18, 76.111, 14.137],
  ]) {
    const x = (a + b) / 2,
      w = b - a;
    p.box(x, sill, -10.099, w, 16.105 - sill, 0.191, trim);
    p.box(x, 15.943, -9.852, w + 0.91, 0.202, 0.812, white);
    p.box(x, 16.101, -9.982, w + 1.084, 0.095, 1.318, 0x64625e);
    if (w > 20) {
      for (const u of [38.523, 49.573]) group(f, p, u, 13.762, 3, 3.129, 1.849, -9.882, 4);
      for (const u of [33.081, 43.981, 54.927]) p.box(u, 13.33, -9.849, 0.202, 2.688, 0.137, white);
    } else group(f, p, x, 14.477, 3, 3.553, 1.148, -9.883, 4);
  }
}

function courses(f, p) {
  const { w, h } = f;
  const front = Math.abs(f.bearing - 167.64) < 1;
  const y = front && w < 24 ? 10.278 : h - 0.418;
  const depth = front && w < 24 ? 2.787 : 1.103;
  // Meet the end returns across the outside corners. The short canopy
  // over the inset door laps behind the fascias to either side.
  const lap = front && w < 24 ? 0.331 : 1.211;
  const sill = y - (Math.abs((f.bearing % 180) - 78) < 1 ? 0.014 : 0);
  p.box(w / 2, sill - 0.146, depth / 2, w + 1.81 * lap, 0.258, depth + 0.219, trim);
  p.box(w / 2, sill - 0.185, depth, w + 2 * lap, 0.321, 0.257, white);
  p.box(w / 2, sill + 0.134, depth, w + 2.027 * lap, 0.137, 0.273, zinc);
  for (const x of [0.103, w - 0.103]) p.box(x, -1.288, 0.134, 0.184, y + 1.223, 0.236, trim);
  if (front && w < 24) return;
  p.box(w / 2, -2.026, 0.063, w, 0.963 + 2.03, 0.198, base);
  p.box(w / 2, 0.889, 0.145, w + 0.049, 0.184, 0.261, trim);
}

function entry(f, p) {
  const x = 45.035 - 32.388,
    y = level;
  p.box(x, y - 0.094, 0.167, 7.707, 7.654, 0.283, 0x787973);
  for (const d of [-1, 1]) {
    const u = x + d * 1.752;
    glazing(f, p, u, y + 0.69, 2.827, 6.413, { tint: white, z: 0.421, kind: 3, bar: 0.216 });
    p.box(u, y + 3.032, 0.638, 3.122, 0.168, 0.15, trim);
    p.box(x + d * 0.509, y + 2.41, 0.741, 0.104, 1.58, 0.139, zinc);
  }
  p.box(x, y - 0.133, 0.524, 7.859, 0.218, 0.913, white);
  for (const u of [6.939, 18.327]) group(f, p, u, 3.376, 1, 2.509, 5.834);
  p.box(21.36, 8.611, 0.305, 0.291, 0.666, 0.223, 0x98433a);
  p.box(21.36, 9.112, 0.342, 0.339, 0.198, 0.294, white);
  p.box(x, 9.579, 1.448, 3.847, 0.165, 0.658, 0xe0daca);
}

function south(f, p) {
  if (f.w < 24) return entry(f, p);
  if (f.front) {
    lights(f, p);
    ramp(f, p);
  }
  // In the assessor view a separate, slightly shorter pane interrupts
  // the long bank on the east wing. The west wing faces onto the ramp.
  const shift = f.front ? 0.284 : 0;
  for (const x of [7.124, 24.931]) group(f, p, x + shift, 4.328, 4, 3.023, 5.146);
  group(f, p, 16.101 + shift, 4.641, 1, 2.342, 4.843);
  const x = f.front ? 0.727 : f.w - 0.742;
  p.box(x, -0.359, 0.267, 0.235, 10.331, 0.288, zinc);
  for (const y of [2.837, 7.391]) p.box(x, y, 0.293, 0.361, 0.159, 0.332, trim);
}

function draw(f, p) {
  if (f.base) return;
  const { bearing: a, w } = f;
  courses(f, p);
  if (Math.abs(a - 167.64) < 1) return south(f, p);
  if (a > 340) {
    if (w > 33) {
      // The roof over this projection is unbroken and lower than
      // the main eave. Keep the back openings below the fascia.
      for (const x of [7.343, 20.411, 31.598]) group(f, p, x, 5.464, 2, 3.14, 2.694);
      for (const x of [1.838, 15.587, 27.17, 36.058]) p.box(x, 1.141, 0.122, 0.11, 7.899, 0.123, zinc);
    } else {
      group(f, p, 7.641, 3.559, 3, 2.922, 5.137);
      group(f, p, 18.39, 3.559, 2, 2.93, 5.137);
    }
    return;
  }
  if (w > 24) {
    group(f, p, 13.617, 3.816, 5, 2.759, 5.203);
    if (a > 250) group(f, p, 25.089, 6.345, 1, 2.344, 2.666);
  } else group(f, p, w / 2, 5.517, 2, 2.398, 2.618);
}
