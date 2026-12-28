// The pale house at the back of Bunting Quadrangle. 38 Concord.
// Measured from the long Parker Street side, with the porch to the
// left and the two low angled bays on the other side, facing No. 36.
import { centres, pair, rail } from "../district-harvard-stone.mjs";
import { arcade } from "../shopfronts/arcade.mjs";
import { facet, projectWall } from "./facets.mjs";
import { corner, offset, panel } from "./panels.mjs";
import { local, slateRoof, slateSkirt } from "./roof.mjs";
import { site } from "./site.mjs";

const boards = 0xb6c9c4, ivory = 0xe8e8d5, white = 0xf6f3e3, shadow = 0xaaa895;
const slate = 0x54565d, skirt = 0x636c7a, joint = 0x49505a, copper = 0x77988c;
const dark = 0x393632, red = 0x71302b, brass = 0xbfa174, iron = 0x34393a;
const base = 0x824938, granite = 0xabaa9e, brick = 0x8f5a47;

export const studies = {
  9515: site(9515, "38 Concord Avenue · Bunting Quadrangle", "wood", boards,
    slate, 3, 311.68, 40.38, {
      minW: 2, minH: 3, seams: true, groundSection: true, crown: [38, brick, "brick"], openRoof: bayRoof,
    }),
};

const near = (x, y) => Math.abs(x - y) < 0.055;
const oriel = f => !f.base && near(f.h, 23.42);

// Replace just the three planes on the copper roof with a shallower
// fall above the surveyed angled cheeks. Leave the original model intact.
function bayRoof(frames, roof) {
  const front = frames.find(({ f }) => f.front)?.f;
  if (!front || !near(front.w, 40.38) || !near(front.bearing, 311.68)
    || frames.filter(({ f }) => oriel(f)).length !== 3 || !roof) return;
  const points = [[-0.05, 26.42, -20.36], [-0.06, 23.42, -27.12], [-5.5, 23.42, -24.11],
    [-5.07, 23.42, -17.52], [-0.03, 23.42, -14.58]];
  const index = v => {
    const a = local(front, ...v);
    return points.findIndex(pt => pt.every((x, i) => near(x, a[i])));
  };
  const panels = roof.filter(t => t.every(v => v[2] > 22 && v[2] < 27));
  if (panels.map(t => t.map(index).sort().join("")).sort().join("/") === "012/023/034")
    return panels;
}

function windowFrame(f, p, x, y, w = 3.01, h = 6.02) {
  const width = w + 0.862;
  panel(p, x, y - 0.307, 0.064, width + 0.219, h + 0.965, shadow);
  p.box(x, y - 0.208, 0.116, width, h + 0.68, 0.24, ivory);
  panel(p, x, y - 0.117, 0.259, w + 0.28, h + 0.311, dark);
  p.glass(x, y, 0.299, w, h, 0);
  p.box(x, y - 0.359, 0.209, width + 0.199, 0.238, 0.655, white);
  panel(p, x, y + h / 2 - 0.083, 0.364, w + 0.21, 0.166, dark);
  if (f.fine) {
    p.box(x, y + h + 0.436, 0.181, width + 0.164, 0.155, 0.376, white);
    panel(p, x, y, 0.347, 0.083, h, dark);
  }
}

function plinth(p, w) {
  p.box(w / 2, -1.89, 0.011, w, 4.73, 0.326, base);
  p.box(w / 2, 2.72, 0.119, w + 0.125, 0.478, 0.399, ivory);
  p.box(w / 2, 3.134, 0.177, w + 0.263, 0.191, 0.614, white);
}

function cellar(p, x) {
  p.box(x, -0.093, 0.22, 2.96, 2.331, 0.212, granite);
  panel(p, x, 0.14, 0.342, 2.49, 1.93, dark);
  panel(p, x, 0.14, 0.367, 0.132, 1.93, ivory);
}

function dormer(f, p, x) {
  p.box(x, 27.35, -1.25, 5.054, 6.454, 3.098, shadow);
  p.box(x, 27.57, 0.34, 4.811, 6.237, 0.324, ivory);
  windowFrame(f, offset(p, x, 0, 0.48), 0, 27.94, 3.043, 5.03);
  for (const s of pair) {
    p.box(x + 2.119 * s, 27.42, 0.551, 0.445, 6.241, 0.421, white);
    p.box(x + 2.119 * s, 33.02, 0.681, 0.666, 0.569, 0.715, ivory);
    const l = x + 3.35 * s;
    p.form([[l, 33.712, 1.352], [x, 35.29, 1.352],
      [x, 35.29, -2.276], [l, 33.712, -2.276]], 0, copper, "plan");
    rail(p, l, 33.67, x, 35.226, 1.037, 0.233, 0.604, white);
  }
  p.form([[x - 3.161, 33.59], [x + 3.161, 33.59], [x, 35.16]], 0.834, ivory);
  p.box(x, 33.424, 0.68, 6.27, 0.293, 1.08, ivory);
  p.box(x, 33.649, 0.829, 6.641, 0.128, 1.15, white);
}

function roofline(f, p, w, dormers, brackets) {
  for (const x of [0.288, w - 0.288]) {
    p.box(x, 3.27, 0.075, 0.704, 22.74, 0.346, ivory);
    if (f.fine) p.box(x, 25.044, 0.253, 0.957, 0.724, 0.488, white);
  }
  p.box(w / 2, 25.428, 0.092, w + 0.354, 1.073, 0.442, ivory);
  p.box(w / 2, 26.21, 0.257, w + 1.017, 0.278, 0.93, shadow);
  p.box(w / 2, 26.46, 0.448, w + 2.63, 0.311, 1.78, ivory);
  p.box(w / 2, 26.749, 0.584, w + 3.01, 0.428, 1.99, white);
  p.box(w / 2, 27.143, 0.592, w + 3.31, 0.248, 2.17, copper);
  if (f.dist < 311) for (const x of brackets) {
    for (const a of centres(2, x, 0.691)) {
      p.box(a, 25.23, 0.311, 0.28, 1.231, 0.564, ivory);
      p.box(a, 25.866, 0.724, 0.356, 0.617, 1.239, white);
      if (f.fine) p.box(a, 25.565, 0.606, 0.287, 0.411, 0.58, shadow);
    }
  }
  if (f.fine) for (const x of centres(62, w / 2, w / 62))
    p.box(x, 26.22, 0.827, 0.31, 0.258, 0.302, ivory);
  slateSkirt(f, p, w, 27.28, 36.37, skirt, joint);
  p.box(w / 2, 35.96, -1.248, w - 0.884, 0.422, 1.781, ivory);
  p.box(w / 2, 36.29, -1.614, w - 0.772, 0.221, 2.547, slate);
  p.box(w / 2, 36.266, -0.612, w - 0.637, 0.261, 0.696, copper);
  for (const x of dormers) dormer(f, p, x);
}

function door(p, x, y, w, solid = false) {
  p.box(x, y, 0.14, w + 1.497, 8.69, 0.374, white);
  p.box(x, y, 0.391, w + 0.344, 8.26, 0.284, dark);
  p.box(x, y + 0.06, 0.58, w, 7.045, 0.181, red);
  if (solid) {
    for (const a of centres(2, x, w * 0.41)) panel(p, a, y + 2.924, 0.704, w * 0.32, 3.78, 0x65241f);
  } else p.glass(x, y + 2.79, 0.718, w - 0.753, 3.576, 0);
  p.glass(x, y + 7.388, 0.599, w, 0.728, 0);
  for (const a of centres(2, x, w * 0.41)) panel(p, a, y + 0.465, 0.693, w * 0.32, 1.957, 0x552523);
  p.box(x - w * 0.39, y + 2.85, 0.75, 0.139, 0.68, 0.139, brass);
}

function porch(f, p) {
  const q = corner(p, -0.14, -20.91, -1), top = 3.014;
  q.box(0, -0.42, -0.164, 13.33, 15.041, 0.411, boards);
  q.box(0, 0.08, 2.462, 11.71, top - 0.29, 5.23, base);
  q.box(0, top - 0.266, 2.476, 12.177, 0.266, 5.251, granite);
  q.box(0, 13.363, 3.133, 12.794, 0.826, 6.672, ivory);
  q.box(0, 14.06, 3.199, 13.163, 0.298, 6.817, white);
  q.box(0, 14.316, 3.218, 13.481, 0.222, 6.914, copper);
  door(q, 0, top, 3.99, true);
  // The outer pair of standards frames the full bay. The inner pair
  // springs a shallow arch directly above the stair.
  q.form([[-4.16, 13.472], [-4.16, 12.14], [-3.44, 12.18], [-2.45, 12.523],
    [-1.43, 12.741], [0, 12.876], [1.43, 12.741], [2.45, 12.523],
    [3.44, 12.18], [4.16, 12.14], [4.16, 13.472]], 5.08, ivory);
  q.box(0, 12.01, 3.88, 0.092, 1.35, 0.102, iron);
  q.box(0, 11.774, 3.88, 0.414, 0.346, 0.431, brass);
  for (const a of centres(11, 0, 1.164)) {
    q.box(a, 12.778, 5.39, 0.521, 0.731, 0.92, ivory);
    q.box(a, 13.147, 5.606, 0.551, 0.49, 1.318, white);
  }
  for (const s of pair) {
    q.box(3.76 * s, top, 0.186, 1.48, 8.68, 0.359, ivory);
    q.glass(3.76 * s, top + 1.576, 0.399, 0.94, 5.019, 0);
    q.box(3.923 * s, top, 4.69, 0.592, 9.871, 0.716, white);
    q.box(3.923 * s, top, 4.69, 0.821, 2.951, 0.858, ivory);
    q.box(3.923 * s, 12.11, 4.69, 0.822, 0.814, 0.938, ivory);
    for (const d of [0.76, 4.57]) {
      q.box(5.278 * s, top, d, 0.62, 10.381, 0.648, ivory);
      for (const y of [top, 12.69])
        q.box(5.278 * s, y, d, 0.913, 0.784, 0.886, white);
      if (f.fine) q.box(5.278 * s, 12.967, d, 1.247, 0.429, 1.249, ivory);
    }
  }
  const low = Math.min(1.27, (f.rise?.(-10.18, -20.91) ?? 0.34) + 0.226);
  const dh = (top - low) / 5;
  for (let j = 1; j < 5; j++)
    q.box(0, low - 0.642, 4.608 + j * 1.176, 7.003, top - low + 0.642 - dh * j, 1.216, granite);
  for (const s of pair) {
    const hand = corner(q, s * 3.247, 5.14, -1);
    for (const a of [0, 4.426]) hand.box(a, top - dh * a / 1.176 - 0.47, 0, 0.439, 3.615, 0.439, ivory);
    rail(hand, -0.41, top + 2.94, 4.711, top + 2.94 - dh * 4.355, 0, 0.264, 0.44, white);
    if (f.fine) for (let j = 1; j < 10; j++)
      hand.box(0.443 * j, top - dh * j * 0.377 - 0.665, 0, 0.151, 3.55, 0.141, ivory);
  }
  for (const [x, y] of [[-0.06, -27.12], [-5.5, -24.11], [-5.07, -17.52], [-0.03, -14.58]])
    p.box(x, 14.5, y, 0.51, 9.568, 0.497, ivory);
  const edge = [[-0.06, 23.42, -27.12], [-5.5, 24.27, -24.11],
    [-5.07, 24.27, -17.52], [-0.03, 23.42, -14.58]];
  for (let i = 1; i < edge.length; i++)
    p.form([[-0.05, 26.42, -20.36], edge[i - 1], edge[i]], 0, copper, "plan");
}

function upperBay(f, p) {
  f.recess = arcade(f, 14.43, [[-Infinity, Infinity, null]]);
  const a = f.w / 2;
  const centre = f.bearing < 60;
  windowFrame(f, p, a, 15.614, centre ? 3.548 : 2.436, 6.225);
  p.box(a, 22.208, 0.249, centre ? 4.82 : 3.761, 0.283, 0.58, ivory);
  for (const x of [0.516, f.w - 0.516]) {
    p.box(x, 14.84, 0.219, 0.583, 7.719, 0.59, ivory);
    if (f.fine) for (const u of centres(3, x, 0.144))
      panel(p, u, 15.38, 0.537, 0.061, 6.558, shadow);
  }
  p.box(a, 14.55, 0.138, f.w + 0.257, 0.508, 0.57, white);
  p.box(a, 22.536, 0.147, f.w + 0.185, 1.673, 0.433, ivory);
  p.box(a, 23.026, 0.344, f.w + 0.532, 0.473, 0.813, white);
  p.box(a, 23.447, 0.235, f.w + 0.616, 0.151, 1.177, copper);
  if (f.fine) for (const x of [0.75, f.w - 0.75])
    p.box(x, 22.42, 0.403, 0.334, 0.733, 0.598, white);
}

// The two ground-floor projections occur only in the newer outline.
// Height and position agree with the twin shelves of scan returns.
function east(f, p) {
  const path = [[0, 0], [4.97, 0], [7.02, 3.17], [13.12, 3.16], [15.54, 0],
    [24.9, 0], [27.08, 3.18], [32.89, 3.15], [35.17, 0], [f.w, 0]];
  f.recess = projectWall(f, path, 14.589);
  for (let i = 1; i < path.length; i++) {
    const q = facet(p, path[i - 1], path[i]), x = q.w / 2;
    plinth(q, q.w);
    if (i === 1 || i === 5 || i === 9) continue;
    const centre = i === 3 || i === 7;
    for (const a of centre ? centres(2, x, 2.727) : [x])
      windowFrame(f, q, a, 5.447, centre ? 1.988 : 2.091, 6.697);
    if (centre) cellar(q, x);
    q.box(x, 13.091, 0.118, q.w + 0.277, 0.97, 0.544, ivory);
    q.box(x, 13.874, 0.265, q.w + 0.608, 0.522, 0.832, white);
    q.box(x, 14.35, 0.275, q.w + 0.686, 0.218, 0.96, copper);
    for (const a of [0.115, q.w - 0.115]) q.box(a, 3.347, 0.076, 0.31, 9.91, 0.317, ivory);
  }
  for (const x of [10.07, 29.99]) {
    p.form([[x - 5.91, 14.5, 0], [x - 3.24, 14.5, 3.841], [x + 3.283, 14.5, 3.841],
      [x + 5.97, 14.5, 0]], 0, copper, "plan");
    windowFrame(f, p, x, 16.838);
  }
}

function back(f, p) {
  plinth(p, f.w);
  windowFrame(f, p, 4.48, 5.627, 2.762, 5.68);
  windowFrame(f, p, 8.39, 5.627, 2.762, 5.68);
  door(p, 13.56, 3.459, 3.11);
  windowFrame(f, p, 19.427, 6.02, 2.842, 4.194);
  for (const x of [0.19, f.w - 0.19]) {
    p.box(x, 3.174, 0.064, 0.469, 10.624, 0.317, ivory);
    p.box(x, 13.576, -1.471, 0.774, 0.58, 3.26, ivory);
  }
  p.box(f.w / 2, 13.576, 0.392, f.w + 0.974, 0.58, 1.241, ivory);
  p.box(f.w / 2, 14.092, 0.587, f.w + 1.237, 0.23, 1.802, copper);
  // The long step polygon runs parallel to the wall. The higher
  // returns and landing are at the NW end, nearest the door.
  const top = 3.46, foot = Math.min(0.43, (f.rise?.(23.49, 2.69) ?? -0.76) + 0.177);
  const rise = (top - foot) / 8;
  p.box(13.37, top - 0.446, 1.912, 5.14, 0.446, 3.818, granite);
  for (const x of [11.05, 15.6]) for (const d of [0.47, 3.56]) {
    p.box(x, -1.56, d, 0.347, top + 1.416, 0.33, iron);
    p.box(x, top, d, 0.119, 3.186, 0.127, iron);
  }
  p.box(13.326, top + 3.124, 3.56, 4.763, 0.122, 0.14, iron);
  p.box(11.05, top + 3.124, 2.022, 0.14, 0.122, 3.24, iron);
  p.box(15.6, top + 3.124, 0.799, 0.14, 0.122, 0.751, iron);
  if (f.fine) {
    for (const x of centres(11, 13.326, 0.379)) p.box(x, top, 3.56, 0.083, 3.199, 0.083, iron);
    for (const d of centres(7, 2.022, 0.386)) p.box(11.05, top, d, 0.083, 3.199, 0.083, iron);
  }
  for (let i = 1; i <= 7; i++)
    p.box(15.435 + i, top - i * rise - 0.211, 2.385, 1.012, 0.211, 2.738, granite);
  for (const d of [1.128, 3.56]) {
    rail(p, 15.51, top - 0.311, 23.56, foot - 0.311, d, 0.436, 0.198, iron);
    rail(p, 15.587, top + 3.138, 23.611, foot + 3.138, d, 0.141, 0.143, iron);
    const count = f.fine ? 21 : 5;
    for (let i = 1; i <= count; i++)
      p.box(15.56 + 8 * i / count, top - 8 * rise * i / count - 0.297, d, 0.083, 3.449, 0.093, iron);
  }
}

function parker(f, p) {
  plinth(p, f.w);
  for (const x of [9.586, 29.624]) {
    windowFrame(f, p, x, 5.768, 3.057, 6.474);
    windowFrame(f, p, x, 16.79);
    cellar(p, x);
  }
  porch(f, p);
  roofline(f, p, f.w, [10.04, 29.88], [1.17, 11.02, 20.07, 29.53, 39.29]);
  const front = facet(p, [-0.091, -40.03], [0, 0]);
  roofline(f, front, front.w, [8.647, 19.433, 30.617], [1.17, 12.078, 26.355, 38.93]);
  const rear = facet(p, [40.38, 0], [40.054, -40.414]);
  roofline(f, rear, rear.w, [8.586, 31.52], [1.17, 11.294, 20.183, 29.719, 39.073]);
  for (const x of [5.23, 14.909, 25.681, 35.33]) windowFrame(f, rear, x, 16.78, 2.86, 5.848);
  const southeast = facet(p, [40.054, -40.414], [-0.091, -40.03]);
  roofline(f, southeast, southeast.w, [9.977, 29.911], [1.19, 10.072, 19.789, 29.822, 38.84]);
  slateRoof(f, p, 0.39, 0x454950, copper, 36.22);
  p.box(20.028, 43.819, -22.29, 4.12, 0.56, 4.362, 0x423e3b);
  p.box(20.028, 44.36, -22.29, 3.742, 0.161, 4.076, 0xbb8068);
  p.box(23.404, 45.282, -9.389, 2.573, 0.796, 4.021, brick);
  p.box(23.404, 46.053, -9.389, 2.834, 0.266, 4.249, granite);
  for (const d of [-10.314, -8.434]) p.box(23.4, 46.303, d, 1.352, 0.107, 1.357, dark);
}

export function draw(f, p) {
  if (f.base) {
    if (f.base > 24) {
      f.tone = skirt;
      f.kind = "shingle";
    }
  } else if (f.front) parker(f, p);
  else if (oriel(f)) upperBay(f, p);
  else if (f.w > 39) east(f, p);
  else if (f.h < 15.2) {
    if (f.w > 20) back(f, p);
    else plinth(p, f.w);
  } else {
    const front = f.bearing < 90;
    plinth(p, f.w);
    windowFrame(f, p, f.w / 2, 5.838, 3.073, 6.856);
    if (front) windowFrame(f, p, f.w / 2, 16.412, 3.073, 6.31);
    cellar(p, f.w / 2);
  }
  return true;
}
