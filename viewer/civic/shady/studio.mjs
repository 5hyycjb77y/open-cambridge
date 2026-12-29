// Shady Hill School, 514. The Studio building at the Arts Court.
import { edge, pipe, windowWall, entry, rake, trim, metal, seam, oak } from "./arts-trim.mjs";
import { artsCourt } from "./arts-court.mjs";
import { sectionShell } from "../survey-section.mjs";
import fitted from "./studio-roof.json" with { type: "json" };
import { glazing } from "../glazing.mjs";
import { pivot } from "../../neighborhood-joinery.mjs";
import { rail } from "../../district-stonework.mjs";
import { shingles } from "./shallow-roofs.mjs";
export const studio = {
  name: "Shady Hill School · Studio",
  kind: "wood",
  tone: 0xb1aeab,
  roof: 0x686563,
  bearing: 346.632,
  frontWidth: 101.52,
  floors: 1,
  groundSection: "piers",
  surveyBase: 6.2336,
  peak: 17.796,
  seams: true,
  terrace: true,
  displayShape: (model, size) =>
    sectionShell(
      model,
      size,
      fitted,
      [10, 16],
      [
        [0, 101.525, 0.003, 0.01],
        [1, 101.526, -28.372, 0.01],
        [2, 101.525, -14.258, 19.375],
        [3, 101.525, 0.003, 12.475],
        [4, 101.526, -28.372, 12.475],
        [5, 0.002, -28.375, 0.01],
        [6, 0.002, -28.375, 12.475],
        [7, -0.0, -0.0, 0.01],
        [8, 0.002, -14.261, 19.375],
        [9, 0.001, -0.0, 12.475],
      ],
    ),
  shapeNote:
    "The illustration locates the gable from the footprint and the meeting of two slopes measured in 2021. Geometry retains the earlier roof.",
  draw,
};
// North-facing strip lights over the two end studios. Raise the
// ribs across the slope, leaving glazing visible between them.
function lights(f, p) {
  const sill = (x, z) => 11.877 + 0.00081 * x - 0.409 * z;
  for (const [l, r] of [
    [10.976, 31.448],
    [69.44, 90.433],
  ]) {
    const front = -7.464,
      back = -12.955,
      angle = Math.atan(0.409);
    const loc = pivot(p, 0, 0, Math.PI / 2);
    const surface = (x, z) => sill(x, z) + 0.536;
    for (const z of [front, back]) {
      const x = (l + r) / 2;
      p.box(x, sill(x, z) - 0.136, z, r - l + 0.252, 0.801, 0.193, 0x545755);
      p.box(x, surface(x, z) + 0.036, z, r - l + 0.39, 0.093, 0.24, metal);
    }
    for (let i = 0; i < 4; i++) {
      const x = l + ((r - l) * i) / 3,
        w = (r - l) / 3;
      rail(loc, -front, surface(x, front) - 0.336, -back, surface(x, back) - 0.336, x, 0.771, 0.264, seam);
      if (i === 3) continue;
      const a = x + 0.121,
        b = x + w - 0.112;
      p.form(
        [
          [a, surface(a, front), front],
          [a, surface(a, back), back],
          [b, surface(b, back), back],
          [b, surface(b, front), front],
        ],
        0,
        0x526770,
        "plan",
      );
      for (const [u, d] of [
        [a + 0.44, 0.896],
        [b - 0.163, 0.306],
      ]) {
        const z = (front + back) / 2;
        loc.box(
          -z,
          surface(u, z) + 0.087,
          u,
          Math.hypot(front - back, (front - back) * 0.409),
          0.137,
          d,
          0x414949,
          angle,
        );
        loc.box(
          -z,
          surface(u, z) + 0.218,
          u,
          Math.hypot(front - back, (front - back) * 0.409),
          0.088,
          d + 0.052,
          metal,
          angle,
        );
      }
      if (f.fine) {
        const z = -10.839;
        p.box((a + b) / 2, surface((a + b) / 2, z), z, b - a, 0.117, 0.097, seam);
      }
    }
  }
  for (const [x, z, y] of [
    [39.294, -8.472, 17.042],
    [60.889, -8.745, 16.795],
  ]) {
    p.box(x, y - 2.215, z, 1.357, 2.155, 1.297, metal);
    p.box(x, y - 0.216, z, 1.634, 0.248, 1.57, trim);
    p.box(x, y + 0.011, z, 1.18, 0.065, 1.184, seam);
  }
  p.column(52.408, 16.768, -15.993, 0.294, 1.475, metal);
}

function north(f, p) {
  shingles(f, p);
  lights(f, p);
  edge(f, p);
  artsCourt(f, p);
  // The single-storey studios step out into the boardwalk.
  // The glazed returns close the deep display windows at both ends.
  for (const [a, b] of [
    [8.62, 22.295],
    [71.579, 85.256],
  ]) {
    windowWall(f, p, a, 4.364, [3.877, b - a - 7.758, 3.881], 5.284, 1.624, { shelves: true });
    for (const sign of [-1, 1]) {
      const q = pivot(p, sign < 0 ? a : b, 0.844, (sign * Math.PI) / 2);
      glazing(f, q, 0, 4.399, 1.324, 5.143, { z: 0.211, tint: oak, kind: 8 });
    }
  }
  windowWall(f, p, 2.152, 4.336, [2.846, 3.225], 5.293, 0.377);
  windowWall(f, p, 58.721, 4.387, [3.511, 5.283, 3.587], 5.234, 0.412, { shelves: true });
  // A pair of outdoor panels beneath a shallow metal drip.
  p.box(29.771, 4.209, 0.137, 13.894, 5.713, 0.327, 0x8e806a);
  for (const x of [26.314, 33.24]) {
    p.box(x, 4.444, 0.29, 6.543, 5.203, 0.187, 0xb1a898);
    for (let j = 0; j < 19; j++) p.box(x, 4.561 + j * 0.26, 0.405, 6.544, 0.049, 0.055, 0x928879);
  }
  p.box(29.771, 9.926, 0.237, 14.189, 0.127, 0.951, metal);
  entry(f, p, 50.397, 1.631, 13.621, 1.526, 4);
  for (const x of [1.344, 23.069, 41.264, 68.497, 87.547]) pipe(p, x, f.h);
  for (const x of [2.316, 38.941, 58.474, 78.663]) {
    p.box(x, 8.574, 0.327, 0.74, 0.98, 0.736, seam);
    p.box(x, 8.534, 0.571, 0.786, 0.164, 0.516, 0x494744);
    if (f.fine) p.box(x, 8.487, 0.561, 0.591, 0.062, 0.339, 0xe3d4ba);
  }
}

function west(f, p) {
  // Three panes under one side of the gable. The higher end
  // plinth extends beyond the deck by the road.
  rake(f, p, 14.261, 17.796);
  windowWall(f, p, 0.623, 3.871, [2.204, 2.148, 2.174], 6.135, 0.573);
  p.box(10.288, 8.617, 0.342, 1.035, 1.214, 0.68, metal);
  pipe(p, 26.83, 11.901, -1.691);
  const y = (f.rise?.(9.834, 3.113) ?? 0) + 0.388;
  for (const s of [-1, 1]) {
    p.box(9.834 + s * 2.454, y - 0.38, 3.174, 0.221, 1.794, 1.643, 0xb1a598);
    p.box(9.834 + s * 2.539, y + 0.968, 2.36, 0.201, 1.949, 0.207, 0xb1a598);
  }
  for (let k = 0; k < 6; k++) p.box(9.834, y + 1.27, 2.532 + k * 0.262, 5.519, 0.172, 0.235, 0xaa9886);
  for (let k = -6; k <= 6; k++) p.box(9.834 + k * 0.37, y + 1.375, 2.412, 0.294, 1.273, 0.214, 0xb7aa98);
  p.box(9.834, y + 2.614, 2.427, 5.456, 0.273, 0.273, 0xb7aa98);
}

function draw(f, p) {
  if (f.front) return north(f, p);
  if (f.bearing > 240) return west(f, p);
  if (f.bearing < 100) {
    // The bridge view across the wetland shows a blind gable.
    rake(f, p, 14.116, 17.712);
    pipe(p, 27.439, 11.893, -2.209);
    return;
  }
  edge(f, p);
  windowWall(f, p, 44.642, 4.853, [3.131, 3.107, 3.137, 3.142], 4.587, 0.448, { transom: 1.276 });
  for (const x of [1.767, 33.714, 67.796, 99.774]) pipe(p, x, f.h, -1.805);
  for (const [x, w] of [
    [16.62, 2.464],
    [21.231, 1.339],
  ]) {
    p.box(x, 6.2, 0.111, w, 2.213, 0.215, seam);
    for (let j = 0; j < 7; j++) p.box(x, 6.269 + j * 0.311, 0.191, w + 0.122, 0.161, 0.221, metal);
  }
}
