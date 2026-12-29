// 200 Concord Avenue. Five facets connect the straight Concord and
// Huron brick walls. The new pair of doors spans the two middle runs.
import { door, ground } from "../neighborhood-east-joinery.mjs";
import { pivot } from "../neighborhood-joinery.mjs";
import { arcade } from "./arcade.mjs";
import { band, letters, light } from "./joinery.mjs";
import { coversRoof } from "./flat-roof.mjs";

export const marketCorner = {
  10288: {
    address: "200 Concord Ave",
    bearing: 358.52,
    frontWidth: 4.53,
    seams: true,
    minW: 3.31,
    minH: 7,
    kind: "brick",
    tone: 0x885449,
    roof: 0x5b5a57,
    floors: 1,
    paint: exterior,
    exteriorNote:
      "The corner doors and blue push plate follow a June 2025 City photo of Sarah’s Market. Older images show the high transoms and the other two Concord entrances. The depth, signs, roof finishes and details obscured on Huron are estimates.",
  },
};
const bronze = 0x30292a,
  frame = 0x443937,
  cap = 0x887f75,
  pale = 0xd6ceba,
  ink = 0x221e1e,
  steel = 0x94918b;
const bearing = [39.32, 30.12, 7.22, 358.52, 348.09, 332.58, 313.22];

// Miter the wood and the projecting cap on the true wall angles,
// including the two sections either side of north.
function frieze(f, p, i) {
  const turn = (a, b) => Math.tan(((a - b) * Math.PI) / 360);
  const a = i ? turn(bearing[i - 1], bearing[i]) : 0;
  const b = i < 6 ? turn(bearing[i], bearing[i + 1]) : 0;
  const edge = (right, y, d) => [right ? f.w + d * b : -d * a, y, d];
  const strip = (y, h, d, col) => {
    p.form([edge(false, y, d), edge(true, y, d), edge(true, y + h, d), edge(false, y + h, d)], 0, col);
    for (const v of [y, y + h])
      p.form([edge(false, v, 0), edge(false, v, d), edge(true, v, d), edge(true, v, 0)], 0, col, "plan");
    if (!i) p.box(0.04, y, d * 0.5, 0.089, h, d, col);
    if (i === 6) p.box(f.w - 0.04, y, d * 0.5, 0.089, h, d, col);
  };
  strip(14.408, 0.687, 0.794, bronze);
  strip(15.087, 0.217, 1.048, cap);
  strip(15.282, 0.435, 0.512, frame);
  strip(12.009, 0.732, 0.523, cap);
  strip(12.741, 1.649, 0.339, frame);
  if (f.fine) {
    strip(14.146, 0.192, 0.596, ink);
    strip(14.518, 0.116, 0.819, cap);
    strip(12.428, 0.073, 0.611, pale);
    strip(12.051, 0.094, 0.684, bronze);
  }
}

// The left and right leaves share a plane behind the curved lintel.
// Measure each in the adjoining wall's coordinates for the glass pass,
// meeting at the bisector. Keep the City step-free approach clear.
function entry(f, p, left) {
  const side = left ? -1 : 1;
  const angle = (-side * (bearing[3] - bearing[4]) * Math.PI) / 360;
  const end = left ? f.w : 0,
    back = 1.522;
  const x = end - back * Math.sin(angle),
    d = -back * Math.cos(angle);
  const q = pivot(p, x, d, angle);
  const insideX = side * 1.597;
  const y = 0.277;
  const a = left ? f.w - 3.884 : 0,
    b = left ? f.w : 3.884;
  f.recess = arcade(f, 11.968, [
    [-Infinity, a, 0],
    [a, b, 1.944],
    [b, Infinity, 0],
  ]);
  const jamb = left ? a : b;
  p.box(jamb, -0.176, -0.748, 0.344, 12.262, 2.457, bronze);
  p.box((a + b) / 2, 11.687, -0.738, b - a + 0.06, 0.32, 2.517, bronze);
  // Join both halves of the floor on the same plane as the door.
  // Following the two wall normals here would leave a wedge at the sill.
  q.box(side * 1.982, -0.295, 0.708, 3.964, 0.552, 2.527, steel);
  q.box(side * 1.877, y - 0.013, -0.207, 3.754, 11.544, 0.453, frame);
  q.box(insideX, y + 0.02, 0.079, 3.176, 7.723, 0.206, bronze);
  q.glass(insideX, y + 0.537, 0.198, 2.842, 6.972, 3, 0.611);
  light(f, pivot(q, insideX - 1.64, 0, 0), 1.64, 8.414, 3.093, 3.023, {
    kind: 4,
    cols: 2,
    frame: bronze,
    z: 0.209,
  });
  q.box(insideX, 7.909, 0.133, 3.181, 0.42, 0.352, ink);
  q.box(insideX, y + 0.11, 0.17, 3.088, 0.344, 0.152, ink);
  p.box((jamb + (left ? 0 : f.w)) / 2, -0.173, 0.15, left ? jamb : f.w - jamb, 12.183, 0.376, frame);
  if (!f.fine) return;
  q.box(side * 0.263, y + 2.757, 0.375, 0.084, 1.69, 0.109, steel);
  q.box(side * 1.027, 7.963, 0.316, 1.773, 0.18, 0.286, steel);
  if (!left) return;
  letters(f, q, insideX, 5.037, 0.254, 2.205, 0.648, "Sarah’s", pale);
  // The push plate is on the outer left pier, ahead of the frame.
  p.box(jamb, 2.72, 0.532, 0.49, 0.556, 0.147, ink);
  p.box(jamb, 2.756, 0.618, 0.382, 0.457, 0.062, 0xd7c9a4);
  p.box(jamb, 3.376, 0.532, 0.506, 0.317, 0.102, 0x32669c);
  letters(f, p, jamb, 3.461, 0.597, 0.402, 0.164, "PUSH", 0xf6f4e5);
}

function sash(f, p, a, b, sill, count, kind, seed) {
  const x = (a + b) / 2,
    w = b - a;
  p.box(x, -0.138, 0.084, w, 0.842, 0.21, cap);
  p.box(x, 0.602, 0.134, w, sill - 0.544, 0.386, bronze);
  light(f, p, x, sill, w - 0.243, 8.737 - sill, { kind, seed, frame, cols: count, z: 0.247, bar: 0.193 });
  light(f, p, x, 9.078, w - 0.243, 2.573, {
    kind: 4,
    cols: Math.max(2, Math.round(w / 2.891)),
    frame,
    z: 0.245,
    bar: 0.141,
  });
  p.box(x, 8.622, 0.251, w, 0.414, 0.351, bronze);
  p.box(x, 11.695, 0.218, w, 0.346, 0.485, bronze);
  if (!f.fine) return;
  for (const e of [a + 0.052, b - 0.052]) p.box(e, 0.602, 0.238, 0.181, 11.39, 0.23, frame);
  p.box(x, sill - 0.158, 0.322, w, 0.21, 0.232, frame);
}
function wraps(f, p, i) {
  if (i === 1) {
    sash(f, p, 2.683, f.w - 0.023, 2.465, 1, 2, 0.148);
    p.box(0.837, 1.416, 0.322, 0.282, 10.619, 0.169, bronze);
  } else if (i === 2) sash(f, p, 0.016, f.w - 0.299, 2.465, 1, 2, 0.148);
  else sash(f, p, 0.321, f.w - 0.626, 2.549, 1, 2, 0.144);
}
// The 2009 view shows the two inset doors at the south end even
// though most of the second door is behind a pole in the later view.
// Leave the earlier tenants off both projecting signs.
function concord(f, p) {
  let prev = -Infinity;
  const bands = [];
  for (const [x, w, d] of [
    [12.341, 4.411, 1.289],
    [39.089, 4.938, 1.682],
  ]) {
    const left = x - w / 2,
      right = x + w / 2;
    bands.push([prev, left, 0], [left, right, d]);
    prev = right;
    const y = ground(f, x, -d + 0.28);
    p.box(x, -0.15, -d * 0.42, w + 0.244, y + 0.177, d + 0.66, cap);
    p.box(x, 8.74, -d * 0.43, w + 0.272, 0.297, d + 0.69, bronze);
    for (const a of [left, right]) p.box(a, -0.121, -d * 0.424, 0.186, 9.092, d + 0.675, frame);
    const q = pivot(p, 0, -d, 0);
    q.box(x, y, 0.084, w, 8.753 - y, 0.211, frame);
    door(f, q, x, 3.36, 7.19, bronze, 0.22, y);
  }
  bands.push([prev, Infinity, 0]);
  f.recess = arcade(f, 8.833, bands);
  for (const [a, b, cols, kind] of [
    [2.16, 10.13, 2, 4],
    [14.552, 25.476, 2, 4],
    [28.284, 36.617, 2, 8],
    [41.561, 52.629, 2, 8],
  ]) {
    const y = kind === 4 ? 3.181 : 2.892;
    light(f, p, (a + b) / 2, y, b - a - 0.24, 8.786 - y, {
      kind,
      frame: bronze,
      cols,
      bar: 0.189,
      z: 0.247,
      seed: 0.76,
    });
    p.box((a + b) / 2, y - 0.243, 0.156, b - a + 0.257, 0.252, 0.547, cap);
  }
  for (const [a, b, n] of [
    [2.117, 25.476, 7],
    [28.284, 52.629, 8],
  ]) {
    light(f, p, (a + b) / 2, 9.048, b - a - 0.254, 2.531, { kind: 4, frame, cols: n, z: 0.24 });
    for (const y of [8.691, 11.587]) p.box((a + b) / 2, y, 0.239, b - a, 0.347, 0.374, frame);
  }
  sash(f, p, 60.075, 75.257, 2.536, 3, 2, 0.18);
  // Pale infill above the brick pier in the 2009 photograph.
  p.box(56.347, 8.697, 0.114, 7.384, 3.263, 0.276, cap);
  if (f.fine) for (const x of [54.508, 56.347, 58.186]) p.box(x, 8.697, 0.268, 0.061, 3.263, 0.055, pale);
  // Spotlights over the display and a blade on two short steel brackets.
  for (const [x, h, w, paint] of [
    [20.683, 9.159, 4.115, 0x285889],
    [51.325, 9.107, 3.11, 0xb96535],
  ]) {
    p.box(x, h + 2.743, 1.794, 0.198, 0.149, 3.817, bronze);
    p.box(x, h + 1.17, 1.171, 0.135, 0.139, 2.688, bronze);
    p.box(x, h, 2.119, 0.226, 2.716, w, paint);
    if (f.fine)
      for (const spin of [-1, 1]) {
        const q = pivot(p, x, 2.119, (spin * Math.PI) / 2);
        q.box(0, h + 0.217, 0.119, w - 0.528, 2.27, 0.062, paint === 0x285889 ? 0x4677a3 : pale);
      }
  }
  if (!f.fine) return;
  for (const x of [4.48, 12.69, 21.564, 30.357, 39.28, 48.829, 63.854, 71.331]) {
    p.box(x, 13.541, 1, 0.109, 0.119, 1.987, frame);
    p.column(x, 13.078, 1.872, 0.537, 0.489, frame);
    p.column(x, 13.013, 1.872, 0.414, 0.066, pale);
  }
  // A small grate beside the market display.
  p.box(72.45, 2.839, 0.39, 2.968, 2.598, 0.155, steel);
  for (let i = 0; i < 9; i++) p.box(72.45, 2.962 + i * 0.264, 0.481, 2.742, 0.123, 0.104, ink);
}

function equipment(front, pen) {
  if (!front.roof) return;
  // The roof arrives with the front door. Rotate its drawing frame
  // onto the long Huron edge, using the surveyed end of the curve.
  const dx = 14.60009,
    dy = 3.47974,
    a = ((358.52078 - 313.217) * Math.PI) / 180;
  const c = Math.cos(a),
    s = Math.sin(a);
  const f = {
    ...front,
    X: front.X + front.u * dx - front.v * dy,
    Y: front.Y + front.v * dx + front.u * dy,
    u: c * front.u - s * front.v,
    v: s * front.u + c * front.v,
  };
  const p = pivot(pen, dx, -dy, a);
  // Huron frame in feet. The broad square curb sits on a modeled roof
  // body. The other three housings and the vent are on the lower deck.
  if (coversRoof(f, 21.83, -31, 6.32, 6.863, 20.01)) {
    p.box(21.83, 19.97, -31, 6.32, 1.442, 6.863, steel);
    p.box(21.83, 21.409, -31, 6.482, 0.128, 7.044, 0xc7c5bb);
    for (const d of [-30.11, -32.279]) {
      p.column(24.048, 21.522, d, 1.351, 0.124, frame);
      p.column(24.048, 21.633, d, 1.109, 0.099, cap);
    }
  }
  for (const [x, d, w, l, y, tone] of [
    [42.69, -33.59, 4.934, 5.231, 18.73, 0x968f81],
    [44.84, -20.76, 3.277, 6.766, 18.39, 0x8b5a47],
    [40.59, -7.776, 2.397, 1.693, 18.207, steel],
  ]) {
    if (!coversRoof(f, x, d, w, l)) continue;
    p.box(x, f.h - 0.071, d, w, y - f.h, l, tone);
    p.box(x, y - 0.091, d, w + 0.097, 0.15, l + 0.138, pale);
    if (x < 42) continue;
    if (x < 44) {
      p.column(x, y, d, 3.183, 0.144, bronze);
      p.column(x, y + 0.132, d, 2.61, 0.083, pale);
    } else {
      p.box(x, y - 0.064, d, w - 0.222, 0.137, l - 0.232, 0x814932);
      if (f.fine)
        for (let i = 0; i < 5; i++) p.box(x, 16.24 + 0.323 * i, d + l / 2, w - 0.379, 0.09, 0.167, bronze);
    }
  }
  if (coversRoof(f, 24.19, -23.484, 1.718, 1.921)) {
    p.box(24.19, 15.589, -23.484, 1.718, 3.225, 1.921, 0x965b40);
    p.box(24.19, 18.774, -23.484, 1.827, 0.364, 2.05, cap);
    p.column(24.19, 19.082, -23.484, 0.766, 2.31, bronze);
  }
}

function huron(f, p) {
  // Only the brick stretch nearest the corner is visible past the truck.
  // Leave the rest of the wall plain.
  band(f, p, 0.577, 0.198, 0.269, cap);
  p.box(3.08, 3.375, 0.228, 0.22, 5.448, 0.281, ink);
  p.box(3.081, 8.811, 0.311, 0.696, 0.347, 0.563, frame);
  p.box(3.08, 8.851, 0.613, 0.53, 0.219, 0.08, pale);
}

function exterior(f, p) {
  if (f.base) return true;
  const i = bearing.findIndex((b) => Math.abs(f.bearing - b) < 0.056);
  if (i < 0) return true;
  if (f.front) equipment(f, p);
  frieze(f, p, i);
  if (i === 0) concord(f, p);
  else if (i === 6) huron(f, p);
  else if (i === 3 || i === 4) entry(f, p, i === 3);
  else wraps(f, p, i);
  return true;
}
