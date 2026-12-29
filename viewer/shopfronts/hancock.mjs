// The street end of 524-10 is an older three-decker. A separate
// gabled wing turns across the back lot. See walk/SHOPFRONTS.md.
import { signature } from "../homes/roof-levels.mjs";
import { ground } from "../neighborhood-east-joinery.mjs";
import { pivot } from "../neighborhood-joinery.mjs";
import { rail } from "../district-stonework.mjs";
import { facing, letters, light } from "./joinery.mjs";
import { roofAt, roofLight, shrub } from "./shed-parts.mjs";

const clapboard = 0x384a5e,
  trim = 0xeee8da,
  molding = 0xd1c8b7,
  stone = 0xbab3a3,
  shadow = 0x504f4e,
  slate = 0x454754,
  bronze = 0x473f30,
  wood = 0x834220,
  oak = 0xaf6a3a;
export const hancock = {
  5155: {
    bearing: 127.31,
    frontWidth: 7.96,
    groundSection: true,
    kind: "wood",
    tone: clapboard,
    roof: 0x615e5e,
    floors: 3,
    upper: true,
    seams: true,
    requiresTerrain: true,
    displayShape: openPorch,
    paint: exterior,
    exteriorNote:
      "A public office photograph shows the blue siding, bracketed bays, timber door and three white rails. City steps and the laser scan guide the open porches, adjusted to Walk’s sidewalk. The scan and the mapped deck also guide the terrace cut into the rear roof. Side windows, rear doors and finishes are estimates.",
  },
};

// The tile takes the rim of the upper deck straight down to grade.
// Extend the three visible planes behind it instead. The small shift
// of the inner crease fits the door and the narrow light beside it.
// Both street bays and the roof under the mapped fan stay in place.
function openPorch(shape, size) {
  if (signature(shape) !== 1941898924) return shape;
  const v = [...shape.vertices.subarray(0, 59 * 3)],
    index = [];
  // Bay and wing walls, the flat roof up to the back edge, and the
  // far pitch of the rear wing. The signature checks face order too.
  for (const [first, last] of [
    [8, 19],
    [21, 21],
    [27, 30],
    [39, 50],
    [61, 66],
    [68, 72],
    [81, 81],
  ])
    index.push(...shape.index.subarray(first * 3, (last + 1) * 3));
  for (const axis of [0, 1]) v[24 + axis] += (v[24 + axis] - v[33 + axis]) * 0.265;
  for (const [upper, lower] of [
    [41, 43],
    [11, 9],
    [8, 10],
  ]) {
    v[lower * 3] = v[upper * 3];
    v[lower * 3 + 1] = v[upper * 3 + 1];
    v[lower * 3 + 2] = size.base;
  }
  const edge = [
    [39, 38],
    [41, 43],
    [11, 9],
    [8, 10],
    [12, 16],
  ];
  for (let j = 1; j < edge.length; j++) {
    const [a, b] = edge[j - 1],
      [c, d] = edge[j];
    index.push(a, b, d, a, d, c);
  }
  rearRoof(shape.vertices, size.base, v, index);
  // Leave no spare peaks in the vertex buffer.
  const used = new Map(),
    vertices = [];
  for (const j of index) {
    if (used.has(j)) continue;
    used.set(j, used.size);
    vertices.push(v[3 * j], v[3 * j + 1], v[3 * j + 2]);
  }
  return {
    ...shape,
    vertices: new Float32Array(vertices),
    index: new Uint32Array(index.map((j) => used.get(j))),
  };
}

// The rear link crosses the slope of the long gable twice. The
// 2021 building returns between its short gable and the main house
// cluster at 23.64 ft. Recess the terrace within the two slopes.
function rearRoof(raw, base, v, index) {
  // Stationed from the two original corners of the front gallery.
  const x = raw[64 * 3],
    y = raw[64 * 3 + 1],
    dx = raw[62 * 3] - x,
    dy = raw[62 * 3 + 1] - y,
    w = Math.hypot(dx, dy),
    u = dx / w,
    t = dy / w;
  const vertex = (a, b, h) => {
    const k = v.length / 3;
    v.push(x + a * u - b * t, y + a * t + b * u, base + h);
    return k;
  };
  function above(k, h) {
    const j = v.length / 3;
    v.push(v[3 * k], v[3 * k + 1], base + h);
    return j;
  }
  function quad(a, b, c, d) {
    index.push(a, b, c, a, c, d);
  }
  // Keep the street roof plane, including its mechanical bearing.
  const top = raw[31 * 3 + 2] - base,
    west = above(34, terrace),
    east = vertex(15.24, 46.729, terrace),
    left = above(34, top),
    right = above(east, top),
    peak = vertex(17.794, 46.729, 36.212),
    meet = vertex(20.762, 46.729, top),
    eave = above(27, 30.523);
  // The mapped deck starts a little over two feet inside the old
  // back wall. Recess only the upper story. Keep the footprint below.
  const a = vertex(5.44, 44.45, terrace),
    b = vertex(15.24, 44.45, terrace),
    l = above(a, top),
    r = above(b, top);
  index.push(26, 28, meet, 26, meet, r, meet, right, r, 26, r, l, 26, l, 31, 31, l, left);
  // The gable protrudes above the flat roof only between right and meet.
  index.push(right, meet, peak, 28, eave, meet);
  quad(r, b, a, l);
  quad(right, east, b, r);
  quad(l, a, west, left);
  quad(a, b, east, west);
  index.push(left, west, 31, 31, west, 33, 33, west, 34);

  const floor = vertex(5.44, 56.733, 0),
    near = above(floor, terrace),
    far = vertex(15.24, 56.733, terrace),
    heel = above(floor, 28.76),
    saddle = vertex(9.39, 56.733, 28.84),
    sill = above(far, top),
    tip = vertex(5.44, 65.105, 36.213),
    cross = vertex(17.794, 65.105, 36.212);
  // Low platform, stepped side wall, then the two walls above the deck.
  quad(west, east, far, near);
  quad(near, floor, 34, west);
  quad(3, 58, floor, near);
  index.push(3, near, heel, 3, heel, tip);
  quad(sill, far, east, right);
  quad(heel, near, far, saddle);
  index.push(saddle, far, sill);

  // Slopes meet along shared valleys. No coplanar strip or open
  // edges between the three pitches, even at the back of the terrace.
  const trough = vertex(9.51, 71.668, 29.6),
    ridge = vertex(17.794, 79.866, 36.212);
  for (const [k, h] of [
    [3, 28.59],
    [46, 30.911],
    [49, 30.163],
    [56, 28.177],
  ])
    v[k * 3 + 2] = base + h;
  quad(heel, saddle, cross, tip);
  quad(right, peak, cross, sill);
  index.push(sill, cross, saddle);
  quad(tip, cross, trough, 3);
  index.push(trough, cross, ridge);
  index.push(peak, meet, 46, meet, eave, 46, 46, cross, peak);
  index.push(cross, 46, ridge, 46, 49, 52, 46, 52, ridge);
  quad(56, 3, trough, 57);
  index.push(57, trough, ridge);
  index.push(57, ridge, 51, ridge, 52, 51);
  // Tie the slightly offset top of the link to the main side corner.
  quad(eave, 27, 45, 46);
  index.push(26, 27, eave, 26, eave, 28);
}

const terrace = 23.646;

// Coordinates on the street-facing deck use the old outer edge as
// datum. The back of the porch turns 4.81 degrees relative to that edge.
// Transform the rail, columns and stair together, preserving the pitch.
const turn = Math.asin(0.08387238);
const levels = [2.49, 12.34, 23.147];
function whiteRail(f, p, x0, x1, z, y) {
  const mid = (x0 + x1) * 0.5,
    w = x1 - x0;
  p.box(mid, y + 0.121, z, w, 0.179, 0.271, trim);
  p.box(mid, y + 3.126, z, w, 0.182, 0.293, trim);
  p.box(mid, y + 3.295, z, w + 0.067, 0.086, 0.373, molding);
  const count = Math.ceil(w / (f.fine ? 0.305 : 0.471));
  for (let i = 0; i < count; i++) {
    p.box(x0 + ((i + 0.5) * w) / count, y + 0.277, z, 0.096, 2.873, 0.129, trim);
  }
}
function post(p, x, z, y, h) {
  p.box(x, y - 0.081, z, 0.492, h + 0.081, 0.492, trim);
  p.box(x, y + h - 0.21, z, 0.548, 0.23, 0.553, molding);
  p.box(x, y + h, z, 0.625, 0.149, 0.612, trim);
  p.box(x, y + h + 0.142, z, 0.476, 0.071, 0.477, molding);
}
function flight(f, p) {
  // The current terrain rounds off the depression by the curb. Keep
  // six rises and take the bottom at the paved surface below the gate.
  const x = 10.913,
    d = 4.668,
    w = 4.411;
  const [u, v] = p.point(x, d);
  const low = ground(f, u, v) - 0.019,
    n = 6,
    step = (levels[0] - low) / n,
    run = 1.068;
  for (let i = 1; i < n; i++) {
    const y = levels[0] - i * step,
      z = d - (n - i - 0.5) * run;
    p.box(x, low - 0.39, z, w, y - low + 0.315, run + 0.006, trim);
    p.box(x, y - 0.095, z + 0.023, w + 0.066, 0.095, run + 0.083, 0x999b9b);
  }
  for (const s of [-1, 1]) {
    const a = x + s * 2.064;
    post(p, a, -0.851, levels[0] - 0.012, 3.696);
    post(p, a, 4.355, low - 0.1, 3.737);
    const side = pivot(p, a, 0, -Math.PI / 2);
    const top = levels[0] + 3.208,
      base = low + 3.32;
    rail(side, -0.787, top, 4.315, base, 0, 0.215, 0.323, trim);
    rail(side, -0.769, top - 2.806, 4.26, base - 2.806, 0, 0.14, 0.222, molding);
    for (let j = 0; j < 12; j++) {
      const t = (j + 0.5) / 12;
      side.box(-0.713 + 4.975 * t, top + (base - top) * t - 2.837, 0, 0.093, 2.837, 0.128, trim);
    }
  }
}

function column(p, x, z, y, h, fine) {
  p.box(x, y, z, 0.921, 0.173, 0.896, molding);
  p.column(x, y + 0.149, z, 0.817, 0.131, trim);
  p.column(x, y + 0.25, z, 0.676, h - 0.477, trim);
  p.column(x, y + h - 0.331, z, 0.812, 0.238, molding);
  p.box(x, y + h - 0.159, z, 0.892, 0.184, 0.88, trim);
  if (fine) {
    p.column(x, y + 0.278, z, 0.756, 0.109, molding);
    p.column(x, y + h - 0.457, z, 0.753, 0.117, trim);
    p.column(x, y + h - 0.102, z, 0.897, 0.058, trim);
  }
}
function gallery(f, p) {
  const q = pivot(p, -4.00842, 7.30061, turn);
  const left = 1.51,
    right = 16.01,
    middle = (left + right) / 2,
    width = right - left;
  const step = 10.913;
  for (const [i, y] of levels.entries()) {
    // Lap the deck into each angled bay. The last six feet land
    // against the recessed doorway in its own local coordinates.
    p.box(5.87, y - 0.457, 1.863, 4.123, 0.457, 3.852, slate);
    p.box(2.034, y - 0.448, 1.903, 3.609, 0.436, 3.961, slate);
    // The apron ends at the mapped driveway fence. The two upper
    // balconies project past this line.
    const inset = i === 0 ? 0.651 : 0;
    q.box(middle, y - 0.245, -2.222 - inset / 2, width + 1.22, 0.244, 4.422 - inset, slate);
    q.box(middle, y - 0.466, -0.146 - inset - 0.086, width + 1.42, 0.252, 0.49, trim);
    if (i === 0) {
      q.box(middle, -1.002, -1.021, width + 0.94, y + 0.596, 0.478, 0x28272b);
      q.box(middle, y - 0.979, -0.796, width + 0.941, 0.514, 0.228, trim);
      if (f.fine) {
        for (let j = 0; j < 47; j++) {
          const x = left - 0.096 + j * 0.319;
          for (const s of [-1, 1])
            q.box(x, y - 2.348, -0.745 + s * 0.023, 0.084, 1.608, 0.056, shadow, s * 0.598);
        }
      }
      flight(f, q);
      whiteRail(f, q, left, step - 2.064, -0.903, y);
      whiteRail(f, q, step + 2.064, right, -0.903, y);
    } else {
      q.box(middle, y - 1.719, -2.09, width + 0.382, 1.286, 3.567, trim);
      p.box(3.941, y - 1.708, 1.77, 8.137, 1.303, 3.824, molding);
      q.box(middle, y - 0.686, -0.182, width + 1.479, 0.184, 0.724, molding);
      q.box(middle, y - 0.57, -0.019, width + 1.61, 0.203, 0.675, trim);
      q.box(middle, y - 0.917, -0.146, width + 1.171, 0.217, 0.476, trim);
      if (f.fine) {
        const count = 63;
        for (let j = 0; j < count; j++)
          q.box(
            left - 0.11 + ((width + 0.22) * j) / (count - 1),
            y - 1.142,
            -0.215,
            0.132,
            0.248,
            0.265,
            molding,
          );
      }
      whiteRail(f, q, left, right, -0.419, y);
    }
    for (const s of [-1, 1]) {
      const x = s < 0 ? left : right;
      const end = pivot(q, x, 0, Math.PI / 2);
      whiteRail(f, end, i === 0 ? 0.912 : 0.41, s < 0 ? 4.827 : 2.94, 0, y);
      if (i === 2) post(q, x, -0.447, y, 3.658);
      else column(q, x, i === 0 ? -0.968 : -0.49, y, levels[i + 1] - y - 1.647, f.fine);
    }
  }
  post(q, 8.633, -0.43, levels[1], 3.465);
  post(q, 10.054, -0.426, levels[2], 3.484);
  // The round porch light centred on the beam above the lower door.
  p.column(5.839, 10.276, 2.845, 0.508, 0.485, bronze);
  p.column(5.839, 10.18, 2.845, 0.449, 0.276, 0xffd693);
  p.column(5.839, 10.057, 2.845, 0.184, 0.156, bronze);
}

function houseDoor(f, p, i) {
  const sill = levels[i],
    x = 5.871;
  p.box(x, sill - 0.073, 0.115, 3.861, 7.693, 0.408, trim);
  p.box(x, sill + 0.054, 0.362, 3.247, 7.177, 0.205, 0x4a2a1d);
  p.box(x, sill + 0.124, 0.491, 2.933, 6.989, 0.141, wood);
  p.box(x, sill + 7.417, 0.245, 4.179, 0.223, 0.486, molding);
  p.box(x, sill, 0.454, 3.725, 0.189, 0.877, stone);
  p.glass(x, sill + 3.547, 0.571, 2.131, 3.065, 3, 0.911);
  p.box(x + 1.248, sill + 3.066, 0.614, 0.192, 0.794, 0.119, bronze);
  if (f.fine) {
    for (const z of [sill + 0.432, sill + 1.46, sill + 2.47]) {
      p.box(x, z, 0.575, 2.529, 0.873, 0.099, 0x63311f);
      p.box(x, z + 0.143, 0.64, 2.29, 0.579, 0.112, oak);
    }
    p.column(x + 1.251, sill + 3.174, 0.744, 0.185, 0.104, 0xd6ae67);
    for (const s of [-1, 1]) p.box(x + s * 1.113, sill + 3.428, 0.608, 0.108, 3.261, 0.124, oak);
  }
  light(f, p, 1.896, 8.041 + i * 10.38, 2.347, 1.792, { frame: trim, kind: 0, bar: 0.145, z: 0.191 });
}
// These two points are the ends of the first length of City fence
// 4930. neighborhood-gates checks the entire line before removing
// the old pickets. Follow the slope of the walk, including the low end.
function palings(f, p) {
  const draw = p.object ?? p.form;
  const panel = (a, b, h, k, w) => {
    const ring = (t) => {
      const x = -14.743 + 18.087 * t,
        d = 9.498 + 0.802 * t,
        y = ground(f, x, d);
      return [
        [x, y + h, d - w],
        [x, y + h, d + w],
        [x, y + k, d + w],
        [x, y + k, d - w],
      ];
    };
    const A = ring(a),
      B = ring(b);
    for (let i = 0; i < 4; i++) {
      const j = (i + 1) % 4;
      draw([A[i], B[i], B[j], A[j]], 0, i === 0 ? molding : trim, i % 2 ? "wall" : "plan");
    }
    draw(A, 0, molding, "side");
    draw(B.reverse(), 0, trim, "side");
  };
  for (let j = 0; j <= 3; j++) {
    const a = 0.0081 + (0.9838 * j) / 3;
    panel(a - 0.008, a + 0.008, -0.319, 3.496, 0.162);
    panel(a - 0.0098, a + 0.0098, 3.475, 3.597, 0.193);
    if (j === 3) break;
    const b = a + 0.9838 / 3;
    panel(a, b, 0.246, 0.527, 0.108);
    panel(a, b, 3.013, 3.244, 0.123);
    const n = f.fine ? 17 : 11;
    for (let i = 0; i < n; i++) {
      const t = a + ((i + 0.5) * (b - a)) / n;
      panel(t - 0.0037, t + 0.0037, 0.516, 3.021, 0.074);
    }
  }
}

// The dense evergreen rises above the lower left rail. The 2021
// returns locate the crown, and the office view shows its outline.
function evergreen(f, p) {
  const x = -4.407,
    d = 7.84,
    foot = ground(f, x, d);
  const count = f.fine ? 23 : 11;
  const colors = [0x34452e, 0x3a4e30, 0x455433, 0x485b38, 0x535f38];
  const draw = p.object ?? p.form;
  const ring = (i, y, w, layer) => {
    if (!w) return [x, y, d];
    const a = (2 * Math.PI * i) / count + 0.187 * layer;
    const ox = Math.sin(3.196 * i + layer * 1.96),
      oz = Math.cos(26.26 * i - layer);
    return [
      x + Math.cos(a) * w * (1 + 0.106 * ox),
      y + 0.284 * oz,
      d + Math.sin(a) * Math.min(1.47 + Math.max(0, y - 4.3) * 0.29, 0.558 * w * (1 + 0.144 * ox)),
    ];
  };
  p.column(x, foot - 0.34, d, 0.571, 2.591, 0x504329);
  const layers = [
    [foot + 0.54, 2.69],
    [2.11, 4.03],
    [4.44, 4.655],
    [5.952, 3.376],
    [7.177, 2.059],
    [7.712, 0.79],
    [7.912, 0],
  ];
  for (let j = 1; j < layers.length; j++) {
    const [h, r] = layers[j - 1],
      [H, R] = layers[j];
    for (let i = 0; i < count; i++) {
      const a = ring(i, h, r, j - 1),
        b = ring((i + 1) % count, h, r, j - 1),
        c = ring(i, H, R, j),
        e = ring((i + 1) % count, H, R, j);
      draw(R ? [a, b, e, c] : [a, b, c], 0, colors[(2 * i + j + (j % 2) * 2) % 5], "plan");
      if (!f.fine) continue;
      for (let k = 0; k < 5; k++) {
        const u = 0.115 + k * 0.194,
          t = 0.49 + 0.45 * Math.sin(i * 1.7 + j * 1.123 + k * 2.1);
        const [X, Y, D] = a.map((v, l) => (1 - t) * (v * (1 - u) + b[l] * u) + t * (c[l] * (1 - u) + e[l] * u));
        const ex = X + 0.068 * (X - x),
          ed = D + 0.111 * (D - d);
        const l = 0.243 + 0.137 * Math.sin(j * 7 + i + k);
        draw(
          [
            [X, Y - 0.212, D],
            [ex + l * 0.82, Y + 0.123, ed - 0.071],
            [ex + 0.072, Y + l + 0.157, ed],
            [ex - l * 0.621, Y + 0.11, ed + 0.124],
          ],
          0,
          colors[(j + 2 * k + i) % 5],
          "plan",
        );
      }
    }
  }
}

function landingWall(f, p) {
  palings(f, p);
  evergreen(f, p);
  for (const u of [12.768, 14.921, 17.453]) shrub(f, p, u, 6.725, 2.386);
  gallery(f, p);
  for (let i = 0; i < 3; i++) houseDoor(f, p, i);
  if (f.fine) {
    p.box(1.918, 5.822, 0.087, 2.132, 0.698, 0.251, clapboard);
    letters(f, p, 1.919, 6.156, 0.233, 1.271, 0.634, "49", 0xc9ae80);
    p.box(3.579, 7.095, 0.185, 0.268, 0.461, 0.136, bronze);
  }
}

// Follow the current turn at each end of every plane. The returns
// meet at the angle bisector, including around the recessed entrance.
function course(f, p, left, right, profile) {
  const a = -Math.tan(((left - f.bearing) * Math.PI) / 360),
    b = Math.tan(((f.bearing - right) * Math.PI) / 360);
  const end = ([y, d], side) => [side ? f.w + b * d : a * d, y, d];
  // The two returns stop short of one another over the link.
  const stop = f.w > 16 && f.w < 17 && f.h > 33;
  const side = facing(f, 32.49, 0.1) ? 1 : 0;
  for (let j = 1; j < profile.length; j++) {
    const low = profile[j - 1],
      high = profile[j];
    p.form(
      [end(low, 0), end(low, 1), end(high, 1), end(high, 0)],
      0,
      high[2],
      Math.abs(low[1] - high[1]) > Math.abs(low[0] - high[0]) ? "plan" : "wall",
    );
    if (stop && high[0] > low[0] && high[1] > 0 && low[1] > 0) {
      const cap = [end(low, side), end(high, side), end([high[0], 0], side), end([low[0], 0], side)];
      p.form(side ? cap : cap.reverse(), 0, trim, "side");
    }
  }
}
function cornice(f, p, prev, next) {
  const h = 35.136;
  course(f, p, prev, next, [
    [32.362, -0.005],
    [32.362, 0.096, shadow],
    [32.747, 0.125, trim],
    [32.822, 0.211, molding],
    [33.198, 0.194, trim],
    [33.315, 0.295, molding],
    [34.842, 0.289, trim],
    [34.86, 0.886, molding],
    [35.008, 1.116, trim],
    [h, 1.166, stone],
    [h, -0.24, trim],
    [34.477, -0.24, slate],
  ]);
  const n = Math.max(2, Math.round(f.w / 1.57));
  if (!f.fine) return;
  for (let j = 0; j < n; j++) {
    const x = (f.w * (j + 0.5)) / n;
    p.box(x, 33.775, 0.379, 0.247, 1.092, 0.293, molding);
    p.box(x, 34.327, 0.523, 0.232, 0.512, 0.605, trim);
    p.box(x, 34.581, 0.747, 0.311, 0.264, 0.437, trim);
  }
}
function belt(f, p, left, right, y) {
  course(f, p, left, right, [
    [y - 2.071, -0.016],
    [y - 2.072, 0.085, molding],
    [y - 1.504, 0.096, trim],
    [y - 1.428, 0.171, trim],
    [y - 1.36, 0.188, molding],
    [y - 0.611, 0.177, trim],
    [y - 0.546, 0.327, molding],
    [y - 0.432, 0.36, trim],
    [y - 0.267, 0.458, trim],
    [y - 0.182, 0.433, molding],
    [y - 0.139, -0.016, slate],
  ]);
  if (f.fine) {
    const n = Math.round(f.w / 0.342);
    for (let j = 0; j < n; j++) p.box((f.w * (j + 0.5)) / n, y - 1.193, 0.141, 0.175, 0.252, 0.205, molding);
  }
}

function sash(f, p, x, y, w, h, fan = false) {
  light(f, p, x, y, w, h, {
    rows: 2,
    split: 0.474,
    kind: 0,
    bar: 0.131,
    frame: molding,
    z: 0.183,
    seed: (x * 0.214 + y * 0.512) % 1,
  });
  for (const s of [-1, 1]) {
    p.box(x + s * (w / 2 + 0.214), y - 0.35, 0.115, 0.326, h + 0.648, 0.299, trim);
    p.box(x, y + (s < 0 ? -0.334 : h + 0.063), 0.153, w + 0.818, 0.282, 0.32, trim);
  }
  if (!f.fine) return;
  p.box(x, y - 0.333, 0.279, w + 0.823, 0.091, 0.492, molding);
  if (!fan) return;
  p.box(x + 0.013, y + 0.013, 0.607, w - 0.104, 1.373, 1.358, molding);
  p.box(x, y + 0.156, 1.306, w - 0.354, 1.09, 0.084, shadow);
  for (let j = 0; j < 8; j++) p.box(x, y + 0.203 + j * 0.124, 1.356, w - 0.403, 0.039, 0.077, stone);
}
// Two street bays, each with a narrow diagonal light. The closer bay
// partly hides the left-hand window behind the large front evergreen.
function bay(f, p, prev, next, x, w, side) {
  cornice(f, p, prev, next);
  for (const y of levels.slice(1)) belt(f, p, prev, next, y);
  for (const [j, bottom] of [4.357, 14.968, 25.358].entries()) {
    sash(f, p, x, bottom, w, j === 2 ? 4.837 : 5.183, side && (j === 0 || (j === 1 && next < 50)));
  }
  for (const u of [0.058, f.w - 0.058]) p.box(u, 0.27, 0.013, 0.124, 32.187, 0.097, clapboard);
  p.box(f.w / 2, -2.158, 0.054, f.w, 4.038, 0.202, 0x98938b);
  p.box(f.w / 2, 1.862, 0.105, f.w + 0.035, 0.209, 0.298, molding);
}
function recess(f, p, left) {
  cornice(f, p, left ? 122.49 : 127.31, left ? 127.31 : 122.49);
  for (const [i, y] of [4.624, 15.256, 25.637].entries()) {
    sash(f, p, left ? 2.211 : 2.044, y, left ? 1.737 : 2.267, 4.769);
  }
}

// Two pale openings in the flat roof and four rectangles in the
// shingles repeat in both overhead views. The fan beyond the wide
// skylight is already in commercial-roofs. Leave its mount clear.
function roofs(f, p) {
  if (!f.roof?.length) return;
  const q = pivot(p, -4.00842, 7.30061, turn);
  const top = roofAt(f),
    height = (x, y) => {
      const [a, d] = q.point(x, -y);
      return top(a, -d);
    };
  // If the survey changes, don't hang a terrace on the original slope.
  if (Math.abs(height(9.6, 51.5) - terrace) > 0.025) return;
  roofLight(f, q, height, 8.21, 25.319, 6.277, 4.435, 0xbbc6cb);
  roofLight(f, q, height, 22.876, 36.825, 2.724, 2.927, 0x9aa9b0);
  roofLight(f, q, height, 24.758, 65.463, 3.045, 2.164, 0x59646c);
  for (const [x, w] of [
    [-0.381, 2.182],
    [4.751, 2.241],
    [17.817, 3.413],
  ])
    roofLight(f, q, height, x, 86.229, w, 2.063, 0x5e686e);

  if (f.fine) {
    for (let j = -1; j <= 1; j++) q.box(8.21 + j * 1.483, 34.751, -25.319, 0.088, 0.103, 4.19, stone);
    q.box(8.21, 34.753, -25.319, 6.064, 0.122, 0.088, molding);
  }
  const flank = pivot(q, 5.648, 0, Math.PI / 2);
  whiteRail(f, flank, 46.544, 56.614, 0, terrace + 0.093);
  for (const y of [46.539, 51.578, 56.58]) post(q, 5.648, -y, terrace, 3.631);
  q.box(10.345, terrace - 0.007, -50.581, 9.822, 0.102, 12.248, 0x876858);
  if (f.fine) {
    for (let n = 0; n < 26; n++)
      q.box(10.344, terrace + 0.088, -44.761 - n * 0.466, 9.717, 0.018, 0.021, shadow);
  }
}

// The deck on the parking side runs from the bay wall onto the
// connector. Returns near its outside edge sit close to the grade.
// Its individual boards and the positions of the doors are inferred.
function sideStep(f, p) {
  const a = -8.524,
    b = 9.872,
    w = b - a,
    x = (a + b) * 0.5;
  const y = Math.max(ground(f, a, 4.05), ground(f, b, 4.05)) + 0.23;
  p.box(x, y - 0.798, 2.126, w, 0.713, 4.342, 0x665049);
  p.box(x, y - 0.134, 2.133, w + 0.051, 0.134, 4.421, 0x92715e);
  for (let j = 0; j < 3; j++) {
    const u = j === 0 ? a + 0.149 : j === 1 ? x : b - 0.149;
    p.box(u, y - 0.22, 4.152, 0.289, 2.789, 0.283, molding);
  }
  for (const h of [0.236, 2.326]) p.box(x, y + h, 4.152, w, 0.136, 0.194, trim);
  if (f.fine) {
    for (let j = 1; j < 49; j++) p.box(a + (w * j) / 49, y + 0.353, 4.152, 0.068, 1.984, 0.071, trim);
    for (let j = 1; j <= 8; j++) p.box(x, y - 0.016, 0.443 * j, w - 0.074, 0.024, 0.027, 0x64493f);
  }
  panel(p, 4.018, y);
}

function panel(p, x, y) {
  p.box(x, y - 0.008, 0.078, 3.59, 7.505, 0.32, trim);
  p.box(x, y + 0.067, 0.23, 3.034, 7.029, 0.162, shadow);
  p.box(x, y + 0.144, 0.301, 2.817, 6.863, 0.096, 0x765342);
  for (const h of [1.006, 3.783]) {
    p.box(x, y + h, 0.366, 2.148, 2.065, 0.082, 0x906b50);
    p.box(x, y + h + 0.134, 0.413, 1.881, 1.777, 0.045, 0x70503d);
  }
  p.column(x + 1.047, y + 3.253, 0.512, 0.21, 0.239, bronze);
}

function upright(f, p, centers, heights, w = 2.55, h = 4.613) {
  for (const y of heights) for (const x of centers) sash(f, p, x, y, w, h);
}
function baseboard(f, p) {
  p.box(f.w / 2, -1.96, 0.015, f.w, 3.577, 0.181, 0x918984);
  p.box(f.w / 2, 1.542, 0.116, f.w, 0.167, 0.245, molding);
}
function frontReturn(f, p, from, to, centers, width) {
  baseboard(f, p);
  cornice(f, p, from, to);
  for (const y of levels.slice(1)) belt(f, p, from, to, y);
  upright(f, p, centers, [4.435, 15.017, 25.47], width, 4.644);
}
function gable(f, p, peak, left, right, center) {
  const end = f.w;
  for (const [offset, w, d, tint] of [
    [-0.294, 0.405, 0.281, trim],
    [0.042, 0.142, 0.404, molding],
  ]) {
    rail(p, -0.046, left + offset, peak, 36.193 + offset, 0.092, w, d, tint);
    rail(p, peak, 36.193 + offset, end + 0.044, right + offset, 0.092, w, d, tint);
  }
  upright(f, p, [center], [27.128], 2.642, 4.019);
}
function crossWing(f, p) {
  // Narrow strips in the court get trim only. No guessed service
  // entrance through the close boundary at the foot of the rear wall.
  baseboard(f, p);
  if (facing(f, 302.49, 0.2)) {
    if (f.w < 4) return;
    upright(f, p, [3.562, 10.178, 16.454, 31.954], [3.318, 14.198]);
    sash(f, p, 24.765, 14.198, 2.681, 4.713);
    // The 6.8 foot City porch ends short of the rear fence. Low
    // returns above it resolve a shallow projecting hood at 10.55.
    for (const x of [21.667, 27.517]) {
      const g = ground(f, x, 0.859);
      p.box(x, g - 0.246, 0.857, 0.231, 10.719 - g, 0.222, molding);
    }
    p.box(24.593, 10.119, 0.522, 6.857, 0.393, 1.313, trim);
    p.box(24.593, 10.488, 0.55, 6.932, 0.114, 1.395, slate);
    p.box(24.593, -1.064, 0.519, 6.731, 1.842, 1.173, stone);
    sash(f, p, 24.595, 3.519, 2.592, 4.621);
    p.box(f.w / 2, 25.884, 0.091, f.w, 0.417, 0.268, trim);
    p.box(f.w / 2, 26.226, 0.237, f.w, 0.115, 0.542, slate);
  } else if (facing(f, 122.49, 0.2)) {
    upright(f, p, [3.52, 8.494], [3.798, 14.66]);
    rail(p, 0, 28.046, f.w, 28.447, 0.119, 0.337, 0.39, trim);
  } else if (facing(f, 32.304, 0.074)) {
    sideStep(f, p);
    upright(f, p, [10.98, 15.276, 21.525], [4.839], 2.124);
    upright(f, p, [4.013, 10.98, 15.276, 21.525], [14.559, 24.177], 2.332, 4.356);
    // Carry the same pitch out across the eaves. A row of level
    // boards leaves daylight between the wall and the gutter.
    const corner = (x, d, under = 0) => [x, 30.523 + (0.388 * x) / f.w - 0.557 * d + 0.03 - under, d];
    const edge = (d, h) => [corner(0, d, h), corner(f.w, d, h)];
    const strip = (a, b, col) => p.form([...a, ...b.reverse()], 0, col, "plan");
    strip(edge(-0.082, 0), edge(1.93, 0), 0x615e5e);
    strip(edge(1.93, 0.266), edge(-0.082, 0.266), molding);
    for (const x of [0, f.w]) {
      const cap = [corner(x, -0.082), corner(x, 1.93), corner(x, 1.93, 0.266), corner(x, -0.082, 0.266)];
      p.form(x ? cap : cap.reverse(), 0, trim, "side");
    }
    rail(p, 0, 29.331, f.w, 29.719, 1.937, 0.342, 0.264, trim);
    if (f.fine) {
      const u = f.w - 0.457;
      const bottom = ground(f, u, 0.221) + 0.157;
      p.column(u, bottom, 0.221, 0.248, 28.576 - bottom, 0x9f9990);
      const end = pivot(p, u, 0, -Math.PI / 2);
      rail(end, 0.221, 28.461, 1.937, 29.594, 0, 0.243, 0.224, molding);
    }
  } else if (facing(f, 32.5, 0.094)) {
    upright(f, p, [3.822, 9.225, 14.698], [4.813, 14.93]);
    gable(f, p, 8.198, 30.163, 26.273, 8.202);
  } else if (facing(f, 212.5, 0.2)) {
    if (f.w > 17) {
      upright(f, p, [5.321, 12.16], [3.094, 14.631]);
      gable(f, p, 10.227, 26.273, 28.177, 10.221);
    } else if (f.w > 12) {
      upright(f, p, [3.572, 11.69], [4.151, 14.833]);
      gable(f, p, 6.563, 28.59, 28.76, 6.563);
    } else {
      upright(f, p, [3.106, 6.884], [4.245, 14.581], 2.368);
      p.box(f.w / 2, 23.158, 0.149, f.w, 0.462, 0.307, trim);
    }
  }
}
function wings(f, p) {
  if (f.base > 20) {
    if (facing(f, 302.49, 0.22) && Math.abs(f.w - 9.8) < 0.01) {
      panel(p, 3.187, 0.108);
      sash(f, p, 7.319, 2.518, 2.419, 4.635);
    } else if (facing(f, 212.5, 0.22)) {
      upright(f, p, [2.874, 8.723], [2.43], 2.549);
    }
    return;
  }
  if (facing(f, 73.93, 0.2)) frontReturn(f, p, 32.5, 32.5, [2.832], 2.618);
  else if (facing(f, 350.98, 0.2)) frontReturn(f, p, 32.5, 32.49, [1.995], 2.062);
  else if (facing(f, 32.49, 0.091) && f.h > 33) {
    if (f.w < 7) frontReturn(f, p, 73.93, 350.98, [2.731], 2.648);
    else if (f.w < 13) frontReturn(f, p, 92.91, 73.93, [4.346, 8.394], 2.566);
    else frontReturn(f, p, 350.98, 302.49, [4.348, 11.955], 2.472);
  } else if (facing(f, 212.49, 0.2) && f.w > 30) {
    // Only the last ten feet open fully beyond the neighboring house.
    frontReturn(f, p, 302.49, 163.27, [f.w - 6.712], 2.396);
  } else if (facing(f, 302.49, 0.2) && f.h > 33) {
    frontReturn(f, p, 302.49, 212.49, [4.243, 10.67], 2.396);
  } else crossWing(f, p);
}

function exterior(f, p) {
  if (f.front) {
    landingWall(f, p);
    roofs(f, p);
    cornice(f, p, 87.18, 176.94);
  } else if (facing(f, 122.49, 0.17) && f.w < 7) {
    if (f.X < 755) bay(f, p, 163.27, 87.18, 3.132, 2.867, false);
    else bay(f, p, 176.94, 92.91, 3.722, 2.96, false);
  } else if (facing(f, 163.27, 0.17)) bay(f, p, 212.49, 122.49, 4.227, 2.687, true);
  else if (facing(f, 92.91, 0.17)) bay(f, p, 122.49, 32.5, 2.685, 2.141, true);
  else if (facing(f, 87.18, 0.19)) recess(f, p, true);
  else if (facing(f, 176.94, 0.19)) recess(f, p, false);
  else wings(f, p);
  return true;
}
