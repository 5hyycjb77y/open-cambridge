// Geometric weaves for the displays on Broadway. Each motif is built
// here. Keep the rod and selvages at middle distance and reserve the
// smaller diamonds and fringe for the sidewalk.
import { stroke } from "../district-stonework.mjs";
import { band, entrance, facing, light, letters, cream, iron, brass } from "./joinery.mjs";

const indigo = 0x364853,
  madder = 0x963834,
  saffron = 0xd29348,
  flax = 0xdfcc99,
  jade = 0x517573;
function diamond(p, x, y, z, w, h, c) {
  p.form(
    [
      [x - w, y],
      [x, y + h],
      [x + w, y],
      [x, y - h],
    ],
    z,
    c,
  );
}

function carpet(f, p, x, width, y, height, field, ink, rows, cols) {
  const half = width / 2,
    top = y + height;
  p.box(x, y, 0.534, width, height, 0.069, field);
  if (f.dist > 218) return;
  for (const s of [-1, 1]) {
    p.box(x + s * (half - 0.117), y + 0.051, 0.583, 0.084, height - 0.102, 0.046, ink);
    p.box(x, s === 1 ? top - 0.205 : y + 0.139, 0.583, width - 0.17, 0.064, 0.05, ink);
  }
  const nx = f.fine ? cols : 1,
    ny = f.fine ? rows : 1,
    dx = (width - 0.4) / nx,
    dy = (height - 0.486) / ny;
  for (let i = 0; i < nx; i++)
    for (let j = 0; j < ny; j++) {
      const u = x + (i - (nx - 1) / 2) * dx;
      const v = y + height / 2 + (j - (ny - 1) / 2) * dy;
      diamond(p, u, v, 0.578, dx * 0.505, dy * 0.502, ink);
      diamond(p, u, v, 0.593, dx * 0.402, dy * 0.383, (i + j) % 2 ? field : flax);
      if (f.fine) {
        diamond(p, u, v, 0.61, dx * 0.26, dy * 0.244, (i + j) % 2 ? cream : ink);
        diamond(p, u, v, 0.623, dx * 0.102, dy * 0.095, indigo);
      }
    }
  if (!f.fine) return;
  for (let a = x - half + 0.151; a < x + half - 0.03; a += 0.171)
    p.box(a, y - 0.152, 0.546, 0.054, 0.167, 0.046, flax);
  for (const a of [x - half + 0.194, x + half - 0.194]) p.box(a, top - 0.09, 0.556, 0.127, 0.26, 0.178, indigo);
}

// The return shows only a small portion of the painted wall. Use a
// simple landscape confined to the colour field in that view.
function hillside(p) {
  const sky = 0x8bb8bc;
  p.box(23, 1.52, 0.061, 23.52, 10.15, 0.14, sky);
  p.form(
    [
      [11.31, 1.58],
      [11.31, 7.85],
      [16.3, 5.38],
      [21.13, 8.18],
      [28.3, 5.33],
      [34.67, 6.91],
      [34.67, 1.58],
    ],
    0.15,
    jade,
  );
  p.form(
    [
      [11.31, 1.58],
      [11.31, 3.23],
      [21.03, 4.99],
      [28.04, 4.42],
      [34.67, 4.96],
      [34.67, 1.58],
    ],
    0.171,
    0x427678,
  );
  stroke(p, 18.51, 8.02, 21.16, 9.49, 0.162, 0.27, cream);
  stroke(p, 21.16, 9.49, 23.7, 8.23, 0.162, 0.27, cream);
}

export function rugs(f, p) {
  const { w, h } = f;
  if (!f.front && !facing(f, 114)) return;
  band(f, p, h - 0.37, 0.37, 0.56, 0x9e7158);
  band(f, p, h - 1.54, 0.16, 0.181, 0xba8061);
  if (f.fine)
    for (let x = 0.25; x < w - 0.25; x += 0.496) p.box(x, h - 1.33, 0.057, 0.064, 0.81, 0.133, 0x73473a);
  if (!f.front) {
    entrance(f, p, 6.71, 4.82, 8.12, cream);
    hillside(p);
    return true;
  }
  for (const [x, a] of [
    [6.65, 8.7],
    [18.32, 8.8],
    [29.5, 8.93],
    [38.6, 5.81],
    [49.87, 4.54],
    [57.91, 8.06],
    [72.34, 8.44],
  ]) {
    light(f, p, x, 3.49, a, 5.17, {
      frame: iron,
      kind: 6,
      seed: 0.62,
      sill: flax,
      rows: 2,
      split: 0.55,
      cols: Math.round(a / 2.23),
      bar: 0.091,
    });
    const count = Math.floor(a / 0.82);
    if (f.fine)
      for (let i = 0; i < count; i++)
        p.box(x + a * ((i + 0.5) / count - 0.5), 3.43, 0.312, 0.049, 5.22, 0.065, indigo);
  }
  for (const x of [44.48, 64.79]) entrance(f, p, x, 4.33, 8.63, iron);
  for (const [start, end] of [
    [3, 41.7],
    [47.27, 62.31],
    [67.41, 76.98],
  ])
    p.box((start + end) / 2, 6.36, 0.55, end - start, 0.081, 0.089, iron);
  const pieces = [
    [7.32, 5.23, 2.21, 4.03, indigo, flax, 3, 4],
    [15.22, 3.81, 2.05, 4.21, flax, madder, 3, 2],
    [20.2, 4.42, 2.06, 4.22, madder, flax, 1, 1],
    [28.95, 6.91, 2.09, 4.21, indigo, saffron, 4, 5],
    [35.48, 3.99, 1.97, 4.32, jade, cream, 2, 2],
    [39.65, 3.27, 1.97, 4.33, flax, indigo, 2, 3],
    [49.41, 3.13, 2.18, 4.11, madder, indigo, 1, 1],
    [52.72, 2.71, 1.96, 4.34, saffron, cream, 2, 2],
    [55.82, 2.97, 1.78, 4.51, cream, jade, 1, 1],
    [58.46, 2.17, 1.8, 4.49, flax, madder, 1, 1],
    [61.03, 2.72, 1.61, 4.69, jade, flax, 4, 2],
    [69.21, 3.12, 1.59, 4.7, 0x95a6a8, cream, 2, 2],
    [73.79, 5.62, 1.36, 4.95, 0xc0664b, flax, 5, 5],
  ];
  for (const args of pieces) carpet(f, p, ...args);
  p.box(44.11, 9.18, 0.189, 11.77, 3.09, 0.45, cream);
  for (const x of [39.34, 48.86]) {
    diamond(p, x, 10.72, 0.431, 0.71, 1.12, jade);
    diamond(p, x, 10.72, 0.447, 0.43, 0.69, brass);
    diamond(p, x, 10.72, 0.469, 0.19, 0.34, cream);
  }
  letters(f, p, 44.11, 10.51, 0.438, 6.93, 1.61, "YAYLA", indigo);
  letters(f, p, 44.11, 9.38, 0.441, 7.55, 1.21, "TRIBAL RUGS", madder);
  return true;
}
