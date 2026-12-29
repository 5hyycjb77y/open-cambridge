// 62-5, the carriage house in the court behind the inn, is a separate
// City body. The older photograph shows both side lights and the right
// sash. The later property card shows a transomed door in the coach bay.
import { signature } from "../homes/roof-levels.mjs";
import { ground } from "../neighborhood-east-joinery.mjs";
import { pivot } from "../neighborhood-joinery.mjs";
import { archTrim, arched, rail } from "../district-stonework.mjs";
import { facing, light } from "./joinery.mjs";

const boards = 0xdcc27d,
  cream = 0xfff5d7,
  shade = 0xcbbc94,
  stone = 0xafa79a,
  paint = 0x295940,
  green = 0x143e32,
  black = 0x182720,
  oak = 0x966532,
  brass = 0xb69757;

export const carriage = {
  2874: {
    bearing: 50.96,
    minH: 3.15,
    kind: "wood",
    tone: boards,
    roof: 0x56565b,
    floors: 1,
    requiresTerrain: true,
    displayShape: frontDormer,
    paint: court,
    courtView: [-3828, 5550, -3862, 5538],
    exteriorNote:
      "The Commission view shows the arched hayloft, right sash and cupola. The second assessor photograph shows a green door, transom and rail in the court. A curved green canopy and pale paving follow the laser and later aerials. The entrance meets Walk’s lower grade. Trim, furnishings and the hidden faces are estimates. The street house has its own drawing.",
  },
};

// Both views show the face carrying down across the cornice. The City
// tile ends it on the roof, 8 inches inside the wall. Bring the five
// corners of that one gable forward to meet the two pilasters. Keep
// the other dormers, the cupola and both lower footprints independent.
function frontDormer(shape, size) {
  if (signature(shape) !== 606751123) return shape;
  const vertices = shape.vertices.slice();
  for (const axis of [0, 1]) {
    const outward = (vertices[28 * 3 + axis] - vertices[27 * 3 + axis]) / 22.719;
    for (const i of [6, 7, 9, 11, 29]) vertices[3 * i + axis] += 0.961 * outward;
  }
  // Lower the hips to the 2021 returns. The cupola keeps its pitch.
  for (let i = 2; i < vertices.length; i += 3) if (vertices[i] - size.base > 10) vertices[i] -= 0.667;
  for (const i of [7, 11]) vertices[3 * i + 2] = size.base + 11.237;
  vertices[6 * 3 + 2] = vertices[9 * 3 + 2] = size.base + 17.543;
  vertices[29 * 3 + 2] = size.base + 21.404;
  return { ...shape, vertices };
}

function court(f, p) {
  if (f.base) {
    if (facing(f, 51) && f.w > 10.39 && f.w < 10.5 && Math.abs(f.base - 11.237) < 0.04) loft(f, p);
    return true;
  }
  if (f.front) {
    if (Math.abs(f.w - 28.94) > 0.04) return true;
    cornice(f, p, 0, 9.25);
    cornice(f, p, 19.69, f.w);
    for (const x of [5.135, 23.509]) {
      const w = x < 10 ? 2.72 : 2.85,
        sill = x < 10 ? 6.678 : 6.209;
      light(f, p, x, sill, w, 10.348 - sill, {
        kind: 0,
        cols: 1,
        rows: 2,
        frame: cream,
        sill: cream,
        head: cream,
        z: 0.203,
      });
      if (f.fine) {
        for (const side of [-1, 1]) {
          p.box(x + side * (w / 2 + 0.202), sill - 0.08, 0.194, 0.216, 10.427 - sill, 0.273, cream);
          p.box(x + (side * w) / 6, (10.348 + sill) / 2, 0.286, 0.048, (10.348 - sill) / 2, 0.09, shade);
        }
        p.box(x, (31.044 + sill) / 4, 0.283, w, 0.056, 0.077, cream);
      }
    }
    entrance(f, p);
    lantern(f, p);
    entryCourt(f, p);
    if (f.fine) garden(f, p);
  } else cornice(f, p, 0, f.w);
  for (const a of [0.295, f.w - 0.295]) p.box(a, 0.277, 0.09, 0.58, 11.83, 0.195, cream);
  return true;
}

function cornice(f, p, x, end) {
  const center = (x + end) / 2,
    w = end - x;
  for (const [y, h, d, color] of [
    [11.47, 0.2, 0.26, cream],
    [11.67, 0.4, 0.38, shade],
    [12.06, 0.38, 0.55, cream],
    [12.43, 0.28, 0.79, shade],
    [12.692, 0.319, 0.91, cream],
  ]) {
    p.box(center, y, d * 0.45, w, h, d, color);
  }
  if (f.fine) {
    const count = Math.floor(w / 0.322);
    for (let i = 0; i < count; i++) p.box(x + ((i + 0.5) * w) / count, 11.775, 0.399, 0.169, 0.312, 0.141, cream);
  }
}

function entrance(f, p) {
  const x = 13.99,
    sill = ground(f, x, 0.52) + 0.118;
  p.box(x, sill - 0.18, 0.44, 3.9, 0.18, 1.028, stone);
  p.box(x, sill, 0.163, 3.016, 9.083 - sill, 0.284, paint);
  p.box(x, sill + 0.06, 0.311, 2.949, 0.364, 0.073, brass);
  p.box(x, 9.04, 0.176, 3.391, 1.221, 0.205, cream);
  light(f, p, x, 9.275, 2.89, 0.684, { kind: 0, cols: 4, frame: cream, z: 0.355, bar: 0.064 });
  for (const side of [-1, 1]) {
    p.box(x + side * 1.653, sill, 0.241, 0.301, 10.263 - sill, 0.239, cream);
    const col = x + side * 4.441;
    p.box(col, 0.3, 0.251, 0.719, 10.575, 0.516, cream);
    p.box(col, 10.618, 0.317, 0.858, 0.331, 0.711, shade);
    p.box(col, 10.922, 0.321, 0.953, 0.342, 0.816, cream);
  }
  p.box(14.45, 11.064, 0.256, 10.408, 0.215, 0.653, shade);
  p.box(14.45, 11.254, 0.336, 10.459, 0.271, 0.805, cream);
  if (!f.fine) return;
  for (const a of [x - 0.656, x + 0.656])
    for (const [y, h] of [
      [sill + 0.742, 2.688],
      [sill + 3.785, 3.04],
      [sill + 7.239, 0.811],
    ]) {
      p.box(a, y, 0.333, 1.07, h, 0.081, green);
      p.box(a, y + 0.091, 0.38, 0.91, h - 0.171, 0.061, paint);
    }
  p.box(x + 1.227, sill + 3.04, 0.414, 0.212, 0.447, 0.128, brass);
  p.column(x + 1.232, sill + 3.258, 0.561, 0.118, 0.16, brass);
  for (const a of [9.582, 18.407]) {
    p.box(a, 11.511, 0.307, 0.735, 1.546, 0.486, cream);
    p.box(a, 12.152, 0.564, 0.636, 0.302, 0.491, shade);
    p.box(a, 12.412, 0.787, 0.547, 0.614, 0.42, cream);
  }
  p.box(8.52, 6.907, 0.287, 0.13, 1.946, 0.243, black);
  p.box(8.52, 7.41, 0.532, 0.467, 0.838, 0.466, 0xe6c684);
  for (const y of [7.341, 8.211]) p.box(8.52, y, 0.534, 0.588, 0.134, 0.55, green);
  for (const dx of [-0.214, 0.214]) p.box(8.52 + dx, 7.472, 0.763, 0.061, 0.751, 0.054, black);
  p.box(8.52, 8.341, 0.53, 0.338, 0.256, 0.32, green);
}
function loft(f, p) {
  // This frame starts at the bottom of the upper wall. The green
  // shutters are solid panels. Glass sits to either side of them.
  const center = 4.874,
    peak = 4.993,
    r = 1.702;
  for (const [x, w] of [
    [1.722, 1.62],
    [8.056, 1.544],
  ]) {
    light(f, p, x, 2.791, w, 2.837, { kind: 0, frame: cream, sill: cream, cols: 2, z: 0.23, bar: 0.093 });
    p.box(x, 1.171, w * 0.085, w - 0.341, 0.654, 0.103, 0xe5d09b);
    if (f.fine) {
      for (const dx of [-w * 0.5 - 0.142, w * 0.5 + 0.142]) p.box(x + dx, 0.794, 0.183, 0.198, 5.419, 0.256, cream);
      for (let i = 0; i < 6; i++) p.box(x, 2.895 + i * 0.429, 0.276, w, 0.038, 0.066, shade);
      for (const y of [1.046, 1.863]) p.box(x, y, 0.242, w - 0.26, 0.095, 0.107, cream);
    }
  }
  p.box(center, 0.965, 0.111, r * 2, 5.341, 0.269, paint);
  for (const a of [center - r - 0.224, center + r + 0.224]) p.box(a, 0.794, 0.27, 0.389, 5.502, 0.319, cream);
  arched(p, center, 6.212, 0.288, r, 1.652, 6.163, green);
  archTrim(p, center, 6.212, 0.32, r, 1.652, 0.41, cream);
  for (const [a, b] of [
    [0.03, center - r - 0.38],
    [center + r + 0.38, f.w - 0.034],
  ]) {
    p.box((a + b) / 2, 5.924, 0.274, b - a, 0.336, 0.451, cream);
  }
  for (const [s, h, d, c] of [
    [0, 0.172, 0.567, 0x71857e],
    [-0.114, 0.428, 0.49, cream],
    [-0.512, 0.081, 0.37, shade],
  ]) {
    rail(p, -0.016, 6.362 + s, peak, 10.182 + s, 0.164, h, d, c);
    rail(p, peak, 10.182 + s, f.w, 6.328 + s, 0.164, h, d, c);
  }
  if (f.fine) {
    archTrim(p, center, 6.212, 0.407, r + 0.263, 1.915, 0.052, shade);
    p.form(
      [
        [center - 0.135, 8.037],
        [center - 0.208, 8.727],
        [center + 0.208, 8.727],
        [center + 0.135, 8.037],
      ],
      0.486,
      cream,
    );
    for (const side of [-1, 1]) {
      const x = center + side * 0.789;
      for (const [y, h] of [
        [1.573, 2.234],
        [4.139, 1.724],
      ]) {
        p.box(x, y, 0.273, 1.227, h, 0.086, green);
        p.box(x, y + 0.091, 0.337, 1.039, h - 0.18, 0.057, paint);
      }
    }
    for (let i = -2; i <= 2; i++) {
      const foot = center + i * 0.579;
      for (const side of [-1, 1]) {
        const dx = side * 0.312,
          top = 6.212 + 1.556 * Math.sqrt(1 - ((foot + dx - center) / r) ** 2);
        rail(p, foot, 6.235, foot + dx * 0.364, 6.13 + (top - 6.13) * 0.7, 0.353, 0.055, 0.057, black);
        rail(p, foot + dx * 0.364, 6.13 + (top - 6.13) * 0.7, foot + dx, top, 0.353, 0.055, 0.057, black);
      }
    }
  }
  p.box(center, 0.891, 0.517, 4.322, 0.191, 1.041, green);
  p.box(center, 4.168, 0.98, 4.305, 0.149, 0.17, paint);
  for (let i = -5; i <= 5; i++) {
    const x = center + i * 0.384;
    p.column(x, 1.047, 0.964, Math.abs(i) === 5 ? 0.112 : 0.072, 3.158, paint);
    if (f.fine) for (const y of [2.069, 3.13]) p.column(x, y, 0.964, 0.129, 0.154, green);
  }
}

// The louvres sit on the four existing vertical faces under the small
// pyramidal roof. Work in the front frame so no extra dormer is required.
function lantern(f, p) {
  const x = 14.158,
    y = 11.317;
  for (let i = 0; i < 4; i++) {
    const side = pivot(p, x, -y, (i * Math.PI) / 2);
    side.box(0, 21.811, 2.15, 4.296, 2.527, 0.18, cream);
    side.box(0, 22.147, 2.265, 3.056, 1.93, 0.11, coalShade);
    for (let j = 0; j < 3; j++) side.box(0, 22.359 + j * 0.548, 2.381, 3.086, 0.223, 0.201, cream);
    for (const dx of [-1.79, 1.79]) side.box(dx, 21.807, 2.306, 0.357, 2.523, 0.192, cream);
    side.box(0, 24.271, 2.281, 4.796, 0.367, 0.41, shade);
    side.box(0, 24.579, 2.283, 4.926, 0.208, 0.482, cream);
  }
}

const coalShade = 0x3c3c34;
function garden(f, p) {
  // Paving and the step-less approach remain Walk's. Each pot takes
  // its own grade. The hanging line of the balcony clears both.
  for (const x of [10.968, 17.293]) {
    const d = 1.3,
      y = ground(f, x, d) - 0.07;
    p.column(x, y, d, 1.156, 1.372, 0x8c4932);
    p.column(x, y + 1.233, d, 1.424, 0.209, 0x9b593c);
    p.column(x, y + 1.408, d, 0.326, 1.97, 0x495e30);
    for (let i = 0; i < 8; i++) {
      const pt = (j, h, r) => [x + Math.cos((j * Math.PI) / 4) * r, y + h, d + Math.sin((j * Math.PI) / 4) * r];
      p.form(
        [pt(i, 1.571, 0.789), pt(i + 1, 1.571, 0.789), pt(i + 1, 3.212, 0.521), pt(i, 3.212, 0.521)],
        0,
        i % 2 ? 0x465c2f : 0x526634,
        "plan",
      );
      p.form(
        [pt(i, 3.212, 0.521), pt(i + 1, 3.212, 0.521), pt(0, 5.01, 0)],
        0,
        i % 2 ? 0x697a42 : 0x51652d,
        "plan",
      );
    }
  }
  const x = 7.256,
    y = ground(f, x, 1.677) - 0.084;
  p.box(x, y + 1.315, 1.557, 4.655, 0.19, 1.717, oak);
  for (const a of [x - 2.121, x + 2.121]) {
    p.box(a, y, 0.839, 0.208, 3.095, 0.217, oak);
    p.box(a, y, 2.261, 0.213, 2.014, 0.218, oak);
    p.box(a, y + 1.987, 1.528, 0.254, 0.171, 1.764, oak);
  }
  p.box(x, y + 2.841, 0.844, 4.354, 0.23, 0.223, oak);
  for (let i = -6; i <= 6; i++) p.box(x + i * 0.304, y + 1.502, 0.842, 0.181, 1.436, 0.112, oak);
}

// The green half-circle appears on both the 2023 and 2026 flights.
// Eleven 2021 returns follow z = 11.90 - 0.502r above the Walk base,
// including a point 3.05 ft in front. Two reserved returns are within
// a tenth of a foot. The edge, seams and trim are illustrative.
function entryCourt(f, p) {
  const n = f.fine ? 16 : 8;
  function point(i, r, h) {
    return [13.93 + Math.cos((Math.PI * i) / n) * r, h, 0.16 + Math.sin((Math.PI * i) / n) * r];
  }
  const top = point(0, 0, 11.902);
  for (let i = 0; i < n; i++) {
    const a = point(i, 3.14, 10.325),
      b = point(i + 1, 3.14, 10.325);
    p.form([top, a, b], 0, i % 2 ? 0x155858 : 0x185c5b, "plan");
    p.form(
      [a, point(i, 3.14, 10.035), point(i + 1, 3.14, 10.035), b],
      0,
      0x114a49,
      Math.abs(i + 0.5 - n / 2) > n / 4 ? "side" : "wall",
    );
  }
  // Follow the flare of the City drive around the bay of 62-2.
  // Its rounded edge and paving are separate from the street house.
  p.apron(
    [
      [2.92, 1.38],
      [9.22, 1.11],
      [9.32, 0.071],
      [17.9, 0.067],
      [18.01, 0.986],
      [24.68, 1.01],
      [24.83, 5.42],
      [22.96, 5.45],
      [22.96, 9.44],
      [18.86, 11.416],
      [15.02, 11.51],
      [14.85, 13.56],
      [12.18, 17.49],
      [7.15, 17.42],
      [6.03, 11.86],
      [3.39, 9.15],
    ],
    0xcbbfa7,
  );
}
