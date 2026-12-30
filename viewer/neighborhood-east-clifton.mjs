// XS House is behind the gable at 17 Clifton. All dimensions are in feet.
// See walk/NEIGHBORHOOD-EAST.md for the camera and cross sections.
import { signature } from "./homes/roof-levels.mjs";
import { facing, site } from "./neighborhood-east-joinery.mjs";
import { stair } from "./neighborhood-east-gable-trim.mjs";

const flashing = 0x423a35, seal = 0x231e1a, bronze = 0x574837;
const aluminum = 0xbcb9ac, concrete = 0xada69a, soffit = 0x9e612f;
const oak = 0x93643e, tread = 0xb99168, zinc = 0x858783;
const turn = Math.PI / 12;
const levels = [1.72, 10.73, 19.81, 29.86];

export const clifton = {
  2979: site("52-57", "19 Clifton Street", "plywood", 0xd2a461, 3, 254.25, "residential", {
    sourceParcels: "[[3165,100]]",
    sourceDate: "2020-09-30",
    sourcePeak: 30.637,
    sourceHeight: 30.6,
    ring: "[[[-64843,59240,-64894,59023,-65053,59061,-65002,59278,-64886,59250]]]",
    requiresTerrain: true,
    keepAutomatic: true,
    upper: true,
    section: true,
    frontWidth: 22,
    frontBase: 2,
    displayShape: stack,
    roof: 0x585653,
    courtView: [-6517.75, 5897.53, -6496, 5912],
    courtHeight: 16.75,
    address: "19 Clifton Street",
    exteriorSource: {
      label: "UNI · XS House drawings and photographs",
      url: "https://www.archdaily.com/35482/xs-house-uni",
    },
    exteriorNote:
      "Behind 17 Clifton, three 16 by 22 foot boxes turn at each floor. Eight triangular skylights fill the exposed corners. The architect’s photos and a view from the street guide the marine plywood, doors and windows. The 2021 laser scan marks no building returns here. Points along the walls suggest a 15° turn. The grain, flashings and steps are estimates.",
  }),
};

// The survey already separates the boxes, in bottom, top, middle order.
// Retain its triangles. Fit each corner to the published module and the
// side returns about the common center, on the Illustrated copy only.
function stack(shape, { base }) {
  if (base !== 17.42913055419922 || signature(shape) !== 2269807951) return shape;
  const X = -6494.602, Y = 5915.352;
  const vertices = Array.from(shape.vertices);
  for (const [i, floor] of [0, 2, 1].entries()) {
    const rotation = (0.75 * Math.PI) / 180 + (1 - floor) * turn;
    const c = Math.cos(rotation), s = Math.sin(rotation);
    for (let k = i * 24; k < i * 24 + 24; k += 3) {
      const x = vertices[k] < X ? -8 : 8;
      const y = vertices[k + 1] < Y ? -11 : 11;
      const top = vertices[k + 2] - base > levels[floor] + 4;
      vertices[k] = X + c * x - s * y;
      vertices[k + 1] = Y + s * x + c * y;
      vertices[k + 2] = base + levels[floor + Number(top)];
    }
  }
  return { ...shape, vertices };
}

// At the left end of each wall the upper box steps away from the
// edge. At the other end the same wedge is an overhanging soffit.
function corners(f, p, floor) {
  const { w, h } = f;
  const halfDepth = w > 20 ? 8 : 11;
  const run = w / 2 - halfDepth * Math.tan(turn / 2);
  const depth = run * Math.tan(turn);
  if (floor > 0) {
    p.form([[w, 0, 0], [w - run, 0, 0], [w, 0, -depth]], 0, soffit, "plan");
  }
  if (floor === 2) {
    p.box(w / 2, h - 0.167, 0, w + 0.06, 0.221, 0.134, flashing);
    return;
  }
  // Inset the pane from all three edges, including the oblique joint.
  function triangle(d, y, color) {
    const inset = d / Math.cos(turn);
    const x = run - (d + inset) / Math.tan(turn);
    p.form([[d, y, -d], [x, y, -d], [d, y, -depth + inset + d * Math.tan(turn)]], 0, color, "plan");
  }
  triangle(0, h + 0.015, flashing);
  triangle(0.112, h + 0.035, 0x6b858e);
  if (f.fine) triangle(0.173, h + 0.042, 0x455e66);
  p.box(run / 2, h - 0.13, 0, run + 0.055, 0.194, 0.092, flashing);
  p.box(0, h - 0.131, -depth / 2, 0.089, 0.193, depth, flashing);
}

// The last light is the raised square hatch, not another wedge.
function hatch(f, p) {
  const x = 7.24, z = -2.28, w = 3.15, d = 3.25;
  const y = f.h, rear = y + 0.85, lip = y + 0.295;
  p.box(x, y - 0.025, z, w + 0.16, 0.3, d + 0.16, flashing);
  p.box(x, y + 0.254, z - d / 2, w, rear - y - 0.254, 0.1, seal);
  for (const side of [-1, 1]) {
    const a = x + side * w / 2;
    p.form([[a, y + 0.27, -d / 2], [a, rear, -d / 2], [a, lip, d / 2], [a, y + 0.27, d / 2]], z, flashing, "side");
  }
  function lid(dx, lift, tone) {
    p.form([
      [x - dx, rear + lift, -d / 2], [x + dx, rear + lift, -d / 2],
      [x + dx, lip + lift, d / 2], [x - dx, lip + lift, d / 2],
    ], z, tone, "plan");
  }
  lid(w / 2 + 0.035, 0, 0x262829);
  lid(w / 2 - 0.127, 0.024, 0x859aa2);
  for (const edge of [-1, 1]) {
    p.box(x, (edge > 0 ? lip : rear) - 0.035, z + edge * d / 2, w + 0.097, 0.116, 0.146, seal);
  }
}

function light(f, p, x, sill, w, h, handle = 0) {
  const y = sill - f.base;
  const side = handle ? 0.59 : 0.125, lower = handle ? 0.92 : 0.129;
  const upper = handle ? 0.525 : 0.115;
  p.box(x, y, 0.031, w, h, 0.102, handle ? 0x423b35 : bronze);
  const opening = w - 2 * side, height = h - lower - upper;
  if (handle) {
    // The doors have cloudy glass. Back the reflection with a flat
    // inset so the leaf never acquires the view into a furnished room.
    p.box(x, y + lower, 0.092, opening, height, 0.024, 0x86958e);
    if (f.dist < 250) p.clearGlass?.(x, y + lower, 0.116, opening, height);
  } else {
    p.glass(x, y + lower, 0.111, opening, height, 0, 0.16);
  }
  if (!f.fine) return;
  p.box(x, y, 0.101, w + 0.027, 0.047, 0.117, aluminum);
  for (const s of [-1, 1]) {
    p.box(x + s * (w / 2 - side + 0.026), y + lower, 0.114, 0.048, h - lower - upper, 0.05, bronze);
  }
  for (const a of [lower - 0.044, h - upper]) {
    p.box(x, y + a, 0.114, w - 2 * side + 0.1, 0.044, 0.051, bronze);
  }
  if (!handle) return;
  const grip = x + handle * (w / 2 - 0.237);
  p.box(grip, y + 2.78, 0.119, 0.17, 0.516, 0.093, zinc);
  p.box(grip - handle * 0.141, y + 2.882, 0.224, 0.353, 0.075, 0.196, aluminum);
  const bell = x + handle * (w / 2 + 0.49);
  p.box(bell, y + 3.245, 0.064, 0.132, 0.282, 0.163, bronze);
  p.box(bell, y + 3.32, 0.157, 0.082, 0.103, 0.051, aluminum);
}

// The early photograph shows a board walk with lighter cross boards on
// the short return. The plinth behind them has a different bearing.
function boardwalk(p) {
  const planks = [0x956849, 0xa17457, 0xb08461, 0x996e51, 0xab7e58];
  function run(edge, count) {
    for (let i = 0; i < count; i++) {
      const [a, b] = edge(i / count), [c, d] = edge((i + 1) / count);
      p.apron([a, b, d, c], planks[i % planks.length], false, "inlay");
    }
  }
  run(t => [[9.97, 4.42 + 3.42 * t], [24.86, 4.42 + 3.42 * t]], 8);
  run(t => [[21.56 + 2.26 * t, 4.42 - 18.84 * t], [24.86 + 2.26 * t, 4.42 - 18.84 * t]], 42);
  p.gravel?.([[7.05, -0.55, 4.55], [21.78, -0.55, 4.55]], 0xd3c8b3, [true, false, false, false]);
}

// The board platform beside the condenser has just two exposed treads
// in the early view. The paved ground in Walk is lower, so divide the
// remaining height evenly to the rendered foot of each flight.
function steps(f, p, x, west) {
  const landing = (west ? 2.49 : 2.57) - f.base;
  const depth = west ? 3.04 : 2.32, width = west ? 4.68 : 3.86;
  const foot = (f.rise?.(x, depth + 3) ?? 0) + (west ? 0.403 : 0.357) - f.base;
  const wood = west ? 0x6e503a : 0xa47d51;
  p.box(x, foot - 0.61, depth / 2 - 0.92, width - 0.16, landing - foot + 0.492, depth + 1.84, wood);
  p.box(x, landing - 0.17, depth / 2, width, 0.17, depth, tread);
  const rise = stair(p, x, depth, width, 1, landing, foot, 4, wood, west ? oak : tread);
  if (west) {
    boardwalk(p);
  } else {
    p.apron([[x - 2.4, 0], [x + 2.4, 0], [x + 2.4, 7.76], [x - 2.4, 7.76]], 0xb1a498);
    const side = x + width / 2 - 0.089;
    for (const i of [0, 3]) {
      p.column(side, landing - i * rise - 0.1, depth + i - 0.25, 0.1, 3.07, zinc);
    }
    p.box(side, landing + 2.88 - 1.5 * rise, depth + 1.25,
      Math.hypot(3, 3 * rise) + 0.19, 0.112, 0.101, zinc, -Math.atan(rise), -Math.PI / 2);
  }
  if (f.fine) {
    for (let d = 0.48; d < depth; d += 0.48) {
      p.box(x, landing - 0.005, d, width, 0.012, 0.022, wood);
    }
    p.column(x, f.h - 0.114, 0.661, 0.385, 0.125, bronze);
    for (const sign of [-1, 1]) {
      p.column(x + sign * 0.164, f.h - 0.276, 0.661, 0.219, 0.177, bronze);
      p.column(x + sign * 0.164, f.h - 0.304, 0.661, 0.185, 0.035, 0xffedd0);
    }
  }
}

// Rounded metal letter box between the condenser and the stair.
function mailbox(f, p) {
  const x = 13.23, z = 2.97, y = 3.64 - f.base;
  const bottom = (f.rise?.(x, z) ?? 0) - f.base;
  p.box(x, bottom, z, 0.297, y - bottom, 0.297, 0x796856);
  p.box(x, y, z, 0.79, 0.459, 1.63, 0x372f29);
  const curve = Array.from({ length: 9 }, (_, i) =>
    [x + 0.395 * Math.cos(i * Math.PI / 8), y + 0.459 + 0.38 * Math.sin(i * Math.PI / 8)]);
  for (const end of [-1, 1]) p.form(curve, z + 0.815 * end, 0x372f29);
  for (let i = 1; i < curve.length; i++) {
    const a = curve[i - 1], b = curve[i];
    p.form([[...a, -0.815], [...b, -0.815], [...b, 0.815], [...a, 0.815]], z, 0x413832, "plan");
  }
  p.box(x + 0.41, y + 0.214, z + 0.245, 0.057, 0.09, 0.74, 0xa2422a);
  p.box(x + 0.41, y + 0.141, z + 0.553, 0.062, 0.205, 0.179, 0xb34b36);
}

function equipment(f, p) {
  // Small white condenser at the west wall and the service box above it.
  const x = 9.16, y = (f.rise?.(x, 1.24) ?? 0) - f.base;
  p.box(x, y - 0.34, 1.21, 3.23, 0.77, 1.91, concrete);
  p.box(x, y + 0.43, 1.24, 2.96, 2.12, 1.48, 0xdddcd1);
  p.box(x - 0.321, y + 0.62, 2, 1.937, 1.697, 0.067, 0x555855);
  p.box(x + 0.275, 3.89 - f.base, 0.154, 0.49, 0.719, 0.335, aluminum);
  if (!f.fine) return;
  for (let i = 0; i < 15; i++) {
    p.box(x - 0.321, y + 0.693 + i * 0.109, 2.048, 1.937, 0.038, 0.034, 0x999b95);
  }
  p.column(x + 0.286, y + 0.44, 0.154, 0.087, 3.89 - f.base - y - 0.44, zinc);
  p.box(x + 0.991, y + 1.88, 1.997, 0.351, 0.139, 0.051, zinc);
  mailbox(f, p);
}

export function drawClifton(f, p) {
  const floor = levels.findIndex(y => Math.abs(y - f.base) < 0.001);
  if (floor < 0 || floor > 2 || Math.abs(f.base + f.h - levels[floor + 1]) > 0.001) return;
  corners(f, p, floor);
  if (floor === 0) {
    if (f.front) {
      // Rectangular concrete plinth below the projecting plywood corners.
      p.box(11, -f.base - 0.72, -8, 21.35, f.base + 0.72, 15.29, concrete, 0, -turn);
      p.form([[0, 0, 0], [22, 0, 0], [22, 0, -16], [0, 0, -16]], 0, soffit, "plan");
      light(f, p, 17.66, 2.71, 3.13, 6.84, 1);
      steps(f, p, 17.66, true);
      equipment(f, p);
    } else if (facing(f, 74.25)) {
      light(f, p, 16.79, 2.82, 2.91, 6.69, -1);
      steps(f, p, 16.79, false);
      if (f.fine) {
        p.box(10.67, 1.537, 0.087, 0.325, 0.232, 0.19, bronze);
        p.column(11.61, -1.68, 0.322, 0.152, 3.455, aluminum);
        p.box(11.61, 1.639, 0.174, 0.192, 0.185, 0.481, aluminum);
      }
    } else if (facing(f, 164.25)) {
      // Low grille on the visible end of the concrete foundation.
      p.box(1.87, 0.567 - f.base, -1.552, 2.26, 0.86, 0.124, zinc, 0, -turn);
      p.box(1.87, 0.64 - f.base, -1.495, 2.11, 0.714, 0.059, seal, 0, -turn);
    }
  } else if (floor === 1) {
    if (facing(f, 89.25)) light(f, p, 3.13, 14.02, 3.15, 5.3);
    if (facing(f, 359.25)) light(f, p, 2.54, 14.14, 3.08, 5.12);
  } else {
    if (facing(f, 284.25)) light(f, p, 17.74, 23.3, 3.07, 5.08);
    if (facing(f, 104.25)) {
      light(f, p, 16.59, 23.01, 3, 5.19);
      hatch(f, p);
    }
  }
  if (floor && f.fine && facing(f, floor === 1 ? 359.25 : 14.25)) {
    for (const x of floor === 1 ? [13.26] : [5.81, 12.4]) {
      p.box(x, f.h - 3.4, 0.023, 0.61, 0.356, 0.182, seal);
      p.box(x, f.h - 3.214, 0.259, 0.741, 0.088, 0.65, bronze);
    }
  }
  return true;
}
