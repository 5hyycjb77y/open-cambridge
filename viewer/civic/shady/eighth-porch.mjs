// The porch at 508 is longer than the short projecting face in the
// mesh. Its south end shelters a separate side door. Y here is local
// to that face, which starts 0.468 ft above the model base.
import { glazing } from "../glazing.mjs";
import { blend } from "../ramp-rails.mjs";
import { rail } from "../../district-stonework.mjs";
import { pivot } from "../../neighborhood-joinery.mjs";

const clay = 0xb1735b,
  stone = 0xc3bcb1,
  sill = 0xd9d4ca,
  cream = 0xd1c7b5,
  zinc = 0x949392,
  wood = 0xbb7940,
  iron = 0x5b554a;
const ground = (f, x, z) => (f.rise?.(x, z) ?? 0) - f.base + 0.389;
const landing = (f) => (f.rise ? 4.29 : 1.19);

function approach(f, p, level) {
  // The paving drops from the granite lip to the brick. Bring both
  // edges down to their own terrain heights, even on the coarse mesh.
  const left = -1.45,
    right = 18.87,
    end = 16.95,
    ramp = 7.08;
  // Keep a strip of landing outside the City's mapped canopy. The
  // collision edge stays two feet beyond the outline of its roof.
  const depth = ramp + 1.89,
    mid = (ramp - 1.89) / 2;
  const surface = (x, z) => blend(level, ground(f, x, end), (z - ramp) / (end - ramp));
  f.walkLevel = (x, z) => {
    if (x >= left && x <= right && z >= -1.89 && z <= end) return f.base + surface(x, z);
    if (x >= -24.11 && x <= -19.41 && z >= -1.89 && z <= 5.49) {
      return f.base + blend(level, ground(f, -21.761, 5.49), (z - 1.814) / 3.676);
    }
  };
  const columns = [left, 0.42, 5.19, 9.43, 13.67, 17.12, right];
  for (let j = 1; j < columns.length; j++) {
    const a = columns[j - 1],
      b = columns[j];
    p.box((a + b) / 2, level - 0.52, mid, b - a, 0.52, depth, stone);
    for (const [c, d] of [
      [-1.89, ramp],
      [ramp, 10.9],
      [10.9, end],
    ]) {
      const u = [a, surface(a, c), c],
        v = [a, surface(a, d), d],
        w = [b, surface(b, d), d],
        t = [b, surface(b, c), c];
      if (c >= ramp) p.form([u, v, w, t], 0, j === 1 || j === 6 ? sill : stone, "plan");
      if (j === 1 || j === 6) {
        const [l, h] = j === 1 ? [u, v] : [t, w];
        p.form([l, h, [h[0], -0.95, d], [l[0], -0.95, c]], 0, 0x918879, "side");
      }
    }
  }
  // End faces seen below the granite. Thin joints stop short of the ramp.
  p.box(8.71, -0.75, mid, 20.288, level + 0.41, depth - 0.06, 0xa39a8c);
  for (const x of [left, right]) {
    const dir = x === left ? -1 : 1;
    for (let i = 0; i < 4; i++)
      p.box(x + dir * 0.021, level - 0.265 * (i + 1), mid, 0.078, 0.222, depth - 0.076, 0x9b9289);
    p.box(x + dir * 0.044, level - 0.196, mid, 0.338, 0.19, depth - 0.062, sill);
  }
  for (const x of columns.slice(1, -1)) p.box(x, level - 0.021, mid, 0.023, 0.028, depth - 0.034, 0x807971);
  const merlot = 0x603833,
    low = ground(f, -21.761, 5.49);
  p.box(-21.76, -0.525, -0.034, 4.71, level + 0.525, 3.714, stone);
  for (let i = 0; i < 3; i++) {
    const y = blend(level, low, (i + 1) / 4);
    p.box(-21.76, -0.545, 2.429 + i * 1.225, 4.71, y + 0.545, 1.237, merlot);
    p.box(-21.76, y - 0.083, 2.49 + i * 1.225, 4.766, 0.094, 1.281, 0x764840);
  }
  for (const x of [-24.06, -19.46]) {
    const side = pivot(p, x, 0, -Math.PI / 2);
    for (const z of [0.073, 1.815, 5.427])
      side.box(z, -0.455, 0, 0.173, (z > 4 ? low : level) + 3.441, 0.173, merlot);
    rail(side, -1.716, level + 2.9, 1.83, level + 2.9, 0, 0.128, 0.22, merlot);
    rail(side, 1.81, level + 2.9, 5.45, low + 2.9, 0, 0.128, 0.22, merlot);
  }
  // Joint lines run all the way down the slope. Each is draped in
  // the same two sections as the stone under it.
  if (f.fine)
    for (const x of columns.slice(1, -1)) {
      const edge = (x, z) => [x, surface(x, z) + 0.008, z];
      for (const [a, b] of [
        [ramp, 10.9],
        [10.9, end],
      ]) {
        p.form(
          [edge(x - 0.016, a), edge(x + 0.016, a), edge(x + 0.016, b), edge(x - 0.016, b)],
          0,
          0x918679,
          "plan",
        );
      }
    }
  // Match the two endpoints of the paving at Grade VI in this wall
  // frame. Wrap around the trees to either side of the entrance.
  p.apron(
    [
      [-29.12, -2.37],
      [-23.39, -1.58],
      [-1.45, -1.59],
      [-1.45, 16.89],
      [18.87, 16.89],
      [18.87, -1.58],
      [28.56, -1.58],
      [27.479, 4.512],
      [19.368, 4.455],
      [19.271, 33.069],
      [13.14, 33.01],
      [13.11, 30.05],
      [6.6, 33.41],
      [1.73, 38.57],
      [-3.22, 37.13],
      [-7.56, 37.01],
      [-12.38, 38.23],
      [-15.76, 42.41],
      [-27.76, 41.32],
      [-29.92, 32.47],
      [-29.38, 16.44],
      [-23.71, 17.02],
      [-23.62, 20.04],
      [-10.29, 20.15],
      [-10.32, 10.15],
      [-21.28, 10.15],
      [-23.7, 15.93],
      [-29.16, 15.23],
    ],
    clay,
    true,
    "brick",
  );
  p.apron(
    [
      [-23.39, 10.4],
      [-10.63, 10.4],
      [-10.63, 19.79],
      [-23.4, 19.79],
    ],
    0x69533d,
    true,
    "bed",
  );
  for (const [x, z, w] of [
    [13.36, 25.98, 1.71],
    [5.034, 22.04, 1.71],
    [5.008, 29.87, 1.71],
    [-3.732, 25.94, 1.71],
    [-3.663, 18.13, 1.71],
    [-11.91, 29.78, 3.47],
    [-19.29, 24, 1.71],
  ]) {
    p.box(x, ground(f, x, z) - 0.106, z, w, 0.157, w, sill);
  }
}

function canopy(p) {
  const first = -10.74,
    end = 28.07,
    back = -2.03,
    front = 4.27;
  const edge = (x, z, h = 0) => [x, 14.626 - z * 0.132 + h, z];
  const a = edge(first, back),
    b = edge(first, front),
    c = edge(end, front),
    d = edge(end, back);
  p.form([a, b, c, d], 0, 0x929492, "plan");
  p.form(
    [edge(first, back, -0.28), edge(end, back, -0.28), edge(end, front, -0.28), edge(first, front, -0.28)],
    0,
    0xbcb5a9,
    "plan",
  );
  for (const x of [first, end])
    p.form([edge(x, back), edge(x, front), edge(x, front, -0.32), edge(x, back, -0.32)], 0, zinc, "side");
  p.box((first + end) / 2, 13.728, front, end - first + 0.268, 0.361, 0.215, zinc);
  p.box((first + end) / 2, 13.81, front + 0.087, end - first + 0.282, 0.069, 0.152, cream);
  for (let i = 0; i <= 16; i++) {
    const q = pivot(p, first + ((end - first) * i) / 16, 0, -Math.PI / 2);
    rail(q, back, 14.536, front, 13.691, 0, 0.091, 0.079, 0x8d857a);
  }
  // Beam and square timber posts seen in the school's courtyard view.
  p.box(8.66, 13.003, 3.38, 38.052, 0.868, 0.588, wood);
  for (const x of [-9.94, 0.067, 17.47, 27.64]) {
    p.box(x, -0.18, 3.39, 0.541, 13.215, 0.558, wood);
    p.box(x - 0.194, 12.777, 3.39, 0.986, 0.23, 0.632, 0xa4602b);
  }
}

function bank(f, p, y) {
  const z = -1.42;
  p.box(9.29, y - 0.048, z - 0.324, 13.45, 9.518, 0.268, cream);
  for (let j = 0; j < 4; j++) {
    const x = 9.29 + (j - 1.5) * 3.231;
    glazing(f, p, x, y + 0.61, 2.472, 6.628, { z, bar: 0.225, tint: cream, kind: j === 1 || j === 2 ? 3 : 1 });
    glazing(f, p, x, y + 7.995, 2.472, 1.191, { z, bar: 0.266, tint: cream, kind: 4 });
  }
  for (const x of [8.912, 9.665]) {
    p.box(x, y + 2.611, z + 0.236, 0.085, 1.643, 0.167, iron);
    for (const h of [2.739, 4.05]) p.box(x, y + h, z + 0.106, 0.117, 0.093, 0.321, iron);
  }
  p.box(9.29, y - 0.052, z, 12.956, 0.093, 0.518, zinc);
}

// The two narrower side doors are set into the wall beyond the posts.
function flank(f, p, x) {
  const y = ground(f, x, -0.9);
  p.box(x, y - 0.071, -1.71, 3.76, 8.215, 0.31, cream);
  glazing(f, p, x, y + 1.02, 2.631, 6.48, { z: -1.493, tint: cream, kind: 3, bar: 0.235 });
  p.box(x, y + 3.251, -1.26, 2.883, 0.157, 0.175, iron);
  p.box(x, y - 0.137, -1.266, 3.793, 0.195, 1.18, stone);
}

export function porch(f, p) {
  const level = landing(f);
  f.recess = 1.879;
  approach(f, p, level);
  canopy(p);
  bank(f, p, level);
  for (const x of [-5.18, 21.82]) flank(f, p, x);
  for (const x of [25.35, 27.9])
    glazing(f, p, x, 6.18, 1.891, 4.32, { z: -1.526, tint: cream, bar: 0.179, rows: 2 });
  // The upper classroom sets back over the door bank. Close the gap
  // beneath its windows down to the sloping top of the canopy.
  p.box(9.282, 14.77, -1.835, 13.94, 0.658, 5.422, 0xada598);
  p.box(14.433, 14.658, -0.086, 28.91, 0.954, 0.234, 0xb7afa0);
  for (let i = 1; i <= 11; i++) p.box(2.407 * i, 14.692, 0.122, 0.059, 0.751, 0.264, zinc);
}
// In the shorter wall's own frame, next to the projecting bay.
export function sideEntrance(f, p) {
  const y = landing(f),
    x = 2.49;
  p.box(x, y - 0.07, 0.181, 4.63, 8.536, 0.43, 0x9d9b90);
  glazing(f, p, x, y + 0.657, 2.781, 6.87, { z: 0.451, tint: zinc, bar: 0.208, kind: 3 });
  p.box(x, y + 2.84, 0.689, 3.04, 0.146, 0.142, iron);
  p.box(x - 1.243, y + 2.02, 0.764, 0.096, 1.476, 0.146, iron);
  if (f.dist < 167) {
    const q = pivot(p, 4.636, 1.951, -Math.PI / 2);
    q.box(0, y + 7.3, 0, 3.773, 1.002, 0.131, 0x7b8128);
    for (const d of [-1, 1])
      q.sign(0, y + 7.323, d * 0.092, 3.703, 0.941, "Grade Eight  508", null, 0xfff9e5, d < 0 ? Math.PI : 0);
  }
}
