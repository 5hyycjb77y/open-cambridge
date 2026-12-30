// The front path forks toward Camelia Avenue and south along the
// lawn. The narrow route turns a right angle up to the left of the door.
import { blend, guard } from "./ramp-rails.mjs";
import { arc } from "../district-stonework.mjs";
import { pivot } from "../neighborhood-joinery.mjs";

const floor = 0xc6bba8,
  trim = 0xb3a792,
  rail = 0x373a37;
const path = 0xe1d4bc;

function lawn(f, p, ground) {
  // Stop at the edge of the City sidewalk. The east and west legs meet
  // the ramp and the pavement around the bike hoops in a single ring.
  p.apron(
    [
      [-173.5, 44.41],
      [-140.3, 15.33],
      [-129.92, 6.63],
      [-131.01, 9.14],
      [-130.27, 11.18],
      [-128.16, 11.69],
      [-122.46, 10.36],
      [-109.41, 9.84],
      [-89.25, 10.47],
      [-86.04, 9.16],
      [-84.93, 6.47],
      [-85.53, -41.79],
      [-84.55, -44.05],
      [-81.17, -45.12],
      [-67.42, -45.61],
      [-67.34, -42.96],
      [-79.1, -42.61],
      [-80.61, -41.54],
      [-79.67, 10.35],
      [-73.1, 10.66],
      [-60.42, 13.18],
      [-4.41, 28.24],
      [-1, 28.59],
      [0.189, 25.33],
      [0.189, 19.36],
      [5.34, 19.36],
      [5.34, 24.29],
      [6.54, 27.11],
      [10.12, 29.73],
      [13.15, 29.94],
      [15.2, 22.36],
      [15.2, 4.63],
      [33.46, 4.63],
      [31.84, 10.72],
      [26.38, 26.49],
      [26.08, 29.57],
      [31.96, 34.17],
      [31.22, 43.18],
      [64.222, 82.473],
      [57.315, 90.47],
      [43.12, 69.02],
      [24.29, 51.39],
      [17.48, 46.39],
      [14.27, 45.07],
      [12.13, 46.56],
      [1.32, 75.63],
      [-11.19, 99.1],
      [-22.8, 114.98],
      [-25.72, 121.26],
      [-29.86, 135.56],
      [-33.79, 133.58],
      [-29.96, 119.22],
      [-27.48, 113.67],
      [-15.5, 96.84],
      [-2.97, 73.99],
      [8.97, 44.18],
      [7.21, 40.6],
      [-61.07, 21.58],
      [-72.46, 18.98],
      [-92.49, 18.19],
      [-115.22, 18.29],
      [-124.81, 19.54],
      [-130.37, 21.6],
      [-135.93, 25.11],
      [-157.23, 41.34],
      [-166.47, 47.1],
      [-172.11, 49.14],
      [-174.43, 47.03],
    ],
    path,
  );
  p.apron(
    [
      [5.34, 5.48],
      [15.2, 5.48],
      [15.2, 22.36],
      [13.15, 29.94],
      [10.12, 29.73],
      [6.54, 27.11],
      [5.34, 24.29],
    ],
    0x96775e,
  );
  // Small galvanized loops visible in the hospital photograph. These are
  // illustrative and do not add features to the City's rack inventory.
  if (f.dist > 192) return;
  for (let j = 0; j < 5; j++) {
    const z = 14.36 + 3.02 * j,
      x = 18.9 - 0.11 * (z - 14);
    const q = pivot(p, x, z, 0.103, ground(x, z));
    const d = 1.24;
    for (const a of [-d, d]) q.box(a, -0.139, 0, 0.128, 1.934, 0.126, rail);
    const pts = arc(0, 1.763, d, 0.977, 10);
    for (let k = 1; k < pts.length; k++) {
      const [a, b] = pts[k - 1],
        [c, h] = pts[k];
      q.box(
        (a + c) / 2,
        (b + h - 0.135) / 2,
        0,
        Math.hypot(c - a, h - b) + 0.02,
        0.134,
        0.122,
        rail,
        Math.atan2(h - b, c - a),
      );
    }
  }
  for (const [x, z] of [
    [7, 16.2],
    [35.11, 47.11],
  ]) {
    const y = ground(x, z);
    p.column(x, y - 0.176, z, 0.237, 8.91, 0x867f74);
    p.column(x, y + 8.45, z, 0.858, 1.665, 0xe6e6db);
    p.column(x, y + 10.07, z, 1.528, 0.159, 0x837e70);
  }
}

export function approach(f, p) {
  const ground = (x, z) => (f.rise?.(x, z) ?? 0) + 0.374;
  const y = f.rise ? 7.111 : 2.16,
    turn = f.rise ? 6.39 : 1.447;
  const left = 0.189,
    right = 5.34,
    start = 15.2,
    front = 5.48,
    end = 19.36;
  const axis = 23.96,
    edge = 7.54,
    toe = 12.53;
  const foot = ground(axis, toe);
  const east = (x) => blend(turn, y, (x - right) / (start - right));
  const south = (x, z) => blend(turn, ground(x, end), (z - front) / (end - front));
  f.walkLevel = (x, z) => {
    if (x >= left && x <= right && z >= 0 && z <= end) return south(x, z);
    if (x > right && x < start && z >= 0 && z <= front) return east(x);
    if (x >= start && x <= 31.36 && z >= 0 && z <= front) return y;
    if (Math.abs(x - axis) <= 5.59 && z >= front && z <= toe) return blend(y, foot, (z - edge) / (toe - edge));
  };
  const plinth = (a, b, c, d, h) => p.box((a + c) / 2, -0.44, (b + d) / 2, c - a, h + 0.44, d - b, floor);
  plinth(left, 0, right, front, turn);
  plinth(start, 0, 31.36, front, y);
  plinth(axis - 5.59, front, axis + 5.59, edge, y);
  function slope(a, b, c, d) {
    const corners = [a, b, c, d];
    p.form(corners, 0, floor, "plan");
    for (const [u, v] of [
      [a, b],
      [c, d],
    ]) {
      p.form([u, v, [v[0], -0.44, v[2]], [u[0], -0.44, u[2]]], 0, trim, u[0] === v[0] ? "side" : "wall");
    }
  }
  slope([right, turn, 0], [start, y, 0], [start, y, front], [right, turn, front]);
  const l = ground(left, end),
    r = ground(right, end);
  slope([left, turn, front], [left, l, end], [right, r, end], [right, turn, front]);
  guard(p, left, 0.11, left, front, turn, turn);
  guard(p, left, front, left, end, turn, l);
  guard(p, right, front, right, end, turn, r);
  guard(p, right, front, start, front, turn, y);
  guard(p, start, front, axis - 5.58, front, y, y);
  guard(p, axis + 5.58, front, 31.36, front, y, y);
  const n = 4,
    step = (toe - edge) / n;
  for (let i = 0; i < n; i++) {
    const level = blend(y, foot, (i + 1) / (n + 1)),
      z = edge + i * step;
    plinth(axis - 5.59, z, axis + 5.59, z + step, level);
    p.box(axis, level - 0.14, z + 0.5 * step + 0.05, 11.231, 0.151, step + 0.092, trim);
  }
  for (const a of [-5.4, 5.4]) {
    guard(p, axis + a, front, axis + a, edge, y, y);
    guard(p, axis + a, edge, axis + a, toe, y, foot);
  }
  lawn(f, p, ground);
  return y;
}
