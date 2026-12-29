// Industrial brick shells on either side of Spinelli Place. The doorway
// levels vary by several feet even where the roofs look nearly level.
import { signature } from "../homes/roof-levels.mjs";
import { rail } from "../district-stonework.mjs";
import { ground } from "../neighborhood-east-joinery.mjs";
import { facing, flight, letters, light } from "./joinery.mjs";
import { shutter, lamp } from "./shed-parts.mjs";

const zinc = 0x999d9f,
  white = 0xe3e2dd,
  iron = 0x40434a,
  dark = 0x26292e,
  silver = 0xbcbfc2,
  putty = 0xccc0a5,
  stone = 0xb3aea4,
  navy = 0x1e3868;

const brick = { kind: "brick", roof: 0x565355, floors: 1, seams: true, groundSection: true, requiresTerrain: true };

export const brickShops = {
  12470: {
    ...brick,
    bearing: 282.38,
    frontWidth: 60.19,
    tone: 0x965039,
    displayShape: deck(8.443894386291504, 3751358100, 21.04273, 20.46, { 8653: 26.08, 8654: 25.72, 8655: 24.46 }),
    paint: thirty,
    exteriorNote:
      "The 2024 City photograph places the paired doors forward of the five windows in the cream panel. The City outlines and 2021 laser scan guide the side and rear stairs and the roof. The secondary doors, side windows and plants are estimates.",
  },
  12522: {
    ...brick,
    bearing: 282.65,
    frontWidth: 74.68,
    tone: 0x9b503c,
    displayShape: deck(
      8.501753807067871,
      3547509038,
      20.98487,
      22.04,
      { 8700: 26.87, 8701: 22.83, 8702: 23.75, 8703: 23.3, 8704: 25.8, 8705: 25.8, 8706: 25.8 },
      7.4648213386535645,
    ),
    paint: thirtySix,
    exteriorNote:
      "A 2024 City photograph shows three blue awnings, a raised loading door and a leftward flight to 36. A 2017 planning photograph shows the long blank north wall. Roof heights use the 2021 scan. Service doors and smaller fittings are illustrative.",
  },
  12548: {
    ...brick,
    bearing: 102.51,
    frontWidth: 42.22,
    tone: 0xa35138,
    surveyBase: 7.443541,
    displayShape: deck(7.443541049957275, 1811027401, 21.72517, 20.717, { 8736: 24.367 }),
    paint: thirtyFive,
    exteriorNote:
      "Filed at 39 Spinelli Place. The 2021 City photograph shows 35 on the near corner and 37 on the inset wall. A project view shows the side entrance, bike hoops and rail. Roof levels use the 2021 scan. Dock and stair details are estimates.",
  },
};

// In the local frame shift the main deck and objects already sitting on it. The
// attached low wings, walls at grade and original survey stay in place.
// At 36 the low vertices sit a foot above the recorded floor. The
// effective base alone cannot detect a change to that attribute.
function deck(base, hash, from, to, tops, floor = base) {
  return (shape, size) => {
    if (shape.floor !== floor || size.base !== base || signature(shape) !== hash) return shape;
    const vertices = shape.vertices.slice();
    for (let i = 2; i < vertices.length; i += 3) if (vertices[i] - base >= from - 0.01) vertices[i] += to - from;
    const commercialMounts = {};
    for (const [id, top] of Object.entries(tops)) commercialMounts[id] = [to, top];
    return { ...shape, vertices, commercialMounts };
  };
}

function face(f, a, w) {
  return !f.base && facing(f, a, 0.1) && Math.abs(f.w - w) < 0.08;
}
function coping(f, p, h, finish) {
  p.box(f.w / 2, f.h - h + 0.1, -0.47, f.w + 0.03, h, 1.28, finish);
  if (f.fine) p.box(f.w / 2, f.h - 0.01, -0.47, f.w + 0.06, 0.14, 1.43, silver);
}

function leaf(f, p, x, y, w, head, trim, handle = 1) {
  light(f, p, x, y + 0.3, w - 0.31, head - y - 0.48, { kind: 3, seed: 0.896, frame: trim, z: 0.19 });
  p.box(x, y, 0.248, w, 0.33, 0.15, trim);
  p.box(x, head - 0.16, 0.217, w, 0.175, 0.19, trim);
  if (f.fine) {
    const u = x + handle * (w / 2 - 0.4);
    p.box(u, y + 2.82, 0.48, 0.079, 1.07, 0.091, trim === dark ? silver : iron);
    for (const h of [2.87, 3.79]) p.box(u, y + h, 0.366, 0.09, 0.08, 0.286, iron);
  }
}

function service(f, p, x, y, finish = zinc) {
  p.box(x, y, 0.075, 3.58, 7.34, 0.195, iron);
  p.box(x, y + 0.09, 0.179, 3.25, 7.04, 0.095, finish);
  if (f.fine) {
    p.box(x + 1.18, y + 3.19, 0.304, 0.4, 0.16, 0.197, silver);
    p.box(x, y + 0.09, 0.231, 3.18, 0.51, 0.06, iron);
    lamp(f, p, x, y + 8.1);
  }
}

// Platform edges in wall coordinates. Only continue the rail across
// the unused portion of an end where a lateral flight meets the deck.
function platform(f, p, left, right, depth, y, paint, guard = 0, ends = []) {
  const x = (left + right) / 2,
    w = right - left;
  const bottom = Math.min(0, ground(f, left, depth), ground(f, right, depth)) - 0.27;
  p.box(x, bottom, depth / 2, w, y - bottom - 0.37, depth, paint);
  p.box(x, y - 0.37, depth / 2, w, 0.37, depth + 0.045, stone);
  if (!guard) return;
  const h = guard - y;
  for (const z of [h * 0.48, h]) p.box(x, y + z - 0.055, depth - 0.067, w, 0.11, 0.117, iron);
  const n = Math.ceil(w / 4.33);
  for (let j = 0; j <= n; j++) p.box(left + 0.062 + (j * (w - 0.124)) / n, y, depth - 0.067, 0.106, h, 0.113, iron);
  for (const [u, start] of ends) {
    const a = u + (u === left ? 0.062 : -0.062);
    for (const z of [h * 0.48, h])
      p.box(a, y + z - 0.055, (depth + start) / 2, 0.116, 0.11, depth - start - 0.17, iron);
    p.box(a, y, start + 0.065, 0.113, h, 0.106, iron);
  }
}

function across(f, p, x, to, depth, top, count, guard = 3.13, both = false) {
  const run = (to - x) / count,
    foot = (f.rise?.(to, depth / 2) ?? 0) + 0.357,
    rise = (top - foot) / (count + 1);
  for (let j = 0; j < count; j++) {
    const u = x + (j + 0.5) * run,
      y = top - (j + 1) * rise;
    const low = Math.min(foot, ground(f, u, depth)) - 0.39;
    p.box(u, low, depth / 2, Math.abs(run), y - low - 0.12, depth, stone);
    p.box(u, y - 0.12, depth / 2, Math.abs(run) + 0.052, 0.12, depth + 0.077, 0x908b85);
  }
  for (const d of both ? [0.23, depth - 0.07] : [depth - 0.07]) {
    const end = to - run * 0.29;
    for (const h of [guard * 0.5, guard]) rail(p, x, top + h, end, foot + rise + h, d, 0.1, 0.112, iron);
    {
      const n = f.fine ? Math.ceil(count / 3) : 1;
      p.box(x, top - 0.08, d, 0.102, guard + 0.08, 0.121, iron);
      for (let i = 1; i <= n; i++) {
        const y = top - (i * (top - foot - rise)) / n;
        p.box(x + (i * (end - x)) / n, y - 0.34, d, 0.103, guard + 0.34, 0.098, iron);
      }
    }
  }
}
function thirty(f, p) {
  if (f.base || f.h < 18) return true;
  coping(f, p, 0.37, iron);
  if (f.front) {
    // The band stops just short of the cornice. Leave the brick pier
    // between this panel and the shallow entrance projection exposed.
    p.box(f.w / 2, -0.23, 0.016, f.w - 0.05, 3.85, 0.11, 0x999184);
    p.box(34.12, 3.62, 0.038, 51.7, 14.42, 0.109, putty);
    for (const [x, w] of [
      [14.29, 7.07],
      [29.82, 7.37],
      [40.08, 3.29],
      [47.02, 3.13],
      [56.08, 6.8],
    ]) {
      light(f, p, x, 6.12, w, 5.42, { frame: dark, z: 0.218, kind: 4 });
      if (f.fine && w > 5) p.box(x + (x < 20 ? 1 : -1) * w * 0.274, 6.12, 0.262, 0.184, 5.42, 0.13, iron);
    }
    if (f.dist < 255) {
      for (const x of [21.74, 35.97, 43.29, 50.78]) {
        p.box(x, 8.08, 0.337, 0.245, 1.37, 0.51, iron);
        if (f.fine) p.box(x, 8.46, 0.58, 0.21, 0.54, 0.083, putty);
      }
      lamp(f, p, 24.84, 18.42);
      bank(f, p, 10.93, 23.4, 2.24, 1.89, 0.16, 5.79);
      bank(f, p, 50.4, 59.1, 2.14, 1.79, 0.17, 5.51);
      p.box(4.38, 4.72, 0.129, 1.95, 3.01, 0.13, white);
      p.box(4.38, 7.19, 0.206, 1.84, 0.46, 0.049, 0x4a73a1);
    }
    // Additional high return at the back, separate from the three
    // surveyed fans. Draw only against the confirmed new deck level.
    if (Math.abs(f.h - 20.46) < 0.02) {
      p.box(24.8, 20.45, -114.1, 6.36, 0.62, 5.87, iron);
      p.box(24.8, 21.07, -114.1, 6.25, 4.36, 5.73, zinc);
      p.box(24.8, 25.43, -114.1, 6.55, 0.22, 6.06, silver);
      if (f.fine) for (let i = 0; i < 6; i++) p.box(24.8, 22.01 + 0.36 * i, -111.214, 4.82, 0.11, 0.094, iron);
    }
  } else if (face(f, 282.56, 12.71)) {
    const toe = ground(f, 6.37, 0.26);
    const top = 6.98;
    p.box(6.36, 0, 0.038, 10.21, 13.03, 0.12, dark);
    p.box(6.36, 12.91, 0.198, 10.18, 8.26, 0.38, putty);
    p.box(6.36, 21.17, -0.34, 10.28, 0.18, 1.61, zinc);
    for (const x of [0.67, 12.04]) {
      p.box(x, -0.32, 0.09, 1.36, 22.02, 0.52, 0x654233);
      p.box(x, 21.7, -0.62, 1.43, 0.18, 2.15, iron);
      if (f.fine) for (let j = 0; j < 66; j++) p.box(x, 0.37 + 0.322 * j, 0.353, 1.37, 0.034, 0.033, 0x978875);
    }
    for (const x of [2.41, 10.34])
      light(f, p, x, toe + 0.27, 1.77, 12.46 - toe, { kind: 4, rows: 2, split: 0.522, frame: dark });
    for (const x of [4.87, 7.88]) leaf(f, p, x, toe, 2.94, top, dark, x < 6 ? 1 : -1);
    light(f, p, 6.37, 7.11, 5.85, 5.62, { kind: 4, rows: 2, frame: dark, split: 0.69 });
    letters(f, p, 6.37, 7.37, 0.351, 1.59, 0.731, "30", white);
    // Raised bars follow the square panel above the transom.
    if (f.dist < 210) {
      const bronze = 0x5c5245;
      for (const a of [-1, 1]) {
        p.box(6.37 + a * 1.83, 15.62, 0.506, 0.225, 3.68, 0.254, bronze);
        p.box(6.37, 17.34 + a * 1.8, 0.514, 3.77, 0.216, 0.277, bronze);
      }
      for (const [x, y, w, h] of [
        [6.04, 18.26, 3.16, 0.216],
        [6.39, 15.67, 0.243, 2.64],
        [5.23, 15.67, 0.247, 1.82],
        [5.76, 17.33, 1.24, 0.202],
        [7.48, 15.66, 0.242, 1.69],
        [7.93, 17.46, 1.06, 0.224],
        [7.57, 17.46, 0.24, 0.8],
      ]) {
        p.box(x, y, 0.49, w, h, 0.211, bronze);
      }
    }
  } else if (face(f, 12.87, 134.37)) {
    // The outer 6.6 ft returns sit above a broad 3 ft terrace.
    platform(f, p, 38.04, 57.84, 7.39, 3.04, stone, 6.58, [
      [38.04, 4.53],
      [57.84, 4.53],
    ]);
    across(f, p, 38.04, 32.41, 4.53, 3.04, 5, 3.54);
    across(f, p, 57.84, 61.23, 4.53, 3.04, 4, 3.54);
    service(f, p, 49.8, 3.04);
    for (const x of [21.2, 29.6, 61.4, 70.4, 93.12, 103.12, 113.12])
      light(f, p, x, 7.4, 5.9, 4.22, { cols: 2, frame: iron, sill: stone });
  } else if (face(f, 102.98, 53.1)) {
    platform(f, p, 35.65, 44.69, 4.17, 3.75, stone, 6.71, [[35.65, 0.1]]);
    across(f, p, 44.69, 49.4, 4.17, 3.75, 5, 2.96);
    service(f, p, 40.78, 3.75);
  } else if (face(f, 192.64, 133.45)) {
    for (const x of [9.47, 18, 36.5, 45.1, 65.88, 74.42, 110.73, 119.28])
      light(f, p, x, 8.4, 6.22, 3.35, { cols: 2, frame: dark, sill: stone });
  }
  return true;
}
// The entrance hood is both deeper and lower than the two flanking
// awnings. The left skirt spans the shutter and the window together.
function hood(f, p, l, r, top, hem, d) {
  const z = 0.18;
  p.form(
    [
      [l, top, z],
      [l, hem, d],
      [r, hem, d],
      [r, top, z],
    ],
    0,
    navy,
    "plan",
  );
  p.box((l + r) / 2, hem - 0.66, d - 0.038, r - l, 0.68, 0.089, 0x1c3158);
  for (const a of [l, r]) {
    p.form(
      [
        [a, hem - 0.65, z],
        [a, hem - 0.65, d],
        [a, hem, d],
        [a, top, z],
      ],
      0,
      0x182a49,
      "side",
    );
    if (f.fine) p.box(a, hem - 0.683, (z + d) / 2, 0.092, 0.101, d - z, iron);
  }
  if (f.fine) p.box((l + r) / 2, top - 0.11, z - 0.035, r - l + 0.063, 0.14, 0.287, iron);
}

function thirtySix(f, p) {
  if (f.base || f.h < 18) return true;
  coping(f, p, 1.13, silver);
  if (f.front) {
    p.box(f.w / 2, -0.21, 0.023, f.w - 0.03, 3.56, 0.151, stone);
    shutter(f, p, 8.92, 9.73, 3.35, 12.72, white, silver);
    p.box(28.45, 3.37, 0.069, 9.87, 2.52, 0.162, silver);
    light(f, p, 28.45, 5.88, 9.67, 6.96, { cols: 3, frame: white, kind: 2, seed: 0.896 });
    for (const x of [23.59, 26.83, 30.07, 33.31]) p.box(x, 3.36, 0.228, 0.155, 2.66, 0.136, white);
    hood(f, p, 2.46, 34.55, 16.15, 13.96, 2.91);
    letters(f, p, 18.43, 17.74, 0.303, 10.25, 2.47, "A M A C", white);
    if (f.dist < 152)
      letters(f, p, 18.43, 17.02, 0.269, 8.74, 0.716, "AMERICAN MARTIAL ARTS CENTER", 0x7e292b, white);
    if (f.fine) {
      for (const x of [15.87, 18.31, 20.88]) {
        // Small red separators on the sign.
        for (const angle of [0, Math.PI / 3, -Math.PI / 3])
          p.box(x, 18.885, 0.346, 0.878, 0.117, 0.09, 0xbe3742, angle);
      }
      for (const x of [25.21, 28.45, 31.69]) letters(f, p, x, 6.58, 0.39, 2.31, 0.442, "A M A C", white);
    }
    const y = 3.18;
    platform(f, p, 46.38, 52.03, 3.78, y, stone, 6.15, [[52.03, 0.18]]);
    across(f, p, 46.38, 41.78, 3.78, y, 5, 2.97, true);
    leaf(f, p, 50.32, y, 2.92, 10.55, silver, 1);
    p.box(50.32, 6.48, 0.32, 2.76, 0.19, 0.18, silver);
    light(f, p, 50.32, 10.68, 2.77, 2.63, { frame: silver, kind: 4 });
    hood(f, p, 41.8, 54.17, 16.41, 12.57, 5.93);
    letters(f, p, 48.12, 16.64, 0.379, 5.14, 3.29, "36", white);
    for (const [x, w] of [
      [58.68, 6.44],
      [68.7, 6.13],
    ]) {
      p.box(x, 6.09, 0.066, w, 2.01, 0.151, zinc);
      light(f, p, x, 8.13, w - 0.16, 3.53, { frame: silver, cols: 2, kind: 4 });
      for (const u of [x - w / 2, x, x + w / 2]) p.box(u, 6.08, 0.224, 0.156, 2.07, 0.152, white);
      for (const h of [6.03, 8.03]) p.box(x, h, 0.238, w + 0.17, 0.123, 0.198, silver);
    }
    hood(f, p, 54.44, 73.17, 16.18, 13.83, 2.79);
    p.box(58.36, 16.94, 0.103, 2.87, 2.15, 0.23, white);
    letters(f, p, 58.36, 17.13, 0.252, 2.83, 1.91, "IHA", zinc);
    letters(f, p, 64.21, 18.02, 0.274, 9.61, 1.24, "Integrated Health &", white);
    letters(f, p, 64.21, 16.84, 0.268, 9.77, 1.23, "Fitness Associates", white);
    for (const x of [3.56, 35.96, 71.57]) lamp(f, p, x, 19.83);
  } else if (face(f, 192.65, 134.4)) {
    platform(f, p, 71.35, 78.6, 4.94, 3.48, stone, 6.63, [[71.35, 0.1]]);
    across(f, p, 78.6, 83.53, 4.94, 3.48, 5, 3.15);
    service(f, p, 74.51, 3.48, iron);
    p.box(74.87, 11.92, 2.58, 7.81, 0.55, 5.19, iron);
    p.box(74.87, 12.47, 2.58, 7.97, 0.18, 5.33, zinc);
  } else if (face(f, 102.65, 56.93)) {
    for (const [a, b, d] of [
      [13.13, 20.03, 3.37],
      [37.49, 45.79, 4.04],
    ]) {
      platform(f, p, a, b, d, 4.7, stone);
      shutter(f, p, (a + b) / 2, b - a - 0.29, 4.7, 13.61, silver, iron);
      for (const x of [a + 0.78, b - 0.78]) p.box(x, 3.74, d + 0.071, 0.79, 0.71, 0.231, dark);
    }
  }
  return true;
}
function bike(f, p, x, d) {
  const base = ground(f, x, d);
  const blue = 0x274e8b;
  for (const side of [-1, 1]) {
    p.column(x + side * 0.92, base - 0.04, d, 0.151, 1.86, blue);
    p.box(x + side * 0.92, base - 0.04, d, 0.47, 0.089, 0.45, silver);
  }
  for (let j = 0; j < 10; j++) {
    const curve = (i) => [
      x + 0.92 * Math.cos((i * Math.PI) / 10),
      base + 1.8 + 0.92 * Math.sin((i * Math.PI) / 10),
    ];
    rail(p, ...curve(j), ...curve(j + 1), d, 0.158, 0.158, blue);
  }
}

function visor(f, p) {
  // The canopy above 37 bows away from the wall. The ribs run along
  // the curve and leave the number visible from the opposite pavement.
  const l = 35.21,
    r = 42.14;
  const Y = (d) => 14.03 + 0.19 * d - 0.066 * d * d;
  const n = f.fine ? 6 : 3;
  for (let j = 0; j < n; j++) {
    const a = (5.26 * j) / n,
      b = (5.26 * (j + 1)) / n;
    p.form(
      [
        [l, Y(a), a],
        [r, Y(a), a],
        [r, Y(b), b],
        [l, Y(b), b],
      ],
      0,
      0x9ea4a2,
      "plan",
    );
    for (const u of [l, (l + r) / 2, r]) {
      p.form(
        [
          [u, Y(a) - 0.17, a],
          [u, Y(a) + 0.05, a],
          [u, Y(b) + 0.05, b],
          [u, Y(b) - 0.17, b],
        ],
        0,
        dark,
        "side",
      );
    }
  }
  for (const x of [l + 0.52, r - 0.52]) {
    p.form(
      [
        [x, 17.59, 0],
        [x, 17.71, 0],
        [x, Y(4.31) + 0.08, 4.31],
        [x, Y(4.31) - 0.04, 4.31],
      ],
      0,
      dark,
      "side",
    );
    p.box(x, 17.41, 0.099, 0.24, 0.43, 0.26, iron);
  }
  p.box((l + r) / 2, Y(5.26) - 0.148, 5.26, r - l, 0.192, 0.15, iron);
}

function thirtyFive(f, p) {
  if (f.base || f.h < 20) return true;
  coping(f, p, 0.35, white);
  if (f.front) {
    p.box(f.w / 2, -0.32, 0.026, f.w - 0.056, 3.94, 0.149, stone);
    shutter(f, p, 21.31, 9.24, 3.67, 13.52, 0xd9d3c2, silver);
    for (const x of [18.17, 24.48]) p.box(x, 2.73, 0.185, 0.87, 0.72, 0.423, dark);
    p.box(32.37, 3.64, 0.071, 6.56, 9.81, 0.195, putty);
    light(f, p, 32.33, 7.05, 5.79, 4.37, { frame: white, z: 0.28, kind: 1 });
    platform(f, p, 34.01, 41.71, 4.88, 3.61, stone);
    leaf(f, p, 38.43, 3.61, 2.91, 11.23, white, -1);
    p.box(38.43, 7.08, 0.311, 2.74, 0.192, 0.18, zinc);
    flight(f, p, 38.06, 5.71, 3.61, 9.86, 5, stone, 4.88, [35.34, 40.79]);
    for (const x of [35.34, 40.79]) {
      p.box(x, 6.21, 2.44, 0.136, 0.132, 4.89, iron);
      if (f.fine) for (let j = 1; j < 11; j++) p.box(x, 3.61, j * 0.422, 0.055, 2.63, 0.064, iron);
    }
    visor(f, p);
    letters(f, p, 39.97, 17.99, 0.275, 3.06, 1.84, "37", white);
    // The top of the loading platform continues to the return door.
    // Keep the first four feet of its front edge open to the side flight.
    platform(f, p, 0.02, 14.23, 3.76, 3.59, stone);
    for (const y of [3.78, 6.98]) p.box(9.09, y, 3.69, 10.27, 0.101, 0.123, white);
    const n = f.fine ? 24 : 4;
    for (let j = 0; j <= n; j++) p.box(4.02 + (10.13 * j) / n, 3.59, 3.689, 0.078, 3.4, 0.082, white);
    for (const y of [3.78, 6.98]) p.box(14.15, y, 1.82, 0.109, 0.106, 3.61, white);
    for (let j = 1; j < 9; j++) p.box(14.15, 3.59, j * 0.411, 0.076, 3.4, 0.082, white);
    for (const x of [5.71, 9.05, 12.39]) {
      p.box(x, 0.17, 4.32, 3.12, 3.14, 1.09, zinc);
      p.box(x, 3.31, 4.32, 3.19, 0.103, 1.13, silver);
      if (f.fine) for (const u of [x - 0.98, x + 0.98]) p.box(u, 2.74, 4.89, 0.437, 0.079, 0.12, iron);
    }
  } else if (face(f, 102.54, 40.77)) {
    p.box(f.w / 2, -0.14, 0.038, f.w - 0.05, 3.56, 0.133, putty);
    for (const [x, w, cols] of [
      [5.57, 7.52, 2],
      [20.23, 11.58, 3],
    ]) {
      light(f, p, x, 7.02, w, 5.15, { frame: white, cols, rows: 2, split: 0.36, bar: 0.225, z: 0.181 });
    }
    for (const [l, r] of [
      [0.25, 30.14],
      [30.14, 40.46],
    ]) {
      const d = l < 1 ? 1.38 : 2.36;
      p.box((l + r) / 2, 14.03, d / 2, r - l, 0.57, d, dark);
      p.box((l + r) / 2, 14.59, d / 2, r - l, 0.106, d + 0.12, iron);
    }
    const y = 1.114;
    platform(f, p, 34.29, 40.54, 3.91, y, stone);
    leaf(f, p, 37.24, y, 3.04, 9.78, white, 1);
    light(f, p, 39.16, y + 0.3, 0.721, 8.013, { frame: white, z: 0.198, kind: 2, seed: 0.896 });
    light(f, p, 37.67, 9.91, 3.86, 2.75, { frame: white, z: 0.195, kind: 4 });
    letters(f, p, 38.27, 18.13, 0.282, 3.42, 1.89, "35", white);
    p.box(34.13, 5.52, 0.14, 2.32, 2.39, 0.16, silver);
    p.box(34.13, 5.66, 0.242, 2.18, 1.21, 0.062, 0x50759c);
    bank(f, p, 7.75, 30.68, 4.31, 3.14, 0.694, 7.42, true);
  } else if (face(f, 11.52, 24.87)) {
    p.box(f.w / 2, -0.19, 0.043, f.w - 0.08, 3.62, 0.126, putty);
    light(f, p, 9.34, 7.09, 3.47, 5.17, { frame: white, rows: 4 });
    service(f, p, 23.02, 3.59, navy);
    across(f, p, 21.12, 16.67, 4.03, 3.59, 4, 3.4, true);
    if (f.dist < 175) {
      bike(f, p, 7.51, 2.48);
      bike(f, p, 7.51, 4.69);
    }
  }
  return true;
}
// The plants at 30 have a nearly level top. The large bank beside 35
// follows hedge 20741 and rises between the two window groups. Join
// successive cross sections to keep one continuous silhouette.
function bank(f, p, left, right, depth, radius, base, h, mound = false) {
  if (f.dist > 265) return;
  const draw = p.object ?? p.form,
    fine = f.fine && f.dist < 154;
  const count = Math.ceil((right - left) / (fine ? 0.69 : 1.57));
  const n = fine ? 13 : 7;
  const width = right - left;
  function point(i, j) {
    const t = i / count,
      u = j / n,
      a = Math.PI * (1 - u),
      x = left + t * width;
    const wave = Math.sin(2.86 * x + 3.1 * u) + Math.sin(5.6 * x - 15 * u);
    const edge = Math.min(1, (Math.min(t, 1 - t) * width) / radius);
    const cap = mound ? Math.pow(Math.sin(t * Math.PI), 0.56) : Math.pow(edge, 0.17);
    const level = mound ? 0.41 + 0.61 * cap + 0.065 * Math.sin(x * 0.94) : 0.855 + 0.15 * cap;
    const spread = (0.31 + 0.69 * edge ** 0.42) * (mound ? 0.72 + 0.32 * cap : 1);
    const rise = Math.sin(a) ** (mound ? 0.89 : 0.572);
    const y = base - 0.17 + rise * (h * level + wave * 0.107);
    const r = Math.sign(Math.cos(a)) * Math.abs(Math.cos(a)) ** (mound ? 0.85 : 0.51);
    return [x, y, depth + (mound ? (x - 20) * 0.058 : 0) + r * spread * (radius + wave * 0.12)];
  }
  const shade = [0x354321, 0x384827, 0x414d2d, 0x475431, 0x45592c, 0x516331];
  let prev;
  for (let i = 0; i <= count; i++) {
    const line = Array.from({ length: n + 1 }, (_, j) => point(i, j));
    if (i === 0 || i === count) draw(line, 0, shade[1], "side");
    if (prev)
      for (let j = 0; j < n; j++) {
        const a = prev[j],
          b = line[j],
          c = line[j + 1],
          d = prev[j + 1];
        const k = Math.round(3 * Math.sin(((j + 0.5) * Math.PI) / n));
        const plane = Math.abs(j + 0.5 - n / 2) < n * 0.26 ? "plan" : "wall";
        draw([a, b, c], 0, shade[k + ((i + j * 2) % 3)], plane);
        draw([a, c, d], 0, shade[k + ((2 * i + j) % 3)], plane);
        // Small sprays catch the light along the top and outer edge.
        if (!fine || j < n * 0.33) continue;
        const angle = Math.sin(i * 31.12 + j * 42.37) * 55.02;
        const t = 0.5 + 0.37 * Math.cos(angle),
          u = 0.5 + 0.38 * Math.sin(angle * 1.7);
        const [x, y, z] = [0, 1, 2].map(
          (m) => (a[m] * (1 - t) + b[m] * t) * (1 - u) + (d[m] * (1 - t) + c[m] * t) * u,
        );
        for (const s of [-1, 1]) {
          const l = 0.196 + 0.142 * Math.cos(angle + s),
            w = 0.094 * s;
          draw(
            [
              [x, y, z],
              [x + s * l * 0.48 - w, y + 0.092 + 0.087 * Math.sin(angle), z + 0.181],
              [x + s * l, y + 0.183 + 0.195 * Math.sin(angle + s * 0.64), z + l + 0.129],
              [x + s * l * 0.56 + w, y + 0.18, z + 0.175],
            ],
            0,
            s === 1 ? 0x60733d : shade[k + 2],
            "wall",
          );
        }
      }
    prev = line;
  }
}
