// Stebbins Hall, the rear wing of 243-1. Three distinct datums here.
// The City walls stop at the brick parapet. The east stair and lift are
// read against the later quad photograph, footprint and 2021 returns.
import { centres, pair, rail } from "../district-harvard-stone.mjs";
import { corner, offset, panel } from "./panels.mjs";

const iron = 0x353334, brick = 0x8d4c3e, stone = 0xb1a18a, leaf = 0x583329;
const frame = 0xc8b899, seam = 0x9b8976, shade = 0x463e34, light = 0xe6ded0;
const metal = 0xc6a89a, sill = 0xbdb4a6, zinc = 0x9c9b92, tile = 0x985a45;

// Wide light-coloured mullions separate the narrow metal window frames.
function lights(f, p, x, y, n = 4, pitch = 3.42, h = 6.67) {
  const w = pitch * n;
  p.box(x, y - 0.16, 0.063, w, h + 0.382, 0.187, frame);
  p.box(x, y - 0.31, 0.12, w + 0.24, 0.212, 0.415, stone);
  for (const u of centres(n, x, pitch)) {
    const s = pitch - (n < 3 ? 0.29 : 0.662);
    p.glass(u, y, 0.201, s, h, 1);
    panel(p, u, y + h * 0.415, 0.275, s, 0.137, seam);
    if (f.fine) for (const a of pair) panel(p, u + a * (s / 2 + 0.054), y, 0.246, 0.078, h, seam);
  }
}

function doorway(f, p) {
  const a = offset(p, 10.924, 3.156, 0);
  a.box(0, 0, 0.129, 8.711, 10.756, 0.412, stone);
  a.box(0, 0, 0.386, 6.96, 9.476, 0.22, shade);
  a.box(0, 0.012, 0.549, 5.623, 7.6, 0.215, leaf);
  a.glass(0, 7.914, 0.574, 6.33, 1.161, 1);
  for (const s of pair) {
    a.glass(s * 1.375, 2.776, 0.694, 2.074, 4.277, 1);
    panel(a, s * 1.383, 0.565, 0.74, 2.125, 1.734, 0x452520);
    a.box(s * 0.375, 2.974, 0.839, 0.106, 1.372, 0.26, frame);
    a.glass(s * 3.105, 1.175, 0.607, 0.476, 5.999, 1);
    a.box(s * 3.952, 0.121, 0.509, 0.939, 9.354, 0.785, stone);
    a.box(s * 3.952, 0, 0.615, 1.205, 1.235, 0.828, sill);
    a.box(s * 3.952, 9.145, 0.578, 1.244, 0.451, 0.88, sill);
    a.box(1.137 * s, 7.776, 0.707, 0.149, 1.522, 0.192, leaf);
    a.box(s * 3.942, 5.339, 1.251, 0.553, 1.374, 0.663, iron);
    a.box(s * 3.942, 5.52, 1.592, 0.371, 1.021, 0.093, frame);
    lights(f, a, s * 8.003, 3.112, 1, 3.078, 4.481);
    if (f.fine) {
      for (const u of centres(4, s * 8.003, 0.619))
        a.box(u, 3.068, 0.441, 0.071, 4.52, 0.096, iron);
      for (const y of [3.626, 7.132]) a.box(s * 8.003, y, 0.46, 3.143, 0.084, 0.107, iron);
    }
  }
  a.box(0, 9.536, 0.42, 9.621, 0.81, 1.129, stone);
  a.box(0, 10.338, 0.604, 10.444, 0.381, 1.593, sill);
  a.form([[-5.063, 10.67], [0, 13.158], [5.063, 10.67]], 0.744, stone);
  for (const s of pair) rail(a, 0, 13.097, 5.325 * s, 10.592, 0.771, 0.394, 1.469, sill);
  a.box(0, 0, 0.732, 8.746, 0.258, 1.551, sill);
}

export function handrail(p, x, y, a, b, d, n) {
  for (let i = 0; i <= n; i++) {
    const u = x + (a - x) * i / n, v = y + (b - y) * i / n;
    p.box(u, v - 0.24, d, 0.136, 3.287, 0.136, iron);
  }
  for (const h of [1.152, 3.018]) rail(p, x, y + h, a, b + h, d, 0.124, 0.126, iron);
}

// In the east-facing passage the two flights meet the old doorsill.
// The flight next to Founders falls again on the return.
function landing(p) {
  p.box(7.964, -0.587, 5.048, 16.128, 2.456, 10.129, tile);
  p.box(8.488, -0.621, 2.366, 17.141, 3.774, 4.854, tile);
  p.box(2.833, -0.551, 7.692, 5.811, 3.641, 5.899, tile);
  for (let j = 0; j < 3; j++) {
    const y = 2.736 - j * 0.42;
    p.box(11.012, 1.861, 5.313 + j * 0.986, 10.596, y - 1.845, 1.02, tile);
    p.box(11.012, y - 0.104, 5.414 + j * 0.986, 10.609, 0.131, 0.9, stone);
  }
  for (let i = 0; i < 4; i++) {
    const y = 1.471 - i * 0.417;
    p.box(11.033, -0.76, 10.571 + i * 1.024, 10.268, y + 0.76, 1.102, stone);
    p.box(11.033, y - 0.144, 10.786 + i * 1.024, 10.294, 0.155, 0.776, sill);
  }
  const t = corner(p, 0, 0, -1);
  for (const d of [-6.093, -15.938]) {
    handrail(t, 4.444, 3.151, 7.925, 1.869, d, 1);
    handrail(t, 7.925, 1.869, 10.012, 1.869, d, 1);
    handrail(t, 10.012, 1.869, 14.479, 0.154, d, 1);
  }
  handrail(t, 0.461, 3.153, 4.444, 3.151, -15.938, 1);
}

function lobby(f, p) {
  // In the east gable's frame, positive x is towards the back lane.
  const x = 5.816, z = 3.395;
  p.box(x, 0.062, -3.038, 10.85, 54.109, 12.866, metal);
  p.box(x, 54.137, -3.038, 11.079, 0.318, 13.085, light);
  p.box(x, 54.458, -3.038, 10.356, 0.05, 12.368, iron);
  if (f.dist < 287) {
    for (const u of centres(4, x, 2.173)) panel(p, u, 13.204, 3.464, 0.054, 40.908, 0xac9082);
    for (const h of [25.421, 39.465]) panel(p, x, h, 3.47, 10.801, 0.045, 0xac9082);
  }
  const w = 9.717, d = 11.053;
  p.box(x, 0.021, z + d / 2, w - 0.092, 11.651, d - 0.034, 0x454745);
  function screen(a, width, bays, door) {
    a.box(0, 0.067, 0.027, width, 0.386, 0.455, stone);
    const pitch = width / bays;
    for (const b of centres(bays, 0, pitch)) {
      const entry = door && Math.abs(b) < 0.01;
      a.glass(b, entry ? 0.105 : 0.439, 0.12, pitch - 0.066, 11.013, 1);
      if (entry) {
        a.box(b, 0.072, 0.324, pitch, 0.511, 0.305, seam);
        a.box(b, 7.785, 0.297, pitch, 0.429, 0.366, seam);
        a.box(b - pitch / 2 + 0.526, 2.779, 0.562, 0.133, 1.871, 0.314, iron);
        for (const s of pair) a.box(b + s * pitch * 0.429, 0.119, 0.322, 0.232, 7.821, 0.261, seam);
      }
    }
    for (const h of [8.163, 10.041]) a.box(0, h, 0.212, width, 0.168, 0.243, seam);
    for (const b of centres(bays + 1, 0, pitch)) a.box(b, 0.126, 0.221, 0.171, 11.281, 0.285, seam);
  }
  screen(offset(p, x, 0, z + d), w, 3, true);
  p.box(x, 0.22, z + d + 0.392, w + 0.202, 0.717, 0.904, stone);
  p.box(x, 0.892, z + d + 0.337, 3.325, 0.521, 0.366, seam);
  for (const s of pair) screen(corner(p, x + s * w / 2, z + d / 2, s), d, 4, false);
  p.box(x, 11.335, z + d / 2, w + 0.751, 0.239, d + 0.892, shade);
  p.box(x, 11.569, z + d / 2, w + 0.844, 1.529, d + 0.944, metal);
  p.box(x, 13.089, z + d / 2, w + 0.864, 0.222, d + 0.975, light);
  if (f.dist < 223) {
    p.sign(x, 13.241, z + d + 0.548, 7.443, 0.975, "STEBBINS HALL", null, light);
    for (const u of centres(5, x, 1.441)) p.box(u, 13.204, z + d + 0.406, 0.077, 0.412, 0.109, shade);
  }
  p.box(x, 13.325, z + d / 2, w + 0.195, 0.056, d + 0.095, iron);
}

export function stebbins(f, p) {
  const w = f.w, y = f.h, total = y + f.base;
  f.kind = "brick";
  f.tone = brick;
  if (total < 20) {
    p.box(w / 2, y - 0.437, 0.146, w + 0.458, 0.54, 0.586, shade);
    return;
  }
  p.box(w / 2, y - 0.313, 0.09, w + 0.422, 0.398, 0.554, shade);
  if (f.base < 1) p.box(w / 2, -0.866, 0.066, w, 1.739, 0.257, 0x754338);
  const north = f.bearing < 15, east = f.bearing > 80 && f.bearing < 105;
  const west = f.bearing > 260;
  if (east && w > 27) {
    lobby(f, p);
    for (const h of [21.814, 34.784]) lights(f, p, 12.934, h, 1, 3.451);
    for (let i = 0; i < 6; i++)
      p.box(w - 3.662, 0.613, 5.163 + i * 0.997, 5.631, 3.469 - i * 0.359, 1.068, stone);
    p.box(w - 3.662, 0.569, 2.385, 5.628, 3.59, 4.814, stone);
    p.box(w - 3.662, 4.067, 0.083, 4.127, 7.635, 0.256, shade);
    p.glass(w - 3.662, 6.971, 0.247, 2.87, 3.843, 1);
  } else if (east) {
    doorway(f, p);
    landing(p);
    for (const h of [21.684, 34.673]) lights(f, p, 11.37, h);
  } else {
    if (!west && !north && w > 30) {
      // Tall recessed panel under the brick return next to the lift.
      p.box(29.268, 0.054, 0.089, 5.45, 16.684, 0.257, shade);
      p.box(29.39, 0.32, 0.223, 4.622, 15.792, 0.185, seam);
      p.box(26.686, 0.157, 0.262, 0.606, 16.391, 0.57, brick);
      p.box(29.26, 16.635, 0.181, 5.896, 0.583, 0.579, brick);
    }
    // Only the ends are open beyond the nearby wall across the narrow gap.
    const axes = north ? [5.969, w - 5.341]
      : west && w > 30 ? [w / 2]
      : w > 30 ? [7.749, 20.887] : w > 10 ? [w / 2] : [];
    for (const x of axes) {
      const n = north ? 2 : w < 17 || (w > 30 && !north && !west && x > 15) ? 3 : 4;
      for (const h of [7.942, 21.684, 34.673])
        if (h - f.base > 1.91 && (h > 10 || (!west && (north || x < 14))))
          lights(f, p, x, h - f.base, n, n === 3 ? 3.085 : 3.414);
    }
  }
}

// In Founders' Everett Street axes. The profiles of the two groups of
// plant come from the later cloud. Their grilles and fan faces are sketched.
export function plant(f, p) {
  // Raised service deck along the west return. The two low fan boxes
  // sit behind the narrow screen seen in the older aerial.
  p.box(-8.043, 2.527, -64.314, 12.139, 0.621, 14.104, 0x605b50);
  p.box(-14.187, 2.567, -64.274, 0.373, 9.059, 14.526, 0x594f44);
  p.box(-11.962, 2.575, -57.051, 4.835, 9.052, 0.315, 0x594f44);
  for (const z of [-62.625, -66.019]) {
    p.box(-6.791, 3.131, z, 2.813, 4.964, 3.057, 0x807d74);
    p.column(-6.791, 8.063, z, 2.227, 0.185, shade);
  }
  if (f.fine) {
    const side = corner(p, -14.429, -64.274, -1);
    for (let y = 3.285; y < 11.54; y += 0.427) panel(side, 0, y, 0, 14.521, 0.144, seam);
  }
  const low = 48.132;
  function unit(x, z, w, d, high) {
    p.box(x, low, z, w - 0.348, high - low, d - 0.315, zinc);
    p.box(x, high - 0.205, z, w, 0.227, d, 0xc0beb4);
    if (f.dist < 282) {
      for (const u of [x - w * 0.276, x + w * 0.276])
        panel(p, u, low + 0.711, z + d / 2 - 0.109, w * 0.366, high - low - 1.072, shade);
      p.column(x, high, z, Math.min(w, d) * 0.662, 0.129, 0x686e6b);
    }
  }
  unit(5.287, -97.459, 7.024, 8.889, 53.61);
  unit(4.428, -90.977, 5.431, 4.429, 53.078);
  for (const x of [29.138, 33.702, 38.026])
    for (const z of [-104.416, -100.627]) unit(x, z, 3.361, 1.574, 50.268);
  for (const z of [-103.859, -99.43]) unit(41.734, z, 2.174, 3.51, 50.667);
  unit(46.422, -101.647, 3.814, 9.071, 52.24);
  unit(49.959, -95.432, 3.385, 3.624, 50.589);
}
