// The 2018 main school and the separately mapped 2010 rear store are
// both on 271-6. Only the front building faces Sherman Street.
import { arcade } from "../shopfronts/arcade.mjs";
import { glazing } from "./glazing.mjs";
import { garden } from "./sherman-garden.mjs";

const white = 0xe6dfce,
  metal = 0x6a786e,
  navy = 0x223c62,
  iron = 0x343a39,
  blue = 0x254472,
  shadow = 0x292930,
  cream = 0xd1cdbc,
  pale = 0xb9bcad,
  red = 0x623431,
  stone = 0xb2a895,
  lead = 0x63655e;

export const montessori = {
  name: "Cambridge Montessori School · Sherman Street",
  kind: "brick",
  tone: white,
  roof: 0xe6e2da,
  bearing: 85.305,
  frontWidth: 47.266,
  floors: 1,
  minW: 3,
  minH: 3.71,
  shapeNote:
    "The blue sign and stepped parapet follow the school on Sherman Street. The artwork is an original interpretation. The side windows and entrance are estimates.",
  draw: school,
};
export const store = {
  name: "Cambridge Montessori School · rear building",
  kind: "brick",
  tone: white,
  roof: 0xaaa99e,
  bearing: 103.014,
  frontWidth: 18.252,
  floors: 1,
  minW: 3,
  minH: 3.08,
  shapeNote:
    "The closed loading bay follows a 2021 City photograph. This is the smaller building behind the Sherman Street school.",
  draw: rear,
};

function doorway(f, p) {
  // The walk ends at the north end of the Sherman wall. The door and
  // return lie in shadow in the street photo. Leave the artwork clear.
  const a = 38.364,
    b = f.w - 0.592,
    x = 43.116,
    back = -1.962,
    y = (f.rise?.(x, 2) ?? 0) + 0.461;
  f.recess = arcade(f, 9.568, [
    [-Infinity, a, 0],
    [a, b, -back],
    [b, Infinity, 0],
  ]);
  p.box((a + b) / 2, 9.376, back / 2, b - a + 0.119, 0.321, -back + 0.372, iron);
  p.box((a + b) / 2, 9.697, 0.352, b - a + 0.419, 0.631, 0.819, red);
  for (const j of [a, b]) p.box(j, -0.342, back / 2, 0.381, 9.812, -back + 0.204, red);
  p.box(x, -0.395, back + 0.157, 6.603, 9.91, 0.439, shadow);
  glazing(f, p, x, y, 5.672, 7.21, { z: back + 0.493, cols: 2, tint: navy, bar: 0.23, kind: 3 });
  p.box(x, y + 7.323, back + 0.422, 5.961, 1.11, 0.284, 0x794637);
  p.box(x, y - 0.186, -0.424, 6.614, 0.192, 2.197, stone);
  for (const s of [-1, 1]) {
    p.box(x + 1.435 * s, y + 3.112, back + 0.649, 2.713, 0.291, 0.142, navy);
    p.box(x + 0.282 * s, y + 2.674, back + 0.761, 0.127, 1.297, 0.176, pale);
  }
  p.box(37.989, -0.276, 0.549, 1.316, 11.124, 0.81, navy);
  p.box(37.989, 10.709, 0.586, 1.398, 0.177, 0.864, iron);
  p.box(39.017, -0.291, 0.196, 1.199, 7.897, 0.453, red);
  p.sign(39.068, 5.833, 0.594, 1.049, 0.619, "129", null, white);
  p.apron(
    [
      [38.43, -0.75],
      [46.963, -0.75],
      [46.61, 14.94],
      [39.509, 14.755],
    ],
    0xb9b5a7,
  );
  if (f.dist > 213) return;
  for (const x of [39.905, 46.903]) {
    for (const z of [3.116, 7.181, 11.233]) p.column(x, -0.36, z, 0.134, 3.903, pale);
    for (const h of [1.61, 3.477]) p.box(x, h, 7.17, 0.134, 0.132, 8.223, pale);
  }
  p.box(37.157, 11.516, 0.468, 0.616, 0.317, 1.251, white);
}

function sherman(f, p) {
  const { w, h } = f;
  const blueEnd = 38.406;
  p.box(blueEnd / 2, -0.62, 0.082, blueEnd, 8.932, 0.177, navy);
  if (f.dist < 167) {
    for (let j = 0; j < 12; j++) {
      const y = 0.524 + j * 0.66;
      p.box(blueEnd / 2, y, 0.168, blueEnd, 0.029, 0.025, 0x283f5f);
      if (f.fine)
        for (let x = 1.227 + 1.014 * (j % 2); x < blueEnd; x += 2.032)
          p.box(x, y - 0.319, 0.167, 0.022, 0.603, 0.021, 0x243757);
    }
  }
  for (const [l, r, top] of [
    [0, 9.957, 17.75],
    [9.957, 33.184, 18.67],
    [33.184, 39.92, 17.68],
    [39.92, w, 17.267],
  ]) {
    p.box((l + r) / 2, h - 0.395, -0.26, r - l, top - h + 0.302, 0.711, white);
    p.box((l + r) / 2, top - 0.328, -0.29, r - l + 0.049, 0.332, 0.866, metal);
  }
  for (const x of [9.957, 33.184, 39.92]) {
    const top = x < 36 ? 18.67 : 17.68;
    p.box(x, 17.367, -0.261, 0.237, top - 17.36, 0.838, metal);
  }
  doorway(f, p);
  garden(f, p);
}
function plant(f, p) {
  const { w, h } = f;
  f.tone = 0x9e9d91;
  f.kind = "metal";
  p.box(w / 2, h - 0.311, 0.125, w + 0.26, 0.343, 0.436, cream);
  if (w > 7.2 && h > 3.8) {
    p.box(w / 2, 0.903, 0.143, w - 1.544, h - 1.541, 0.232, lead);
    if (f.dist < 247)
      for (let y = 1.17; y < h - 0.76; y += 0.393) p.box(w / 2, y, 0.295, w - 1.589, 0.094, 0.147, pale);
  }
}

function school(f, p) {
  const { w, h, bearing: a } = f;
  if (f.front) {
    sherman(f, p);
    return;
  }
  if (f.base > 10) {
    plant(f, p);
    return;
  }
  if (h < 9) {
    f.kind = "wood";
    f.tone = 0x857558;
    p.box(w / 2, h - 0.34, 0.14, w + 0.17, 0.362, 0.459, metal);
    return;
  }
  p.box(w / 2, h - 0.362, 0.106, w + 0.14, 0.45, 0.386, metal);
  p.box(w / 2, -0.322, 0.073, w, 3.78, 0.177, blue);
  if (w < 5) return;
  const n = Math.max(1, Math.floor(w / 13.042)),
    pitch = w / n;
  if (a > 99 && a < 106) {
    glazing(f, p, w * 0.59, 0.926, 5.912, 7.243, { cols: 2, tint: navy, kind: 3 });
    p.box(w * 0.59, 8.211, 0.619, 7.761, 0.241, 1.575, iron);
  } else if (a > 276 && a < 286) {
    p.box(w / 2, 0.819, 0.178, 6.429, 7.405, 0.31, blue);
    for (const x of [w / 2 - 1.61, w / 2 + 1.61])
      glazing(f, p, x, 4.64, 1.67, 2.114, { tint: iron, z: 0.552, kind: 4 });
  }
  for (let i = 0; i < n; i++) {
    const x = (i + 0.5) * pitch;
    const y = h - 6.792,
      span = Math.min(8.163, pitch - 2.647);
    glazing(f, p, x, y, span, 3.901, { tint: metal, cols: 3, z: 0.28 });
    p.box(x, y - 0.384, 0.194, span + 0.541, 0.26, 0.528, stone);
  }
  for (let j = 1; j < n; j += 3) p.column(j * pitch, -0.282, 0.292, 0.29, h - 0.024, metal);
}
function rear(f, p) {
  const { w, h, bearing: a } = f;
  if (f.base > 14) {
    // Narrow return above the hood. The blue plinth is at grade only.
    p.box(w / 2, h - 0.297, 0.142, w + 0.136, 0.31, 0.448, metal);
    return;
  }
  if (f.front) {
    // Roll-up shutter, hood and the small kick-up at the side return.
    p.box(w / 2, -0.401, 0.144, w, 16.243, 0.477, cream);
    p.box(w / 2, -0.452, 0.387, w, 3.292, 0.118, navy);
    p.box(w / 2, h - 0.243, 0.574, w + 0.893, 0.848, 1.429, pale);
    p.box(w / 2, h - 0.483, 0.593, w + 0.907, 0.276, 1.541, metal);
    if (f.dist < 248)
      for (let y = 1.29; y < h - 0.522; y += 0.321)
        p.box(w / 2, y, 0.439, w - 0.063, 0.055, 0.081, y < 2.84 ? 0x1a304d : 0xb4b3a8);
    if (f.dist < 224) {
      // Low wooden box visible against the shutter.
      const y = (f.rise?.(9.17, 2.61) ?? 0) + 0.352;
      p.box(9.17, y - 0.119, 2.658, 5.461, 1.756, 2.179, stone);
      p.box(9.17, y + 1.614, 2.657, 5.566, 0.17, 2.203, cream);
      p.box(9.17, y + 1.698, 2.683, 5.202, 0.118, 1.952, iron);
      for (const a of [0, 1, 2, 3]) p.box(9.17, y + 0.034 + a * 0.406, 3.767, 5.318, 0.347, 0.119, cream);
      for (const x of [6.576, 11.762]) p.box(x, y - 0.092, 3.796, 0.185, 1.741, 0.227, pale);
    }
    for (const x of [0.131, w - 0.131]) p.box(x, -0.37, 0.411, 0.294, h, 0.469, stone);
    return;
  }
  p.box(w / 2, h - 0.297, 0.142, w + 0.136, 0.31, 0.448, metal);
  p.box(w / 2, -0.431, 0.079, w, 3.204, 0.172, navy);
  if (a > 102 && a < 104 && w < 8) {
    p.box(4.837, 0.826, 0.206, 3.881, 7.696, 0.364, iron);
    p.box(4.837, 0.879, 0.423, 3.563, 7.328, 0.21, navy);
    p.box(5.913, 4.1, 0.571, 0.407, 0.155, 0.164, pale);
    p.box(4.857, 8.439, 0.19, 4.01, 0.33, 0.43, stone);
    p.box(0.814, 12.813, 0.38, 1.943, 2.676, 0.946, cream);
    p.column(1.786, 2.375, 0.384, 0.118, 16.723, metal);
    p.box(1.786, 4.021, 0.403, 0.722, 1.004, 0.523, stone);
  }
}
