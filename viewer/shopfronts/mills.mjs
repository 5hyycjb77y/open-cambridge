// 1030–1036 Cambridge and 406 Columbia. The 1034 and 1036 doors sit
// together in the notch where the high block meets the lower shops.
// The two bowed windows use all six splayed faces on each storey.
import { door, ground } from "../neighborhood-east-joinery.mjs";
import { pivot } from "../neighborhood-joinery.mjs";
import { arcade } from "./arcade.mjs";
import { band, facing, letters, light } from "./joinery.mjs";
import { surface } from "./shed-parts.mjs";

export const mills = {
  6996: {
    bearing: 9.5,
    frontWidth: 56,
    kind: "brick",
    tone: 0x813f31,
    minW: 1.43,
    minH: 5,
    floors: 4,
    paint: building,
    exteriorNote:
      "The two dark bays and the entrance numbers under them follow the November 2024 view. The 1030 door uses the clipped corner in an older Mills Hardware plan. The exact recess depths, shaded windows and part of the Columbia Street elevation are estimates.",
  },
};

const metal = 0x433c3b,
  frame = 0x27272b,
  edge = 0x5e544e,
  stone = 0xc6b8a7,
  cast = 0xc3b9ad,
  lightStone = 0xd6cbbd;
const cornice = 0x493f3a;

function crown(f, p) {
  band(f, p, 42.24, 0.27, 0.64, edge);
  band(f, p, 42.49, 1.04, 0.34, cornice);
  band(f, p, 43.43, 0.23, 0.96, edge);
  band(f, p, 43.65, 1.15, 0.55, metal);
  band(f, p, 44.78, 0.58, 1.03, cornice);
  band(f, p, 45.27, 0.235, 1.36, edge);
  if (f.dist > 239) return;
  const count = Math.round(f.w / 2.49);
  for (let i = 0; i < count; i++) {
    const x = ((i + 0.5) * f.w) / count;
    p.box(x, 43.92, 0.52, 0.56, 0.84, 0.82, cornice);
    p.box(x, 44.36, 0.61, 0.69, 0.42, 0.94, edge);
  }
  if (f.fine)
    for (let i = 0; i < 4 * count; i++)
      p.box(((i + 0.5) * f.w) / (4 * count), 43.07, 0.414, 0.29, 0.38, 0.43, edge);
}

// Three faces per bay. The center sash is wider than the side lights.
// The upper two spandrels carry recessed panels in different patterns.
function copperBay(f, p, mid) {
  const shape = [
    [mid - 5.62, 0.047],
    [mid - 2.41, 1.78],
    [mid + 2.41, 1.78],
    [mid + 5.62, 0.047],
  ];
  for (const y of [14.34, 41.59])
    p.form(
      shape.map(([x, d]) => [x, y, d]),
      0,
      cornice,
      "plan",
    );
  for (let i = 0; i < 3; i++) {
    const [x, z] = shape[i],
      [b, d] = shape[i + 1];
    const w = Math.hypot(b - x, d - z),
      u = w / 2;
    const draw = pivot(p, x, z, -Math.atan2(d - z, b - x));
    draw.box(u, 14.32, -0.047, w + 0.08, 27.29, 0.188, metal);
    for (const y of [14.32, 21.14, 24.39, 31.01, 34.29, 41.31])
      draw.box(u, y, 0.089, w + 0.097, 0.258, 0.455, edge);
    for (const y of [15.01, 25.05, 34.98])
      light({ ...f, w }, draw, u, y, i === 1 ? 2.67 : 2.04, 5.23, {
        kind: 0,
        frame,
        rows: 2,
        z: 0.233,
        split: 0.54,
      });
    if (!f.fine) continue;
    for (const y of [21.59, 31.46]) {
      draw.box(u, y, 0.087, w - 0.29, 2.55, 0.127, frame);
      draw.box(u, y + 0.106, 0.148, w - 0.49, 2.34, 0.138, metal);
      if (y < 25) {
        for (const s of [-1, 1]) draw.box(u + s * w * 0.142, y + 0.12, 0.25, 0.088, 2.31, 0.186, edge);
      } else {
        for (const s of [-1, 1])
          draw.box(u + s * w * 0.222, y + 0.92, 0.246, w * 0.284, 0.129, 0.11, edge, s * 0.45);
        draw.box(u, y + 0.77, 0.245, 0.81, 0.81, 0.155, edge, Math.PI / 4);
      }
    }
  }
}

function display(f, p, x, w) {
  light(f, p, x, 0.94, w, 7.12, { kind: 6, frame, cols: 2, bar: 0.196, seed: 0.122 });
  p.box(x, 1.15, 0.255, w - 0.29, 3.97, 0.077, 0xa9b0b0);
  p.box(x, 0.67, 0.157, w + 0.37, 0.263, 0.47, metal);
  p.box(x, 8.04, 0.134, w + 0.27, 1.72, 0.346, 0x393437);
}

function upperShop(f, p) {
  p.box(24.58, 14.13, 0.071, 49.39, 7.36, 0.238, 0x944839);
  for (const [a, b] of [
    [-0.04, 11.12],
    [11.18, 23.22],
    [23.38, 36.09],
    [36.27, 49.41],
  ]) {
    for (const x of [a + 0.32, b - 0.34]) p.box(x, 14.17, 0.156, 0.63, 7.37, 0.269, 0x7a3931);
    if (f.fine)
      for (let x = a + 0.86; x < b - 0.6; x += 0.84) p.box(x, 14.19, 0.198, 0.034, 7.27, 0.035, 0x733b31);
  }
  for (const [x, w] of [
    [1.64, 3.23],
    [6.86, 4.22],
    [13.51, 4.15],
    [19.13, 4.16],
    [25.97, 4.53],
    [32.4, 4.38],
    [38.87, 4.31],
    [44.82, 4.35],
  ]) {
    light(f, p, x, 16.72, w, 4.41, { cols: 2, frame, z: 0.36, kind: 1 });
  }
  p.box(52.66, 14.13, 0.089, 6.69, 1.77, 0.269, 0x974737);
  p.box(52.66, 15.87, 0.064, 6.69, 5.67, 0.157, cast);
}

// The high wall is 1.50 ft nearer the street. The City includes a
// 1.635 ft return between the two ends. Keep that return above the
// shared lintel and bring the unequal recesses to a common back line.
function pairedDoor(f, p, high) {
  const a = high ? 0 : 50.04,
    b = high ? 5.12 : f.w,
    mid = (a + b) / 2;
  const top = 8.37,
    depth = high ? 3.04 : 1.57;
  f.recess = arcade(
    f,
    top,
    high
      ? [
          [-Infinity, b, depth],
          [b, Infinity, 0],
        ]
      : [
          [-Infinity, a, 0],
          [a, Infinity, depth],
        ],
  );
  const inside = pivot(p, 0, -depth, 0);
  p.box(high ? b : a, 0.06, -depth / 2, 0.265, top, depth + 0.16, metal);
  p.box(mid, top - 0.106, -depth / 2, b - a, 0.138, depth, edge);
  p.box(mid, top, 0.147, b - a, 1.48, 0.35, 0x514c4c);
  letters(f, p, mid, 8.66, 0.361, 2.45, 0.846, high ? "1036" : "1034", lightStone);
  surface(
    f,
    p,
    [
      [a, -depth],
      [b, -depth],
      [b, high ? 0.43 : 1.92],
      [a, high ? 0.43 : 1.92],
    ],
    0xa99e8d,
  );
  const x = high ? 1.68 : 54.22;
  door(f, inside, x, 3.02, 6.92, frame, 0.194, ground(f, x, -depth + 0.194));
  light(f, inside, high ? 4.13 : 51.36, 0.73, high ? 1.28 : 2.03, 6.82, { frame, kind: 2, seed: 0.845 });
  if (high) return;
  p.box(f.w + 0.342, 0.02, -1.474, 0.783, 8.3, 0.34, frame);
  p.box(f.w + 0.329, 8.31, -0.033, 0.791, 1.51, 3.17, metal);
  surface(
    f,
    p,
    [
      [f.w, -1.57],
      [f.w + 0.66, -1.57],
      [f.w + 0.66, 1.93],
      [f.w, 1.92],
    ],
    0xa99e8d,
  );
}

function avenue(f, p) {
  band(f, p, 9.83, 4.31, 0.183, cast);
  band(f, p, 21.45, 4.12, 0.222, cast);
  band(f, p, 25.36, 0.24, 0.46, 0x777674);
  upperShop(f, p);
  for (const [x, w] of [
    [5.16, 9.86],
    [16.55, 10.36],
    [29.79, 10.08],
    [42.56, 9.91],
  ])
    display(f, p, x, w);
  p.box(5.69, 9.96, 0.381, 10.73, 3.69, 0.51, frame);
  letters(f, p, 5.69, 11.77, 0.687, 10.29, 1.86, "DOLLAR", 0xffda48);
  letters(f, p, 5.69, 10.11, 0.687, 10.31, 1.81, "GENERAL", 0xffda48);
  pairedDoor(f, p, false);
}

function tall(f, p) {
  crown(f, p);
  band(f, p, 9.83, 4.53, 0.236, cast);
  band(f, p, 14.22, 0.25, 0.418, edge);
  pairedDoor(f, p, true);
  for (const [x, w] of [
    [8.27, 2.68],
    [13.18, 2.79],
    [18.27, 2.82],
    [23.11, 2.01],
  ]) {
    light(f, p, x, 1.63, w, 5.86, { kind: 2, frame, seed: 0.844 });
    p.box(x, 1.41, 0.098, w + 0.41, 0.15, 0.483, edge);
    p.box(x, 8.26, 0.058, w + 0.26, 0.56, 0.21, 0x73372c);
  }
  for (const x of [6.87, 18.16]) copperBay(f, p, x);
}

function corner(f, p) {
  f.kind = "concrete";
  f.tone = cast;
  band(f, p, 25.36, 0.24, 0.46, 0x777674);
  band(f, p, 14.14, 7.31, 0.158, 0x944839);
  light(f, p, f.w / 2, 16.72, 9.09, 4.41, { frame, cols: 3, z: 0.348 });
  const a = 1.05,
    b = f.w - 1.05,
    depth = 2.57;
  f.recess = arcade(f, 8.28, [
    [-Infinity, a, 0],
    [a, b, depth],
    [b, Infinity, 0],
  ]);
  p.box(f.w / 2, 8.24, 0.071, b - a, 1.49, 0.25, frame);
  p.box(f.w / 2, 8.16, -depth / 2, b - a, 0.17, depth, metal);
  const inside = pivot(p, 0, -depth, 0);
  for (const x of [a, b]) p.box(x, 0.07, -depth / 2, 0.21, 8.26, depth + 0.24, metal);
  door(f, inside, f.w / 2, 6.54, 7.19, frame, 0.228, ground(f, f.w / 2, -depth + 0.228));
  for (const x of [2.38, f.w - 2.38]) light(f, inside, x, 0.98, 1.96, 6.69, { frame, kind: 6, seed: 0.122 });
  surface(
    f,
    p,
    [
      [a, -depth],
      [b, -depth],
      [b, 0],
      [a, 0],
    ],
    stone,
  );
}

// Over the entrance on Columbia the oblique view shows a pale balcony,
// consoles and paired trim. The scan picks up the ledge at 25 ft. Its
// depth is relative to the brick, which is inset from the City eave.
function balcony(f, p) {
  const x = 37.59;
  p.box(x, 14.26, 0.11, 13.59, 10.42, 0.275, lightStone);
  for (const u of [32.08, 36.1, 39.08, 43.1]) {
    light(f, p, u, 15.28, 2.32, 5.9, { kind: 0, frame, rows: 2, z: 0.43 });
    light(f, p, u, 25.34, 2.32, 6.51, { kind: 0, frame, rows: 2 });
    light(f, p, u, 35.07, 2.32, 5.24, { kind: 0, frame: stone, rows: 2, head: stone, sill: stone });
    if (f.fine) {
      p.box(u, 23.83, 0.91, 0.67, 0.7, 1.71, stone);
      p.box(u, 23.27, 0.61, 0.57, 0.69, 1.15, cast);
    }
  }
  p.box(x, 24.43, 1.053, 14.67, 0.57, 2.26, stone);
  p.box(x, 24.84, 1.066, 14.93, 0.18, 2.47, lightStone);
  for (const u of [30.68, 35.2, 39.98, 44.5]) {
    p.box(u, 25.02, 1.98, 0.64, 2.17, 0.59, stone);
    p.box(u, 27.12, 1.98, 0.74, 0.22, 0.78, lightStone);
  }
  for (const y of [25.08, 26.98]) {
    p.box(x, y, 1.98, 14.33, 0.16, 0.235, metal);
    for (const u of [30.68, 44.5]) p.box(u, y, 1, 0.19, 0.16, 1.98, metal);
  }
  if (f.fine)
    for (let i = 0; i < 30; i++) p.box(x + (i - 14.5) * 0.455, 25.16, 1.98, 0.084, 1.86, 0.084, metal);
}

function columbia(f, p) {
  crown(f, p);
  balcony(f, p);
  for (const x of [3.22, 14.69, 20.19, 28.41, 47.19, 52.64, 61.57, 66.74, 76.09]) {
    for (const y of [15.16, 25.14, 35.07])
      light(f, p, x, y, 2.72, 5.24, { frame, kind: 0, rows: 2, head: stone, sill: stone });
  }
  p.box(4.16, 9.82, 0.066, 8.49, 4.49, 0.197, cast);
  p.box(44.04, 0.047, 0.054, 71.59, 13.74, 0.193, 0x494442);
  p.box(44.04, 13.07, 0.198, 71.61, 0.709, 0.581, edge);
  p.box(44.04, 13.75, 0.291, 71.63, 0.337, 0.798, metal);
  for (const x of [8.53, 16.41, 24.73, 32.55, 36.44, 41.64, 49.51, 57.56, 65.24, 73.48, 79.43])
    p.box(x, 0.098, 0.227, 0.477, 13.02, 0.432, metal);
  for (const x of [20.52, 28.62]) {
    light(f, p, x, 8.92, 5.09, 2.67, { frame, kind: 4, z: 0.331, cols: 2 });
  }
  door(f, p, 39.09, 3.56, 7.35, frame, 0.317);
  p.box(39.09, 8.18, 0.286, 4.67, 0.62, 0.774, metal);
  if (f.fine) letters(f, p, 39.09, 8.2, 0.737, 1.88, 0.56, "406", lightStone);
}

function building(f, p) {
  if (facing(f, 76) && Math.abs(f.base - 25.56) < 0.05) {
    // Top storey seen across the lower shop roof.
    for (const x of [3.96, 11.72, 17.22, 21.52, 33.46]) {
      light(f, p, x, 9.51, 2.57, 5.24, { frame, kind: 0, rows: 2, sill: stone });
    }
  }
  if (f.base) return true;
  if (f.front) avenue(f, p);
  else if (facing(f, 9) && f.h > 44) tall(f, p);
  else if (facing(f, 48)) corner(f, p);
  else if (facing(f, 293) && f.h > 44) columbia(f, p);
  else if (facing(f, 76) && f.w < 1.72) f.recess = arcade(f, 8.37, [[-Infinity, Infinity, null]]);
  return true;
}
