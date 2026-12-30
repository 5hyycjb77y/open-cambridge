// Yard office beside the former trolleybus yard. The long elevation faces
// the garage. The open end and the bench face Massachusetts Avenue.
import roof from "./carhouse-roof.json" with { type: "json" };
import { sectionShell } from "./survey-section.mjs";
import { glazing } from "./glazing.mjs";
import { pivot } from "../neighborhood-joinery.mjs";
import { rail } from "../district-stonework.mjs";
import { weave } from "./wire.mjs";

export const carhouse = {
  name: "North Cambridge · Yard office and waiting area",
  kind: "painted block",
  tone: 0x897e6e,
  roof: 0x484548,
  floors: 1,
  // Face the open waiting area from the avenue. The shared address
  // centers the side wall behind a pole and the neighboring crown.
  streetView: [-4698.6, 6750.84, -4637.49, 6761.76, 5.47],
  bearing: 320.5358,
  frontWidth: 45.7232,
  surveyBase: 23.455409,
  groundSection: "piers",
  minW: 5.7,
  minH: 3.6,
  shapeNote:
    "The 2025 yard view and October 2026 street view show the open waiting area, barred side and return bench. The fitted roof ends before the separate shed. The survey outline still controls movement.",
  displayShape(shape, size) {
    const fitted = sectionShell(
      shape,
      size,
      roof,
      [30, 48],
      [
        [0, 4.476, -41.927, 16.314],
        [3, 4.476, -41.927, 11.848],
        [8, -2.296, -56.74, 11.848],
        [9, -2.176, -11.016, 0.084],
        [13, -0.029, -11.016, 10.561],
        [14, 17.871, -11.016, 11.848],
        [19, 17.801, -57.25, 11.848],
        [22, 0, 0, 0.084],
        [25, 17.334, 0, 10.561],
        [26, -2.345, -67.103, 10.561],
        [28, 17.752, -67.601, 0.084],
      ],
    );
    if (fitted === shape) return shape;
    // The last six points belonged to the low wing on top of 3177.
    return { ...fitted, vertices: fitted.vertices.slice(0, 24 * 3) };
  },
  draw,
};

const frame = 0x333538,
  steel = 0x545251,
  band = 0x49484a,
  trim = 0xb3aa96,
  pale = 0xc2bbaa;
const concrete = 0xa49d91,
  seat = 0x8e887c,
  block = 0x8d816d,
  mud = 0x665746;
const grille = 0xb3a37f,
  beam = 0x925248,
  duct = 0xb5b2aa;

function windows(f, p) {
  for (const [x, w] of [
    [15.26, 3.31],
    [22.553, 3.248],
    [40.232, 3.236],
  ]) {
    p.box(x, 3.238, 0.036, w + 0.15, 5.676, 0.11, steel);
    glazing(f, p, x, 3.471, w - 0.482, 5.197, { z: 0.143, tint: frame, bar: 0.18, cols: 2, kind: 4 });
    p.box(x, 3.233, 0.132, w + 0.192, 0.105, 0.319, pale);
    p.box(x, 8.874, 0.04, w + 0.289, 0.068, 0.192, mud);
    if (f.fine)
      for (const side of [-1, 1]) {
        const l = x + side * (w / 2 - 0.178);
        p.box(l, 3.313, 0.188, 0.097, 5.422, 0.094, frame);
        p.box(l, 3.509, 0.239, 0.032, 5.161, 0.032, 0x50534e);
      }
  }
  const x = 18.852;
  p.box(x, 6.502, 0.384, 2.174, 1.351, 0.846, 0xcacac1);
  p.box(x, 6.639, 0.819, 1.916, 1.024, 0.076, 0x61625d);
  if (f.fine) {
    for (let j = 0; j < 9; j++) p.box(x, 6.673 + j * 0.11, 0.878, 1.878, 0.037, 0.042, 0x9d9992);
    p.box(x - 0.43, 6.629, 0.903, 0.084, 1.056, 0.044, trim);
    p.box(x, 7.094, 0.951, 2.038, 0.092, 0.105, duct);
  }
}

function door(f, p) {
  const x = 29.769;
  const bottom = (f.rise?.(x, 0.17) ?? 0) + 0.412;
  const h = 8.807 - bottom;
  p.box(x, bottom - 0.09, 0.057, 3.318, h + 0.169, 0.187, frame);
  p.box(x, bottom, 0.173, 3.112, h, 0.126, 0x343c48);
  p.box(x, 8.561, 0.219, 3.362, 0.287, 0.171, duct);
  p.box(x, bottom - 0.041, 0.174, 3.333, 0.089, 0.431, steel);
  glazing(f, p, x - 0.669, 4.272, 0.454, 3.488, { z: 0.287, tint: frame, bar: 0.095, kind: 4 });
  p.box(x, 10.272, 0.209, 1.224, 0.751, 0.498, steel);
  p.box(x, 10.328, 0.51, 0.96, 0.557, 0.165, 0xdedcc8, -0.08);
  if (f.fine) {
    p.box(x - 1.127, bottom + 3.02, 0.284, 0.186, 0.909, 0.113, pale);
    p.box(x - 0.96, bottom + 3.243, 0.443, 0.443, 0.119, 0.249, duct);
    p.box(x - 0.594, bottom + 3.927, 0.349, 0.521, 0.149, 0.051, pale);
    p.box(x - 0.628, bottom + 4.374, 0.361, 0.331, 0.447, 0.047, 0xe2ded0);
    p.box(x - 0.628, bottom + 4.451, 0.392, 0.23, 0.18, 0.032, 0x965049);
  }
}

function roofBox(f, p) {
  // The narrow raised unit has its own measured top. The panels wrap
  // that box only. Follow its small angle to the edge of the office.
  const q = pivot(p, 19.787, -8.025, 0.024);
  q.box(0, 13.217, 0, 10.097, 3.397, 2.486, 0xbab7ac);
  q.box(0, 16.561, 0, 10.196, 0.142, 2.549, duct);
  if (f.fine) {
    for (const a of [-4.917, -2.81, -0.975, 0.443, 1.72, 4.91])
      q.box(a, 13.221, 1.253, 0.062, 3.42, 0.094, 0x847e73);
    for (const a of [-3.43, -0.31]) {
      q.box(a, 13.312, 1.395, 1.114, 1.449, 0.337, 0xaba69b);
      for (let j = 0; j < 8; j++) q.box(a, 13.533 + 0.113 * j, 1.587, 0.875, 0.041, 0.026, 0x888379);
    }
    q.box(1.172, 15.272, 1.29, 0.487, 0.187, 0.063, 0x585344);
    // Short aerial at the outside corner.
    p.column(45.031, 11.687, 0.126, 0.081, 2.768, steel);
    p.box(45.364, 14.272, 0.129, 0.875, 0.053, 0.068, frame);
    for (let i = 0; i < 4; i++) p.box(45.102 + 0.221 * i, 14.041, 0.135, 0.044, 0.61, 0.047, pale);
  }
}

function lamp(f, p) {
  // Replaced the old trolley wire pole and yellow guard by November 2025.
  const x = 25.361,
    z = 3.98,
    ground = (f.rise?.(x, z) ?? 0) + 0.316;
  p.column(x, ground, z, 2.184, 3.954, 0xa8a69e);
  p.column(x, ground + 3.775, z, 0.306, 20.154, duct);
  p.column(x, ground + 3.882, z, 0.638, 0.183, steel);
  for (const side of [-1, 1]) {
    p.box(x + side * 0.376, ground + 23.44, z, 0.763, 0.106, 0.19, steel);
    p.box(x + side * 1.141, ground + 23.36, z + 0.146, 1.035, 0.198, 1.535, steel);
    p.box(x + side * 1.141, ground + 23.291, z + 0.146, 0.859, 0.099, 1.352, 0xe4e0d3);
  }
  if (f.dist < 180) {
    p.box(x + 0.96, ground + 3.53, z + 0.158, 1.891, 2.803, 0.078, 0xd5d5ca);
    p.box(x + 0.96, ground + 4.628, z + 0.213, 1.779, 0.398, 0.039, 0xc89f2e);
    for (let i = 0; i < 3; i++)
      p.box(x + 0.96, ground + 5.23 + i * 0.278, z + 0.229, 1.34 - 0.2 * i, 0.111, 0.038, 0x505451);
  }
}

function yard(f, p) {
  // The replacement walk widens at the waiting room and wraps the post.
  p.apron(
    [
      [11.936, 0.049],
      [45.777, 0.049],
      [45.777, -2.157],
      [56.895, -2.157],
      [56.895, 5.221],
      [27.241, 5.207],
      [11.892, 4.572],
    ],
    0xb0ada6,
  );
  for (const x of [13.138, 20.27, 27.162, 33.958, 40.557, 45.81, 51.163]) {
    const z = x < 27 ? 4.562 : 5.187;
    p.apron(
      [
        [x, 0],
        [x + 0.057, 0],
        [x + 0.169, z],
        [x + 0.115, z],
      ],
      0x79766f,
      true,
      "stripe",
    );
  }
  if (f.dist > 211) return;
  // The short black screen at the end of the walk belongs to the office
  // entrance. The garage and the charging yard beyond it stay separate.
  const end = 12.805;
  const y = (f.rise?.(end, 2.29) ?? 0) + 0.689,
    h = 6.767;
  const q = pivot(p, end, 0, -Math.PI / 2);
  for (const z of [0.158, 4.612]) q.column(z, y - 0.37, 0, 0.194, h + 0.65, frame);
  for (const b of [y, y + h]) q.box(2.385, b - 0.065, 0, 4.454, 0.131, 0.108, frame);
  if (f.dist < 125) weave(q, 0.158, 4.454, y, h, 0, frame, null, 0.463);
  // Two bays turn back along the yard, stopping before the shed.
  for (const x of [0.274, 6.613]) p.column(x, y - 0.37, 4.612, 0.194, h + 0.65, frame);
  for (const b of [y, y + h]) p.box(6.5395, b - 0.065, 4.612, 12.531, 0.131, 0.108, frame);
  if (f.dist < 125) weave(p, 0.274, 12.531, y, h, 4.612, frame, null, 0.463);
}

function draw(f, p) {
  if (f.base > 1) return true;
  const w = f.w;
  p.box(w / 2, -0.361, 0.037, w + 0.038, 1.558, 0.132, 0x79746b);
  rail(p, 0, f.left - 0.267, w, f.right - 0.267, 0.078, 0.481, 0.269, band);
  rail(p, 0, f.left - 0.608, w, f.right - 0.608, 0.047, 0.159, 0.169, trim);
  if (f.front) {
    windows(f, p);
    door(f, p);
    roofBox(f, p);
    yard(f, p);
    lamp(f, p);
    waiting(f, p);
  }
  return true;
}
// Across the sidewalk opening, x starts at the narrow pier by the yard.
// z runs from the back of the bench to the Massachusetts Avenue curb.
function waiting(f, p) {
  const q = pivot(p, f.w, -2.147, Math.PI / 2);
  const floor = 0.53;
  q.apron(
    [
      [0, 0],
      [17.36, 0],
      [17.36, 11.298],
      [0, 11.298],
    ],
    concrete,
  );
  for (const x of [4.96, 10.84]) {
    const a = -2.147 - x;
    p.apron(
      [
        [f.w, a],
        [f.w + 11.271, a],
        [f.w + 11.271, a - 0.043],
        [f.w, a - 0.043],
      ],
      0x756d60,
      true,
      "stripe",
    );
  }
  const close = f.fine && f.dist < 125;
  // The solid return is full depth. On the other side one pier carries
  // the edge of the roof. A person can see through the rest of that side.
  const wall = (x, z, w, d, top, across) => {
    q.box(x, -0.482, z, w, 1.677, d, 0x958e81);
    q.box(x, 1.14, z, w - 0.014, top - 1.14, d - 0.017, close ? 0x625744 : block);
    if (!close) return;
    const span = across ? w : d,
      length = span / Math.round(span / 1.353);
    const rows = Math.round((top - 1.16) / 0.676),
      h = (top - 1.16) / rows;
    for (let i = 0; i < rows; i++) {
      for (let l = i % 2 ? -length / 2 : 0; l < span - 0.01; l += length) {
        const lo = Math.max(0, l),
          hi = Math.min(l + length, span),
          mid = (lo + hi - span) / 2;
        const v = (i * 13 + Math.round((2 * l) / length) * 7 + 17) % 5;
        q.box(
          x + (across ? mid : 0),
          1.16 + i * h,
          z + (across ? 0 : mid),
          across ? hi - lo - 0.028 : w + 0.027,
          h - 0.023,
          across ? d + 0.021 : hi - lo - 0.03,
          [block, 0x908677, 0x887e70, 0x897d68, 0x8c8372][v],
        );
      }
    }
  };
  wall(1.067, 10.347, 2.13, 1.349, 10.083, true);
  wall(16.682, 5.544, 1.315, 11.177, 11.557, false);
  q.box(16.687, 11.515, 5.529, 1.428, 0.269, 11.315, band);
  // Sloped return and fascia wrap the front edge of the low canopy.
  for (const [delta, size, depth, color] of [
    [0.285, 0.605, 0.162, band],
    [0.839, 0.525, 0.136, beam],
    [1.101, 0.069, 0.273, 0xb9876e],
  ]) {
    rail(q, 0, 11.188 - delta, 16.051, 11.312 - delta, 11.081, size, depth, color);
    rail(p, f.w, 11.252 - delta, f.w + 11.217, 11.188 - delta, -2.109, size, depth, color);
  }
  q.box(-0.154, 0.883, 0.126, 0.317, 10.125, 0.419, frame);
  q.box(-0.264, 0.83, 0.147, 0.476, 0.303, 0.467, 0x414040);
  for (const z of [1.281, 8.699]) q.box(0.142, z, 0.5 + 4.651, 0.23, 0.203, 9.318, z < 2 ? mud : grille);
  for (let k = 0; k < 18; k++) {
    const z = 0.645 + k * 0.516;
    q.box(0.131, 1.435, z, 0.156, 7.273, 0.087, grille);
    if (close) {
      const loss = 0.225 + ((k * 7) % 17) * 0.048;
      q.box(0.119, 1.389, z, 0.164, loss, 0.1, 0x774f34);
      q.box(0.032, 8.412, z, 0.052, 0.218, 0.173, mud);
    }
  }
  // L-shaped precast bench and short square feet.
  q.box(8.453, floor + 1.166, 0.913, 15.04, 0.433, 1.653, seat);
  q.box(15.191, floor + 1.166, 5.52, 1.673, 0.433, 7.564, 0x8d8678);
  for (const x of [1.407, 5.678, 10.178, 15.245]) q.box(x, floor - 0.419, 0.949, 0.592, 1.631, 1.293, 0x797365);
  q.box(15.227, floor - 0.391, 8.824, 1.486, 1.601, 0.641, 0x797566);
  // Pale fluted soffit with a lower cross member and guarded corner light.
  q.box(7.93, 9.946, 5.446, 16.026, 0.232, 10.892, pale, 0.0077);
  for (const z of [0.303, 5.973, 10.716]) rail(q, 0.02, 9.761, 16.009, 9.885, z, 0.47, 0.347, 0xab9b7e);
  q.box(15.14, 8.962, 0.79, 1.08, 0.696, 0.677, frame);
  if (close) {
    for (let i = 0; i < 25; i++) q.box(0.327 + i * 0.647, 9.887 + i * 0.005, 5.409, 0.097, 0.16, 10.697, 0x968971);
    q.box(15.14, 9.064, 1.122, 0.873, 0.476, 0.077, 0x827463);
    for (let i = 0; i < 6; i++) q.box(14.753 + i * 0.155, 9.051, 1.177, 0.039, 0.531, 0.044, frame);
    for (const z of [5.935, 10.71])
      for (let x = 0.538; x < 15.9; x += 1.334) q.box(x, 9.702 + 0.0077 * x, z + 0.184, 0.086, 0.084, 0.034, steel);
  }
  if (f.dist < 238) dish(q);
}

function dish(q) {
  const x = 8.182,
    z = 4.734;
  q.column(x, 11.233, z, 0.209, 0.932, steel);
  q.box(x, 11.391, z, 0.783, 0.157, 0.824, trim);
  const ring = [];
  for (let j = 0; j < 18; j++) {
    const a = (j * Math.PI) / 9,
      dy = 0.823 * Math.sin(a);
    ring.push([x + 0.338 * dy, 12.356 + dy, 0.891 * Math.cos(a)]);
  }
  q.form(ring, z, 0x999997, "side");
  q.form(ring.reverse(), z - 0.026, 0x7a7a7b, "side");
  rail(q, x, 11.941, x + 1.363, 12.367, z, 0.093, 0.107, steel);
  q.box(x + 1.289, 12.24, z, 0.229, 0.386, 0.181, trim);
}
