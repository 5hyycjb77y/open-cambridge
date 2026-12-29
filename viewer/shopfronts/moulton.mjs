// City 69-16 and 69-10 face opposite sides of Moulton Street. The
// loading court at 51 and the two lower wings at 59 sit on other planes.
import { signature } from "../homes/roof-levels.mjs";
import { rail } from "../district-stonework.mjs";
import { ground } from "../neighborhood-east-joinery.mjs";
import { pivot } from "../neighborhood-joinery.mjs";
import { facing, flight, letters, light } from "./joinery.mjs";
import { shutter, lamp, planting, surface, roofAt } from "./shed-parts.mjs";

const zinc = 0x979fa3,
  white = 0xe2e1da,
  iron = 0x3d4349,
  dark = 0x282c2e,
  silver = 0xbac1c1,
  concrete = 0xa9a8a2,
  curb = 0x60676b;
const wall = { seams: true, groundSection: true, requiresTerrain: true };

export const moulton = {
  12324: {
    ...wall,
    bearing: 7.74,
    frontWidth: 40.07,
    courtView: [-10052, 4807, -10022, 4764],
    kind: "painted block",
    tone: 0xbebbb2,
    roof: 0x505455,
    floors: 1,
    displayShape: workshop,
    paint: fiftyOne,
    exteriorNote:
      "The City photograph shows four pairs of panes, a canopy at 51 and a raised loading door around the corner. The stair outline, 2021 scan and later aerials guide the switchback ramp and the roof. The tall exhaust stands well behind the ladder. The court lamp, rail details and hidden walls are estimates.",
  },
  12450: {
    ...wall,
    address: "61 Moulton St",
    bearing: 177.34,
    frontWidth: 86.76,
    kind: "brick",
    tone: 0x8c5141,
    roof: 0xceccc0,
    floors: 2,
    displayShape: masonry,
    paint: sixtyOne,
    exteriorNote:
      "The City files this building at 59 Moulton. The photograph shows 61 over a door with two sidelights. The porch outline and scan locate the canopy. The 2021 scan and later aerials guide the two six-fan banks and higher roof. Side and rear entrances, hidden windows and small fittings are approximate.",
  },
};

function workshop(shape, size) {
  const base = 7.198055267333984;
  if (shape.floor !== base || size.base !== base || signature(shape) !== 1434008329) return shape;
  const vertices = shape.vertices.slice();
  for (let i = 2; i < vertices.length; i += 3) {
    const z = vertices[i] - base;
    if (z > 14) vertices[i] = base + (z > 19 ? 19.0 : z > 17 ? 16.67 : 14.93);
  }
  return {
    ...shape,
    vertices,
    commercialMounts: { 1000: [16.67, 23.23], 8138: [16.67, 21.02], 8140: [16.67, 20.42] },
  };
}

function cap(f, p, h, tone) {
  p.box(f.w * 0.5, f.h - 0.25, -0.19, f.w + 0.064, h + 0.25, 0.71, tone);
  if (f.fine) p.box(f.w * 0.5, f.h + h - 0.067, -0.19, f.w + 0.14, 0.09, 0.864, iron);
}
function face(f, bearing, width) {
  return facing(f, bearing, 0.12) && Math.abs(f.w - width) < 0.07;
}

function fiftyOne(f, p) {
  if (f.base || f.h < 12) return true;
  const low = f.h < 15.7;
  cap(f, p, low ? 0.62 : 0.81, low ? dark : iron);
  if (f.front) {
    const top = 2.5;
    p.box(7.01, top, 0.015, 8.96, 12.37, 0.151, silver);
    for (const x of [2.51, 11.49, 38.29]) p.box(x, -0.19, 0.184, x > 30 ? 0.443 : 0.164, 15.14, 0.275, iron);
    // A dark sidelight fits between the aluminum leaf and the bell.
    p.box(8.01, top, 0.143, 4.85, 7.99, 0.193, iron);
    p.box(7.5, top + 0.044, 0.239, 3.51, 7.813, 0.168, white);
    light(f, p, 7.58, 3.62, 2.18, 6.091, { kind: 3, seed: 0.881, frame: iron, z: 0.417 });
    light(f, p, 9.72, 3.21, 0.839, 6.931, { kind: 4, seed: 0.881, frame: dark, z: 0.311 });
    p.box(7.99, top, 0.31, 4.679, 0.145, 0.4, silver);
    if (f.fine) {
      p.box(8.996, 5.39, 0.618, 0.119, 1.183, 0.131, iron);
      for (const y of [5.47, 6.5]) p.box(8.996, y, 0.473, 0.104, 0.119, 0.317, silver);
      p.box(10.87, 6.18, 0.177, 0.443, 0.682, 0.244, iron);
      p.box(10.87, 7.51, 0.173, 0.571, 0.825, 0.212, dark);
    }
    for (const x of [3.78, 10.851]) {
      p.box(x, 8.89, 0.44, 0.78, 1.34, 0.762, curb);
      p.box(x, 8.85, 0.44, 0.74, 0.081, 0.74, white);
    }
    letters(f, p, 8.56, 12.39, 0.233, 3.47, 2.248, "51", iron);
    // A thin metal edge around the green-gray projecting glass.
    p.box(7.15, 11.04, 2.12, 7.47, 0.075, 4.19, 0x93b4b3);
    for (const z of [0.28, 4.17]) p.box(7.15, 10.85, z, 7.56, 0.231, 0.146, iron);
    for (const x of [3.55, 7.16, 10.75]) {
      p.box(x, 10.89, 2.12, 0.123, 0.194, 4.19, iron);
      if (f.fine) {
        const arm = pivot(p, x, 0, -Math.PI / 2);
        rail(arm, 0.216, 14.16, 3.78, 11.071, 0, 0.077, 0.076, zinc);
        for (const [d, h] of [
          [0.24, 14.1],
          [3.71, 11.1],
        ])
          arm.box(d, h, 0, 0.24, 0.189, 0.19, iron);
      }
    }
    for (const [x, w, y, h] of [
      [16.916, 6.06, 6.95, 3.08],
      [29.99, 6.05, 6.91, 3.12],
    ])
      light(f, p, x, y, w, h, { cols: 2, frame: dark, kind: 4, seed: 0.718, bar: 0.231 });
    // A concrete walk runs across both flights. Turn down the short
    // leg to the lot, leaving the planting bed around the yard tree.
    p.apron(
      [
        [-10.58, 8.78],
        [3.31, 8.78],
        [3.31, 0.04],
        [40.216, 0.04],
        [40.039, 24.614],
        [38.689, 26.931],
        [36.452, 27.742],
        [34.54, 27.532],
        [34.54, 15.36],
        [-4.7, 15.36],
        [-10.58, 13.51],
      ],
      0xcabfaf,
    );
    p.apron(
      [
        [-6.62, 0.17],
        [3.297, 0.17],
        [3.297, 8.76],
        [-6.62, 8.76],
      ],
      0x7a624e,
      false,
      "bed",
    );
    planting(f, p, -5.79, 2.57, [1.99, 1.75, 1.37, 1.69], ground(f, 1.64, 4.16) - 0.17, 4.16, 1.02);
    if (f.fine)
      for (const x of [-2.82, 3.32, 9.94, 15.11, 20.47, 25.55, 30.76, 35.82]) {
        const d = x === 9.94 || x === 3.32 ? 8.84 : 10.03;
        surface(
          f,
          p,
          [
            [x - 0.03, d],
            [x + 0.034, d],
            [x + 0.034, 15.28],
            [x - 0.03, 15.28],
          ],
          0x887e73,
          0.38,
        );
      }
    switchback(f, p, top);
    courtLamp(f, p);
    plantRoom(f, p);
  } else if (face(f, 278.08, 30.63)) {
    for (const [x, w, y] of [
      [8.95, 5.71, 6.79],
      [25.87, 5.6, 6.92],
    ])
      light(f, p, x, y, w, 3.21, { cols: 2, frame: dark, kind: 4, seed: 0.725, bar: 0.24 });
  } else if (face(f, 7.73, 17.84)) {
    p.box(f.w / 2, -0.26, 0.034, f.w - 0.07, 2.96, 0.123, concrete);
    shutter(f, p, 10.13, 9.52, 2.62, 12.29, curb, zinc);
    for (const x of [7.09, 13.23]) p.box(x, 1.881, 0.33, 2.85, 0.72, 0.585, dark);
    lamp(f, p, 10.13, 13.94);
    cage(f, p);
    p.apron(
      [
        [0.04, 0.03],
        [17.75, 0.03],
        [17.75, 23.44],
        [12.31, 23.44],
        [12.31, 36.28],
        [-0.019, 36.28],
      ],
      0xb7afa3,
    );
    p.apron(
      [
        [-0.019, 36.286],
        [12.31, 36.286],
        [1.78, 46.21],
        [-0.019, 46.63],
      ],
      0x716f6d,
      false,
      "asphalt",
    );
  }
  return true;
}

// The dark round head is visible above the planting strip in the
// aerials. The stem and flared supports follow the oblique view.
// Its depth is less certain than the door and ramp along the wall.
function courtLamp(f, p) {
  const x = 26.83,
    d = 19.21,
    h = ground(f, x, d);
  p.apron(
    [
      [17.58, 15.38],
      [34.52, 15.38],
      [34.52, 27.486],
      [23.49, 19.511],
      [18.61, 25.467],
    ],
    0x765a42,
    false,
    "bed",
  );
  p.column(x, h - 0.446, d, 2.16, 1.1, concrete);
  p.column(x, h + 0.638, d, 0.991, 0.459, iron);
  p.column(x, h + 1.018, d, 0.349, 12.875, dark);
  p.column(x, h + 13.84, d, 0.441, 0.498, iron);
  p.column(x, h + 15.86, d, 1.779, 0.248, dark);
  p.column(x, h + 15.821, d, 1.48, 0.055, 0xc3cdc4);
  for (const angle of [0, (2 * Math.PI) / 3, (-2 * Math.PI) / 3]) {
    const q = pivot(p, x, d, angle);
    rail(q, 0.084, h + 14.212, 0.57, h + 14.97, 0, 0.118, 0.121, dark);
    rail(q, 0.57, h + 14.97, 0.75, h + 15.963, 0, 0.118, 0.121, dark);
  }
  // Short clumps beyond the concrete walk. Leave the lawn tree to
  // Walk and leave the flared corner open to the loading court.
  if (f.dist < 181)
    for (const [u, b, w, r] of [
      [22.4, 17.317, 4.76, 0.77],
      [28.74, 17.452, 3.98, 0.89],
      [31.844, 20.139, 2.958, 0.963],
    ]) {
      planting(f, p, u - w / 2, u + w / 2, [1.17, 1.531, 1.28], ground(f, u, b) - 0.117, b, r);
    }
  // The island turns alongside a short striped area. These are
  // paint strokes visible in the 2023 aerial, not an access route.
  if (f.dist < 212) {
    function paint(a, b, u, v) {
      const len = Math.hypot(u - a, v - b);
      const x = ((v - b) * 0.157) / len,
        y = ((a - u) * 0.157) / len;
      p.apron(
        [
          [a + x, b + y],
          [a - x, b - y],
          [u - x, v - y],
          [u + x, v + y],
        ],
        0xdbd8c6,
        true,
        "stripe",
      );
    }
    const a = [13.771, 32.28],
      b = [26.983, 43.53],
      c = [32.789, 36.918],
      e = [17.992, 26.906];
    paint(...a, ...b);
    paint(...b, ...c);
    paint(...c, ...e);
    paint(7.22, 38.21, 21.74, 21.94);
    // Clip the hatching to the two oblique white stripes.
    for (let x = 17.111; x < 31.12; x += 2.184) {
      const y0 =
        x < e[0]
          ? a[1] + ((x - a[0]) * (e[1] - a[1])) / (e[0] - a[0])
          : e[1] + ((x - e[0]) * (c[1] - e[1])) / (c[0] - e[0]);
      const x1 = x + 0.61;
      const y1 =
        x1 < b[0]
          ? a[1] + ((x1 - a[0]) * (b[1] - a[1])) / (b[0] - a[0])
          : b[1] + ((x1 - b[0]) * (c[1] - b[1])) / (c[0] - b[0]);
      paint(x, y0, x1, y1);
    }
    for (const [a, b, x, y] of [
      [18.598, 25.53, 23.47, 19.67],
      [23.47, 19.67, 34.67, 27.63],
      [34.67, 27.63, 36.404, 27.862],
      [36.404, 27.862, 38.789, 26.94],
      [38.789, 26.94, 40.109, 24.59],
    ]) {
      const strip = pivot(p, a, b, -Math.atan2(y - b, x - a));
      const len = Math.hypot(y - b, x - a);
      strip.box(len / 2, ground(f, (x + a) / 2, (b + y) / 2) - 0.154, 0, len + 0.061, 0.343, 0.363, concrete);
    }
  }
  const q = pivot(p, 40.145, 0, -Math.PI / 2);
  for (let j = 0; j < 4; j++) {
    const a = j * 5.786 + 0.072;
    q.box(a + 2.894, ground(f, 40.145, a + 2.894) - 0.225, 0, 5.759, 0.372, 0.373, concrete);
  }
}
// In section, returns in the first 4.6 feet out from the wall
// descend toward the loading court. Those farther out descend back
// toward the foot of the stairs. Leave the far turn clear all the way.
function switchback(f, p, top) {
  const turn = 32.48,
    level = 0.743,
    toe = 20.44,
    low = ground(f, toe, 7.14) + 0.013;
  const back = 4.59,
    end = 9.44,
    right = 39.04,
    left = 3.52,
    run = 12.41;
  const deck = 0x6c6863;
  const bars = f.fine ? [0.38, 0.89, 1.4, 1.91, 2.42, 2.93, 3.5] : [1.42, 3.5];
  function railing(q, a, y, b, h, d, posts) {
    for (const z of bars) rail(q, a, y + z, b, h + z, d, z === 3.5 ? 0.112 : 0.062, 0.096, dark);
    for (let i = 0; i <= posts; i++) {
      const t = i / posts;
      q.box(a + (b - a) * t, y + (h - y) * t - 0.28, d, 0.128, 3.844, 0.138, dark);
    }
  }
  p.box((left + run) / 2, top - 0.37, back / 2, run - left, 0.37, back, deck);
  for (const x of [3.77, 9.96, 12.12]) p.box(x, -0.33, back - 0.38, 0.284, top + 0.09, 0.261, dark);
  p.box((left + run) / 2, top - 0.48, back - 0.06, run - left + 0.034, 0.468, 0.165, iron);
  flight(f, p, 6.86, 6.53, top, 8.38, 4, curb, back);
  const toeY = ground(f, 6.86, 8.38) - 0.033,
    first = toeY + (top - toeY) / 5;
  for (const x of [3.77, 9.97]) {
    const q = pivot(p, x, 0, -Math.PI / 2);
    railing(q, back, top, 8.17, first, 0, 2);
    if (x === 3.77) railing(q, 0.24, top, back - 0.08, top, 0, 1);
  }
  // A rotated prism gives both steel runs thickness and keeps the
  // underside open. Leave the bottom edge just above the paving.
  function ramp(a, h, b, k, d, width) {
    const depth = Math.hypot(b - a, k - h);
    p.box((a + b) / 2, (h + k) / 2 - 0.276, d, depth + 0.016, 0.273, width, deck, Math.atan2(k - h, b - a));
    for (const u of [d - width / 2 + 0.102, d + width / 2 - 0.102]) {
      rail(p, a, h - 0.181, b, k - 0.181, u, 0.369, 0.29, iron);
      railing(p, a + 0.06, h, b - 0.08, k, u, Math.ceil((b - a) / 5.74));
    }
  }
  ramp(run, top, turn, level, 2.362, 4.46);
  ramp(toe, low, turn, level, 7.128, 4.621);
  for (const x of [17.65, 22.72, 27.95, 32.4]) {
    const y = top + ((x - run) / (turn - run)) * (level - top);
    p.box(x, -0.34, 2.35, 0.235, y + 0.153, 4.25, iron);
  }
  railing(p, 10.08, top, run - 0.055, top, back - 0.1, 1);
  const q = pivot(p, right - 0.13, 0, -Math.PI / 2);
  railing(q, 0.238, level, end - 0.119, level, 0, 2);
  for (const z of [0.233, end - 0.106]) railing(p, turn + 0.18, level, right - 0.276, level, z, 1);
  p.box((turn + right) / 2, level - 0.459, (end + 0.101) / 2, right - turn, 0.459, end - 0.101, deck);
  p.box((turn + right) / 2, -0.285, (end + 0.121) / 2, right - turn - 0.323, level - 0.113, end - 0.461, concrete);
}

// Projecting the cylindrical exhaust onto the dock wall would place it
// on this safety cage. Its actual roof position is 26 feet farther back.
function cage(f, p) {
  const x = 2.02,
    d = 1.03;
  for (const u of [x - 0.883, x + 0.883]) {
    p.box(u, 3.21, d, 0.118, 17.04, 0.165, silver);
    for (const y of [4.21, 9.73, 15.62]) p.box(u, y, d / 2, 0.108, 0.131, d, zinc);
  }
  for (let i = 0; i < 14; i++) p.box(x, 3.44 + i, 0.971, 1.81, 0.088, 0.142, zinc);
  if (!f.fine) return;
  p.box(x, 2.14, 1.141, 1.86, 4.57, 0.099, curb);
  const count = 8;
  for (let j = 0; j <= count; j++) {
    const a = (j * Math.PI) / count;
    const u = x + Math.cos(a) * 1.31,
      z = d + Math.sin(a) * 1.62;
    if (j % 2 === 0) p.box(u, 7.84, z, 0.062, 12.32, 0.061, silver);
    if (j === 0) continue;
    const prev = ((j - 1) * Math.PI) / count;
    const U = x + Math.cos(prev) * 1.31,
      Z = d + Math.sin(prev) * 1.62;
    for (const y of [7.82, 11.06, 15.43, 20.08])
      p.box(
        (u + U) / 2,
        y,
        (z + Z) / 2,
        Math.hypot(u - U, z - Z) + 0.023,
        0.114,
        0.072,
        silver,
        0,
        Math.atan2(Z - z, u - U),
      );
  }
  for (const a of [-1, 1])
    for (const y of [7.82, 11.06, 15.43, 20.08]) p.box(x + a * 1.106, y, d, 0.51, 0.113, 0.063, silver);
}

// Low service runs on the 2023 and 2026 roof plans. The plane at
// each saddle can change even along the same run.
function duct(p, at, x, y, X, Y, width, top) {
  const len = Math.hypot(X - x, Y - y),
    angle = Math.atan2(Y - y, X - x);
  const h = width * 0.71;
  p.box((x + X) / 2, top - h, -(y + Y) / 2, len, h, width, silver, 0, angle);
  const n = Math.ceil(len / 8);
  for (let i = 0; i < n; i++) {
    const t = (i + 0.5) / n,
      u = x + (X - x) * t,
      v = y + (Y - y) * t,
      base = at(u, v);
    if (!Number.isFinite(base) || base >= top - h) continue;
    p.box(u, base - 0.107, -v, 0.25, top - h - base + 0.17, width * 0.74, curb, 0, angle);
    p.box(u, top - h - 0.052, -v, 0.132, h + 0.085, width + 0.093, zinc, 0, angle);
  }
}

function rotor(f, p, x, y, z, d) {
  p.column(x, z - 0.04, -y, d, 0.13, iron);
  p.column(x, z + 0.048, -y, d * 0.877, 0.11, dark);
  if (!f.fine) return;
  for (let k = 0; k < 3; k++) p.box(x, z + 0.144, -y, d * 0.921, 0.063, 0.113, curb, 0, (k * Math.PI) / 3);
  p.column(x, z + 0.142, -y, d * 0.22, 0.116, silver);
}

function plantRoom(f, p) {
  if (!f.roof?.length || Math.abs(f.h - 14.93) > 0.021) return;
  const at = roofAt(f),
    base = at(20.76, 55.64);
  if (Math.abs(base - 16.67) > 0.03 || !Number.isFinite(base)) return;
  // Three dark rotors along the lower edge of a pale cabinet.
  p.box(20.76, base - 0.11, -55.62, 11.45, 0.75, 7.759, curb);
  p.box(20.76, base + 0.551, -55.62, 11.89, 22.73 - base - 0.551, 8.75, silver);
  p.box(20.76, 22.681, -55.62, 12.13, 0.26, 8.93, white);
  for (const x of [17.53, 20.81, 24.11]) rotor(f, p, x, 52.85, 22.939, 2.41);
  for (const x of [17.89, 23.64]) {
    p.box(x, 18.39, -51.18, 5.21, 2.81, 0.251, curb);
    if (f.fine) for (let i = 0; i < 4; i++) p.box(x, 18.66 + i * 0.57, -51.036, 5.04, 0.108, 0.169, zinc);
  }
  duct(p, at, 24.61, 51.49, 24.61, 50.08, 1.52, 20.86);
  duct(p, at, 23.85, 50.07, 34.99, 50.07, 1.55, 20.91);
  duct(p, at, 33.96, 50.78, 33.96, 55.61, 2.15, 20.93);
  duct(p, at, 33.53, 55.63, 38.91, 55.63, 2.19, 20.88);
  duct(p, at, 23.17, 66.78, 27.04, 66.78, 1.66, 20.16);
  duct(p, at, 25.44, 66.26, 25.44, 69.74, 1.58, 20.28);
  // The broad dark ring and tapered cap are visible over the dock.
  // The scan labels their high returns as vegetation. Both the photo
  // and the circular plan at the same position support an exhaust.
  const x = 40.06,
    y = 56.98;
  p.box(x, base - 0.106, -y, 4.58, 3.71, 4.22, curb);
  p.column(x, 20.13, -y, 3.76, 6.72, zinc);
  p.column(x, 26.41, -y, 4.68, 4.06, iron);
  for (const z of [26.37, 30.39]) p.column(x, z, -y, 4.77, 0.15, curb);
  const n = f.fine ? 16 : 10,
    angle = (2 * Math.PI) / n;
  const ring = (i, z, r) => [x + r * Math.cos(i * angle), z, -y + r * Math.sin(i * angle)];
  for (let i = 0; i < n; i++) {
    const a = ring(i, 30.47, 1.98),
      b = ring(i + 1, 30.47, 1.98);
    p.form([a, b, ring(i + 1, 34.4, 0.771), ring(i, 34.4, 0.771)], 0, zinc, "plan");
    if (f.fine) {
      const [u, , v] = ring(i, 26.5, 2.343);
      p.box(u, 26.47, v, 0.083, 3.98, 0.084, curb);
    }
  }
  p.column(x, 34.29, -y, 1.657, 0.17, iron);
  p.column(x, 34.4, -y, 1.331, 0.084, dark);
  for (const u of [28.74, 33.44]) {
    p.column(u, base - 0.21, -32.76, 1.39, 2.68, zinc);
    p.column(u, base + 2.37, -32.76, 2.07, 0.394, white);
  }
  if (!f.fine) return;
  // A narrow pale crossover along the roof edges, turned around the
  // existing smaller enclosure and carried over the change of level.
  for (const [a, b, c, d] of [
    [0.42, 2.37, 21.33, 2.37],
    [21.33, 2.14, 21.33, 4.28],
    [21.05, 4.27, 27.44, 4.27],
    [27.12, 4.32, 27.12, 2.21],
    [26.81, 2.41, 36.26, 2.41],
    [35.95, 2.61, 35.95, 23.94],
    [36.14, 23.73, 33.77, 23.73],
    [34.02, 23.89, 34.02, 29.81],
    [33.76, 29.58, 36.14, 29.58],
  ])
    duct(p, at, a, b, c, d, 0.51, 15.84);
  p.box(36, 15.21, -29.93, 0.61, 2.38, 0.66, silver);
  duct(p, at, 36, 29.92, 36, 67.81, 0.66, 17.67);
  duct(p, at, 35.92, 67.58, 41.24, 67.58, 0.676, 17.61);
}

// The original solid extends the entrance canopy to grade. Close that
// patch in the brick wall and suspend the shallower porch from rods.
// The deck stays continuous under twelve separate 2010 rooftop boxes.
function masonry(shape, size) {
  const base = 6.109306812286377;
  if (shape.floor !== base || size.base !== base || signature(shape) !== 2169154092) return shape;
  const vertices = [],
    index = [],
    remap = [];
  const v = shape.vertices;
  for (let i = 100; i < v.length / 3; i++) {
    if (i >= 116 && i < 120) continue;
    let z = v[i * 3 + 2] - base;
    if (z > 32) z = 31.48;
    else if (z > 20) z = 18.77;
    else if (z > 15.9 && z < 16.1) z = 13.99;
    remap[i] = vertices.length / 3;
    vertices.push(v[i * 3], v[i * 3 + 1], base + z);
  }
  for (let i = 0; i < shape.index.length; i += 3) {
    const a = remap[shape.index[i]],
      b = remap[shape.index[i + 1]],
      c = remap[shape.index[i + 2]];
    if (a === remap[100] && b === remap[103] && c === remap[101]) {
      // Split the two full-height corners at the existing points
      // on the low roof. Each seam now has matching edges on both
      // surfaces, even after the three levels move independently.
      index.push(a, remap[114], c, remap[114], b, c);
    } else if (a === remap[109] && b === remap[110] && c === remap[111]) {
      index.push(a, b, remap[115], remap[115], b, c);
    } else if (a !== undefined && b !== undefined && c !== undefined) index.push(a, b, c);
  }
  index.push(remap[108], remap[112], remap[113], remap[108], remap[113], remap[110]);
  return {
    ...shape,
    vertices: new Float32Array(vertices),
    index: new Uint32Array(index),
    commercialMounts: {
      1013: [18.77, 28.58],
      1014: [18.77, 28.73],
      // All returns are at deck level here. The position is clear on
      // both later flights. Keep the record for the ordinary roof.
      8347: null,
      8351: [31.48, 37.36],
      8353: [31.48, 37.86],
    },
  };
}

function sixtyOne(f, p) {
  if (f.base) return true;
  if (f.w > 7.4) cap(f, p, f.h > 30 ? 0.302 : 0.454, 0x68645e);
  if (f.front) {
    if (Math.abs(f.w - 86.76) > 0.079) return true;
    const umber = 0x583d36;
    function pair(x, y, w, h) {
      light(f, p, x, y, w, h, {
        kind: y > 18 ? 1 : 4,
        seed: (x * 0.0574 + y * 0.77) % 1,
        frame: umber,
        cols: w > 5 ? 4 : 2,
        bar: 0.186,
      });
      p.box(x, y + h + 0.043, 0.108, w + 0.58, 0.591, 0.227, 0x743f32);
      p.box(x, y - 0.162, 0.213, w + 0.41, 0.15, 0.425, umber);
      if (f.fine) {
        const n = Math.round(w / 0.32);
        for (let i = 0; i < n; i++)
          p.box(
            x + (w + 0.536) * ((i + 0.5) / n - 0.5),
            y + h + 0.076,
            0.228,
            (w + 0.56) / n - 0.034,
            0.542,
            0.052,
            0x91513c,
          );
      }
    }
    for (const [x, w] of [
      [35.79, 3.44],
      [41.4, 3.47],
      [46.98, 3.35],
      [55.12, 3.45],
      [63.03, 3.25],
      [75.13, 7.57],
    ]) {
      pair(x, 19.43, w, 3.89);
      if (x < 50 || x > 60) pair(x, 5.51, w, 3.94);
    }
    // Narrow stair light and its dark spandrel, well to the left of 61.
    p.box(23.21, 2.24, 0.075, 2.149, 21.364, 0.168, umber);
    for (const y of [5.31, 16.51])
      light(f, p, 23.21, y, 1.61, 6.69, { frame: iron, kind: 1, seed: 0.615, z: 0.313 });
    p.box(23.21, 12.11, 0.231, 1.96, 4.29, 0.133, iron);
    p.box(23.21, 2.37, 0.221, 1.92, 2.89, 0.151, curb);
    p.box(75.12, 12.26, 0.125, 2.21, 1.54, 0.282, white);
    for (let j = 0; j < 3; j++) p.box(75.12, 12.47 + j * 0.393, 0.29, 1.89, 0.222, 0.084, curb);
    for (const x of [9.26, 45.58, 72.72]) lamp(f, p, x, 14.47);
    entrance(f, p);
    eastPlant(f, p);
  } else if (face(f, 177.46, 40.36)) {
    for (const x of [7.18, 14.32, 21.23, 28.17, 35.05]) {
      light(f, p, x, 13.13, 3.18, 2.84, { cols: 2, frame: dark, kind: 4, seed: (x * 0.704) % 1 });
      if (x === 7.18 || x === 21.23)
        light(f, p, x, 5.58, 3.29, 3.81, { frame: dark, kind: 4, seed: (x * 0.621) % 1 });
    }
    sideWalk(f, p);
  } else if (face(f, 357.63, 27.2)) {
    p.apron(
      [
        [3.93, 0],
        [10.34, 0],
        [10.53, 10.49],
        [3.61, 10.49],
      ],
      0x999895,
    );
    landing(f, p, 7.2, 2.58, 5.45, 3.58, 9.3, 5);
  } else if (face(f, 357.6, 21.85)) {
    landing(f, p, 13.79, 2.71, 4.26, 4.37, 6.37, 3, 10.62);
  } else if (face(f, 87.35, 49.73)) {
    // Small side porch at the far end of the low wing.
    const x = 18.11,
      h = ground(f, x) + 0.08;
    p.apron(
      [
        [14.49, 0],
        [21.64, 0],
        [21.64, 13.326],
        [14.49, 13.401],
      ],
      0xc7c0b2,
    );
    p.box(x, h - 0.213, 0.223, 3.55, 7.49, 0.36, iron);
    p.box(x, h, 0.443, 3.24, 7.1, 0.197, 0x697681);
    p.box(x, h + 8.52, 2.133, 7.04, 0.29, 4.42, zinc);
    for (const dx of [-3.13, 3.13]) p.box(x + dx, h - 0.481, 3.84, 0.175, 9.011, 0.181, dark);
    lamp(f, p, x + 2.71, h + 6.71);
  }
  return true;
}

function entrance(f, p) {
  const top = 2.86,
    x = 55.27;
  p.box(x, top, 0.038, 7.804, 14.131 - top, 0.207, silver);
  p.box(x, top + 0.086, 0.178, 5.94, 7.62, 0.207, white);
  light(f, p, 55.319, 3.83, 2.178, 5.49, { frame: iron, z: 0.379, kind: 3, seed: 0.847 });
  for (const u of [52.92, 57.83])
    light(f, p, u, top + 0.27, 1.029, 6.59, { frame: iron, z: 0.391, kind: 4, seed: 0.847 });
  p.box(x, top, 0.392, 3.694, 0.168, 0.344, zinc);
  p.box(56.672, 5.63, 0.586, 0.093, 1.113, 0.114, iron);
  for (const z of [5.68, 6.69]) p.box(56.672, z, 0.476, 0.089, 0.095, 0.246, silver);
  p.box(51.842, 6.537, 0.257, 0.443, 0.66, 0.31, iron);
  for (const u of [51.24, 59.33]) p.box(u, 9.14, 0.43, 0.83, 1.39, 0.924, zinc);
  p.box(x, 14.105, 0.112, 8.19, 0.53, 0.284, 0x794433);
  p.box(x, 10.73, 1.861, 7.344, 0.219, 3.765, curb);
  p.box(x, 10.944, 1.861, 7.454, 0.136, 3.848, 0xa3c3c0);
  for (const u of [51.83, 55.268, 58.707]) {
    p.box(u, 10.791, 1.836, 0.135, 0.288, 3.83, silver);
    const arm = pivot(p, u, 0, -Math.PI / 2);
    rail(arm, 0.224, 13.71, 3.684, 11.034, 0, 0.083, 0.094, silver);
    p.box(u, 13.55, 0.211, 0.241, 0.331, 0.385, curb);
  }
  letters(f, p, 54.14, 12.022, 0.265, 3.18, 2.162, "61", iron);
  // The photograph crops the approach behind parked cars. The repeated
  // aerials show the three transverse nosings and the dark outer rail.
  p.apron(
    [
      [40, 2.77],
      [49.92, 2.77],
      [49.92, 0],
      [59.37, 0],
      [59.37, 3.473],
      [82.12, 3.473],
      [82.12, 9.46],
      [40, 9.217],
    ],
    0xcfc4b2,
  );
  const left = 49.74,
    right = 59.25,
    tip = 76.914,
    foot = 46.31;
  const low = ground(f, tip, 6.1) + 0.022,
    grade = ground(f, foot, 5.38) - 0.03;
  // Runs 9056 and 9057 diverge by over a foot. Follow both at
  // their surveyed bearings. Carry the outer run past the landing.
  const inner = (x) => 4.021 - ((x - 59.292) * 0.478) / 17.741;
  const outer = (x) => 7.851 + ((x - 46.901) * 0.759) / 29.296;
  const edge = outer(right) + 0.16;
  p.box((left + right) / 2, 0.18, edge / 2, right - left, top - 0.186, edge, concrete);
  const rise = (top - grade) / 4,
    run = (left - foot) / 3;
  for (let j = 0; j < 3; j++) {
    const u = foot + run * (j + 0.5),
      z = grade + rise * (j + 1);
    p.box(u, 0.187, 5.411, run - 0.004, z - 0.301, 5.12, concrete);
    p.box(u - 0.038, z - 0.127, 5.418, run + 0.081, 0.135, 5.17, curb);
  }
  const path = p.object ?? p.form;
  const near = inner(right) - 0.187,
    far = inner(tip) - 0.187,
    end = outer(tip) + 0.16;
  path(
    [
      [right, top, near],
      [right, top, edge],
      [tip, low, end],
      [tip, low, far],
    ],
    0,
    concrete,
    "plan",
  );
  for (const [a, b] of [
    [near, far],
    [edge, end],
  ]) {
    path(
      [
        [right, top, a],
        [tip, low, b],
        [tip, 0.159, b],
        [right, 0.159, a],
      ],
      0,
      0x96938e,
    );
  }
  function bar(a, s, b, t, line, count) {
    const d = line(a),
      z = line(b),
      L = Math.hypot(b - a, z - d);
    const q = pivot(p, a, d, -Math.atan2(z - d, b - a));
    for (const h of [1.473, 2.991]) rail(q, 0, s + h, L, t + h, 0, 0.113, 0.125, iron);
    for (let j = 0; j <= count; j++) {
      const r = j / count;
      q.box(L * r, s + r * (t - s) - 0.283, 0, 0.119, 3.332, 0.128, iron);
    }
  }
  bar(foot + 0.12, grade + rise, left - 0.101, top, () => 3.07, 1);
  bar(46.901, grade + rise, left - 0.101, top, outer, 1);
  bar(left + 0.071, top, right - 0.104, top, outer, 2);
  bar(59.292, top, 77.033, low, inner, 4);
  bar(right + 0.077, top, 76.197, low, outer, 4);
}

function landing(f, p, x, y, width, run, depth, count, deck = width) {
  p.box(x, y, 0.108, 3.611, 7.68, 0.26, iron);
  p.box(x, y + 0.09, 0.257, 3.295, 7.359, 0.113, curb);
  p.box(x + 1.14, y + 3.16, 0.397, 0.479, 0.109, 0.207, silver);
  lamp(f, p, x, y + 8.34);
  const l = x - width / 2,
    r = x + width / 2,
    b = l + deck;
  p.box((l + b) / 2, y - 0.482, run / 2, deck, 0.482, run, concrete);
  for (const u of [l + 0.161, b - 0.161]) {
    for (const d of [0.45, run - 0.28]) p.box(u, -0.31, d, 0.286, y + 0.072, 0.314, curb);
    for (const h of [1.438, 2.91]) p.box(u, y + h, run / 2, 0.123, 0.119, run, dark);
    for (const d of [0.186, run - 0.144]) p.box(u, y - 0.11, d, 0.125, 3.115, 0.132, dark);
  }
  flight(f, p, x, width, y, depth, count, concrete, run, [l + 0.167, r - 0.159]);
  if (deck > width) {
    for (const h of [1.438, 2.91]) p.box((r + b) / 2, y + h, run - 0.144, b - r, 0.116, 0.12, dark);
    p.box(r, y - 0.134, run - 0.14, 0.124, 3.154, 0.126, dark);
  }
}

function eastPlant(f, p) {
  if (!f.roof?.length || Math.abs(f.h - 31.48) > 0.02) return;
  const at = roofAt(f);
  if (Math.abs(at(116, 38) - 18.77) > 0.02 || Math.abs(at(140, 39) - 13.99) > 0.02) return;
  // The original City housings carry grilles in two banks of six.
  for (const [x, y, z, side] of [
    [116.1, 38.09, 28.58, false],
    [96.26, 87.26, 28.73, true],
  ]) {
    for (const a of [-3.52, 0, 3.52])
      for (const d of [-1.781, 1.781]) rotor(f, p, x + (side ? d : a), y + (side ? a : d), z, 3.11);
  }
  function unit(x, y, w, d, top, body = silver, lid = white) {
    const h = at(x, y);
    if (!Number.isFinite(h) || top < h + 0.79) return;
    p.box(x, h - 0.08, -y, w - 0.16, 0.559, d - 0.16, curb);
    p.box(x, h + 0.39, -y, w, top - h - 0.57, d, body);
    p.box(x, top - 0.197, -y, w + 0.17, 0.198, d + 0.17, lid);
    if (f.fine && top - h > 2.39) {
      p.box(x, h + 0.88, -y + d * 0.5, w - 0.619, top - h - 1.598, 0.152, curb);
      const rows = Math.floor((top - h - 1.744) / 0.756);
      for (let i = 0; i < rows; i++)
        p.box(x, h + 1.15 + i * 0.756, -y + d * 0.5 + 0.081, w - 0.666, 0.139, 0.121, body);
    }
  }
  // A high rectangular lid between the upper brick wall and two
  // cabinets in the lower court. Keep the two original housings clear.
  unit(95.98, 62.41, 16.84, 25.426, 30.46, 0xc5c4b6, 0xd8d6c6);
  p.box(101.2, 30.46, -59.31, 2.91, 3.04, 2.17, zinc);
  p.box(101.2, 33.36, -59.31, 3.13, 0.316, 2.37, silver);
  unit(110.12, 16.67, 4.79, 6.58, 22.42, zinc);
  rotor(f, p, 111.11, 18.12, 22.43, 1.763);
  unit(114.06, 56.11, 11.49, 6.89, 26.48, curb, zinc);
  unit(114.79, 67.74, 11.88, 4.22, 27.56, 0x527e7e, 0x709c99);
  for (const [x, y, z] of [
    [116.13, 53.72, 37.41],
    [117.27, 57.49, 37.51],
  ]) {
    p.column(x, 26.24, -y, 2.05, 2.2, iron);
    p.column(x, 28.18, -y, 1.55, z - 28.19, zinc);
    p.column(x, z - 0.218, -y, 1.747, 0.245, silver);
    p.column(x, z, -y, 1.25, 0.064, dark);
  }
  // Short banks on the upper roof shifted or turned since 2010.
  for (const [x, y, w, d, z, dx, dy] of [
    [13.97, 33.91, 3.8, 6.43, 36.4, 0.17, 0.642],
    [22.93, 15.84, 3.84, 6.11, 36.38, 0.143, 0.54],
    [34.34, 16.11, 4.13, 6.67, 36.57, 0.18, -0.832],
    [47.06, 11.93, 4.13, 6.71, 36.54, 0.22, -0.831],
    [49.19, 33.25, 4.19, 6.41, 36.61, 0.13, 0.797],
    [42.611, 55.65, 4.037, 6.44, 36.64, 0.149, 0.29],
    [74.91, 35.93, 7.02, 3.74, 36.61, 0.926, 0.082],
  ]) {
    unit(x, y, w, d, z);
    rotor(f, p, x + dx, y + dy, z, 2.66);
  }
  unit(59.75, 9.92, 9.83, 8.53, 34.75, 0xbcbcb2, 0xcecfc6);
  p.box(59.66, 34.57, -9.75, 3.087, 4.557, 3.12, 0xd0cfc6);
  for (let i = 0; i < 3; i++) p.box(59.66, 37.66 + i * 0.482, -9.75, 3.262, 0.259, 3.362, iron);
  p.box(59.66, 39.032, -9.75, 3.44, 0.251, 3.491, white);
  unit(70.39, 68.854, 8.74, 8.52, 37.19);
  unit(60.86, 75.83, 7.22, 4.27, 36.96);
  if (!f.fine) return;
  // The thin lines follow the junctions visible across both flights.
  for (const [a, b, c, d] of [
    [14.42, 24.16, 83.36, 24.16],
    [83.14, 24.33, 83.14, 4.23],
    [14.51, 24.21, 14.51, 30.66],
    [26.28, 49.93, 64.15, 49.93],
    [63.96, 49.93, 63.96, 64.92],
  ])
    duct(p, at, a, b, c, d, 0.462, 32.42);
  for (const [a, b, c, d] of [
    [88.66, 4.615, 103.92, 4.615],
    [103.81, 4.47, 103.81, 48.96],
    [88.42, 6.76, 101.58, 6.76],
    [101.61, 6.61, 101.61, 49.39],
  ])
    duct(p, at, a, b, c, d, 0.621, 19.863);
}
// Two parallel City runs (9054 and 9055) flank the narrow service
// walk. The scan rises toward the door, below the fifth high window.
function sideWalk(f, p) {
  const x = 34.49,
    z = 2.818,
    low = ground(f, 33.83, 7.92) + 0.087;
  p.box(x, z - 0.114, 0.149, 3.88, 7.043, 0.41, iron);
  p.box(x, z, 0.369, 3.51, 6.716, 0.138, zinc);
  p.box(x + 1.147, z + 3.112, 0.534, 0.41, 0.124, 0.267, dark);
  p.box(x, z + 5.337, 0.453, 0.679, 0.461, 0.064, 0x9f4032);
  lamp(f, p, 35.21, 16.32);
  p.apron(
    [
      [30.347, 0.033],
      [37.33, 0.033],
      [37.33, 9.54],
      [30.347, 9.54],
    ],
    0xc8c1b2,
  );
  const length = 7.93;
  p.box(
    33.88,
    (low + z) / 2 - 0.299,
    length / 2,
    Math.hypot(length, z - low),
    0.299,
    5.759,
    concrete,
    Math.atan2(low - z, length),
    -Math.PI / 2,
  );
  for (const a of [31.24, 36.49]) {
    const q = pivot(p, a, 0, -Math.PI / 2);
    const path = p.object ?? p.form;
    const d = a < 33 ? 30.992 : 36.739;
    path(
      [
        [d, 0.118, 0],
        [d, z, 0],
        [d, low, length],
        [d, 0.118, length],
      ],
      0,
      concrete,
      "side",
    );
    for (const h of [1.51, 3.04]) rail(q, 0.578, z + h, 7.63, low + h, 0, 0.118, 0.109, iron);
    for (let j = 0; j < 3; j++)
      p.box(a, z - 0.26 + ((low - z) * j) / 2, 0.578 + j * 3.525, 0.13, 3.359, 0.129, iron);
  }
  p.column(30.69, ground(f, 30.69, 1.81) - 0.27, 1.81, 0.376, 4.96, 0xd2a422);
}
