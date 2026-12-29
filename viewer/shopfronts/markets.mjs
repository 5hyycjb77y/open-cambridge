// Cambridge Street near Eighth Street and the corner at 635, and the low
// storefronts under the three bays at 724–732. See walk/SHOPFRONTS.md.
import { disk, rail, stroke } from "../district-stonework.mjs";
import {
  ink,
  iron,
  white,
  cream,
  bronze,
  slate,
  sand,
  band,
  light,
  cornice,
  shop,
  entrance,
  letters,
  facing,
  awning,
  sidingAbove,
} from "./joinery.mjs";

const frames = { minW: 2.2, minH: 5 };
const pale = 0xdad6cc,
  stone = 0xb2a092,
  oxblood = 0x653231;
const sash = { frame: white, sill: white, rows: 2, kind: 0 };
export const markets = {
  16669: { ...frames, bearing: 10, floors: 3, kind: "wood", tone: 0xe3cf84, paint: yellowBay, blind: [100, 280] },
  16667: { bearing: 10, floors: 3, kind: "wood", tone: 0xb5ab91, paint: shutters, blind: [100] },
  16680: { bearing: 10, floors: 3, kind: "wood", tone: 0xe3d3b7, paint: mill, blind: [280] },
  16681: { bearing: 10, floors: 2, kind: "wood", tone: 0xd7d6d0, paint: transoms, blind: [100, 280] },
  6718: { ...frames, bearing: 189, floors: 4, kind: "wood", tone: 0x92917d, paint: cornerBar },
  16682: {
    bearing: 101,
    seams: true,
    floors: 2,
    kind: "wood",
    tone: 0xdddcd4,
    paint: mansard,
    blind: [189, 281],
  },
  16709: { bearing: 190, floors: 3, kind: "wood", tone: 0xe6e3db, paint: splitGable, blind: [21] },
  6646: { bearing: 11, floors: 3, kind: "wood", tone: 0xb4b9ba, paint: threeBays, blind: [101, 281] },
  6653: { bearing: 10, floors: 3, kind: "wood", tone: 0x8b866f, paint: threeBays, blind: [100, 280] },
  // At 732, the widest north-facing wall is 73 feet behind the sidewalk.
  6658: {
    bearing: 10,
    frontX: 6199,
    frontY: -2106,
    floors: 3,
    kind: "wood",
    tone: 0x8b96a0,
    paint: threeBays,
    blind: [100, 280],
  },
};

function yellowBay(f, p) {
  const { w, h } = f;
  if (!facing(f, 10, 47) || h < 11) return;
  const flat = h > 31;
  cornice(f, p, white, flat || f.base ? 0.97 : 0.53);
  if (f.base) {
    light(f, p, 4.7, 1.94, 2.57, 4.97, sash);
    return true;
  }
  if (flat) {
    light(f, p, f.front ? 3.56 : 1.68, 23.89, 2.69, 5.13, sash);
    if (f.front) light(f, p, 2.83, 5.98, 3.76, 4.03, { frame: white, kind: 4, cols: 2, sill: white });
    else entrance(f, p, 2.37, 3.13, 9.98, white);
  } else {
    light(f, p, w / 2, 14.72, Math.min(2.44, w - 0.74), 4.72, sash);
    light(f, p, w / 2, 6.07, w - 0.38, 4.06, { frame: white, kind: 4, sill: white });
    for (const a of [0.11, w - 0.11]) p.box(a, 12.33, 0.129, 0.19, h - 12.38, 0.28, white);
  }
  band(f, p, 11.78, 0.72, 0.51, cream);
  if (f.fine) for (let x = 0.54; x < w - 0.3; x += 1.62) p.box(x, 11.35, 0.27, 0.29, 0.43, 0.51, pale);
  return true;
}

function shuttered(f, p, x, y, width, h, color) {
  light(f, p, x, y, width, h, sash);
  const a = Math.min(1.12, x - width / 2 - 0.2, f.w - x - width / 2 - 0.2);
  if (a < 0.36) return;
  for (const s of [-1, 1]) {
    const u = x + s * (width / 2 + 0.16 + a / 2);
    p.box(u, y, 0.075, a, h, 0.22, color);
    if (f.fine) {
      for (const level of [0.1, 0.53]) {
        p.box(u, y + level * h, 0.19, a * 0.73, 0.36 * h, 0.073, 0x231f21);
        p.box(u, y + level * h + 0.062, 0.231, a * 0.63, 0.36 * h - 0.12, 0.042, color);
      }
    }
  }
}

function shutters(f, p, s) {
  const side = facing(f, 280) && f.w > 32 && f.w < 33;
  if (!side && !f.front) return;
  sidingAbove(f, p, 10.82, s.tone, 0x897b6e, cream);
  cornice(f, p, white, 1.01);
  for (const y of [12.71, 20.52])
    for (const x of side ? [8.27, 22.45, 28.95] : [4.24, 11.39, 17.84])
      shuttered(f, p, x, y, side ? 2.86 : 2.52, y > 20 ? 4.87 : 4.56, ink);
  if (side) {
    light(f, p, 3.94, 3.24, 6.16, 4.95, { frame: white, kind: 6, sill: sand, cols: 2, seed: 0.263 });
    p.box(3.94, 9.47, 0.17, 8.05, 0.96, 0.44, stone);
    if (f.fine) {
      p.box(18.22, 6.82, 0.27, 0.15, 15.44, 0.43, bronze);
      p.box(18.22, 21.79, 0.59, 0.22, 0.49, 1.23, ink);
    }
  } else {
    entrance(f, p, 3.41, 3.6, 8.87, cream);
    shop(f, p, 6.31, 20.51, 8.44, { frame: bronze, panel: null, sill: 3.15, kind: 6, seed: 0.27, doorAt: 0.219 });
    band(f, p, 9.09, 1.01, 0.46, pale);
    letters(f, p, 11.41, 9.23, 0.51, 4.27, 0.79, "550", bronze);
  }
  return true;
}

function mill(f, p, s) {
  const side = facing(f, 100) && f.w > 50;
  if (!side && !f.front) return;
  sidingAbove(f, p, 13.09, s.tone, 0x8c4132, cream);
  cornice(f, p, white, 0.92);
  if (side) {
    for (const x of [10.17, 21.82, 33.04, 46.07])
      for (const y of [14.97, 24.5]) light(f, p, x, y, 2.62, 4.76, sash);
    return true;
  }
  for (const y of [14.97, 24.59]) for (const x of [5.53, 20.98]) shuttered(f, p, x, y, 2.45, 4.91, oxblood);
  band(f, p, 10.39, 2.51, 0.4, cream);
  band(f, p, 10.15, 0.24, 0.58, 0x836052);
  light(f, p, 7.89, 2.4, 11.89, 6.94, {
    kind: 2,
    cols: 2,
    rows: 2,
    split: 0.84,
    frame: bronze,
    seed: 0.68,
    bar: 0.18,
    sill: oxblood,
  });
  entrance(f, p, 17.68, 3.67, 9.28, ink);
  light(f, p, 22.75, 2.41, 5.34, 6.86, { frame: ink, kind: 2, seed: 0.68, rows: 2, split: 0.84, sill: oxblood });
  // In the City's October 2022 study the gold letters are on the glass.
  // Two short arcs and the millstone motif share a single type atlas.
  if (f.dist < 146) {
    const gold = 0xe8bc70;
    for (const x of [4.92, 10.86]) {
      for (const [i, c] of [..."ELMENDORF"].entries()) {
        const a = (i - 4) * 0.148;
        p.sign(
          x + 3.16 * Math.sin(a),
          3.72 + 3.16 * Math.cos(a),
          0.271,
          0.526,
          0.665,
          c,
          null,
          gold,
          0,
          false,
          -a,
        );
      }
      if (f.fine) {
        disk(p, x, 6.02, 0.265, 0.53, gold, 22);
        disk(p, x, 6.02, 0.272, 0.13, bronze, 12);
        for (let i = 0; i < 16; i++) {
          const a = (i * Math.PI) / 8;
          stroke(
            p,
            x + 0.14 * Math.cos(a),
            6.02 + 0.14 * Math.sin(a),
            x + 0.49 * Math.cos(a + 0.19),
            6.02 + 0.49 * Math.sin(a + 0.19),
            0.275,
            0.021,
            bronze,
          );
        }
      }
    }
    p.sign(4.92, 4.75, 0.263, 4.72, 0.58, "BAKING SUPPLIES", null, gold, 0, false, 0);
    p.sign(10.86, 3.31, 0.263, 4.86, 0.61, "COFFEE  PASTRIES", null, gold, 0, false, 0);
  }
  return true;
}

function transoms(f, p, s) {
  if (!f.front) return;
  const oak = 0x483a32,
    green = 0x32544d;
  cornice(f, p, white, 0.84);
  sidingAbove(f, p, 11.81, s.tone, 0x844235, white);
  for (const x of [4.5, 10.98, 16.77]) light(f, p, x, 15.31, 2.33, 5.19, sash);
  for (const [x, width] of [
    [3.49, 4.21],
    [9.02, 4.84],
    [14.12, 4.79],
  ]) {
    light(f, p, x, 2.66, width, 5.88, { frame: oak, kind: 6, seed: 0.12, cols: 2 });
    light(f, p, x, 8.89, width, 1.38, { frame: green, kind: 4, cols: 3 });
  }
  band(f, p, 10.68, 0.91, 0.41, oak);
  p.box(9.14, 8.58, 0.21, 15.33, 0.39, 0.52, green);
  entrance(f, p, 19.67, 3.59, 10.14, white);
  for (const x of [1, 6.03, 11.56, 16.82]) p.box(x, 0.03, 0.19, 0.29, 8.51, 0.54, oak);
  if (f.fine) for (const y of [3.53, 6.72]) p.box(3.46, y, 0.271, 4.01, 0.087, 0.086, bronze);
  return true;
}

function cornerBar(f, p) {
  const { w, h } = f;
  const front = facing(f, 189),
    chamfer = facing(f, 222) && w > 4;
  // Small runs on the side face the cross street and share the
  // cornice, with a mostly closed first storey towards the rear.
  const turn = facing(f, 285, 13) && w > 3.24 && h > 36;
  if (f.base || !(front || chamfer || turn)) return;
  const double = front && w > 6.29 && !f.front;
  const lighted = double || chamfer || turn || (front && w > 3.42 && w < 4.02);
  band(f, p, 0, 12.16, 0.111, 0x2a2929);
  band(f, p, 9.87, 2.04, 0.22, 0xb8b9b2);
  band(f, p, 11.76, 0.39, 0.55, ink);
  band(f, p, 29.08, h - 29.08, 0.114, 0x606665);
  band(f, p, 28.73, 0.75, 1.21, 0x413c37);
  if (f.fine) for (let a = 0.38; a < w - 0.26; a += 1.13) p.box(a, 28.29, 0.46, 0.35, 0.53, 0.81, bronze);
  if (lighted) {
    for (const y of [12.91, 21.93, 31.65]) {
      const wide = double || (turn && w > 5.95),
        ww = wide ? 4.91 : 2.31;
      if (y > 30) p.box(w / 2, y - 0.46, 0.21, ww + 0.61, 6.08, 0.56, pale);
      light(f, p, w / 2, y, ww, 4.91, { ...sash, cols: wide ? 2 : 1, z: y > 30 ? 0.604 : 0.284 });
      if (y < 30 && front)
        for (const dir of [-1, 1]) p.box(w / 2 + dir * (ww / 2 + 0.45), y, 0.134, 0.59, 4.95, 0.29, iron);
    }
  }
  if (f.front) {
    entrance(f, p, 2.91, 3.36, 8.21, ink, 0.21, 7);
    light(f, p, 5.81, 1.97, 1.52, 6.21, { kind: 6, frame: iron, seed: 0.741 });
    letters(f, p, w / 2, 10.17, 0.34, w - 0.34, 1.21, "LONE STAR", ink);
  } else if (w > 3 && (!turn || w > 6.65))
    light(f, p, w / 2, 2.18, w - 0.78, 6.03, { cols: w > 5 ? 2 : 1, frame: iron, kind: 6, seed: 0.414 });
  for (const y of [1.75, 8.33]) band(f, p, y, 0.24, 0.42, iron);
  return true;
}

// The City roof rises 8.8 feet in the first 2.3 feet behind the eave.
// Sit shallow dormer cheeks on that slope only if it is still present.
// The face and painted glass stay behind the plane of the wall below.
function dormers(f, p) {
  if (!f.fine) return;
  const supported = f.roof?.some((triangle) =>
    triangle.some(([X, Y, h]) => {
      const depth = (Y - f.Y) * f.u - (X - f.X) * f.v;
      return Math.abs(h - 32.63) < 0.07 && Math.abs(depth - 2.3) < 0.06;
    }),
  );
  if (!supported) return;
  for (const x of [4.41, 11.67, 21.91, 34.11, 47.03]) {
    const a = x - 1.61,
      b = x + 1.61,
      y = f.h + 1.17;
    p.form(
      [
        [a, y],
        [b, y],
        [b, y + 4.68],
        [x, y + 5.27],
        [a, y + 4.68],
      ],
      -0.22,
      white,
    );
    for (const s of [a, b])
      p.form(
        [
          [s, y, -0.22],
          [s, y + 4.68, -0.22],
          [s, y + 4.68, -1.68],
        ],
        0,
        pale,
        "side",
      );
    p.form(
      [
        [a, y + 4.68, -0.18],
        [x, y + 5.27, -0.18],
        [x, y + 5.27, -1.83],
        [a, y + 4.68, -1.68],
      ],
      0,
      slate,
      "plan",
    );
    p.form(
      [
        [x, y + 5.27, -0.18],
        [b, y + 4.68, -0.18],
        [b, y + 4.68, -1.68],
        [x, y + 5.27, -1.83],
      ],
      0,
      slate,
      "plan",
    );
    for (const dx of [-1.72, 1.72]) rail(p, x, y + 5.31, x + dx, y + 4.66, -0.19, 0.19, 0.31, cream);
    p.box(x, y + 0.09, -0.19, 2.61, 3.98, 0.13, slate);
    p.box(x, y + 2.02, -0.119, 2.59, 0.13, 0.086, white);
    p.box(x, y, -0.11, 2.86, 0.18, 0.24, cream);
  }
}

function mansard(f, p) {
  const end = facing(f, 11) && f.w > 24;
  if (!end && !f.front) return;
  const { w } = f,
    blue = 0x1d467e;
  cornice(f, p, cream, 0.69);
  if (end) {
    for (const x of [5.44, 13.33, 21.7]) light(f, p, x, 15.74, 2.68, 4.95, sash);
    band(f, p, 0, 10.64, 0.122, 0x803e34);
    shop(f, p, 0.41, w - 0.51, 9.66, {
      doorAt: 0.82,
      panel: null,
      width: 4.28,
      sill: 3.41,
      frame: ink,
      seed: 0.581,
    });
    awning(f, p, w / 2, w + 0.21, 9.91, blue, 3.02);
    letters(f, p, w / 2, 9.55, 3.461, 11.43, 0.62, "ALBERT’S MARKET");
  } else {
    dormers(f, p);
    for (const x of [17.84, 31.71, 47.47]) light(f, p, x, 15.79, 2.87, 4.93, sash);
    for (const x of [4.59, 10.82, 17.88]) light(f, p, x, 4.98, 3.27, 4.16, sash);
    entrance(f, p, 32.01, 4.22, 9.13, bronze);
    // The little entrance roof is several feet clear of the blue awning.
    p.box(32.01, 9.58, 1.34, 8.16, 0.45, 2.84, white);
    for (const dx of [-3.37, 3.37]) {
      p.box(32.01 + dx, 0, 0.35, 0.54, 9.61, 0.81, white);
      rail(p, 32.01 + dx, 7.26, 32.01 + dx + 0.01, 9.49, 0.77, 0.18, 1.28, pale);
    }
    p.form(
      [
        [27.93, 10.01, 2.72],
        [36.09, 10.01, 2.72],
        [34.78, 11.56, 0.08],
        [29.24, 11.56, 0.08],
      ],
      0,
      slate,
      "plan",
    );
    for (const side of [-1, 1]) {
      const x = 32.01 + side * 4.08;
      p.form(
        [
          [x, 10.01, 0.08],
          [x, 10.01, 2.72],
          [x - 1.31 * side, 11.56, 0.08],
        ],
        0,
        slate,
        "side",
      );
    }
    p.box(50.82, 0, 0.059, 7.32, 10.11, 0.14, 0x833f34);
    light(f, p, 50.94, 3.47, 6.23, 5.87, { kind: 2, frame: ink, cols: 2, seed: 0.581 });
    awning(f, p, 49.19, 10.67, 9.91, blue, 3.02);
    // Close the wedge where the blue cloth turns around the corner.
    // The two valances meet at a bias-cut panel.
    p.form(
      [
        [w - 0.04, 11.88, 0.31],
        [w - 0.04, 9.91, 3.39],
        [w + 3.39, 9.91, -0.13],
        [w + 0.31, 11.88, -0.13],
      ],
      0,
      blue,
      "plan",
    );
    p.form(
      [
        [w - 0.04, 9.46, 3.39],
        [w + 3.39, 9.46, -0.13],
        [w + 3.39, 9.92, -0.13],
        [w - 0.04, 9.92, 3.39],
      ],
      0,
      blue,
    );
    if (f.fine)
      for (const x of [37.58, 43.86]) {
        p.box(x, 8.26, 0.46, 2.39, 1.43, 0.98, zinc);
        for (let j = 0; j < 6; j++) p.box(x, 8.39 + j * 0.201, 0.99, 1.99, 0.084, 0.09, slate);
      }
  }
  return true;
}
const zinc = 0x888784;

function splitGable(f, p) {
  if (f.base || !facing(f, 190) || Math.abs(f.w - 16) > 0.22) return;
  const left = f.bearing < 190;
  const apex = left ? f.w : 0;
  rail(p, apex, 43.21, f.w - apex, 32.78, 0.16, 0.58, 0.82, white);
  light(f, p, left ? 12.84 : 3.35, 32.82, 2.38, 4.77, sash);
  light(f, p, left ? 7.6 : 8.8, 23.26, 2.51, 5.16, sash);
  light(f, p, left ? 3.96 : 9.41, 12.61, 2.39, 5.33, sash);
  // A short jog in the municipal wall divides the centre sash.
  for (const y of [12.56, 23.16]) light(f, p, left ? f.w - 0.71 : 0.71, y, 1.25, 5.24, sash);
  band(f, p, 10.67, 0.44, 0.57, white);
  if (left) {
    entrance(f, p, 4.26, 3.69, 8.24, cream);
    light(f, p, 11.75, 3.06, 7.84, 4.91, { kind: 6, seed: 0.616, frame: ink, cols: 2, sill: stone });
  } else {
    entrance(f, p, 2.32, 3.83, 8.1, ink, 0.19, 7);
    light(f, p, 9.57, 3.08, 9.99, 4.88, { kind: 6, seed: 0.616, frame: ink, cols: 2, sill: stone });
  }
  const a = left ? 7.47 : 0,
    b = left ? f.w : f.w - 0.48;
  awning(f, p, (a + b) / 2, b - a, 8.33, 0x28282a, 2.03);
  if (left) letters(f, p, 11.76, 7.96, 2.47, 8.21, 0.61, "SILK ROAD");
  else letters(f, p, 7.12, 7.96, 2.47, 12.96, 0.61, "UYGHUR CUISINE");
  if (f.fine)
    for (const x of [4.73, 11.06]) {
      p.box(x, 11.47, 0.52, 0.15, 0.13, 1.04, ink);
      p.box(x, 11.23, 0.99, 0.64, 0.31, 0.56, ink);
    }
  return true;
}

// Each has its own projecting bay in the survey. The last oriel is
// on the opposite side. No continuous façade bridges the three lots.
function threeBays(f, p, s) {
  const { w, h, row } = f,
    bakery = row === 6658,
    cafe = row === 6646;
  if (f.base || h < 34 || w > 11 || !facing(f, 10, 48)) return;
  const flat = w > 9,
    bay = w > 6 && !flat;
  const masonry = bakery ? 0x967861 : cafe ? 0x734030 : 0x63322e;
  sidingAbove(f, p, 13.62, s.tone, masonry, pale);
  cornice(f, p, white, 1.13, true);
  const x = flat ? (bakery ? 4.51 : cafe ? 5.66 : 6.09) : bay ? (bakery ? 3.86 : cafe ? 3.28 : 4.17) : w / 2;
  for (const y of bakery ? [19.52, 27.51] : cafe ? [16.84, 25.75] : [17.57, 26.06])
    light(f, p, x, y, flat ? 2.85 : bay ? 2.39 : 2.04, bakery ? 3.9 : 4.56, sash);
  band(f, p, 10.06, 2.93, 0.18, bakery ? 0xd0c1a9 : 0xaeb4b6);
  band(f, p, 13.04, 0.32, 0.58, cream);
  band(f, p, 9.91, 0.21, 0.44, bronze);
  if (flat) {
    if (cafe) {
      entrance(f, p, 2.23, 3.24, 8.79, bronze);
      light(f, p, 7.21, 3.19, 5.25, 5.46, { frame: ink, kind: 2, seed: 0.711, sill: sand });
    } else if (bakery) {
      entrance(f, p, 4.21, 4.17, 9.11, bronze);
      light(f, p, 8.18, 3.79, 2.66, 5.17, { frame: bronze, kind: 4, sill: pale });
      letters(f, p, w / 2, 10.82, 0.253, 8.98, 1.73, "CENTRAL", oxblood);
    } else {
      light(f, p, w / 2, 4.08, w - 1.81, 5.42, { frame: white, kind: 1, sill: pale, cols: 2 });
      letters(f, p, w / 2, 10.67, 0.24, 4.86, 1.49, "728", ink);
    }
  } else if (bay) {
    if (cafe) {
      shop(f, p, 0.19, w - 0.19, 8.89, {
        doorAt: 0.29,
        width: 2.98,
        frame: bronze,
        kind: 2,
        seed: 0.712,
        sill: 3.42,
      });
      p.box(w / 2, 10.57, 0.298, w - 0.14, 2.21, 0.29, 0x4a2b36);
      letters(f, p, w / 2, 11.43, 0.47, w - 0.23, 1.18, "SOUPER", 0xeacf85);
      letters(f, p, w / 2, 10.71, 0.47, w - 0.27, 0.84, "ROLL-UP CAFE", cream);
    } else
      light(f, p, w / 2, bakery ? 4.1 : 4.2, w - 0.64, 5.16, {
        frame: bakery ? bronze : white,
        kind: bakery ? 6 : 1,
        sill: pale,
        cols: 2,
        seed: 0.718,
      });
  } else if (!cafe && !bakery && f.bearing > 300) entrance(f, p, w / 2, 3.08, 9.06, bronze);
  else
    light(f, p, w / 2, 3.91, w - 0.61, 5.29, {
      kind: cafe ? 2 : bakery ? 6 : 1,
      frame: bronze,
      sill: stone,
      seed: 0.714,
    });
  if (bakery && bay && f.fine) {
    // A pair of brackets and a projecting bakery sign above the display.
    for (const y of [14.76, 18.46]) p.box(w / 2, y, 1.7, 0.19, 0.17, 3.51, bronze);
    p.box(w / 2, 14.81, 2.13, 0.34, 3.62, 3.39, oxblood);
    for (const d of [-1, 1])
      p.sign(w / 2 + d * 0.186, 15.41, 2.13, 3.23, 2.29, "BAKERY", null, cream, (d * Math.PI) / 2);
  }
  return true;
}
