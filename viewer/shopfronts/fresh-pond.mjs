// The bakery sits a driveway back from Concord. The other two fronts
// follow the bend toward the rotary. Dimensions are in local feet.
import { disk, rail } from "../district-stonework.mjs";
import { ground } from "../neighborhood-east-joinery.mjs";
import { cafeTable } from "../neighborhood-patio.mjs";
import { pivot, planter } from "../neighborhood-joinery.mjs";
import {
  awning,
  band,
  bronze,
  clapboards,
  cream,
  entrance,
  facing,
  ink,
  iron,
  letters,
  light,
  sidingAbove,
  white,
} from "./joinery.mjs";
import { coversRoof } from "./flat-roof.mjs";

const shop = { kind: "brick", minW: 2.2, minH: 5, bearing: 211, floors: 1 };
export const freshPond = {
  11501: { ...shop, tone: 0x9d5945, paint: bakery },
  11693: { ...shop, floors: 2, tone: 0x934532, paint: longSign },
  11822: { ...shop, floors: 2, bearing: 220, kind: "stucco", tone: 0xc4a372, paint: coffee, seams: true },
};

const oyster = 0xe4ddcd,
  tarnish = 0x959380,
  coal = 0x292827,
  canvas = 0xf9efd6;
function planterBox(f, p, x, z, i) {
  const y = ground(f, x, z) - 0.087;
  const h = i % 3 === 0 ? 2.65 : 2.07;
  p.box(x, y - 0.16, z, 1.16, h + 0.16, 1.16, coal);
  p.box(x, y + h - 0.67, z, 1.33, 0.71, 1.33, iron);
  p.box(x, y + h - 0.14, z, 1.42, 0.17, 1.42, ink);
  if (f.fine) planter(p, x, y + h - 0.96, z, 1.18, ink, i % 2 ? 0xb35738 : 0xe9b16f);
  else p.box(x, y + h, z, 1.29, 0.83, 1.28, 0x49612b);
}

function court(f, p) {
  p.apron(
    [
      [0.36, -0.05],
      [f.w + 0.17, -0.05],
      [f.w + 0.17, 4.51],
      [0.36, 4.51],
    ],
    0xd9d3c9,
  );
  if (f.dist > 178) return;
  // Keep the two clear approaches at 9.8 and 22.3 feet. The tables
  // sit on paving whose elevation varies along the apron.
  const near = pivot(p, 5.84, 12.17, Math.PI / 2);
  cafeTable({ ...f, rise: (x, d) => f.rise?.(5.84 + d, 12.17 - x) }, near, 0, 0, iron, canvas);
  for (const [x, d, shade] of [
    [15.82, 6.14, false],
    [16.37, 13.17, true],
    [31.31, 6.45, false],
    [35.61, 13.05, true],
  ]) {
    cafeTable(f, p, x, d, shade ? iron : cream, shade ? canvas : null);
  }
  for (const [i, x] of [1.92, 6.46, 12.74, 17.21, 26.62, 30.73, 37.74].entries())
    planterBox(f, p, x, i < 2 ? 18.4 : 17.27, i);
}

function bakery(f, p) {
  const { w, h } = f;
  band(f, p, h - 0.88, 0.77, 0.51, oyster);
  band(f, p, h - 0.21, 0.185, 0.73, white);
  band(f, p, h - 1.07, 0.116, 0.35, tarnish);
  if (!f.front) {
    if (facing(f, 121)) {
      // A shallow second ridge reaches this side of the building.
      rail(p, 0.03, h, 14.18, 12.1, 0.21, 0.37, 0.57, oyster);
      rail(p, 14.18, 12.1, w - 0.03, h, 0.21, 0.37, 0.57, oyster);
    }
    return true;
  }
  band(f, p, -0.32, 0.91, 0.124, 0x988778);
  for (const [x, width, top, n] of [
    [9.8, 3.13, 7.69, "409"],
    [22.32, 3.24, 7.96, "407"],
  ]) {
    entrance(f, p, x, width, top, coal, 0.314);
    p.box(x, ground(f, x) + 2.36, 0.469, width - 0.18, 0.195, 0.084, coal);
    letters(f, p, x, top - 1.08, 0.51, 1.59, 0.58, n, white);
  }
  for (const [x, y, width] of [
    [15.2, 2.49, 4.05],
    [33.22, 2.58, 7.94],
  ]) {
    light(f, p, x, y, width, 8.03 - y, {
      frame: coal,
      sill: tarnish,
      kind: 6,
      seed: 0.581,
      cols: x < 17 ? 1 : 2,
    });
    p.box(x, 8.14, 0.115, width + 0.44, 0.19, 0.37, tarnish);
    if (f.fine) p.box(x, 3.81, 0.29, width, 0.096, 0.124, coal);
  }
  const x = 26.31;
  disk(p, x, 6.83, 0.33, 1.44, coal);
  disk(p, x, 6.83, 0.362, 1.36, canvas);
  letters(f, p, x, 6.56, 0.401, 2.77, 0.56, "LA SAISON", ink);
  if (f.fine) {
    letters(f, p, x, 6.14, 0.405, 1.73, 0.359, "BAKERY", iron);
    for (const u of [4.33, 18.96, 38.92]) {
      p.box(u, 7.39, 0.221, 0.67, 0.81, 0.51, coal);
      p.box(u, 7.49, 0.443, 0.49, 0.54, 0.134, canvas);
    }
    p.box(19.08, 0.13, 0.77, 1.41, 2.34, 1.48, 0x65615c);
    p.box(19.08, 2.41, 0.77, 1.55, 0.144, 1.51, tarnish);
  }
  court(f, p);
  return true;
}

const linen = 0xdddcd6,
  cordovan = 0x7d3840,
  awningBrown = 0x825645;
function signBoard(f, p, y) {
  const { w } = f;
  // Set the whole assembly on one line despite the 0.3 ft jog in the wall.
  const d = f.front ? 0.44 : 0.74;
  p.box(w / 2, y, d - 0.28, w, 2.97, 0.63, bronze);
  p.box(w / 2, y + 0.18, d + 0.05, w, 2.66, 0.077, cordovan);
  for (const dy of [0.09, 2.86]) p.box(w / 2, y + dy, d + 0.082, w, 0.11, 0.088, 0xb58b6c);
}

function gable(f, p, edge, peak) {
  const { w, h } = f;
  if (edge > 0) clapboards(f, p, edge, linen, white);
  const a = 9.11;
  p.form(
    [
      [0, h],
      [a, peak],
      [w, h],
    ],
    0.023,
    linen,
  );
  for (const x of [0, w]) rail(p, x, h, a, peak, 0.16, 0.38, 0.61, white);
  if (!f.fine) return;
  for (let v = 0.42; v < peak - h - 0.18; v += 0.42) {
    const u = v / (peak - h),
      l = u * a,
      r = w - (w - a) * u;
    p.box((l + r) / 2, h + v, 0.042, r - l, 0.042, 0.048, 0xb5b4a9);
  }
}

// Thin metal arms carry fine stripes. The short projection and the
// low front edge follow the laser profile. Keep the raised fascia clear.
function striped(f, p, x, span) {
  const n = f.fine ? 23 : 11;
  const l = x - span / 2,
    r = x + span / 2;
  for (let i = 0; i < n; i++) {
    const a = l + (i * span) / n,
      b = a + span / n;
    const cloth = i % 2 ? cream : awningBrown;
    p.form(
      [
        [a, 8.77, 0.43],
        [a, 7.23, 2.48],
        [b, 7.23, 2.48],
        [b, 8.77, 0.43],
      ],
      0,
      cloth,
      "plan",
    );
    p.box((a + b) / 2, 6.82, 2.47, b - a, 0.426, 0.069, cloth);
  }
  for (const u of [l, r]) p.box(u, 7.123, 1.37, 0.115, 0.115, 2.28, cream);
}
function longSign(f, p) {
  const { w, h } = f;
  if (f.base) {
    if (facing(f, 121) && w > 18) {
      // Upper half of the east side. The little window crosses the eave.
      gable(f, p, 0.12, 27.58 - f.base);
      light(f, p, 7.68, 2.07, 4.88, 2.86, { kind: 1, frame: iron, cols: 2, sill: white });
      light(f, p, 9.21, 10.22, 2.46, 3.19, { kind: 0, rows: 2, frame: white, sill: white });
      return true;
    }
    return;
  }
  if (facing(f, 211) && w < 14) {
    signBoard(f, p, 8.82);
    entrance(f, p, 2.06, 3.06, 7.25, bronze);
    light(f, p, 8.09, 2.19, 7.33, 4.65, { frame: bronze, kind: 2, seed: 0.164, cols: 2, sill: 0x743d29 });
    return true;
  }
  if (!f.front) {
    if (facing(f, 301) && h > 20) {
      gable(f, p, 11.91, 27.58);
    }
    if (facing(f, 121) && w > 40) return true;
    return;
  }
  p.apron(
    [
      [-0.04, -0.55],
      [45.59, -0.55],
      [45.59, 5.05],
      [-0.04, 5.87],
    ],
    0xe3ddd4,
  );
  sidingAbove(f, p, 11.84, linen, 0x934532, white);
  band(f, p, h - 0.49, 0.45, 0.391, white);
  band(f, p, h - 0.17, 0.15, 0.81, tarnish);
  for (const [x, span] of [
    [8.22, 8.14],
    [16.99, 3.09],
    [25.45, 8.04],
  ]) {
    light(f, p, x, 12.44, span, 3.95, { kind: 1, frame: bronze, sill: linen, cols: span > 4 ? 3 : 2 });
  }
  signBoard(f, p, 8.82);
  letters(f, p, 16.91, 9.26, 0.571, 12.56, 2.04, "489 CONCORD", cream);
  if (f.fine) {
    p.box(16.91, 9.22, 0.551, 12.26, 0.058, 0.059, cream);
    for (const x of [14.51, 19.34]) {
      p.box(x, 17.12, 1.09, 0.087, 0.093, 2.14, iron);
      p.box(x, 17.03, 2.08, 0.23, 0.153, 0.29, bronze);
    }
  }
  // The stripe awnings only cover the glazing either side of the
  // raised double entry. The sign continues onto the low addition.
  for (const [x, a] of [
    [7.24, 8.31],
    [25.35, 7.84],
  ]) {
    light(f, p, x, 2.51, a, 5.19, { frame: bronze, kind: 2, seed: 0.163, cols: 2, sill: 0x743d29 });
    striped(f, p, x, a + 1.29);
  }
  const x = 16.76,
    y = ground(f, x) + 0.83;
  p.box(x, -0.18, 1.81, 7.08, y + 0.16, 3.63, 0x864131);
  p.box(x, y - 0.14, 1.81, 7.18, 0.16, 3.68, 0xa46141);
  for (const u of [x - 1.53, x + 1.53]) {
    p.box(u, y, 0.19, 3.02, 7.05, 0.31, linen);
    light(f, p, u, y + 2.71, 2.32, 3.66, {
      frame: white,
      rows: 3,
      cols: 2,
      kind: 2,
      seed: 0.161,
      z: 0.397,
      bar: 0.069,
    });
    p.box(u, y + 1.74, 0.41, 2.13, 0.36, 0.086, iron);
    for (const d of [-0.6, 0.6]) p.box(u + d, y + 0.32, 0.399, 0.86, 1.14, 0.061, white);
  }
  if (f.fine)
    for (const u of [x - 4.29, x + 4.29]) planter(p, u, ground(f, u, 2.17) - 0.06, 2.17, 1.75, ink, 0xa6332d);
  return true;
}

const clay = 0x916443,
  pastry = 0xe8cb97,
  toast = 0xad8353,
  plaster = 0xdebc89;
const orange = 0xef7317,
  rose = 0xbd244e;

// Three existing raised housings, with the fan at a different end of
// each lid in the aerial. Leave their dimensions to the City roof mesh.
function lids(f, p) {
  if (!f.roof || f.dist > 264) return;
  for (const [x, d, w, l, a, dx, dz] of [
    [22.95, -33.71, 7.04, 4.27, -0.052, -1.89, 0.07],
    [34.97, -34.84, 4.42, 7.56, -0.018, -0.07, -1.92],
    [40.59, -26.33, 7.38, 4.28, -0.015, 1.96, 0],
  ]) {
    const h = 29.04;
    if (!coversRoof(f, x, d, w - 0.32, l - 0.44, h) || !coversRoof(f, x + dx, d + dz, 2.35, 2.35, h)) continue;
    p.box(x, h - 0.024, d, w - 0.06, 0.092, l - 0.06, 0xc3c6bf, 0, a);
    const u = x + dx,
      v = d + dz;
    p.column(u, h + 0.061, v, 2.48, 0.073, tarnish);
    p.column(u, h + 0.12, v, 2.11, 0.041, iron);
    if (f.fine) {
      p.column(u, h + 0.156, v, 0.511, 0.034, tarnish);
      for (let j = 0; j < 4; j++) p.box(u, h + 0.163, v, 2.26, 0.035, 0.068, 0x8d8d8b, 0, (j * Math.PI) / 4);
    }
  }
}

function capital(f, p) {
  const { h } = f;
  band(f, p, -0.37, 4.26, 0.107, toast);
  for (const [delta, height, depth, tone] of [
    [0, 0.22, 0.85, clay],
    [0.21, 0.26, 0.72, plaster],
    [0.47, 0.64, 0.53, pastry],
    [1.11, 0.21, 0.49, clay],
    [1.31, 0.76, 0.34, plaster],
    [2.03, 0.17, 0.63, pastry],
  ])
    band(f, p, h - delta - height, height, depth, tone);
  if (f.fine) for (const y of [14.31, 18.33, 22.35, 26.37]) band(f, p, y, 0.044, 0.093, toast);
}

function lamp(f, p, x, y) {
  if (!f.fine) return;
  p.box(x, y, 0.22, 0.37, 1.21, 0.35, bronze);
  p.column(x, y + 0.15, 0.44, 0.39, 1.14, coal);
  p.column(x, y + 0.09, 0.44, 0.36, 0.069, oyster);
}

function office(f, p, x, w, arch = false, paired = false) {
  const sill = 15.36;
  p.box(x, sill - 0.47, 0.097, w + 0.91, 7.21, 0.139, pastry);
  light(f, p, x, sill, w, 6.12, {
    frame: bronze,
    rows: 2,
    split: 0.32,
    cols: paired ? 2 : 1,
    kind: 1,
    seed: x > 18 ? 0.294 : 0.655,
    bar: 0.148,
    z: 0.31,
    sill: plaster,
    arch: arch ? 1.63 : 0,
  });
  if (f.fine && arch) {
    p.form(
      [
        [x - 0.21, 23.68],
        [x + 0.21, 23.68],
        [x + 0.36, 24.61],
        [x - 0.36, 24.61],
      ],
      0.28,
      toast,
    );
  }
}

function towerEntry(f, p, side) {
  const { w } = f;
  const x = side ? 7.88 : w / 2;
  for (const c of [-1, 0, 1]) office(f, p, x + c * 3.81, 3.02, c === 0);
  band(f, p, 14.19, 0.264, 0.47, pastry);
  for (const u of [0.55, w - 0.55]) lamp(f, p, u, 9.82);
  awning(f, p, x, 13.71, 9.17, orange, 2.91);
  // Two coloured panels of lettering, on both faces of the tower.
  p.box(x, 12.03, 0.15, 13.92, 1.92, 0.31, coal);
  letters(f, p, x - 3.24, 11.74, 0.346, 7.03, 2.39, "DUNKIN’", orange);
  letters(f, p, x + 3.39, 11.74, 0.346, 7.11, 2.39, "DONUTS", rose);
  if (side) {
    entrance(f, p, 5.24, 3.98, 9.26, bronze);
    p.box(10.45, 0.21, 0.129, 5.26, 9.09, 0.283, toast);
    p.box(10.45, 0.21, 0.264, 4.89, 8.76, 0.15, plaster);
  } else {
    entrance(f, p, 8.32, 6.91, 9.24, bronze);
    for (const a of [3.51, 13.04]) light(f, p, a, 1.01, 2.04, 8.13, { kind: 6, seed: 0.616, frame: bronze });
  }
}

// The aerial shows a brick terrace between the two paved approaches.
// Its outline stops short of the public walk. The tables move seasonally.
function terrace(f, p) {
  const pad = 0xe1d7c9;
  p.apron(
    [
      [-0.23, -0.05],
      [15.24, -0.05],
      [15.24, 19.11],
      [-0.23, 19.11],
    ],
    pad,
  );
  p.apron(
    [
      [15.24, -0.05],
      [35.37, -0.05],
      [35.37, 19.11],
      [15.24, 19.11],
    ],
    0xb2765c,
  );
  p.apron(
    [
      [35.37, -0.05],
      [57.82, -0.05],
      [57.82, 19.11],
      [35.37, 19.11],
    ],
    pad,
  );
  p.apron(
    [
      [51.17, -0.05],
      [51.17, -54.76],
      [57.82, -54.76],
      [57.82, -0.05],
    ],
    pad,
  );
  p.apron(
    [
      [-0.23, 19.11],
      [57.82, 19.11],
      [57.82, 25.19],
      [-0.23, 24.12],
    ],
    pad,
  );
  cafeTable(f, p, 20.83, 12.39, iron, orange);
  cafeTable(f, p, 31.02, 12.21, iron, null);
  if (f.dist > 176) return;
  // A short hedge runs up to the first tables.
  const y = ground(f, 8.01, 7.61);
  p.box(7.57, y - 0.22, 7.61, 13.61, 0.48, 2.68, bronze);
  for (let i = 0; i < 9; i++) {
    const x = 1.57 + i * 1.5;
    p.box(x, y + 0.11, 7.59, 1.62, 2.93 + 0.18 * Math.sin(i), 2.44, i % 3 ? 0x465b2c : 0x405426);
    if (f.fine)
      for (let j = 0; j < 4; j++)
        p.box(
          x - 0.51 + 0.35 * j,
          y + 2.76 + 0.19 * Math.sin(3 * i + j),
          7.6 - 0.6 * Math.cos(j + i),
          0.62,
          0.61,
          0.97,
          j % 2 ? 0x607533 : 0x556e2c,
          0.41,
          0.19 * i,
        );
  }
}
function coffee(f, p) {
  if (f.base) return true;
  const { w, h } = f;
  if (h < 18) return true;
  capital(f, p);
  if (h > 30) {
    towerEntry(f, p, facing(f, 131));
    return true;
  }
  band(f, p, 13.41, 0.84, 0.35, plaster);
  band(f, p, 13.21, 0.24, 0.53, pastry);
  band(f, p, 13.09, 0.123, 0.41, clay);
  if (f.front) {
    for (const a of [3.83, 13.61, 23.34]) office(f, p, a, 5.69, false, true);
    office(f, p, 31.17, 2.89);
    for (let j = 0; j < 5; j++)
      light(f, p, 3.91 + j * 6.75, 2.73, 6.49, 5.62, {
        kind: 6,
        seed: 0.616,
        frame: bronze,
        cols: 2,
        sill: clay,
      });
    awning(f, p, w / 2, w - 0.26, 8.29, orange, 2.03);
    if (f.fine)
      for (let j = 0; j < 10; j++) {
        const x = 1.74 + j * 3.45;
        p.box(x, 12.19, 0.57, 0.084, 0.096, 1.11, iron);
        p.column(x, 11.98, 1.16, 0.41, 0.26, bronze);
        p.column(x, 11.89, 1.16, 0.57, 0.12, iron);
      }
    terrace(f, p);
    lids(f, p);
    return true;
  }
  if (facing(f, 130) && w > 40) {
    office(f, p, 2.45, 2.74);
    for (const x of [16.91, 27.21]) office(f, p, x, 5.18, false, true);
    for (const x of [8.72, 34.18]) p.box(x, 0.03, 0.21, 1.19, h - 2.29, 0.49, plaster);
    for (const x of [10.38, 30.26]) lamp(f, p, x, 9.91);
    p.box(21.86, 0.04, 0.19, 3.39, 7.72, 0.31, bronze);
    p.box(21.86, 0.24, 0.35, 3.03, 7.22, 0.14, 0x71442d);
    p.box(21.86, 7.58, 0.4, 3.63, 0.27, 0.52, toast);
    if (f.fine) {
      p.box(20.76, 3.35, 0.48, 0.18, 0.87, 0.167, tarnish);
      p.box(21.86, 9.89, 0.46, 1.32, 0.39, 0.87, bronze);
    }
    return true;
  }
  // The ground floor along the drive is obscured in the view.
  if (w > 12) for (let i = 0, n = Math.floor(w / 8); i < n; i++) office(f, p, (w * (i + 0.5)) / n, 3.94);
  return true;
}
