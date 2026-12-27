// From Garden Street to the bend past Huron. The frontage at 197
// has a short diagonal face between two very different elevations.
import { disk, rail } from "../district-stonework.mjs";
import { pivot } from "../neighborhood-joinery.mjs";
import {
  band,
  balcony,
  cornice,
  entrance,
  facing,
  flight,
  garage,
  ink,
  iron,
  light,
  letters,
  sand,
  sidingAbove,
  slate,
  white,
  cream,
  bronze,
  brass,
} from "./joinery.mjs";

const spans = { minW: 2.2, minH: 5 };
export const concord = {
  9093: { minW: 1.53, minH: 3.1, bearing: 36, kind: "wood", tone: 0x984536, floors: 2, paint: redGable },
  10375: { ...spans, bearing: 264, kind: "wood", tone: 0xd6c8b7, floors: 3, paint: practice, blind: [130] },
  10491: {
    ...spans,
    bearing: 211,
    kind: "concrete",
    tone: 0xe4e5e6,
    floors: 1,
    use: "industrial",
    paint: service,
  },
  10522: { ...spans, bearing: 214, kind: "wood", tone: 0xeee8d8, floors: 2, paint: portico },
};
const ivory = 0xf2ebda,
  straw = 0xe0d6c1,
  charcoal = 0x282527,
  brick = 0x814936,
  putty = 0xdad5c8;
const blackSash = { frame: charcoal, sill: ivory, head: ivory, rows: 2, bar: 0.11, kind: 0 };
const six = { ...blackSash, rows: 4, cols: 3, bar: 0.06 };

function casing(f, p, x, y, w, h, opt) {
  for (const d of [-1, 1]) p.box(x + d * (w / 2 + 0.12), y - 0.11, 0.11, 0.22, h + 0.26, 0.21, ivory);
  light(f, p, x, y, w, h, opt);
  if (f.fine && opt === six) p.box(x, y + h / 2 - 0.06, 0.266, w, 0.12, 0.14, ink);
}

function redGable(f, p) {
  const { w, h, base } = f;
  if (base > 20) {
    // The three chimneys and three small dormers already have their
    // own triangles. Color those planes without duplicating a stack.
    if (base + h > 32 && w < 3.1) {
      f.kind = "brick";
      f.tone = 0x744031;
      band(f, p, h - 0.3, 0.26, 0.24, brick);
      band(f, p, h - 0.12, 0.13, 0.35, iron);
    } else if (facing(f, 126) && w < 2.2) {
      const left = w < 1.85;
      const a = left ? 0 : w;
      rail(p, a, h - 0.07, w - a, h + 0.85, 0.13, 0.18, 0.25, ivory);
      light(f, p, left ? w - 0.65 : 0.65, 0.37, 1.13, 2.72, { kind: 0, frame: cream, rows: 2, sill: cream });
    }
    return true;
  }
  if (!f.front) return;
  const peak = 17.21;
  // The 2021 laser follows the white rake down to about 15.7 ft.
  // The City wall is higher there. Let the red side wing show behind it.
  for (const [a, b] of [
    [0, 15.65],
    [34, 15.7],
  ]) {
    rail(p, a, b, peak, 32.49, 0.21, 0.51, 0.67, white);
    rail(p, a, b - 0.54, peak, 31.95, 0.17, 0.12, 0.38, cream);
  }
  for (const x of [2.92, 31.43]) {
    p.box(x, 15.33, 0.24, 6.05, 0.34, 0.75, white);
    p.box(x, 15.17, 0.17, 5.89, 0.16, 0.5, cream);
  }
  p.box(3.27, 21.87, 0.14, 6.37, 0.36, 0.39, bronze);
  p.box(35.15, 21.87, 0.16, w - 27.73, 0.32, 0.47, cream);
  p.box(35.2, 21.57, 0.1, w - 27.78, 0.27, 0.34, white);
  band(f, p, 0, 2.13, 0.13, slate);
  band(f, p, 2.12, 0.18, 0.32, ivory);
  p.box(w - 0.26, 2.13, 0.079, 0.47, h - 2.13, 0.17, ivory);
  for (const x of [8.27, 17.68, 23.43]) {
    casing(f, p, x, 15.69, 2.8, 4.68, six);
    casing(f, p, x, 6.11, 2.87, 4.87, six);
  }
  for (const [x, y, v, t] of [
    [32.14, 5.79, 2.98, 5],
    [36.65, 6.48, 2.56, 4.66],
    [17.5, 24.22, 2.47, 4.6],
  ])
    casing(f, p, x, y, v, t, six);
  for (const x of [37.86, 40.48]) casing(f, p, x, 15.51, 2.28, 4.47, blackSash);
  light(f, p, 40.69, 0.66, 1.83, 3.7, { kind: 4, frame: white, rows: 2, head: white });
  p.box(peak, 29.57, 0.13, 1.78, 1.49, 0.31, ivory);
  p.box(peak, 29.74, 0.3, 1.44, 1.11, 0.11, iron);
  if (f.fine) for (let j = 0; j < 5; j++) p.box(peak, 29.84 + j * 0.205, 0.4, 1.52, 0.071, 0.11, putty);
  // The deep opening on the left is in shade in the exterior view.
  p.box(2.91, 1.82, 0.11, 5.49, 13.33, 0.17, 0x493029);
  p.box(2.97, 12.96, 0.21, 5.44, 2.23, 0.15, 0x4c4233);
  flight(f, p, 2.99, 5.62, 2.33, 2.89, 4, slate);
  p.box(3.9, 2.33, 0.29, 2.82, 9.35, 0.19, bronze);
  p.box(1.28, 2.33, 0.25, 1.81, 6.87, 0.15, straw);
  p.box(1.29, 9.2, 0.32, 1.88, 2.22, 0.09, ink);
  for (const x of [0.36, 5.72]) {
    p.box(x, 2.23, 0.47, 0.39, 13.01, 0.61, ivory);
    for (const y of [2.12, 13.99, 14.67]) p.box(x, y, 0.47, 0.59, 0.34, 0.78, ivory);
  }
  p.box(2.98, 15.11, 0.46, 6.42, 0.27, 1.02, ivory);
  if (f.fine) {
    p.box(0.46, 8.85, 0.86, 0.46, 0.94, 0.22, ink);
    p.box(0.46, 8.99, 1.01, 0.25, 0.61, 0.17, putty);
    p.box(0.46, 9.78, 0.89, 0.61, 0.16, 0.45, ink);
    disk(p, 3.03, 6.86, 0.418, 0.12, brass);
  }
  return true;
}

// Flared courses around both streets. Width and direction reset at each
// jog, including the two short returns between the balconies.
// The ends meet at the bisector of each pair of City wall normals.
// Positive offsets extend the verge, negative ones shorten an inside corner.
const runs = [310.02, 264.13, 221.66, 264.23, 219.19, 182.86, 218.41, 259.23, 220.2, 187.28];
function skirt(f, p) {
  const w = f.w;
  const i = runs.findIndex((a) => Math.abs(a - f.bearing) < 0.04);
  const bevel = (j) => Math.tan(((runs[j] - runs[j + 1]) * Math.PI) / 360);
  const left = i > 0 ? bevel(i - 1) : 0,
    right = i >= 0 && i < runs.length - 1 ? bevel(i) : 0;
  function edge(y, d) {
    return [
      [-d * left, y, d],
      [w + d * right, y, d],
    ];
  }
  const count = f.fine ? 9 : 1,
    head = 14.21,
    h = 5.04;
  for (let j = 0; j < count; j++) {
    const a = 0.12 + (1.58 * j) / count,
      b = 0.12 + (1.58 * (j + 1)) / count,
      top = head - (j * h) / count,
      bottom = top - h / count;
    const foot = edge(bottom, b);
    p.form([...foot, ...edge(top, a - 0.071).reverse()], 0, j % 3 === 1 ? 0xab503d : 0xae5945);
    if (f.fine) {
      p.form([...foot, ...edge(bottom - 0.046, b).reverse()], 0, 0x6a372c);
      p.form([...edge(bottom - 0.046, b), ...edge(bottom - 0.046, b - 0.1).reverse()], 0, 0x6a372c, "plan");
      if (!f.mobile && f.dist < 110) {
        for (
          let x = Math.max(0, -left * b) + 0.4 + (j % 2) * 0.49;
          x < w + Math.min(0, right * b) - 0.1;
          x += 1.03
        )
          p.form(
            [
              [x, bottom, b + 0.018],
              [x + 0.037, bottom, b + 0.018],
              [x + 0.037, top, a - 0.053],
              [x, top, a - 0.053],
            ],
            0,
            0x833f33,
          );
      }
    }
  }
  for (const x of [0, w]) {
    if ((x ? right : left) !== 0) continue;
    p.form(
      [
        [x, head, 0],
        [x, 9.17, 0],
        [x, 9.17, 1.7],
        [x, head, 0.14],
      ],
      0,
      0x833f33,
      "side",
    );
  }
  p.form([...edge(9.1, 1.7), ...edge(9.18, 1.7).reverse()], 0, bronze);
  p.form([...edge(9.1, 0), ...edge(9.1, 1.7).reverse()], 0, bronze, "plan");
}

// Keep the light-coloured privacy blinds visible across the corner.
// The office shader uses this seed for a lowered blind.
function shade(f, p, x, y, w, h, cols) {
  light(f, p, x, y, w, h, { kind: 1, seed: 0.032, frame: bronze, cols, sill: sand });
  if (f.fine)
    for (let i = 0; i < cols; i++) {
      const at = x + w * ((i + 0.5) / cols - 0.5);
      p.box(at, y + 0.41, 0.261, w / cols - 0.13, 0.066, 0.055, putty);
    }
}

const apartment = { kind: 0, frame: putty, sill: putty, rows: 2, bar: 0.085 };
function ironwork(f, p, x, width) {
  for (const y of [14.85, 24.57]) {
    balcony(f, p, x, y, width, 2.41, ink, 4);
    if (!f.fine) continue;
    for (const d of [-0.46, -0.16, 0.16, 0.46]) {
      const side = pivot(p, x + width * d, 0, -Math.PI / 2);
      rail(side, 0.14, y - 1.58, 1.96, y - 0.21, 0, 0.128, 0.119, ink);
    }
    for (const v of [0.47, 2.1, 2.45]) p.box(x, y + v, 2.4, width, 0.07, 0.109, ink);
  }
}

function practice(f, p) {
  const { w, base } = f;
  if (base || !facing(f, 247, 69)) return;
  const huron = facing(f, 310),
    end = facing(f, 187, 6),
    jog = facing(f, 263, 6);
  cornice(f, p, ivory, 0.74);
  sidingAbove(f, p, 14.21, 0xd6c8b7, brick, ivory);
  skirt(f, p);
  if (f.front) {
    shade(f, p, w / 2, 1.91, w - 0.29, 7.03, 3);
    light(f, p, 3.98, 15.61, 4.79, 5.23, { ...apartment, cols: 2 });
    for (const x of [2.38, 5.59]) light(f, p, x, 25.77, 1.97, 5.07, apartment);
    if (f.fine)
      for (const x of [0.49, w - 0.49]) {
        p.box(x, 10.33, 1.01, 0.176, 3.78, 0.51, iron);
        for (const y of [10.78, 13.62]) disk(p, x, y, 1.78, 0.06, iron);
      }
    p.box(w / 2, 10.54, 1.41, w + 0.14, 3.33, 0.68, 0xdbd6c9);
    letters(f, p, w / 2, 12.25, 1.77, 7.24, 0.8, "RESTORATIVE", ink);
    letters(f, p, w / 2, 11.07, 1.77, 7.19, 0.81, "DENTAL GROUP", ink);
    return true;
  }
  if (huron) {
    for (const y of [16.28, 25.88]) {
      for (const [x, v] of [
        [5.3, 3.24],
        [11.94, 1.67],
        [28.17, 1.76],
      ])
        light(f, p, x, y, v, 5.08, apartment);
      light(f, p, 19.57, y, 8.81, 4.89, { ...apartment, cols: 3, rows: 1 });
    }
    entrance(f, p, 8.82, 3.11, 8.14, bronze);
    shade(f, p, 30.19, 1.86, 20.85, 6.98, 5);
  } else if (jog) {
    if (facing(f, 264, 2)) {
      for (const y of [15.36, 25.66]) light(f, p, w / 2, y, 1.94, 5.32, apartment);
      p.box(w / 2, 0.08, 0.08, w - 0.32, 8.94, 0.17, 0x46332d);
      p.box(w / 2, 0.07, 0.57, w - 0.4, 2.23, 1.13, brick);
    } else {
      for (const y of [15.29, 25.37]) light(f, p, w / 2, y, 1.94, 5.08, apartment);
      light(f, p, w / 2, 2.73, 2.31, 5.77, { frame: ink, rows: 3, kind: 1 });
    }
  } else if (!end) {
    if (w > 21) {
      for (const y of [14.96, 24.67]) {
        for (const x of [4.87, 9.18]) light(f, p, x, y + 0.73, 2.39, 4.93, apartment);
        for (const x of [17.31, 21.49]) light(f, p, x, y, 2.72, 5.88, apartment);
      }
      ironwork(f, p, 17.97, 12.62);
      light(f, p, 6.6, 2.78, 11.58, 5.84, { frame: ink, cols: 4, rows: 3, kind: 1 });
      entrance(f, p, 15.07, 3.13, 8.53, bronze);
      light(f, p, 22.09, 2.79, 6.97, 5.77, { frame: ink, cols: 2, rows: 3, kind: 1 });
      if (f.fine) {
        p.box(23.14, 9.35, 2.36, 0.15, 2.47, 0.15, iron);
        p.box(23.14, 10.84, 1.51, 0.19, 0.11, 1.8, iron);
        p.box(23.14, 9.95, 3.08, 0.145, 1.66, 1.45, ink);
      }
    } else if (w > 16) {
      for (const y of [15.94, 25.91]) for (const x of [5.47, 8.98]) light(f, p, x, y, 2.13, 5.03, apartment);
      shade(f, p, 8.91, 1.83, 16.89, 7.08, 4);
    } else if (w > 10) {
      for (const y of [14.98, 24.59]) for (const x of [1.97, 6.85]) light(f, p, x, y, 2.74, 6.09, apartment);
      ironwork(f, p, w / 2, w - 0.27);
      p.box(5.42, 0.06, 0.125, 3.88, 8.74, 0.26, iron);
      for (const x of [4.53, 6.32]) {
        for (const y of [0.39, 4.49]) p.box(x, y, 0.261, 1.66, 3.92, 0.14, granite);
        if (f.fine) for (const y of [6.21, 6.78, 7.33]) p.box(x, y, 0.351, 0.78, 0.16, 0.06, ink);
      }
    } else {
      for (const y of [15.59, 25.52]) for (const x of [2.51, 5.91]) light(f, p, x, y, 2.22, 5.08, apartment);
    }
  }
  return true;
}

// The pumps are separate from this building. Place the overhead doors
// on the wider run and carry the shop glazing around the other corner.
function service(f, p) {
  const { w, h } = f;
  const office = facing(f, 211) && !f.front,
    east = facing(f, 121);
  if (f.base || (!office && !f.front && !east)) return;
  const red = 0xb62827;
  band(f, p, 0, 0.63, 0.2, 0x878284);
  band(f, p, h - 2.32, 2.29, 1.43, white);
  band(f, p, h - 2.53, 0.26, 1.29, granite);
  band(f, p, h - 0.29, 0.27, 1.66, white);
  band(f, p, office || east ? 13.29 : 16.17, 1.24, 0.52, red);
  if (f.front) {
    garage(f, p, 9.98, 13.9, 12.13, "shadow", putty);
    garage(f, p, 26.97, 13.7, 12.13, "shadow", putty);
    for (const x of [9.98, 26.97]) {
      p.box(x, 12.04, 0.54, 13.63, 3.33, 0.19, 0xbcbcc2);
      for (let i = 0; i < 4; i++) p.box(x + (i - 1.5) * 3.15, 12.86, 0.69, 2.83, 1.79, 0.18, 0x393d43);
      p.box(x, 12.12, 0.71, 13.51, 0.17, 0.19, granite);
    }
  } else if (office) {
    entrance(f, p, 2.47, 2.86, 8.53, iron);
    light(f, p, 2.47, 9.01, 2.71, 3.64, { kind: 1, frame: iron });
    light(f, p, 11.63, 2.24, 14.58, 10.58, { frame: iron, cols: 4, sill: white, kind: 1, seed: 0.22 });
    p.box(11.6, 0.49, 0.21, 14.83, 1.57, 0.48, white);
    p.box(12.19, 5.43, 0.37, 2.97, 0.12, 0.24, iron);
    p.box(12.19, 7.55, 0.38, 2.97, 0.12, 0.21, iron);
    if (f.fine) {
      for (const x of [6.27, 16.89]) {
        p.box(x, 3.06, 0.25, 2.39, 1.39, 0.067, white);
        p.box(x, 3.89, 0.31, 2.24, 0.43, 0.09, 0x415676);
        p.box(x, 3.32, 0.31, 1.61, 0.16, 0.09, red);
      }
    }
    letters(f, p, 12.19, 5.67, 0.43, 2.58, 1.63, "199", red, cream);
  } else {
    light(f, p, 6.08, 2.23, 11.54, 10.58, { frame: iron, cols: 2, kind: 1, sill: white, seed: 0.22 });
    for (const x of [20.12, 27.72]) {
      light(f, p, x, 5.31, 3.26, 5.43, { kind: 4, frame: white, sill: granite });
      p.box(x, 10.49, 0.74, 4.28, 0.42, 1.42, white);
    }
  }
  return true;
}
const granite = 0x898684;

// Four round columns are independent of the three window centers. The
// roof returns sit just under 13 ft high, 3–4 ft outside the main wall.
function portico(f, p) {
  const { w, h, base } = f;
  if (base) return;
  if (!f.front) {
    if (facing(f, 214, 58) && w < 6.4 && h > 21.5) {
      cornice(f, p, ivory, 0.73);
      for (const y of [6.05, 15.32]) casing(f, p, w / 2, y, Math.min(3.23, w - 1.47), 4.88, six);
      band(f, p, 12.31, 0.48, 0.66, putty);
      band(f, p, 0, 2.86, 0.19, granite);
      return true;
    }
    return;
  }
  const ridge = 30.11;
  for (const x of [0, w]) {
    rail(p, x, h - 0.16, w / 2, ridge, 0.22, 0.62, 1.15, ivory);
    rail(p, x, h - 0.75, w / 2, ridge - 0.59, 0.19, 0.17, 0.71, pewter);
    rail(p, x, h + 0.06, w / 2, ridge + 0.22, 0.22, 0.14, 1.39, slate);
    p.box(x ? x - 0.31 : 0.31, 3.09, 0.14, 0.61, 18.53, 0.32, ivory);
  }
  band(f, p, 0, 2.77, 0.24, pewter);
  band(f, p, 21.67, 0.39, 1.08, ivory);
  band(f, p, 21.28, 0.4, 0.44, ivory);
  casing(f, p, 12.48, 23.36, 2.65, 4.43, six);
  for (const x of [4.36, 13.37, 19.93]) casing(f, p, x, 15.46, 2.36, 4.61, six);
  for (const x of [13.17, 19.89]) casing(f, p, x, 5.06, 2.66, 6.03, { ...six, rows: 6 });
  const landing = 3.23,
    depth = 4.09;
  const amber = 0xbb5f20;
  p.box(w / 2, -0.64, depth / 2, w - 0.14, 3.67, depth - 0.14, granite);
  p.box(w / 2, 3, depth / 2, w + 0.16, 0.24, depth, ivory);
  flight(f, p, 6.12, 7.46, landing, 7.54, 5, putty, depth, 2.5);
  const x = 4.54;
  p.box(x, landing, 0.19, 3.16, 7.46, 0.24, amber);
  light(f, p, x, 8.82, 2.49, 1.52, { frame: bronze, cols: 3, kind: 4, z: 0.35 });
  for (const s of [-1, 1]) {
    for (const y of [4.11, 6.58]) {
      p.box(x + s * 0.65, y, 0.32, 1.13, 1.77, 0.064, 0x91451f);
      p.box(x + s * 0.65, y + 0.11, 0.37, 0.96, 1.57, 0.077, amber);
    }
    light(f, p, x + s * 2.23, 5.25, 0.88, 5.21, { kind: 4, frame: iron, rows: 3 });
    p.box(x + s * 2.25, landing, 0.19, 1.31, 1.92, 0.47, ivory);
  }
  p.box(x, 8.25, 0.42, 0.94, 0.17, 0.17, brass);
  disk(p, x - 1.23, 6.5, 0.437, 0.097, brass);
  p.box(w / 2, 12.1, 1.99, w + 0.71, 0.59, 4.52, putty);
  p.box(w / 2, 12.69, 2.04, w + 0.82, 0.26, 4.71, ivory);
  p.box(w / 2, 12.94, 2.06, w + 0.97, 0.16, 4.77, slate);
  for (const x of [0.88, 8.86, 15.71, w - 0.8]) {
    p.column(x, 3.55, 3.34, 0.82, 8.37, ivory);
    for (const y of [landing, 11.72]) p.box(x, y, 3.34, 1.17, 0.4, 1.19, ivory);
    for (const y of [3.61, 3.79, 11.36, 11.53]) p.column(x, y, 3.34, 1.11, 0.17, white);
  }
  return true;
}
const pewter = 0x767d7a;
