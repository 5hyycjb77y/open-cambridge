// City building 542-4 is filed at 254 Harvard Street. The recessed
// door and the checkerwork face Prospect, at the 126 address point.
import { signature } from "../homes/roof-levels.mjs";
import { ground } from "../neighborhood-east-joinery.mjs";
import { pivot } from "../neighborhood-joinery.mjs";
import { wallSections } from "./arcade.mjs";
import { facing, letters } from "./joinery.mjs";
import { lamp, roofAt, shrub, surface } from "./shed-parts.mjs";
import { rail } from "../district-stonework.mjs";

const wheat = 0xd2b897,
  clay = 0xa6533a,
  oxblood = 0x874435,
  sandstone = 0xd6c5a7,
  bronze = 0x463a35,
  flint = 0x494440,
  iron = 0x323535,
  limestone = 0xbdb7ac,
  cement = 0x99948b,
  pewter = 0x777e7e,
  frost = 0xc1c6c1;
const roofLevel = 27.04,
  landing = 4.68,
  portal = 36.83;

export const prospectOffice = {
  14799: {
    address: "126 Prospect St",
    bearing: 297.79,
    frontWidth: 74.04,
    upper: false,
    floors: 2,
    kind: "brick",
    tone: wheat,
    roof: 0x757577,
    seams: true,
    requiresTerrain: true,
    surveyBase: 13.61,
    displayShape: lowerDeck,
    paint: exterior,
    exteriorNote:
      "The Historical Commission records a brick office here. Its 2019 views guide the patterned brickwork, window groups and entry at 126 Prospect. The laser scan locates the roof inside the parapet and the rear landing. The hidden end, fittings and planting are estimates. Only the top of the garage ramp is shown.",
  },
};

// The 2010 top triangles join the coping, about 2.4 feet above the
// membrane. Keep every external corner and all eight outside triangles.
// A shallow bevel returns the rim to the lower surface inside the wall.
function lowerDeck(shape, size) {
  if (signature(shape) !== 339261891) return shape;
  const v = Array.from(shape.vertices),
    index = [];
  for (let i = 0; i < shape.index.length; i += 3) {
    const tri = shape.index.slice(i, i + 3);
    if (tri.some((j) => v[3 * j + 2] < size.base + 20)) index.push(...tri);
  }
  const rim = [2, 5, 7, 0];
  function inset(distance, height) {
    return rim.map((j, i) => {
      const point = v.slice(j * 3, j * 3 + 2);
      for (const k of [rim[(i + 1) % 4], rim[(i + 3) % 4]]) {
        const x = v[3 * k] - v[3 * j],
          y = v[3 * k + 1] - v[3 * j + 1];
        const ratio = distance / Math.hypot(x, y);
        point[0] += ratio * x;
        point[1] += ratio * y;
      }
      v.push(...point, size.base + height);
      return v.length / 3 - 1;
    });
  }
  function join(outer, inner) {
    for (let i = 0; i < 4; i++) {
      const j = (i + 1) % 4;
      index.push(outer[i], outer[j], inner[j], outer[i], inner[j], inner[i]);
    }
  }
  const border = inset(0.91, 29.44),
    flat = inset(1.62, roofLevel);
  join(rim, border);
  join(border, flat);
  const [a, b, c, d] = flat;
  index.push(a, b, c, c, d, a);
  return { ...shape, vertices: new Float32Array(v), index: new Uint32Array(index), replacementRoof: true };
}

// Projected stations on the three visible walls, measured left to right
// while facing each wall. Keep the close pairs around the wider piers.
// Each group shares a projecting head, but the individual lights have
// separate reveals. The short south end is inferred from the opposite end.
const frontPairs = [[3.66, 7.98], [13.78, 18.04], [23.89], [49.91], [55.98, 60.34], [65.94, 70.26]];
const frontHigh = [
  [3.41, 6.19],
  [13.26, 15.91, 18.56],
  [23.28, 25.99, 28.7],
  [34.17, portal, 39.49],
  [44.92, 47.61, 50.3],
  [55.05, 57.76, 60.47],
  [67.91, 70.6],
];
const side = [[8.87], [13.84], [18.86]];
const rearPairs = [
  [4.69, 10.82],
  [16.67, 22.39, 28.18],
  [52.11, 56.92, 61.67],
  [66.87, 70.84],
];
const rearHigh = [
  [4.76, 10.49],
  [16.6, 21.36, 26.15],
  [49.11, 51.85],
  [56.13, 58.97, 61.81],
  [65.67, 68.38, 71.1],
];

// Zone the brick on the triangles themselves. One set of edges serves
// both the cut-outs in the masonry and the four reveals around a light.
function brickwork(f, holes, ribbons) {
  const zones = [];
  for (const [bottom, top, start, end] of ribbons) zones.push([start, end, bottom, top, 0, true]);
  const levels = [
    ...new Set([
      -Infinity,
      Infinity,
      ...holes.flatMap((h) => h.slice(2, 4)),
      ...ribbons.flatMap((r) => r.slice(0, 2)),
    ]),
  ].sort((a, b) => a - b);
  const sections = [];
  for (let i = 1; i < levels.length; i++) {
    const low = levels[i - 1],
      high = levels[i];
    const cuts = holes.filter((h) => h[2] <= low && h[3] >= high).sort((a, b) => a[0] - b[0]);
    const ribbon = zones.find((q) => q[2] <= low && q[3] >= high);
    function solid(l, r) {
      if (r <= l) return;
      if (!ribbon || l >= ribbon[1] || r <= ribbon[0]) {
        sections.push([l, r, low, high, 0]);
        return;
      }
      const [L, R] = ribbon;
      if (l < L) sections.push([l, L, low, high, 0]);
      sections.push([Math.max(L, l), Math.min(R, r), low, high, 0, true]);
      if (r > R) sections.push([R, r, low, high, 0]);
    }
    let x = -Infinity;
    for (const [a, b, , , depth] of cuts) {
      solid(x, a);
      sections.push([a, b, low, high, depth]);
      x = b;
    }
    solid(x, Infinity);
  }
  f.recess = (face) => {
    const surface = face[2].district;
    const brick = surface && { ...surface, color: surface.color.clone().setHex(clay) };
    return wallSections(
      f,
      sections.map((q) => (q[5] ? [...q.slice(0, 5), brick] : q)),
    )(face);
  };
}

function openings(f, p, harvard, rear) {
  const holes = [];
  function group(xs, y, w, h, head) {
    const W = xs.at(-1) - xs[0] + w + 0.78;
    const middle = (xs[0] + xs.at(-1)) / 2;
    if (head) {
      p.box(middle, y + h + 0.084, 0.032, W, 0.557, 0.294, head);
      if (f.fine)
        p.box(middle, y + h + 0.6, 0.043, W + 0.04, 0.069, 0.401, head === clay ? oxblood : limestone);
    }
    for (const x of xs) {
      const half = w / 2 + 0.093;
      holes.push([x - half, x + half, y - 0.096, y + h + 0.095, 0.48]);
      p.glass(x, y, -0.305, w, h, 1, (x * 0.361 + y * 0.42) % 1);
      // Thin dark metal against the deep brick return.
      for (const s of [-1, 1]) {
        p.box(x + s * (half - 0.054), y - 0.09, -0.225, 0.128, h + 0.184, 0.489, bronze);
        p.box(x, y + (s === -1 ? -0.095 : h - 0.012), -0.227, w + 0.031, 0.11, 0.495, iron);
      }
      p.box(x, y - 0.236, 0.014, w + 0.35, 0.173, 0.651, head === sandstone ? sandstone : 0x9f876c);
      if (f.fine) {
        for (const s of [-1, 1]) p.box(x + s * (half - 0.115), y, -0.279, 0.049, h, 0.121, flint);
        p.box(x, y - 0.103, 0.216, w + 0.272, 0.056, 0.304, 0xd9c2a2);
      }
    }
  }
  if (f.front) {
    for (const a of frontPairs) group(a, 8.28, 3.01, 3.71, sandstone);
    for (const a of frontHigh) group(a, 20.93, 1.736, 3.27, clay);
    group(frontHigh[3], 18.081, 1.75, 1.88);
    holes.push([portal - 3.266, portal + 3.266, landing, 12.108, 3.43]);
  } else if (rear) {
    for (const a of rearPairs) group(a, 8.24, 2.489, 3.649);
    for (const a of rearHigh) group(a, 20.58, 1.64, 3.594);
    holes.push([34.12, 37.92, 4.59, 12.107, 0.48]);
  } else {
    for (const a of side) {
      const xs = harvard ? a : [f.w - a[0]];
      group(xs, 8.297, 2.43, 3.604, clay);
      group(xs, 20.88, 2.35, 3.171, clay);
    }
  }
  const ribbons = [
    [3.935, 4.514, -Infinity, Infinity],
    [15.274, 15.605, -Infinity, Infinity],
    [27.231, 28.316, -Infinity, Infinity],
    [28.938, Infinity, -Infinity, Infinity],
  ];
  if (f.front) ribbons.push([8.044, 13.355, 1.034, f.w - 1.137], [20.782, 24.026, -Infinity, Infinity]);
  else if (rear) ribbons.push([20.392, 24.019, 47.125, Infinity]);
  else ribbons.push([20.719, 24.058, harvard ? -Infinity : f.w - 20.416, harvard ? 20.416 : Infinity]);
  brickwork(f, holes, ribbons);
}

// The central chequer course runs across the Prospect elevation only.
// Five red headers in each nine-brick panel repeat beneath the upper
// groups. A different alternating soldier course turns both corners.
function masonry(f, p) {
  const w = f.w,
    m = w / 2;
  p.box(m, 14.543, 0.061, w + 0.13, 0.277, 0.257, oxblood);
  p.box(m, 14.821, 0.032, w + 0.094, 0.386, 0.217, sandstone);
  p.box(m, 15.181, 0.119, w + 0.218, 0.172, 0.379, clay);
  p.box(m, 28.919, 0.046, w + 0.167, 0.227, 0.28, oxblood);
  p.box(m, 29.297, -0.41, w + 0.278, 0.191, 1.176, bronze);
  if (f.front) {
    const count = 103,
      cell = w / count;
    for (let i = 0; i < count; i += 2) {
      const x = (i + 0.5) * cell;
      p.box(x, 12.687, 0.031, cell - 0.029, 0.657, 0.138, wheat);
      p.box(x, 13.372, 0.031, cell - 0.029, 0.672, 0.138, clay);
    }
    for (const [i, a] of frontHigh.entries()) {
      if (i === 3) continue;
      const x = (a[0] + a.at(-1)) * 0.5;
      for (let j = -1; j <= 1; j++)
        for (let k = -1; k <= 1; k++) {
          if ((j + k) % 2 === 0) p.box(x + j * 0.72, 17.646 + k * 0.737, 0.021, 0.678, 0.704, 0.15, clay);
        }
    }
  }
  if (!f.fine) return;
  const count = Math.round(w / 1.038);
  for (let i = 0; i < count; i++) {
    const x = (w * (i + 0.5)) / count;
    p.box(x, 27.377, 0.03, 0.596, 0.786, 0.175, wheat);
    p.box(x, 27.393, 0.128, 0.042, 0.764, 0.046, 0x9c7255);
  }
  p.box(m, 27.102, 0.064, w + 0.154, 0.141, 0.241, oxblood);
  p.box(m, 28.291, 0.072, w + 0.157, 0.117, 0.271, clay);
}

function enter(f, p) {
  const depth = 3.43,
    x = portal;
  const door = pivot(p, x, -depth, 0);
  // The glass sits in the deep entry. The low wall band wraps back
  // along both reveals below the bronze number panel.
  for (const side of [-1, 1]) {
    const u = x + side * 3.249;
    p.box(u, landing - 0.19, -1.701, 0.131, 3.621, 3.452, wheat);
    p.box(u, 8.071, -1.699, 0.134, 4.081, 3.464, clay);
    p.box(u, landing - 0.09, -1.701, 0.153, 0.144, 3.46, cement);
    // Wall brackets and sloping rails to either side of the stair.
    const rise = side > 0 ? -1.51 : 1.51;
    p.box(u + side * 1.471, 6.448, 0.443, 3.41, 0.111, 0.111, bronze, -side * 0.461);
    for (const s of [-1, 1])
      p.box(u + side * 1.471 + s * 1.268, 6.412 + s * rise * 0.42, 0.221, 0.128, 0.125, 0.451, iron);
  }
  p.box(x, 11.991, -1.696, 6.541, 0.149, 3.497, 0x8a745d);
  p.box(x, 12.101, 0.068, 7.208, 0.59, 0.462, sandstone);
  door.box(0, landing - 0.177, 0.146, 6.481, 7.561, 0.378, bronze);
  door.glass(0, landing + 0.627, 0.372, 3.09, 5.675, 3, 0.68);
  for (const s of [-1, 1]) door.glass(s * 2.425, landing + 0.212, 0.362, 1.198, 6.099, 2, 0.77);
  door.box(0, landing - 0.032, 0.379, 3.426, 0.379, 0.183, flint);
  door.box(0.053, landing + 6.32, 0.378, 6.388, 1.01, 0.158, iron);
  door.box(1.292, landing + 2.352, 0.512, 0.082, 1.483, 0.17, 0xb39665);
  letters(f, p, x, landing + 6.71, -depth + 0.472, 1.74, 0.691, "126", sandstone);
  // The top step projects about a foot. The stair widens on each
  // descent. At the sidewalk the paving turns into the mapped gate.
  const foot = ground(f, x, 5.16) - 0.019;
  const rise = (landing - foot) / 5;
  p.box(x, foot - 0.21, -1.197, 6.723, landing - foot + 0.21, 4.521, limestone);
  for (let i = 1; i <= 4; i++) {
    const top = landing - i * rise,
      width = 6.86 + 1.955 * i;
    const y0 = foot - 0.291;
    p.box(x, y0, 0.507 + i * 1.02, width, top - y0 - 0.084, 1.026, cement);
    p.box(x, top - 0.124, 0.542 + i * 1.02, width + 0.038, 0.124, 1.089, i % 2 ? 0xc1bcb1 : 0xb5afa3);
  }
  p.apron(
    [
      [29.25, 4.92],
      [44.418, 4.92],
      [44.418, 7.103],
      [38.87, 7.103],
      [38.87, 10.05],
      [29.574, 10.05],
      [29.574, 7.27],
      [29.25, 7.27],
    ],
    0xb9afa2,
  );
}

// The transformer sits within the small mapped rectangle along
// Harvard. Keep the approach to the gate and the drive clear.
function cabinet(f, p) {
  const x = 4.085,
    d = 3.38,
    y = ground(f, x, d);
  p.box(x, y - 0.218, d, 5.498, 0.36, 6.09, cement);
  p.box(x, y + 0.108, d, 4.26, 3.749, 4.522, 0x394644);
  p.box(x, y + 3.781, d, 4.434, 0.157, 4.64, 0x65706b);
  if (!f.fine) return;
  p.box(x + 0.216, y + 0.17, d + 2.279, 0.071, 3.597, 0.097, iron);
  p.box(x + 1.334, y + 1.76, d + 2.281, 0.39, 0.51, 0.051, limestone);
  for (const z of [1.21, 1.49, 1.77, 2.04, 2.31, 2.58]) {
    p.box(x - 2.14, y + z, d, 0.104, 0.111, 2.032, iron);
  }
}

function barrier(f, p, x, d, w, y) {
  const n = Math.ceil(w / 4.431);
  for (let i = 0; i <= n; i++) p.box(x + (w * i) / n, y - 0.061, d, 0.136, 3.177, 0.134, iron);
  for (const h of [0.364, 3.022]) p.box(x + w / 2, y + h, d, w + 0.16, 0.113, 0.183, bronze);
  if (!f.fine) return;
  const bars = Math.ceil(w / n / 0.537);
  for (let i = 0; i < n; i++)
    for (let j = 1; j < bars; j++) p.box(x + (w * (i + j / bars)) / n, y + 0.392, d, 0.062, 2.676, 0.061, iron);
}

// The rear walk is the garage roof. The mapped stair goes down
// parallel to the building. The drive from Harvard drops below the
// terrain and is represented by its mouth and guards only.
function deck(f, p) {
  driveRail(f, p);
  const top = 4.59;
  p.box(36.02, 4.38, -0.239, 3.79, 7.717, 0.502, bronze);
  p.glass(36.02, 5.209, 0.029, 3.021, 6.454, 3, 0.725);
  p.box(34.645, 7.221, 0.143, 0.143, 0.773, 0.19, pewter);
  p.box(36.02, 11.975, 0.212, 4.446, 0.393, 0.974, cement);
  p.box(36.26, 13.03, 0.27, 1.206, 0.284, 0.674, iron);
  p.box(36.26, 12.897, 0.331, 0.994, 0.138, 0.434, sandstone);
  // Two banks of windows flank the drive and the raised approach.
  for (const x of [13.461, 63.706]) lamp(f, p, x, 16.768);
  const end = 42.323;
  function landingBlock(x, d, w, b) {
    p.box(x, 0.491, d, w, top - 0.793, b, cement);
    p.box(x, top - 0.327, d, w + 0.04, 0.327, b + 0.095, limestone);
  }
  landingBlock(end / 2, 5.499, end, 11.133);
  landingBlock(30.296, 13.023, 24.051, 3.968);
  barrier(f, p, 0.138, 10.918, 18.021, top);
  barrier(f, p, 18.207, 14.864, 23.917, top);
  barrier(f, pivot(p, 0.141, 0, -Math.PI / 2), 0.124, 0, 10.726, top);
  barrier(f, pivot(p, 42.135, 0, -Math.PI / 2), 0.122, 0, 14.681, top);
  const bottom = ground(f, 5.081, 13.001);
  const count = 7,
    step = (top - bottom) / count,
    run = 1.307;
  for (let j = 1; j < count; j++) {
    const x = 18.271 - (j - 0.5) * run,
      y = top - j * step;
    p.box(x, bottom - 0.29, 13.036, run + 0.001, y - bottom + 0.29, 3.998, limestone);
    if (f.fine) p.box(x - run / 2, y - 0.11, 13.036, 0.115, 0.099, 4.001, cement);
  }
  const l = 18.27 - run * (count - 1);
  p.box((l + 4.82) / 2, bottom - 0.294, 13.036, l - 4.815, 0.373, 4.004, cement);
  const high = top + 2.969,
    low = bottom + 2.969;
  rail(p, l, low, 18.27, high, 14.859, 0.111, 0.154, iron);
  for (let i = 0; i <= 3; i++) {
    const x = l + ((18.27 - l) * i) / 3;
    p.box(x, bottom - 0.28, 14.859, 0.127, low + ((high - low) * i) / 3 - bottom + 0.308, 0.113, iron);
  }
  for (const x of [4.131, 10.036, 16.221, 22.389, 28.014, 33.933, 39.866]) {
    p.box(x, top + 0.003, 5.439, 0.036, 0.014, 10.78, cement);
  }
  // There is a mapped retaining wall along the far edge of
  // the drive already. Keep the new kerb on the building side.
  p.box(58.229, 1.133, 0.271, 29.864, 1.092, 0.633, cement);
  p.box(58.229, 2.203, 0.302, 29.932, 0.162, 0.771, limestone);
  p.apron(
    [
      [42.312, 0.33],
      [73.653, 0.33],
      [73.653, 13.418],
      [42.32, 13.994],
    ],
    0x898580,
    true,
  );
  for (let i = 0; i < 9; i++) {
    const x = 42.331 + 3.399 * (i + 0.5);
    surface(
      f,
      p,
      [
        [x - 1.701, 0.636],
        [x + 1.701, 0.636],
        [x + 1.701, 13.391],
        [x - 1.701, 13.391],
      ],
      0x464746 + 0x070707 * i,
      0.399,
    );
  }
  for (let j = 0; j < 3; j++) {
    const x = 68.843 + j * 0.261;
    surface(
      f,
      p,
      [
        [x, 0.78],
        [x + 0.104, 0.78],
        [x + 0.104, 12.992],
        [x, 12.992],
      ],
      iron,
      0.428,
    );
  }
}

// The membrane deliberately sits below the supports used by the
// archival overlay. Only place the new housings on its four flat
// corners. Later aerials show a new pair against the front parapet.
function equipment(f, p) {
  const at = roofAt(f);
  if (Math.abs(at(35, 18) - roofLevel) > 0.003) return;
  function unit(x, d, w, l, top, fan = true, a = 0) {
    const q = pivot(p, x, -d, a);
    for (const u of [-w / 2, w / 2])
      for (const v of [-l / 2, l / 2]) {
        if (
          Math.abs(
            at(x + u * Math.cos(a) + v * Math.sin(a), d + u * Math.sin(a) - v * Math.cos(a)) - roofLevel,
          ) > 0.003
        )
          return;
      }
    const z = roofLevel - 0.044,
      h = top - z;
    q.box(0, z, 0, w - 0.22, 0.23 * h, l - 0.186, iron);
    q.box(0, z + 0.196 * h, 0, w, 0.72 * h, l, pewter);
    q.box(0, z + 0.886 * h, 0, w + 0.039, 0.114 * h, l + 0.08, frost);
    if (!fan) return;
    const width = Math.min(w, l) * 0.78;
    q.column(0, top - 0.041, 0, width, 0.108, iron);
    if (!f.fine) return;
    for (let i = 0; i < 3; i++) q.box(0, top + 0.069, 0, width, 0.046, 0.053, pewter, 0, (i * Math.PI) / 3);
    q.column(0, top + 0.082, 0, 0.27, 0.071, frost);
    for (const s of [-1, 1])
      for (let i = 0; i < 4; i++)
        q.box(0, z + h * (0.32 + 0.119 * i), (s * l) / 2, w * 0.83, 0.099, 0.062, iron);
  }
  // The nine fans 5588–5596. Retain the paired long footprints
  // and the two diagonal fans between them.
  unit(48.49, 25.68, 2.1, 2.4, 30.11);
  unit(48.73, 20.5, 3, 4, 29.98);
  unit(48.68, 14.59, 3, 3.8, 29.921);
  unit(44.8, 9.95, 2, 2.1, 29.932);
  unit(36.27, 13.25, 2.9, 2.6, 30.178, true, 0.758);
  unit(27.99, 28.33, 2.6, 2.3, 29.741, true, -0.749);
  unit(25.25, 20.67, 3.3, 3.6, 29.96);
  unit(25.24, 14.67, 3.3, 3.7, 29.959);
  unit(20.9, 16.68, 1.9, 2.3, 29.897);
  // Two low cabinets at 2041 and 2042 and the curb at 2040.
  unit(28.33, 20.82, 1.6, 3.9, 28.541, false);
  unit(28.19, 14.64, 1.5, 2.9, 28.688, false);
  unit(34.9, 31.52, 2.9, 2.8, 28.053, false);
  unit(42.38, 23.56, 1.96, 2.232, 30.482);
  unit(34.07, 5.011, 3.072, 4.63, 29.946, false);
  unit(39.08, 5.091, 3.101, 4.598, 29.85, false);
  unit(35.8, 23.92, 4.358, 3.197, 29.757, false);
  // The vent east of the cluster is visible in the later flights
  // further along the roof than the 2018 point for 2039.
  unit(60.91, 18.91, 1.493, 1.719, 28.103, false);
}

// A thin steel handrail follows the top of mapped retaining wall
// 4514. Keep each support seated even when fences are out of range.
function driveRail(f, p) {
  const q = pivot(p, 43.044, 15.518, 0.0294);
  for (const y of [3.542, 4.361]) q.box(14.537, y, 0, 28.788, 0.101, 0.118, iron);
  for (let i = 0; i <= 6; i++) {
    const x = 0.217 + 4.779 * i;
    const foot = ground(f, 43.044 + x, 15.518 - 0.0294 * x) - 0.46;
    q.box(x, foot, 0, 0.106, 4.492 - foot, 0.117, bronze);
  }
  if (f.fine) {
    // Blank sign on the rail above the drive. No text is legible
    // enough to infer the garage clearance.
    p.box(42.351, 3.18, 8.851, 0.102, 1.197, 2.653, sandstone);
    for (const y of [3.306, 4.158]) p.box(42.419, y, 8.851, 0.049, 0.084, 2.527, oxblood);
    p.box(42.421, 3.592, 8.851, 0.046, 0.184, 1.207, clay);
  }
}

// Small sprays break up the clipped shrubs at eye level. Use the same
// plant centres and trunk heights on a phone and across the near cutoff.
function bed(f, p, x, d, w) {
  shrub(f, p, x, d, w);
  if (!f.fine) return;
  const y = ground(f, x, d);
  for (let i = 0; i < 24; i++) {
    const a = x + i * 2.39996;
    const r = (i % 3) * 0.083 + 0.27,
      h = 0.742 - r * 0.89;
    const u = x + w * r * Math.cos(a),
      v = d + w * r * 0.86 * Math.sin(a);
    const head = y + w * (h + 0.053 * Math.cos(i * 1.46 + x));
    const edge = 0.184 * w;
    const leaf = i % 4 === 0 ? 0x637638 : i % 3 === 0 ? 0x414e29 : 0x51632a;
    p.form(
      [
        [u, head - edge, v],
        [u + edge * 0.62, head - 0.22, v + 0.16],
        [u + 0.21 * Math.cos(a), head + 0.2, v - 0.09],
        [u - edge * 0.52, head - 0.23, v + 0.09],
      ],
      0,
      leaf,
    );
  }
}

function roses(f, p, x, d, h) {
  const y = ground(f, x, d);
  bed(f, p, x, d, 3.713);
  if (!f.fine) return;
  for (let i = 0; i < 9; i++) {
    const a = 2.39996 * i + x,
      side = pivot(p, x, d, -a),
      c = Math.cos(a),
      s = Math.sin(a);
    const r = 0.96 + 0.85 * Math.sin(a * 3.4);
    const top = y + h - 0.794 + 0.72 * Math.sin(1.73 * i + x);
    const elbow = y + 0.68 * (top - y);
    const stem = 0x4c502a;
    rail(side, 0.11, y + 0.84, r * 0.676, elbow, 0, 0.034, 0.041, stem);
    rail(side, r * 0.676, elbow, r, top, 0, 0.034, 0.038, stem);
    for (let j = 0; j < 6; j++) {
      const t = j / 6,
        u = x + c * r * (1 - 0.324 * t),
        v = d + s * r * (1 - 0.324 * t),
        z = top - (top - elbow) * t;
      const b = a + j * 2.47;
      for (const da of [-0.79, 0, 0.79]) {
        const l = (da === 0 ? 0.438 : 0.327) + 0.077 * Math.sin(j + a);
        const du = l * Math.cos(b + da),
          dv = l * Math.sin(b + da),
          dy = 0.174 + 0.143 * Math.sin(b);
        p.form(
          [
            [u, z, v],
            [u + du * 0.46 - dv * 0.264, z + 0.11, v + dv * 0.46 + du * 0.264],
            [u + du, z + dy, v + dv],
            [u + du * 0.61 + dv * 0.248, z + dy * 0.644, v + dv * 0.61 - du * 0.248],
          ],
          0,
          [0x314826, 0x445f32, 0x586737, 0x6b7635][(i + j + (da > 0 ? 1 : 0)) % 4],
        );
      }
    }
    if (i % 3 === 2) continue;
    const U = x + c * r,
      V = d + s * r;
    for (let j = 0; j < 5; j++) {
      const petal = a + 1.257 * j;
      const u = 0.178 * Math.cos(petal),
        v = 0.178 * Math.sin(petal);
      p.form(
        [
          [U, top - 0.041, V],
          [U + u * 0.75 - v * 0.76, top + 0.126, V + v * 0.75 + u * 0.76],
          [U + u, top + 0.191, V + v],
          [U + u * 0.66 + v * 0.72, top + 0.135, V + v * 0.66 - u * 0.72],
        ],
        0,
        [0x872638, 0xad3343, 0xcf475a, 0xbd3548, 0xa92332][j],
      );
    }
  }
}
function exterior(f, p) {
  const harvard = facing(f, 27.36, 0.2),
    rear = facing(f, 117.54, 0.2);
  openings(f, p, harvard, rear);
  masonry(f, p);
  if (f.front) {
    enter(f, p);
    equipment(f, p);
    for (const [x, h] of [
      [15.97, 5.13],
      [25.09, 4.585],
      [49.53, 4.739],
      [53.72, 5.221],
      [64.43, 3.671],
    ])
      roses(f, p, x, 2.954, h);
    for (const x of [6.17, 10.46, 19.51, 22.77, 46.331, 49.22, 57.45, 63.948, 70.474])
      bed(f, p, x, 1.941, 2.614 + 0.41 * Math.sin(x));
  } else if (rear) deck(f, p);
  else if (harvard) cabinet(f, p);
  return true;
}
