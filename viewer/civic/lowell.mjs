// Lowell School, 25 Lowell Street. The street and garden gables are
// separate porches. Use the paired schoolroom sashes on Mount Auburn.
import { sectionShell } from "./survey-section.mjs";
import roof from "./lowell-roof.json" with { type: "json" };
import { glazing } from "./glazing.mjs";
import { shingles } from "./shady/shallow-roofs.mjs";
import { lowellEntries } from "./lowell-entries.mjs";
import { rail } from "../district-stonework.mjs";
import { pivot } from "../neighborhood-joinery.mjs";

const light = 0xf4ead5,
  trim = 0xe4d6bc,
  dark = 0x302f2e,
  stone = 0x968574,
  brick = 0x914f3e;
export const lowell = {
  name: "Lowell School · New School of Music",
  kind: "wood",
  tone: 0xe9c270,
  roof: 0x615e59,
  floors: 2,
  bearing: 78.5629,
  frontWidth: 44.109,
  groundSection: true,
  surveyBase: 21.5738,
  minW: 8,
  minH: 14,
  peak: 51.04,
  seams: true,
  terrace: true,
  brickAxis: [0.9801, 0.1983],
  displayShape: (model, size) =>
    sectionShell(
      model,
      size,
      roof,
      [18, 26],
      [
        [0, 24.139, -45.92, 45.095],
        [1, 48.301, -70.284, 31.145],
        [5, 0, 0, 31.145],
        [10, 17.67, -36.23, 41.357],
        [14, 14.723, -34.5, 39.653],
      ],
    ),
  draw,
};

function cornice(f, p, reach, stops) {
  const x = f.w / 2;
  p.box(x, 30.03, 0.072, f.w, 1.24, 0.205, trim);
  p.box(x, 31.16, reach / 2, f.w, 0.376, reach, 0xcbb89a);
  p.box(x, 31.32, reach - 0.094, f.w, 0.44, 0.183, light);
  p.box(x, 31.73, reach - 0.061, f.w, 0.103, 0.144, 0x4b4742);
  for (const a of [0.248, f.w - 0.248]) p.box(a, 4.94, 0.088, 0.509, 26.148, 0.214, light);
  if (f.dist > (f.mobile ? 150 : 270)) return;
  p.box(x, 29.928, 0.147, f.w, 0.145, 0.205, light);
  p.box(x, 30.149, 0.161, f.w, 0.195, 0.247, light);
  p.box(x, 31.041, reach - 0.23, f.w, 0.151, 0.173, trim);
  // Paired corbels. The outer ends carry the narrow barge below the gutter.
  for (const a of stops)
    for (const shift of [-0.398, 0.398]) {
      const q = pivot(p, a + shift, 0, -Math.PI / 2);
      q.box(0.225, 29.75, 0, 0.373, 1.43, 0.288, light);
      q.box(reach * 0.446, 30.922, 0, reach * 0.893, 0.271, 0.274, light);
      rail(q, 0.324, 29.967, reach * 0.794, 30.964, 0, 0.223, 0.234, light);
      if (f.fine) {
        q.box(0.27, 29.64, 0, 0.508, 0.152, 0.406, trim);
        q.box(reach * 0.78, 30.793, 0, 0.351, 0.307, 0.366, trim);
      }
    }
}

function sash(f, p, x, y, twin, unit = false) {
  const w = twin ? 6.17 : 3.333,
    h = 7.01;
  p.box(x, y - 0.153, 0.083, w + 0.46, h + 0.361, 0.163, light);
  p.box(x, y - 0.278, 0.207, w + 0.69, 0.259, 0.469, trim);
  if (f.fine) p.box(x, y + h + 0.113, 0.195, w + 0.596, 0.156, 0.38, light);
  for (const d of twin ? [-1.58, 1.58] : [0]) {
    const a = x + d,
      width = twin ? 2.662 : 3.034;
    glazing(f, p, a, y, width, h, { z: 0.274, cols: 2, rows: 4, bar: 0.098, tint: dark });
    if (f.dist < (f.mobile ? 120 : 217)) p.box(a, y + 3.41, 0.361, width + 0.18, 0.17, 0.133, dark);
  }
  if (twin) p.box(x, y - 0.053, 0.235, 0.218, h + 0.133, 0.172, trim);
  if (unit && f.dist < 170) {
    const a = x + (twin ? 1.58 : 0);
    p.box(a, y - 0.062, 0.776, 2.342, 1.22, 1.174, 0xd4cdbb);
    p.box(a, y + 0.129, 1.389, 1.986, 0.763, 0.081, 0x696761);
    if (f.fine) for (let j = 0; j < 5; j++) p.box(a, y + 0.16 + j * 0.148, 1.444, 2.032, 0.041, 0.049, trim);
  }
}

function foundation(f, p, cells) {
  const x = f.w / 2;
  p.box(x, -0.68, 0.047, f.w, 5.534, 0.134, brick);
  p.box(x, 4.597, 0.088, f.w, 0.591, 0.381, 0xb9a991);
  if (f.dist < 210) {
    for (let y = 1.45; y < 4.57; y += 0.266) p.box(x, y, 0.117, f.w, 0.022, 0.009, 0xb98565);
    p.box(x, 4.487, 0.151, f.w, 0.11, 0.219, stone);
    for (const a of cells) glazing(f, p, a, 2.454, 3.47, 1.832, { z: 0.214, tint: 0x634e44, kind: 4, cols: 3 });
  }
}

function highWork(f, p) {
  shingles(f, p);
  // The City mesh has the rectangular chimney, but omits the two
  // capped vents astride the ridge. All three show in the 2026 aerial.
  const flue = pivot(p, 14.41, -34.29, 0);
  flue.box(0, 39.16, 0, 3.102, 10.72, 1.864, brick);
  flue.box(0, 49.436, 0, 3.408, 0.456, 2.125, 0x7f4938);
  flue.box(0, 49.865, 0, 3.535, 0.215, 2.238, stone);
  for (const x of [-0.767, 0.767]) flue.box(x, 50.075, 0, 1.113, 0.051, 1.239, dark);
  if (f.dist < 228) for (let j = 0; j < 30; j++) flue.box(0, 41.392 + j * 0.26, 0, 3.124, 0.028, 1.88, 0xc68b69);
  for (const z of [-27.06, -38.912]) {
    const q = pivot(p, 22.049, z, 0);
    q.box(0, 43.391, 0, 3.216, 1.925, 3.123, 0x53504b);
    q.box(0, 45.092, 0, 2.784, 4.681, 2.727, trim);
    q.box(0, 45.414, 0, 3.094, 0.237, 3.057, light);
    q.box(0, 49.55, 0, 3.284, 0.287, 3.284, light);
    for (let j = 0; j < 4; j++) {
      const side = pivot(q, 0, 0, (j * Math.PI) / 2);
      side.box(0, 46.041, 1.353, 2.178, 3.034, 0.143, dark);
      if (f.dist < 204)
        for (let i = 0; i < 9; i++) side.box(0, 46.13 + i * 0.321, 1.424, 2.206, 0.133, 0.187, 0x665d4f);
      side.form(
        [
          [-1.825, 49.79, 1.825],
          [1.825, 49.79, 1.825],
          [0, 50.961, 0],
        ],
        0,
        0x514c45,
        "plan",
      );
    }
  }
}

function draw(f, p) {
  if (f.h < 27) return;
  const long = f.w > 55,
    south = long && f.bearing < 218;
  const bays = long
    ? [8.361, 24.927, 41.247, 57.865]
    : f.front
      ? [6.263, 18.521, 28.377, 38.643]
      : [6.314, 13.945, 23.589, 36.877];
  foundation(f, p, south ? [9.25, 26.15, 57.42] : f.front ? [5.84, 18.43] : []);
  cornice(
    f,
    p,
    f.front ? 1.072 : south ? 1.787 : long ? 2.405 : 3.052,
    long ? [0.882, 8.36, 16.62, 24.93, 33.07, 41.25, 49.58, 57.86, 65.267] : [0.891, ...bays, 43.212],
  );
  for (const [i, x] of bays.entries()) {
    if (long || i !== (f.front ? 3 : 0)) sash(f, p, x, 7.697, long, !long && !f.front && i === 2);
    sash(f, p, x, 22.421, long, south && (i === 0 || i === 1 || i === 2));
  }
  if (south) {
    // Sloping basement cover cuts the brick plinth between the pairs.
    const q = pivot(p, 35, 0, -Math.PI / 2);
    const foot = (f.rise?.(35, 5.48) ?? 0) + 0.46;
    const toe = Math.max(2.043, foot + 0.51);
    q.box(5.386, -0.472, 0, 0.191, toe + 0.457, 4.151, 0x5d584e);
    for (const z of [-2.063, 2.063])
      q.form(
        [
          [0, -0.495],
          [0, 4.398],
          [5.48, toe],
          [5.48, -0.495],
        ],
        z,
        0x5d584e,
      );
    rail(q, 0, 4.396, 5.48, toe, 0, 0.211, 4.235, 0x585650);
    rail(q, 0, 4.509, 5.48, toe + 0.111, 0, 0.115, 0.13, 0x373733);
    p.box(2.023, 10.49, 0.189, 1.463, 1.236, 0.167, 0x343632);
    if (f.fine) for (let i = 0; i < 4; i++) p.box(2.023, 10.801 + i * 0.151, 0.275, 0.93, 0.024, 0.027, 0xc9aa72);
    // Parking polygon 670 runs right to the old eaves. The site
    // pictures and low vegetation returns put a hedge against the wall.
    for (const [l, r] of [
      [0.48, 31.32],
      [38.3, 65.62],
    ]) {
      p.apron(
        [
          [l, 0],
          [r, 0],
          [r, 4.88],
          [l, 4.88],
        ],
        0x74543c,
        false,
        "bed",
      );
    }
  }
  if (f.front) {
    // Fascia returns cross the short gaps at all four corners.
    for (const [a, b] of [
      [-1.787, 0],
      [44.109, 46.514],
    ])
      for (const [c, d] of [
        [-69.213, -66.161],
        [0, 1.072],
      ]) {
        p.box((a + b) / 2, 31.16, (c + d) / 2, b - a, 0.513, d - c, trim);
      }
    p.apron(
      [
        [-0.19, 0.2],
        [33.38, 0.2],
        [33.274, 6.22],
        [-0.19, 6.62],
      ],
      0x65462e,
      false,
      "bed",
    );
    p.apron(
      [
        [-0.5, -66.247],
        [20.55, -66.247],
        [20.55, -68.115],
        [19.85, -71.368],
        [6.55, -71.538],
        [-1.672, -71.622],
      ],
      0x72523d,
      false,
      "bed",
    );
    highWork(f, p);
    lowellEntries(f, p);
  }
}
