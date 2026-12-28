// 40 Smith Place. The projecting entrance shows up in the laser returns
// and both later flights. The mesh predates the vestibule and curb ramp.
import { rail } from "../district-stonework.mjs";
import { door, ground } from "../neighborhood-east-joinery.mjs";
import { pivot } from "../neighborhood-joinery.mjs";
import { arcade } from "./arcade.mjs";
import { band, facing, flight, light } from "./joinery.mjs";
import { shrub, surface } from "./shed-parts.mjs";

export const smithLobby = {
  12612: {
    bearing: 189,
    frontWidth: 123.15,
    minW: 1.5,
    minH: 5,
    groundSection: true,
    groundInset: 34,
    tone: 0xe8e6df,
    kind: "concrete",
    floors: 1,
    use: "office",
    paint: offices,
    exteriorNote:
      "The glass entrance and ramp follow the later views of the Smith Place side. The building also fronts Wilson Road and Moulton Street.",
  },
};

const dark = 0x313535,
  trim = 0x555b5d,
  stone = 0xb8b2a5,
  chalk = 0xe3e2dc;
const floor = 0.67,
  front = 10.64,
  landing = 15.31,
  left = 105.83,
  center = 112.65;

function vestibule(f, p) {
  // Hold the lintel above the transom. A lower tray sits inside the
  // raised rim, with the two solid cheeks running back to the old wall.
  const span = (center - left) * 2;
  p.box(center, -1.45, landing / 2, span, 1.45 + floor, landing, stone);
  p.box(center, floor, front / 2, span - 0.24, 13.44 - floor, front - 0.19, dark);
  p.box(center, 13.44, front / 2, span, 0.81, front, 0xa4a29b);
  p.box(center, 13.42, front - 0.12, span + 0.13, 2.47, 0.37, chalk);
  p.box(center, 15.86, front - 0.12, span + 0.28, 0.17, 0.52, trim);
  for (const side of [-1, 1]) {
    const x = center + side * (span / 2 - 0.15);
    p.box(x, floor, front / 2, 0.35, 15.89 - floor, front, chalk);
    p.box(x, 15.86, front / 2, 0.51, 0.17, front, trim);
    p.box(x - side * 0.24, floor, front, 0.71, 12.79, 0.37, 0xc9c7bf);
  }
  const q = pivot(p, 0, front - 0.17, 0);
  door(f, q, center, 6.37, 8.27, dark, 0.24, floor + 0.14);
  light(f, q, center, 9.39, 6.26, 3.91, { frame: dark, cols: 2, z: 0.363 });
  for (const side of [-1, 1])
    light(f, q, center + side * 4.58, 1.04, 2.47, 12.28, { frame: dark, rows: 2, split: 0.671, z: 0.353 });
  if (f.fine) {
    for (const x of [center - 3.25, center + 3.25]) p.box(x, floor, front + 0.09, 0.18, 12.76, 0.51, trim);
    for (const x of [left + 0.81, 2 * center - left - 0.81])
      for (let i = 1; i < 6; i++) p.box(x, floor + i * 2.04, front + 0.197, 0.5, 0.036, 0.044, stone);
  }
  flight(f, p, center, 6.83, floor, 19.26, 2, stone, landing, [center - 3.27, center + 3.27]);
}

function ramp(f, p) {
  const start = 79.21,
    toe = ground(f, start, 13) + 0.066;
  const ends = [front + 0.05, landing];
  const points = (d) => [
    [start, toe, d],
    [left, floor, d],
  ];
  const surfaceAt = p.object ?? p.form;
  const [a, b] = ends.map(points);
  surfaceAt([...a, b[1], b[0]], 0, 0xc6bfae, "plan");
  for (const [i, d] of ends.entries()) {
    const path = points(d);
    surfaceAt([...path, [left, -1.41, d], [start, -1.41, d]], 0, 0xa39a89);
    const z = d + (i ? -0.14 : 0.14);
    for (const lift of [1.52, 3.07]) rail(p, start, toe + lift, left, floor + lift, z, 0.106, 0.113, dark);
    for (let j = 0; j <= 5; j++)
      p.box(
        start + ((left - start) * j) / 5,
        toe + ((floor - toe) * j) / 5 - 0.17,
        z,
        0.116,
        3.31,
        0.116,
        dark,
      );
  }
  // Return the guard along the landing, leaving the full stair width.
  for (const side of [-1, 1]) {
    const x = center + side * 5.04;
    for (const y of [1.52, 3.07]) p.box(x, floor + y - 0.05, landing - 0.14, 3.53, 0.106, 0.113, dark);
    p.box(x - side * 1.73, floor - 0.15, landing - 0.14, 0.115, 3.3, 0.115, dark);
  }
  const x = 2 * center - left - 0.11;
  for (const d of [front + 0.19, landing - 0.14]) p.box(x, floor - 0.15, d, 0.115, 3.3, 0.115, dark);
  for (const y of [1.52, 3.07])
    p.box(x, floor + y - 0.05, (front + landing) / 2, 0.11, 0.106, landing - front - 0.22, dark);
}

// On the two overhead views the three blue stall markings line up with
// two striped aisles. Paint them in the plane of the sloped pavement.
function stall(f, p, x) {
  const y = ground(f, x, 16.14);
  p.box(x, y - 0.18, 16.14, 0.116, 6.1, 0.12, trim);
  p.box(x, y + 4.67, 16.27, 1.13, 1.62, 0.09, 0xe2e3d9);
  p.box(x, y + 4.81, 16.33, 0.99, 1.37, 0.06, 0x275695);
  const color = 0xe2e6df;
  surface(
    f,
    p,
    [
      [x - 2, 35.91],
      [x + 2, 35.91],
      [x + 2, 40.08],
      [x - 2, 40.08],
    ],
    0x5988a8,
    0.44,
  );
  const line = ([a, d], [b, e]) => {
    const r = 0.116 / Math.hypot(b - a, e - d);
    const u = r * (e - d),
      v = r * (a - b);
    surface(
      f,
      p,
      [
        [a + u, d + v],
        [b + u, e + v],
        [b - u, e - v],
        [a - u, d - v],
      ].map(([t, z]) => [x + t, 38 + z]),
      color,
      0.46,
    );
  };
  const ring = (t) => [-0.43 + 0.91 * Math.cos(t), 0.54 + 0.91 * Math.sin(t)];
  for (let j = 0; j < 12; j++) line(ring(0.2 + j * 0.345), ring(0.2 + (j + 1) * 0.345));
  line([-0.59, -0.97], [-0.33, 0.24]);
  line([-0.38, 0.16], [0.84, 0.16]);
  line([0.78, 0.08], [1.23, 1.13]);
  line([-0.5, -0.51], [0.57, -0.51]);
  surface(
    f,
    p,
    Array.from({ length: 8 }, (_, i) => [
      x - 0.64 + 0.29 * Math.sin((i * Math.PI) / 4),
      36.62 + 0.29 * Math.cos((i * Math.PI) / 4),
    ]),
    color,
    0.46,
  );
}

function path(f, p) {
  const rectangle = (a, b, d, e, color, lift) =>
    surface(
      f,
      p,
      [
        [a, d],
        [b, d],
        [b, e],
        [a, e],
      ],
      color,
      lift,
    );
  for (let x = 0; x < 153; x += 11) rectangle(x, x + 11, 16.33, 22.16, 0xb2ada3);
  rectangle(17, 22.13, 22.16, 45.58, 0xb2ada3);
  rectangle(17, 22.13, 45.58, 62.08, 0xb2ada3);
  rectangle(17, 22.13, 62.08, 80.33, 0xb2ada3);
  rectangle(69.27, 79.47, 4.51, 16.33, 0xb2ada3);
  // The older parking polygon stops several stalls short of the walk.
  for (let x = 22.13; x < 155.37; x += 11) {
    const end = Math.min(x + 11, 155.37);
    if (x < 103.24) rectangle(x, Math.min(end, 103.24), 22.16, 40.37, 0x686767, 0.401);
    if (end > 121.17) rectangle(Math.max(x, 121.17), end, 22.16, 40.37, 0x686767, 0.401);
    rectangle(x, end, 40.37, 61.86, 0x686767, 0.401);
  }
  rectangle(22.13, 46, 61.86, 79.65, 0x686767, 0.401);
  rectangle(105.85, 119.52, 15.31, 16.33, stone);
  rectangle(106.34, 120.16, 22.16, 26.11, stone);
  rectangle(109.68, 115.87, 26.11, 40.33, stone);
  for (const [a, b] of [
    [2, 68],
    [80, 105],
    [120, 166],
  ]) {
    rectangle(a, b, 0.14, a > 119 ? 15.81 : 10.19, 0x7a634e);
    for (let x = a + 2.64; x < b - 1; x += 5.17)
      shrub(f, p, x, a > 119 ? 11.85 : 5.22, 5.32 + 0.58 * Math.sin(x));
  }
  for (const [a, b] of [
    [103.24, 109.68],
    [115.87, 121.17],
  ]) {
    rectangle(a, b, 26.11, 40.37, 0x786254);
    if (f.fine) for (const d of [28.61, 32.17, 36.04]) shrub(f, p, (a + b) / 2, d, 3.45);
  }
  // Continue both walks to the public sidewalk, just inside the curb.
  rectangle(103.18, 111.06, 61.86, 72.08, stone);
  rectangle(103.18, 111.06, 72.08, 80.33, stone);
  if (!f.fine) return;
  // A pair of striped access aisles and the first bars of the crossing.
  const marking = 0xe7e4db;
  for (const x of [
    30.38, 39.36, 47.98, 56.29, 64.87, 73.41, 81.5, 89.64, 94.81, 103.16, 121.38, 129.71, 137.68, 146, 154.3,
  ])
    rectangle(x - 0.121, x + 0.121, 22.23, 40.16, marking, 0.437);
  for (const [a, b] of [
    [89.64, 94.81],
    [129.71, 137.68],
  ])
    for (let d = 22.52; d < 36; d += 4.33)
      surface(
        f,
        p,
        [
          [a, d],
          [a, d + 0.31],
          [b, d + 4.19],
          [b, d + 3.88],
        ],
        marking,
        0.446,
      );
  for (const x of [85.59, 99.12, 125.68]) stall(f, p, x);
  for (let i = 0; i < 7; i++) {
    const d = 41.13 + 3.07 * i,
      x = 120.6 - 1.48 * i;
    surface(
      f,
      p,
      [
        [103.18, d],
        [x, d],
        [x - 0.91, d + 1.89],
        [103.18, d + 1.89],
      ],
      marking,
      0.442,
    );
  }
}

function side(f, p) {
  light(f, p, 49.44, 3.87, 4.06, 4.89, { frame: dark, cols: 2 });
  p.box(55.03, 1.01, 0.09, 3.71, 7.46, 0.23, trim);
  p.box(55.03, 1.14, 0.22, 3.38, 7.18, 0.13, 0xd3d2cb);
  p.box(53.56, -0.41, 2.41, 8.31, 1.51, 4.82, 0x989389);
  const q = pivot(p, 49.41, 2.41, -Math.PI / 2, 0);
  // The short return stair descends to the cross path toward Moulton.
  const g = { rise: (x, d) => f.rise?.(49.41 - d, 2.41 + x) ?? 0 };
  flight(g, q, 0, 4.57, 1.1, 3.66, 2, stone, 0, [-2.13, 2.13]);
  for (const x of [49.43, 53.47, 57.47]) p.box(x, 1, 4.61, 0.125, 3.14, 0.13, dark);
  for (const y of [2.54, 4.05]) {
    p.box(53.47, y, 4.61, 8.18, 0.109, 0.12, dark);
    p.box(57.47, y, 2.35, 0.12, 0.109, 4.53, dark);
  }
  surface(
    f,
    p,
    [
      [43.76, 0],
      [49.41, 0],
      [49.41, 18.62],
      [43.76, 18.62],
    ],
    0xb2ada3,
  );
}

function offices(f, p) {
  const { w, h } = f;
  band(f, p, h - 0.3, 0.31, 0.34, dark);
  if (f.base) return true;
  if (h > 14) {
    band(f, p, h - 3.17, 3.02, 0.13, 0xbdc1c0);
    if (f.fine) for (let j = 1; j < 5; j++) p.box(w / 2, h - 3.14 + j * 0.57, 0.112, w, 0.045, 0.092, 0x8c9191);
  }
  const ribbon = (x, width, n = 4, top = 9.61) =>
    light(f, p, x, 3.61, width, top - 3.61, { frame: dark, cols: n, rows: 2, split: 0.69, bar: 0.15 });
  if (f.front) {
    ribbon(5.45, 10.45, 3);
    ribbon(28.92, 15.44);
    ribbon(56.42, 14.39);
    ribbon(83.44, 14.25);
    vestibule(f, p);
    ramp(f, p);
    path(f, p);
  } else if (facing(f, 99)) {
    if (Math.abs(w - 65.31) < 0.1) side(f, p);
    else if (Math.abs(w - 8.17) < 0.1) {
      // Here the mapped porch is in the old shell. The return beneath
      // its small roof is in shade in the aerial views.
      f.recess = arcade(f, h - 0.41, [[-Infinity, Infinity, 3.86]]);
      // Include a low stone sill where the paving falls below the mesh.
      const sill = ground(f, w / 2, -3.62) + 0.182;
      door(f, pivot(p, 0, -3.86, 0), w / 2, 3.51, 7.89, dark, 0.24, sill);
      p.box(w / 2, h - 0.46, -1.93, w, 0.14, 3.94, trim);
      surface(
        f,
        p,
        [
          [0, 0],
          [0, -3.86],
          [w, -3.86],
          [w, 0],
        ],
        stone,
      );
      surface(
        f,
        p,
        [
          [0, 0],
          [w, 0],
          [w, 9.37],
          [0, 9.37],
        ],
        stone,
      );
      surface(
        f,
        p,
        [
          [-26.34, 5.08],
          [0, 5.08],
          [0, 9.37],
          [-26.34, 9.37],
        ],
        stone,
      );
      surface(
        f,
        p,
        [
          [-26.34, -3.86],
          [-21.83, -3.86],
          [-21.83, 5.08],
          [-26.34, 5.08],
        ],
        stone,
      );
      surface(
        f,
        p,
        [
          [-5.04, 9.37],
          [1.14, 9.37],
          [1.14, 24.59],
          [-5.04, 24.59],
        ],
        stone,
      );
    }
  } else if (facing(f, 10) && Math.abs(w - 3.93) < 0.1)
    f.recess = arcade(f, h - 0.41, [[-Infinity, Infinity, null]]);
  else if (facing(f, 189)) {
    if (Math.abs(w - 14.83) < 0.1) ribbon(9.87, 9.41, 3, 8.87);
    if (Math.abs(w - 26.24) < 0.1) {
      ribbon(2.59, 4.69, 1, 8.93);
      ribbon(14.01, 9.66, 2, 8.93);
    }
  }
  return true;
}
