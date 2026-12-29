// 221–225 Concord, City 189-1. The street shop, service link and the
// yellow house in the courtyard are on this one building record.
// The two white-trimmed houses at 227 and 229 have separate City IDs.
import { signature } from "../homes/roof-levels.mjs";
import { door, ground } from "../neighborhood-east-joinery.mjs";
import { pivot } from "../neighborhood-joinery.mjs";
import { arcade, wallSections } from "./arcade.mjs";
import { rail } from "../district-stonework.mjs";
import { roofAt, shrub, surface } from "./shed-parts.mjs";
import { facing, letters, light } from "./joinery.mjs";

export const concordCourt = {
  10541: {
    address: "221 Concord Ave",
    bearing: 212.05,
    frontWidth: 48.745,
    groundSection: "piers",
    minH: 4,
    kind: "brick",
    tone: 0x974b35,
    roof: 0x676566,
    floors: 1,
    seams: true,
    displayShape: courtyard,
    paint: exterior,
    exteriorNote:
      "The 2018 model fills what the 2021 zoning photographs show as the paved court between the restaurant and 225. The 2021 laser survey and two later aerials guide the replacement roof drawing in Illustrated. The old flat-roof fan has no support on the new gable. Materials, depths, door surrounds and hidden walls are estimates.",
  },
};

// Local feet along Concord and back into the old footprint. The low
// roof drains away from the front. A 2021 cross-section puts the new
// ridge more than 13 ft above the old flat roof at the same point.
const ridge = 33.46,
  half = 9.824,
  court = 23.37,
  link = 37.082;
const shopTop = (depth) => 17.044 - 0.038 * depth;
const gableTop = (x) => 28.753 - 0.5873 * Math.abs(x - ridge);

function courtyard(shape, size) {
  if (signature(shape) !== 2497188198) return shape;
  // Retain the City shop corners and ground plane. The rest is inset.
  const v = shape.vertices;
  const x = v[21],
    y = v[22],
    dx = v[27] - x,
    dy = v[28] - y;
  const width = Math.hypot(dx, dy),
    u = dx / width,
    w = dy / width;
  const across = [0, ridge - half, ridge, link, ridge + half, width];
  const deep = [0, court, 33.51, 58.176, 63.744];
  const vertices = [],
    index = [],
    lookup = new Map();
  function corner(i, j, tier) {
    const key = 100 * tier + 10 * j + i;
    if (!lookup.has(key)) {
      const a = across[i],
        b = deep[j];
      const z = tier === 0 ? v[23] : size.base + (tier === 1 ? shopTop(b) : gableTop(a));
      lookup.set(key, vertices.length / 3);
      vertices.push(x + a * u - b * w, y + a * w + b * u, z);
    }
    return lookup.get(key);
  }
  function quad(a, b, c, d) {
    index.push(a, b, c, a, c, d);
  }
  // 0 is open ground, 1 the shop roof, 2 the gable. Split even the
  // hidden edges at the same vertices so the whole surface is closed.
  const plan = [
    [1, 1, 1, 1, 1],
    [0, 0, 0, 1, 1],
    [0, 2, 2, 2, 1],
    [0, 2, 2, 2, 0],
  ];
  for (const [j, r] of plan.entries())
    for (const [i, height] of r.entries()) {
      if (!height) continue;
      const corners = [
        [i, j],
        [i + 1, j],
        [i + 1, j + 1],
        [i, j + 1],
      ];
      const ring = (t) => corners.map(([a, b]) => corner(a, b, t));
      quad(...ring(0).reverse());
      quad(...ring(height));
      const neighbors = [plan[j - 1]?.[i], r[i + 1], plan[j + 1]?.[i], r[i - 1]];
      for (let edge = 0; edge < 4; edge++) {
        const [a, b] = corners[edge],
          [c, d] = corners[(edge + 1) % 4];
        for (let t = neighbors[edge] ?? 0; t < height; t++)
          quad(corner(a, b, t), corner(c, d, t), corner(c, d, t + 1), corner(a, b, t + 1));
      }
    }
  return {
    ...shape,
    vertices: new Float32Array(vertices),
    index: new Uint32Array(index),
    replacementRoof: true,
  };
}

const brass = 0xb59b6a;

const brick = 0x99543c,
  iron = 0x303334,
  trim = 0x25292a,
  shade = 0x1b1c1e,
  nick = 0xb5b4ae;
const cream = 0xefe7d6,
  siding = 0xccb88b,
  pine = 0x204b43;
const displayHead = 8.945;

// At 221 the transom stays continuous across the door, unlike the
// recessed lower windows. The left opening is three lights wide.
function transom(f, p, a, b, cols) {
  const x = (a + b) / 2,
    span = b - a;
  light(f, p, x, 9.241, span - 0.089, 2.461, { kind: 1, frame: iron, cols, rows: 3, bar: 0.091, z: 0.263 });
  for (const y of [8.927, 11.759]) p.box(x, y, 0.223, span + 0.174, 0.311, 0.546, shade);
  if (f.fine) {
    p.box(x, 9.118, 0.402, span + 0.211, 0.129, 0.238, iron);
    p.box(x, 11.963, 0.371, span + 0.168, 0.172, 0.437, iron);
  }
}

function displayBay(f, p, a, b, cols, sill, base) {
  const x = (a + b) / 2,
    w = b - a;
  p.box(x, base - 0.469, 0.121, w, sill - base + 0.449, 0.256, trim);
  light(f, p, x, sill, w - 0.187, displayHead - sill - 0.078, {
    kind: 6,
    seed: 0.633,
    cols,
    frame: iron,
    z: 0.241,
    bar: 0.184,
  });
  p.box(x, sill - 0.198, 0.282, w + 0.008, 0.222, 0.504, iron);
  if (!f.fine) return;
  const pitch = w / cols;
  const h = sill - 0.688 - base;
  for (let i = 0; i < cols; i++) {
    const u = a + (i + 0.5) * pitch;
    p.box(u, base + 0.245, 0.286, pitch - 0.429, h, 0.104, shade);
    p.box(u, base + 0.366, 0.343, pitch - 0.646, h - 0.223, 0.061, iron);
    p.box(u, base + 0.415, 0.381, pitch - 0.844, h - 0.377, 0.045, trim);
  }
}

function entry(f, p) {
  const x = 39.607,
    depth = 2.542;
  const y = ground(f, x, 0.334 - depth);
  const start = 36.568,
    end = 43.012;
  f.recess = arcade(f, displayHead, [
    [-Infinity, start, 0],
    [start, end, depth],
    [end, Infinity, 0],
  ]);
  const span = end - start;
  p.box((start + end) / 2, y - 0.356, -1.021, span + 0.24, 0.407, depth + 0.877, 0x968d7c);
  p.box((start + end) / 2, displayHead - 0.148, -1.081, span + 0.075, 0.192, depth + 0.589, iron);
  for (const [a, side] of [
    [start, 1],
    [end, -1],
  ]) {
    p.box(a, y - 0.137, 0.205, 0.153, displayHead - y + 0.161, 0.283, iron);
    const turn = Math.atan2(depth, 0.271) * side;
    const q = side > 0 ? pivot(p, start, 0, turn) : pivot(p, end - 0.271, -depth, turn);
    displayBay(f, q, 0, Math.hypot(depth, 0.271), 1, 2.848, 1.439);
  }
  const q = pivot(p, 0, -depth, 0);
  q.box(x + 0.117, y - 0.173, 0.038, span + 0.048, displayHead - y + 0.29, 0.174, shade);
  door(f, q, x, 3.388, 6.844, trim, 0.217, y, 7);
  light(f, q, 42.041, 2.833, 1.038, 5.775, { kind: 6, seed: 0.637, frame: iron, z: 0.226 });
  light(f, q, 37.324, 2.832, 0.664, 5.817, { kind: 6, seed: 0.639, frame: iron, z: 0.227 });
  letters(f, q, x, y + 5.86, 0.392, 1.37, 0.589, "221", cream);
}

function parapet(f, p) {
  const blocks = [
    [0, 3.518, 18.65],
    [3.518, 13.51, 19.542],
    [13.51, 18.781, 18.699],
    [18.781, 24.604, 19.561],
    [24.604, 39.523, 20.178],
    [39.523, 45.064, 19.552],
    [45.064, f.w, 18.651],
  ];
  for (const [a, b, z] of blocks) {
    const x = (a + b) / 2;
    p.box(x, f.h - 0.121, -0.506, b - a, z - f.h + 0.107, 1.027, iron);
    p.box(x, z - 0.123, -0.421, b - a + 0.033, 0.181, 1.519, shade);
    p.box(x, z - 0.332, 0.111, b - a, 0.219, 0.254, trim);
    if (f.fine) p.box(x, z - 0.5, 0.087, b - a, 0.177, 0.201, 0x444440);
  }
  for (const [x, w] of [
    [1.223, 2.445],
    [16.091, 2.258],
    [47.398, 2.583],
  ]) {
    p.box(x, 0.067, 0.165, w, 18.515, 0.374, trim);
    p.box(x, 0.058, 0.293, w + 0.191, ground(f, x) + 0.429, 0.469, iron);
    p.box(x, 18.36, 0.214, w + 0.226, 0.336, 0.633, shade);
    if (!f.fine) continue;
    for (const sign of [-1, 1]) p.box(x + sign * w * 0.343, 0.205, 0.386, 0.247, 18.191, 0.152, iron);
    p.box(x, 11.943, 0.391, w - 0.049, 0.509, 0.174, iron);
  }
  // Soldier courses in the recessed brick panels.
  for (const [l, r] of [
    [2.459, 14.947],
    [17.263, 46.103],
  ]) {
    const span = r - l,
      mid = (l + r) / 2;
    p.box(mid, 13.593, 0.059, span, 0.221, 0.213, trim);
    p.box(mid, 15.369, 0.076, span, 0.174, 0.194, iron);
    if (!f.fine) continue;
    for (const [y, h] of [
      [12.17, 1.198],
      [15.627, 0.527],
    ]) {
      const count = Math.round(span / 0.353);
      for (let i = 0; i < count; i++)
        p.box(l + ((i + 0.5) * span) / count, y, 0.069, span / count - 0.033, h, 0.134, i % 3 ? iron : trim);
    }
  }
}

function restaurant(f, p) {
  f.tone = iron;
  parapet(f, p);
  transom(f, p, 2.548, 14.821, 15);
  transom(f, p, 17.291, 46.062, 35);
  displayBay(f, p, 2.526, 14.873, 3, 2.013, 0.323);
  displayBay(f, p, 17.286, 36.568, 5, 2.786, 1.263);
  displayBay(f, p, 43.012, 46.085, 1, 2.837, 1.499);
  entry(f, p);
  if (f.fine) {
    // The plaque at the first pilaster directs visitors into the court.
    p.box(1.218, 7.243, 0.517, 1.373, 1.983, 0.117, 0xc3b69b);
    for (const [i, t] of ["225", "227"].entries())
      letters(f, p, 1.218, 8.399 - i * 0.607, 0.596, 1.111, 0.556, t, shade);
    p.box(1.211, 7.484, 0.601, 0.938, 0.074, 0.077, shade);
    p.form(
      [
        [0.638, 7.522],
        [0.933, 7.366],
        [0.933, 7.695],
      ],
      0.652,
      shade,
    );
    for (const [u, d] of [
      [29.277, 0.497],
      [30.169, 0.267],
    ]) {
      p.box(u, 1.782, 0.423, d, d, 0.514, 0x9a3b2c);
      p.box(u, 1.783, 0.687, d * 0.797, d, 0.087, nick);
    }
  }
  courtFloor(f, p);
  additions(f, p);
}

// In the case photographs the court is paved up to the siding. Stop
// at the existing drive polygon. Do not cover it with a second finish.
function courtFloor(f, p) {
  if (f.dist > 295) return;
  p.apron(
    [
      [1.68, -court + 0.072],
      [1.404, -35.511],
      [9.799, -35.696],
      [9.152, -66.296],
      [23.73, -66.293],
      [23.743, -33.423],
      [37.164, -33.42],
      [37.148, -court + 0.072],
    ],
    0xddd5c9,
  );
  if (f.dist > 147) return;
  // The court photo and the 2023 canopy locate a narrow planting bed
  // beside the walk. Keep it on the other side of the path to 225.
  const x = 16.414,
    d = -46.417;
  surface(
    f,
    p,
    [
      [10.8, d + 2.301],
      [22.05, d + 2.301],
      [22.05, d - 2.301],
      [10.8, d - 2.301],
    ],
    0x746349,
    0.398,
  );
  for (const dx of [-4.45, -2.86, 0.54, 2.61, 4.41])
    shrub(f, p, x + dx, d + 0.38 * Math.sin(dx * 2), dx < 0 ? 2.67 : 2.133);
  sapling(f, p, 15.177, d);
  if (f.fine) {
    for (const z of [d - 2.483, d + 2.483])
      p.box(x, ground(f, x, z) - 0.183, z, 11.711, 0.542, 0.344, 0xa59a8a);
    for (const u of [10.629, 22.146]) p.box(u, ground(f, u, d) - 0.189, d, 0.335, 0.552, 4.983, 0x978c7d);
  }
}

// In the zoning photo a tree stands beyond the drive. The scan shows
// the crown above the newly open court, inside the old City footprint.
// Keep its trunk and foliage on this drawing, off the tree inventory.
function sapling(f, p, x, d) {
  const y = ground(f, x, d),
    bark = 0x625040;
  p.column(x, y - 0.227, d, 0.391, 9.541, bark);
  p.column(x, y + 9.191, d, 0.219, 5.611, bark);
  const count = 11;
  const draw = p.object ?? p.form;
  const leaves = [0x628a38, 0x83a34a, 0xa1b650, 0x557832, 0x709342];
  const twigs = f.fine && !f.mobile ? 11 : 7;
  for (let i = 0; i < count; ++i) {
    const a = i * 2.4,
      r = 3.771 - (2.461 * i) / count;
    const base = y + 6.525 + (6.227 * i) / count;
    const tip = base + 6.615 + Math.sin(i) * 0.619;
    const u = x + r * Math.cos(a),
      v = d - r * Math.sin(a);
    const pen = pivot(p, x, d, a);
    const fork = (base + tip) / 2;
    rail(pen, 0, base, r * 0.79, fork, 0, 0.174, 0.17, bark);
    rail(pen, r * 0.79, fork, r, tip, 0, 0.126, 0.13, bark);
    // A few open sprays at the ends of the forks leave daylight
    // between the branches and glimpses of the upper sashes.
    for (let j = 0; j < twigs; j++) {
      const phi = j * 2.399 - a * 0.736;
      const reach = 1.673 + 0.512 * Math.cos(5 * phi);
      const t = j / twigs;
      const h = fork + 1.236 + (tip - fork) * t;
      const inset = 0.21 * r * (1 - t);
      const bx = u - inset * Math.cos(a),
        bd = v + inset * Math.sin(a);
      const ox = bx + reach * Math.cos(phi),
        od = bd - reach * Math.sin(phi);
      const branch = pivot(p, bx, bd, phi);
      rail(branch, 0, h - 1.236, reach, h, 0, 0.067, 0.075, bark);
      for (let k = 0; k < 9; k++) {
        const theta = phi + k * 2.4 + i * 0.174,
          c = Math.cos(theta),
          s = Math.sin(theta);
        const span = (twigs > 7 ? 0.898 : 1.147) + 0.274 * Math.sin(theta * 4);
        const lift = 0.237 + 0.713 * Math.cos(theta * 2.33);
        const point = (t, edge, dy) => [
          ox + span * (c * t + s * edge),
          h + t * lift + dy,
          od + span * (c * edge - s * t),
        ];
        draw(
          [point(-0.147, 0, 0), point(0.578, 0.314, 0.251), point(1, 0, 0), point(0.648, -0.312, 0.121)],
          0,
          leaves[(i + 3 * j + k) % leaves.length],
          "plan",
        );
      }
    }
  }
}

function backWall(f, p) {
  // One buttress and the projecting brick end visible in the court.
  for (const x of [f.w - 1.489, f.w - 11.314]) {
    const y = ground(f, x, 0.3);
    p.box(x, y - 0.548, 0.193, 1.473, f.h - y + 1.352, 0.508, 0x8d442f);
    p.box(x, f.h + 0.774, 0.262, 1.629, 0.214, 0.684, 0xb2947d);
  }
  p.box(f.w / 2, f.h - 0.159, 0.033, f.w, 0.697, 0.393, brick);
  p.box(f.w / 2, f.h + 0.523, 0.067, f.w, 0.184, 0.611, 0x977d70);
  if (!f.fine) return;
  const x = f.w - 1.02,
    y = ground(f, x, 0.6);
  p.column(x, y + 0.383, 0.556, 0.207, f.h + 0.116 - y, 0x593d2c);
  for (const v of [1.823, 7.741, 14.322]) p.box(x, v, 0.559, 0.357, 0.137, 0.311, iron);
}

function additions(f, p) {
  if (f.dist > 242 || !f.roof) return;
  const at = roofAt(f);
  // Bright rectangular caps, a duct and a round termination in both
  // post-renovation aerials. Only plan position is visible from above.
  const support = (x, d, w, l) => {
    const h = at(x, -d);
    for (const u of [x - w / 2, x + w / 2])
      for (const v of [d - l / 2, d + l / 2]) if (Math.abs(at(u, -v) - shopTop(-v)) > 0.019) return;
    return h;
  };
  for (const [x, w] of [
    [8.318, 1.685],
    [11.404, 1.751],
    [16.804, 1.711],
    [18.317, 0.978],
  ]) {
    const d = -14.779;
    const y = support(x, d, w, 3.851);
    if (!Number.isFinite(y)) continue;
    p.box(x, y - 0.144, d, w - 0.148, 2.236, 3.737, 0x70757a);
    p.box(x, y + 2.062, d, w, 0.251, 3.851, 0xe6e3da);
    if (f.fine)
      for (let j = -2; j <= 2; ++j)
        p.box(x, y + 0.251 + j * 0.264 + 0.613, d + 1.872, w - 0.337, 0.144, 0.053, 0x3b4045);
  }
  const h = support(20.417, -19.623, 3.13, 4.756);
  if (Number.isFinite(h)) {
    p.box(20.417, h - 0.19, -19.623, 2.064, 3.374, 4.756, 0x85909c);
    p.box(20.417, h + 3.061, -20.794, 3.116, 1.047, 2.393, 0xcacfd2);
    p.column(20.417, h + 4.071, -20.794, 1.654, 2.317, 0x929498);
    p.column(20.417, h + 6.333, -20.794, 2.142, 0.168, nick);
  }
  const cap = support(24.548, -21.137, 2.216, 2.216);
  if (Number.isFinite(cap)) {
    p.column(24.548, cap - 0.113, -21.137, 1.885, 1.874, iron);
    p.column(24.548, cap + 1.712, -21.137, 2.216, 0.172, 0xe9e6d9);
  }
}

// Two pitches of roof trim follow each slope. End the brickwork
// at the parapet step, and the dark paint after the first window.
function returns(f, p, left) {
  const finish = (wall) => {
    if (!wall) return;
    return { ...wall, color: wall.color.clone().setHex(iron) };
  };
  const edge = left ? f.w - 10.464 : 10.464;
  f.recess = (face) => {
    const paint = finish(face[2].district);
    return wallSections(f, [
      [-Infinity, edge, -Infinity, Infinity, 0, left ? undefined : paint],
      [edge, Infinity, -Infinity, Infinity, 0, left ? paint : undefined],
    ])(face);
  };
  const at = (t) => (left ? f.w - t : t);
  const span = left ? [0, 10.464, f.w] : [0, 10.464, 21.577, 32.862, 44.237, f.w];
  for (let i = 1; i < span.length; i++) {
    const a = span[i - 1],
      b = span[i];
    const mid = at((a + b) / 2);
    const height = [18.639, 17.832, 16.998, 16.278, 15.697][i - 1];
    p.box(
      mid,
      shopTop(b) - 0.163,
      left ? -0.216 : -0.237,
      b - a,
      height - shopTop(b) + 0.16,
      0.471,
      i === 1 ? iron : brick,
    );
    p.box(mid, height - 0.134, -0.091, b - a + 0.084, 0.193, 0.872, trim);
    const y = ground(f, mid, 0.32);
    const x = at(a + 0.67);
    p.box(x, y - 0.625, 0.143, 1.137, height - y + 0.636, 0.426, i === 1 ? trim : 0x86412e);
    p.box(x, height - 0.134, 0.157, 1.279, 0.21, 0.649, 0x84705e);
  }
  const x = at(5.436);
  if (left) {
    transom(f, p, x - 3.103, x + 3.103, 7);
    displayBay(f, p, x - 3.122, x + 3.122, 1, 3.186, 0.439);
    p.box(5.449, 5.317, 0.219, 1.158, 1.843, 0.448, 0xaa9589);
  } else {
    light(f, p, x, 3.228, 6.213, 6.486, { kind: 6, seed: 0.591, frame: trim, z: 0.282 });
    p.box(x, 3.001, 0.186, 6.626, 0.273, 0.572, 0x9c8b7b);
  }
}

function cottage(f, p) {
  f.tone = siding;
  f.kind = "wood";
  if (f.base) return;
  const end = facing(f, 32.05, 0.08) || facing(f, 212.05, 0.08);
  const gable = facing(f, 32.05, 0.08);
  if (end) {
    const cx = gable ? f.w / 2 : half;
    const start = gable ? cx - half : 0;
    const hi = gable ? f.w : 2 * half;
    for (const dir of [-1, 1]) {
      const x = dir === -1 ? start : hi;
      rail(p, x, 22.965, cx, 28.753, 0.271, 0.473, 0.77, cream);
    }
    if (gable) {
      const y = ground(f, 16.34);
      door(f, p, 16.34, 2.856, 6.71, cream, 0.223, y);
      light(f, p, 10.249, 7.678, 3.418, 1.936, { kind: 4, cols: 4, rows: 2, sill: cream, frame: cream });
      p.box(10.249, 10.002, 0.679, 5.477, 12.122, 1.459, 0xb39c74);
      p.box(10.249, 21.812, 0.784, 5.879, 0.508, 1.746, cream);
    }
    return;
  }
  if (facing(f, 122.05, 0.08)) return;
  if (!facing(f, 302.05, 0.08)) return;
  // The upper sash frames and the lintel of the green door are white.
  // The broader ground floor boards end at the belt under the windows.
  p.box(f.w / 2, 12.294, 0.157, f.w, 1.081, 0.433, cream);
  p.box(f.w / 2, 22.354, 0.246, f.w + 0.774, 0.665, 0.819, cream);
  for (const x of [0.151, f.w - 0.151]) p.box(x, 0.047, 0.134, 0.355, 22.509, 0.382, cream);
  for (const x of [4.041, 9.321, 14.601, 19.881, 25.161]) {
    p.box(x, 16.816, 0.086, 3.336, 5.269, 0.274, cream);
    light(f, p, x, 17.111, 2.759, 4.659, {
      kind: 0,
      frame: iron,
      sill: cream,
      cols: 2,
      rows: 4,
      z: 0.367,
      bar: 0.095,
    });
  }
  const x = 14.954,
    y = ground(f, x, 0.42);
  p.box(x, y - 0.369, 0.239, 3.589, 0.517, 1.117, 0xc9c1b2);
  p.box(x, y + 0.043, 0.182, 3.213, 7.575, 0.394, pine);
  light(f, p, x, y + 7.936, 3.028, 2.216, { frame: cream, cols: 3, rows: 2, z: 0.28, kind: 1 });
  for (const i of [-1, 1]) {
    p.box(x + i * 1.758, y - 0.052, 0.232, 0.342, 10.577, 0.511, cream);
    if (!f.fine) continue;
    for (const v of [0.372, 4.258]) {
      p.box(x + i * 0.704, y + v, 0.406, 1.242, 2.796, 0.081, 0x122f28);
      p.box(x + i * 0.704, y + v + 0.127, 0.462, 1.048, 2.56, 0.069, pine);
    }
  }
  for (const v of [7.594, 10.234]) p.box(x, y + v, 0.253, 3.834, 0.323, 0.454, cream);
  p.box(x + 1.253, y + 3.263, 0.561, 0.149, 0.532, 0.199, brass);
  p.box(x - 2.964, y + 3.635, 0.329, 1.237, 1.017, 0.581, iron);
  p.box(x + 2.395, y + 5.343, 0.299, 0.571, 1.456, 0.703, trim);
  p.box(x + 2.395, y + 5.481, 0.334, 0.417, 1.161, 0.767, cream);
  letters(f, p, x - 2.96, y + 5.271, 0.147, 1.421, 0.545, "225", iron);
}

function exterior(f, p) {
  if (f.front) {
    if (Math.abs(f.h - shopTop(0)) > 0.012) return false;
    restaurant(f, p);
  } else if (f.base + f.h > 22.93) cottage(f, p);
  else if (facing(f, 32.05, 0.08) && Math.abs(f.w - link) < 0.01) backWall(f, p);
  else if (facing(f, 302.05, 0.082) && Math.abs(f.w - court) < 0.01) returns(f, p, true);
  else if (facing(f, 122.05, 0.082) && Math.abs(f.w - 58.176) < 0.01) returns(f, p, false);
  return true;
}
