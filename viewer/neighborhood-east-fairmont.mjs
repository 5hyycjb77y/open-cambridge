// 25-A is behind the street house. Its number is on the enclosed porch.
// The two walls above that porch belong to different parts of the attic.
import { signature } from "./homes/roof-levels.mjs";
import { site, facing, ink, brass } from "./neighborhood-east-joinery.mjs";
import { rail } from "./district-stonework.mjs";
import { pivot } from "./neighborhood-joinery.mjs";
import { light, letters, flight } from "./shopfronts/joinery.mjs";

const navy = 0x273657, chalk = 0xf1efe6, stone = 0x817d75, cedar = 0x795238;

export const fairmont = {
  4317: site("682-9", "25-A Fairmont Street", "stucco", 0xe7e4dc, 2, 219.25, "residential", {
    sourceParcels: "[[445,100]]", sourceDate: "2010-04-14", sourcePeak: 37.908, sourceHeight: 33.6,
    frontWidth: 14.43, upper: true, section: true, minW: 2, minH: 4.8, requiresTerrain: true,
    roof: 0x635e59, displayShape: cottage, seams: true, courtView: [495, -5946, 497, -5917],
    exteriorNote: "The assessor view marked 25A shows the blue trim, sunroom and pair of dormer windows. The City footprint, 2021 laser scan and 2023 and 2026 aerials guide the setbacks, roof pitches, stepping stones and three solar banks. The hidden doors, stairs, rear windows and individual stone and panel layouts are estimates.",
  }),
};

// The original dormer spans both pitches. The scan shows two sheds of
// different widths. Cut a separate opening in each slope, sharing each
// jamb, cheek and high edge with the surrounding pitch.
function cottage(shape, { base }) {
  if (base !== 16.324892044067383 || signature(shape) !== 2097864879) return shape;
  const v = shape.vertices, vertices = [], index = [];
  const x = v[69], y = v[70]; // Original street-side eave, vertex 23.
  const angle = Math.atan2(v[82] - y, v[81] - x);
  const u = Math.cos(angle), w = Math.sin(angle);
  function place(i, along, back, height) {
    vertices[3 * i] = x + along * u - back * w;
    vertices[3 * i + 1] = y + back * u + along * w;
    vertices[3 * i + 2] = height == null ? v[3 * i + 2] : base + height;
  }
  function keep(first, last) {
    index.push(...shape.index.subarray(first * 3, (last + 1) * 3));
  }
  // Ground corners on the current footprint. The low rear wing stops
  // 1.42 feet short of the gable end, leaving room for the side path.
  const a = -0.21, b = 38.23, front = 1.84, rear = 26.97;
  const ridge = 14.63, high = 33.46, low = 22.93, back = 23.32;
  function post(bottom, top, left, depth, h) {
    place(bottom, left, depth);
    place(top, left, depth, h);
  }
  post(21, 23, a, front, low);
  post(20, 22, a, rear, back);
  post(29, 27, b, front, low);
  place(39, b, rear, v[56] - base);
  place(32, b, rear, back);
  place(24, a, ridge, high);
  place(33, b, ridge, high);
  post(13, 14, 22.08, 33.08, 13.08);
  post(15, 12, 36.81, 33.08, 13.08);
  post(16, 17, 22.08, rear, 14.59);
  post(18, 19, 36.81, rear, 14.59);
  post(30, 25, 10.91, front, 11.99);
  post(31, 28, 25.34, front, 12.47);
  post(34, 37, 10.91, -4.1, 11.99);
  post(35, 38, 25.34, -4.1, 12.47);
  place(26, 18.4, front, 14.72);
  place(36, 18.4, -4.1, 14.72);
  keep(12, 27);
  index.push(29,39,27, 39,32,27, 32,33,27, 39,18,19, 39,19,32);
  keep(31, 41);
  keep(46, 47);
  keep(54, 62);
  index.push(31,18,39, 31,39,29);
  keep(64, 66);

  function shed(i, [l, r, end, start], [left, right], eave, depth, [near, far], head) {
    const z = t => eave + (high - eave) * (t - depth) / (ridge - depth);
    const f = i + 1, g = i + 2, h = i + 3, j = i + 4, k = i + 5;
    place(i, left, near, z(near));
    place(f, right, near, z(near));
    place(g, right, far, z(far));
    place(h, left, far, z(far));
    place(j, left, near, head);
    place(k, right, near, head);
    index.push(l,r,f, l,f,i, r,end,g, r,g,f, end,start,h, end,h,g, start,l,i, start,i,h,
      i,f,k, i,k,j, i,j,h, f,g,k, j,k,g, j,g,h);
  }
  shed(0, [23, 27, 33, 24], [14.55, 23.78], low, front, [3.06, 14.31], 30.97);
  shed(6, [32, 22, 24, 33], [33.14, 14.28], back, rear, [26.34, 15.12], 31.11);
  return { ...shape, vertices: new Float32Array(vertices), index: new Uint32Array(index) };
}

// White sash inside a dark painted casing. At a distance keep the
// outer frame as well as the same opening and reflection.
function sash(f, p, x, y, w = 2.18, h = 4.34, trim = navy) {
  const bar = h < 2 ? 0.1 : 0.16;
  for (const k of [-1, 1])
    p.box(x + k * (w / 2 + bar), y - bar, 0.082, bar * 2, h + bar * 2, 0.22, trim);
  p.box(x, y + h, 0.096, w + bar * 4, bar * 1.88, 0.213, trim);
  p.box(x, y - bar * 1.49, 0.164, w + bar * 4.97, bar * 1.49, 0.41, trim);
  light(f, p, x, y, w, h, { frame: chalk, kind: 0, rows: h < 2 ? 1 : 2, bar: 0.102, z: 0.18 });
}

function footing(f, p) {
  p.box(f.w / 2, -0.27, 0.051, f.w, 2.45, 0.131, stone);
  p.box(f.w / 2, 2.18, 0.082, f.w, 0.91, 0.21, chalk);
  if (!f.fine) return;
  for (const y of [0.53, 1.14, 1.75])
    p.box(f.w / 2, y, 0.12, f.w, 0.035, 0.023, 0x5f5a52);
}

function eave(p, x, y, w) {
  p.box(x, y - 0.73, 0.442, w, 0.57, 1.02, navy);
  p.box(x, y - 0.19, 0.417, w + 0.12, 0.21, 1.18, 0x4c4b4b);
  p.box(x, y - 0.42, 0.965, w + 0.03, 0.28, 0.18, 0x38466a);
}

// Two banks follow the main slope and a shorter, flatter one sits
// above the pair of dormer lights. Distances are in horizontal plan.
// The top faces and the aluminium trays both follow the same angle.
function solar(p) {
  function bank(left, width, cols, y0, y1, rows, low, high) {
    const span = width / cols, depth = (y1 - y0) / rows;
    const slope = (high - low) / (y1 - y0), angle = Math.atan(slope);
    for (let j = 0; j < rows; j++) {
      const y = low + (j + 0.5) * depth * slope,
        d = -4.1 - y0 - (j + 0.5) * depth;
      for (const sign of [-1, 1])
        p.box(left + width / 2 - 10.91, y - sign * slope * depth / 4 - 0.078,
          d + sign * depth / 4, width - 0.44, 0.39, 0.174, 0x474b4d);
      for (let i = 0; i < cols; i++) {
        const x = left + (i + 0.5) * span - 10.91;
        p.box(x, y + 0.254, d, (depth - 0.08) / Math.cos(angle), 0.116, span - 0.09,
          0x777e88, -angle, -Math.PI / 2);
        const a = x - span / 2 + 0.107, b = x + span / 2 - 0.107, h = y + 0.421,
          r = depth / 2 - 0.102, rise = r * slope;
        p.form([[a,h + rise,d - r], [a,h - rise,d + r], [b,h - rise,d + r], [b,h + rise,d - r]],
          0, (i + j) % 3 ? 0x243042 : 0x28374e, "plan");
      }
    }
  }
  bank(0.44, 10.82, 2, 3.89, 14.05, 4, 24.62, 32.98);
  bank(16.14, 5.55, 1, 3.91, 13.43, 3, 31.14, 33.02);
  bank(27.01, 10.81, 2, 3.65, 13.84, 4, 24.42, 32.81);
}

function sunroom(f, p, front) {
  f.kind = "wood";
  f.tone = chalk;
  const w = f.w;
  footing(f, p);
  p.box(w / 2, 2.13, 0.113, w, 0.61, 0.262, navy);
  p.box(w / 2, 5.42, 0.121, w, 0.43, 0.285, navy);
  p.box(w / 2, 9.97, 0.106, w, front ? 1.46 : 1.91, 0.259, navy);
  if (f.fine) for (let i = 0; i < 7; i++)
    p.box(w / 2, 2.82 + 0.371 * i, 0.035, w, 0.052, 0.124, 0xd6d5cb);
  const panes = front ? [[3.19, 3.38], [7.49, 3.41], [11.65, 3.38]] :
    [[0.61, 0.56], [2.83, 2.59], [4.78, 0.56]];
  let last = 0;
  for (const [x, width] of panes) {
    const a = x - width / 2;
    p.box((last + a) / 2, 5.78, 0.095, a - last, 4.26, 0.245, navy);
    light(f, p, x, 5.97, width, front ? 3.98 : 3.8, {
      cols: width < 1 ? 1 : 4, rows: 4, frame: chalk, kind: 0, z: 0.223, bar: 0.062,
    });
    if (f.fine) p.box(x, 7.84, 0.293, width, 0.119, 0.158, chalk);
    last = x + width / 2;
  }
  p.box((last + w) / 2, 5.78, 0.095, w - last, 4.26, 0.245, navy);
  for (const a of [0.136, w - 0.136]) p.box(a, 2.11, 0.143, front ? 0.57 : 0.33, 9.46, 0.339, navy);
  if (!front) return eave(p, w / 2, 12.26, w + 1.25);
  letters(f, p, 3.2, 10.78, 0.319, 2.56, 1.14, "25A", 0x080d19);
  // The short bend follows the edge of drive 7311. Stop in the gap
  // between the houses, leaving the street house and its steps alone.
  for (const [i, x] of [-5.9, -5.51, -4.93, -4.34, -3.76, -3.19, -2.83, -2.61, -2.43, -2.29, -2.32, -2.4].entries()) {
    const z = -0.89 + i * 1.62;
    p.apron([[x - 0.66, z - 0.52], [x + 0.66, z - 0.52], [x + 0.66, z + 0.52], [x - 0.66, z + 0.52]], 0xdad7ce);
  }
  // Clapboards continue across the small triangular pediment.
  p.box(w / 2, 11.33, 0.22, w, 0.22, 0.53, navy);
  for (const [x, h] of [[-0.86, 11.47], [w + 0.86, 11.88]]) {
    rail(p, x, h, 7.49, 14.27, 0.27, 0.72, 0.82, navy);
    rail(p, x, h + 0.38, 7.49, 14.65, 0.305, 0.143, 0.94, 0x505254);
  }
  if (f.fine) for (let i = 0; i < 6; i++) {
    const y = 11.75 + i * 0.354, l = (y - 11.47) / 0.335, r = Math.max(0, (y - 11.88) / 0.305);
    p.box((w + l - r) / 2, y, 0.018, w - l - r, 0.057, 0.089, 0xd8d6c9);
  }
  if (f.roof?.some(t => t.some(v => Math.abs(v[2] - 33.46) < 0.006))) solar(p);
}

// The mapped front flight meets the short return beside the sunroom,
// not the three banks of glass. A second flight runs alongside the back
// of the house, to the much longer landing on the kitchen wing.
function entrance(f, p, rear) {
  const top = rear ? 3.61 : 3.48, d = rear ? 15.22 : 4.94, landing = rear ? 10.7 : 1.42;
  const a = rear ? 1.72 : 0.11, b = rear ? 6.05 : 4.23, x = (a + b) / 2;
  const y = top + 0.09;
  p.box(x, top - 0.427, landing / 2, b - a, 0.428, landing, cedar);
  for (const i of [a + 0.205, b - 0.205]) for (const end of [0.28, landing - 0.28]) {
    const base = (f.rise?.(i, end) ?? 0) - 0.12;
    p.box(i, base, end, 0.397, top - base - 0.427, 0.398, cedar);
  }
  flight(f, p, x, b - a, top, d, 5, cedar, landing);
  const side = pivot(p, a + (rear ? 0.13 : b - a - 0.13), 0, -Math.PI / 2);
  const rise = top - ((f.rise?.(x, d) ?? 0) + 0.357), end = top + 2.89 - rise * 5 / 6;
  for (const [l, r, y0, y1] of [[0.1, landing, top + 2.91, top + 2.91], [landing, d - 0.15, top + 2.91, end]]) {
    rail(side, l, y0, r, y1, 0, 0.156, 0.266, cedar);
    const count = f.fine ? Math.ceil((r - l) / 0.422) : 3;
    for (let i = 0; i < count; i++) {
      const h = y0 + (y1 - y0) * i / count, z = l + (r - l) * i / count;
      side.box(z, h - 3.19, 0, i ? 0.093 : 0.291, 3.19, i ? 0.105 : 0.296, i ? cedar : navy);
    }
  }
  side.box(d - 0.15, end - 3.16, 0, 0.3, 3.27, 0.301, navy);
  side.box(d - 0.15, end + 0.109, 0, 0.41, 0.139, 0.41, navy);
  p.apron([[a,d - 0.09], [b,d - 0.09], [b,d + 2.24], [a,d + 2.24]]);
  p.box(x, top, 0.219, 3.56, 0.09, 0.49, chalk);
  p.box(x, y, 0.104, 3.5, 7.09, 0.235, navy);
  p.box(x, y, 0.23, 3.01, 6.8, 0.077, chalk);
  light(f, p, x, y + 2.74, 2.49, 3.72, { cols: 3, rows: 3, bar: 0.066, frame: chalk, kind: 0, z: 0.371 });
  if (!f.fine) return;
  for (const a of [-0.59, 0.59]) {
    p.box(x + a, y + 0.45, 0.272, 1.06, 1.96, 0.053, 0xc5c7c4);
    p.box(x + a, y + 0.54, 0.306, 0.91, 1.78, 0.046, chalk);
  }
  p.box(x + 1.278, y + 2.81, 0.347, 0.144, 0.43, 0.22, brass);
  if (rear) return;
  // Small bell bracket on the exposed blue post beside 25A.
  const endPost = f.w - 0.35;
  p.box(endPost, 8.91, 0.151, 0.28, 1.84, 0.26, ink);
  p.box(endPost, 10.38, 0.66, 0.085, 0.09, 1.11, ink);
  p.column(endPost, 9.91, 0.976, 0.089, 0.47, ink);
  p.column(endPost, 9.56, 0.976, 0.379, 0.36, 0x685440);
  p.column(endPost, 9.49, 0.976, 0.523, 0.083, ink);
}

function dormer(f, p, rear) {
  f.kind = "wood";
  f.tone = chalk;
  eave(p, f.w / 2, f.h, f.w + 1.24);
  for (const x of [0.14, f.w - 0.14]) p.box(x, 0, 0.052, 0.32, f.h - 0.71, 0.17, navy);
  for (const x of rear ? [2.42, 6.04, 12.78, 16.4] : [3.06, 6.07])
    sash(f, p, x, (rear ? 25.68 : 25.74) - f.base, rear ? 1.98 : 1.83, 3.8);
  if (rear) return;
  p.box(f.w / 2, 25.39 - f.base, 0.202, 5.83, 0.204, 0.564, chalk);
  // The near cheek is clapboard all the way to the intersection with
  // the steeper roof. Shorten each board at that junction.
  for (const x of [0, f.w]) {
    const side = pivot(p, x, 0, Math.PI / 2);
    rail(side, -0.94, f.h - 0.46, 11.24, f.h + 1.96, 0, 0.44, 0.84, navy);
    if (!f.fine) continue;
    const offset = x === 0 ? -0.038 : 0.038;
    for (let i = 0; i < 21; i++) {
      const h = 0.44 + i * 0.393, from = Math.max(0, (h - f.h) / 0.197), to = h / 0.824;
      side.box((from + to) / 2, h, offset, to - from, 0.038, 0.12, 0xd1d0c7);
    }
  }
}

function gable(f, p, right) {
  footing(f, p);
  const peak = right ? 12.79 : 12.34;
  for (const [x, y] of [[-0.86, right ? 21.93 : 22.32], [f.w + 0.86, right ? 22.32 : 21.93]]) {
    rail(p, x, y, peak, 33.19, 0.384, 0.65, 0.914, navy);
    rail(p, x, y + 0.345, peak, 33.53, 0.43, 0.167, 1.01, 0x565550);
  }
  for (const x of [0.24, f.w - 0.24]) {
    p.box(x, 22.24, 0.487, 1.84, 0.55, 1.041, navy);
    p.box(x, 2, 0.089, 0.326, 20.36, 0.183, chalk);
  }
  if (!right) {
    for (const x of [5.29, 12.48, 19.84]) {
      sash(f, p, x, 5.77);
      sash(f, p, x, 15.41);
    }
    sash(f, p, peak, 25.06, 1.86, 3.37);
    return;
  }
  sash(f, p, 4.21, 5.57, 1.98, 4.16);
  sash(f, p, 4.21, 14.74, 1.82, 3.91);
  for (const x of [10.33, 13.39]) {
    sash(f, p, x, 7.35, 1.51, 1.52, chalk);
    sash(f, p, x, 14.57, 1.91, 3.81);
  }
  sash(f, p, 8.59, 23.51, 1.64, 3.05);
  // Low cover within the 2 × 6 ft stair outline against this wall.
  p.box(11.48, -0.34, 0.928, 6.04, 0.696, 1.88, stone);
  const cross = pivot(p, 11.48, 0, -Math.PI / 2);
  for (const z of [-1.47, 1.47]) rail(cross, 0.06, 0.819, 1.95, 0.396, z, 0.16, 2.91, 0x545454);
}

export function drawFairmont(f, p) {
  if (f.base > 23) {
    dormer(f, p, facing(f, 39));
  } else if (f.front) {
    sunroom(f, p, true);
  } else if (facing(f, 219)) {
    if (f.base) {
      sash(f, p, 8.27, 15.49 - f.base);
      eave(p, 8.1, 22.93 - f.base, 40.2);
    } else {
      footing(f, p);
      const left = f.w < 12;
      sash(f, p, left ? 7.96 : 4.58, left ? 15.56 : 15.32);
      if (!left) {
        for (const x of [2.14, 7.43]) sash(f, p, x, 5.76, 2.09, 4.17);
        sash(f, p, 7.34, 0.78, 2.06, 0.96, chalk);
      }
      const x = left ? 0.12 : f.w - 0.12;
      p.box(x, -0.12, 0.18, 0.24, 22.4, 0.274, chalk);
      if (f.fine) p.box(x, 22.02, 0.54, 0.234, 0.21, 0.71, navy);
    }
  } else if (facing(f, 39)) {
    if (f.base) {
      for (const x of [3.88, 10.96]) sash(f, p, x, 15.54 - f.base);
    } else if (f.w > 20) {
      footing(f, p);
      eave(p, 3.07, 23.32, 40.22);
      for (const x of [5.46, 11.12, 17.83]) sash(f, p, x, 15.42);
      for (const x of [6.1, 17.83]) sash(f, p, x, 5.77);
    } else {
      footing(f, p);
      eave(p, f.w / 2, f.h, f.w + 1.37);
      for (const x of [3.73, 10.93]) sash(f, p, x, 5.76);
    }
  } else if (f.w > 24) {
    gable(f, p, facing(f, 129));
  } else if (f.w < 6) {
    if (facing(f, 129)) sunroom(f, p, false);
    else {
      f.kind = "wood";
      f.tone = chalk;
      footing(f, p);
      entrance(f, p, false);
      eave(p, f.w / 2, 11.75, f.w + 1);
    }
  } else {
    footing(f, p);
    if (facing(f, 309)) entrance(f, p, true);
  }
  return true;
}
