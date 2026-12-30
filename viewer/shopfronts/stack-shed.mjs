// The gable and both circular stacks are already on 999-3488.
// The office, tall plant and covered bins are three other City rows.
import { signature } from "../homes/roof-levels.mjs";
import { screenedGlass } from "../screened-glass.mjs";
import { rail } from "../district-stonework.mjs";

const fog = 0xafc4cb,
  light = 0xd7deda,
  steel = 0x919ea3,
  rim = 0x657277,
  roof = 0x484a4a,
  shadow = 0x282d2e,
  oxide = 0xa54a40;
export const stackShed = {
  6496: {
    bearing: 217.47,
    frontWidth: 61.51,
    minW: 3,
    minH: 5,
    requiresTerrain: true,
    courtView: [11809, -2315, 11813, -2268],
    kind: "vertical siding",
    tone: fog,
    roof,
    floors: 1,
    displayShape: pitch,
    paint: shed,
    exteriorNote:
      "The City mesh locates both stacks. The 2021 laser scan gives the pitches and places the ridge about 2½ feet lower in Walk. A 2008 view shows three high windows and a broad louver. A 2024 case photo still shows the stacks. A 2026 overhead view shows six circles at the east gable. The fan housing, stack tops, service lines, hidden walls and colors are estimates.",
  },
};

// Local feet from the west corner. Intersect the two measured planes
// at both ends. Keep the seats of the original stacks on the near slope.
const ridge = (x) => (20.7895 + 0.00157 * x) / 0.79718;
function surface(x, y) {
  return Math.min(18.37344 - 0.00093 * x + 0.39747 * y, 39.16294 + 0.00064 * x - 0.39971 * y);
}
function pitch(shape, size) {
  if (signature(shape) !== 1086374497) return shape;
  const vertices = shape.vertices.slice();
  const sx = vertices[3] - vertices[0],
    sy = vertices[4] - vertices[1];
  const width = Math.hypot(sx, sy),
    u = sx / width,
    v = sy / width;
  for (let i = 0; i < 74; i++) {
    if (i === 0 || i === 3 || i === 5 || i === 8) continue;
    const k = i * 3,
      dx = vertices[k] - vertices[0],
      dy = vertices[k + 1] - vertices[1];
    const x = dx * u + dy * v;
    let y = dy * u - dx * v;
    if (i === 4 || i === 9) {
      const move = ridge(x) - y;
      vertices[k] -= move * v;
      vertices[k + 1] += move * u;
      y += move;
    }
    const cap = i >= 10 && vertices[k + 2] - size.base > 31;
    vertices[k + 2] = size.base + (cap ? (i < 42 ? 37.68 : 35.81) : surface(x, y));
  }
  return { ...shape, vertices };
}
function flue(p, x, y, d, top) {
  const low = surface(x, y - d / 2) - 0.18;
  const joint = surface(x, y + d / 2) + 0.72;
  p.column(x, low, -y, d + 0.41, joint - low, oxide);
  p.column(x, joint - 0.18, -y, d + 0.59, 0.184, rim);
  p.column(x, joint - 0.129, -y, d + 0.142, top - joint + 0.081, 0xc5c7bf);
  p.column(x, top - 4.126, -y, d + 0.214, 0.133, rim);
  p.column(x, top - 0.151, -y, d + 0.255, 0.185, steel);
  p.column(x, top + 0.025, -y, d - 0.155, 0.048, shadow);
}

function shed(f, p) {
  const w = f.w;
  p.box(w / 2, 0.21, 0.043, w, 0.612, 0.144, steel);
  if (f.front) {
    flue(p, 45.136, 21.978, 3.058, 37.68);
    flue(p, 24.719, 7.353, 2.349, 35.81);
    p.box(w / 2, 18.03, 0.092, w + 0.23, 0.373, 0.29, rim);
    p.box(w / 2, 18.32, 0.169, w + 0.38, 0.138, 0.407, roof);
    p.box(w / 2, 28.655, -26.139, w + 0.48, 0.214, 0.579, rim);
    windows(p);
    yard(p);
  } else if (w > 60) {
    p.box(w / 2, 18.286, 0.092, w + 0.23, 0.374, 0.298, rim);
    p.box(w / 2, 18.612, 0.165, w + 0.38, 0.128, 0.398, roof);
  } else {
    const west = f.bearing > 300,
      x = west ? 0 : 61.507;
    const peak = ridge(x),
      at = west ? w - peak : peak;
    const eaves = surface(x, west ? w : 0),
      far = surface(x, west ? 0 : w);
    rail(p, -0.148, eaves, at, surface(x, peak) + 0.072, 0.085, 0.314, 0.337, rim);
    rail(p, at, surface(x, peak) + 0.072, w + 0.18, far, 0.085, 0.314, 0.337, rim);
    if (west) service(p, at, surface(x, peak));
  }
  for (const x of [0.133, w - 0.133]) p.box(x, 0.392, 0.087, 0.227, 17.835, 0.193, light);
  return true;
}
// A lit edge above a concrete screen is not evidence of a door.
// Keep the lower wall closed. The wide opening is an opaque bank of fins.
function windows(p) {
  for (const [x, w, sill, head] of [
    [10.79, 3.8, 10.55, 13.25],
    [30.99, 3.6, 10.16, 13.01],
    [51.53, 3.76, 10.11, 12.74],
  ]) {
    const h = head - sill;
    p.box(x, sill - 0.149, 0.042, w + 0.307, h + 0.296, 0.128, rim);
    p.glass(x, sill, 0.136, w, h, screenedGlass, x * 0.019);
    for (const a of [x - w / 2 - 0.036, x + w / 2 + 0.036])
      p.box(a, sill - 0.074, 0.134, 0.144, h + 0.148, 0.123, steel);
    for (const y of [sill - 0.153, head - 0.057]) p.box(x, y, 0.159, w + 0.41, 0.147, 0.327, light);
    p.box(x, head - 0.682, 0.166, w, 0.093, 0.106, steel);
    p.box(x - 0.256, sill, 0.178, 0.107, h - 0.688, 0.108, steel);
  }
  const center = 24.545;
  p.box(center, 9.785, 0.068, 6.51, 3.391, 0.218, shadow);
  for (const x of [21.284, 27.806]) p.box(x, 9.697, 0.177, 0.193, 3.576, 0.268, fog);
  for (let k = 0; k <= 10; k++) p.box(center, 9.75 + 0.326 * k, 0.263, 6.466, 0.143, 0.213, steel);
  p.box(center, 13.141, 0.176, 6.872, 0.154, 0.498, light);
  p.box(39.945, 12.224, 0.704, 0.88, 0.61, 1.626, light);
  p.column(39.945, 0.412, 1.207, 0.673, 12.087, steel);
  p.column(39.945, 10.271, 1.207, 0.834, 0.2, rim);
  p.box(39.945, 10.246, 0.69, 0.964, 0.153, 1.512, steel);
  p.box(8.377, 12.176, 0.482, 0.235, 8.039, 0.244, steel);
  for (const y of [12.312, 16.784]) p.box(8.377, y, 0.25, 0.451, 0.185, 0.559, rim);
}

function service(p, at, peak) {
  p.box(at, peak - 1.627, 0.133, 0.39, 1.467, 0.329, steel);
  p.box(at, peak - 1.12, 0.55, 0.811, 0.407, 0.903, rim);
  p.box(at, peak - 1.182, 0.726, 0.61, 0.097, 0.427, light);
  // The white door and service boxes lower in the same view are
  // on a separate, thirteen-foot-high structure in front of the gable.
}
// A yard strip extends between the measured wall and mapped
// paving. The 2023 and 2026 flights also show the low run parallel
// to this wall. Place the casing at the observed changes of height.
function yard(p) {
  p.apron(
    [
      [-0.256, -0.571],
      [-0.243, 7.958],
      [5.541, 7.963],
      [11.966, 5.78],
      [40.696, 5.817],
      [61.765, 3.679],
      [61.755, -0.461],
    ],
    0x948f8a,
  );
  p.column(2.756, 0.238, 3.693, 3.101, 8.487, light);
  p.column(2.756, 8.675, 3.693, 3.237, 0.236, steel);
  p.column(2.756, 8.846, 3.693, 2.991, 0.182, light);
  p.column(2.756, 1.148, 3.693, 3.197, 0.189, rim);
  p.box(20.68, 0.225, 4.49, 32.74, 2.974, 1.825, steel);
  p.box(20.68, 3.114, 4.49, 32.917, 0.239, 2.045, light);
  p.box(38.332, 0.177, 4.259, 2.678, 5.078, 1.588, rim);
  p.box(38.332, 5.203, 4.259, 2.84, 0.257, 1.755, steel);
  rail(p, 12.106, 4.667, 26.39, 4.726, 1.56, 0.344, 0.323, light);
  for (const x of [12.118, 17.532, 22.914, 26.278]) p.column(x, 0.341, 1.575, 0.253, 4.231, rim);
  for (const x of [6.428, 13.275, 19.928, 26.432, 33.155]) {
    p.box(x, 0.262, 5.434, 0.242, 3.012, 0.163, rim);
  }
  // The pad at the east gable predates the six circular openings
  // in the 2026 view. The enclosure below the fans is an estimate.
  p.apron(
    [
      [61.52, -0.459],
      [72.939, -0.421],
      [76.224, -3.789],
      [76.31, -30.979],
      [61.383, -31.691],
    ],
    0x959492,
  );
  p.box(66.417, 0.169, -13.427, 8.512, 1.201, 13.636, steel);
  p.box(66.357, 1.31, -13.425, 7.827, 5.196, 12.94, 0x8fa69e);
  for (const x of [64.397, 68.244])
    for (const y of [9.334, 13.411, 17.458]) {
      p.column(x, 6.463, -y, 3.52, 0.24, rim);
      p.column(x, 6.677, -y, 3.054, 0.087, shadow);
      p.column(x, 6.74, -y, 0.491, 0.141, steel);
      for (const turn of [0, Math.PI / 2]) p.box(x, 6.771, -y, 3.142, 0.098, 0.099, rim, 0, turn);
    }
  for (const y of [8.01, 11.594, 15.134, 18.724]) p.box(70.291, 1.318, -y, 0.183, 5.13, 0.202, light);
  p.box(65.75, 0.223, -25.88, 8.35, 7.843, 8.42, steel);
  p.box(65.75, 8.027, -25.88, 8.665, 0.487, 8.679, light);
}
