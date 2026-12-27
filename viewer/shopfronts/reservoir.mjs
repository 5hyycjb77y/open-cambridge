// 545 Concord. The brick wings face the parkway. The two rows of
// columns at the southwest corner support different numbers of floors.
import { surface } from "./shed-parts.mjs";
import { arcade } from "./arcade.mjs";
import { band, entrance, facing, letters, light } from "./joinery.mjs";

export const reservoir = {
  11897: {
    kind: "brick",
    tone: 0x84473d,
    bearing: 247,
    frontWidth: 32.45,
    minH: 5,
    minW: 2.2,
    groundSection: true,
    seams: true,
    floors: 5,
    openRoof: lowFabric,
    paint: office,
  },
};

// Eight triangles of the 2010 surface close the cloth over the
// parking area to grade. Identify all the corners and vertical returns
// in the west frame before exchanging them. Keep the upper roofs,
// parapets and supports for the 29 recorded pieces of equipment intact.
const corners = [
  [-10.671, 0, 9.48],
  [0, 0, 9.48],
  [0, 13.165, 17.028],
  [85.675, 0, 10.603],
  [91, 37.914, 9.447],
  [80.8, 0, 12.78],
  [93.496, 73.473, 9.48],
  [80.8, 65.071, 14.88],
  [-6.662, 73.472, 9.48],
  [0, 65.071, 14.88],
];
function lowFabric(frames, roof) {
  const f = frames.find((t) => t.f.front)?.f;
  if (!roof || !f || Math.abs(f.w - 32.453) > 0.025 || !facing(f, 247, 0.5)) return;
  const sides = frames.filter((t) => !t.f.base && t.f.h < 11).map((t) => t.f.w);
  if (
    sides.length !== 6 ||
    ![4.875, 10.67, 35.65, 38.29, 73.58, 100.16].every((w) =>
      sides.some((width) => Math.abs(w - width) < 0.025),
    )
  )
    return;
  const match = ([x, y, z]) => {
    const u = (x - f.X) * f.u + (y - f.Y) * f.v,
      v = (y - f.Y) * f.u - (x - f.X) * f.v;
    return corners.findIndex(([a, b, c]) => Math.hypot(a - u, b - v, c - z) < 0.028);
  };
  const cover = roof.filter((t) => t.some((q) => q[2] < 20));
  const ids = cover
    .map((t) => t.map(match).sort().join(""))
    .sort()
    .join("/");
  if (ids === "012/028/289/345/457/467/678/789") return cover;
}

const mortar = 0xa85643,
  steel = 0x403c39,
  rim = 0x432928,
  chalk = 0xe0dcca;
const green = 0x24756c,
  hem = 0x164945,
  post = 0x3f5653;
const first = 7.86,
  second = 18.64,
  inset = 12.24;

// Everything around the car park is in one frame. Keeping the valleys
// on the same points avoids cracks where the plan changes direction.
function shade(f, p) {
  const a = [0, 12.64, 0],
    b = [0, 12.12, -65.07],
    c = [80.8, 12.67, -65.07],
    d = [80.8, 13.08, -inset];
  const e = [-10.44, 8.94, 0],
    g = [-5.37, 8.94, -73.85],
    h = [93.76, 8.94, -73.85],
    j = [88.54, 8.94, -inset];
  const l = [90.15, 8.94, -29.5],
    r = [91.84, 8.94, -49.95],
    ridge = [90.99, 13.08, -39.72];
  const apex = [80.8, 13.08, -39.72];
  for (const q of [
    [a, e, g, b],
    [b, g, h, c],
    [c, h, r, apex],
    [apex, r, ridge],
    [apex, ridge, l],
    [apex, l, j, d],
  ])
    p.form(q, 0, green, "plan");
  for (const [u, v, projection] of [
    [a, e, "wall"],
    [e, g, "side"],
    [g, h, "wall"],
    [h, r, "side"],
    [r, ridge, "side"],
    [ridge, l, "side"],
    [l, j, "side"],
    [j, d, "wall"],
  ]) {
    p.form([u, v, [v[0], 7.77, v[2]], [u[0], 7.77, u[2]]], 0, hem, projection);
  }
  // Fascia lettering looks out over Concord Lane.
  if (f.dist < (f.mobile ? 156 : 246)) {
    const turn = Math.atan2(20.45, 1.69);
    p.sign(91.09, 11.14, -39.72, 4.3, 1.33, "545", null, chalk, turn);
    p.sign(91.09, 9.35, -39.72, 12.87, 1.31, "FRESH POND", null, chalk, turn);
    p.sign(91.09, 8.03, -39.72, 15.1, 1.14, "RESERVOIR PLACE", null, chalk, turn);
  }
  for (const [x, y] of [
    [-10.1, 1],
    [-8.51, 24],
    [-6.9, 48],
    [-5.18, 73.51],
    [18, 73.51],
    [42, 73.51],
    [67, 73.51],
    [93.42, 73.51],
    [91.53, 49.94],
    [89.82, 29.52],
    [88.2, 12.49],
  ])
    p.box(x, -1.03, -y, 0.25, 10.16, 0.25, post);
}

function parking(f, p) {
  // Grade remains Walk's, including collision at the outer boundary.
  // Inward is negative depth. Stop at the curb beneath the shade.
  // The stall stripes north of the building are visible in both flights.
  const patch = (l, r, a, b, color, lift = 0.4) =>
    surface(
      f,
      p,
      [
        [l, a],
        [r, a],
        [r, b],
        [l, b],
      ],
      color,
      lift,
    );
  for (const [l, r] of [
    [-30, 0],
    [0, 32.45],
    [32.45, 48],
    [48, 80.8],
  ]) {
    for (const [a, b] of [
      [0, -24],
      [-24, -48],
      [-48, -73.85],
    ])
      patch(l, r, a, b, 0x716f6a);
  }
  surface(
    f,
    p,
    [
      [80.8, -inset],
      [88.54, -inset],
      [93.76, -73.85],
      [80.8, -73.85],
    ],
    0x716f6a,
  );
  patch(-10.4, 66.7, 0, 18.8, 0x706f6c);
  if (f.fine) {
    for (const t of [2.73, 11.28, 19.86, 28.41, 36.96, 45.51, 54.06])
      patch(-29.86, -13.79, -t, -t - 0.28, 0xc8c5b8, 0.478);
  }
  p.box(40.4, first, -38.63, 80.8, 0.22, 52.89, chalk);
  p.box(16.22, first, -6.11, 32.46, 0.21, 12.23, chalk);
  p.box(40.16, first, -10.6, 15.43, 0.21, 3.35, chalk);
  p.box(64.33, second, -6.12, 32.95, 0.22, inset, chalk);
  for (const x of [1.22, 31.49, 49.35, 79.51]) {
    const high = x > 45 ? second : first;
    p.box(x, -1.12, -0.95, 1.29, high + 1.15, 1.32, chalk);
    for (const d of [13.1, 37.4, 63.8]) p.box(x, -1.12, -d, 1.25, first + 1.19, 1.33, chalk);
  }
  // The wall and return of the stair enclosure end at the passage to
  // the far side. Beyond the first line of supports the plan is inferred.
  p.box(39.78, -1.2, -20.01, 15.71, first + 1.25, 21.84, 0x825045);
  p.box(64.55, -1.2, -19.21, 32.36, first + 1.28, 14.14, 0xcccabe);
  p.box(48, -1.2, -10.65, 0.56, second + 1.23, 3.52, 0x804a3d);
  if (f.fine)
    for (const x of [12, 40, 66])
      for (const d of [23, 51]) {
        p.box(x, first - 0.22, -d, 3.24, 0.25, 0.62, steel);
        p.box(x, first - 0.24, -d, 3.16, 0.024, 0.5, 0xfff5d8);
      }
  shade(f, p);
}

// The three groups on the parapet are visible in the 2021 views.
// These are the external wall plates, clear of the roof machinery.
function plates(f, p) {
  if (f.dist > 291) return;
  const start = f.front ? 1.38 : f.w - 13.82;
  for (let i = 0; i < 4; i++) {
    const x = start + i * 4.1;
    p.box(x, f.h - 5.65, 0.97, 0.99, 5.96, 0.69, 0x744d47);
    if (!f.fine) continue;
    for (const y of [f.h - 4.82, f.h - 0.78]) p.box(x, y, 0.38, 0.52, 0.28, 0.85, steel);
    p.box(x, f.h - 5.97, 0.9, 0.74, 0.35, 0.49, 0x545659);
  }
}

// Window sills are the narrow shelves in the 2021 scan. Above the
// projecting awning the wall triangles start part way up the first
// ribbon. A solid lower panel fills that strip below the visible glass.
function windows(f, p, y, count, left = 0, depth = 0) {
  const width = f.w - left,
    pitch = width / count,
    center = (f.w + left) / 2;
  const low = Math.max(y, f.base + 0.035),
    height = y + 5.27 - low;
  const behind = depth + 0.11;
  p.box(center, y - f.base - 0.06, behind, width, 0.13 + low - y, 0.21, 0x4e5756);
  p.box(center, y + 5.27 - f.base, depth + 0.13, width, 0.26, 0.53, rim);
  p.box(center, y - 2.19 - f.base, depth + 0.078, width, 0.43, 0.2, mortar);
  for (let i = 0; i < count; i += 3) {
    const n = Math.min(count - i, 3);
    const x = left + pitch * (i + n * 0.5);
    light(f, p, x, low - f.base, n * pitch - 0.19, height, {
      cols: n,
      bar: 0.145,
      frame: steel,
      z: depth + 0.26,
      kind: 1,
    });
    if (!f.fine) continue;
    const end = left + i * pitch;
    p.box(end + 0.035, y - f.base, depth + 0.29, 0.185, 5.32, 0.23, steel);
    if (n === 3) p.box(end + pitch * 1.5, y + 1.46 - f.base, depth + 0.34, pitch - 0.08, 0.118, 0.09, steel);
  }
  if (f.fine && low > y) {
    for (let i = 1; i < count; i++)
      p.box(left + i * pitch, y - f.base, depth + 0.23, 0.135, low - y, 0.17, steel);
  }
}

function stair(f, p) {
  f.tone = 0xa64430;
  for (const y of [19.45, 30.52, 41.55, 52.54]) {
    p.box(f.w / 2, y - 0.68, 0.05, f.w, 0.48, 0.19, rim);
    p.box(4.9, y + 0.2, 0.06, 4.29, 3.69, 0.17, 0x723932);
    if (y < 50) light(f, p, 11.97, y + 1.14, 2, 2.16, { cols: 3, rows: 3, frame: chalk });
  }
  entrance(f, p, 11.32, 5.29, 8.13, 0xa58960);
  light(f, p, 11.32, 8.47, 5.34, 3.49, { frame: 0xa58960, cols: 2 });
  p.box(11.35, 12.03, 0.22, 6.47, 0.53, 0.84, chalk);
}

function office(f, p) {
  const { w, base } = f;
  if (!base && f.h < 11) {
    f.omit = true;
    return true;
  }
  band(f, p, f.h - 0.28, 0.28, 0.52, steel);
  if (f.front || (base && (facing(f, 157) || facing(f, 67)))) plates(f, p);
  if (f.front) parking(f, p);
  const parkway = facing(f, 247);
  if (parkway && w < 20) {
    stair(f, p);
    return true;
  }
  const count = base ? (w > 75 ? 24 : 20) : parkway ? 10 : 3;
  for (const y of [24.15, 35.14, 46.14]) windows(f, p, y, count);
  if (base) {
    const south = facing(f, 157);
    const start = south ? inset : 0;
    if (south)
      f.recess = arcade(f, second, [
        [-Infinity, inset, null],
        [inset, Infinity, 0],
      ]);
    const mid = (start + w) / 2;
    p.box(mid, first - base, -0.06, w - start, 13.14 - first, 0.21, 0x804638);
    windows(f, p, 13.08, south ? 16 : count, start);
  } else if (f.front || facing(f, 157)) {
    windows(f, p, 13.08, count);
    f.recess = arcade(f, first, [[-Infinity, Infinity, null]]);
    if (f.front) letters(f, p, 17.1, 10.1, 0.23, 18.04, 1.22, "FRESH POND RESERVOIR PLACE", chalk);
  } else if (parkway) {
    // The second story of the shorter wing steps back behind the piers.
    f.recess = arcade(f, second, [[-Infinity, Infinity, inset]]);
    windows(f, p, 13.08, count, 0, -inset);
  } else f.recess = arcade(f, second, [[-Infinity, Infinity, null]]);
  return true;
}
