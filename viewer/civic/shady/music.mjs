// Shady Hill School, 516. The Music building at the Arts Court.
import { sectionShell } from "../survey-section.mjs";
import fitted from "./music-roof.json" with { type: "json" };
import { glazing } from "../glazing.mjs";
import { courtHeight } from "./arts-court.mjs";
import { trim, metal, seam, oak, pipe, windowWall, entry, rake, edge } from "./arts-trim.mjs";
import { shingles } from "./shallow-roofs.mjs";
export const music = {
  name: "Shady Hill School · Music",
  kind: "wood",
  tone: 0xb1aeab,
  roof: 0x686563,
  bearing: 256.64,
  frontWidth: 79.1,
  floors: 2,
  groundSection: "piers",
  surveyBase: 6.9226,
  peak: 30.871,
  seams: true,
  displayShape: (model, size) =>
    sectionShell(
      model,
      size,
      fitted,
      [10, 16],
      [
        [0, 79.103, 0.003, -0.17],
        [1, 79.105, -39.708, -0.17],
        [2, 79.104, -19.783, 32.292],
        [3, 79.103, 0.003, 23.742],
        [4, 79.105, -39.708, 23.742],
        [5, 0.002, -39.71, -0.17],
        [6, 0.001, -39.71, 23.742],
        [7, 0.0, 0.0, -0.17],
        [8, 0.001, -19.785, 32.292],
        [9, -0.0, 0.001, 23.742],
      ],
    ),
  shapeNote:
    "The illustration locates the gable from the footprint and the meeting of two slopes measured in 2021. Geometry retains the earlier roof.",
  draw,
};
function instruments(p) {
  // The high square stack and the two smaller flashings on the
  // opposite slope are in quite different parts of the roof.
  p.box(16.757, 27.226, -15.355, 3.604, 6.719, 4.03, 0xaaa9a2);
  p.box(16.757, 33.89, -15.355, 3.815, 0.371, 4.219, trim);
  p.box(16.757, 34.209, -15.355, 3.456, 0.088, 3.878, metal);
  for (const [x, z, y, r] of [
    [51.68, -24.268, 30.42, 0.946],
    [56.42, -21.86, 30.823, 0.294],
  ]) {
    p.column(x, y - 2.45, z, r, 2.482, metal);
    p.column(x, y - 0.24, z, 1.293 * r, 0.291, trim);
  }
}

function screen(p, x, y, w, h) {
  p.box(x, y, 0.106, w, h, 0.193, 0x454743);
  const n = Math.ceil(h / 0.444);
  for (let j = 0; j < n; j++) p.box(x, y + ((j + 0.21) * h) / n, 0.19, w + 0.141, 0.2, 0.338, 0x93928d);
  for (const a of [-1, 1]) p.box(x + (a * w) / 2, y, 0.114, 0.135, h, 0.287, trim);
}

function west(f, p) {
  shingles(f, p);
  instruments(p);
  edge(f, p);
  const { w } = f;
  // The lobby between the two studios is inside a narrow passage.
  // Use the same grade as the planked walk drawn from 514.
  const door = 51.93;
  const y = courtHeight(23.245, 106.32 - door, (f.rise?.(door, 0.024) ?? 0) + 0.689) - 0.689;
  entry(f, p, door, y, 6.946, 1.367, 2);
  const corner = w + 1.354,
    from = corner - 12.77;
  for (const [b, h, widths, under] of [
    [3.943, 8.233, [4.923, 2.378, 4.161, 1.308], 0],
    [12.349, 8.216, [2.544, 2.617, 3.976, 3.633], 2.188],
  ])
    windowWall(f, p, from, b, widths, h, 1.343, { cornerR: true, under });
  p.box(from + 6.371, 12.075, 1.373, 12.974, 0.231, 0.323, oak);
  if (f.fine) {
    for (const a of [62.326, 64.821]) {
      p.box(a, 19.156, 0.443, 0.516, 0.57, 1.057, trim);
      p.box(a, 19.076, 0.833, 0.69, 0.242, 0.757, 0xccc4ac, -0.27);
    }
    p.column(63.536, 18.747, 0.263, 0.276, 1.3, trim);
  }
  // Deep slot behind the louvered stair. A horizontal run of slats
  // stops at the small upper return next to the downspout.
  p.box(29.383, 4.206, 0.134, 19.16, 16.672, 0.206, 0x4c504d);
  screen(p, 28.775, 4.296, 17.821, 16.442);
  for (const a of [19.862, 28.748, 37.564]) p.box(a, 4.218, 0.368, 0.194, 16.6, 0.226, metal);
  p.box(42.766, 14.04, 0.083, 9.554, 6.436, 0.232, 0x50504b);
  for (let j = 0; j < 3; j++) glazing(f, p, 39.61 + 3.134 * j, 14.253, 2.837, 6.015, { z: 0.294, tint: seam });
  p.box(42.683, 13.905, 0.386, 9.774, 0.187, 0.774, metal);
  windowWall(f, p, 3.67, 4.158, [2.744, 2.739, 2.734], 4.424, 0.512);
  windowWall(f, p, 3.67, 15.694, [2.744, 2.739, 2.734], 4.311, 0.517);
  for (const x of [1.378, 17.091, 47.997, 57.141]) pipe(p, x, f.h);
}

function gable(f, p, south) {
  const { w } = f;
  rake(f, p, south ? 19.787 : 19.921, south ? 30.822 : 30.871);
  if (south) {
    // The glass turns the corner. Its lower ribbon returns all
    // the way to the wetland across the end of the building.
    windowWall(f, p, -1.345, 3.943, [5.384, 3.233, 5.28], 8.233, 1.354, { cornerL: true, transom: 2.568 });
    windowWall(f, p, -1.345, 12.349, [5.384, 8.513], 8.216, 1.354, { cornerL: true, under: 2.184 });
    windowWall(f, p, 12.654, 4.029, [3.18, 3.403, 8.19, 3.34, 3.327, 3.328, 3.43], 4.302, 0.825, { cornerR: true });
    windowWall(f, p, 37.414, 15.435, [3.134], 4.512, 0.818, { cornerR: true });
    p.box(6.05, 3.273, 0.383, 11.931, 0.477, 1.517, 0x9a9185);
    return;
  }
  // Narrow north stair light and the separate service door.
  windowWall(f, p, 5.575, 14.892, [3.68, 3.68, 3.68], 5.336, 0.424);
  const y = Math.max(0.282, (f.rise?.(27.946, 0.12) ?? 0) + 0.391);
  entry(f, p, 27.946, y, 3.839, 0.615, 1);
  p.apron(
    [
      [24.61, 0.002],
      [31.235, 0.002],
      [31.235, 6.462],
      [24.61, 6.462],
    ],
    0xd1ccc3,
  );
  screen(p, 12.252, 4.964, 4.028, 2.59);
  pipe(p, 37.876, 22.61);
}

function wetland(f, p) {
  edge(f, p);
  // Four lights on each floor are legible from the bridge.
  for (const [b, h] of [
    [4.029, 4.302],
    [15.435, 4.512],
  ]) {
    windowWall(f, p, -0.816, b, [2.656, 2.664, 2.657, 2.677], h, 0.835, { cornerL: true });
    windowWall(f, p, 25.609, b, [2.741, 2.772, 2.687], h, 0.561);
    windowWall(f, p, 39.733, b, [2.729, 2.747, 2.719, 2.746, 2.724], h, 0.674);
  }
  if (f.fine) {
    for (const y of [4.072, 15.488])
      for (let i = 0; i < 11; i++) p.box(29.702, y + i * 0.388, 0.758, 8.488, 0.193, 0.411, 0x9b9a8f);
  }
  for (const x of [20.152, 61.384, 77.907]) pipe(p, x, f.h, -2.307);
  p.box(f.w / 2, -0.147, 0.068, f.w, 0.227, 0.186, metal);
}
function draw(f, p) {
  if (f.front) return west(f, p);
  if (f.bearing < 90) return wetland(f, p);
  gable(f, p, f.bearing < 190);
}
