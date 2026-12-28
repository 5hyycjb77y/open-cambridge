// Founders Hall at 29 Everett. One City solid also includes the brick
// building behind the house. Use the actual front to place roof details
// and the side door's own frame to follow the rise into the quadrangle.
import { centres, pair, rail } from "../district-harvard-stone.mjs";
import { arc, arched, archTrim } from "../district-stonework.mjs";
import { corner, offset, panel } from "./panels.mjs";
import { slateRoof } from "./roof.mjs";
import { site } from "./site.mjs";
import { handrail, plant, stebbins } from "./stebbins.mjs";

const boards = 0x969481, cream = 0xe4e1ce, white = 0xf4f2e4, stone = 0xc0bbad;
const brick = 0x784535, roof = 0x565c60, eaves = 0x515558, sash = 0x282c2c;
const blue = 0x24466d, iron = 0x303333, wood = 0x554039;

export const studies = {
  9650: site(9650, "Founders and Stebbins Halls · Lesley University", "wood", boards, roof,
    3, 183.435, 14.129, { minW: 1.65, minH: 2.44, seams: true, groundSection: true }),
};

const near = (a, b) => Math.abs(a - b) < 0.062;

function window(f, p, x, y, w = 3.273, h = 6.203, divided = false, casing = cream) {
  p.box(x, y - 0.163, 0.077, w + 0.642, h + 0.457, 0.272, casing);
  panel(p, x, y - 0.078, 0.243, w + 0.256, h + 0.249, sash);
  p.glass(x, y, 0.278, w, h, 0);
  p.box(x, y + h * 0.477, 0.303, w + 0.131, 0.173, 0.118, sash);
  p.box(x, y - 0.341, 0.172, w + 0.774, 0.183, 0.492, casing === cream ? white : casing);
  if (divided && f.dist < 237) {
    for (const u of pair) panel(p, x + u * w / 6, y + h / 2, 0.341, 0.074, h / 2, sash);
    panel(p, x, y + 0.743 * h, 0.359, w, 0.066, sash);
  }
}

function dormer(f, p, w, h) {
  p.box(w / 2, -0.247, 0.038, w + 0.037, h + 0.27, 0.218, eaves);
  const count = w > 8 ? 2 : 1;
  for (const x of centres(count, w / 2, 3.919))
    window(f, offset(p, 0, 0, 0.102), x, 0.211, Math.min(3.223, w / count - 1.09), h - 0.701, false, iron);
  p.box(w / 2, h - 0.201, 0.163, w + 0.609, 0.311, 0.798, iron);
  p.box(w / 2, h + 0.088, 0.155, w + 0.882, 0.147, 0.985, roof);
}

function cornice(f, p, w, y, brackets) {
  p.box(w / 2, y - 1.127, 0.076, w + 0.167, 0.898, 0.329, cream);
  p.box(w / 2, y - 0.454, 0.399, w + 1.775, 0.309, 1.257, stone);
  p.box(w / 2, y - 0.234, 0.532, w + 2.233, 0.389, 1.239, eaves);
  p.box(w / 2, y + 0.149, 0.47, w + 2.516, 0.145, 1.749, iron);
  if (brackets && f.dist < (f.mobile ? 174 : 253)) {
    const n = Math.round(w / 1.791);
    for (const x of centres(n, w / 2, w / n)) {
      p.box(x, y - 0.882, 0.517, 0.299, 0.476, 0.707, white);
      if (f.fine) p.box(x, y - 1.134, 0.325, 0.279, 0.321, 0.392, cream);
    }
  }
}

function house(f, p, w, y) {
  p.box(w / 2, -2.451, 0.047, w, 3.757, 0.247, brick);
  p.box(w / 2, 1.22, 0.101, w + 0.149, 0.581, 0.407, cream);
  const left = f.front ? [w - 0.19] : [0.19, w - 0.19];
  for (const a of left) p.box(a, 1.619, 0.123, 0.456, y - 2.037, 0.33, cream);
  if (f.fine && (w > 8 || y > 11)) {
    for (let i = 0; i < 8; i++) panel(p, w / 2, -1.079 + 0.296 * i, 0.192, w, 0.031, 0x8d5d51);
  }
  if (!near(y, 21.49)) cornice(f, p, w, y, near(y, 22.59));
}

function projectingStorey(f, p, w, y, d) {
  const x = w / 2;
  p.box(x, 10.927, d / 2, w, y - 11.088, d, boards);
  const a = offset(p, 0, 0, d);
  a.box(x, 10.715, 0.084, w + 0.472, 0.497, 0.479, eaves);
  a.box(x, 10.649, 0.165, w + 0.714, 0.161, 0.632, cream);
  for (const u of [0.212, w - 0.212])
    a.box(u, 11.194, 0.089, 0.461, y - 12.193, 0.36, cream);
  if (f.fine) for (let i = 0; i < 17; i++)
    panel(a, x, 11.313 + i * 0.486, 0.046, w, 0.069, 0x827f70);
  cornice(f, a, w, y, false);
  return a;
}

function oriel(f, p) {
  const x = 13.808;
  p.box(x, 3.418, 0.861, 6.596, 0.642, 2.019, iron);
  p.box(x, 3.962, 0.993, 6.946, 0.457, 2.483, white);
  p.box(x, 4.282, 0.968, 6.563, 5.606, 2.207, cream);
  for (const u of centres(2, x, 3.037)) {
    p.glass(u, 4.631, 2.132, 2.655, 4.87, 1);
    panel(p, u, 7.156, 2.219, 2.705, 0.151, cream);
  }
  for (const s of pair) {
    const a = corner(p, x + s * 3.29, 1.184, s);
    a.glass(0, 4.664, 0.069, 1.497, 4.816, 1);
    panel(a, 0, 7.143, 0.105, 1.524, 0.157, cream);
    const b = corner(p, x + s * 2.298, 0.191, -1);
    rail(b, 0.119, 2.259, 1.698, 3.536, 0, 0.41, 0.462, iron);
    p.form([[x + s * 3.788, 10.437, -0.163], [x + s * 3.788, 10.437, 2.634],
      [x + s * 1.184, 11.957, -0.163]], 0, roof, "plan");
  }
  p.box(x, 9.818, 1.117, 7.027, 0.582, 2.773, white);
  p.box(x, 10.243, 1.171, 7.536, 0.232, 2.892, iron);
  p.form([[x - 3.791, 10.472, 2.651], [x + 3.791, 10.472, 2.651],
    [x + 1.184, 11.957, -0.163], [x - 1.184, 11.957, -0.163]], 0, roof, "plan");
}

function sideWindow(f, p) {
  arched(p, 2.051, 8.962, 0.318, 1.877, 1.656, 3.445, cream);
  arched(p, 2.051, 8.962, 0.392, 1.369, 1.533, 3.782, sash);
  p.glass(2.051, 3.948, 0.424, 2.438, 4.891, 1);
  p.box(2.051, 3.261, 0.291, 3.835, 0.366, 0.603, white);
  panel(p, 2.051, 6.293, 0.492, 2.374, 0.161, sash);
  panel(p, 2.051, 3.922, 0.488, 0.131, 4.922, sash);
  window(f, p, 2.055, 13.126, 2.793, 5.324);
}

function arch(f, p) {
  const x = 3.126;
  p.box(x, 1.441, 0.33, 5.515, 7.443, 0.82, cream);
  p.box(x, 1.664, 0.751, 3.821, 7.164, 0.217, wood);
  p.glass(x, 3.915, 0.929, 3.085, 4.471, 1);
  p.box(x + 1.52, 4.578, 1.03, 0.147, 0.669, 0.241, stone);
  arched(p, x, 8.814, 0.772, 2.707, 2.627, 8.514, cream);
  arched(p, x, 8.931, 0.834, 1.872, 1.786, 8.81, sash);
  archTrim(p, x, 8.85, 1.359, 2.375, 2.472, 0.52, white);
  p.box(x, 8.618, 0.981, 5.047, 0.266, 0.58, white);
  for (const s of pair) {
    p.box(x + s * 2.469, 1.588, 0.546, 0.692, 7.353, 1.245, white);
    p.box(x + s * 2.469, 8.425, 0.663, 0.853, 0.471, 1.464, cream);
    if (f.fine) rail(p, x, 8.988, x + 1.299 * s, 10.237, 0.927, 0.103, 0.089, cream);
  }
  const points = arc(x, 8.85, 2.899, 2.987);
  for (const [i, pt] of points.slice(1).entries())
    p.form([points[i], pt, [...pt, 1.438], [...points[i], 1.438]], -0.016, eaves, "plan");
}

// The visible rise along the quadrangle side and its turn in front
// of the return. The two runs terminate at the ends of the landing.
function ramp(p) {
  const x = 5.812, y = 1.584, u = 21.971, v = 2.742;
  p.box(2.929, -1.53, 2.361, 5.934, 3.111, 4.781, brick);
  p.box(2.906, y - 0.224, 2.393, 6.015, 0.233, 4.931, stone);
  for (let j = 0; j < 5; j++) {
    const top = 1.077 - j * 0.491;
    p.box(2.917, -1.641, 5.303 + j * 0.961, 5.509, top + 1.63, 1.044, brick);
    p.box(2.917, top - 0.141, 5.427 + j * 0.961, 5.683, 0.177, 1.011, cream);
  }
  for (const d of [-0.337, -5.461]) {
    const t = corner(p, 0, 0, -1);
    handrail(t, 4.558, y, 9.694, -0.982, d, 2);
  }
  const run = (a, x, y, u, v, z, w) => {
    rail(a, x, y - 0.216, u, v - 0.216, z, 0.407, w, stone);
    for (const d of [z - w / 2 + 0.134, z + w / 2 - 0.134]) {
      a.form([[x, -1.546], [u, -1.546], [u, v - 0.317], [x, y - 0.317]], d, brick);
      handrail(a, x, y, u, v, d, 4);
    }
  };
  handrail(corner(p, 0, 0, -1), 0.783, y, 4.558, y, -0.337, 1);
  run(p, x, y, u, v, 2.718, 4.217);
  p.box(24.257, -1.354, 2.638, 4.653, 4.078, 4.534, brick);
  p.box(24.257, v - 0.25, 2.625, 4.723, 0.265, 4.608, stone);
  handrail(p, u, v, 26.432, v, 4.751, 1);
  const t = corner(p, 24.331, 0, 1);
  handrail(t, -4.747, v, -0.441, v, 2.096, 1);
  run(t, -0.519, v, 4.931, 3.082, 0, 4.583);
}

function roofDetails(f, p) {
  slateRoof(f, p, 0.533, 0x494c50, 0x777b79, 22.49);
  dormer(f, offset(p, 17.194, 24.317, -20.041), 5.273, 5.267);
  p.box(1.517, 30.569, -9.368, 1.842, 9.143, 2.408, brick);
  p.box(1.517, 39.689, -9.368, 2.175, 0.553, 2.739, 0x774133);
  p.box(1.517, 40.218, -9.368, 2.292, 0.227, 2.849, stone);
  p.column(3.275, 33.726, -33.337, 0.81, 3.427, iron);
  p.column(3.275, 37.109, -33.337, 1.112, 0.24, stone);
  p.box(22.662, 35.869, -54.481, 1.818, 0.401, 2.389, brick);
  p.box(22.662, 36.219, -54.481, 1.958, 0.227, 2.551, stone);
  plant(f, p);
}

function clapboard(f, p) {
  const w = f.w, y = f.h, x = w / 2;
  if (f.base > 23.52) {
    f.kind = "metal";
    f.tone = eaves;
    dormer(f, p, w, y);
  } else if (f.base > 21.872) {
    f.kind = "brick";
    f.tone = brick;
  } else if (near(f.base, 14.85)) {
    cornice(f, p, w, y, true);
    window(f, p, x, -1.031, 3.428, 6.051);
  } else if (f.base > 2.47) {
    cornice(f, p, w, y, false);
    if (w > 8) window(f, p, x, 13.884 - f.base, 3.123, 5.759);
    if (w > 8 && f.base < 4) window(f, p, x + 0.572, 4.862 - f.base, 2.869, 5.612);
  } else if (near(y, 12.46)) {
    house(f, p, w, y);
    for (const a of centres(w > 5 ? 2 : 1, x, 2.918)) window(f, p, a, 4.034, w > 5 ? 2.318 : 2.223, 6.299);
    for (const a of centres(w > 5 ? 3 : 2, x, 2.554))
      p.box(a, 11.224, 0.451, 0.343, 0.851, 0.692, cream);
  } else {
    house(f, p, w, y);
    if (f.front) {
      roofDetails(f, p);
      window(f, p, 7.241, 4.139, 3.547, 6.431);
      window(f, p, 7.241, 13.814, 3.426, 6.051);
      p.form(arc(2.683, 7.419, 1.097, 0.8, 24, 0, 2 * Math.PI).slice(1), 0.226, blue);
      if (f.fine) {
        for (const j of [-1, 0, 1]) panel(p, 2.683, 7.375 + j * 0.178, 0.272, j === 0 ? 1.441 : 0.821, 0.067, cream);
        p.box(11.278, 8.346, 0.318, 0.469, 1.147, 0.749, iron);
        p.box(11.278, 8.512, 0.689, 0.289, 0.764, 0.15, cream);
      }
    } else if (near(w, 20.18)) {
      const upper = projectingStorey(f, p, w, y, 1.133);
      const outer = [2.841, 17.364];
      for (const x of centres(2, w / 2, 9.361))
        for (const u of centres(2, x, 3.846)) window(f, upper, u, 12.927, 3.268, 6.72, true);
      for (const u of [...outer, ...centres(2, w / 2, 3.647)]) window(f, p, u, 4.752, 2.677, 4.302, true);
      for (const x of [6.039, 14.114]) p.box(x, 1.695, 0.307, 0.489, 9.212, 0.995, white);
      p.column(w - 0.24, -0.949, 0.819, 0.29, 11.903, eaves);
    } else if (near(w, 23.68)) {
      const upper = projectingStorey(f, p, w, y, 0.566);
      for (const u of [3.964, 7.807, 13.93, 19.786]) window(f, upper, u, 12.984, 3.238, 6.609, u < 10);
      for (const u of [0.348, 9.968, 18.248, w - 0.347]) {
        p.box(u, 1.674, 0.229, 0.274, 8.914, 0.56, cream);
        p.box(u, 10.177, 0.383, 0.545, 0.423, 0.844, white);
      }
      window(f, p, 5.013, 4.641, 2.592, 4.756);
      oriel(f, p);
    } else if (near(w, 4.13)) {
      sideWindow(f, p);
    } else if (near(y, 20.59)) {
      if (w > 20) {
        arch(f, p);
        ramp(p);
        for (const u of [10.86, 17.594]) window(f, p, u, 4.108, 3.098, 5.931);
      } else {
        for (const u of [3.746, 10.852]) window(f, p, u, 4.112, 3.126, 5.891);
      }
      for (const u of centres(3, x, w / 3.286)) window(f, p, u, 13.082, 3.029, 5.304);
      p.box(x, 11.709, 0.218, w + 0.516, 0.322, 0.669, white);
    } else if (w > 5.891) {
      const n = w > 24 ? 3 : w > 14 ? 2 : 1;
      for (const u of centres(n, x, w / n)) {
        window(f, p, u, 4.124, 3.258, 6.271);
        if (y > 15) window(f, p, u, 13.837, 3.193, 6.148);
      }
    }
  }
}

export function draw(f, p) {
  if (f.base + f.h > 44 || f.base + f.h < 9.71) stebbins(f, p);
  else clapboard(f, p);
  return true;
}
