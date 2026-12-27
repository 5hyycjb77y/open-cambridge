// Four lots where the house or shop in the photograph is smaller than
// the largest bounding box. Match the street return, roof and bay before
// drawing. The larger building on each lot keeps its existing appearance.
import { pivot } from "../neighborhood-joinery.mjs";
import { disk, rail } from "../district-stonework.mjs";
import {
  band,
  flight,
  cornice,
  entrance,
  facing,
  light,
  letters,
  row,
  sidingAbove,
  clapboards,
  brass,
  bronze,
  cream,
  ink,
  iron,
  white,
  slate,
} from "./joinery.mjs";

const dormers = { minH: 2.45, minW: 2.2 };
export const companions = {
  6842: { ...dormers, kind: "wood", tone: 0xc5c5a6, bearing: 190, floors: 2, paint: office },
  6911: {
    ...dormers,
    groundSection: true,
    kind: "wood",
    tone: 0xa7b4b9,
    bearing: 189,
    floors: 1,
    paint: rearHouse,
  },
  16718: { minW: 2.2, minH: 5, kind: "brick", tone: 0x7f5147, bearing: 190, floors: 2, paint: bay, blind: [100] },
  6378: {
    minW: 2.2,
    minH: 5,
    kind: "wood",
    tone: 0xe4e2d9,
    bearing: 297,
    floors: 2,
    paint: pediment,
    blind: [27, 117],
  },
};
const porcelain = 0xeeeae3,
  shadow = 0x302c28,
  granite = 0x888480,
  pewter = 0x5e6568;
const sash = { kind: 0, frame: porcelain, sill: porcelain, head: white, rows: 2 };
const trim = { kind: 0, frame: cream, sill: cream, rows: 2 };

function raised(f, p, x, w, y, color, z = 0.22) {
  p.box(x, y, z, w, 7, 0.24, color);
  for (const a of [x - w / 2 - 0.09, x + w / 2 + 0.09]) p.box(a, y - 0.08, z + 0.21, 0.18, 7.33, 0.26, porcelain);
  p.box(x, y + 7, z + 0.18, w + 0.41, 0.25, 0.35, porcelain);
  light(f, p, x, y + 3.38, w - 0.75, 3.14, { kind: 4, frame: color, z: z + 0.16, cols: 2, rows: 2 });
  if (!f.fine) return;
  for (const d of [-1, 1]) p.box(x + d * w * 0.214, y + 0.47, z + 0.14, w * 0.345, 2.39, 0.09, color);
  disk(p, x - w * 0.393, y + 2.98, z + 0.28, 0.091, brass, 10);
}

// Each dormer in these City roofs is split into two nearly coplanar
// halves. Use both actual triangles and follow their common ridge.
function cheek(f, p, left, rise, paint) {
  const { w, h } = f;
  const a = left ? 0 : w,
    b = w - a;
  rail(p, a, h - 0.14, b, h + rise - 0.14, 0.16, 0.235, 0.38, paint);
  rail(p, a, h - 0.47, b, h + rise - 0.47, 0.163, 0.094, 0.22, slate);
  const pane = Math.min(w - 0.3, 1.23);
  light(f, p, left ? w - pane / 2 - 0.048 : pane / 2 + 0.048, 0.16, pane, h - 0.45, {
    kind: 0,
    frame: paint,
    rows: 2,
    sill: paint,
  });
  p.box(left ? 0.11 : w - 0.11, 0, 0.057, 0.21, h, 0.16, paint);
  return true;
}

function office(f, p) {
  const { w, base } = f;
  if (base > 26) {
    if (facing(f, 190)) return cheek(f, p, w > 2.49, 0.51, white);
    return true;
  }
  if (base) {
    cornice(f, p, porcelain, 0.93, true);
    for (const x of [4.89, 12.44, 17.76]) light(f, p, x, 2.84, 2.62, 5.16, sash);
    return true;
  }
  if (facing(f, 280) && w > 43) {
    for (const y of [5.06, 14.29]) row(f, p, y, 5.09, [0.16, 0.35, 0.514, 0.742], 2.63, sash);
    cornice(f, p, porcelain, 0.83);
    return true;
  }
  if (!f.front) return;
  band(f, p, 0, 3.41, 0.18, 0x67382f);
  cornice(f, p, porcelain, 0.83);
  p.box(3.77, 0.08, 0.145, 6.39, 10.64, 0.21, shadow);
  flight(f, p, 3.77, 5.69, 1.82, 1.73, 3, bronze);
  raised(f, p, 3.77, 3.62, 1.85, bronze, 0.29);
  for (const x of [0.51, 7.04]) {
    p.box(x, 0, 0.34, 0.65, 10.64, 0.8, porcelain);
    for (const [y, l] of [
      [0.08, 1.12],
      [2.62, 0.4],
      [8.87, 0.37],
      [10.14, 0.43],
    ])
      p.box(x, y, 0.43, 1.03, l, 1.02, porcelain);
    if (f.fine) for (let i = 0; i < 4; i++) p.box(x, 9.32 + i * 0.19, 0.43 + i * 0.1, 0.54, 0.21, 0.65, white);
  }
  p.box(3.76, 10.4, 0.35, 7.45, 0.51, 1.13, white);
  for (const [x, l] of [
    [11.15, 6.18],
    [20.78, 4.22],
  ]) {
    light(f, p, x, 3.67, l, 5.64, { frame: ink, kind: 2, sill: bronze, seed: 0.73 });
    p.box(x, 8.99, 0.313, l, 0.12, 0.16, ink);
  }
  entrance(f, p, 16.37, 3.26, 9.32, ink);
  const x = (w + 7.64) / 2;
  p.box(x, 9.42, 0.31, w - 7.62, 2.88, 0.55, 0x262425);
  letters(f, p, x, 10.32, 0.599, w - 9.14, 1.18, "JR ASSOCIATES", 0xe4c581);
  p.box(x, 9.31, 0.42, w - 7.6, 0.14, 0.73, ink);
  return true;
}

// The roof projects 3.61 ft beyond the two doors. Open just those
// three planes on the Illustrated copy. The closed solid is also the
// source for picking and movement and is never edited.
function rearHouse(f, p) {
  const { w, base } = f;
  if (base > 16) {
    if (facing(f, 189)) return cheek(f, p, w > 2.64, 2.52, porcelain);
    return true;
  }
  if (!base && Math.abs(f.h - 11.84) < 0.05 && Math.abs(w - 3.61) < 0.05 && (facing(f, 99) || facing(f, 279))) {
    f.omit = true;
    return true;
  }
  if (!facing(f, 189)) return;
  if (base) {
    for (const x of [7.02, 10.73]) light(f, p, x, 0.24, 1.93, 1.87, { frame: white, kind: 4 });
    cornice(f, p, white, 0.54);
    return true;
  }
  if (f.h > 16) {
    band(f, p, 0, 3.48, 0.17, 0x756e61);
    band(f, p, 3.4, 0.28, 0.34, porcelain);
    for (const x of f.front ? [4.48, 10.91] : [6.11, 12.82]) {
      light(f, p, x, 5.71, 2.58, 4.83, sash);
      if (f.front) light(f, p, x + 0.19, 1.17, 2.57, 1.62, { frame: pewter, cols: 2, kind: 4 });
    }
    cornice(f, p, porcelain, 0.84);
    const pipe = f.front ? w - 1.29 : 1.29;
    p.column(pipe, 0, 0.43, 0.29, f.h - 0.49, white);
    if (f.fine) for (const y of [2.06, 8.5, 13.1]) p.box(pipe, y, 0.28, 0.42, 0.1, 0.28, pewter);
    return true;
  }
  if (Math.abs(f.h - 11.84) > 0.05 || Math.abs(w - 16.13) > 0.05) return;
  const recess = 3.61,
    brick = 0x74352b,
    edge = 0.49;
  f.recess = recess;
  f.tone = 0x949c9b;
  const inside = pivot(p, 0, -recess, 0);
  for (const x of [2.81, 13.67]) {
    raised(f, inside, x, 2.96, 3.02, porcelain);
    const m = x < 5 ? x + 2.39 : x - 2.39;
    inside.box(m, 7.01, 0.41, 0.82, 1.03, 0.28, ink);
    inside.box(m, 7.93, 0.57, 0.92, 0.13, 0.27, bronze);
  }
  const center = (edge - recess) / 2;
  p.box(w / 2, 2.71, center, w + 0.17, 0.31, recess + edge, granite);
  p.box(w / 2, -0.46, center, w - 0.06, 3.16, recess + edge - 0.14, brick);
  p.box(w / 2, 11.09, center, w + 0.5, 0.54, recess + edge + 0.15, 0x909b9a);
  p.box(w / 2, 11.59, center, w + 0.77, 0.16, recess + edge + 0.36, white);
  for (const x of [2.39, w - 2.39])
    flight(f, p, x, 4.37, 3.02, 3.48, 3, brick, edge, x < 5 ? 4.41 : w - 4.41, false);
  for (const x of [0.32, 4.65, 11.48, w - 0.32]) p.box(x, 2.94, 0.23, 0.14, 8.19, 0.14, ink);
  for (const y of [3.25, 5.76, 5.94]) p.box(w / 2, y, 0.2, 6.84, 0.1, 0.14, ink);
  if (f.fine)
    for (let i = 0; i < 15; i++) {
      const x = 4.85 + 0.458 * i;
      for (const [a, b, c, d] of [
        [0, 3.25, 0.14, 3.8],
        [0.14, 3.8, 0, 4.57],
        [0, 4.57, 0, 5.83],
      ])
        rail(p, x + a, b, x + c, d, 0.2, 0.064, 0.09, ink);
    }
  return true;
}

// The bottom bay at 819 is deeper than the little bay above, with
// a shorter head. Keep each of the three sets of splays independent.
function bay(f, p) {
  const { w, base } = f;
  const umber = 0x574037,
    limestone = 0xd4c9b9;
  if (base) {
    if (!facing(f, 190, 42)) return;
    // The two filler runs share triangles with the lower brick.
    // Lay the siding over these pieces as well as over the entrance.
    clapboards(f, p, 2.13, porcelain, white);
    band(f, p, 1.91, 0.38, 0.57, umber);
    band(f, p, 2.25, 0.17, 0.39, white);
    cornice(f, p, umber, 0.46);
    // Flat fillers between the bay and the ends are solid.
    if (!facing(f, 190) || w > 3.8)
      light(f, p, w / 2, 3.03, Math.min(2.49, w - 1.14), 5.54, { ...sash, frame: white, sill: umber });
    return true;
  }
  if (f.front) {
    sidingAbove(f, p, 15.13, porcelain, 0x78493c, umber);
    cornice(f, p, umber, 0.41);
    light(f, p, 2.95, 17.44, 2.93, 5.44, { ...sash, frame: white, sill: umber });
    band(f, p, 14.71, 0.48, 0.62, umber);
    const top = 2.54;
    flight(f, p, 3.88, 7.48, top, 3.34, 4, 0x8e5842, 0, 0.36);
    p.box(3.73, top, 0.06, 6.83, 9.58, 0.11, shadow);
    for (const [x, paint] of [
      [1.92, 0x3e2d24],
      [5.29, porcelain],
    ]) {
      p.box(x, top, 0.19, 2.94, 7.27, 0.19, paint);
      light(f, p, x, top + 7.49, 2.81, 1.77, { kind: 4, frame: umber });
      if (f.fine) {
        for (const [dx, dy] of [
          [0, 0.48],
          [-0.44, 0],
          [0.44, 0],
          [0, -0.48],
        ])
          p.box(x + dx, top + 5.45 + dy, 0.31, 0.31, 0.31, 0.081, ink, Math.PI / 4);
        for (const i of [1.02, 3.64]) p.box(x, top + i, 0.298, 0.63, 0.16, 0.045, brass);
        disk(p, x - 1, top + 3, 0.358, 0.092, brass);
      }
    }
    for (const x of [0.27, 3.6, 7.08]) p.box(x, top, 0.23, 0.21, 9.32, 0.38, limestone);
    return true;
  }
  if (f.h < 12 && facing(f, 190, 42)) {
    const side = facing(f, 190) ? 0 : 1;
    band(f, p, 0, 0.79, 0.12, granite);
    band(f, p, 6.14, 0.22, 0.55, limestone);
    light(f, p, w / 2, 6.43, w - (side ? 2.04 : 1.18), 3.97, { kind: 4, frame: umber, cols: 2 });
    if (facing(f, 190)) {
      light(f, p, w / 2, 0.94, 3.19, 2.05, { kind: 4, frame: granite, cols: 2 });
      if (f.fine)
        for (let i = 0; i < 8; i++) p.box(w / 2 - 1.58 + i * 0.45, 0.81, 0.38, 0.055, 2.39, 0.078, iron);
    }
    cornice(f, p, umber, 0.43);
    return true;
  }
  if (facing(f, 280) && w > 31) {
    sidingAbove(f, p, 15.13, porcelain, 0x76463e, umber);
    row(f, p, 16.94, 5.37, [0.13, 0.41, 0.77], 2.78, trim);
    cornice(f, p, umber, 0.54);
    return true;
  }
}

function canopy(f, p) {
  const x = 4.32,
    w = 10.88;
  const clay = 0x744135;
  const y = 2.88;
  // The western end of the wall on Prospect runs up to the bottom tread.
  flight(f, p, 4.96, 7.52, y, 6.11, 4, clay, 3, 1.32);
  p.box(x, -0.38, 1.44, 9.56, y + 0.22, 2.88, clay);
  p.box(x, y - 0.15, 1.48, 9.74, 0.19, 3.02, granite);
  raised(f, p, x, 3.39, y, 0x6e7069);
  light(f, p, x, y + 7.38, 3.46, 1.27, { frame: porcelain, kind: 4, cols: 3 });
  for (const d of [-1, 1]) {
    const u = x + d * 4.23;
    p.box(u, 0.04, 2.04, 1.02, y + 0.16, 1.31, clay);
    p.column(u, y, 2.21, 0.57, 8.42, porcelain);
    for (const [v, l] of [
      [0, 1.61],
      [1.68, 0.27],
      [8.07, 0.52],
    ])
      p.box(u, y + v, 2.21, 0.85, l, 0.85, white);
    for (const v of [2.01, 7.85]) p.column(u, y + v, 2.21, 0.78, 0.17, white);
  }
  p.box(x, 11.2, 1.52, w, 0.65, 3.33, porcelain);
  p.box(x, 11.8, 1.52, w + 0.42, 0.16, 3.62, pewter);
  const top = 13.54;
  p.form(
    [
      [x - w / 2, 11.88],
      [x, top],
      [x + w / 2, 11.88],
    ],
    3.21,
    porcelain,
  );
  for (const d of [-1, 1]) {
    rail(p, x, top, x + (d * w) / 2, 11.94, 1.68, 0.18, 3.48, pewter);
    rail(p, x, top - 0.19, x + (d * w) / 2, 11.75, 3.34, 0.23, 0.15, white);
  }
  p.box(9.06, 6.79, 0.28, 1.11, 0.89, 0.56, iron);
}

// The peak at Prospect splits at the top of the bay. The right-hand
// attic light therefore belongs to an elevated triangle 25.2 ft up.
function pediment(f, p) {
  const { w, h, base } = f;
  if (base) {
    if (facing(f, 297) && w > 7) {
      rail(p, 0, 12.52, w, 5.96, 0.16, 0.51, 0.69, white);
      rail(p, 0, 12.08, w, 5.52, 0.21, 0.12, 0.61, pewter);
      light(f, p, 3.88, 1.64, 2.69, 4.72, sash);
    } else if (facing(f, 207) && w > 5) {
      return cheek(f, p, w > 5.16, 4.22, white);
    }
    return true;
  }
  if (f.front) {
    rail(p, 0, h - 0.19, w, 37.72, 0.16, 0.51, 0.69, white);
    rail(p, 0, h - 0.64, w, 37.27, 0.21, 0.12, 0.61, pewter);
    band(f, p, 23.24, 0.32, 0.87, pewter);
    band(f, p, 22.88, 0.34, 0.47, porcelain);
    light(f, p, 11.49, 27.09, 2.69, 4.81, sash);
    for (const x of [4.14, 11.59]) light(f, p, x, 17.63, 2.78, 4.53, sash);
    light(f, p, 11.59, 5.24, 2.79, 6.27, sash);
    band(f, p, 0, 2.51, 0.134, pewter);
    canopy(f, p);
    return true;
  }
  const isBay = facing(f, 297, 53) && w < 8;
  const side = facing(f, 207) && w > 15 && w < 16;
  if (!isBay && !side) return;
  band(f, p, 0, 2.57, 0.163, pewter);
  cornice(f, p, white, 0.72);
  band(f, p, 13.17, 0.35, 0.65, granite);
  band(f, p, 12.92, 0.21, 0.42, porcelain);
  for (const x of [0.19, w - 0.19]) p.box(x, 2.5, 0.11, 0.38, h - 2.9, 0.26, porcelain);
  const cx = side ? 4.19 : facing(f, 297) ? 4.11 : w / 2;
  const width = side ? 2.96 : facing(f, 297) ? 3.3 : 2.21;
  for (const y of [5.26, 16.49]) light(f, p, cx, y, width, 6.08, sash);
  return true;
}
