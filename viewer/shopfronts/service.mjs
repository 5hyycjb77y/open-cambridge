// Concord Avenue service buildings. Keep the doors on the return that
// faces the pumps. Neither street address gives the actual approach.
import { rail } from "../district-stonework.mjs";
import { band, entrance, facing, garage, ink, iron, letters, light, white } from "./joinery.mjs";
import { coversRoof } from "./flat-roof.mjs";

const flat = { minW: 2.2, minH: 5, kind: "metal", seams: true, floors: 1, use: "industrial" };
export const service = {
  11618: { ...flat, bearing: 335, tone: 0xd6d5ce, paint: pond },
  11809: { ...flat, bearing: 148, tone: 0xcfccc4, paint: sunoco },
};

const steel = 0x7b807d,
  pearl = 0xe3e3de,
  shadow = 0x404542,
  ash = 0xb1b5af;
const yellow = 0xffd53b,
  red = 0xc13e38,
  blue = 0x22579b;

// A wide opening crosses two slightly offset wall runs. Divide at the
// actual change of plane. Keep the jambs at the two outside edges.
function bay(f, p, l, r, top, first) {
  const x = (l + r) / 2,
    w = r - l;
  const start = Math.max(0.16, (f.rise?.(x, 0.41) ?? 0) + 0.31);
  p.box(x, start - 0.23, 0.103, w, top - start + 0.46, 0.29, ink);
  light(f, p, x, start + 0.08, w - 0.081, top - start - 0.26, {
    kind: 4,
    frame: ink,
    z: 0.31,
    seed: 0.27,
    bar: 0.069,
  });
  const end = first ? l : r;
  p.box(end, -0.19, 0.22, 0.37, top + 0.37, 0.59, ash);
  p.box(x, top, 0.22, w, 0.28, 0.62, steel);
  if (f.fine) for (let i = 0; i < 3; i++) p.box(x, top - 0.41 * (i + 0.54), 0.42, w, 0.064, 0.134, iron);
}

function panels(f, p) {
  const { w, h } = f;
  band(f, p, -0.39, 0.92, 0.14, ash);
  if (!f.fine) return;
  for (let x = 0.31; x < w - 0.19; x += 0.414) p.box(x, 0.49, 0.061, 0.034, h - 0.57, 0.038, 0xbabbb5);
}

function roofStand(f, p) {
  if (!f.fine || !f.roof) return;
  // The two bright strips are visible in 2018, 2021 and 2026.
  // The scan resolves a high narrow top, but no readable sign face.
  const shape = f.roof.some((t) =>
    t.some(
      ([x, y, z]) =>
        Math.abs(z - 16.41) < 0.04 && Math.hypot(x - f.X - 23.23 * f.u, y - f.Y - 23.23 * f.v) < 0.05,
    ),
  );
  if (!shape) return;
  for (const x of [14.43, 16.89]) {
    for (const d of [-3.67, -9.77]) p.box(x, 14.52, d, 0.29, 6.38, 0.31, steel);
    p.box(x, 20.69, -6.77, 1.42, 4.81, 8.09, ash);
    p.box(x, 25.48, -6.77, 1.61, 0.138, 8.21, pearl);
  }
  for (const d of [-3.87, -9.51]) p.box(15.66, 20.52, d, 3.21, 0.35, 0.51, iron);
  p.column(10.6, 14.09, -21.76, 1.03, 5.76, steel);
  p.column(10.6, 19.76, -21.76, 1.43, 0.33, pearl);
}

function pond(f, p) {
  const { w, h } = f;
  if (f.base) return true;
  panels(f, p);
  if (facing(f, 63)) {
    band(f, p, h - 0.61, 0.55, 0.82, white);
    for (const x of [16.31, 20.29]) light(f, p, x, 5.69, 2.16, 2.06, { kind: 4, frame: ash });
    for (const x of [11.98, 24.22]) {
      p.box(x, -0.07, 0.147, 2.73, 8.06, 0.21, steel);
      p.box(x, 0.13, 0.29, 2.44, 7.71, 0.16, ash);
      if (f.fine) p.box(x + 0.92, 3.17, 0.47, 0.11, 0.73, 0.17, iron);
    }
    return true;
  }
  const next = facing(f, 330, 2);
  if (!f.front && !next) {
    band(f, p, h - 0.57, 0.47, 0.68, pearl);
    return true;
  }
  const ridge = next ? 0 : w,
    end = w - ridge;
  p.form(
    [
      [0, 10.54],
      [w, 10.54],
      [end, h],
      [ridge, 16.41],
    ],
    0.134,
    0x777971,
  );
  rail(p, end, h - 0.12, ridge, 16.28, 0.33, 0.55, 0.84, pearl);
  band(f, p, 9.34, 1.28, 0.37, white);
  if (next) {
    bay(f, p, 0.05, 2.56, 9.18, false);
    garage(f, p, 11.64, 9.43, 9.22, "glass", iron);
    p.box(19.1, 6.67, 0.24, 2.48, 2.74, 0.14, pearl);
    letters(f, p, 19.1, 7.34, 0.352, 2.51, 1.15, "480", red);
    return true;
  }
  bay(f, p, 17.29, w - 0.037, 9.18, true);
  // A secondary pitched hood shelters the office under the main gable.
  const x = 10.19;
  p.form(
    [
      [0.05, 9.11],
      [x, 12.29],
      [16.77, 10.28],
      [16.77, 9.11],
    ],
    0.52,
    pearl,
  );
  for (const [u, y] of [
    [0.05, 9.11],
    [16.77, 10.28],
  ]) {
    p.form(
      [
        [u, y, 0.12],
        [x, 12.29, 0.12],
        [x, 12.29, 1.44],
        [u, y, 1.44],
      ],
      0,
      ash,
      "plan",
    );
    rail(p, u, y, x, 12.29, 1.45, 0.46, 0.23, white);
  }
  letters(f, p, 9.42, 10.02, 0.58, 9.83, 1.16, "FRESH POND GAS", ink);
  letters(f, p, 9.42, 9.21, 0.58, 8.79, 0.93, "AUTO REPAIR", red);
  light(f, p, 5.57, 3.57, 9.71, 4.89, { kind: 1, frame: ash, cols: 3, sill: white, z: 0.26 });
  entrance(f, p, 13.14, 3.27, 8.28, iron);
  light(f, p, 13.14, 8.45, 3.05, 0.72, { kind: 4, frame: ash, z: 0.32 });
  p.apron(
    [
      [-0.81, -1.56],
      [46.42, -2.39],
      [46.42, 4.33],
      [-0.81, 6.6],
    ],
    0xd0cbc0,
  );
  roofStand(f, p);
  return true;
}

function shopLid(f, p) {
  if (!f.fine || !coversRoof(f, 18.03, -27.23, 10.33, 7.94)) return;
  const h = f.h;
  p.box(18.03, h - 0.065, -27.23, 10.33, 0.23, 7.94, ash);
  for (const x of [15.96, 21.12]) {
    p.box(x, h + 0.11, -27.3, 3.59, x < 17 ? 2.39 : 1.94, 5.11, steel);
    const y = h + (x < 17 ? 2.48 : 2.03);
    p.box(x, y, -27.3, 3.67, 0.12, 5.19, pearl);
    p.column(x, y + 0.11, -27.9, 2.63, 0.11, shadow);
    for (let i = 0; i < 4; i++) p.box(x, y + 0.205, -27.9, 2.55, 0.051, 0.075, ash, 0, (Math.PI * i) / 4);
  }
}

function sunoco(f, p) {
  const { w, h } = f;
  if (f.base) return true;
  band(f, p, -0.28, 1.19, 0.15, steel);
  band(f, p, h - 0.42, 0.39, 0.61, white);
  const next = facing(f, 148) && w > 20 && w < 24;
  if (!f.front && !next) {
    if (facing(f, 238) && w > 48) {
      // The side is seen edge-on. Return only the upper trim.
      band(f, p, 14.9, 0.24, 0.32, pearl);
      band(f, p, 13.42, 1.39, 0.18, yellow);
    }
    return true;
  }
  const d = next ? 2.76 : 4.13;
  p.box(w / 2, 9.53, d / 2, w, 4.89, d, pearl);
  p.box(w / 2, 10.47, d, w, 2.69, 0.08, next ? red : yellow);
  p.box(w / 2, 9.49, d / 2, w, 0.12, d + 0.13, steel);
  if (f.fine) for (let x = 2.41; x < w; x += 4.75) p.box(x, 9.411, d / 2, 1.31, 0.085, 1.08, white);
  if (next) {
    letters(f, p, 11.51, 10.35, d + 0.081, 12.76, 2.49, "SERVICE", white);
    bay(f, p, 0.053, 3.72, 9.09, false);
    garage(f, p, 10.63, 9.42, 9.13, "shadow", iron);
    return true;
  }
  p.form(
    [
      [18.49, 10.47],
      [26.71, 13.16],
      [w, 13.16],
      [w, 10.47],
    ],
    d + 0.061,
    red,
  );
  for (let i = 0; i < 4; i++) {
    const a = 17.66 + i * 0.67;
    p.form(
      [
        [a, 10.47],
        [a + 0.23, 10.47],
        [a + 8.66, 13.16],
        [a + 8.22, 13.16],
      ],
      d + 0.078,
      0xde7f24,
    );
  }
  letters(f, p, 9.61, 10.07, d + 0.09, 14.09, 3.34, "SUNOCO", blue);
  // The office lights have separate awning transoms.
  light(f, p, 7.38, 3.14, 10.08, 3.64, { kind: 6, seed: 0.09, cols: 3, frame: ash });
  entrance(f, p, 14.69, 3.01, 6.84, steel);
  for (const x of [14.69, 21.67, 26.29]) light(f, p, x, 7.07, 2.71, 1.39, { kind: 4, frame: ash });
  light(f, p, 19.97, 2.93, 6.47, 3.87, { kind: 6, seed: 0.096, frame: ash, cols: 2 });
  light(f, p, 26.22, 3.28, 2.64, 3.45, { kind: 6, seed: 0.096, frame: ash });
  bay(f, p, 29.02, w - 0.059, 9.08, true);
  p.apron(
    [
      [-1.91, -0.19],
      [34.89, -0.19],
      [57.48, 1.31],
      [57.48, 7.31],
      [-1.91, 7.31],
    ],
    0xd9d6cd,
  );
  shopLid(f, p);
  return true;
}
