// 413-1 sits beyond the covered weigh lane. The two bins, small
// canopy in front and shed at the foot of the belt have their own rows.
import { signature } from "../homes/roof-levels.mjs";
import { pivot } from "../neighborhood-joinery.mjs";
import { rail } from "../district-stonework.mjs";
import { ground } from "../neighborhood-east-joinery.mjs";

const ivory = 0xedece3,
  chalk = 0xd7d6ce,
  scarlet = 0xb73e3b,
  wine = 0x752724,
  ochre = 0xe9b742,
  steel = 0x737b7d,
  shadow = 0x34383a,
  grey = 0x959c9e;
export const batchOffice = {
  717: {
    bearing: 224.02,
    frontWidth: 32.65,
    minW: 3,
    minH: 5,
    requiresTerrain: true,
    courtView: [11949, -2446, 11955, -2411],
    kind: "vertical siding",
    tone: chalk,
    roof: steel,
    floors: 3,
    displayShape: levels,
    paint: office,
    exteriorNote:
      "The 2016 assessor photo shows the office beyond the bins. A side view in 2024 shows five windows leaning out below the red fascia. The 2021 scan places the two stair landings, lower wing and vent. The lean, lower flight, paving, service doors, hidden walls and finishes are estimates.",
  },
};

// Both roofs have a small offset from the April 2018 survey after
// Walk seats it. The scan also places the vent roughly a foot east of its survey position.
function levels(shape, size) {
  if (signature(shape) !== 97007945) return shape;
  const vertices = shape.vertices.slice();
  for (const k of [0, 3, 5, 7, 9, 10, 13, 19]) vertices[3 * k + 2] = size.base + 30.28;
  for (const k of [12, 15, 21, 22]) vertices[3 * k + 2] = size.base + 11.04;
  // Keep the eight corners and both caps together when moving
  // the small roof box. Its original seat is also part of the roof.
  const u = (vertices[27] - vertices[24]) / 32.646,
    v = (vertices[28] - vertices[25]) / 32.646;
  for (let k = 0; k < 8; k++) {
    vertices[3 * k] += 1.082 * u - 0.714 * v;
    vertices[3 * k + 1] += 1.082 * v + 0.714 * u;
  }
  return { ...shape, vertices };
}

function office(f, p) {
  if (!f.front) {
    // The only other low perpendicular wall extends past the stair.
    if (f.bearing > 133 && f.bearing < 135 && f.w > 10.94 && f.w < 11.16 && !f.base) {
      p.box(f.w / 2, 0.23, 0.058, f.w, 0.53, 0.15, steel);
      p.box(f.w / 2, 29.964, 0.075, f.w + 0.12, 0.31, 0.194, grey);
    }
    if (Math.abs(f.bearing - 44.02) < 0.15 && f.w > 29) {
      // The survey and the saved bin roof project into the west end.
      const run = f.w - 1.491;
      p.box(run / 2, 28.91, 0.047, run, 1.37, 0.159, scarlet);
      p.box(run / 2, 17.68, 0.05, run, 0.95, 0.15, scarlet);
      for (const x of [0.15, run - 0.15]) p.box(x, 0.24, 0.054, 0.276, 28.61, 0.207, ivory);
    }
    return true;
  }
  const w = f.w;
  p.box(w / 2, 0.132, 0.056, w, 0.653, 0.148, grey);
  for (const x of [0.178, w - 0.178]) p.box(x, 0.164, 0.059, 0.322, 18.95, 0.195, ivory);
  gallery(f, p);
  middle(f, p);
  landings(f, p);
  fan(f, p);
  return true;
}

// Measured from the left on the long side. A head is about 1.6 ft
// further out than its sill in the two photographed views. The white
// piers and fixed glass all follow that same inclined plane.
function gallery(f, p) {
  const sill = 22.81,
    rise = 3.595,
    lean = 1.628,
    depth = 0.231,
    w = f.w;
  const head = sill + rise,
    top = head + 0.93,
    out = depth + (lean * (top - sill)) / rise;
  const panes = [
    [7.123, 11.023],
    [12.384, 16.062],
    [17.489, 21.33],
    [22.513, 26.138],
    [27.42, 31.343],
  ];
  const side = pivot(p, 0, 0, -Math.PI / 2);
  function skin(l, r, d, tone) {
    rail(side, depth + d, sill - 0.041, out + d, top, -(l + r) / 2, 0.151, r - l, tone);
  }
  p.box((w + 5.88) / 2, 19.181, 0.069, w - 5.88, 3.63, 0.179, ivory);
  if (f.fine) for (let i = 0; i < 38; i++) p.box(6.131 + i * 0.706, 19.248, 0.171, 0.051, 3.51, 0.065, grey);
  let start = 5.875;
  for (const [i, [a, b]] of panes.entries()) {
    skin(start, a - 0.023, -0.045, ivory);
    p.glass((a + b) / 2, sill, depth, b - a, rise, 5, 0.215 + i * 0.13, 0, lean);
    if (f.fine) {
      for (const s of [a - 0.01, b + 0.01]) skin(s - 0.063, s + 0.063, 0.039, steel);
    }
    start = b + 0.023;
  }
  skin(start, w, -0.045, ivory);
  const tip = w + 1.353;
  p.form(
    [
      [5.881, sill, 0],
      [5.881, top, 0],
      [5.881, top, out - 0.055],
      [5.881, sill, depth - 0.066],
    ],
    0,
    chalk,
    "side",
  );
  // The lintel flares on the right in the front view. The side
  // view locates the projection separately from this flare.
  const a = [w - 0.022, sill, depth - 0.045],
    b = [tip, top, out - 0.051],
    c = [tip, top, -0.22],
    d = [w - 0.022, sill, -0.22];
  p.form([a, b, [w - 0.121, top, out - 0.051]], 0, ivory);
  p.form([a, d, c, b], 0, chalk, "side");
  p.form([d, c, [w - 0.141, top, -0.22]], 0, ivory);
  p.box((w + 5.86) / 2, head - 0.013, (depth + lean) * 0.5, w - 5.86, 0.964, depth + lean, ivory);
  p.box((w + 5.94) / 2, sill - 0.115, 0.198, w - 5.94, 0.126, 0.151, steel);
  p.box((w + 5.94) / 2, head - 0.057, depth + lean + 0.068, w - 5.94, 0.13, 0.182, grey);
  // The overhanging eave shelters a separate door at the left.
  p.box((tip + 0.11) / 2, top - 0.051, out / 2 - 0.117, tip - 0.07, 30.28 - top + 0.051, out + 0.333, scarlet);
  p.box(tip / 2 + 0.072, 30.212, out / 2 - 0.108, tip + 0.113, 0.134, out + 0.529, wine);
  p.box((tip + 0.12) / 2, top - 0.136, out / 2 - 0.114, tip - 0.067, 0.142, out + 0.406, wine);
  if (f.fine) {
    for (let i = 0; i < 4; i++)
      p.box((tip + 0.144) / 2, top + 0.295 + i * 0.629, out + 0.079, tip - 0.139, 0.111, 0.101, 0x902926);
    for (const x of [8.189, 13.475, 26.562]) {
      p.column(x, 29.516, out + 0.117, 0.118, 2.213, ivory);
      p.box(x, 29.258, out + 0.14, 0.319, 0.255, 0.254, steel);
    }
  }
  serviceDoor(p, 3.758, 19.42, 3.421);
}

function serviceDoor(p, x, foot, width) {
  const h = 7.028;
  p.box(x, foot, 0.084, width + 0.351, h + 0.14, 0.183, shadow);
  p.box(x, foot + 0.072, 0.183, width - 0.081, h - 0.12, 0.099, ivory);
  p.glass(x, foot + 3.107, 0.266, width - 0.512, h - 3.54, 3, 0.414);
  p.box(x, foot + 0.107, 0.253, width - 0.112, 2.947, 0.111, ivory);
  p.box(x + width / 2 - 0.238, foot + 2.542, 0.321, 0.215, 0.145, 0.174, shadow);
}
function middle(f, p) {
  p.box(f.w / 2, 16.382, 0.069, f.w, 2.798, 0.218, scarlet);
  p.box(f.w / 2, 16.289, 0.191, f.w, 0.13, 0.242, wine);
  if (f.fine) for (let i = 0; i < 4; i++) p.box(13.58, 16.741 + i * 0.622, 0.187, 26.864, 0.113, 0.089, wine);
  p.box(29.256, 16.588, 0.202, 5.309, 2.124, 0.18, shadow);
  for (const [l, r] of [
    [3.819, 8.075],
    [9.095, 12.649],
    [14.194, 19.128],
    [20.598, 25.479],
  ]) {
    const x = (l + r) / 2,
      w = r - l;
    p.box(x, 10.91, 0.079, w + 0.279, 4.665, 0.176, steel);
    p.glass(x, 11.03, 0.191, w, 4.411, 1, x * 0.031);
    p.box(x, 10.784, 0.17, w + 0.433, 0.194, 0.427, chalk);
    if (f.fine) for (const u of [l - 0.065, r + 0.065]) p.box(u, 10.943, 0.185, 0.097, 4.621, 0.09, ivory);
  }
  serviceDoor(p, 29.563, 9.105, 3.443);
}

// The newel at the turn is nearly nine feet up. The long open
// flight rises back towards the conveyor, over the small east wing.
function landings(f, p) {
  const lower = 9.105,
    upper = 19.882,
    bridge = 19.42;
  const side = pivot(p, 0, 0, Math.PI / 2);
  function slab(x, d, w, s, top) {
    p.box(x, top - 0.41, d, w, 0.41, s, steel);
    p.box(x, top - 0.39, d + s / 2, 0.998 * w, 0.288, 0.117, ochre);
  }
  function guard(p, x, X, y, d) {
    for (const h of [1.454, 3.067]) p.box((x + X) / 2, y + h, d, X - x, 0.099, 0.102, ochre);
    for (let i = 0, j = Math.ceil((X - x) / 4.8); i <= j; ++i)
      p.box(x + ((X - x) * i) / j, y, d, 0.111, 3.135, 0.112, ochre);
  }
  slab(3.458, 1.956, 5.473, 4.02, bridge);
  guard(p, 0.797, 6.119, bridge, 3.917);
  guard(side, -3.934, -0.133, bridge, 6.146);
  // The right-wall axis points into the building. The front balcony is outside at negative stations.
  for (const x of [1.019, 5.941]) rail(side, 0.045, bridge - 3.21, -3.517, bridge - 0.381, x, 0.177, 0.201, steel);
  // The narrow return leaves the neighboring bins on their own row.
  slab(0.45, 1.955, 0.545, 3.988, bridge);
  slab(31.73, 1.725, 9.9, 3.561, lower);
  slab(34.674, -2.664, 4.144, 5.237, lower);
  guard(p, 26.88, 36.577, lower, 3.437);
  guard(side, -3.531, -0.111, lower, 26.782);
  guard(side, -3.44, 1.593, lower, 36.588);
  for (const x of [27.142, 36.488])
    for (const d of [3.227, -0.011]) {
      const z = ground(f, x, d);
      p.box(x, z - 0.32, d, 0.22, lower - z - 0.089, 0.243, steel);
      p.box(x, z - 0.199, d, 0.544, 0.38, 0.528, grey);
    }
  // Connect the foot of the steel stair to the mapped parking
  // surface. The short strip along the wing is bare in the aerials.
  p.apron(
    [
      [32.601, 0.344],
      [51.365, 0.884],
      [51.202, -6.54],
      [44.819, -10.851],
      [32.615, -10.978],
    ],
    0x858788,
  );
  const street = ground(f, 47.153, -3.341);
  for (const d of [-4.982, -1.656]) p.box(46.87, street - 0.245, d, 0.523, 0.332, 0.484, grey);
  p.box(34.778, street - 0.191, -4.681, 0.193, lower - street - 0.186, 0.235, steel);
  rail(side, 4.681, lower - 2.904, 0.105, lower - 0.376, 34.778, 0.143, 0.164, steel);
  climb(p, 46.895, 36.742, street, lower, -3.334, 3.445, 14, f.fine);
  climb(side, 5.207, 16.169, lower, upper, 34.664, 3.736, 17, f.fine);
  slab(34.774, -18.748, 4.381, 5.215, upper);
  guard(side, 16.218, 21.201, upper, 36.813);
  guard(p, 32.754, 36.84, upper, -21.254);
  for (const u of [16.417, 21.033]) {
    side.box(u, 11.007, 36.482, 0.217, upper - 11.356, 0.239, steel);
    side.box(u, 11.024, 36.48, 0.506, 0.18, 0.491, grey);
  }
  rail(side, 16.417, 11.25, 21.033, upper - 0.402, 36.603, 0.124, 0.119, steel);
  // Metal service leaf on the platform. Only the landing is measured.
  side.box(18.732, upper, 32.695, 3.251, 6.803, 0.144, shadow);
  side.box(18.732, upper + 0.056, 32.807, 2.983, 6.595, 0.11, grey);
  side.box(19.84, upper + 3.1, 32.906, 0.351, 0.139, 0.151, ivory);
}
function climb(p, x0, x1, y0, y1, d, w, n, fine) {
  const dx = (x1 - x0) / n,
    dy = (y1 - y0) / n;
  for (const sign of [-1, 1]) {
    const z = d + sign * (w / 2 - 0.048);
    rail(p, x0, y0 - 0.198, x1, y1 - 0.198, z, 0.402, 0.16, ochre);
    rail(p, x0, y0 + 3.161, x1, y1 + 3.161, z, 0.119, 0.121, ochre);
    if (fine) rail(p, x0, y0 + 1.628, x1, y1 + 1.628, z, 0.098, 0.091, ochre);
    for (const t of [0, 0.333, 0.667, 1])
      p.box(x0 + (x1 - x0) * t, y0 + (y1 - y0) * t - 0.067, z, 0.136, 3.289, 0.119, ochre);
  }
  for (let i = 0; i < n; i++) {
    const x = x0 + dx * (i + 0.5),
      y = y0 + dy * (i + 1);
    p.box(x, y - 0.129, d, Math.abs(dx) + 0.058, 0.129, w - 0.142, steel);
    if (fine) p.box(x - 0.469 * dx, y - 0.101, d, 0.112, 0.106, w - 0.226, ochre);
  }
}
function fan(f, p) {
  const x = 16.462,
    d = -12.314;
  p.box(x, 33.643, d, 6.421, 0.134, 4.053, chalk);
  p.box(x + 0.716, 33.744, d - 0.23, 2.227, 0.092, 2.22, shadow);
  p.column(x + 0.716, 33.829, d - 0.23, 1.817, 0.148, steel);
  p.box(x + 1.677, 30.509, -10.245, 2.317, 2.789, 0.155, shadow);
  if (f.fine) for (let i = 0; i < 8; i++) p.box(x + 1.669, 30.615 + i * 0.333, -10.139, 2.197, 0.108, 0.123, grey);
}
