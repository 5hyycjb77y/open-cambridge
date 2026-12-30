// Timber frames on the wetland side of the Arts Court. Opening widths
// refer to mullion centres. The two faces of a corner share one post.
import { glazing } from "../glazing.mjs";
import { rail } from "../../district-stonework.mjs";
import { pivot } from "../../neighborhood-joinery.mjs";
import { arcade } from "../../shopfronts/arcade.mjs";

export const trim = 0xe0dcd4,
  metal = 0xaaa9a3,
  seam = 0x585956,
  oak = 0xab7444,
  endgrain = 0x895534,
  sun = 0xc49560;
const red = 0x805239;
export function windowWall(f, p, from, y, widths, h, depth, options = {}) {
  const { cornerL, cornerR, transom = 0, under = 0, shelves = false } = options,
    w = widths.reduce((a, b) => a + b),
    x = from + w / 2,
    top = y + h;
  p.box(x, y - 0.25, depth * 0.5 + 0.087, w + 0.378, 0.218, depth + 0.351, endgrain);
  p.box(x, y - 0.126, depth + 0.107, w + 0.396, 0.129, 0.386, sun);
  p.box(x, top - 0.034, depth * 0.5 + 0.063, w + 0.381, 0.223, depth + 0.292, oak);
  p.box(x, top + 0.182, depth * 0.5 + 0.113, w + 0.475, 0.076, depth + 0.362, metal);
  for (let i = 0, l = from; i < widths.length; i++) {
    const d = widths[i],
      a = l + d / 2;
    glazing(f, p, a, y + 0.03, d - 0.272, h - 0.116, {
      z: depth,
      tint: red,
      bar: 0.122,
      kind: shelves ? 8 : cornerL || cornerR ? 5 : 1,
    });
    if (i > 0) p.box(l, y - 0.016, depth + 0.009, 0.247, h + 0.078, 0.33, oak);
    if (transom) p.box(a, top - transom, depth + 0.12, d - 0.162, 0.167, 0.142, sun);
    if (under) p.box(a, y + under, depth + 0.118, d - 0.135, 0.159, 0.151, sun);
    if (f.fine && shelves && (i === 0 || i === widths.length - 1)) {
      for (let j = 0; j < 3; j++) {
        const b = y + 1.248 + j * 1.281;
        p.box(a, b, depth + 0.073, d - 0.147, 0.109, 0.148, sun);
        for (let k = 0; k < 3; k++) {
          const size = 0.218 + ((3 * i + 2 * j + k) % 4) * 0.052;
          const tone = [0xa25c38, 0xbba47e, 0x788686, 0x566a67][(i + j + k) % 4];
          const t = a + (k - 1) * d * 0.244;
          p.box(t, b + 0.099, depth + 0.029, size + 0.053, size, 0.094, tone);
          p.box(t, b + 0.095 + size, depth + 0.061, size + 0.088, 0.051, 0.067, tone);
        }
      }
    }
    l += d;
  }
  for (const [a, corner] of [
    [from, cornerL],
    [from + w, cornerR],
  ]) {
    if (corner) p.box(a, y, depth, 0.211, h, 0.225, oak);
    else {
      p.box(a, y, depth * 0.5, 0.219, h + 0.114, depth + 0.135, endgrain);
      p.box(a, y - 0.023, depth + 0.056, 0.229, h + 0.163, 0.296, oak);
    }
  }
}

export function edge(f, p, y = f.h) {
  p.box(f.w / 2, y - 0.51, 0.606, f.w + 0.627, 0.286, 1.346, 0xb8b5ae);
  p.box(f.w / 2, y - 0.365, 1.125, f.w + 0.745, 0.33, 0.226, trim);
  p.box(f.w / 2, y - 0.09, 1.152, f.w + 0.906, 0.127, 0.381, seam);
  p.box(f.w / 2, y - 0.534, 1.267, f.w + 0.372, 0.177, 0.168, metal);
}
export function pipe(p, x, h, y = 0) {
  p.column(x, y, 0.114, 0.18, h - y - 0.936, metal);
  const q = pivot(p, x, 0.108, -Math.PI / 2);
  rail(q, 0, h - 1.118, 1.143, h - 0.502, 0, 0.198, 0.18, metal);
  for (let i = 0; i < 3; i++) p.box(x, y + 1.736 + (i * (h - y - 3.45)) / 3, 0.108, 0.271, 0.104, 0.292, seam);
}
export function rake(f, p, x, high, low = f.h) {
  const ends = [
    [-0.766, low - 0.38],
    [f.w + 0.766, low - 0.38],
  ];
  for (const [a, h] of ends) {
    rail(p, a, h, x, high - 0.09, 0.53, 0.525, 1.365, trim);
    rail(p, a, h + 0.272, x, high + 0.209, 0.553, 0.126, 1.471, seam);
    rail(p, a, h - 0.35, x, high - 0.47, 0.929, 0.292, 0.295, metal);
  }
}

export function entry(f, p, x, y, w, setback, leaves) {
  const top = y + 7.996,
    l = x - w / 2,
    r = x + w / 2;
  f.recess = arcade(f, top, [
    [-Infinity, l, 0],
    [l, r, setback],
    [r, Infinity, 0],
  ]);
  for (const s of [-1, 1]) {
    p.box(x + (s * w) / 2, y - 0.354, -setback / 2, 0.181, 8.483, setback + 0.229, metal);
    p.box(x + s * (w / 2 + 0.116), y - 0.226, 0.082, 0.258, 8.436, 0.228, trim);
  }
  p.box(x, top - 0.053, -setback / 2, w + 0.51, 0.277, setback + 0.407, metal);
  p.box(x, top + 0.152, 0.336, w + 0.983, 0.094, 0.952, seam);
  p.box(x, y - 0.237, -setback / 2, w + 0.511, 0.252, setback + 0.69, 0x949088);
  const size = (w - 0.223) / leaves;
  for (let j = 0; j < leaves; j++) {
    const a = x + size * (j - (leaves - 1) / 2),
      z = 0.188 - setback;
    p.box(a, y, z, size, 7.967, 0.208, endgrain);
    glazing(f, p, a, y + 0.542, size - 0.617, 6.978, { z: z + 0.177, tint: oak, bar: 0.218, kind: 3 });
    if (leaves === 1 || j === leaves >> 1 || j === Math.floor((leaves - 1) / 2)) {
      p.box(a + (j < leaves / 2 ? 1 : -1) * (size / 2 - 0.203), y + 2.53, z + 0.382, 0.119, 1.26, 0.19, metal);
    }
  }
  p.box(x, top + 0.472, 0.136, 1.632, 0.303, 0.295, 0x5a5046);
  p.box(x, top + 0.452, 0.203, 1.389, 0.052, 0.229, 0xead4a4);
}
