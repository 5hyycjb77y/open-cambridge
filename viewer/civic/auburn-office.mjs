// The lower, three-band block turns the corner in front of Needham.
// The City splits the north elevation at the edge of the parking deck.
// Heights refer to the shared survey datum, including on that upper face.
import { arcade, wallSections } from "../shopfronts/arcade.mjs";
import { pivot } from "../neighborhood-joinery.mjs";
import { glazing } from "./glazing.mjs";
import { northWalk } from "./auburn-lawn.mjs";

const brick = 0x854536,
  bronze = 0x42342e,
  white = 0xf1eee2,
  silver = 0xb2b5b0,
  pier = 0xbcb4a4,
  shade = 0x665d52,
  charcoal = 0x333d41,
  red = 0x87382c;

const intervals = [
  [38.24, 43.76],
  [48.25, 53.51],
  [58.04, 63.37],
];
function bands(f, p, left, pitch, count, cut) {
  f.tone = brick;
  for (const [lo, hi] of intervals) {
    for (let i = 0; i < count; i++) {
      const cx = left + (i + 0.5) * pitch;
      glazing(f, p, cx, lo - f.base, pitch - cut, hi - lo, {
        cols: 4,
        z: 0.128,
        tint: bronze,
        bar: 0.119,
        kind: 5,
      });
      if (f.dist < 292) p.box(cx, lo - f.base - 0.178, 0.196, pitch - cut + 0.396, 0.121, 0.445, bronze);
    }
  }
  p.box(f.w / 2, f.h - 0.256, 0.017, f.w + 0.33, 0.279, 0.71, silver);
}

// Beams sit on square, stepped heads. The narrower white piers can
// be seen clear through to the brick return beside the main drive.
function support(f, p, x, z, ground) {
  const g = ground - f.base;
  p.box(x, g - 0.276, z, 1.626, 30.287 - ground, 1.707, pier);
  p.box(x, 29.933 - f.base, z, 2.341, 3.301, 2.834, pier);
  p.box(x, 32.787 - f.base, z - 10.05, 1.845, 1.572, 22.313, shade);
  if (f.dist < 286) {
    p.box(x - 0.603, g - 0.122, z + 0.845, 0.294, 30.1 - ground, 0.054, 0xe6decd);
    p.box(x, 29.568 - f.base, z, 2.033, 0.439, 2.314, 0xa19b8d);
  }
}

function north(f, p, east) {
  // The north face steps back twice. A deeper opening at the west
  // corner leaves the passage to the Needham doors in daylight.
  const pitch = 25.021,
    left = east ? 0.792 : 1.374;
  const n = east ? 6 : 4;
  bands(f, p, left, pitch, n, 2.516);
  f.recess = arcade(
    f,
    33.137,
    east
      ? [[-Infinity, Infinity, 23.43]]
      : [
          [-Infinity, 23.87, 23.43],
          [23.87, 96.49, 17.88],
          [96.49, Infinity, null],
        ],
  );
  const wide = east ? f.w + 0.09 : 96.52;
  p.box(wide / 2, 33.11 - f.base, -11.78, wide, 0.488, 23.594, 0x8b8376);
  p.box(f.w / 2, 33.08 - f.base, -0.537, f.w, 0.273, 1.113, 0x633829);
  const lobby = f.rise ? 15.24 : 0.59;
  for (let j = 0; j <= n; j++) {
    const x = left + j * pitch;
    if (east && j === n) break;
    support(f, p, x, -1.379, east ? f.base : Math.min(lobby, f.rise?.(x, 0) ?? 0.19));
  }
  if (east) {
    // Recessing the ground floor reveals a strip the City mesh leaves
    // under solid masonry. Carry the parking deck to the new back wall.
    p.box(f.w / 2, -0.771, -11.706, f.w + 0.128, 0.818, 23.608, 0x616262);
    for (let j = 0; j < n; j++) {
      const x = left + (j + 0.5) * pitch;
      p.box(x, 2.943, -23.403, pitch - 1.216, 9.831, 0.262, charcoal);
      p.box(x, 2.857, -23.163, pitch - 0.892, 0.345, 0.716, pier);
      if (f.dist < 260)
        for (let k = -1; k <= 1; k++) p.box(x + k * 6.08, 2.933, -23.112, 0.188, 9.927, 0.393, pier);
    }
    return;
  }

  bay(f, p, lobby);
  p.box(99.86, 33.044, -20.86, 8.222, 0.483, 42.23, 0x847e75);
  p.box(60.01, 33.065, -20.272, 72.633, 0.58, 5.11, 0x847d71);
  p.box(23.87, 0, -20.55, 0.377, 33.204, 5.846, shade);
  p.box(96.38, 0, -29.953, 0.446, 33.234, 24.525, shade);
  // Close the short jog in the original solid. The office return
  // above runs on to the face of the tower, west of the recessed lobby.
  p.box(100.248, 0, -42.157, 7.875, 33.211, 0.416, shade);
  const corner = f.rise ? 15.815 : 0.661;
  p.box(100.374, corner - 0.273, -41.878, 7.193, 11.416, 0.407, charcoal);
  glazing(f, p, 100.424, corner + 0.316, 6.934, 10.53, {
    z: -41.557,
    cols: 2,
    transom: 2.36,
    kind: 5,
    tint: silver,
  });
  p.box(100.07, 30.212, -40.75, 8.477, 3.015, 2.731, shade);
  p.box(60.046, lobby - 1, -17.937, 72.91, 34.127 - lobby, 0.395, charcoal);
  for (let j = 0; j < 12; j++) {
    const x = 27.036 + 6.012 * j;
    glazing(f, p, x, lobby + 0.475, 5.864, 29.869 - lobby, {
      z: -17.59,
      kind: 4,
      tint: 0x797975,
      transom: 3.447,
      bar: 0.135,
    });
  }
  p.box(60.143, lobby - 0.14, -17.627, 72.319, 0.637, 0.436, pier);
  p.box(60.143, 29.785, -17.554, 72.319, 1.376, 0.473, bronze);
  for (let i = 0; i < 3; i++) {
    const x = 38.933 + i * pitch;
    if (f.dist < 232) for (let k = 1; k <= 3; k++) p.box(x, 32.937, -4.138 * k, 2.356, 0.191, 1.061, white);
  }
  p.sign(38.847, 35.148, 0.2, 21.147, 2.432, "MEDICAL OFFICE", null, white, 0, false, 0);
  p.sign(38.847, 33.355, 0.2, 13.64, 2.192, "BUILDING", null, white, 0, false, 0);
  northWalk(f, p);
}

// At the head of 2411, the survey sees the ramp but very little
// under the slab. Suggest the dark setback without adding a route,
// signs or a second entrance to the lobby.
function bay(f, p, g) {
  const x = 12.039,
    d = -23.23;
  p.box(x, g - 0.74, d, 16.336, 11.738, 0.295, 0x252728);
  p.box(x, g + 10.858, d + 0.284, 17.365, 1.143, 0.915, shade);
  p.box(x, g + 10.672, -18.607, 16.785, 0.398, 9.604, 0x554e43);
  for (const side of [-1, 1]) {
    const a = x + side * 8.197;
    p.box(a, g - 0.672, -18.789, 0.542, 11.738, 9.385, shade);
    p.box(a, g - 0.569, -14.13, 0.683, 11.774, 0.466, pier);
    p.box(x + side * 7.593, g - 0.71, d + 0.269, 0.203, 11.412, 0.867, charcoal);
  }
  for (let j = 0; j < 3; j++) {
    const z = -14.18 - j * 3.672;
    p.box(x, g + 10.334, z, 16.872, 0.565, 0.668, shade);
    if (f.dist < 226) p.box(x, g + 10.227, z, 3.528, 0.121, 0.483, 0xd4c9af);
  }
  if (f.dist < 223)
    for (const a of [2.009, 4.012, 6.015, 8.018]) p.box(x, g + a, d + 0.186, 15.18, 0.083, 0.112, 0x333433);
  p.box(x, g + 10.757, -13.759, 17.22, 0.389, 0.359, pier);
}
function needham(f, p) {
  const level = f.rise ? 15.815 : 0.661;
  f.tone = brick;
  p.box(f.w / 2, level - 1.4, 0.083, f.w, 28.709 - level, 0.367, charcoal);
  for (const [x, w] of [
    [1.652, 3.05],
    [5.261, 3.761],
    [9.294, 3.764],
    [13.536, 4.01],
  ]) {
    glazing(f, p, x, level + 0.203, w, 7.863, { tint: silver, z: 0.498, kind: 5, bar: 0.162 });
    p.box(x, level + 0.067, 0.591, w + 0.102, 0.32, 0.198, silver);
    p.box(x, level + 3.04, 0.685, w + 0.142, 0.257, 0.31, silver);
  }
  p.box(7.259, level + 8.239, 0.644, 8.167, 0.873, 1.06, white);
  p.box(f.w / 2, level + 9.206, 0.196, f.w, 2.849, 0.622, 0x646e6b);
  for (let j = 0; j < 4; j++)
    glazing(f, p, 1.987 + j * 3.88, level + 9.387, 3.71, 1.997, { z: 0.632, tint: silver, kind: 4 });
  // Brushed vertical pulls interrupt the rail over the center leaves.
  for (const x of [6.664, 7.878]) {
    p.box(x, level + 2.298, 0.994, 0.11, 2.352, 0.117, silver);
    for (const dy of [2.418, 4.497]) p.box(x, level + dy, 0.815, 0.124, 0.128, 0.372, silver);
  }
  p.box(7.28, level, 0.743, 0.094, 8.2, 0.137, pier);
  p.box(7.313, 26.084, 3.072, 16.81, 0.38, 6.522, 0x8c9899);
  p.box(7.313, 25.667, 6.194, 16.886, 1.134, 0.308, charcoal);
  p.box(7.313, 26.769, 6.145, 16.914, 0.127, 0.513, silver);
  p.sign(7.313, 25.592, 6.398, 13.117, 1.202, "NEEDHAM ENTRANCE", null, white);
  for (let i = 0; i <= 4; i++) p.box(-0.54 + 3.918 * i, 25.863, 3.138, 0.19, 0.339, 6.018, charcoal);
}

function link(f, p) {
  const start = f.rise ? 15.89 : 0.69;
  f.tone = brick;
  const n = Math.round(f.w / 5.23);
  for (let j = 0; j < n; j++) {
    const w = f.w / n;
    glazing(f, p, w * (j + 0.5), start + 0.353, w - 0.203, 26.492 - start, {
      cols: 1,
      kind: 5,
      tint: silver,
      transom: 2.822,
    });
  }
  p.box(f.w / 2, 26.481, 0.202, f.w, 0.404, 0.837, white);
  p.box(f.w / 2, start - 0.46, 0.164, f.w, 0.981, 0.484, 0x958878);
}

// The three groups of paired and single openings on C-4 stand
// behind the office roof. The bottom rank hides behind the parapet
// from the near sidewalk. Keep the brick return to the west blank.
function head(f, p) {
  f.tone = 0x874838;
  const top = f.h;
  p.box(f.w / 2, top - 0.36, 0.042, f.w + 0.242, 0.368, 0.641, silver);
  for (const sill of [70.976, 84.006, 97.036]) {
    for (const x of [16.07, 36.948, 47.61]) {
      const y = sill - f.base;
      p.box(x, y - 0.262, 0.131, 5.309, 5.651, 0.313, bronze);
      glazing(f, p, x, y, 4.892, 5.119, { z: 0.313, kind: 5, tint: charcoal });
      p.box(x, y - 0.236, 0.294, 5.295, 0.163, 0.605, 0x906850);
    }
  }
  // Only the two groups of narrow red fixtures in the pre-change photos.
  for (const x of [2.145, 5.923, 58.237, 60.456, 67.907, 70.261]) {
    const y = (x < 10 ? 114.513 : 70.335) - f.base;
    p.box(x, y + 0.721, 0.422, 0.576, 4.369, 0.874, charcoal);
    p.column(x, y, 0.959, 0.847, 6.37, red);
    if (f.fine) for (const a of [0.119, 6.141]) p.column(x, y + a, 0.958, 0.855, 0.073, bronze);
  }
}

function upperWing(f, p, bays, offset, east) {
  const step = f.w / bays;
  f.tone = brick;
  // The first piers in the court stand in front of the lower stack.
  // A strip of exposed deck runs just below the continuous open story.
  const set = east ? 2.729 : bays === 2 ? 2.817 : 0.326;
  const lo = 69.71 - f.base,
    soffit = 77.061 - f.base;
  f.recess = wallSections(f, [
    [-Infinity, Infinity, -Infinity, 69.71, set],
    [-Infinity, Infinity, 69.71, 77.061, 6.343],
    [-Infinity, Infinity, 77.061, Infinity, 0],
  ]);
  p.box(f.w / 2, lo - 0.389, -3.131, f.w, 0.471, 6.479, 0x86614d);
  p.box(f.w / 2, soffit - 0.159, -3.085, f.w, 0.459, 6.298, 0x927464);
  p.box(f.w / 2, lo, -6.207, f.w, soffit - lo, 0.376, shade);
  p.box(f.w / 2, lo, -5.996, f.w, soffit - lo - 0.14, 0.094, charcoal);
  p.box(f.w / 2, f.h - 0.321, 0.066, f.w + 0.145, 0.361, 0.527, silver);
  const wall = pivot(p, 0, -set, 0);
  for (let j = 0; j < bays; j++) {
    const x = (j + 0.5) * step;
    const lights = j === 0 && offset === 0 ? 3 : 4;
    for (const [sill, h] of [
      [40.38, 5.931],
      [50.267, 5.982],
      [60.243, 5.961],
    ]) {
      const y = sill - f.base;
      glazing(f, wall, x, y, step - 1.974, h, { z: 0.191, tint: bronze, kind: 5, cols: lights });
      if (f.dist < 232) wall.box(x, y - 0.19, 0.219, step - 1.788, 0.165, 0.614, 0x927462);
    }
    for (const sill of [85.441, 97.392]) {
      const w = step - (j === 0 && offset === 0 ? 6.25 : 1.452);
      const cx = j === 0 && offset === 0 ? x - 1.146 : x;
      glazing(f, p, cx, sill - f.base, w, 6.494, { cols: lights, kind: 5, z: 0.197, tint: bronze, bar: 0.137 });
      if (f.dist < 248) p.box(cx, sill - f.base - 0.157, 0.194, w + 0.236, 0.135, 0.383, 0xb49884);
    }
    if (offset + j !== 0) p.box(x - step / 2, lo, -0.571, 1.68, soffit - lo, 1.571, pier);
  }
  if (east) {
    wall.box(f.w / 2, 12.69, 0.15, f.w, 0.732, 0.58, pier);
    for (let j = 0; j < 6; j++) {
      const x = ((j + 0.5) * f.w) / 6;
      wall.box(x, 1.51, 0.095, f.w / 6 - 2.29, 10.955, 0.216, charcoal);
      wall.box(x - f.w / 12, 0.02, 0.442, 1.665, 12.923, 1.591, pier);
    }
  } else if (!offset) {
    const side = pivot(p, 0, -set, 0);
    for (const x of [9.34, 28.012])
      glazing(f, side, x, 2.495, 16.85, 5.993, { cols: 3, tint: bronze, z: 0.192, kind: 5 });
  }
  // Return the underside and the sides of the slot to their neighbours.
  for (const x of [0, f.w]) {
    if ((bays === 2 && x === f.w) || (!east && bays === 4 && x === 0)) {
      p.box(x, 0, -1.698, 0.163, lo, 3.104, brick);
      continue;
    }
    p.box(x, 0, -set / 2, 0.206, lo, set + 0.209, brick);
    p.box(x, lo, -3.192, 0.219, soffit - lo, 6.415, brick);
  }
}

export function offices(f, p, at) {
  if (at(-264.1, 18.71, 4)) north(f, p, false);
  else if (at(-412.74, 19.06, 4)) north(f, p, true);
  else if (at(-160.23, 18.46, 274)) {
    f.recess = arcade(f, 33.137, [[-Infinity, Infinity, null]]);
    bands(f, p, 1.067, 19.936, 2, 2.261);
    support(f, p, 21.128, -2.296, f.rise ? 14.981 : 0.345);
  } else if (at(-160.33, -23.58, 4)) needham(f, p);
  else if (
    at(-144.7, -23.61, 283) ||
    at(-143.22, -34.19, 5) ||
    at(-137.36, -34.12, 275) ||
    at(-137.15, -50.41, 275)
  )
    link(f, p);
  else if (at(-412.92, -56.93, 94)) {
    bands(f, p, 0, f.w / 3, 3, 2.927);
    f.recess = arcade(f, 33.137, [
      [-Infinity, 52.48, 0],
      [52.48, Infinity, null],
    ]);
    for (let i = 0; i < 2; i++) glazing(f, p, 13.143 + i * 25.091, 7.21, 21.72, 6.588, { cols: 4, kind: 5 });
    support(f, p, 51.967, -1.45, 8.902);
  } else if (at(-285.8, -57.2, 184) || at(-238.1, -57.4, 184)) {
    const n = f.w > 50 ? 5 : 2;
    bands(f, p, 0, f.w / n, n, 2.423);
    for (let i = 0; i < n; i++) {
      const w = f.w / n,
        x = w * (i + 0.5);
      p.box(x, 1.891, 0.099, w - 2.131, 11.39, 0.221, charcoal);
      p.box(x, 1.716, 0.214, w - 1.778, 0.451, 0.648, pier);
      if (f.dist < 221)
        for (let j = 1; j < 6; j++) p.box(x + w * (j / 6 - 0.5), 2.081, 0.247, 0.11, 11.222, 0.163, 0x778080);
    }
  } else if (at(-399.61, -56.96, 184) || at(-274.1, -57.3, 184)) {
    for (const [a, b] of intervals)
      glazing(f, p, f.w / 2, a - f.base, f.w - 2.263, b - a, { cols: 2, tint: bronze, kind: 5 });
    if (f.w < 12) {
      glazing(f, p, f.w / 2, 4.355, 7.772, 8.701, { cols: 2, kind: 4, tint: silver });
      p.box(f.w / 2, 13.405, 1.826, f.w, 0.64, 4.248, shade);
    }
  } else if (at(-236.89, -23.39, 4)) head(f, p);
  else if (at(-163.22, -23.57, 274) || at(-236.95, -50.75, 94)) {
    f.tone = 0x874838;
    p.box(f.w / 2, f.h - 0.36, 0.042, f.w + 0.241, 0.368, 0.636, silver);
  } else if (at(-161.97, -50.93, 274)) upperWing(f, p, 2, 0, false);
  else if (at(-162.1, -88.34, 274)) upperWing(f, p, 4, 2, false);
  else if (at(-237.99, -170.39, 95)) upperWing(f, p, 6, 0, true);
  else return false;
  return true;
}
