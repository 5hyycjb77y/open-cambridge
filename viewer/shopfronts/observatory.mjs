// Four elevations across Observatory Hill. The longer pair of roofs
// at 243–245 is the smaller of the two footprints on its lot.
import { disk, rail } from "../district-stonework.mjs";
import { pivot } from "../neighborhood-joinery.mjs";
import {
  band,
  cornice,
  facing,
  flight,
  light,
  letters,
  brass,
  bronze,
  cream,
  ink,
  iron,
  white,
  slate,
} from "./joinery.mjs";
import { oriel } from "./oriels.mjs";

const porcelain = 0xf3f2e9,
  cloud = 0xdad9d2,
  pewter = 0x91918b;
const wall = { minW: 2.2, minH: 5, kind: "wood", floors: 2 };
export const observatory = {
  10421: { ...wall, bearing: 30, tone: 0xe6e7e2, paint: spa },
  10528: { ...wall, bearing: 30, tone: 0xe3ddc7, floors: 3, minW: 1.2, groundSection: true, paint: porches },
  3465: { ...wall, bearing: 212, tone: 0xaca38a, floors: 3, paint: commons },
  10632: { ...wall, bearing: 32, kind: "shingle", tone: 0x823c39, trim: porcelain, paint: redBay },
};

const sash = { kind: 0, rows: 2, frame: porcelain, sill: cloud, head: porcelain, bar: 0.097 };
function gable(f, p, h) {
  for (const x of [0, f.w]) {
    rail(p, x, f.h + 0.12, f.w / 2, h, 0.31, 0.38, 1.17, porcelain);
    rail(p, x, f.h - 0.22, f.w / 2, h - 0.34, 0.21, 0.29, 0.81, cloud);
    rail(p, x, f.h + 0.35, f.w / 2, h + 0.23, 0.24, 0.15, 1.43, slate);
    p.box(x ? f.w - 0.235 : 0.235, 0, 0.117, 0.46, f.h - 0.06, 0.26, porcelain);
  }
}

function spa(f, p) {
  const { w, h, base } = f;
  const brick = 0x863e32,
    wood = 0xdee1df;
  if (base) {
    if (facing(f, 120) && w > 4.7 && w < 4.91) {
      // The City dormer fronts have a sloping head.
      rail(p, 0, h - 0.03, w, h + 2.39, 0.15, 0.21, 0.55, white);
      for (const x of [1.36, 3.47]) light(f, p, x, 1.06, 1.89, 4.21, { ...sash, head: null });
    }
    return true;
  }
  if (!f.front) {
    if (!facing(f, 120) || w < 29) return;
    cornice(f, p, white, 0.65);
    band(f, p, 0, 4.16, 0.11, brick);
    band(f, p, 4.07, 0.27, 0.38, porcelain);
    for (const x of [7.91, 18.41, 25.02]) {
      light(f, p, x, 18.55, 2.63, 5.58, sash);
      light(f, p, x - 0.1, 7.21, 2.58, 5.99, sash);
    }
    for (const x of [13.78, 24.91]) light(f, p, x, 1.52, 3.01, 2.12, { frame: pewter, kind: 4 });
    return true;
  }
  gable(f, p, 37.63);
  for (const x of [4.85, 12.22, 19.54]) light(f, p, x, 19.39, 2.64, 5.12, sash);
  light(f, p, 12.41, 29.47, 2.05, 4.68, sash);
  band(f, p, 0, 3.92, 0.16, brick);
  band(f, p, 3.94, 0.26, 0.42, porcelain);

  // The canopy is only three feet deep. Its standing seams stop
  // before the fascia and do not change the gabled roof behind it.
  const depth = 3.16,
    top = 18.24,
    edge = 14.63;
  p.form(
    [
      [0, top, 0.12],
      [w, top, 0.12],
      [w, edge, depth],
      [0, edge, depth],
    ],
    0,
    0xc6cbd1,
  );
  for (const x of [0, w])
    p.form(
      [
        [x, top, 0.12],
        [x, edge, 0.12],
        [x, edge, depth],
      ],
      0,
      wood,
      "side",
    );
  if (f.fine)
    for (let j = 0; j <= 19; j++) {
      const side = pivot(p, (w * j) / 19, 0, -Math.PI / 2);
      rail(side, 0.11, top, depth, edge, 0, 0.132, 0.082, white);
    }
  p.box(w / 2, 14.35, depth / 2, w + 0.17, 0.36, depth + 0.1, porcelain);
  band(f, p, 18.17, 0.11, 0.37, iron);
  p.box(13.81, 14.83, 3.15, 7.86, 2.85, 0.23, 0x29242a);
  if (f.fine) disk(p, 13.81, 16.91, 3.276, 0.334, brass);
  letters(f, p, 13.81, 15.26, 3.287, 7.38, 1.02, "La Moon Thai Spa", brass);

  // A slim angled display beside the wider, square-on window.
  p.box(9.27, 4.08, 0.79, 6.04, 10.2, 1.59, wood);
  const left = pivot(p, 1.2, 0, -Math.atan2(1.59, 5.05));
  left.box(2.65, 4.08, -0.037, 5.41, 10.2, 0.136, wood);
  p.form(
    [
      [1.2, 4.06, 0],
      [6.25, 4.06, 1.59],
      [6.25, 4.06, 0],
    ],
    0,
    porcelain,
    "plan",
  );
  light(f, left, 3.63, 7.47, 2.68, 6.08, { frame: ink, sill: white, kind: 1, seed: 0.032 });
  light(f, p, 9.73, 7.39, 4.09, 6.11, { frame: ink, sill: white, z: 1.76, kind: 2, seed: 0.82 });
  p.box(9.73, 9.2, 1.84, 3.5, 3.92, 0.107, 0x873e32);
  letters(f, p, 9.73, 10.15, 1.912, 3.17, 0.72, "La Moon", cream);
  if (f.fine) for (let j = 0; j < 10; j++) p.box(6.56 + j * 0.6, 4.17, 1.6, 0.053, 2.87, 0.071, white);
  p.box(9.16, 7.08, 1.77, 6.27, 0.27, 0.49, white);

  const landing = 5.24;
  turningStair(f, p, landing);
  p.box(18.5, landing, 0.18, 3.82, 7.03, 0.31, 0x183055);
  for (const x of [16.51, 20.56]) p.box(x, landing, 0.21, 0.32, 8.46, 0.38, white);
  light(f, p, 19.07, 12.39, 4.32, 1.11, { frame: white, kind: 4 });
  p.box(15.33, 8.47, 0.41, 1.44, 2.72, 0.76, ink);
  if (f.fine) {
    disk(p, 17.19, 8.27, 0.385, 0.101, brass);
    for (const y of [9.17, 10.47]) p.box(15.33, y, 0.83, 0.98, 0.12, 0.108, pewter);
  }
  return true;
}

// The mapped retaining walls turn at the stair. The front of the
// landing meets the slanting flight squarely. Sample terrain at the
// actual treads, in the coordinates of the original wall.
function turningStair(f, p, landing) {
  const treads = pivot(p, 17.5, 4.55, -Math.PI / 4);
  const at = (x, d) => treads.point(x, d);
  const slope = { rise: (x, d) => f.rise?.(...at(x, d)) ?? 0 };
  flight(slope, treads, 0, 5.44, landing, 8.69, 8, pewter, 0.95, -2.59);
  const left = at(-2.72, 0.95),
    right = at(2.72, 0.95);
  const pad = [[left[0], 0], [20.72, 0], [20.72, right[1] + right[0] - 20.72], right, left];
  p.form(
    pad.map(([x, d]) => [x, landing, d]),
    0,
    pewter,
    "plan",
  );
  for (let i = 1; i < pad.length; i++) {
    const [x, d] = pad[i],
      [u, e] = pad[(i + 1) % pad.length];
    p.form(
      [
        [x, -0.62, d],
        [u, -0.62, e],
        [u, landing, e],
        [x, landing, d],
      ],
      0,
      0x84807c,
      Math.abs(d - e) > Math.abs(x - u) ? "side" : "wall",
    );
  }
  if (!f.fine) return;
  for (const [x, d] of [left, right]) {
    p.box(x, landing + 2.68, d / 2, 0.11, 0.12, d + 0.1, iron);
    for (let j = 0; j <= d; j += 0.43) p.box(x, landing, j, 0.074, 2.79, 0.08, iron);
  }
}

function balusters(p, a, b, y, z, fine) {
  const x = (a + b) / 2;
  for (const h of [0.23, 2.96]) p.box(x, y + h, z, b - a, 0.19, 0.22, porcelain);
  const n = Math.ceil((b - a) / (fine ? 0.42 : 1.14));
  for (let i = 1; i < n; i++) p.box(a + ((b - a) * i) / n, y + 0.41, z, 0.126, 2.56, 0.135, cloud);
}

// A flat front in the survey closes off two decks. The uppermost
// wall turns 4.53 ft diagonally and meets a 5.08 ft setback. Continue
// that angle downwards and open the two short ends in Illustrated.
function porches(f, p) {
  const { w, h, base } = f;
  const trim = 0xefece1,
    inside = 0xc1bda8;
  if (base) {
    cornice(f, p, trim, 0.78);
    if (facing(f, 30)) light(f, p, 3.8, 3.07, 2.84, 5.96, sash);
    return true;
  }
  if (!f.front) {
    if (
      Math.abs(h - 26.46) < 0.04 &&
      ((facing(f, 120) && Math.abs(w - 1.71) < 0.04) || (facing(f, 300) && Math.abs(w - 5.08) < 0.04))
    ) {
      f.omit = true;
      return true;
    }
    if (facing(f, 30) || facing(f, 77, 5)) {
      cornice(f, p, trim, 0.81);
      for (const x of [0.21, w - 0.21]) p.box(x, 4.5, 0.11, 0.41, h - 4.5, 0.25, trim);
      band(f, p, 0, 4.44, 0.15, pewter);
      const bay = w > 8;
      if (w > 3.8) {
        for (const [y, t] of [
          [6.91, 6.47],
          [19.85, 5.63],
          [30.64, 4.8],
        ]) {
          const x = bay ? 5.31 : w > 5 ? 3.65 : w / 2;
          const shift = w < 4 && y > 12 ? 2.22 : 0;
          light(f, p, x, y - shift, bay ? 3.42 : w > 5 ? 2.12 : 1.79, t - shift * 0.46, sash);
        }
      }
      for (const y of [15.79, 26.89]) band(f, p, y, 0.211, 0.363, cloud);
      return true;
    }
    return;
  }
  const depth = 5.076;
  f.recess = depth;
  f.tone = inside;
  const back = pivot(p, 0, -depth, 0);
  const angle = pivot(p, 0, -1.714, Math.atan2(depth - 1.714, 3.035));
  angle.box(2.264, 0, -0.055, 4.55, h, 0.12, inside);
  const deck = 4.81;
  for (const y of [deck, 15.87]) {
    back.box(6.99, y, 0.19, 3.06, 7.81, 0.26, 0x483636);
    light(f, back, 6.97, y + 3.17, 2.31, 4.27, { frame: bronze, kind: 4, rows: 2, z: 0.38 });
    light(f, back, 12.29, y + 5.07, 2.14, 2.41, {
      frame: trim,
      kind: 0,
      cols: 3,
      rows: 3,
      sill: trim,
      bar: 0.062,
    });
    for (const x of [5.23, 8.73]) back.box(x, y, 0.18, 0.33, 8.11, 0.31, trim);
    back.box(6.99, y + 7.79, 0.22, 3.92, 0.33, 0.34, trim);
    back.box(4.08, y + 3.88, 0.32, 1.06, 1.65, 0.52, ink);
    p.box(w / 2, y - 0.87, -2.26, w + 0.41, 0.81, 5.51, trim);
    p.box(w / 2, y - 0.11, -2.26, w + 0.54, 0.19, 5.66, porcelain);
    const height = y === deck ? 10.15 : 9.88;
    for (const x of [0.73, w - 0.69]) {
      p.column(x, y, -0.27, 0.71, height, porcelain);
      for (const dy of [0, height - 0.38]) p.box(x, y + dy, -0.27, 0.97, 0.48, 0.97, trim);
    }
    balusters(p, 0.85, y === deck ? 4.72 : w - 0.72, y, -0.293, f.fine);
    if (y === deck) balusters(p, 10.09, w - 0.57, y, -0.293, f.fine);
    balusters(pivot(p, w - 0.58, -depth, -Math.PI / 2), 0, depth - 0.32, y, 0, f.fine);
  }
  p.box(w / 2, -0.91, -2.41, w - 0.14, deck + 0.22, 5.03, pewter);
  p.box(w / 2, h - 0.77, -2.31, w + 0.36, 0.74, 5.51, trim);
  p.box(w / 2, h - 0.11, -2.34, w + 0.52, 0.22, 5.61, porcelain);
  balusters(p, 0.44, w - 0.53, h, 0.03, f.fine);
  balusters(pivot(p, w - 0.43, -depth, -Math.PI / 2), 0, depth, h, 0, f.fine);
  for (const x of [0.41, w - 0.46]) p.box(x, h, 0, 0.42, 3.37, 0.43, porcelain);
  flight(f, p, 7.41, 5.49, deck, 5.78, 6, pewter, 0.39, 4.89);
  for (const x of [4.72, 10.1]) {
    p.box(x, deck, -0.29, 0.37, 3.47, 0.37, trim);
    p.box(x, deck + 3.32, -0.29, 0.57, 0.22, 0.57, porcelain);
  }
  return true;
}

// Observatory Commons. Follow the two different foundation heights.
// The bays across the narrow slots cantilever beyond both side walls.
// Their glazing stays within the underlying City spans.
function projectingRoom(f, p, east) {
  const { w, fine } = f;
  const x = w / 2,
    depth = east ? 6.19 : 5.68,
    bottom = east ? 12.38 : 9.96;
  const back = east ? 4.38 : 4.21;
  const lower = east ? 15.44 : 12.79;
  const height = east ? 5.57 : 5.92;
  const top = lower + height + 1.37;
  const frame = 0xe4dfce;
  const extension = depth - back;
  p.box(x, bottom, back / 2, w - 0.03, top - bottom, back, 0x746d5d);
  p.box(x, bottom, back + extension / 2, w + 0.84, top - bottom, extension, frame);
  const glass = w - 0.39;
  light(f, p, x, lower, glass, height, { frame: cream, kind: 0, cols: 3, z: depth + 0.16, bar: 0.29 });
  for (let j = -1; j <= 1; j++)
    p.box(
      x + (j * glass) / 3,
      bottom + 0.49,
      depth + 0.05,
      glass / 3 - 0.28,
      lower - bottom - 0.78,
      0.13,
      0x696258,
    );
  p.box(x, bottom, depth - 0.48, w + 1, 0.39, 1.25, cream);
  p.box(x, top - 0.44, depth - 0.54, w + 1.03, 0.48, 1.44, cream);
  for (const s of [-1, 1]) {
    const side = pivot(p, x + s * (x + 0.28), back, -Math.PI / 2);
    balusters(side, 0, extension, top, 0, fine);
  }
  balusters(p, -0.37, w + 0.37, top, depth - 0.18, fine);
  // The balcony returns to a darker recessed wall. A single narrow
  // light in the gray plinth sits directly under the projection.
  light(f, p, x, east ? 9.28 : 6.56, 2.11, 2.41, { frame: cream, kind: 4, z: 0.32 });
  light(f, p, x, top + 0.47, w - 1.31, 6.31, { kind: 0, cols: 2, frame: cream });
}

function commons(f, p) {
  if (f.base) {
    if (facing(f, 212)) cornice(f, p, cloud, 0.64);
    return true;
  }
  const { w, h } = f;
  if (!facing(f, 212) || w < 6) return;
  const east = h > 32.7,
    linked = h < 20;
  const taupe = 0x76716b;
  const line = linked ? h - 0.48 : east ? 14.52 : 12.83;
  band(f, p, 0, line, 0.12, taupe);
  if (f.fine) for (let i = 1; i < line - 0.31; i += 1.04) band(f, p, i, 0.039, 0.143, 0x534e48);
  cornice(f, p, cream, 0.96);
  if (linked) {
    p.box(w / 2, 2.44, 0.15, w - 0.33, h - 3.01, 0.29, 0x6d685d);
    if (h > 14) {
      p.box(w / 2, 4.46, 0.31, w - 1.42, 3.78, 0.11, 0x3d3c39);
      if (f.fine)
        for (let i = 0; i < 14; i++) p.box(w / 2, 4.55 + i * 0.25, 0.38, w - 1.47, 0.084, 0.08, 0x6c6962);
    }
    for (const x of [0.36, w - 0.36]) p.box(x, 1.88, 0.31, 0.49, h - 2.23, 0.43, cloud);
    for (const y of [8.41, h - 0.69]) band(f, p, y, 0.48, 0.55, cloud);
    if (h < 14) {
      for (const y of [h, h + 3.76]) band(f, p, y, 0.22, 0.43, cloud);
      if (f.fine)
        for (let i = 0; i < 12; i++) {
          const a = ((i - 5) * w) / 7,
            b = a + w * 0.7;
          const l = Math.max(0, a),
            r = Math.min(w, b);
          if (r <= l) continue;
          for (const side of [-1, 1])
            rail(
              p,
              side < 0 ? w - l : l,
              h + ((l - a) / w) * 5.44,
              side < 0 ? w - r : r,
              h + ((r - a) / w) * 5.44,
              side < 0 ? 0.18 : 0.27,
              0.103,
              0.09,
              cream,
            );
        }
    }
    return true;
  }
  if (w < 8) {
    projectingRoom(f, p, east);
    return true;
  }
  band(f, p, line, 0.49, 0.39, cream);
  for (const x of [0.31, w - 0.31]) p.box(x, line, 0.14, 0.58, h - line - 0.48, 0.41, cream);
  const window = { kind: 0, frame: cream, sill: cream, head: cream };
  if (w > 15.67) {
    const x = east ? 10.66 : 6.36;
    light(f, p, x, east ? 17.02 : 14.81, 2.63, east ? 2.56 : 3.89, window);
    light(f, p, x, east ? 24.21 : 22.66, 2.53, 5.01, { ...window, rows: 2 });
  } else {
    const x = 6.11;
    disk(p, x, line + 12.41, 0.17, 1.82, cream);
    disk(p, x, line + 12.41, 0.194, 1.52, 0x596367);
    if (f.fine) p.box(x, line + 10.93, 0.23, 0.083, 2.99, 0.073, cloud);
    light(f, p, 2.64, line + 1.16, 2.24, 4.94, window);
  }
  return true;
}

// The front bay is absent from the solid, unlike the wide side wing.
// Keep the copy of the wall behind the bevels and the existing red gable.
function redBay(f, p) {
  const { w, h, base } = f;
  // An August 1983 view across Appleton shows the short return
  // sash below the two lights of the gabled dormer. The second
  // dormer uses a different, level roof and keeps its own head.
  if (base) {
    if (facing(f, 302)) {
      gable(f, p, 12.66);
      for (const x of [4.11, 9.73]) light(f, p, x, 1.37, 2.34, 5.17, { ...sash, cols: 2, bar: 0.067 });
    } else if (facing(f, 122)) {
      cornice(f, p, porcelain, 0.53);
      for (const a of [0.27, 0.73]) light(f, p, w * a, 1.18, 2.53, 4.43, sash);
    }
    return true;
  }
  if (!f.front) {
    const bend = facing(f, 25) && w < 3;
    const side = facing(f, 302) && Math.abs(w - 15.21) < 0.05;
    if (bend || side) {
      band(f, p, 0, 3.33, 0.16, 0x69504b);
      band(f, p, h - 0.65, 0.62, 1.44, cloud);
      band(f, p, h - 0.37, 0.36, 1.63, porcelain);
      for (const y of [5.71, 16.34]) light(f, p, bend ? w / 2 : 6.65, y, bend ? 1.98 : 3.17, 5.62, sash);
      for (const x of [0.112, w - 0.112]) p.box(x, 3.31, 0.09, 0.22, h - 3.71, 0.21, porcelain);
      return true;
    }
    if (facing(f, 302) && Math.abs(w - 13.2) < 0.07) {
      cornice(f, p, porcelain, 0.74);
      band(f, p, 0, 3.33, 0.16, 0x69504b);
      return true;
    }
    return;
  }
  gable(f, p, 38.33);
  band(f, p, 0, 3.42, 0.15, 0x69504b);
  band(f, p, h - 0.75, 0.71, 1.71, porcelain);
  band(f, p, h - 1.04, 0.32, 1.21, cloud);
  p.box(w / 2, 34.02, 0.12, 8.53, 0.44, 0.41, porcelain);
  for (const x of [10.97, 17.67]) light(f, p, x, 27.99, 2.74, 5.15, sash);
  const squares = { ...sash, cols: 4, rows: 3, bar: 0.081 };
  for (const y of [9.21, 19.19]) light(f, p, 5.19, y, 2.64, 2.19, squares);
  light(f, p, 12.22, 16.45, 2.82, 5.81, sash);
  // The fence in the photograph screens this approach. The mapped
  // step corners are x=8.7…14.1 and d=2.8…5.2. The street fence
  // starts at the outside corner, so keep the tread ends inside it.
  p.box(8.09, -0.45, 1.46, 14.69, 3.82, 2.92, 0x736962);
  p.box(8.09, 3.37, 1.47, 14.87, 0.205, 2.97, cloud);
  flight(f, p, 11.32, 4.88, 3.57, 5.18, 3, pewter, 2.95, 8.96);
  if (f.fine) {
    p.box(4.89, 6.21, 2.81, 8.1, 0.124, 0.16, iron);
    for (let j = 0; j <= 16; j++) p.box(0.93 + j * 0.5, 3.57, 2.81, 0.076, 2.69, 0.088, iron);
    disk(p, 13.44, 6.67, 0.39, 0.111, brass);
  }
  p.box(12.11, 3.47, 0.1, 4.13, 8.49, 0.27, porcelain);
  p.box(12.11, 3.57, 0.25, 3.46, 7.93, 0.17, 0x522f2d);
  p.box(12.11, 11.58, 0.24, 4.72, 0.48, 0.43, porcelain);
  oriel(f, p, 21.64, {
    width: 11.85,
    face: 6.32,
    depth: 2.47,
    bottom: 3.42,
    top: 23.43,
    sills: [5.69, 16.37],
    height: 5.79,
    glazing: 3.51,
    trim: porcelain,
    frame: white,
    panel: 0x833d39,
  });
  p.box(21.64, 12.29, 2.55, 6.53, 0.45, 0.57, porcelain);
  return true;
}
