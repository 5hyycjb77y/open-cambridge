// Railroad yard opposite Steel Place. The origin is the east end of the
// long north wall. Its two runs flank a covered recess. Keep the separate
// white buildings at both ends, and the three-bay workshop, out of it.
import section from "./west-cambridge-roof.json" with { type: "json" };
import { sectionShell } from "./survey-section.mjs";
import { pivot } from "../neighborhood-joinery.mjs";
import { steelPlace } from "./steel-place.mjs";
import { weave } from "./wire.mjs";
import { glazing } from "./glazing.mjs";
import { rail } from "../district-stonework.mjs";

export const westCambridge = {
  name: "West Cambridge · Rail yard service building",
  kind: "vertical siding",
  tone: 0xb5bdbf,
  roof: 0x424345,
  floors: 1,
  bearing: 18.2615,
  frontWidth: 56.36,
  surveyBase: 7.217833,
  minH: 3.1,
  minW: 5.8,
  // From the public street, facing the deeper bay. The parcel's own
  // address is on the other side of a much taller building.
  streetView: [-8604.64, 5448.78, -8584.45, 5407.87, 6.78],
  shapeNote:
    "The rail yard film and a planning photograph show ribbed metal walls, a covered recess and two trackside doors. The shallow roof slope and post heights follow laser returns. Openings and steps are approximate. The recess does not open a walking route through the building.",
  displayShape(shape, size) {
    return sectionShell(
      shape,
      size,
      section,
      [8, 12],
      [
        [0, 119.785, -11.968, 15.163],
        [1, -0.001, -11.962, 0.025],
        [2, -0.001, -11.962, 15.163],
        [3, 119.785, -11.968, 0.025],
        [4, 0, 0, 0.025],
        [5, 0, 0, 15.163],
        [6, 119.785, -0.006, 0.025],
        [7, 119.785, -0.006, 15.163],
      ],
    );
  },
  draw,
};

const length = 119.788,
  depth = 11.963;
const zinc = 0xc2c2bb,
  returnFold = 0x999e9e,
  bright = 0xd3d3cc,
  seam = 0x858887;
const drip = 0x444548,
  skirt = 0x777772,
  black = 0x363d41,
  steel = 0x7c8282;
const guard = 0xe2ae32;

function siding(f, p, back = false) {
  for (const [l, r] of back
    ? [
        [0, length - 63.96],
        [length - 56.36, length],
      ]
    : [
        [0, 56.36],
        [63.96, length],
      ]) {
    const w = r - l,
      m = (l + r) / 2;
    p.box(m, -0.46, 0.01, w, 2.796, 0.068, skirt);
    p.box(m, 2.32, 0.031, w, 0.104, 0.19, returnFold);
    p.box(m, 2.41, 0.061, w, 0.047, 0.146, zinc);
    for (const end of [l + 0.072, r - 0.072]) p.box(end, 2.329, 0.044, 0.144, 11.543, 0.116, bright);
    if (f.dist > 286) continue;
    // Shadow of each raised fold. The finer grooves live in the wall
    // material, so a view along the wall still catches the larger ribs.
    const count = Math.round(w / 3.02);
    for (let j = 1; j < count; j++) {
      const x = l + (w * j) / count;
      p.box(x, 2.443, 0.035, 0.085, 11.356, 0.102, returnFold);
      if (f.fine) p.box(x + 0.012, 2.457, 0.09, 0.045, 11.321, 0.031, bright);
    }
    if (f.fine)
      for (let j = 1; j < count * 4; j++)
        p.box(l + (w * j) / (count * 4), 0.032, 0.053, 0.038, 2.293, 0.047, 0x676864);
  }
}

// Both sides have a deep, dark bay at the joint. Neither view establishes
// a sightline straight through it. Recess the landing and the back wall,
// and leave the City's continuous footprint in charge of movement.
function recess(f, p) {
  const m = 60.16;
  p.box(m, 0, -5.97, 7.599, 13.02, 0.34, 0x2c3234);
  p.box(m, -0.51, -5.97, 7.58, 2.96, 11.91, 0x535659);
  p.box(m, 12.932, -5.97, 7.59, 0.106, 11.98, 0x717576);
  for (const side of [-1, 1]) {
    const x = m + side * 3.69;
    p.box(x, 0, -5.98, 0.228, 12.982, 11.921, 0x787d7e);
    for (const z of [-0.041, -11.921]) {
      p.box(x, 2.437, z, 0.267, 10.57, 0.195, zinc);
      if (f.fine) p.box(x - side * 0.109, 2.48, z, 0.071, 10.398, 0.229, seam);
    }
  }
  for (const z of [0, -depth]) p.box(m, 12.903, z, 7.73, 0.205, 0.26, 0x686b6b);
  if (!f.fine) return;
  for (const dir of [-1, 1]) {
    const q = pivot(p, m, dir === 1 ? 0 : -depth, dir === 1 ? 0 : Math.PI);
    for (const z of [-4.64, -3.21, -1.78, -0.35]) q.box(0, 2.43, z, 7.29, 0.067, 0.043, steel);
    q.box(0, 2.348, 0.01, 7.692, 0.109, 0.178, returnFold);
    for (const x of [-3.13, 3.13]) q.box(x, 2.448, -3.29, 0.085, 10.543, 0.099, 0x515658);
  }
}

function draw(f, p) {
  if (!f.front) return;
  const q = pivot(p, length, -depth, Math.PI);
  yardWire(f, p);
  siding(f, p);
  siding(f, q, true);
  recess(f, p);
  for (const [face, h] of [
    [p, 14.246],
    [q, 14.38],
  ]) {
    face.box(length / 2, h - 0.65, 0.045, length + 0.27, 0.659, 0.266, drip);
    face.box(length / 2, h - 0.041, 0.04, length + 0.435, 0.104, 0.394, 0x646667);
    if (f.fine) face.box(length / 2, h - 0.617, 0.19, length + 0.293, 0.044, 0.076, 0x57595c);
  }
  for (const [x, s] of [
    [0, -1],
    [length, 1],
  ]) {
    const side = pivot(p, x, -depth / 2, (s * Math.PI) / 2);
    side.box(0, -0.47, 0, depth, 2.813, 0.13, skirt);
    side.box(0, 2.323, 0.051, depth, 0.137, 0.196, returnFold);
    rail(side, -depth / 2, 13.984 - s * 0.067, depth / 2, 13.984 + s * 0.067, 0.055, 0.654, 0.232, drip);
    rail(side, -depth / 2, 14.324 - s * 0.067, depth / 2, 14.324 + s * 0.067, 0.066, 0.086, 0.322, 0x646667);
    if (f.dist < 262)
      for (let j = 1; j < 4; j++)
        side.box((j * depth) / 4 - depth / 2, 2.462, 0.042, 0.09, 11.26, 0.126, returnFold);
  }
  if (f.dist > 390) return;
  trackside(f, p, q);
  caps(f, p);
}

// The flights run along the wall, clear of the line of bollards. Riser
// spacing is inferred from the dark bands in the 2023 and 2026 orthoimages.
function stairs(f, p, x, w, top) {
  const end = x + w / 2,
    toe = end + 3.04;
  const z = -depth - 1.956;
  const ground = (f.rise?.(toe, z) ?? -0.28) + 0.34;
  const rise = (top - ground) / 4;
  const timber = 0x615c55,
    nosing = 0x908980,
    stringer = 0x4d5050;
  p.box(x, top - 0.263, z, w, 0.267, 3.74, timber);
  const foot = (a, d, high) => {
    const base = (f.rise?.(a, d) ?? -0.33) - 0.03;
    p.box(a, base, d, 0.13, high - base, 0.126, steel);
  };
  for (const a of [x - w / 2 + 0.089, end - 0.072]) {
    foot(a, z - 1.786, top + 3.185);
    foot(a, z + 1.782, top);
  }
  for (let j = 0; j < 3; j++) {
    const h = top - rise * (j + 1),
      a = end + (j + 0.5) * 1.014;
    p.box(a, h - 0.15, z, 1.007, 0.15, 3.74, timber);
    if (f.fine) p.box(a + 0.45, h - 0.048, z, 0.112, 0.066, 3.743, nosing);
  }
  for (const d of [z - 1.788, z + 1.788]) {
    rail(p, end - 0.14, top - 0.345, toe, ground - 0.126, d, 0.337, 0.16, stringer);
    foot(toe - 0.137, d, ground + rise + 3.135);
    rail(p, end - 0.077, top + 3.135, toe - 0.137, ground + rise + 3.135, d, 0.123, 0.119, stringer);
    if (f.fine) rail(p, end - 0.077, top + 1.642, toe - 0.137, ground + rise + 1.642, d, 0.086, 0.094, stringer);
  }
  for (const h of [1.61, 3.083]) {
    p.box(x, top + h, z - 1.79, w, 0.116, 0.112, stringer);
    p.box(x - w / 2 + 0.085, top + h, z, 0.115, 0.116, 3.62, stringer);
  }
  p.box(end - 0.073, top, z + 1.788, 0.115, 3.19, 0.119, steel);
}

function door(f, q, x, y, high) {
  const a = length - x;
  q.box(a, y - 0.06, 0.095, 3.416, high - y, 0.224, black);
  q.box(a, y, 0.223, 3.13, high - y - 0.189, 0.081, 0x838887);
  q.box(a, y - 0.04, 0.21, 3.343, 0.091, 0.388, zinc);
  q.box(a, high - 0.141, 0.269, 3.832, 0.137, 0.652, steel);
  if (f.fine) {
    q.box(a, high - 0.193, 0.571, 3.861, 0.159, 0.064, bright);
    q.box(a - 1.183, y + 2.78, 0.312, 0.187, 0.632, 0.104, black);
    q.box(a - 1.034, y + 3.11, 0.396, 0.399, 0.103, 0.16, zinc);
    for (const b of [0.68, 3.08, 5.73]) q.box(a + 1.585, y + b, 0.29, 0.079, 0.298, 0.069, steel);
  }
}

function trackside(f, p, q) {
  // The track-facing west half has two entrances and the high box.
  for (const [x, w] of [
    [67.68, 1.391],
    [81.09, 1.759],
    [88.24, 1.811],
    [95.82, 1.763],
    [113.26, 1.958],
  ]) {
    const a = length - x;
    q.box(a, 5.643, 0.131, w + 0.51, 4.014, 0.171, zinc);
    glazing(f, q, a, 5.897, w, 3.482, { z: 0.316, kind: 4, tint: black, bar: 0.141 });
    q.box(a, 5.557, 0.186, w + 0.57, 0.136, 0.499, returnFold);
    if (f.fine) {
      q.box(a, 7.495, 0.361, w, 0.134, 0.142, zinc);
      q.box(a, 9.642, 0.143, w + 0.48, 0.056, 0.37, bright);
    }
  }
  door(f, q, 73.208, 2.527, 9.849);
  door(f, q, 105.177, 2.746, 9.826);
  const unit = length - 113.29;
  q.box(unit, 5.182, 0.567, 2.137, 1.272, 1.105, 0xb9b9af);
  q.box(unit, 5.278, 1.129, 1.926, 1.056, 0.094, 0x606361);
  q.box(unit, 6.392, 0.626, 2.228, 0.097, 1.248, zinc);
  if (f.fine) {
    for (let i = 0; i < 7; i++) q.box(unit, 5.376 + i * 0.133, 1.19, 1.887, 0.052, 0.036, 0xa3a399);
    for (const s of [-0.759, 0.759]) q.box(unit + s, 4.937, 0.449, 0.086, 0.23, 0.932, steel);
  }
  stairs(f, p, 60.16, 3.143, 2.449);
  stairs(f, p, 73.208, 3.962, 2.527);
  stairs(f, p, 105.177, 4.102, 2.746);
  // The regular spacing breaks beside the last flight. No intermediate
  // post appears in the gap to the west in either of the later flights.
  for (const x of [
    1.17, 7.16, 13.13, 19.19, 25.26, 31.27, 37.197, 43.345, 49.414, 55.383, 61.122, 67.26, 73.362, 79.538, 85.488,
    91.617, 97.684, 105.827, 117.64,
  ]) {
    const z = -17.336;
    const bottom = (f.rise?.(x, z) ?? -0.27) - 0.045;
    p.column(x, bottom, z, 0.689, 5.304 - bottom, guard);
    if (f.dist < 185) {
      p.column(x, 5.29, z, 0.654, 0.078, 0xe6bd58);
      p.column(x, bottom + 0.04, z, 0.795, 0.421, 0x977d40);
    }
  }
}

function caps(f, p) {
  // Small spots on the dark membrane recur in different flights. Keep
  // them low. There is no tall plant in the point cloud above this roof.
  for (const [x, z] of [
    [7.74, -2.5],
    [22.25, -2.48],
    [36.45, -2.51],
    [30.8, -8.8],
    [51.2, -8.89],
  ]) {
    const y = 14.246 - 0.01126 * z;
    p.box(x, y - 0.04, z, 1.112, 0.088, 1.117, 0x313234);
    p.column(x, y + 0.023, z, 0.429, 0.349, 0x69676a);
    p.column(x, y + 0.33, z, 0.613, 0.117, 0x514e4c);
  }
  if (!f.fine) return;
  for (const x of [4.647, 15.53, 56.385, 63.843, 93.4])
    rail(pivot(p, x, -depth / 2, Math.PI / 2), -5.928, 14.258, 5.928, 14.393, 0, 0.028, 0.074, 0x4c4c4d);
}

// The City fence is much longer than the yard. Fit just its four
// segments opposite the service building, ending at the west corner.
function yardWire(f, p) {
  const at = (a, b) => {
    const x = a / 10 - f.X,
      y = b / 10 - f.Y;
    return [x * f.u + y * f.v, x * f.v - y * f.u];
  };
  const post = 0x727977,
    tube = 0x848b88;
  for (const { path, segment, to } of steelPlace) {
    const [a, b, c, d] = path.slice(2 * segment, 2 * segment + 4);
    const [x, z] = at(a, b),
      [u, v] = at(a + to * (c - a), b + to * (d - b));
    const len = Math.hypot(x - u, z - v);
    const q = pivot(p, x, z, Math.atan2(z - v, u - x));
    const low = 0.352,
      h = 5.88;
    const bays = Math.ceil(len / 9.93);
    for (let j = 0; j < bays + (to < 1 ? 1 : 0); j++) {
      const s = (len * j) / bays,
        [e, n] = q.point(s, 0);
      const start = (f.rise?.(e, n) ?? -0.31) - 0.24;
      q.column(s, start, 0, j === 0 ? 0.209 : 0.164, h + low - start + 0.103, post);
      if (f.fine) q.column(s, h + low + 0.095, 0, j === 0 ? 0.254 : 0.2, 0.063, tube);
    }
    for (const y of [low, low + h]) q.box(len / 2, y - 0.06, 0, len, 0.12, 0.12, tube);
    if (f.dist < (f.mobile ? 74 : 120)) weave(q, 0, len, low, h, 0, 0x727978, null, 0.431);
  }
}
