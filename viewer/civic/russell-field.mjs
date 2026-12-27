// Russell Field Athletic Facility. The south walk runs into the inside
// corner of an L. The two storeys here stop at the ends of the entrance.
import { arcade } from "../shopfronts/arcade.mjs";
import { glassBlock } from "../glass-blocks.mjs";
import { glazing } from "./glazing.mjs";
import { fieldRoof } from "./russell-field-roof.mjs";

const black = 0x272b2b,
  grey = 0x66665e,
  metal = 0x858376,
  dark = 0x414641,
  buff = 0xb4aa95,
  apron = 0xb4adaa,
  silver = 0xd1c9b9;

export const fieldHouse = {
  name: "Russell Field Athletic Facility",
  kind: "banded block",
  tone: 0x81796b,
  roof: 0x656860,
  bearing: 178.1018,
  frontWidth: 26.367,
  seams: true,
  floors: 1,
  groundSection: true,
  shapeNote:
    "The glass-block walls and two levels of the entrance follow City photographs. The field-facing openings and rear dormer glazing are estimated.",
  draw,
};

function eaves(f, p, h = f.h) {
  const x = f.w / 2;
  p.box(x, h - 0.451, 0.772, f.w + 1.295, 0.416, 2.328, dark);
  p.box(x, h - 0.311, 1.793, f.w + 1.873, 0.432, 0.658, black);
  p.box(x, h + 0.098, 1.909, f.w + 1.918, 0.122, 0.482, metal);
}
function blocks(f, p, x, w, h) {
  const base = (f.rise?.(x) ?? 0) + 0.367;
  const height = h - 0.97 - base;
  p.box(x, base - 0.325, 0.212, w + 0.379, 0.828, 0.899, buff);
  p.box(x, base + 0.471, 0.088, w + 0.208, height + 0.022, 0.287, dark);
  p.glass(x, base + 0.542, 0.258, w, height - 0.114, glassBlock);
  p.box(x, h - 0.581, 0.512, w + 0.357, 0.175, 1.417, black);
}
function secondary(f, p, x) {
  const y = (f.rise?.(x, 1.218) ?? 0) + 0.374;
  p.box(x, y - 0.091, 0.264, 3.882, 7.616, 0.544, dark);
  p.box(x, y + 0.018, 0.536, 3.566, 7.253, 0.117, metal);
  p.box(x, y + 7.253, 0.407, 4.142, 0.481, 0.877, buff);
  p.box(x - 1.431, y + 3.189, 0.734, 0.143, 0.261, 0.231, silver);
  p.box(x - 1.194, y + 3.301, 0.762, 0.584, 0.123, 0.219, silver);
  p.box(x - 2.758, y + 5.464, 0.321, 0.936, 0.673, 0.669, dark);
  p.box(x - 2.758, y + 5.481, 0.663, 0.482, 0.341, 0.085, buff);
}
function gate(f, p) {
  const x = f.w / 2,
    y = (f.rise?.(x, 1) ?? 0) + 0.347,
    w = 20.568,
    d = 3.857;
  const l = x - w / 2,
    r = x + w / 2;
  f.recess = arcade(f, 9.669, [
    [-Infinity, l, 0],
    [l, r, d],
    [r, Infinity, 0],
  ]);
  p.apron(
    [
      [l, -d],
      [r, -d],
      [r, 1.374],
      [l, 1.374],
    ],
    apron,
  );
  p.box(x, 9.584, -1.816, w + 0.194, 0.223, 4.332, grey);
  for (const a of [l, r]) {
    p.box(a, -0.193, -1.918, 0.256, 9.853, 4.201, grey);
    for (const j of [2.746, 5.094, 7.427]) p.box(a, j, -1.916, 0.306, 0.306, 4.32, buff);
  }
  // Four doors, a sidelight at each end and a continuous transom.
  const z = -d + 0.308,
    span = w / 6;
  p.box(x, y - 0.186, z - 0.183, w - 0.229, 9.237, 0.239, black);
  for (let j = 0; j < 6; j++) {
    const a = l + (j + 0.5) * span,
      door = j > 0 && j < 5;
    glazing(f, p, a, y + 0.324, span - 0.289, 6.827, { z, tint: black, kind: door ? 3 : 4, bar: 0.211 });
    p.box(a, y + 3.078, z + 0.22, span, 0.419, 0.277, black);
    p.box(a, y, z + 0.237, span, 0.82, 0.151, black);
    if (door) {
      const dx = (j % 2 ? 1 : -1) * (span / 2 - 0.557);
      p.box(a + dx, y + 3.033, z + 0.476, 0.124, 0.946, 0.211, buff);
      for (const h of [3.087, 3.923]) p.box(a + dx, y + h, z + 0.379, 0.132, 0.111, 0.321, buff);
    }
  }
  glazing(f, p, x, y + 7.563, w - 0.688, 1.267, { z, tint: black, kind: 5, cols: 12 });
  p.box(x, 9.633, 0.181, w + 0.76, 0.301, 0.73, silver);
  p.box(x, 12.522, 0.239, w + 0.831, 0.387, 0.84, 0xb19974);
  p.sign(x, 10.514, 0.15, 19.992, 1.443, "Russell Field Athletic Facility", null, silver);
  glazing(f, p, x, 13.034, w - 0.403, 5.933, {
    z: 0.332,
    kind: 5,
    tint: black,
    bar: 0.194,
    cols: 6,
    transom: 1.852,
  });
  eaves(f, p);
}
function parkwall(f, p) {
  const { w } = f;
  // Recess the concession shutters under the field-side eave.
  const x = w * 0.5;
  for (const s of [-1, 1]) {
    const a = x + s * 8.884;
    p.box(a, 3.224, 0.297, 13.886, 6.041, 0.631, dark);
    p.box(a, 3.346, 0.629, 13.371, 5.793, 0.151, metal);
    if (f.dist < 163) for (let j = 0; j < 21; j++) p.box(a, 3.516 + j * 0.266, 0.738, 13.387, 0.046, 0.116, grey);
    p.box(a, 3.332, 1.067, 14.153, 0.248, 2.282, buff);
    secondary(f, p, x + 26.141 * s);
    blocks(f, p, x + 51.468 * s, 15.196, 13.351);
  }
}
function draw(f, p) {
  const { w, bearing, base, h } = f;
  if (f.front) {
    gate(f, p);
    fieldRoof(f, p);
    p.apron(
      [
        [85.307, -20.755],
        [92.611, -20.721],
        [92.232, 6.538],
        [85.397, 6.314],
      ],
      0xb3aa99,
    );
    return;
  }
  if (base > 10) {
    f.kind = "metal";
    f.tone = grey;
    glazing(f, p, w / 2, 1.17, w - 5.25, h - 2.545, { cols: 17, tint: dark, kind: 5, transom: 1.736 });
    p.box(w / 2, 0.58, 0.497, w - 3.672, 0.432, 1.224, buff);
    eaves(f, p);
    return;
  }
  eaves(f, p);
  if (bearing > 350) {
    parkwall(f, p);
    return;
  }
  if (bearing > 176 && bearing < 180) {
    if (w > 50) {
      blocks(f, p, 6.72, 12.38, h);
      secondary(f, p, 17.163);
    } else {
      for (const x of [5.825, w - 5.825]) blocks(f, p, x, 10.812, h);
      secondary(f, p, 22.437);
    }
    return;
  }
  const west = bearing > 260;
  const inside = west ? w - 0.412 : 0.412;
  if (w > 50) {
    blocks(f, p, inside + (west ? -1 : 1) * 2.651, 5.147, h);
    if (west) p.box(9.661, 8.531, 0.212, 1.327, 0.471, 0.52, black);
  } else {
    if (west) blocks(f, p, w - 3.66, 6.718, h);
    else secondary(f, p, 17.338);
  }
}
