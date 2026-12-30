// The 12-by-20-foot metal building on the third side of the Edmunds
// Street bend. The City tile also carries the narrow raised rear piece.
import { pivot } from "../neighborhood-joinery.mjs";
import { weave } from "./wire.mjs";
export const edmunds = {
  name: "Edmunds Street · Green utility building",
  kind: "metal",
  tone: 0x99b29e,
  roof: 0x4b5851,
  floors: 1,
  bearing: 135.01,
  frontWidth: 11.976,
  minW: 2.7,
  minH: 3.45,
  shapeNote:
    "The painted fascia, inset door, worn panels and walk follow the City’s 2024 photograph. The rear and side finishes are estimates.",
  draw,
};

const enamel = 0xa7bea9,
  lip = 0xb7ccbb,
  fold = 0x6a8979,
  seam = 0x597261,
  rust = 0x986442,
  dark = 0x414c45,
  base = 0x807a6c;

function patch(p, x, y, scale, path) {
  // Two areas of lost paint along the right fold. Keep them on this
  // elevation only, independent of the material repeat and the season.
  const center = [x, y];
  const outline = path.flatMap(([a, b], j) => {
    const [c, d] = path[(j + 1) % path.length];
    const split = j % 2 ? 0.93 : 1.041;
    return [
      [x + a * scale, y + b * scale],
      [x + (a * 0.55 + c * 0.45) * scale * split, y + (b * 0.55 + d * 0.45) * scale * split],
    ];
  });
  for (let j = 0; j < outline.length; j++) {
    const k = (j + 1) % outline.length;
    p.form([center, outline[j], outline[k]], 0.107, rust);
  }
}

function wire(f, p) {
  // Last 42 percent of run 7133, between the drive and the utility
  // building. Stop at the mapped end. The gate opening stays open.
  const x = -8.29,
    z = 9.187,
    length = 29.407;
  const q = pivot(p, x, z, -0.7639);
  const y = (f.rise?.(x + 10.617, z + 10.17) ?? 0) + 0.595;
  const h = 6.548,
    color = 0x333b36;
  for (let i = 0; i <= 4; i++) {
    const a = (length * i) / 4,
      base = (f.rise?.(x + (21.237 * i) / 4, z + (20.341 * i) / 4) ?? 0) - 0.36;
    q.column(a, base, 0, i === 4 ? 0.234 : 0.176, y + h - base + 0.27, color);
    q.column(a, y + h + 0.25, 0, i === 4 ? 0.265 : 0.211, 0.115, 0x485348);
  }
  for (const v of [y, y + h]) q.box(length / 2, v - 0.071, 0, length, 0.142, 0.151, color);
  if (f.dist < 106) weave(q, 0, length, y, h, 0, color, null, 0.468);
  if (f.dist < 165) {
    q.box(18.844, y + 3.238, 0.075, 1.004, 1.04, 0.079, 0xcfc8b4);
    q.box(18.844, y + 3.996, 0.138, 0.953, 0.203, 0.064, 0xa34531);
  }
}
function entry(f, p) {
  wire(f, p);
  const d = 3.88,
    y = Math.max(0.535, (f.rise?.(d, 0) ?? 0) + 0.462);
  p.box(d, y - 0.148, 0.168, 3.59, 0.177, 0.738, base);
  p.box(d, y, 0.107, 3.442, 7.06, 0.166, dark);
  p.box(d, y + 0.077, 0.168, 3.259, 6.906, 0.143, enamel);
  for (const x of [d - 1.749, d + 1.749]) p.box(x, y - 0.022, 0.197, 0.113, 7.194, 0.196, fold);
  p.box(d, y + 7.033, 0.182, 3.62, 0.124, 0.219, fold);
  p.box(d + 0.088, y + 4.368, 0.269, 1.168, 1.058, 0.082, 0xe3dfc9);
  p.box(d + 0.088, y + 5.057, 0.322, 1.109, 0.25, 0.059, 0xb55737);
  if (f.fine) {
    for (const h of [1.209, 3.767, 6.098]) p.box(d - 1.647, y + h, 0.306, 0.103, 0.435, 0.112, seam);
    p.box(d + 1.444, y + 3.096, 0.307, 0.081, 0.687, 0.155, dark);
    for (let j = 0; j < 3; j++) p.box(d + 0.088, y + 4.542 + j * 0.142, 0.319, 0.735, 0.054, 0.054, 0x8b887d);
  }
  // Follow the visible concrete strip. The first joints disappear
  // behind the chain link and the walk stops short of the mapped fence.
  p.apron(
    [
      [2.354, 0.13],
      [5.66, 0.13],
      [5.702, 3.829],
      [13.089, 15.399],
      [10.303, 17.074],
      [2.343, 4.962],
    ],
    0xb4ab94,
  );
  if (f.dist < 270) {
    patch(p, 10.778, 6.162, 1.09, [
      [-1.162, 0.263],
      [-0.887, 0.66],
      [-0.413, 0.739],
      [-0.109, 1.102],
      [0.366, 1.371],
      [0.407, 0.797],
      [0.761, 0.484],
      [0.796, -0.528],
      [0.445, -0.532],
      [0.551, -1.148],
      [0.037, -1.192],
      [-0.481, -0.952],
      [-0.648, -0.507],
      [-1.156, -0.226],
    ]);
    // Small islands of green show through the larger patch of rust.
    for (const [x, y, w] of [
      [10.064, 6.394, 0.283],
      [10.74, 6.939, 0.141],
      [11.09, 5.86, 0.086],
      [10.249, 6.117, 0.092],
    ]) {
      p.form(
        [
          [x - w / 2, y],
          [x - w * 0.18, y + w * 0.8],
          [x + w * 0.5, y + w * 0.6],
          [x + w * 0.13, y - w * 0.29],
        ],
        0.118,
        enamel,
      );
    }
    patch(p, 10.938, 1.53, 0.91, [
      [-0.55, 1.04],
      [0.04, 0.839],
      [0.516, 1.104],
      [0.683, 0.345],
      [0.635, -0.518],
      [0.127, -0.991],
      [-0.33, -0.984],
      [-0.192, -0.359],
      [-0.612, 0.232],
    ]);
  }
}

function draw(f, p) {
  if (f.h < 10 || f.base > 1 || f.w < 10) return true;
  const long = f.w > 17;
  const top = f.h,
    left = f.front ? 5.162 : long ? 0 : 6.356,
    right = f.front ? 7.273 : long ? 0 : 7.721;
  p.box(f.w / 2, -0.46, 0.046, f.w, 0.911, 0.159, base);
  p.box(f.w / 2, 0.407, 0.127, f.w + 0.12, 0.151, 0.243, lip);
  const skirt = (a, b, h) => {
    p.box((a + b) / 2, top - h, 0.145, b - a, h - 0.084, 0.348, enamel);
    p.box((a + b) / 2, top - h - 0.053, 0.174, b - a, 0.107, 0.429, seam);
  };
  if (long) skirt(0, f.w, 1.883);
  else {
    skirt(-0.192, left, 1.886);
    skirt(left, right, 1.5);
    skirt(right, f.w + 0.192, 1.906);
  }
  p.box(f.w / 2, top - 0.095, 0.148, f.w + 0.522, 0.159, 0.541, lip);
  for (const x of [0.084, f.w - 0.084]) p.box(x, 0.441, 0.059, 0.159, top - 2.312, 0.208, fold);
  if (f.fine) {
    const panels = long ? 10 : 6;
    for (let i = 1; i < panels; i++) {
      const x = (i * f.w) / panels;
      p.box(x, top - 1.417, 0.326, 0.036, 1.289, 0.047, fold);
      if (!f.front || x > 6) p.box(x, 0.559, 0.051, 0.05, top - 2.503, 0.118, fold);
    }
  }
  if (f.front) entry(f, p);
  return true;
}
