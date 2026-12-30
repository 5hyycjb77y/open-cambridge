// River-facing wings, from the hospital and City's exterior photographs.
// The garage, entrance and the long south brick wards span one footprint.
import { glazing } from "./glazing.mjs";

const stone = 0xd8c6aa,
  ivory = 0xe2dcd0,
  dark = 0x444844,
  bronze = 0x52473d,
  terra = 0x98513e,
  brick = 0x8d5342,
  silver = 0xb0b9b5,
  gray = 0x878988,
  teal = 0x699191,
  smoke = 0x535f61,
  red = 0x8f332c;

function trim(f, p, y, depth, h, color) {
  p.box(f.w / 2, y - f.base, depth / 2 - 0.039, f.w + depth * 0.64, h, depth + 0.131, color);
}

function squareHead(f, p) {
  f.tone = 0x8a4333;
  for (const y of [72.96, 82.398, 91.836, 101.274]) {
    for (const x of [19.657, 28.43, 47.526]) {
      glazing(f, p, x, y - f.base, 3.885, 5.423, { z: 0.169, tint: bronze, bar: 0.284, kind: 5 });
      p.box(x, y - f.base - 0.44, 0.198, 4.581, 0.316, 0.844, 0x996447);
      if (f.dist < 285) p.box(x, y - f.base + 4.278, 0.274, 3.872, 0.166, 0.216, dark);
    }
  }
  p.sign(34.526, 113.299 - f.base, 0.343, 51.469, 5.806, "MOUNT AUBURN HOSPITAL", null, ivory, 0, false, 0);
  trim(f, p, 123.22, 0.343, 0.406, gray);
  for (const x of [3.483, 6.144, 9.032, 11.743]) {
    p.box(x, 50.86, 0.275, 0.67, 4.453, 0.735, dark);
    p.column(x, 50.365, 0.814, 0.838, 5.894, red);
  }
}

// The long east ribbon stops at a notched end. Two thin metal lines
// frame each band of brick. Scan courses center near 25, 35, 45, 55.
function south(f, p, n, start, first = false) {
  f.tone = terra;
  const d = f.w / n;
  for (let floor = start; floor < 5; floor++) {
    const y = 19.327 + floor * 10.008;
    const sill = Math.max(y, f.base + 0.321);
    if (y + 5.754 <= sill) continue;
    for (let j = 0; j < n; j++) {
      if (first && j === 0 && floor < 4) continue;
      const x = (j + 0.5) * d;
      glazing(f, p, x, sill - f.base, d - 0.189, y + 5.741 - sill, {
        cols: Math.max(2, Math.round(d / 4.412)),
        transom: 1.302,
        tint: silver,
        kind: 5,
        z: 0.213,
        bar: 0.148,
      });
    }
    if (y - 0.264 > f.base) trim(f, p, y - 0.238, 0.643, 0.268, silver);
    trim(f, p, y + 5.712, 0.895, 0.327, ivory);
    if (floor < 4) trim(f, p, y + 8.99, 0.316, 0.194, stone);
  }
  trim(f, p, 65.584, 0.645, 0.459, ivory);
  for (let i = 0; i <= n; i++) {
    const x = i * d;
    p.box(x, Math.max(0, 18.981 - f.base), 0.284, 0.171, 65.74 - Math.max(f.base, 18.981), 0.432, silver);
  }
  if (first) {
    p.box(d * 0.5, 2.449, 0.322, d - 0.387, 39.413, 0.721, 0x984d39);
    for (let i = 0; i < 3; i++)
      glazing(f, p, d * 0.58, 5.663 + i * 10.237, Math.min(4.68, d * 0.5), 5.33, { z: 0.852, tint: silver });
  }
}

// On the south side of Stanton the full-height wall changes from
// pale blue glass to a two-story screen over the penthouse.
function stantonRear(f, p, n, screen, west = false) {
  const w = f.w / n;
  f.tone = teal;
  f.kind = "metal";
  const courses = west ? [36.259, 48.231, 60.229, 72.103] : [35.843, 48.524, 60.617, 72.739];
  for (const y of courses) {
    const top = y + 10.53;
    trim(f, p, y + 6.847, 0.327, 2.608, 0x91b3a8);
    trim(f, p, y + 9.46, 0.746, 0.71, ivory);
    trim(f, p, y - 0.21, 0.439, 0.327, gray);
    for (let j = 0; j < n; j++) {
      const x = w * (j + 0.5);
      glazing(f, p, x, y - f.base, w - 0.242, 6.854, {
        z: 0.236,
        tint: silver,
        kind: 5,
        cols: 3,
        transom: 1.325,
        bar: 0.142,
      });
      if ((j + Math.round(y / 12)) % 2 === 0 && f.dist < 300)
        p.box(x - w * 0.104, y - f.base, 0.717, 0.19, top - y, 1.286, ivory);
    }
  }
  for (let j = 0; j <= n; j++) p.box(j * w, 0, 0.317, 0.428, 82.861 - f.base, 0.638, ivory);
  if (!screen) return;
  const h = f.base + f.h - 83.01;
  trim(f, p, 83.01, 0.27, h, smoke);
  const bays = Math.round(f.w / 11.211);
  const count = Math.round(h / (f.dist < 300 ? 0.654 : 1.348));
  for (let i = 0; i < count; i++) {
    const y = 83.07 + (h * i) / count;
    p.form(
      [
        [0, y - f.base],
        [f.w, y - f.base],
        [f.w, y + 0.186 - f.base],
        [0, y + 0.186 - f.base],
      ],
      0.484,
      gray,
    );
  }
  for (let j = 0; j <= bays; j++) p.box((f.w * j) / bays, 83.045 - f.base, 0.486, 0.517, h, 0.637, silver);
  trim(f, p, 83.367, 0.596, 0.725, ivory);
  if (h > 18) trim(f, p, 97.716, 0.635, 1.016, ivory);
  trim(f, p, 83.01 + h - 0.562, 0.785, 0.604, silver);
}

function cornice(f, p) {
  trim(f, p, 58.933, 0.754, 0.703, ivory);
  trim(f, p, 59.592, 1.031, 0.371, stone);
  trim(f, p, 60.007, 0.745, 0.345, bronze);
  trim(f, p, 62.799, 0.677, 0.574, ivory);
}

function sash(f, p, x, sill, w, h, pair = true) {
  const d = w / (pair ? 2 : 1);
  const y = sill - f.base;
  for (let i = 0; i < (pair ? 2 : 1); i++) {
    const a = x + (pair ? (i - 0.5) * d : 0);
    glazing(f, p, a, y, d - 0.276, h, { tint: ivory, kind: 1, cols: 2, rows: 2, z: 0.208, bar: 0.123 });
  }
  if (f.dist < 312) {
    p.box(x, y - 0.363, 0.145, w + 0.616, 0.328, 0.782, stone);
    p.box(x, y + h + 0.104, 0.159, w + 0.531, 0.433, 0.427, 0xb28668);
  }
}

function wing(f, p, n, first = 0) {
  f.tone = brick;
  cornice(f, p);
  const d = (f.w - 3.7) / n;
  for (let i = first; i < 4; i++) {
    const y = 21.21 + 10.374 * i;
    for (let j = 0; j < n; j++) {
      const x = 1.85 + d * (j + 0.5);
      sash(f, p, x, y, Math.min(9.197, d - 1.921), i === 3 ? 5.469 : 6.918, i !== 3);
    }
  }
  if (!f.base) {
    trim(f, p, 16.899, 0.423, 0.672, stone);
    trim(f, p, 17.516, 0.613, 0.317, ivory);
  }
  trim(f, p, 49.237, 0.403, 0.702, stone);
}

function gallery(f, p) {
  // Three open stories between the two projecting brick ends.
  const d = (f.w - 1.324) / 6;
  f.tone = brick;
  f.recess = 2.537;
  for (let j = 0; j <= 6; j++) p.box(0.656 + j * d, 0.013, -0.593, 1.272, f.h, 1.735, stone);
  for (let i = 0; i < 3; i++) {
    const y = 16.554 + 10.104 * i;
    for (let j = 0; j < 6; j++) {
      const x = 0.656 + d * (j + 0.5);
      glazing(f, p, x, y - f.base + 0.273, d - 0.734, 8.984, {
        cols: 3,
        kind: 5,
        tint: dark,
        z: -2.312,
        transom: 1.763,
      });
      if (f.dist < 300) {
        p.box(x, y - f.base + 3.292, 0.149, d - 1.214, 0.164, 0.187, bronze);
        for (let r = 1; r < 8; r++) {
          const a = x + (r - 4) * 1.364;
          p.form(
            [
              [a - 0.056, y - f.base],
              [a + 0.056, y - f.base],
              [a + 0.056, y - f.base + 3.327],
              [a - 0.056, y - f.base + 3.327],
            ],
            0.174,
            bronze,
          );
        }
      }
    }
    trim(f, p, y - 0.289, 1.018, 0.608, stone);
    p.box(f.w / 2, y - 0.343 - f.base, -1.25, f.w, 0.528, 2.713, 0xaa9c8a);
  }
  trim(f, p, 46.073, 1.457, 0.868, ivory);
  p.box(f.w / 2, f.h - 0.526, -1.199, f.w + 0.273, 0.618, 2.804, dark);
}

// Pavilions at the two sides of the river frontage and the taller
// center above the inset gallery.
function cap(f, p) {
  f.tone = brick;
  cornice(f, p);
  for (const x of [17.207, 23.224, 31.306, 40.291, 54.48])
    sash(f, p, x, 51.239, x === 31.306 ? 9.682 : 4.436, 5.32, x === 31.306);
  trim(f, p, 48.681, 0.401, 0.556, stone);
}

function low(f, p, n, lo, hi, cols = 3) {
  const w = f.w / n;
  for (let j = 0; j < n; j++) {
    const x = (j + 0.5) * w;
    glazing(f, p, x, lo - f.base, w - 1.606, hi - lo, { tint: bronze, kind: 1, cols, z: 0.221 });
  }
  trim(f, p, hi + 0.083, 0.546, 0.423, stone);
  trim(f, p, f.base + f.h - 0.519, 0.475, 0.457, stone);
}
function grille(f, p, y, h) {
  p.box(f.w / 2, y - f.base, 0.179, f.w - 0.869, h, 0.451, smoke);
  if (f.dist > 306) return;
  for (let i = 0.267; i < h; i += 0.697) {
    const a = y - f.base + i;
    p.form(
      [
        [0.416, a],
        [f.w - 0.416, a],
        [f.w - 0.416, a + 0.184],
        [0.416, a + 0.184],
      ],
      0.463,
      gray,
    );
  }
}
export function river(f, p, at) {
  if (at(-175.7, -215.1, 170)) squareHead(f, p);
  else if (at(-280.7, -348.4, 81)) south(f, p, 9, 0);
  else if (at(-186.1, -256.4, 261)) south(f, p, 7, 2);
  else if (at(-230.3, -372.5, 171)) south(f, p, 2, 0, true);
  else if (at(-258, -354.1, 171)) south(f, p, 2, 0);
  else if (at(-213.4, -365.4, 171)) south(f, p, 1, 0);
  else if (at(-175.7, -215.1, 261)) south(f, p, 3, 1);
  else if (at(-160.4, -379.5, 170)) low(f, p, 4, 23.357, 32.832);
  else if (at(-147.5, -328, 261)) low(f, p, 4, 23.357, 32.832);
  else if (at(-138.3, -291.2, 261)) grille(f, p, 31.318, 5.842);
  else if (at(-94, -302.3, 261) || at(-103.2, -339.1, 171)) low(f, p, 4, 21.1, 26.789);
  else if (at(-10.5, -183.5, 185)) stantonRear(f, p, 6, true);
  else if (at(-98.6, -183.5, 185)) stantonRear(f, p, 5, true);
  else if (at(27, -131.7, 274) || at(26.9, -161, 185)) stantonRear(f, p, 2, false, true);
  else if (at(-10.5, -161, 275)) stantonRear(f, p, 2, true);
  else if (at(-139.4, -169.8, 87)) stantonRear(f, p, 4, true);
  else if (at(0, -97.4, 5) || at(-14, -97.3, 5) || at(31.7, -107.3, 275)) {
    f.tone = 0x9f5a42;
    trim(f, p, f.base + f.h - 0.384, 0.31, 0.397, silver);
    if (f.w > 25)
      for (const x of [4.47, 7.52, 10.57, 13.62]) p.box(x, f.h - 7.678, 0.828, 1.638, 6.132, 0.938, red);
  } else if (at(20.8, -127.6, 275) || at(20.8, -152.4, 185)) grille(f, p, 83.377, 25.738);
  else if (at(29.5, -238, 215)) gallery(f, p);
  else if (at(23.6, -228, 215)) cap(f, p);
  else if (at(60.8, -228.6, 215) || at(-35.3, -285.2, 215)) wing(f, p, 2);
  else if (at(-62.1, -301, 125)) wing(f, p, 5);
  else if (at(-66.4, -230.9, 35)) wing(f, p, 7, 1);
  else if (at(2.7, -188.7, 35) || at(-92, -244.5, 35)) wing(f, p, 2, 1);
  else if (at(164.7, -222.2, 215)) low(f, p, 6, 18.795, 26.457, 4);
  else if (at(142.6, -184, 305)) low(f, p, 3, 18.818, 26.457, 4);
  else if (at(50.4, -195.1, 3)) low(f, p, 5, 19.028, 26.61);
  else if (at(-178.1, -409.4, 171)) low(f, p, 5, 5.623, 12.061);
  else if (at(-34.8, -334.5, 216)) {
    // The long lower wall is mostly solid. Keep the continuous
    // parapet and the shorter dark run on the river end.
    f.kind = "painted block";
    f.tone = 0x9e7961;
    trim(f, p, f.h - 0.436, 0.412, 0.408, stone);
    for (let i = 0; i < 5; i++)
      glazing(f, p, 85.812 + 9.681 * i, 8.123, 9.384, 4.396, { kind: 4, tint: dark, cols: 3 });
  } else if (at(31.7, -132.2, 4) || at(132.5, -132.2, 275)) {
    f.kind = "painted block";
    f.tone = 0x9b866d;
    grille(f, p, 11.779, 2.421);
    trim(f, p, f.h - 0.493, 0.414, 0.446, stone);
  } else return false;
  return true;
}
