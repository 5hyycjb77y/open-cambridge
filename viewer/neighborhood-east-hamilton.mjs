// Mildred Hamilton Place. The even numbers share one City shape. Work in
// feet from the short end of the utility room toward the parking court.
import { arcade } from "./shopfronts/arcade.mjs";
import { light } from "./shopfronts/joinery.mjs";
import { rail } from "./district-stonework.mjs";
import { pivot } from "./neighborhood-joinery.mjs";
import { signature } from "./homes/roof-levels.mjs";
import { site, facing, ground, ink } from "./neighborhood-east-joinery.mjs";

const linen = 0xd6cdb8, shell = 0xeae7dc, taupe = 0x999788;
const red = 0xb34d35, tile = 0xa25544, umber = 0x6d4336;
export const hamilton = {
  4579: site("630-11", "2–18 Mildred Hamilton Place", "wood", linen, 3, 245.41, "residential", {
    sourceParcels: "[[8314,100]]", sourceDate: "2010-04-14", sourcePeak: 42.07, sourceHeight: 39.3,
    requiresTerrain: true, keepAutomatic: true, frontX: 259, frontY: -5286,
    minW: 2, minH: 4.5, upper: true, section: true, groundSection: true,
    displayShape: folds, roof: tile, courtView: [231, -5295, 259, -5286],
    address: "2–18 Mildred Hamilton Place",
    exteriorSource: {
      label: "Cambridge Housing Authority · River/Howard Homes",
      url: "https://cambridge-housing.org/locations/river-howard-homes/",
    },
    exteriorNote: "Nine even-numbered addresses share the stepped building facing the parking court. City views from 2023 and 2024 guide the grouped windows and red doors. A Housing Authority photo across the court helps with shared siding and trim. The roof slopes follow the 2021 laser survey. Hidden windows, small fixtures and planting are estimates.",
  }),
};

// Vertices 77 and 79 run across the short end. The two long sides of
// each roof climb at 8 in 12. Each pair of intercepts measured at x=0
// gives a different ridge, including the two short roofs over the bays.
function folds(shape, { base }) {
  if (base !== 14.9282865524292 || signature(shape) !== 402599364) return shape;
  const vertices = Array.from(shape.vertices);
  const x = vertices[231], y = vertices[232];
  const dx = vertices[237] - x, dy = vertices[238] - y;
  const length = Math.hypot(dx, dy), u = dx / length, v = dy / length;
  const across = i => (vertices[3*i] - x)*u + (vertices[3*i+1] - y)*v;
  function slope(h, sign, ids) {
    for (const i of ids) vertices[3*i+2] = base + h + sign * across(i) * 2 / 3;
  }
  function ridge(west, east, ...ids) {
    for (const i of ids) {
      const move = (east - west) * 0.75 - across(i);
      vertices[3*i] += move * u;
      vertices[3*i+1] += move * v;
      vertices[3*i+2] = base + (east + west) / 2;
    }
  }
  // 2–6, with two low projections to the west and a lean-to facing south.
  ridge(33.93, 34.66, 4, 72);
  ridge(33.93, 43.56, 6, 10, 15, 18);
  ridge(24.97, 43.56, 14, 19);
  slope(33.93, 1, [1, 16, 21, 46, 68]);
  slope(34.66, -1, [5, 76]);
  slope(43.56, -1, [3, 7]);
  slope(24.97, 1, [17, 20, 49, 52, 54, 56, 58, 60, 62, 64]);
  slope(17.65, 1, [22, 23, 63, 65, 82]);
  slope(7.55, 0, [77, 79]);
  slope(15.39, 0, [71, 74]);

  // The taller central pair steps back over the rear service court.
  ridge(32.65, 35.97, 2, 25);
  ridge(32.65, 45.55, 24, 88);
  slope(32.65, 1, [0, 83]);
  slope(35.97, -1, [11, 26]);
  slope(45.55, -1, [27, 86]);
  // The upper and lower corners at the step need the same plan station.
  for (const [a, b] of [[12, 2], [13, 10]]) {
    vertices[3*a] = vertices[3*b];
    vertices[3*a+1] = vertices[3*b+1];
  }
  slope(33.93, 1, [12]);
  slope(35.97, -1, [13]);

  // 12–18. The small front boxes follow the main slope.
  ridge(27.7, 40.78, 37, 89);
  ridge(34.07, 43.46, 36, 44);
  vertices[3*35] = vertices[3*36];
  vertices[3*35+1] = vertices[3*36+1];
  slope(27.7, 1, [34, 35, 91, 95, 98, 100, 102, 104, 106, 108, 110, 112, 114, 116, 118]);
  slope(40.78, -1, [39, 87, 94, 119]);
  slope(34.07, 1, [30, 32]);
  slope(43.46, -1, [38, 43]);

  // Split the long edges at the existing T joints. The higher roof is
  // now on the south side of the central step. Close the exposed strip
  // with two triangles. Join the two short offsets at the far gable
  // above grade only, keeping every vertex of the original ground ring.
  const split = new Map([
    [33, [3, 5, 7, 5, 45, 7]],
    [59, [21, 22, 67, 22, 69, 67]],
    [35, [46, 1, 0, 46, 0, 47]],
    [146, [16, 12, 1, 16, 1, 46]],
    [18, [30, 31, 34, 30, 34, 32]],
    [25, [38, 37, 119, 38, 119, 39]],
  ]);
  const index = [];
  for (let i = 0; i < shape.index.length; i += 3) {
    for (const a of split.get(i / 3) ?? shape.index.subarray(i, i + 3))
      index.push(a === 98 ? 34 : a === 94 ? 39 : a);
  }
  index.push(1, 12, 2, 12, 13, 2, 34, 31, 96, 40, 39, 93);
  return { ...shape, vertices, index };
}

// One glazing rectangle behind the broad white mullions of each
// window group. The darker ventilation boxes sit just under the sill.
function windowGroup(f, p, x, y, w, h, cool = 0) {
  const cols = w > 6 ? 3 : w > 3 ? 2 : 1;
  light(f, p, x, y, w, h, { cols, rows: 2, frame: shell, bar: 0.182, kind: 0, z: 0.155 });
  if (!f.fine) return;
  p.box(x, y - 0.218, 0.122, w + 0.49, 0.16, 0.416, shell);
  p.box(x, y + h + 0.064, 0.142, w + 0.434, 0.141, 0.241, shell);
  if (!cool) return;
  const u = x + cool * (w - w / cols) / 2;
  p.box(u, y - 1.376, 0.44, 1.934, 1.098, 1.08, 0xbab9ad);
  p.box(u, y - 1.27, 0.968, 1.7, 0.858, 0.089, 0x5d6260);
  if (f.mobile || f.dist > 84) return;
  for (let i = 0; i < 6; i++) p.box(u, y - 1.233 + i * 0.139, 1.036, 1.665, 0.055, 0.061, 0x999b92);
  p.box(u, y - 1.284, 1.041, 0.086, 0.86, 0.063, 0xc6c7b9);
}

function entry(f, p, x, d = 0, w = 3.018, hand = 1) {
  const y = ground(f, x, d + 0.56) + 0.074;
  p.box(x, y - 0.527, d + 0.354, w + 0.538, 0.527, 1.051, 0xa09b92);
  p.box(x, y, d + 0.03, w + 0.389, 6.974, 0.266, shell);
  p.box(x, y + 0.021, d + 0.15, w, 6.729, 0.118, red);
  if (!f.fine) return;
  const u = x + hand * (w / 2 - 0.32);
  p.box(x, y + 6.95, d + 0.104, w + 0.558, 0.163, 0.387, shell);
  p.box(x, y + 0.03, d + 0.205, w - 0.14, 0.318, 0.052, umber);
  p.box(x, y + 4.852, d + 0.231, 0.101, 0.103, 0.067, ink);
  p.box(u, y + 2.758, d + 0.225, 0.16, 0.662, 0.051, 0x674633);
  p.box(u, y + 2.967, d + 0.32, 0.184, 0.187, 0.214, 0xbf995c);
  p.box(u - hand * 0.159, y + 2.98, d + 0.43, 0.404, 0.112, 0.126, 0xcdae76);
  const s = u + hand * 0.847;
  p.box(s, y + 5.307, d + 0.165, 0.396, 0.537, 0.34, 0xffe3ae);
  for (const v of [5.238, 5.848]) p.box(s, y + v, d + 0.178, 0.495, 0.093, 0.388, ink);
}

// A sloping roof, its fascia and the two triangular cheeks.
// Lengths are horizontal distances. A boxed closet has closed ends.
// A door hood has short braces and open air beneath.
function leanTo(f, p, x, w, h, depth, drop, closed = false) {
  const top = h + drop, left = x - w / 2, right = x + w / 2;
  const side = pivot(p, x, 0, -Math.PI / 2);
  rail(side, -0.03, top, depth + 0.07, h, 0, 0.224, w + 0.23, tile);
  p.box(x, h - 0.38, depth, w + 0.23, 0.334, 0.215, shell);
  if (closed) {
    const y = ground(f, x, depth) - 0.71;
    p.box(x, y, depth * 0.493, w, h - y - 0.198, depth, linen);
    if (f.fine) {
      p.box(x, h - 2.593, depth, 1.715, 1.061, 0.126, taupe);
      for (let i = 0; i < 4; i++) p.box(x, h - 2.493 + i * 0.231, depth + 0.062, 1.578, 0.109, 0.109, shell);
    }
  }
  for (const u of [left, right]) {
    if (closed) p.form([[u, h - 0.26, 0], [u, top, 0], [u, h - 0.052, depth], [u, h - 0.26, depth]], 0, linen, "side");
    if (!f.fine) continue;
    const q = pivot(p, u, 0, -Math.PI / 2);
    rail(q, 0, top - 0.155, depth, h - 0.14, 0, 0.251, 0.201, shell);
    if (closed) p.box(u, ground(f, u, depth) - 0.62, depth - 0.114, 0.191, h - ground(f, u, depth) + 0.32, 0.25, shell);
    else {
      q.box(depth / 2, h - 0.354, 0, depth, 0.203, 0.216, shell);
      rail(q, 0, h - 1.953, Math.min(2.45, depth - 0.21), h - 0.353, 0, 0.174, 0.211, shell);
    }
  }
}

// Four small second-storey boxes flank two planting bays.
// Keep their heads in place and return the cladding around each walk-in.
function inset(f, p, x, w, d, hand) {
  const head = ground(f, x) + 7.763;
  const l = x - w / 2, r = x + w / 2;
  f.recess = arcade(f, head, [[-Infinity, l, 0], [l, r, d], [r, Infinity, 0]]);
  for (const u of [l, r]) {
    const low = ground(f, u) - 0.74;
    p.box(u, low, -d / 2, 0.152, head - low, d + 0.107, linen);
    p.box(u, low, 0.059, 0.251, head - low + 0.071, 0.169, shell);
  }
  p.box(x, head - 0.126, -d / 2, w + 0.24, 0.159, d + 0.25, shell);
  entry(f, p, x + hand * 0.225, -d, 2.967, -hand);
  // One continuous slab past the jambs to the edge of the long walk.
  const start = (f.X - 306.93958) * 0.90931 + (f.Y + 5362.72168) * 0.41613;
  const lip = start + 21.96;
  p.apron([[l, -d], [r, -d], [r, 0], [r + 0.52, 0], [r + 0.52, lip],
    [l - 0.52, lip], [l - 0.52, 0], [l, 0]], 0xd1c8b8);
}

function gutter(f, p, x, top = f.h) {
  if (!f.fine) return;
  const y = ground(f, x) + 0.172;
  p.box(x, y, 0.229, 0.254, top - y - 0.184, 0.27, shell);
  for (let h = y + 2; h < top - 1; h += 8.4) p.box(x, h, 0.226, 0.299, 0.14, 0.315, 0xb3afa2);
}

// West elevation, read from the parking lot. Station is the distance
// north along the row from the low utility wing, not an apartment ID.
// The two addresses in the centre share one visible entrance in the views.
function court(f, p, station) {
  const group = (...args) => windowGroup(f, p, ...args);
  const centre = f.w / 2;
  if (f.base > 0) {
    if (station === 44) group(4.04, 1.86, 4.82, 3.55);
    if (station === 66) group(2.595, 3.92, 2.076, 3.48, 1);
    return;
  }
  if (station === 36) {
    group(6.678, 19.81, 7.42, 3.75, 1);
    group(19.87, 19.88, 1.81, 3.59);
    group(6.686, 11.1, 7.39, 3.59, 1);
    group(18.36, 11.25, 5.01, 3.37);
    group(6.61, 2.69, 7.28, 3.61);
    group(18.295, 2.76, 4.812, 3.4);
    gutter(f, p, f.w - 0.259);
  } else if (station === 44) {
    entry(f, p, 5.657, 0, 2.976, -1);
    group(1.7, 3.129, 1.72, 2.84);
    gutter(f, p, 7.742);
  } else if ([51, 66, 131, 147].includes(station)) {
    const hand = station === 51 || station === 131 ? 1 : -1;
    inset(f, p, centre, f.w - 1.29, station < 100 ? 2.183 : 2.337, hand);
    group(centre, station < 100 ? 10.148 : 10.082, 4.481, 3.314);
    if (hand < 0) f.tone = taupe;
  } else if ([60, 141, 157].includes(station)) {
    group(station === 157 ? 3.05 : 2.497, 10.665, 1.846, 3.321, station === 141 ? -1 : 0);
    if (station === 157) group(3.16, 1.156, 4.436, 3.263);
  } else if (station === 77) {
    f.tone = taupe;
    group(5.532, 19.924, 4.853, 3.607, 1);
    group(4.308, 11.028, 2.076, 3.515);
    group(5.532, 2.618, 4.853, 3.505);
    gutter(f, p, 0.246);
  } else if (station === 101) {
    group(6.8, 11.83, 7.39, 3.53, 1);
    group(18.77, 11.71, 4.72, 3.59, 1);
    group(5.515, 3.105, 4.78, 3.67);
    group(18.81, 3.19, 4.6, 3.54);
    group(6.884, 20.253, 7.213, 3.592, 1);
    group(18.802, 20.265, 4.695, 3.573, 1);
    entry(f, p, 11.119, 0, 3.373);
    leanTo(f, p, 11.05, 5.961, 7.851, 3.327, 1.84);
    gutter(f, p, f.w - 0.295);
  } else if (station === 109) {
    // The scan puts the projecting entrance six feet beyond this
    // survey wall. Return the sides below its little sloping roof.
    const depth = 6.216;
    f.recess = arcade(f, 8.07, [[-Infinity, Infinity, -depth]]);
    for (const x of [0, f.w]) {
      const low = ground(f, x, depth) - 0.67;
      p.box(x, low, depth / 2, 0.146, 8.07 - low, depth, linen);
      p.form([[x, 8.068, 0], [x, 12.631, 0], [x, 8.53, depth], [x, 8.068, depth]], 0, linen, "side");
    }
    p.box(centre, 8.03, depth - 0.088, f.w, 0.537, 0.257, shell);
    leanTo(f, p, centre, f.w, 8.568, depth + 0.237, 4.112);
    entry(f, p, 5.435, depth, 2.949, -1);
    const face = pivot(p, 0, depth, 0);
    windowGroup(f, face, 1.686, 2.945, 1.753, 2.949);
    group(3.827, 14.806, 4.556, 3.529);
  } else if (station === 125) {
    group(3.928, 10.764, 2.188, 3.359, 1);
    group(11.593, 10.218, 4.774, 3.345);
  } else if (station === 174) {
    f.tone = taupe;
    group(5.25, 19.674, 4.716, 3.606);
    group(12.984, 10.253, 1.873, 3.544);
    group(5.16, 10.27, 4.784, 3.552, 1);
    group(5.25, 1.65, 4.728, 3.565);
    inset(f, p, 12.35, 5.424, 1.696, -1);
    gutter(f, p, 0.346);
  }
}

// These are the four partitions that meet the low garden additions.
// Follow the surveyed lines from the outside of each closet to the
// far post, stepping the tops at the posts as the ground falls away.
function partition(f, p, x, end, depth) {
  const start = 5.615, length = Math.hypot(end - x, depth - start);
  const turn = -Math.atan2(depth - start, end - x);
  const q = pivot(p, x, start, turn), n = Math.ceil(length / 6.8);
  let last;
  for (let j = 0; j <= n; j++) {
    const a = j / n;
    const y = ground(f, x + a * (end - x), start + a * (depth - start));
    q.box(a * length, y - 0.364, 0, 0.309, 6.504, 0.309, shell);
    if (j) {
      const low = Math.min(y, last), high = Math.max(y, last);
      const u = (j - 0.5) * length / n;
      q.box(u, low - 0.268, 0, length / n, high - low + 6.076, 0.141, 0xc5beaf);
      q.box(u, high + 5.783, 0, length / n, 0.179, 0.232, shell);
      if (f.fine) q.box(u, high + 0.394, 0, length / n, 0.158, 0.206, shell);
    }
    last = y;
  }
}

function patio(p, l, r, edge, length) {
  p.apron([[l, 0], [r, 0], [r, 5.695], [edge, 5.695], [edge, length], [l, length]], 0xc9beae);
}

// The garden elevation has short red shed roofs at the party lines.
// These runs are separate from the long high eaves and the deep
// covered passage beside the projecting central stair.
function gardens(f, p, station) {
  const group = (...args) => windowGroup(f, p, ...args);
  if (station === 23 || station === 101) {
    const south = station === 23;
    const starts = south ? [23.001, 39.119] : [9.618, 25.826, 41.75];
    for (const x of starts) {
      group(x + 1.774, 11.811, 2.144, 3.574);
      group(x + 10.632, 12.134, 4.762, 3.572, 1);
      entry(f, p, x + 3.041, 0, 2.889, -1);
      group(x + 5.946, 2.377, 1.662, 3.724);
      leanTo(f, p, x + 11.087, 7.658, 7.547, 5.708, 2.981, true);
    }
    if (south) {
      group(6.254, 2.713, 4.71, 3.731);
      group(15.27, 2.713, 1.974, 3.516);
      group(6.174, 11.748, 7.274, 3.556);
      group(18.488, 11.748, 2.035, 3.556, 1);
      group(6.174, 20.74, 7.274, 3.556);
      group(18.488, 20.74, 2.035, 3.556);
      gutter(f, p, 0.324);
    } else {
      group(4.981, 11.81, 4.493, 3.484, 1);
      group(4.42, 2.483, 1.873, 3.689);
    }
    for (const x of starts) group(x + 6.412, 21.031, 7.319, 3.524);
    if (south) {
      partition(f, p, 36.851, 37.116, 28.374);
      patio(p, 22.373, 30.23, 35.99, 12.397);
      patio(p, 38.478, 46.327, 50.867, 10.438);
    } else {
      partition(f, p, 23.353, 23.568, 20.55);
      partition(f, p, 38.615, 38.591, 20.166);
      partition(f, p, 53.395, 52.313, 19.737);
      patio(p, 8.117, 16.845, 22.642, 19.058);
      patio(p, 24.072, 33.053, 37.796, 16.955);
      patio(p, 39.638, 48.977, 51.481, 10.814);
    }
    gutter(f, p, starts[1] - 0.43);
  } else if (station === 77) {
    leanTo(f, p, f.w / 2, f.w - 0.41, 9.046, 11.524, 7.104, true);
    p.apron([[0.342, 11.474], [9.578, 11.474], [9.578, 20.744], [0.342, 20.744]], 0xd3cbbd);
    p.box(4.94, 0, 11.561, 6.635, 7.195, 0.272, umber);
    for (const x of [3.354, 6.526]) entry(f, p, x, 11.635, 2.961, x > 5 ? 1 : -1);
    group(f.w / 2, 20.359, 4.827, 3.483);
  } else if (station === 87) {
    entry(f, p, 3.041);
    p.apron([[0, 0], [5.03, 0], [5.03, 2.03], [2.56, 8.444], [0, 8.444]], 0xc9beae);
    group(8.902, 2.627, 1.979, 3.632);
    group(6.851, 11.866, 7.421, 3.544, -1);
    group(6.851, 20.625, 7.421, 3.544);
    gutter(f, p, f.w - 0.316);
  } else if (station === 157) {
    f.tone = taupe;
    group(5.568, 1.856, 4.775, 3.6);
    group(5.583, 10.752, 4.724, 3.525);
    group(12.612, 10.752, 2.146, 3.533);
    group(5.568, 20.354, 4.733, 3.561);
    leanTo(f, p, 13.062, 7.729, 7.484, 5.539, 2.905, true);
  }
}

// Keep the pedestrian strip continuous alongside the two mapped parking
// areas. The narrow links stop at individual door sills and planting beds.
function walk(f, p) {
  function patch(path) {
    p.apron(path.map(([x, y]) => [101.35627 - y, -11.39691 - x]), 0xd1c8b8);
  }
  patch([[-29.114, 32.594], [-29.134, 79.892], [-28.849, 104.066], [-29.38, 138.951],
    [-29.4, 160.42], [-25.53, 165.842], [-21.96, 165.842], [-21.96, 34.492], [-25.85, 32.594]]);
  for (const [y, end, x] of [
    [36.46, 44.417, -14.44], [86.748, 93.619, -11.38], [101.36, 109.04, -17.421],
  ]) patch([[-21.96, y], [-21.96, end], [x, end], [x, y]]);
}

// Recurring bright caps in the 2023 and 2026 flights on the east
// pitches. Diameters and rise above the shingles are illustrative.
// Keep the low service stack separate from the wall behind it.
function caps(f, p, station) {
  if (!f.fine) return;
  if (station === 0) {
    p.column(11.689, 13.402, -10.368, 1.183, 5.827, 0x80786d);
    p.column(11.689, 19.198, -10.368, 1.426, 0.244, shell);
    return;
  }
  const fixtures = station === 23 ? [[3.657, 9.468], [25.649, 9.513], [51.647, 9.598]]
    : station === 101 ? [[21.013, 9.396], [37.252, 9.457], [53.018, 9.601]]
    : station === 87 ? [[9.81, 13.612]]
    : station === 157 ? [[14.108, 9.878]] : [];
  for (const [u, d] of fixtures) {
    const z = f.h + d * 2 / 3;
    p.column(u, z - 0.499, -d, 0.732, 1.312, 0x877267);
    p.column(u, z + 0.783, -d, 1.048, 0.219, 0xe4ddd1);
  }
}

export function drawHamilton(f, p) {
  const station = Math.round((f.Y + 5362.72168) * 0.90931 - (f.X - 306.93958) * 0.41613);
  const west = facing(f, 245.41), east = facing(f, 65.41);
  if (!f.base && (station === 0 ? facing(f, 155.41) : east)) caps(f, p, station);
  if (west) {
    court(f, p, station);
    if (f.front) walk(f, p);
  } else if (east) gardens(f, p, station);
  else if (facing(f, 155.41)) {
    if (station === 12 && f.w > 12 && !f.base) {
      windowGroup(f, p, 11.598, 19.968, 1.946, 3.564, 1);
      if (f.fine) {
        rail(p, -0.16, 24.784, 14.036, 34.202, 0.142, 0.341, 0.309, shell);
        rail(p, 14.036, 34.202, 38.605, 17.773, 0.142, 0.341, 0.309, shell);
      }
    } else if (station === 0) {
      entry(f, p, 2.561);
      p.apron([[0.368, 0], [4.737, 0], [4.737, 3.696], [0.368, 3.696]], 0xafa89d);
      gutter(f, p, 19.214);
    }
  } else if (facing(f, 335.41) && station === 174 && f.fine) {
    rail(p, -0.153, 26.606, 17.932, 38.642, 0.135, 0.344, 0.304, shell);
    rail(p, 17.932, 38.642, f.w + 0.163, 25.066, 0.135, 0.344, 0.304, shell);
  }
  if (f.fine && ((west && station === 12) || (east && station === 0))) {
    const start = west ? 15.211 : 7.349;
    rail(p, 0, start, f.w, west ? 7.349 : 15.211, 0.135, 0.315, 0.318, shell);
  } else if (f.fine && (west || east || station === 0)) {
    p.box(f.w / 2, f.h - 0.337, 0.211, f.w + 0.073, 0.326, 0.586, shell);
    p.box(f.w / 2, f.h - 0.065, 0.266, f.w + 0.089, 0.129, 0.646, tile);
  }
  return true;
}
