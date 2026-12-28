// A small, original stone figure in the front bed. The paired silhouettes,
// plinth and placement are estimated from the tourism and directory views.
// Use rings at different heights so it also reads in profile from the street.
import { pivot } from "../neighborhood-joinery.mjs";
const white = 0xe1dbce,
  chalk = 0xc8c5b7,
  shadow = 0xb1ae9f;
function shape(p, bands, steps = 12, fold = 0) {
  let prior;
  for (const [x, y, d, w, b, tone = chalk] of bands) {
    const row = Array.from({ length: steps }, (_, i) => {
      const a = (i * 2 * Math.PI) / steps,
        r = i % 2 ? 1 : 1 - fold;
      return [x + w * Math.cos(a) * r, y, d + b * Math.sin(a) * r];
    });
    if (prior)
      for (let i = 0; i < steps; i++) {
        const j = (i + 1) % steps;
        const [a, , c] = prior[i],
          [u, , v] = prior[j];
        p.form([prior[i], prior[j], row[j], row[i]], 0, tone, Math.abs(a - u) > Math.abs(c - v) ? "wall" : "side");
      }
    prior = row;
  }
  p.form(prior, 0, white, "plan");
}
function head(p, x, y, d, r, hair) {
  shape(p, [
    [x, y, d, r * 0.53, r * 0.58],
    [x, y + 0.34 * r, d + 0.24 * r, r * 0.84, r * 0.97, white],
    [x, y + 0.96 * r, d + 0.12 * r, r, 1.11 * r, white],
    [x, y + 1.46 * r, d, r * 0.9, 1.12 * r, white],
    [x, y + 1.82 * r, d - 0.09 * r, r * 0.66, 0.86 * r, hair],
    [x, y + 2.04 * r, d - 0.1 * r, r * 0.28, r * 0.4, hair],
  ]);
  p.box(x, y + 0.67 * r, d + 1.24 * r, r * 0.23, r * 0.37, r * 0.27, chalk);
}
function statue(f, p) {
  const x = 30.4,
    z = 17.11,
    y = (f.rise?.(x, z) ?? 0) + 0.27;
  const q = pivot({ ...p, form: p.object ?? p.form }, x, z, -0.055, y);
  q.box(0, -0.33, 0, 3.52, 0.55, 3.53, shadow);
  q.box(0, 0.16, 0, 2.72, 3.13, 2.72, chalk);
  q.box(0, 3.23, 0, 2.88, 0.24, 2.88, white);
  q.column(0, 3.45, 0, 1.99, 0.24, shadow);
  const close = f.dist < 156;
  shape(
    q,
    [
      [0, 3.64, 0, 1, 0.82],
      [-0.02, 4.27, 0, 0.91, 0.77, white],
      [0, 6.18, 0, 0.67, 0.56],
      [-0.04, 6.76, 0.04, 0.73, 0.63, white],
      [-0.04, 6.87, 0.04, 0.76, 0.62, shadow],
      [-0.07, 7.79, 0.02, 1.04, 0.69],
      [-0.1, 8.07, -0.04, 0.82, 0.58, white],
      [-0.13, 8.43, 0.01, 0.35, 0.34],
    ],
    close ? 20 : 10,
    close ? 0.111 : 0,
  );
  head(q, -0.16, 8.39, 0.04, 0.47, shadow);
  if (!close) return;
  // Small forward-leaning figure, supported on the raised forearm.
  shape(q, [
    [0.26, 7.29, 0.42, 0.42, 0.36],
    [0.63, 7.59, 0.54, 0.49, 0.44, white],
    [0.82, 8.12, 0.44, 0.35, 0.33],
    [0.87, 8.68, 0.47, 0.43, 0.37, white],
    [0.92, 8.87, 0.44, 0.2, 0.19],
  ]);
  head(q, 0.92, 8.86, 0.47, 0.236, chalk);
  shape(q, [
    [-0.82, 6.84, 0.51, 0.25, 0.32],
    [-0.92, 7.08, 0.47, 0.39, 0.49],
    [-0.72, 7.56, 0.34, 0.41, 0.45, white],
    [-0.64, 7.95, 0.06, 0.36, 0.34],
    [-0.6, 8.07, 0.05, 0.17, 0.22],
  ]);
  shape(q, [
    [0.24, 6.84, 0.35, 0.27, 0.32],
    [0.52, 7.08, 0.47, 0.55, 0.52, white],
    [0.64, 7.39, 0.64, 0.49, 0.41],
    [0.62, 7.56, 0.48, 0.29, 0.27],
  ]);
  q.box(-0.27, 7.29, 0.86, 1.21, 0.46, 0.48, white, 0.37);
  q.box(0.33, 7.61, 0.86, 0.53, 0.28, 0.36, chalk, 0.48);
  q.box(0.51, 8.34, 0.63, 0.77, 0.17, 0.22, white, 0.24);
}
export function garden(f, p) {
  if (f.dist < 332) statue(f, p);
  const shrubs = [
    [18.4, 6.11],
    [50.4, 6.31],
  ];
  if (f.dist < 145)
    for (const [x, z] of shrubs) {
      const y = (f.rise?.(x, z) ?? 0) + 0.42;
      for (let j = 0; j < 27; j++) {
        const a = j * 2.4,
          r = Math.sqrt((j + 0.5) / 27),
          s = Math.sqrt(1 - r * r);
        const q = pivot(p, x + 3.42 * r * Math.sin(a), z + 3.26 * r * Math.cos(a), -a);
        q.column(0, y + 1.75 + 2.49 * s, 0, 0.36 + 0.11 * (j % 3), 0.36, [0xde9b98, 0xe7c2c0, 0xc87581][j % 3]);
      }
    }
}
