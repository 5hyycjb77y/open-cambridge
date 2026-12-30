// Small school building on the bank north of the athletic center. The
// short projecting bay, not the longer brick school, faces this lot.
import { sectionShell } from "./survey-section.mjs";
import { arcade } from "../shopfronts/arcade.mjs";
import { glazing } from "./glazing.mjs";
import { rail } from "../district-stonework.mjs";
import { bank } from "./north-bank.mjs";
import section from "./upper-north.json" with { type: "json" };

const gray = 0xb6b3b1,
  light = 0xcccac6,
  rim = 0xc4c5c3,
  white = 0xf1eee3,
  zinc = 0x777a78,
  edge = 0x585854,
  dark = 0x393c3b;
export const northCampus = {
  name: "North campus building · BB&N",
  kind: "stucco",
  tone: gray,
  roof: 0x454442,
  floors: 3,
  surveyBase: 22.479,
  groundSection: true,
  terrace: true,
  bearing: 118.029,
  frontWidth: 13.1734,
  minH: 6.7,
  peak: 27.751,
  displayShape: (shape, size) =>
    sectionShell(
      shape,
      size,
      section,
      [16, 28],
      [
        [0, 37.715, -6.929, 25.994],
        [5, -15.458, -35.687, 25.994],
        [10, 13.173, -6.93, 16.394],
        [15, 0, 0, 16.394],
      ],
    ),
  shapeNote:
    "The laser sections show a shallow ridge and a separate slope over the entrance. The two roof pitches are illustrated fits. The original City roof remains in Geometry.",
  draw,
};

// Unequal opening lights flanking a fixed picture pane. The second
// group at the garage end finishes with a single opening light.
function unit(f, p, x, y, w, h, ends = 2) {
  const narrow = 1.59;
  p.box(x, y - 0.16, 0.146, w + 0.38, h + 0.27, 0.281, edge);
  const a = x - (ends === 1 ? narrow / 2 : 0);
  glazing(f, p, a, y, w - ends * narrow - 0.166, h, { z: 0.326, kind: 5, tint: rim });
  for (const s of ends === 1 ? [1] : [-1, 1]) {
    const u = x + (s * (w - narrow)) / 2;
    glazing(f, p, u, y, narrow - 0.14, h, { z: 0.337, kind: 4, tint: dark, bar: 0.092 });
    p.box(u - (s * narrow) / 2, y, 0.491, 0.188, h, 0.14, white);
  }
  p.box(x, y - 0.229, 0.273, w + 0.46, 0.211, 0.74, rim);
}
function service(f, p) {
  const y = (f.rise?.(18, 1.2) ?? 0) + 0.36;
  const x = 18.68;
  p.box(x, y, 0.11, 9.01, 7.45 - y, 0.28, zinc);
  p.box(x, y, 0.284, 8.54, 7.17 - y, 0.149, 0xa9a9a4);
  p.box(x, 7.28, 0.431, 8.91, 0.41, 0.78, edge);
  for (let i = 1; i < 6; i++) p.box(x, y + ((7.17 - y) * i) / 6, 0.381, 8.49, 0.047, 0.053, 0x838683);
  p.box(x, 9.06, 0.334, 1.36, 0.87, 0.64, zinc);
  p.box(x, 9.15, 0.662, 1.11, 0.453, 0.11, white);
  glazing(f, p, 4.46, 5.61, 5.79, 1.85, { cols: 2, kind: 4, tint: light });
  p.box(4.46, 5.39, 0.33, 6.2, 0.197, 0.91, white);
  if (!f.fine) return;
  for (const u of [7.64, 11.98]) {
    p.box(u, 0.03, 0.25, 0.096, 5.33, 0.15, zinc);
    p.box(u, 3.11, 0.43, 0.82, 1.04, 0.44, zinc);
    p.box(u, 3.22, 0.743, 0.57, 0.59, 0.21, light);
  }
  for (const t of [
    [6.68, 9.09, 13.36],
    [11.21, 7.61, 3.17],
    [20.8, 9.09, 7.47],
  ]) {
    p.box(t[0], t[1], 0.261, t[2], 0.127, 0.169, rim);
  }
}

function entry(f, p) {
  const { w } = f,
    x = w / 2;
  // The projection is occupied only on the middle storey. Open
  // the return on the garage side, leaving a solid cheek on the bank.
  f.recess = arcade(f, 8.31, [
    [-Infinity, 1.57, 0],
    [1.57, Infinity, 6.59],
  ]);
  const floor = (f.rise?.(6.11, 0) ?? 0) + 0.38;
  p.box(x, 8.18, -3.11, w + 0.08, 0.393, 7.02, rim);
  p.box(1.45, 0, -3.18, 0.318, 8.45, 6.47, gray);
  p.box(4.71, floor, -6.415, 4.46, 8.29 - floor, 0.19, edge);
  glazing(f, p, 4.71, floor, 3.67, 8.08 - floor, { kind: 3, z: -6.22, transom: 1.16, tint: light });
  p.box(5.94, floor + 2.64, -6.05, 0.1, 1.12, 0.27, zinc);
  p.box(9.57, 5.73, -6.271, 2.86, 1.68, 0.377, rim);
  p.box(9.57, 5.94, -6.04, 2.57, 1.27, 0.133, edge);
  p.box(x, 0, -3.21, w, floor, 6.69, 0xada597);
  p.apron(
    [
      [1.56, -6.92],
      [15.18, -6.93],
      [15.21, 1.62],
      [1.56, 1.62],
    ],
    0xc8bfae,
  );
  for (const u of [3.36, 9.73]) glazing(f, p, u, 11.67, 5.95, 4.37, { z: 0.319, tint: rim, kind: 5 });
  p.box(x, 11.42, 0.296, w + 0.06, 0.26, 0.699, white);
  if (f.dist < 152) p.sign(3.14, 11.92, 0.394, 2.85, 0.78, "BB&N", null, white);
  p.box(w - 2, floor, -1.22, 2.38, 2.85, 2.03, rim);
  if (f.fine) {
    for (let i = 0; i < 9; i++) p.box(w - 2, floor + 0.31 + i * 0.251, -0.144, 2.09, 0.11, 0.134, zinc);
    p.box(w - 2, floor + 1.49, -0.044, 0.12, 1.26, 0.113, white);
  }
  bank(f, p);
}
function draw(f, p) {
  const { w, h, bearing: a, left, right } = f;
  if (f.base) {
    unit(f, p, w / 2, 2.22, 10.36, 4.7);
    for (const k of [0.097, w - 0.097]) p.box(k, 0, 0.093, 0.135, h, 0.218, rim);
  } else if (f.front) entry(f, p);
  else if (w < 8) {
    if (a < 90)
      f.recess = arcade(f, 8.31, [
        [-Infinity, 6.59, null],
        [6.59, Infinity, 0],
      ]);
    glazing(f, p, w / 2, 11.75, w - 0.84, 4.13, { cols: 2, tint: rim, kind: 4 });
  } else if (a > 100 && a < 125) {
    if (w > 20) {
      for (const y of [11.51, 19.61]) {
        unit(f, p, 5.44, y, 10.57, 4.82);
        unit(f, p, 17.85, y, 6.67, 4.83, 1);
      }
      service(f, p);
    } else for (const y of [11.52, 19.63]) unit(f, p, 8.37, y, 10.83, 4.76);
  } else {
    const n = w > 50 ? 4 : 2;
    for (let i = 0; i < n; i++) for (const y of [11.52, 19.67]) unit(f, p, (w * (i + 0.5)) / n, y, 9.28, 4.53);
  }
  // Follow both slopes at the gable ends. The ridge runs slightly
  // off centre and ends 0.15 ft closer to the drive at its south end.
  const band = (x, y, u, v) => {
    rail(p, x, y - 0.52, u, v - 0.52, 0.19, 0.81, 1.85, light);
    rail(p, x, y - 0.083, u, v - 0.083, 0.281, 0.211, 1.95, zinc);
  };
  if (Math.abs(w - 28.76) < 0.05) {
    const x = a < 90 ? 12.27 : 16.63,
      y = a < 90 ? 27.723 : 27.751;
    band(-0.95, left - 0.12, x, y);
    band(x, y, w + 0.95, right - 0.12);
  } else band(-0.25, left, w + 0.25, right);
}
