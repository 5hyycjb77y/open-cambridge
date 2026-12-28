// Radcliffe, 40 Concord Avenue. The old entrance faced the lawn.
// Austin's plans, the latest footprint and the laser survey postdate
// the mesh. Draw the addition from the south-west wall in Illustrated.
import { centres, pair, rail } from "../district-harvard-stone.mjs";
import { arcade } from "../shopfronts/arcade.mjs";
import { facet, projectWall } from "./facets.mjs";
import { corner, offset, panel } from "./panels.mjs";
import { local, slateRoof, slateSkirt } from "./roof.mjs";
import { site } from "./site.mjs";

const cream = 0xe5d8be, clay = 0xa24c32, oxblood = 0x873725, brown = 0x663323;
const dark = 0x462b23, sash = 0x39342b, iron = 0x343431, brick = 0x994738;
const blue = 0x586576, slate = 0x515966, joint = 0x394657, edge = 0x737b85;
const stone = 0xbeb7aa, lead = 0x696868, brass = 0xb78a4b;

export const studies = {
  9568: site(9568, "Radcliffe · 40 Concord Avenue", "wood", cream, slate,
    3, 216.85, 44.98, { minW: 2, minH: 3, groundSection: true, seams: true, crown: [35, brick, "brick"], openRoof: bayCaps }),
};

const close = (a, b) => Math.abs(a - b) < 0.05;
const portico = f => !f.base && close(f.h, 25.13)
  && [12.8, 4.62, 4.98].some(w => close(w, f.w));

// The two splayed bays end at the sill in the 2010 mesh. Check all
// six little roof panels and the tower before raising the bay caps
// and cutting the space under the porch in the display copy.
function bayCaps(frames, roof) {
  const front = frames.find(({ f }) => f.front)?.f;
  if (!front || !close(front.w, 44.98) || !close(front.bearing, 216.85)
    || frames.filter(({ f }) => portico(f)).length !== 3 || !roof) return;
  const corners = [[44.98, 8.78, -30.19], [44.98, 7.43, -23.97], [47.08, 7.43, -26.07],
    [47.08, 7.58, -32.76], [44.98, 7.58, -34.51], [44.98, 7.13, -12.85],
    [44.98, 6.08, -7], [46.93, 6.08, -9.8], [46.86, 6.08, -15.85], [44.98, 6.08, -17.59]];
  const index = v => {
    const pt = local(front, ...v);
    return corners.findIndex(c => c.every((a, i) => close(a, pt[i])));
  };
  const panels = roof.filter(t => t.every(v => v[2] < 9));
  if (panels.map(t => t.map(index).sort().join("")).sort().join("/") === "012/023/034/567/578/589")
    return panels;
}

function light(f, p, x, y, w = 2.8, h = 5.88, hood = false) {
  panel(p, x, y - 0.24, 0.062, w + 0.95, h + 0.77, dark);
  p.box(x, y - 0.18, 0.125, w + 0.79, h + 0.61, 0.233, clay);
  panel(p, x, y - 0.115, 0.253, w + 0.29, h + 0.24, sash);
  p.glass(x, y, 0.298, w, h, 0);
  p.box(x, y - 0.31, 0.252, w + 1.03, 0.195, 0.66, oxblood);
  panel(p, x, y + h / 2 - 0.078, 0.36, w + 0.11, 0.156, sash);
  if (f.fine) panel(p, x, y, 0.367, 0.071, h, sash);
  if (hood) {
    p.box(x, y + h + 0.32, 0.344, w + 1.23, 0.35, 0.83, brown);
    p.box(x, y + h + 0.65, 0.471, w + 1.64, 0.29, 1.03, clay);
    p.box(x, y + h + 0.94, 0.458, w + 1.76, 0.107, 1.22, lead);
  }
}

function plinth(p, w, from = 0) {
  p.box(from + w / 2, -0.52, 0.051, w, 4.96, 0.284, brick);
  p.box(from + w / 2, 4.25, 0.114, w, 0.426, 0.437, oxblood);
  p.box(from + w / 2, 4.66, 0.179, w, 0.119, 0.592, clay);
}

function cellar(p, x) {
  p.box(x, 1.004, 0.216, 2.51, 2.94, 0.202, brown);
  panel(p, x, 1.22, 0.338, 2.12, 2.52, iron);
  panel(p, x, 2.35, 0.374, 2.23, 0.167, brown);
}

function consoles(f, p, x, y) {
  if (f.dist > 348) return;
  for (const a of centres(2, x, 0.78)) {
    p.box(a, y - 1.43, 0.275, 0.334, 1.223, 0.61, oxblood);
    p.box(a, y - 0.955, 0.651, 0.381, 0.454, 1.118, brown);
    if (!f.fine) continue;
    p.box(a, y - 1.27, 0.734, 0.245, 0.481, 0.336, clay);
    p.box(a, y - 0.796, 1.096, 0.483, 0.28, 0.426, clay);
  }
}

function cornice(f, p, w, groups) {
  p.box(w / 2, 23.61, 0.075, w + 0.21, 1.17, 0.412, oxblood);
  p.box(w / 2, 24.26, 0.421, w + 1.91, 0.416, 1.42, brown);
  p.box(w / 2, 24.64, 0.624, w + 2.72, 0.374, 1.62, clay);
  p.box(w / 2, 25.01, 0.593, w + 3, 0.193, 1.89, dark);
  for (const x of groups) consoles(f, p, x, 25.18);
}

function dormer(f, p, x, twin = false) {
  const extra = twin ? 2.71 : 0;
  p.box(x, 25.19, -1.203, 4.07 + extra, 6.873, 3.16, oxblood);
  p.box(x, 31.84, -0.972, 4.74 + extra, 0.555, 3.47, clay);
  p.box(x, 32.39, -0.892, 5.05 + extra, 0.185, 3.943, edge);
  for (const a of twin ? centres(2, x, 3.094) : [x])
    light(f, offset(p, 0, 0, 0.373), a, 25.87, twin ? 2.147 : 2.63, 5.39);
  if (f.fine) for (const s of pair) {
    const a = x + (1.887 + extra / 2) * s;
    p.box(a, 25.33, 0.518, 0.286, 6.52, 0.41, clay);
    p.box(a, 31.35, 0.642, 0.31, 0.635, 0.605, brown);
  }
}

// Steep blue slate skirt, with alternating bands of scalloped slates
// above the bracket pairs. The shallow upper hip is the City roof.
function mansard(f, p, w, windows) {
  slateSkirt(f, p, w, 25.13, 32.94, blue, joint);
  p.box(w / 2, 32.704, -1.92, w - 1.17, 0.246, 3.06, brown);
  p.box(w / 2, 32.95, -0.501, w - 0.73, 0.177, 0.47, clay);
  p.box(w / 2, 33.053, -1.88, w - 0.66, 0.134, 3.222, slate);
  for (const x of windows) dormer(f, p, x);
}

function door(p, x, y, w) {
  p.box(x, y - 0.17, 0.144, w + 1.33, 8.21, 0.284, oxblood);
  p.box(x, y, 0.316, w, 7.63, 0.096, brown);
  p.glass(x, y + 2.4, 0.39, w - 0.64, 3.68, 1);
  panel(p, x, y + 0.44, 0.406, w - 0.706, 1.46, dark);
  p.glass(x, y + 6.66, 0.411, w - 0.21, 0.81, 1);
  p.box(x + w * 0.38, y + 2.71, 0.464, 0.108, 0.887, 0.16, brass);
}

// A plain, folded approximation of the pennant in the Concord and
// Parker Street photographs. Both triangles hang from the porch beam.
function pennant(f, p, x) {
  if (f.dist > 312) return;
  const gold = 0xbc9252, white = 0xeceadc, red = 0xbb2336;
  const pole = corner(p, x, 1.217, -1);
  rail(pole, 0, 14.208, 7.43, 18.534, 0, 0.121, 0.136, white);
  p.column(x, 18.42, 8.66, 0.226, 0.263, gold);
  pole.form([[2.104, 15.397], [7.099, 18.339], [6.574, 11.139, -0.379]], 0, red);
  for (const s of pair)
    pole.form([[2.952, 15.309], [7.066, 17.816], [6.606, 12.02, -0.337]], s * 0.053, white);
}

function entrance(f, p) {
  const x = f.w / 2;
  // The porch is open up to the beam. The flight starts at the lawn
  // level sampled at the last tread, on the existing sidewalk axis.
  f.recess = arcade(f, 14.11, [[-Infinity, Infinity, 4.99]]);
  const foot = Math.min(3.1, (f.rise?.(x, 5.84) ?? 2.2) + 0.24);
  const rise = (4.94 - foot) / 6;
  p.box(x, 0.03, -2.11, 12.83, 4.91, 6.05, stone);
  for (let i = 1; i <= 5; i++)
    p.box(x, foot - 0.56, 6.38 - i, 8.44, 0.56 + i * rise, 1.04, stone);
  door(offset(p, 0, 0, -4.99), x, 4.94, 4.07);
  p.box(x, 13.19, -2.087, 13.34, 0.942, 6.05, brown);
  p.box(x, 13.89, -2.043, 13.91, 0.349, 6.59, clay);
  p.box(x, 14.19, -1.975, 14.14, 0.169, 6.945, lead);
  for (const s of pair) {
    const a = x + s * 5.55, b = x + s * 4.02;
    for (const z of [-0.242, -4.411]) {
      p.box(a, 4.94, z, 0.621, 8.37, 0.637, clay);
      p.box(a, 4.94, z, 0.825, 0.71, 0.824, oxblood);
      p.box(a, 12.51, z, 0.921, 0.789, 0.988, oxblood);
      rail(p, a, 12.19, a - s * 1.93, 13.258, z, 0.338, 0.47, brown);
    }
    const hand = corner(p, b, 0.38, -1);
    for (const z of [0.1, 5.064])
      hand.box(z, 4.94 - z * rise, 0, 0.134, 2.935, 0.125, iron);
    rail(hand, -0.42, 7.88, 5.66, 7.88 - rise * 6.08, 0, 0.16, 0.171, iron);
    light(f, p, x + 2.02 * s, 15.86, 2.59, 5.77);
    p.box(a + s * 0.493, 14.27, 0.076, 0.704, 9.83, 0.352, oxblood);
  }
  cornice(f, p, f.w, [1.34, 11.48]);
  mansard(f, p, f.w, []);
  dormer(f, p, x, true);
  pennant(f, p, x);
}

function wing(f, p) {
  plinth(p, f.w);
  light(f, p, f.w / 2, 6.26, 2.87, 6.26, true);
  light(f, p, f.w / 2, 16.15, 2.74, 5.53);
  for (const x of [0.28, f.w - 0.28]) p.box(x, 4.68, 0.064, 0.673, 19.13, 0.333, oxblood);
  cornice(f, p, f.w, [1.21, f.w / 2, f.w - 1.21]);
  mansard(f, p, f.w, [f.w / 2]);
}

function side(f, p) {
  plinth(p, f.w);
  for (const x of [7.21, 15.34, 23.89, 31.33]) {
    light(f, p, x, 16.01);
    light(f, p, x, 6.44, 2.84, 6.31);
    if (x < 30) cellar(p, x);
  }
  for (const x of [0.26, f.w - 0.26]) p.box(x, 4.68, 0.094, 0.699, 19.13, 0.362, clay);
  cornice(f, p, f.w, [1.21, 10.3, 21.11, 30.88, 37.93]);
  mansard(f, p, f.w, [10.07, 28.68]);
}

// The front of each oriel is wider than the pair of angled cheeks.
// Wrap the mitred jambs and carry the red belt round under the glass.
function oriel(f, p, x) {
  const path = [[x - 5.65, 0], [x - 2.23, 2.959], [x + 2.23, 2.959], [x + 5.65, 0]];
  for (let i = 1; i < path.length; i++) {
    const q = facet(p, path[i - 1], path[i]), a = q.w / 2;
    q.box(a, 0, -0.267, q.w + 0.216, 13.61, 0.545, brick);
    q.box(a, 4.17, 0.104, q.w + 0.381, 0.67, 0.462, oxblood);
    if (i === 2) cellar(q, a);
    q.box(a, 4.83, 0.106, q.w + 0.192, 8.419, 0.34, clay);
    panel(q, a, 5.05, 0.293, q.w - 1.05, 0.881, oxblood);
    light(f, offset(q, 0, 0, 0.29), a, 6.38, 2.63, 6.21);
    q.box(a, 13.02, 0.157, q.w + 0.412, 0.649, 0.857, brown);
    q.box(a, 13.62, 0.211, q.w + 0.668, 0.399, 1.228, clay);
    if (f.fine) for (const u of [0.55, q.w - 0.55]) {
      q.box(u, 12.57, 0.56, 0.301, 0.823, 0.416, oxblood);
      q.box(u, 13.05, 0.664, 0.416, 0.458, 0.599, brown);
    }
  }
  p.form([[x - 6.5, 14.05, 0], [x - 2.66, 14.05, 3.86], [x + 2.66, 14.05, 3.86],
    [x + 6.5, 14.05, 0]], 0, lead, "plan");
}

function quad(f, p) {
  const q = corner(p, f.w, 0, 1);
  // No door between the oriels on the completed elevation.
  plinth(q, 39.02);
  oriel(f, q, 12.16);
  oriel(f, q, 29.18);
  for (const x of [12.16, 20.68, 29.18]) light(f, q, x, 16.02, 2.86, 5.613);
  for (const x of [0.343, 38.71]) q.box(x, 4.68, 0.074, 0.743, 19.13, 0.317, oxblood);
  cornice(f, q, 39.02, [1.33, 7.57, 16.29, 24.89, 33.55, 37.92]);
  mansard(f, q, 39.02, [12.06, 29.21]);
}

function hip(f, p) {
  // Small hip over the rear wing. Join each plane to the shallow
  // pitch behind it. The rectangular upstand straddles the valley.
  const a = [5.73, 32.93, -8.61], b = [5.73, 32.93, 11.86];
  const c = [31.97, 32.93, 11.86], d = [31.97, 32.93, -8.61];
  const e = [18.86, 37.04, 0.62], g = [18.86, 40.27, -14.87];
  p.box(18.86, 32.61, 5.17, 28.15, 0.32, 14.97, slate);
  p.form([a, b, e, g], 0, slate, "plan");
  p.form([b, c, e], 0, slate, "plan");
  p.form([e, c, d, g], 0, slate, "plan");
  p.box(21.97, 36.25, -9.32, 5.29, 5.55, 6.03, lead);
  p.box(21.97, 41.79, -9.32, 5.64, 0.289, 6.39, edge);
  const vent = corner(p, 24.637, -6.32, 1);
  panel(vent, 3.02, 39.562, 0.053, 5.18, 1.925, iron);
  if (f.fine) for (let i = 0; i < 6; i++)
    vent.box(3.02, 39.614 + 0.318 * i, 0.16, 5.23, 0.107, 0.274, lead);
  for (const [x, z, w, d] of [[27.74, -27, 2.29, 3.31], [28.19, -11.34, 1.63, 3.76]]) {
    p.box(x, 43.04, z, w + 0.391, 1.55, d + 0.413, brick);
    p.box(x, 44.36, z, w + 0.69, 0.344, d + 0.75, clay);
    p.box(x, 44.68, z, w + 0.76, 0.133, d + 0.826, brown);
  }
}

function extension(f, p) {
  const depth = 13.88, w = 30.38;
  f.recess = projectWall(f, [[0, 0], [3.66, 0], [3.69, depth],
    [34.07, depth], [34.1, 0], [f.w, 0]], f.h + 1);
  const rear = offset(p, 3.69, 0, depth);
  p.box(18.86, 24.961, 6.77, w, 0.184, 14.21, brown);
  // The clapboards on the 2017 wing continue below the old masonry belt.
  door(rear, 15.294, 0.519, 3.637);
  light(f, rear, 15.27, 11.06);
  rear.box(15.19, 9.02, 1.77, 9.93, 0.407, 3.614, brown);
  rear.box(15.19, 9.39, 1.83, 10.18, 0.18, 3.86, lead);
  const left = corner(p, 3.691, 0, -1), right = corner(p, 34.07, depth, 1);
  for (const [q, width] of [[left, depth], [right, depth], [rear, w]]) {
    cornice(f, q, width, centres(q === rear ? 4 : 2, width * 0.5, q === rear ? 9.31 : 11.13));
    for (const x of [0.28, width - 0.28]) q.box(x, -0.01, 0.093, 0.65, 23.93, 0.318, oxblood);
    q.box(width / 2, -0.63, 0.052, width, 1.09, 0.24, brown);
    mansard(f, q, width, q === rear ? [15.24] : (q === right ? [7.26] : []));
  }
  for (const x of [4.61, 9.53]) light(f, left, x, 6.61, 2.54, 5.91);
  light(f, left, 4.61, 16.07, 2.54, 5.91);
  for (const x of [4.73, 9.45]) light(f, right, x, 0.82, 2.45, 2.81);
  p.column(34.67, 0.13, 0.464, 0.286, 24.45, lead);
  p.column(44.674, 0.19, 0.484, 0.252, 24.41, oxblood);
  for (const x of [4.73, 9.45]) for (const y of [6.37, 16.14]) light(f, right, x, y, 2.61, 5.712);
  plinth(p, 3.69);
  plinth(p, f.w - 34.07, 34.07);
  light(f, p, 39.57, 6.41, 2.93, 6.286);
  light(f, p, 39.57, 16.12);
  cellar(p, 39.57);
  for (const x of [0.24, 3.42, 34.39, f.w - 0.271]) p.box(x, 4.67, 0.126, 0.713, 19.39, 0.38, clay);
  cornice(f, p, f.w, [1.27, 35.37, 43.677]);
  mansard(f, p, f.w, [39.33]);
  hip(f, p);
}

export function draw(f, p) {
  if (f.base) {
    f.kind = "shingle";
    f.tone = blue;
  } else if (f.h < 9) {
    // Only remove the small faces under the checked bay caps.
    f.omit = true;
  } else if (f.front) {
    extension(f, p);
    quad(f, p);
    slateRoof(f, p, 0, joint, edge, 32.81);
  } else if (portico(f)) {
    if (f.w > 10) entrance(f, p);
    else {
      f.recess = arcade(f, 14.11, [[-Infinity, Infinity, null]]);
      light(f, p, f.w / 2, 15.84, 1.94, 5.93);
      cornice(f, p, f.w, [1.13, f.w - 1.16]);
      mansard(f, p, f.w, []);
    }
  } else if (f.w > 35) side(f, p);
  else if (f.bearing < 50 && f.w > 14) wing(f, p);
  return true;
}
