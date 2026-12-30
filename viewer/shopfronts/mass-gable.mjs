// 539-7 has no address in the lot table. City points 13622 and 13623
// stand at the two shops. Point 10719 is on the porch set back 22 ft.
import { signature } from "../homes/roof-levels.mjs";
import { pivot } from "../neighborhood-joinery.mjs";
import { rail } from "../district-stonework.mjs";
import { ground } from "../neighborhood-east-joinery.mjs";
import { screenedGlass } from "../screened-glass.mjs";
import { arcade } from "./arcade.mjs";
import { flight, light } from "./joinery.mjs";
import { roofAt } from "./shed-parts.mjs";

const blue = 0x148feb,
  slate = 0x353844,
  sand = 0xd0c1ad,
  white = 0xf1eee7,
  black = 0x20232b,
  seal = 0x262326,
  stone = 0xa7a096,
  steel = 0x838586,
  oak = 0x765040,
  shadow = 0x393639;

export const massGable = {
  5134: {
    name: "896–898 Massachusetts Ave",
    address: "896 Massachusetts Ave",
    shopSources: "massachusetts-ave",
    bearing: 36.36,
    frontWidth: 34.4,
    minW: 2.1,
    minH: 4,
    floors: 2,
    kind: "wood",
    tone: sand,
    roof: 0x645951,
    requiresTerrain: true,
    seams: true,
    displayShape: levels,
    paint: storefront,
    exteriorNote:
      "City address points put 896 and 896-A in front of 898. The assessor view saved in 2019 shows the two shops, recessed doors and rear gable. A July 2024 photo shows the blue paint. The 2021 laser scan guides the stepped roofs. Hidden walls, stairs and the present shop fittings are estimates.",
  },
};
// Slopes in local feet, measured from the east shop corner. Keep
// the original eaves in plan. Intersect each pair to find its ridge.
const gables = [
  [0.62419, -0.00365, 14.58986, -0.62227, -0.01004, 60.72107],
  [0.58521, 0.00356, 7.36219, -0.59447, -0.00343, 51.17722],
  [0.62873, 0.00733, -5.50227, -0.67858, -0.01017, 44.59647],
];
function peak(i, y) {
  const [a, b, c, d, e, h] = gables[i];
  return (h - c + (e - b) * y) / (a - d);
}
function pitch(i, x, y) {
  const [a, b, c, d, e, h] = gables[i];
  return Math.min(a * x + b * y + c, d * x + e * y + h);
}
function deck(x, y) {
  return 13.941 - 0.002 * x - 0.0242 * y - 0.0116 * Math.max(0, y - 29);
}
// The hip stops at about x=46.8 in the scan. Set the illustrated
// cheek back seven inches so the two sash above and below line up.
// This moves only the display copy, never the collision ring.
const porchShift = 0.6;
const parapet = 17.59,
  lip = 14.98;
function levels(shape, size) {
  if (signature(shape) !== 1339036176) return shape;
  const v = Array.from(shape.vertices),
    index = [];
  const x0 = v[45 * 3],
    y0 = v[45 * 3 + 1],
    dx = v[47 * 3] - x0,
    dy = v[47 * 3 + 1] - y0,
    width = Math.hypot(dx, dy),
    u = dx / width,
    r = dy / width;
  function point(k, x, y, h) {
    v[3 * k] = x0 + u * x - r * y;
    v[3 * k + 1] = y0 + r * x + u * y;
    v[3 * k + 2] = size.base + h;
  }
  // Both registrations of each meeting line follow the same level.
  for (const [i, pairs] of [
    [0, [9, 10, 14, 17, 25, 27]],
    [1, [8, 11, 15, 55, 56, 58]],
    [2, [54, 57, 59, 64, 66, 67, 69, 71]],
  ]) {
    for (const k of pairs) {
      const a = v[3 * k] - x0,
        b = v[3 * k + 1] - y0;
      let x = u * a + r * b;
      const y = u * b - r * a;
      if ([10, 27, 15, 56, 57, 67].includes(k)) {
        const shift = peak(i, y) - x;
        x += shift;
        // Keep each moved ridge point in its surveyed end plane.
        v[3 * k] += shift * (u - (i === 0 ? 0.007 : 0.016) * r);
        v[3 * k + 1] += shift * (r + (i === 0 ? 0.007 : 0.016) * u);
      }
      v[3 * k + 2] = size.base + pitch(i, x, y);
    }
  }
  for (const k of [16, 18, 21, 29, 31, 32, 34, 36, 38, 40, 42, 46, 49]) {
    const a = v[k * 3] - x0,
      b = v[k * 3 + 1] - y0;
    v[k * 3 + 2] = size.base + deck(a * u + b * r, b * u - a * r);
  }
  for (const k of [28, 30, 33, 39, 41, 43]) v[3 * k + 2] = size.base + parapet;
  for (const k of [22, 26, 35, 37]) v[3 * k + 2] = size.base + lip;
  // Small hipped porch between the shop wall and the clapboards.
  for (const k of [0, 2, 4, 5]) v[3 * k + 2] = size.base + 11.79;
  for (const k of [1, 3]) v[3 * k + 2] = size.base + 13.65;
  for (const k of [4, 5, 24, 52]) {
    v[3 * k] -= porchShift * (u - 0.007 * r);
    v[3 * k + 1] -= porchShift * (r + 0.007 * u);
  }
  // The high parapet turns down six feet behind the street line
  // on the west too. Divide its outer face, inside face and cap.
  point(72, width, 6.33, parapet);
  point(73, width, 6.33, lip);
  point(74, 32.48, 6.33, parapet);
  point(75, 32.48, 6.33, lip);
  for (let i = 0; i < shape.index.length; i += 3) {
    if ([31, 32, 35, 36, 82, 83].includes(i / 3)) continue;
    index.push(shape.index[i], shape.index[i + 1], shape.index[i + 2]);
  }
  index.push(33, 32, 72, 72, 32, 73, 73, 32, 34, 73, 34, 35);
  index.push(37, 36, 38, 37, 38, 75, 75, 38, 74, 74, 38, 39);
  index.push(33, 72, 39, 72, 74, 39, 72, 73, 74, 73, 75, 74, 73, 35, 75, 35, 37, 75);
  return { ...shape, vertices: new Float32Array(v), index: new Uint32Array(index) };
}

// The two doors step back different distances. Close each jamb, soffit
// and threshold all the way to its own backing plane.
const market = [8.01, 13.43, 3.43],
  nextDoor = [21.71, 25.71, 1.32],
  lintel = 9.74;
function recess(f, p, [left, right, d], finish) {
  const w = right - left,
    x = (left + right) / 2;
  const y = Math.max(ground(f, left), ground(f, right), ground(f, x, -d)) + 0.045;
  p.box(x, y - 0.64, -d / 2 + 0.035, w + 0.04, 0.64, d + 0.19, stone);
  p.box(x, lintel - 0.125, -d / 2, w + 0.03, 0.15, d + 0.04, shadow);
  for (const a of [left, right]) p.box(a, y - 0.08, -d / 2, 0.14, lintel - y, d + 0.04, finish);
  p.box(x, y - 0.06, 0.084, w + 0.09, 0.06, 0.218, 0xc7bcae);
  return y;
}
function vent(f, p, x, y, z, w, h) {
  p.box(x, y, z, w, h, 0.106, slate);
  if (!f.fine) return;
  p.box(x, y + 0.071, z + 0.061, w - 0.151, h - 0.148, 0.061, black);
  const n = Math.round(h / 0.137);
  for (let i = 1; i < n; i++) p.box(x, y + (i * h) / n, z + 0.102, w - 0.12, 0.035, 0.05, steel);
}
function marketFront(f, p) {
  const [left, right, d] = market,
    y = recess(f, p, market, blue);
  // Display glass on both sides turns into the deep entrance.
  for (const [x, w] of [
    [4.74, 6.34],
    [16.84, 6.63],
  ]) {
    light(f, p, x, 2.51, w, 6.95, {
      kind: 2,
      frame: black,
      cols: x < left ? 2 : 1,
      rows: 2,
      split: 0.87,
      bar: 0.093,
    });
    p.box(x, 2.275, 0.168, w + 0.32, 0.202, 0.49, slate);
    vent(f, p, x, 0.77, 0.054, 1.93, 1.06);
  }
  for (const [a, sign] of [
    [left, 1],
    [right, -1],
  ]) {
    const side = pivot(p, a, -d / 2, (sign * Math.PI) / 2);
    light({ ...f, w: d }, pivot(side, -d / 2, 0, 0), d / 2, 2.51, d - 0.43, 6.95, {
      frame: black,
      kind: 2,
      rows: 2,
      split: 0.87,
      z: 0.137,
    });
    p.box(a + sign * 0.073, 2.275, -d / 2, 0.29, 0.202, d + 0.14, slate);
    if (f.fine) vent(f, side, 0, 0.77, 0.126, 1.46, 1.03);
  }
  const x = 10.57;
  p.box(x, y, -d + 0.095, 4.84, 9.58 - y, 0.182, black);
  light(f, p, x, 1.04, 2.48, 5.83, { frame: slate, kind: 3, z: -d + 0.393 });
  light(f, p, x, 7.68, 3.06, 1.55, { frame: black, kind: 1, z: -d + 0.369 });
  if (f.fine) p.sign(x, 7.045, -d + 0.208, 1.07, 0.407, "896", black, white);
  p.box(x, y + 0.04, -d + 0.221, 2.83, 0.32, 0.102, steel);
  p.box(x - 1.047, 3.34, -d + 0.577, 0.092, 0.95, 0.163, steel);
  // Flat black roller housing and two short end cheeks.
  p.box(10.66, 9.57, 0.423, 19.95, 1.598, 1.013, black);
  p.box(10.66, 9.51, 0.913, 19.89, 0.135, 0.187, slate);
  for (const a of [0.843, 20.477]) p.box(a, y - 0.25, 0.214, 0.259, 9.86 - y, 0.47, black);
}
function blueShop(f, p) {
  const x = 23.71,
    d = nextDoor[2],
    y = recess(f, p, nextDoor, seal);
  p.box(x, y, -d + 0.122, 3.84, 9.55 - y, 0.231, seal);
  p.box(x, y + 0.022, -d + 0.234, 3.18, 7.5 - y, 0.158, oak);
  light(f, p, x, 1.986, 1.77, 4.89, { kind: 3, frame: oak, z: -d + 0.51 });
  p.box(x, y + 0.065, -d + 0.344, 2.73, 0.812, 0.085, steel);
  p.box(x, 1.429, -d + 0.357, 0.837, 0.18, 0.146, black);
  p.box(x + 1.217, 3.456, -d + 0.451, 0.119, 0.726, 0.164, seal);
  if (f.fine) p.sign(x, 6.464, -d + 0.568, 1.046, 0.34, "896A", 0xe7d4b6, seal);
  // The box above the oak door fills the transom, between the returns.
  p.box(x, 7.49, -0.533, 2.59, 2.039, 1.61, white);
  p.box(x, 7.709, 0.286, 2.43, 1.724, 0.065, black);
  if (f.fine) for (let i = 1; i < 15; i++) p.box(x, 7.71 + i * 0.113, 0.331, 2.44, 0.038, 0.051, steel);
  for (const a of [-0.606, 0, 0.606]) p.box(x + a, 7.695, 0.356, 0.064, 1.765, 0.084, white);
  const mid = 29.345;
  light(f, p, mid, 4.794, 7.033, 2.575, { frame: steel, kind: 2, z: 0.174 });
  light(f, p, mid, 7.568, 7.033, 2.074, { frame: slate, kind: screenedGlass, z: 0.183, cols: 3, bar: 0.056 });
  for (const [i, c] of [0x5496cc, 0x202937, 0x283a56].entries())
    p.box(mid + (i - 1) * 2.396, 2.51, 0.081, 2.371, 2.121, 0.179, c);
  for (const b of [2.431, 4.614, 7.371]) p.box(mid, b, 0.143, 7.247, 0.107, 0.299, steel);
  vent(f, p, mid, 0.694, 0.043, 2.051, 1.24);
}
function shopStreet(f, p) {
  f.kind = "painted brick";
  f.tone = blue;
  // The mapped sidewalk stops 1.28 to 2.8 ft short of the shop.
  p.apron(
    [
      [-0.02, -0.04],
      [f.w, -0.04],
      [f.w, 1.364],
      [5.38, 2.894],
      [0.01, 2.402],
    ],
    0xcecbc6,
  );
  f.recess = arcade(f, lintel, [
    [-Infinity, market[0], 0],
    market,
    [market[1], nextDoor[0], 0],
    nextDoor,
    [nextDoor[1], Infinity, 0],
  ]);
  marketFront(f, p);
  blueShop(f, p);
  // Three projecting brick courses. Chamfer the lower return to keep
  // the shadow continuous when the underside is less than one pixel.
  for (const y of [10.739, 12.64, 15.42]) {
    const course = (x) => [
      [x, y - 0.076, -0.014],
      [x, y + 0.028, 0.141],
      [x, y + 0.227, 0.141],
      [x, y + 0.227, -0.014],
    ];
    const left = course(0),
      right = course(f.w);
    for (let i = 0; i < 3; i++)
      p.form(
        [left[i], right[i], right[i + 1], left[i + 1]],
        0,
        i === 0 ? 0x2fa4ee : 0x1a87d5,
        i === 1 ? "wall" : "plan",
      );
    for (const end of [left, right]) p.form(end, 0, blue, "side");
  }
  p.box(f.w / 2, f.h - 0.155, 0.031, f.w + 0.11, 0.226, 0.481, slate);
  // Double-sided projecting box visible in both orthos. Omit old
  // lettering from the earlier assessor image.
  for (const y of [13.83, 16.03]) {
    p.box(10.25, y - 0.25, 0.087, 0.46, 0.678, 0.197, seal);
    p.box(10.25, y, 1.98, 0.123, 0.145, 4.08, slate);
  }
  p.box(10.25, 12.99, 5.448, 0.586, 3.897, 4.42, 0xbcbcb5);
  for (const side of [-1, 1]) p.box(10.25 + side * 0.312, 13.132, 5.448, 0.087, 3.61, 4.145, 0x243644);
}

// 898 is reached by the long narrow walk round the west end of the
// blue wall. Its two sidelights have separate, small panes of glass.
function porch(f, p) {
  const x = 5.816,
    top = 2.65;
  const stepGround = ground(f, x, 0) - 0.65;
  p.apron(
    [
      [3.9, 2.49],
      [7.82, 2.49],
      [7.55, 22.991],
      [3.72, 23.218],
    ],
    0xb4ae9e,
  );
  p.box(x, stepGround, 1.23, 4.91, top - stepGround - 0.328, 2.64, stone);
  p.box(x, top - 0.331, 1.29, 5.07, 0.331, 2.72, 0xbdb8ad);
  flight(f, p, x, 4.11, top, 6.49, 4, stone, 2.58, [x - 1.914, x + 1.914]);
  for (const a of [x - 1.914, x + 1.914]) {
    p.box(a, top + 2.601, 1.655, 0.126, 0.13, 1.938, slate);
    p.box(a, top - 0.11, 0.723, 0.115, 2.783, 0.12, slate);
  }
  p.box(x, top, 0.088, 3.27, 7.58, 0.231, white);
  p.box(x, top + 0.12, 0.193, 2.982, 7.14, 0.161, 0xedeae4);
  light(f, p, x, 4.756, 2.333, 4.91, {
    frame: white,
    kind: 3,
    seed: 0.93,
    rows: 2,
    split: 0.372,
    bar: 0.216,
    z: 0.45,
  });
  p.box(x + 1.337, 5.5, 0.392, 0.127, 0.519, 0.208, seal);
  if (f.fine) {
    p.box(x, top + 0.357, 0.284, 2.17, 1.4, 0.111, 0xc6c0b7);
    p.box(x, top + 0.441, 0.352, 1.991, 1.209, 0.071, white);
  }
  for (const a of [2.946, 8.963]) {
    p.box(a, 4.744, 0.079, 2.556, 5.368, 0.194, white);
    light(f, p, a, 5.018, 1.96, 4.531, {
      kind: 0,
      frame: white,
      cols: 3,
      rows: 4,
      bar: 0.069,
      z: 0.36,
      sill: white,
    });
  }
  for (const a of [0.198, f.w - 0.198]) {
    p.box(a, stepGround, 0.132, 0.422, 11.19 - stepGround, 0.335, white);
    p.box(a, 10.432, 0.196, 0.535, 0.507, 0.49, white);
  }
  p.box(f.w / 2, 10.798, 0.239, f.w + 0.44, 0.541, 0.699, white);
  p.box(f.w / 2, 11.337, 0.31, f.w + 1, 0.328, 0.943, 0xd5d4cc);
  p.box(f.w / 2, 11.659, 0.327, f.w + 1.13, 0.132, 1.045, slate);
  // The gutter turns toward the right sidelight, inside the corner.
  p.column(10.285, 0.13, 0.302, 0.202, 10.195, white);
  rail(p, 10.285, 10.29, 10.936, 11.064, 0.307, 0.207, 0.197, white);
}
function sash(f, p, x, y) {
  p.box(x, y - 0.371, 0.043, 3.429, 5.916, 0.173, white);
  light(f, p, x, y, 2.623, 5.104, { frame: white, rows: 2, bar: 0.124, kind: 0, z: 0.311, sill: white });
  p.box(x, y + 5.461, 0.139, 3.584, 0.117, 0.393, white);
}
// The photographed gable spans three adjacent wall registrations.
// All dimensions below refer to a single station line from the shop.
function gable(f, pen) {
  const p = pivot(pen, -47.414 + porchShift, 0, 0),
    wall = { ...f, w: 61.857 };
  for (const x of [48.66, 56.19]) sash(wall, p, x, 5.731);
  for (const x of [42.21, 48.66, 56.19]) sash(wall, p, x, 15.421);
  sash(wall, p, 42.21, 24.967);
  p.box(61.663, -0.5, 0.086, 0.422, 22.31, 0.208, white);
  // A return visible at the edge of the photograph of 900. The elbow
  // stands clear of the corner board and joins the gutter down the side.
  p.column(61.896, -1.98, 0.197, 0.284, 22.684, 0xc5c4b8);
  rail(p, 61.89, 20.675, 62.407, 21.24, 0.197, 0.278, 0.278, white);
  p.column(62.394, 21.138, 0.197, 0.302, 0.641, white);
  if (f.fine) for (const level of [2.77, 10.83, 20.132]) p.box(61.896, level, 0.123, 0.325, 0.115, 0.464, steel);
  // White rake boards and louver, with a short shadow under the eaves.
  for (const [a, b, c, d] of [
    [12.71, 22.42, 36.863, 37.495],
    [36.863, 37.495, 62.364, 21.62],
  ]) {
    rail(p, a, b - 0.244, c, d - 0.244, 0.303, 0.448, 0.873, 0xd6d3cc);
    rail(p, a, b - 0.211, c, d - 0.211, 0.738, 0.676, 0.178, white);
    rail(p, a, b + 0.121, c, d + 0.121, 0.411, 0.144, 0.94, slate);
  }
  p.box(36.863, 33.856, 0.075, 1.212, 1.752, 0.214, white);
  p.box(36.863, 33.966, 0.184, 1.028, 1.531, 0.117, shadow);
  for (let i = 0; i < 9; i++) p.box(36.863, 34.01 + i * 0.166, 0.261, 1.049, 0.094, 0.134, white);
  // The upper door has a transom and a shallow iron landing.
  p.box(34.632, 24.396, 0.094, 3.595, 6.118, 0.19, white);
  light(wall, p, 34.632, 25.071, 2.658, 5.001, {
    frame: white,
    kind: 3,
    seed: 0.878,
    rows: 2,
    split: 0.828,
    bar: 0.196,
    z: 0.371,
  });
  p.box(33.483, 27.04, 0.512, 0.103, 0.617, 0.196, black);
  const start = 30.917,
    end = 36.615,
    mid = (start + end) / 2;
  p.box(mid, 24.045, 1.225, end - start, 0.367, 2.567, black);
  for (const a of [start + 0.175, end - 0.175]) {
    const side = pivot(p, a, 0, -Math.PI / 2);
    rail(side, 0.018, 21.97, 2.17, 24.189, 0, 0.18, 0.17, black);
    p.box(a, 27.374, 1.16, 0.106, 0.092, 2.321, black);
    if (f.fine) for (let i = 1; i < 5; i++) p.box(a, 24.421, i * 0.433, 0.069, 2.976, 0.068, slate);
  }
  for (const y of [24.884, 27.054, 27.387]) p.box(mid, y, 2.218, end - start, 0.082, 0.132, black);
  for (let i = 0; i <= 12; i++) p.box(start + (i / 12) * (end - start), 24.441, 2.217, 0.062, 3.022, 0.067, black);
}

// Both the small round vents and the two capped stacks survive in
// 2023 and 2026. Start below the low corner of each pitched cut.
function roofDetails(f, p) {
  if (!f.roof?.length) return;
  const at = roofAt(f);
  for (const [x, y, w, d, top, color] of [
    [14.95, 51.56, 2.43, 3.65, 29.15, 0xd2cbbb],
    [58.67, 38.27, 2.2, 2.69, 34.55, 0x844f3e],
  ]) {
    const low = Math.min(...[-1, 1].flatMap((i) => [-1, 1].map((j) => at(x + (i * w) / 2, y + (j * d) / 2))));
    if (!Number.isFinite(low) || low > top - 0.577) continue;
    if (x > 50) {
      // A brick chimney with open exhaust below the slab cap.
      p.box(x, low - 0.13, -y, w, top - low - 1.103, d, color);
      p.box(x, top - 1.255, -y, w + 0.056, 0.22, d + 0.066, color);
      p.box(x, top - 1.055, -y, w - 0.38, 0.846, d - 0.367, seal);
      for (const a of [-1, 1])
        for (const b of [-1, 1])
          p.box(x + a * (w / 2 - 0.222), top - 1.113, -y + b * (d / 2 - 0.244), 0.523, 0.936, 0.586, color);
      p.box(x, top - 0.247, -y, w + 0.291, 0.257, d + 0.34, slate);
      continue;
    }
    p.box(x, low - 0.13, -y, w, top - low - 0.398, d, color);
    p.box(x, top - 0.576, -y, w + 0.215, 0.378, d + 0.24, color);
    p.box(x, top - 0.211, -y, w + 0.251, 0.211, d + 0.264, stone);
    p.box(x, top, -y, w - 0.503, 0.079, d - 0.412, slate);
  }
  for (const [x, y] of [
    [34.98, 56.5],
    [38.49, 56.5],
    [38.67, 32.57],
  ]) {
    const z = at(x, y);
    if (!Number.isFinite(z)) continue;
    p.column(x, z - 0.56, -y, 1.104, 1.314, steel);
    p.column(x, z + 0.751, -y, 1.401, 0.143, white);
  }
  // A white membrane over the single-storey shop ends at the house.
  for (const tri of f.roof) {
    const pts = tri.map(([x, y, h]) => [
      (x - f.X) * f.u + (y - f.Y) * f.v,
      h + 0.072,
      (x - f.X) * f.v - (y - f.Y) * f.u,
    ]);
    if (pts.every(([x, h]) => x < 34.5 && h < 14.11)) p.form(pts, 0, 0xd8d7cb, "plan");
  }
}
function storefront(f, p) {
  const match = (w) => !f.base && Math.abs(f.w - w) < 0.034;
  if (f.front) {
    shopStreet(f, p);
    roofDetails(f, p);
  } else if (match(11.746 - porchShift)) porch(f, p);
  else if (match(14.443 + porchShift)) gable(f, p);
  else if (match(34.953)) {
    p.box(f.w / 2, 21.45, 0.413, f.w + 0.35, 0.263, 0.72, 0xd9d5c9, -0.006);
    p.box(f.w / 2, 21.693, 0.634, f.w + 0.435, 0.189, 0.356, slate, -0.006);
  } else if (match(6.33) || match(22.26) || match(59.19) || match(2.202) || match(12.29)) {
    f.kind = match(6.33) || match(22.26) ? "painted brick" : "brick";
    f.tone = f.kind === "brick" ? 0xb5a683 : blue;
    if (match(6.33) || match(22.26)) p.box(f.w / 2, f.h - 0.17, 0.021, f.w + 0.04, 0.241, 0.412, slate);
  } else if ([35.58, 35.85, 16.45, 18.87, 10.1, 8.7].some(match)) {
    // These unphotographed rear rooms keep the ordinary residential
    // sash treatment. Do not carry it onto either end of the shop.
    return false;
  }
  return true;
}
