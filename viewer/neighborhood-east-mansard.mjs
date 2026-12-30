// 334 Broadway. The square entrance tower stands west of the paired
// attic sash. The 330 Broadway gable and the building behind it share
// this parcel, each with its own outline and address point.
import { signature } from "./homes/roof-levels.mjs";
import { site, facing, ink, brass } from "./neighborhood-east-joinery.mjs";
import { rail, archTrim, arched } from "./district-stonework.mjs";
import { pivot } from "./neighborhood-joinery.mjs";
import { light, flight, letters } from "./shopfronts/joinery.mjs";

const buff = 0xc3a990, dark = 0x413338, red = 0x733d36, umber = 0x5f4741;
const stone = 0x968578, sand = 0xd5bd9e, trim = 0x90745f;

export const mansard = {
  5452: site("488-1", "334 Broadway", "wood", buff, 3, 28.15, "residential", {
    sourceParcels: "[[12755,99.6374],[5569,0.3626]]", sourceDate: "2010-04-14", sourcePeak: 41.558, sourceHeight: 41.6,
    requiresTerrain: true, frontWidth: 9.1, minW: 2.1, minH: 3.8, section: true, upper: true,
    groundSection: true, roof: 0x605b58, displayShape: tower, streetView: [2640, -2959, 2623, -3005, 17.2],
    address: "334 Broadway",
    exteriorSource: {
      label: "Cambridge Historical Commission · 334 Broadway",
      url: "https://cdash.cambridgema.gov/s/cdash/item/10532",
    },
    exteriorNote: "The Historical Commission’s photographs show the entrance tower, paired round heads in the dormer, bracketed cornices and two different bays. The City steps and 2021 laser returns guide the entrance. The color, fine trim, rear openings and roof terrace are estimates. The parcel label also serves two other buildings.",
  }),
};

// The City roof model takes the outer ends of the cornice to the ground.
// The stair passes inside that outline. Pull the walls back below the
// measured eaves on a copy of this one shell. Two oblique views place
// the round-headed sash behind the lip of the gable, above the wall.
function tower(shape, { base }) {
  if (base !== 19.475788116455078 || signature(shape) !== 1730217303) return shape;
  const v = new Float32Array(295 * 3), start = 144 * 3;
  v.set(shape.vertices);
  const X = v[start], Y = v[start + 1], ground = v[start + 2] - base;
  const yaw = Math.atan2(v[427] - Y, v[426] - X);
  const u = Math.cos(yaw), w = Math.sin(yaw);
  function set(i, x, back, height) {
    const j = i * 3;
    v[j] = X + x * u - back * w;
    v[j + 1] = Y + x * w + back * u;
    if (height != null) v[j + 2] = base + height;
  }
  const left = 1.72, right = 10.82, wall = 6.34, plate = 25.38;
  for (const i of [144, 141]) set(i, left, 1.94);
  for (const i of [142, 143]) set(i, right, 1.94);
  for (const i of [145, 146, 152]) set(i, right, 12.026);
  for (const i of [147, 149]) set(i, left, 12.026);
  for (const i of [153, 203]) set(i, left, wall, ground);
  set(154, left, wall, plate);
  set(204, left, wall);
  for (const i of [155, 258]) set(i, left, 9.23, 33.67);
  set(187, -18.09, wall);
  set(189, -18.09, wall, plate);
  set(191, left, wall, plate);
  // The entrance facing the courtyard sits under a shallow hip. Leave
  // the canopy and move its two ground points behind the open railing.
  set(175, -13.71, 40.55);
  set(211, -13.77, 44.24);
  set(293, -13.71, 40.55, v[52 * 3 + 2] - base);
  set(294, -13.77, 44.239, v[75 * 3 + 2] - base);
  // The rear dormer starts a quarter inch above the top of the kneewall.
  // Snap both bottom corners to that edge behind the terrace doors.
  for (const [i, x] of [[23, 1.113], [25, -7.748]])
    set(i, x, 38.59, v[27 * 3 + 2] - base);
  // Join the single lower wall to the stepped underside. Keep the
  // existing gable peak, cheeks, slope and curved side dormers.
  const index = [];
  function keep(first, end) {
    index.push(...shape.index.subarray(first * 3, end * 3));
  }
  keep(0, 33);
  // Split the hip at the new wall head so the underside meets it.
  index.push(75,294,53, 294,54,53);
  keep(34, 125);
  index.push(154,141,204, 204,141,155);
  keep(126, 134);
  // The scan places both polygonal bays inside their eaves as well.
  // Each triple is a foot, a new wall head and an existing roof edge.
  function side(posts, height) {
    for (const [i, j, , x, y] of posts) {
      if (x == null) continue;
      set(i, x, y);
      set(j, x, y, height);
    }
    for (let i = 1; i < posts.length; i++) {
      const [a, b, c] = posts[i - 1], [d, e, g] = posts[i];
      index.push(a,d,e, a,e,b, b,e,g, b,g,c);
    }
  }
  side([
    [165,287,164,11.12,12.026], [169,288,46,11.12,27.79],
    [205,289,47,14.94,30.04], [206,290,49,14.94,35.31],
    [168,291,50,11.12,37.48], [167,292,166,11.12,41.11],
  ], 25.33);
  index.push(145,165,287, 145,287,152, 152,287,164);
  keep(139, 140);
  keep(141, 144);
  index.push(167,159,156, 167,156,292, 292,156,166);
  keep(145, 146);
  keep(147, 152);
  index.push(175,176,52, 175,52,293, 176,282,52, 282,177,52);
  keep(154, 159);
  side([
    [176,282,177,-18.09,40.55], [179,283,180,-18.09,37.32],
    [181,284,182,-21.993,33.92], [183,285,184,-21.993,26.79],
    [185,286,186,-18.09,23.24], [187,189,188],
  ], plate);
  index.push(187,203,191, 187,191,189,
    189,191,200, 189,200,192, 189,192,190, 189,190,188,
    191,201,200, 191,204,201);
  keep(173, 176);
  // Leave the original five outer corners for the overhanging roof.
  const lip = [192, 200, 196, 197, 193];
  for (const [j, i] of lip.entries()) {
    const k = (j + 1) % lip.length;
    const x = [-12.24, -2.08, -2.08, -7.09, -12.24][j];
    set(277 + j, x, 6.47, j < 2 ? 27.9 : v[i * 3 + 2] - base);
    index.push(i, lip[k], 277 + k, i, 277 + k, 277 + j);
  }
  index.push(277,278,279, 277,279,281, 279,280,281);
  keep(179, 181);
  keep(191, 197);
  index.push(163,211,294, 75,163,294, 294,175,293, 294,211,175,
    52,54,294, 52,294,293);
  keep(201, shape.index.length / 3);
  return { ...shape, vertices: v, index: new Uint32Array(index) };
}

// The lower woodwork has short stepped caps and projecting sills. The
// upper sash is shorter and the two leaves in the dormer have round heads.
function sash(f, p, x, y, w, h, round = 0, hood = false) {
  light(f, p, x, y, w, h, { frame: red, cols: w > 2.45 ? 2 : 1, rows: 2, kind: 0, bar: 0.089, z: 0.213 });
  const head = y + h, r = w / 2, width = w + 0.84;
  if (round) {
    arched(p, x, head, 0.206, r, round, head - 0.028, ink);
    archTrim(p, x, head, 0.241, r, round, 0.14, red);
    archTrim(p, x, head, 0.277, r + 0.14, round + 0.14, 0.26, trim);
    if (f.fine) archTrim(p, x, head, 0.292, r + 0.4, round + 0.4, 0.077, umber);
  }
  if (!f.fine && f.dist > 290) return;
  for (const s of [-1, 1]) {
    p.box(x + s * (r + 0.274), y - 0.06, 0.14, 0.244, h + 0.084, 0.27, trim);
    if (f.fine) {
      p.box(x + s * (r + 0.395), y - 0.074, 0.248, 0.092, h + 0.121, 0.142, umber);
      p.box(x + s * (r + 0.138), y - 0.53, 0.172, 0.31, 0.37, 0.42, umber);
    }
  }
  p.box(x, y - 0.21, 0.24, width + 0.16, 0.21, 0.615, umber);
  if (round) return;
  p.box(x, head + 0.034, 0.147, width, 0.32, 0.334, trim);
  if (hood) {
    p.box(x, head + 0.344, 0.222, width + 0.4, 0.283, 0.507, umber);
    p.box(x, head + 0.627, 0.326, width + 0.92, 0.18, 0.76, dark);
    if (f.fine) p.box(x, head + 0.524, 0.312, width + 0.62, 0.11, 0.672, trim);
  }
}

function foundation(p, w, h) {
  p.box(w / 2, -0.73, 0.042, w, h + 0.766, 0.138, stone);
  p.box(w / 2, h, 0.123, w + 0.122, 0.229, 0.332, trim);
}

function quoin(f, p, right) {
  if (!f.fine && f.dist > 250) return;
  for (let i = 0; i < 21; i++) {
    const w = i % 2 === 0 ? 1.83 : 1.39;
    const x = right ? f.w - w / 2 : w / 2;
    p.box(x, 3.38 + i * 1.031, 0.056, w, 0.984, 0.196, trim);
  }
}

function course(p, x, y, w, d) {
  p.box(x, y, 0.28 * d, w, 0.306, 0.612 * d, umber);
  p.box(x, y + 0.3, 0.39 * d, w + 0.11, 0.406, 0.846 * d, trim);
  p.box(x, y + 0.703, 0.458 * d, w + 0.253, 0.182, d, dark);
}

function bracket(p, x, y, d) {
  const plane = pivot(p, x, 0, -Math.PI / 2);
  p.box(x, y - 1.74, 0.23, 0.33, 1.84, 0.55, umber);
  p.box(x, y - 0.24, 0.38 * d, 0.44, 0.318, 0.84 * d, trim);
  rail(plane, 0.28, y - 1.48, 0.69 * d, y - 0.17, 0, 0.263, 0.304, trim);
  for (const z of [0.413, d * 0.6])
    p.box(x, y - (z < 0.5 ? 1.68 : 0.606), z, 0.364, 0.328, 0.377, sand);
}

function pediment(p, x, y, d, r, h) {
  p.form([[x-r,y], [x+r,y], [x,y+h]], d, sand);
  for (const side of [-1, 1]) {
    rail(p, x, y + h, x + side * r, y, d + 0.021, 0.191, 0.307, dark);
    rail(p, x, y + 0.68 * h, x + side * 0.69 * r, y, d + 0.038, 0.079, 0.147, trim);
  }
  p.box(x, y - 0.098, d * 0.5, r * 2 + 0.304, 0.174, d + 0.42, umber);
}

// The walk passes between two separate mapped fences. The short
// return on the right is iron too. Follow 1652 for its full 6.44 feet.
function approach(f, p) {
  p.apron([[0.96,5.26], [8.18,5.26], [7.15,10.34], [7.15,11.44], [1.35,11.48], [1.35,10.4]], 0xcfc3af);
  const railing = pivot(p, 7.505, 10.35, 0.00692);
  const grade = f.rise?.(10.72, 10.33) ?? 0;
  const iron = 0x34383a;
  for (const [x, z] of [[1.02,10.4], [7.51,10.35]]) {
    const y = f.rise?.(x, z) ?? 0;
    p.box(x, y - 0.24, z, 0.76, 2.98, 0.726, stone);
    p.box(x, y + 2.705, z, 0.91, 0.254, 0.858, trim);
  }
  railing.box(3.22, grade - 0.29, 0, 6.45, 0.78, 0.54, stone);
  for (const y of [0.65, 2.34]) railing.box(3.22, grade + y, 0, 6.45, 0.09, 0.128, iron);
  const count = f.fine ? 15 : 5;
  for (let i = 1; i <= count; i++) {
    const x = 6.441 * i / count;
    railing.box(x, grade + 0.44, 0, 0.074, 2.13, 0.076, iron);
    if (i % 2 && f.fine) archTrim(railing, x - 0.215, grade + 2.52, 0, 0.183, 0.26, 0.064, iron);
  }
}

function towerDoor(f, p, x) {
  const floor = 3.84, transom = 10.89;
  approach(f, p);
  p.box(x, -0.21, 0.314, 7.85, floor + 0.21, 0.77, stone);
  flight(f, p, x, 7.22, floor, 5.4, 5, stone, 0.69, [x - 3.25, x + 3.25]);
  // There is a single paneled door inside the much wider segmental arch.
  arched(p, x, transom, 0.147, 3.07, 1.41, floor, dark);
  archTrim(p, x, transom, 0.274, 3.07, 1.41, 0.247, trim);
  archTrim(p, x, transom, 0.31, 3.32, 1.66, 0.107, umber);
  p.box(x, floor, 0.211, 3.33, transom - floor, 0.1, red);
  p.box(x, transom - 0.1, 0.21, 6.36, 0.216, 0.28, trim);
  for (const side of [-1, 1]) {
    const u = x + side * 2.28;
    light(f, p, u, floor + 2.1, 0.81, 4.79, { rows: 4, frame: umber, kind: 0, z: 0.25, bar: 0.053 });
    p.box(u, floor, 0.196, 1.1, 2.08, 0.23, trim);
    for (const edge of [1.79, 2.94]) p.box(x + side * edge, floor, 0.254, 0.218, 7.02, 0.248, sand);
    const post = x + side * 3.77;
    p.box(post, floor - 0.56, 0.194, 0.76, 9.94, 0.55, trim);
    p.box(post, floor - 0.64, 0.279, 1.04, 2.14, 0.73, buff);
    p.box(post, floor + 1.5, 0.315, 1.15, 0.265, 0.83, umber);
    // Both stone stringers follow the rake of the flight down to a
    // square newel. Carry the base into the sloping ground at each end.
    const edge = pivot(p, x + side * 3.75, 0, -Math.PI / 2);
    const ground = Math.min(0, f.rise?.(post, 5.3) ?? 0) - 0.28;
    edge.box(0.926, ground, 0, 1.712, 3.575 - ground, 0.593, stone);
    rail(edge, 1.45, 3.397, 4.91, 1.31, 0, 0.475, 0.55, stone);
    for (const z of [-0.25, 0.25])
      edge.form([[1.45,ground],[4.98,ground],[4.98,1.27],[1.45,3.41]], z, stone);
    edge.box(5.075, ground, 0, 0.875, 1.63 - ground, 0.66, stone);
    if (!f.fine) continue;
    for (const [y, h] of [[4.27,1.88], [6.48,3.09], [9.88,0.6]]) {
      const center = x + side * 0.741;
      p.box(center, y, 0.272, 1.249, h, 0.071, dark);
      p.box(center, y + 0.092, 0.301, 1.061, h - 0.184, 0.054, 0x864943);
    }
  }
  if (!f.fine) return;
  for (let j = 1; j < 8; j++) {
    const t = j * Math.PI / 8;
    rail(p, x, transom, x + 3 * Math.cos(t), transom + 1.41 * Math.sin(t), 0.206, 0.067, 0.11, trim);
  }
  p.box(x + 1.392, 6.58, 0.35, 0.19, 0.44, 0.15, brass);
  letters(f, p, x, 11.68, 0.341, 1.271, 0.476, "334", brass, dark);
}

// Draw each corner once. The two shelves cross the full width of
// the entrance and turn the corner only to the connecting wall.
function squareTower(f, p) {
  const front = f.front, left = f.w < 5, w = f.w;
  const x = front ? 4.58 : left ? 2.32 : 2.19;
  const span = front || left ? w : 4.62;
  foundation(p, w, 3.18);
  for (const y of [14.02, 25.44, 36.9]) {
    const d = y === 25.44 && front ? 2.92 : y === 14.02 ? 1.33 : 1.93;
    const run = y > 24 ? w : span;
    course(p, run / 2, y, front ? w + 2 * d - 0.26 : run, d);
    if (!f.fine) continue;
    const r = left ? [w - 0.53] : [0.53, run - 0.53];
    if (y > 35 && !left) r.push(w / 3, w * 2 / 3);
    for (const at of r) bracket(p, at, y, d);
  }
  for (const at of [0.21, w - 0.21])
    p.box(at, 3.35, 0.132, 0.421, 33.55, 0.347, trim);
  if (front) towerDoor(f, p, x);
  else {
    const at = left ? w / 2 : 2.19;
    sash(f, p, at, 5.02, 1.93, 5.96, 1.12);
    p.box(at, 4.36, 0.196, 3.3, 0.42, 0.64, trim);
    if (!left) {
      p.box(4.41, 3.32, 0.157, 0.5, 21.94, 0.39, trim);
      for (let i = 0; i < 21 && f.fine; i++) {
        const wide = i % 2 === 0 ? 1.56 : 1.15;
        p.box(4.66 + wide / 2, 3.4 + i * 1.028, 0.055, wide, 0.978, 0.179, sand);
      }
    }
  }
  sash(f, p, x, 17.16, front ? 2.8 : 2.13, 5.36, 0, front);
  sash(f, p, front ? x : left ? 1.64 : 4.47, front ? 28.11 : 28.63,
    front ? 2.69 : 2.08, front ? 4.92 : 4.24, front ? 0 : 1.07);
  if (front) {
    pediment(p, x, 33.81, 0.388, 2.77, 1.19);
    p.box(x, 26.33, 1.305, w + 0.38, 0.26, 3.02, stone);
    p.box(x, 26.59, 2.68, w + 0.45, 0.31, 0.36, umber);
    for (const s of [-1,1])
      p.box(x + 4.49 * s, 26.59, 1.239, 0.36, 0.31, 2.531, umber);
  }
  if (left) return;
  p.box(w / 2, 35.67, 0.168, w, 0.17, 0.431, umber);
  p.box(w / 2, 37.785, 0.675, w + 0.39, 0.232, 1.631, dark);
  const center = front ? x : 4.41;
  pediment(p, center, 38.02, 1.32, 3.04, 1.82);
  if (f.fine) {
    for (const side of [-1, 1]) {
      p.box(center + side * 1.2, 38.15, 1.349, 0.57, 0.35, 0.114, red);
      for (const gap of [2.58, 3.63])
        p.box(center + gap * side, 38.47, front ? 0.598 : 0.33, 0.53, 0.53, 0.12, umber, Math.PI / 4);
    }
    p.box(center, 38.42, 1.366, 0.494, 0.494, 0.116, trim, Math.PI / 4);
  }
}

function gable(f, p) {
  const a = 3.4, b = 5.79, x = (a + b) / 2;
  const spring = 4.88;
  for (const at of [a, b]) {
    sash(f, p, at, 0.746, 1.35, spring - 0.746, 0.732);
    archTrim(p, at, spring, 0.339, 1.09, 1.228, 0.144, dark);
  }
  for (const side of [-1,1]) {
    rail(p, x, 7.475, x + side * 1.32, 6.166, 0.37, 0.189, 0.144, umber);
    p.box(x + side * 2.36, 3.97, 0.277, 0.17, 0.924, 0.229, umber);
  }
  p.box(x, 5.8, 0.246, 0.443, 0.443, 0.203, umber, Math.PI / 4);
  p.box(x, 0.47, 0.275, 5.118, 0.201, 0.679, umber);
  // The curved roof sweeps up to the outer lip of this projecting gable.
  for (const [end, h] of [[0,7.32], [f.w,6.92]]) {
    rail(p, 5.15, 9.91, end, h, 2.17, 0.353, 0.473, dark);
    rail(p, 5.15, 9.61, end, h - 0.32, 2.052, 0.288, 0.425, trim);
    p.box(end, 0, 2.142, 0.33, h + 0.06, 0.472, umber);
  }
}

function street(f, p) {
  const w = f.w;
  foundation(p, w, 3.14);
  quoin(f, p, false);
  for (const x of [6.18, 14.83]) {
    sash(f, p, x, 5.71, 2.874, 6.26, 0, true);
    sash(f, p, x - 0.048, 17.32, 2.808, 5.48, 0, true);
  }
  course(p, w / 2 - 1.01, 24.5, w + 2.17, 2.23);
  if (!f.fine) return;
  for (let i = 0; i < 19; i++)
    p.box(i * 1.042 + 0.506, 24.31, 0.51, 0.186, 0.213, 1.218, umber);
  p.box(0.01, -0.33, 0.24, 0.171, 24.81, 0.18, 0x72432f);
}

function bays(f, p) {
  const w = f.w;
  const x = w / 2 - (facing(f, 70) ? 0.724 : facing(f, 118) ? 0.35 : 0);
  foundation(p, w, 3.14);
  if (w < 4) return;
  const end = w > 6;
  const width = end ? 3.35 : w > 4.9 ? 2.82 : 2.36;
  // The side light on the splayed return is narrower. Both floors
  // share a centerline, with a continuous bracketed course between.
  sash(f, p, x, 5.64, width, 6.3);
  sash(f, p, x, 17.18, width, 5.51);
  course(p, w / 2, 13.91, w + 0.26, 0.847);
  course(p, w / 2, 24.46, w + 1, 2.21);
  if (f.fine) for (let i = 0; i < 6; i++) {
    p.box(w * (i + 0.5) / 6, 13.7, 0.259, 0.167, 0.237, 0.64, dark);
    p.box(w * (i + 0.5) / 6, 24.2, 0.523, 0.177, 0.298, 1.36, umber);
  }
  if (end || facing(f, 167)) {
    light(f, p, x, 1.28, Math.min(w - 1.19, 3.5), 1.49,
      { frame: red, cols: 2, rows: 1, kind: 0, sill: sand, z: 0.293 });
  }
}

function flank(f, p) {
  const left = facing(f, 118), w = f.w;
  foundation(p, w, 3.14);
  if (left) quoin(f, p, true);
  const x = left ? 7.64 : 7.48;
  sash(f, p, x, 5.64, 2.76, 6.3, 0, true);
  sash(f, p, left ? 8.48 : 13.28, 17.18, 2.78, 5.51);
  course(p, w / 2, 24.49, w + (left ? 3.76 : 2.25), 2.36);
  if (f.fine) {
    for (let i = 0; i < 16; i++) p.box((i + 0.5) * w / 16, 24.18, 0.51, 0.19, 0.318, 1.291, umber);
    p.box(left ? 0.25 : w - 0.21, -0.47, 0.23, 0.151, 25.06, 0.155, umber);
  }
}

function dormer(f, p) {
  const x = f.w / 2, w = Math.min(2.66, f.w - 0.85);
  const h = Math.min(4.28, f.h - 0.88);
  sash(f, p, x, 0.48, w, h);
  const edge = f.h - 0.078;
  // The City cheeks end in straight chords. Close the segment above
  // the head and carry the curved coping back over both cheeks.
  arched(p, x, edge, 0.233, x + 0.133, 0.615, edge - 0.12, umber);
  const radius = x + 0.191;
  let a = x + radius, b = edge;
  for (let i = 1; i <= 12; i++) {
    const angle = Math.PI * i / 12;
    const c = x + radius * Math.cos(angle), d = edge + 0.638 * Math.sin(angle);
    rail(p, a, b, c, d, 0.031, 0.203, 0.685, umber);
    a = c;
    b = d;
  }
  archTrim(p, x, edge, 0.391, x + 0.075, 0.531, 0.224, umber);
  if (f.fine) {
    archTrim(p, x, edge, 0.396, x + 0.297, 0.751, 0.136, trim);
    for (const u of [0.089, f.w - 0.089]) p.box(u, 0, 0.127, 0.185, edge, 0.354, sand);
  }
}

function guard(f, p, a, b, d, y, h) {
  p.box((a + b) / 2, y + h, d, b - a + 0.23, 0.126, 0.173, dark);
  p.box((a + b) / 2, y + 0.28, d, b - a, 0.108, 0.114, trim);
  const n = Math.ceil((b - a) / (f.fine ? 0.405 : 2.55));
  for (let i = 0; i <= n; i++) {
    const size = i % 8 && i !== n ? 0.07 : 0.142;
    p.box(a + i * (b - a) / n, y, d, size, h, size, dark);
  }
}

function terrace(f, p) {
  // The raised roof rectangle is already in the City mesh. Its outer
  // edge is visible on the aerial, its rail in the courtyard view.
  const x = f.w / 2;
  p.box(x, 0, 0.059, 5.26, 6.05, 0.209, umber);
  for (const a of [x - 1.26, x + 1.26])
    light(f, p, a, 0.83, 2.11, 4.94, { frame: red, rows: 2, kind: 0, z: 0.27 });
  guard(f, p, -6.41, 8.08, 11.97, 0, 2.47);
  for (const u of [-6.41, 8.08]) guard(f, pivot(p, u, 0, -Math.PI / 2), 0.19, 11.82, 0, 0, 2.47);
}

// A low return with a glazed door, porch screen and short lateral
// flight visible between the canted bay and the double windows.
function courtyard(f, p) {
  const x = f.w / 2;
  p.box(x, -0.56, 1.993, f.w, 2.106, 4.146, trim);
  p.box(x, 1.54, 2.014, f.w + 0.136, 0.172, 4.212, sand);
  p.box(x, 1.711, 0.116, 3.238, 8.1, 0.257, dark);
  for (const u of [x - 0.63, x + 0.63]) {
    light(f, p, u, 5.74, 0.79, 3.11, { frame: red, kind: 0, z: 0.31 });
    arched(p, u, 8.85, 0.324, 0.395, 0.442, 8.81, ink);
    p.box(u, 2.21, 0.266, 1.06, 3.1, 0.091, red);
  }
  for (const u of [0.074, f.w - 0.074]) p.box(u, 1.68, 3.85, 0.304, 10.207, 0.326, trim);
  p.box(x, 11.56, 3.99, f.w + 0.4, 0.511, 0.514, umber);
  p.box(x, 12.04, 3.99, f.w + 0.67, 0.18, 0.789, dark);
  guard(f, p, 0.23, f.w - 0.19, 3.86, 1.705, 2.54);
  if (!f.fine) return;
  for (let i = 0; i < 12; i++) p.box(0.265 + i * 0.29, 0.18, 4.088, 0.159, 1.206, 0.077, dark);
  for (let i = 0; i < 4; i++) p.box(x, 0.25 + i * 0.334, 4.129, f.w, 0.115, 0.102, trim);
}

function addition(f, p) {
  const w = f.w;
  p.box(w / 2, -0.34, 0.04, w, 1.422, 0.15, 0x855345);
  p.box(w / 2, 1.046, 0.136, w + 0.16, 0.21, 0.33, trim);
  p.box(w / 2, 24.61, 0.16, w + 0.42, 0.36, 0.541, dark);
  p.box(w / 2, 24.17, 0.13, w + 0.27, 0.469, 0.36, sand);
  const centers = facing(f, 117) ? [5.18] : [4.57, w - 4.79];
  for (const a of centers) {
    for (const s of [-1, 1]) {
      const x = a + 1.468 * s;
      light(f, p, x, 3.95, 2.583, 6.11, { frame: red, kind: 0, rows: 2 });
      light(f, p, x, 14.38, 2.583, 5.61, { frame: red, kind: 0, rows: 2 });
    }
    for (const [y, h] of [[3.95,6.11], [14.38,5.61]]) {
      p.box(a, y - 0.261, 0.211, 6.409, 0.264, 0.521, trim);
      p.box(a, y + h + 0.08, 0.158, 6.3, 0.292, 0.461, sand);
      for (const x of [a - 2.936, a, a + 2.936]) p.box(x, y, 0.161, 0.271, h + 0.106, 0.351, trim);
    }
  }
}

function attic(f, p) {
  if (facing(f, 28) && f.w > 10) gable(f, p);
  else if (f.base > 37) {
    if (facing(f, 299)) {
      p.box(f.w / 2, 3.82, -0.904, f.w + 0.39, 0.346, 2.337, stone);
      for (const x of [0.72, 2.62]) p.box(x, 4.144, -0.904, 0.851, 0.608, 0.831, dark);
    }
  } else if (facing(f, 208) && f.w > 8) terrace(f, p);
  else if (f.base > 27 && f.base < 29 && f.w > 2.7) dormer(f, p);
}

export function drawMansard(f, p) {
  if (f.base) attic(f, p);
  else if (f.h > 36) squareTower(f, p);
  else if (facing(f, 28)) street(f, p);
  else if (f.h < 13) {
    if (facing(f, 117)) courtyard(f, p);
    else if (f.w > 4.2) {
      const x = f.w + 1.94;
      flight(f, p, x, 3.51, 1.71, 2.83, 3, stone, 0, [x - 1.59, x + 1.59]);
    }
  } else if (f.h < 25) addition(f, p);
  else if (f.w > 12) flank(f, p);
  else bays(f, p);
  return true;
}
