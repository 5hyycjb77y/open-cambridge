// The small white cover behind the West Garage. In 2018 the City
// flight shows material spilling into the yard on the high side.
// The width of the opening and all studs are illustrative.
import { pivot } from "../neighborhood-joinery.mjs";
import { rail } from "../district-stonework.mjs";

export const hospitalYard = {
  name: "Mount Auburn Hospital · Yard shelter",
  kind: "metal",
  tone: 0x93948d,
  roof: 0xe5e4d9,
  floors: 1,
  bearing: 272.313,
  frontWidth: 19.816,
  // The mapped 13.7 ft is already the high edge. Keep the pitched
  // silhouette at distance without claiming a different building height.
  sourcePeak: null,
  sourceDate: null,
  keepSilhouette: true,
  minW: 2.25,
  minH: 5,
  surveyBase: 16.73225,
  seams: true,
  canopy: true,
  shapeNote: "The white sloping roof follows the 2021 survey. The three sides and supports are illustrative.",
  displayShape,
  draw,
};

const steel = 0x7e8583,
  light = 0xd8dcd6,
  soffit = 0x989e99,
  edge = 0xecebe1,
  board = 0x9e9888,
  dark = 0x575e59,
  base = 0x878375;
const height = (x, z) => 13.71232 - 0.00508 * x + 0.18546 * z;

// All copies of a roof vertex share the same height. Retain the exact
// outline and triangulation, including the two short oblique ends.
function displayShape(shape, size) {
  const { vertices: v, index } = shape;
  if (size.base !== 0 || Math.abs(size.h - 13.7) > 0.0001 || v.length !== 135 || index.length !== 75) return shape;
  const vertices = v.slice();
  for (let j = 0; j < v.length; j += 3) {
    const a = v[j] + 6236.8,
      b = v[j + 1] + 1408.9;
    if (v[j + 2] > 0) vertices[j + 2] = height(-0.0404 * a - 0.9992 * b, -0.9992 * a + 0.0404 * b);
  }
  return { ...shape, vertices };
}

function panel(p, f, x, z, u, d) {
  const span = Math.hypot(u - x, d - z);
  const q = pivot(p, x, z, Math.atan2(z - d, u - x));
  const H = height(x, z) - 0.312,
    K = height(u, d) - 0.312;
  // Hem, light upper sheets, and the darker plinth.
  q.box(span / 2, 0.045, 0, span, 5.278, 0.328, base);
  q.box(span / 2, 5.264, 0, span + 0.049, 0.219, 0.457, steel);
  const sheet = [
    [0, 5.378],
    [span, 5.378],
    [span, K],
    [0, H],
  ];
  for (const face of [-1, 1]) q.form(sheet, face * 0.096, face === 1 ? light : board);
  rail(q, 0, H - 0.109, span, K - 0.109, 0, 0.261, 0.348, steel);
  const count = Math.round(span / 3.677);
  for (let j = 0; j <= count; j++) {
    const h = H + ((K - H) * j) / count,
      at = (span * j) / count;
    q.box(at, 0.067, 0, 0.244, h, 0.389, steel);
    if (!f.fine) continue;
    if (j === count) break;
    const bay = span / count;
    for (let i = 1; i < 5; i++) {
      const offset = at + (bay * i) / 5;
      q.box(offset, 5.417, 0, 0.052, H + ((K - H) * offset) / span - 5.51, 0.259, soffit);
    }
    q.box(at + bay / 2, 3.052, 0, bay, 0.045, 0.344, dark);
    q.box(at + bay / 2, 4.167, 0, bay, 0.043, 0.344, dark);
  }
}

function draw(f, p) {
  if (!f.front) return;
  // The high side faces the parking apron. The level through the
  // back of the bay has a separate row of returns at about eight feet.
  panel(p, f, -1.564, -0.825, -1.264, -13.574);
  panel(p, f, -1.264, -13.574, 19.315, -12.982);
  panel(p, f, 19.315, -12.982, 18.793, -0.684);
  p.box(9.062, 7.958, -12.923, 20.171, 0.297, 0.319, steel, 0, -0.029);
  const rim = [
    [-2.506, -0.099],
    [0, 0],
    [19.816, 0],
    [19.856, -1.503],
    [20.162, -13.726],
    [16.457, -13.776],
    [-0.378, -14.297],
    [-2.081, -14.328],
    [-2.479, -1.901],
  ];
  for (let j = 0; j < rim.length; j++) {
    const [x, z] = rim[j],
      [u, d] = rim[(j + 1) % rim.length];
    const a = height(x, z),
      b = height(u, d);
    p.form(
      [
        [x, a - 0.321, z],
        [u, b - 0.321, d],
        [9, height(9, -7) - 0.321, -7],
      ],
      0,
      soffit,
      "plan",
    );
    const q = pivot(p, x, z, Math.atan2(z - d, u - x));
    const width = Math.hypot(u - x, d - z);
    rail(q, 0, a - 0.169, width, b - 0.169, 0, 0.358, 0.127, light);
    rail(q, 0, a + 0.013, width, b + 0.013, 0, 0.084, 0.177, edge);
  }
  rail(p, -2.036, 13.021, 19.562, 12.912, -0.794, 0.65, 0.472, steel);
  for (const [x, z] of [
    [-1.528, -0.886],
    [18.798, -0.723],
  ]) {
    const top = height(x, z) - 0.638;
    p.box(x, 0.016, z, 0.578, top, 0.539, dark);
    p.box(x, 0.082, z, 0.845, 3.163, 0.883, base);
    p.box(x, top - 0.422, z, 0.961, 0.447, 0.861, steel);
    const dir = x < 0 ? 1 : -1;
    p.box(x + dir * 1.345, top - 1.813, z, 3.612, 0.224, 0.186, steel, dir * 0.698);
  }
  if (f.dist < 290) {
    for (let i = 0; i < 19; i++) {
      const x = -1.77 + i * 1.182;
      const d = -14.236 + (x + 1.77) * 0.026;
      const q = pivot(p, x, d, -Math.PI / 2);
      rail(q, 0, height(x, d) + 0.037, -d - 0.108, height(x, -0.108) + 0.037, 0, 0.089, 0.092, light);
      if (!(i % 3)) rail(q, 0, height(x, d) - 0.476, -d - 0.534, height(x, -0.534) - 0.476, 0, 0.32, 0.178, dark);
    }
  }
  p.apron(
    [
      [-1.33, -0.069],
      [18.754, -0.05],
      [18.754, -12.83],
      [-1.058, -13.286],
    ],
    0x898578,
  );
  return true;
}
