// 406-13 is the kiosk marked 186. The billboard and second shop on
// the other side of the parked cars are useful camera controls only.
import { signature } from "../homes/roof-levels.mjs";
import { ground } from "../neighborhood-east-joinery.mjs";
import { rail } from "../district-stonework.mjs";
import { facing, letters } from "./joinery.mjs";

const white = 0xf2eee8,
  putty = 0xbbb9b1,
  coal = 0x353639,
  charcoal = 0x555559,
  bronze = 0x332e2a,
  zinc = 0xaaa8a1,
  pine = 0x685744;
export const kiosk = {
  777: {
    address: "186 Monsignor Obrien Hwy",
    // The middle of the highway is 70 feet away. Stand on the walk
    // outside the parking row to see the entrance beside the wall.
    courtView: [9025, -2183, 9015, -2207],
    bearing: 33.411,
    frontWidth: 10.67,
    minW: 3,
    minH: 5,
    kind: "vertical siding",
    tone: 0xe6e4df,
    roof: charcoal,
    requiresTerrain: true,
    seams: true,
    floors: 1,
    displayShape: gable,
    paint: booth,
    exteriorNote:
      "The City puts 186 on the small office beside the wall. The assessor photograph guides its dark door, white boards and twin lamps. The footprint, 2021 scan and later aerials show a narrow uneven gable. The deep awning in the old photo is absent in the later views. The lower door, lamp fittings and hidden walls are estimates.",
  },
};

// Bring just this drawing back to the mapped sides and the two
// measured slopes. Retain the tile's length, grade and wall order.
// X is measured along the front from the old left corner.
function gable(shape, size) {
  if (signature(shape) !== 826548033) return shape;
  const vertices = shape.vertices.slice(),
    dx = vertices[21] - vertices[15],
    dy = vertices[22] - vertices[16],
    w = Math.hypot(dx, dy);
  for (const [ids, shift, z] of [
    [[1, 4, 5, 6], 2.207, 7.505],
    [[0, 3, 7, 9], -0.89, 7.401],
    [[2, 8], -1.016, 10.071],
  ]) {
    for (const i of ids) {
      vertices[3 * i] += (shift * dx) / w;
      vertices[3 * i + 1] += (shift * dy) / w;
      if (i !== 0 && i !== 1 && i !== 5 && i !== 7) vertices[3 * i + 2] = size.base + z;
    }
  }
  return { ...shape, vertices };
}

function booth(f, p) {
  const w = f.w;
  const rear = facing(f, 213.41, 0.12);
  if (f.front || rear) {
    const left = rear ? 7.401 : 7.505,
      right = rear ? 7.505 : 7.401,
      peak = rear ? w - 3.464 : 3.464;
    for (const [x, y, u, v] of [
      [-0.195, left - 0.095, peak, 10.071],
      [peak, 10.071, w + 0.195, right - 0.064],
    ]) {
      rail(p, x, y - 0.111, u, v - 0.111, 0.124, 0.396, 0.358, white);
      rail(p, x, y + 0.051, u, v + 0.051, 0.118, 0.111, 0.481, coal);
      if (f.fine) rail(p, x, y - 0.338, u, v - 0.338, 0.172, 0.074, 0.226, putty);
    }
    for (const [x, h] of [
      [0.119, left],
      [w - 0.119, right],
    ])
      p.box(x, 0.138, 0.038, 0.24, h - 0.33, 0.143, white);
    if (f.front) {
      entrance(f, p);
      floodlights(f, p);
    } else p.box(w / 2, 0.168, 0.037, w - 0.348, 0.39, 0.121, putty);
  } else {
    const h = facing(f, 303.41, 0.12) ? 7.401 : 7.505;
    p.box(w / 2, 0.116, 0.036, w, 0.44, 0.12, putty);
    p.box(w / 2, h - 0.417, 0.069, w + 0.316, 0.356, 0.331, white);
    p.box(w / 2, h - 0.074, 0.083, w + 0.663, 0.107, 0.409, coal);
    if (f.fine) for (const x of [0.107, w - 0.107]) p.box(x, 0.352, 0.044, 0.214, h - 0.699, 0.155, white);
  }
  return true;
}
function entrance(f, p) {
  // The photograph crops off the sill behind a parked car.
  const x = 3.683,
    foot = ground(f, x, 0.27),
    top = 6.438;
  for (const [l, r] of [
    [0.145, x - 1.399],
    [x + 1.399, f.w - 0.145],
  ])
    p.box((l + r) / 2, 0.128, 0.029, r - l, 0.378, 0.129, putty);
  p.box(x, foot - 0.223, 0.271, 3.195, 0.257, 0.691, zinc);
  p.box(x, foot, 0.052, 2.831, top - foot, 0.116, bronze);
  p.glass(x, foot + 0.635, 0.161, 2.462, top - foot - 0.802, 3, 0.835);
  // The mapped paving stops 1.3 ft short of the door on this angle.
  p.apron(
    [
      [0, -0.056],
      [6.131, -0.056],
      [6.131, 1.341],
      [0, 1.458],
    ],
    0x817f7b,
  );
  for (const dx of [-1.53, 1.53]) p.box(x + dx, foot - 0.051, 0.084, 0.269, top - foot + 0.178, 0.225, white);
  p.box(x, top, 0.113, 3.364, 0.234, 0.317, white);
  p.box(x, top + 0.226, 0.21, 3.603, 0.095, 0.534, zinc);
  p.box(x, foot + 0.045, 0.151, 2.507, 0.328, 0.076, charcoal);
  letters(f, p, x + 0.302, 5.692, 0.199, 0.792, 0.298, "186", white, coal);
  if (f.fine) {
    for (const dx of [-1.291, 1.291]) p.box(x + dx, foot + 0.346, 0.168, 0.113, top - foot - 0.367, 0.128, coal);
    p.box(x, top - 0.205, 0.157, 2.581, 0.19, 0.111, coal);
    p.box(x, foot + 0.549, 0.166, 2.539, 0.108, 0.136, coal);
    p.box(x - 1.018, foot + 2.866, 0.241, 0.119, 1.049, 0.13, zinc);
    for (const h of [2.912, 3.811]) p.box(x - 1.018, foot + h, 0.188, 0.129, 0.081, 0.209, bronze);
  }
}

function floodlights(f, p) {
  // A high return just in front of the right roof plane fixes the
  // post independently of the lower awning in the assessor image.
  const x = 7.533,
    d = 0.66;
  p.box(x, 0.128, d, 0.425, 14.852, 0.428, pine);
  p.box(x, 14.91, d, 0.447, 0.104, 0.45, coal);
  p.box(x, 13.663, d, 0.941, 0.19, 0.176, charcoal);
  for (const sign of [-1, 1]) {
    const u = x + sign * 0.651;
    rail(p, x + sign * 0.38, 13.8, u, 13.523, d, 0.162, 0.188, coal);
    p.box(u, 13.262, d, 0.529, 0.547, 0.619, charcoal, -sign * 0.526);
    p.box(u + sign * 0.13, 13.204, d + 0.011, 0.551, 0.121, 0.638, putty, -sign * 0.526);
  }
  if (!f.fine) return;
  for (const z of [6.989, 8.056]) {
    p.box(x, z, d / 2, 0.316, 0.12, d, coal);
    p.box(x, z - 0.032, d, 0.464, 0.211, 0.47, zinc);
  }
}
