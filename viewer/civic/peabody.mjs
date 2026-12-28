// Peabody and the Rindge Avenue Upper School. Keep the curved entry,
// long north classroom elevation, playground wing and gym separate.
import { pivot } from "../neighborhood-joinery.mjs";
import { arcade } from "../shopfronts/arcade.mjs";
import { stroke } from "../district-stonework.mjs";
import { glazing } from "./glazing.mjs";
import { pyramids } from "./school-lights.mjs";

const blue = 0x32639a,
  blueBlack = 0x1c3a55,
  cobalt = 0x5282aa,
  dark = 0x273c46,
  red = 0x975341,
  ivory = 0xe4dfce,
  silver = 0x929396,
  tile = 0x6290af,
  brick = 0x974c39;
export const peabody = {
  name: "Peabody School and Rindge Avenue Upper School",
  kind: "brick",
  tone: 0x9e5544,
  roof: 0x898476,
  use: "academic",
  bearing: 91.5554,
  frontWidth: 109.44,
  floors: 2,
  minH: 7.7,
  minW: 2.8,
  groundSection: true,
  seams: true,
  draw,
};

function ribbon(f, p, left, right, y, h) {
  const n = Math.max(1, Math.round((right - left) / 14.75)),
    w = (right - left) / n;
  p.box((right + left) / 2, y - 0.33, 0.11, right - left, h + 0.72, 0.29, dark);
  for (let i = 0; i < n; i++) {
    const x = left + w * (i + 0.5);
    glazing(f, p, x, y, w - 0.51, h, { cols: 4, rows: h > 6 ? 3 : 1, bar: 0.183, z: 0.368, tint: dark });
    p.box(x - w / 2, y - 0.2, 0.327, 0.34, h + 0.42, 0.33, dark);
  }
  p.box((right + left) / 2, y - 0.47, 0.27, right - left, 0.28, 0.82, silver);
}
function spandrel(f, p, x, y, w, h) {
  p.box(x, y, 0.094, w, h, 0.24, tile);
  if (f.dist < 226) {
    const n = Math.max(1, Math.round(h / 1.15));
    for (let j = 0; j < n; j++)
      stroke(p, x - w / 2, y + ((j + 0.5) * h) / n, x + w / 2, y + ((j + 0.5) * h) / n, 0.27, 0.16, blueBlack);
  }
}
function room(f, p, x, y, w, h, door = false) {
  p.box(x, y - 0.24, 0.091, w + 0.43, h + 0.47, 0.27, dark);
  glazing(f, p, x, y, w, h, {
    cols: Math.max(2, Math.round(w / 4.54)),
    z: 0.341,
    transom: h * 0.28,
    tint: dark,
    bar: 0.201,
    kind: door ? 3 : 1,
  });
  if (!door) p.box(x, y - 0.49, 0.17, w + 0.65, 0.39, 0.82, silver);
  else p.box(x, y - 0.48, 0.53, w + 0.61, 0.49, 1.31, silver);
}
function canopy(f, p) {
  const { w, h } = f;
  const y = h - 4.44;
  p.box(w / 2, y - 0.46, 0.41, w + 0.29, 4.98, 1.31, blue);
  p.box(w / 2, h - 0.13, 0.42, w + 0.41, 0.42, 1.62, silver);
  p.box(w / 2, y - 0.64, 0.42, w + 0.41, 0.39, 1.73, ivory);
  p.box(w / 2, y - 1.23, 0.11, w + 0.28, 0.71, 0.89, blueBlack);
  if (f.fine) {
    const n = Math.round(w / 1.24);
    for (let j = 1; j < n; j++) stroke(p, (w * j) / n, y - 0.24, (w * j) / n, h - 0.17, 1.11, 0.049, 0x254e76);
    for (let j = 0; j < 4; j++) stroke(p, 0, y + j * 1.03, w, y + j * 1.03, 1.123, 0.041, 0x254e76);
  }
}
function entry(f, p) {
  const { w } = f,
    y = (f.rise?.(10, -12) ?? 0) + 0.56;
  const area = [
    [-4.02, -19.69],
    [w - 0.27, -18.13],
    [w, 0],
    [0, 0],
  ];
  f.recess = arcade(f, 12.16, [[-Infinity, Infinity, null]]);
  p.form(
    area.map(([a, z]) => [a, 12.09, z]),
    0,
    ivory,
    "plan",
  );
  // A shallow turn in the back wall follows the straight classroom wing.
  const q = pivot(p, -3.93, -19.68, -0.06);
  q.box(13.29, 0.09, -0.18, 26.91, 12.23, 0.47, red);
  q.box(13.43, 1.31, 0.23, 21.61, 10.55, 0.39, blueBlack);
  glazing(f, q, 10.13, y, 11.47, 9.44, { cols: 4, z: 0.63, kind: 3, transom: 1.91, tint: dark, bar: 0.273 });
  glazing(f, q, 20.02, y + 1, 7.24, 8.46, { cols: 2, z: 0.609, transom: 1.91, tint: dark });
  q.box(10.18, y - 0.21, 0.31, 12.38, 0.33, 2.18, silver);
  p.box(w - 0.29, 0.08, -9.16, 0.78, 12.16, 18.63, brick);
  p.box(w - 1.27, 1.25, -1.39, 3.56, 11.21, 3.22, brick);
  for (const x of [2.18, w - 7.81]) {
    p.column(x, 0.19, -1.41, 2.04, 12.02, ivory);
    p.column(x, 0.08, -1.41, 2.19, 3.61, silver);
    p.column(x, 11.43, -1.41, 2.34, 0.56, silver);
  }
  p.sign(w / 2 + 2.32, 14.09, 1.24, 16.27, 2.42, "PEABODY SCHOOL", null, ivory);
  p.box(w - 1.31, 5.74, 0.26, 2.87, 2.41, 0.21, blueBlack);
  for (const x of [-9.7, -2.13, 22.99, 30.82, 38.48, 46.07, 53.74, 61.44]) {
    const z = 10.24 + (x - 4) * 0.058;
    p.column(x, (f.rise?.(x, z) ?? 0) + 0.22, z, 0.31, 3.49, dark);
  }
  for (let i = 0; i < 3; i++) p.box(w - 2.32 + i, 6.3, 0.41, 0.73, 1.2, 0.14, [ivory, cobalt, 0xb87c31][i]);
  p.apron(
    [
      [-5, -20],
      [w, -19],
      [w + 12, 11],
      [-19, 12.43],
      [-19, -12],
    ],
    0xcbc3ad,
  );
}
function lowBand(f, p) {
  const w = f.w;
  if (w > 20) {
    ribbon(f, p, 0.17, w - 0.17, 8.52, 3.03);
    for (const a of [0.28, 0.81]) {
      const x = a * w;
      spandrel(f, p, x, 2.72, 4.42, 2.27);
      room(f, p, x, 5.22, 4.03, 2.79);
    }
  }
}
function north(f, p) {
  const { w, h, bearing: a } = f;
  canopy(f, p);
  if (a > 22 && a < 24) entry(f, p);
  else if (a > 101 && a < 102) f.recess = arcade(f, 12.16, [[-Infinity, Infinity, null]]);
  else {
    lowBand(f, p);
    if (a > 19 && a < 21) {
      p.box(4.48, h - 4.36, 1.12, 8.01, 4.21, 0.15, blueBlack);
      p.sign(4.48, 14.13, 1.24, 7.73, 2.03, "PUBLIC SCHOOLS", null, ivory);
      p.sign(17.27, 14.02, 1.23, 16.49, 2.34, "RINDGE AVENUE", null, ivory);
    } else if (a > 15 && a < 17) p.sign(7.69, 14.02, 1.21, 14.38, 2.35, "UPPER SCHOOL", null, ivory);
  }
}
function classrooms(f, p, west) {
  const { w, h } = f;
  const n = Math.round(w / (west ? 14.3 : 15.1));
  if (!west) ribbon(f, p, 0.33, w - 0.33, 18.97, h - 20.03);
  for (let i = 0; i < n; i++) {
    const x = (w * (i + 0.5)) / n,
      ww = (w / n) * (west ? 0.68 : 0.61);
    if (west) {
      room(f, p, x, h - 9.44, ww, 7.71);
      spandrel(f, p, x, 11.7, ww + 0.33, 4.29);
    } else spandrel(f, p, x, 13.03, ww + 0.36, 5.31);
    if (atLibrary(f, x)) continue;
    const door = west && w > 140 && [2, 5, 8].includes(i);
    if (door) {
      const y = (f.rise?.(x, 0.33) ?? 0) + 0.49;
      room(f, p, x, y, 7.12, 9.99 - y, true);
    } else {
      const y = west ? 3.64 : 5.14;
      room(f, p, x, y, ww, west ? 7.14 : 7.31);
      spandrel(f, p, x, y - 2.64, ww + 0.34, 1.95);
    }
  }
}
function atLibrary(f, x) {
  // O’Neill occupies the footprint between these two points.
  return f.w > 175 && x > 89 && x < 123;
}
// A small concrete landing follows the street surface even where
// the school floor is considerably higher than the adjacent courtyard.
function landing(f, p, x) {
  const base = f.rise?.(x, 2.54) ?? 0,
    y = base + 1.47;
  room(f, p, x, y, 6.77, 8.28, true);
  p.box(x, base - 0.19, 2.44, 8.74, 1.68, 4.91, silver);
  p.box(x, base - 0.21, 5.48, 8.74, 1.12, 1.22, silver);
  p.apron(
    [
      [x - 4.43, 5.97],
      [x + 4.43, 5.97],
      [x + 4.43, 10.42],
      [x - 4.43, 10.42],
    ],
    ivory,
  );
  for (const t of [x - 4.17, x + 4.17]) {
    for (const d of [0.66, 4.54]) p.box(t, y - 0.07, d, 0.135, 3.07, 0.137, dark);
    p.box(t, y + 2.94, 2.72, 0.151, 0.153, 4.43, dark);
  }
}
function oldWing(f, p) {
  const { w, h, bearing: a } = f;
  // Both long edges of the join to Gately abut solid masonry.
  if (w < 12 || (Math.abs(w - 33.94) < 0.09 && Math.abs(a - 270.65) < 0.13)) return;
  if (h > 22 && a > 88 && a < 94) {
    const n = Math.floor(w / 13.3);
    for (let i = 0; i < n; i++) room(f, p, ((i + 0.5) * w) / n, h - 10.41, 10.58, 7.97);
  } else if (h > 20 && a < 29) {
    spandrel(f, p, w / 2, 6.77, w, 6.41);
    if (w > 18) landing(f, p, w / 2);
  } else if (h > 20 && w > 80) {
    p.box(w / 2, h - 1.01, 0.29, w, 0.27, 0.68, silver);
  } else if (h > 12) {
    spandrel(f, p, w / 2, 5.43, w, 4.63);
    const n = Math.ceil(w / 33);
    for (let i = 0; i < n; i++) {
      const x = ((i + 0.5) * w) / n;
      if (w > 25 && i === 0) landing(f, p, x);
      else room(f, p, x, 3.12, 7.01, 7.53);
    }
  }
}
function draw(f, p) {
  const { w, h, bearing: a, base } = f;
  if (f.front) pyramids(f, p);
  if (base) {
    if (base > 17.6 && base < 17.8 && w > 103 && a < 28) ribbon(f, p, 0.19, w - 0.19, 0.62, h - 1.82);
    else if (w > 20 && h > 11) ribbon(f, p, 1.81, w - 1.81, h - 8.39, 6.84);
    return true;
  }
  p.box(w / 2, h - 0.27, 0.063, w + 0.21, 0.37, 0.68, silver);
  if (Math.abs(h - 17.69) < 0.1 && (a < 25 || Math.abs(a - 101.73) < 0.1)) north(f, p);
  else if (Math.abs(h - 29) < 0.1 && w > 66) classrooms(f, p, false);
  else if (a > 268 && a < 274 && h > 25 && w > 29) classrooms(f, p, true);
  else if (Math.abs(w - 72.8) < 0.13 && Math.abs(a - 180.6) < 0.2) return true;
  else oldWing(f, p);
  return true;
}
