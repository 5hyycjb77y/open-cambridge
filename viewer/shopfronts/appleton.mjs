// The narrow timber shop and the much wider storefront across Appleton.
// Both have a Concord Avenue address but unlike plans and door bearings.
import { disk, rail } from "../district-stonework.mjs";
import { pivot } from "../neighborhood-joinery.mjs";
import { ground } from "../neighborhood-east-joinery.mjs";
import { band, entrance, facing, light, letters, bronze, ink, iron, white, cream } from "./joinery.mjs";
import { roofBox } from "./flat-roof.mjs";

const one = { minW: 2.2, minH: 5, floors: 1, bearing: 30 };
export const appleton = {
  2069: { ...one, kind: "wood", tone: 0x887367, paint: wedge },
  10690: { ...one, kind: "brick", tone: 0x884b38, paint: corner, seams: true },
};

const sage = 0x647366,
  reed = 0x829486,
  bark = 0x56463c,
  apricot = 0xe1a047;
const silver = 0xc7c9c6;

function cedar(f, p) {
  const { h, w } = f;
  if (f.base) return;
  const base = f.front ? 0.57 : 1.31,
    top = h - 1.55;
  band(f, p, -0.36, base + 0.38, 0.186, pewter);
  if (f.fine) {
    // Slight variation along the weathered courses, with a narrow
    // shadow just below each exposed edge.
    const count = Math.round((top - base) / 0.429);
    const colors = f.front ? [0xafa295, 0xb29d91, 0xa59187, 0xb8a79e] : [0x7a685f, 0x715f57, 0x79695f, 0x806e62];
    for (let i = 0; i < count; i++) {
      const span = (top - base) / count,
        low = base + i * span;
      p.form(
        [
          [0, low, 0.153],
          [w, low, 0.153],
          [w, low + span, 0.019],
          [0, low + span, 0.019],
        ],
        0,
        colors[(i + Math.floor(i / 7)) % 4],
      );
      p.form(
        [
          [0, low, 0.02],
          [w, low, 0.02],
          [w, low, 0.153],
          [0, low, 0.153],
        ],
        0,
        bark,
        "plan",
      );
    }
  } else band(f, p, base, top - base, 0.114, f.front ? 0xab9d93 : 0x73615a);
  for (const x of [0.111, w - 0.111]) p.box(x, base, 0.135, 0.222, h - base, 0.22, sage);
  band(f, p, top, 1.27, 0.27, sage);
  for (const [dy, depth] of [
    [0, 0.41],
    [0.97, 0.38],
    [1.24, 0.55],
    [1.42, 0.71],
  ])
    band(f, p, top + dy, 0.113, depth, reed);
}

function vine(f, p) {
  if (!f.fine || f.mobile || f.dist > 109) return;
  const leaf = [0x4e6432, 0x788744, 0x485a2f, 0x667d46];
  for (let j = 0; j < 2; j++) {
    let x = 0.43;
    for (let i = 1; i <= 28; i++) {
      const y = i / 2;
      const u = 0.39 + 0.28 * Math.sin(i * 0.39 + j) + (i > 18 ? (i - 18) * 0.14 : 0);
      rail(p, x, y - 0.5, u, y, 0.39 + j * 0.045, 0.046, 0.047, bark);
      for (const sign of [-1, 1]) {
        const dx = sign * (0.28 + 0.11 * Math.sin(i * 1.22 + j));
        p.form(
          [
            [u, y],
            [u + dx * 0.51, y + 0.24],
            [u + dx, y + 0.06],
            [u + dx * 0.83, y - 0.34],
            [u + dx * 0.21, y - 0.18],
          ],
          0.46 + j * 0.12 + i * 0.001,
          leaf[(i + j + sign + 1) % 4],
        );
      }
      x = u;
    }
  }
}

function wedge(f, p) {
  const { w, h } = f;
  if (f.base) {
    band(f, p, h - 0.42, 0.41, 0.55, sage);
    return true;
  }
  cedar(f, p);
  if (!f.front) {
    if (!facing(f, 295, 2)) return true;
    // Three unequal openings on Appleton. The window near the corner
    // is taller in the later view than it was in the 1983 survey.
    for (const [x, y, a, t] of [
      [4.24, 4.12, 2.84, 6.61],
      [13.12, 5.89, 2.29, 2.92],
      [20.49, 3.62, 1.84, 5.69],
    ]) {
      light(f, p, x, y, a, t, {
        kind: 1,
        frame: sage,
        head: reed,
        sill: reed,
        z: 0.31,
        seed: x < 10 ? 0.211 : x > 18 ? 0.193 : 0.464,
      });
      for (const sign of [-1, 1]) p.box(x + sign * (a / 2 + 0.115), y - 0.13, 0.29, 0.21, t + 0.34, 0.21, sage);
    }
    return true;
  }
  const x = 3.73;
  const base = ground(f, x, 0.36);
  p.box(x, base - 0.37, 0.23, 4.61, 12.62 - base, 0.256, sage);
  p.box(x, base, 0.36, 3.18, 11.52 - base, 0.223, apricot);
  p.box(x, 9.43, 0.5, 4.52, 0.99, 0.16, sage);
  letters(f, p, 4.03, 9.57, 0.596, 2.27, 0.765, "260", white);
  light(f, p, x, 10.61, 2.28, 0.88, { frame: apricot, kind: 4, z: 0.52 });
  light(f, p, x, 3.29, 2.31, 5.71, { frame: apricot, kind: 2, seed: 0.832, z: 0.52 });
  p.box(x, base - 0.51, 0.49, 3.61, 0.61, 0.91, pewter);
  if (f.fine) {
    p.box(x, base + 0.49, 0.49, 2.44, 2.19, 0.05, 0xb67934);
    p.box(x, base + 0.61, 0.554, 2.18, 1.95, 0.084, apricot);
    disk(p, 5.13, 4.54, 0.545, 0.12, silver);
    p.box(4.92, 4.49, 0.66, 0.57, 0.089, 0.09, silver);
    vine(f, p);
  }
  // The undated blade carries a mark. Use the street number here.
  const blade = w - 1.25;
  p.box(blade, 11.09, 0.25, 0.53, 2.46, 0.51, silver);
  p.box(blade, 11.17, 1.57, 0.18, 2.36, 2.52, white);
  p.box(blade, 13.46, 1.55, 0.168, 0.14, 2.86, silver);
  for (const side of [-1, 1]) {
    const face = pivot(p, blade, 1.57, (side * Math.PI) / 2);
    face.box(0, 11.15, 0.11, 2.51, 0.37, 0.08, 0x698c9d);
    letters(f, face, 0, 11.74, 0.158, 2.12, 1.24, "260", 0xb03636);
    if (f.fine) {
      p.box(blade + 0.51 * side, 13.39, 2.49, 1.03, 0.09, 0.115, silver);
      p.column(blade + 0.97 * side, 13.01, 2.48, 0.24, 0.41, white);
    }
  }
  return true;
}
const pewter = 0x83837c;

// Messuri's Corner carries its shop fronts around the chamfer. The
// pilasters and raised coping sit above a narrow row of transom lights.
const limestone = 0xcfc9b9,
  putty = 0xb5afa1,
  cap = 0x77786e;

function column(f, p, x) {
  p.box(x, 0, 0.21, 0.87, 11.82, 0.51, limestone);
  p.box(x, 0, 0.31, 1.03, 1.83, 0.73, putty);
  for (const [y, w, h] of [
    [1.72, 1.05, 0.23],
    [10.86, 1.01, 0.21],
    [11.22, 1.18, 0.29],
    [11.56, 1.33, 0.29],
  ]) {
    p.box(x, y, 0.329, w, h, 0.81, limestone);
  }
  if (f.fine) {
    p.box(x, 2.21, 0.487, 0.59, 8.23, 0.123, putty);
    p.box(x, 2.32, 0.574, 0.45, 8.01, 0.074, limestone);
  }
}

function crown(f, p, x, width) {
  const y = f.h;
  const path = [
    [x - width / 2, y - 1.24],
    [x - width / 2, y + 0.22],
    [x, y + 0.63],
    [x + width / 2, y + 0.22],
    [x + width / 2, y - 1.24],
  ];
  p.form(path, 0.44, limestone);
  p.form(path, 0.034, putty);
  for (const d of [-1, 1]) {
    const u = x + (d * width) / 2;
    rail(p, u, y + 0.22, x, y + 0.63, 0.23, 0.134, 0.65, cap);
    p.box(u, y - 1.02, 0.234, 0.12, 1.27, 0.44, putty);
    if (f.fine) rail(p, u - d * 0.29, y - 0.03, x, y + 0.36, 0.45, 0.087, 0.1, putty);
  }
  if (f.fine)
    for (const d of [-1, 1]) p.box(x + d * (width / 2 - 0.31), y - 0.83, 0.47, 0.085, 0.86, 0.11, putty);
}

function lamp(f, p, x) {
  if (!f.fine) return;
  const side = pivot(p, x, 0, -Math.PI / 2);
  const y = f.h - 0.41;
  p.box(x, y - 0.21, 0.48, 0.27, 0.46, 0.21, ink);
  rail(side, 0.41, y, 1.12, y + 0.54, 0, 0.069, 0.063, ink);
  rail(side, 1.12, y + 0.54, 1.91, y + 0.54, 0, 0.069, 0.063, ink);
  rail(side, 1.91, y + 0.54, 2.36, y + 0.21, 0, 0.069, 0.063, ink);
  p.column(x, y - 0.22, 2.36, 0.16, 0.47, ink);
  p.column(x, y - 0.35, 2.36, 0.41, 0.17, iron);
  p.column(x, y - 0.51, 2.36, 0.71, 0.16, ink);
  p.column(x, y - 0.56, 2.36, 0.49, 0.065, cream);
}

function panel(p, x, y, w, h, depth, fill, rim) {
  p.box(x, y, depth, w, h, 0.121, rim);
  p.box(x, y + 0.147, depth + 0.061, w - 0.31, h - 0.294, 0.093, fill);
}

function display(f, p, x, y, w, flower = false) {
  panel(p, x, 0.089, w + 0.24, y - 0.172, 0.19, limestone, putty);
  const [kind, seed] = flower ? [2, 0.339] : x < 8 ? [2, 0.85] : x < 20 ? [8, 0.271] : [8, 0.614];
  const opt = { kind, frame: iron, seed, bar: 0.125, z: 0.233 };
  light(f, p, x, y, w, 11.68 - y, {
    ...opt,
    sill: putty,
    rows: 2,
    split: 1 - 2.35 / (11.68 - y),
    cols: w > 8 ? 2 : 1,
  });
  if (f.fine) {
    const n = Math.max(2, Math.round(w / 2.1));
    for (let j = 1; j < n; j++) p.box(x + w * (j / n - 0.5), 9.35, 0.317, 0.079, 2.27, 0.087, iron);
    if (w < 8) p.box(x, 10.1, 0.309, w, 0.074, 0.11, iron);
  }
}

function nameplate(f, p, x, width, label) {
  panel(p, x, 12.45, width, 1.42, 0.51, ink, ink);
  letters(f, p, x, 12.71, 0.661, width - 0.55, 0.89, label, cream);
}

// A dark spindle back and a red armchair flank the entry in the
// reference. Keep a clear path between them on the chamfer.
function chairs(f, p) {
  if (!f.fine || f.dist > 89) return;
  for (const side of [-1, 1]) {
    const x = 4.52 + 2.87 * side;
    const q = pivot(p, x, 1.62, -0.126 * side, ground(f, x, 1.62) - 0.065);
    const wood = side < 0 ? 0x372d28 : 0xa44832;
    const h = side < 0 ? 3.31 : 2.91;
    q.box(0, 1.29, 0, 1.56, 0.15, 1.47, wood);
    q.box(0, 1.44, 0, 1.47, 0.07, 1.39, side < 0 ? 0x5f4736 : 0xcc9757);
    for (const a of [-0.673, 0.673]) {
      q.column(a, 0, -0.61, 0.099, h, wood);
      q.column(a, 0, 0.62, 0.095, 2.01, wood);
      q.box(a, 1.98, 0, 0.117, 0.115, 1.48, wood);
      q.box(a, 0.47, 0, 0.071, 0.067, 1.22, wood);
    }
    q.box(0, 0.53, 0.62, 1.39, 0.07, 0.074, wood);
    q.box(0, h - 0.23, -0.613, 1.52, 0.22, 0.144, wood);
    if (side < 0) {
      for (let j = -3; j <= 3; j++) q.column(j * 0.17, 1.44, -0.613, 0.052, h - 1.62, wood);
    } else {
      for (const y of [1.86, 2.31]) q.box(0, y, -0.613, 1.41, 0.117, 0.107, wood);
    }
  }
}

function corner(f, p) {
  const { w, h } = f;
  const diagonal = facing(f, 69),
    appletonSide = facing(f, 114);
  if (f.base) return;
  if (!f.front && !diagonal && !appletonSide) {
    band(f, p, h - 0.23, 0.21, 0.47, cap);
    return true;
  }
  const left = appletonSide ? w - 8.94 : 0;
  p.box((left + w) / 2, 11.74, 0.145, w - left, 4.14, 0.421, limestone);
  for (const [y, t, d, tone] of [
    [11.64, 0.28, 0.72, putty],
    [11.97, 0.14, 0.48, white],
    [14.18, 0.17, 0.41, putty],
    [14.34, 0.21, 0.68, limestone],
    [h - 0.17, 0.18, 0.5, cap],
  ])
    p.box((w + left) / 2, y, d * 0.42, w - left, t, d, tone);

  if (diagonal) {
    crown(f, p, w / 2, 4.21);
    for (const x of [0.23, w - 0.23]) column(f, p, x);
    entrance(f, p, 4.5, 3.31, 9.13, bronze);
    chairs(f, p);
    for (const x of [1.75, 7.29]) light(f, p, x, 1.49, 1.72, 7.4, { kind: 2, frame: iron, z: 0.23, seed: 0.852 });
    light(f, p, 4.58, 9.36, 7.72, 2.19, { kind: 1, frame: iron, cols: 4, rows: 2, z: 0.223 });
    p.box(4.52, 9.1, 0.76, 4.67, 0.16, 1.58, limestone);
    nameplate(f, p, w / 2, 6.37, "R E S I D E");
    for (const x of [1.91, 7.04]) lamp(f, p, x);
  } else if (appletonSide) {
    p.box(left / 2, h - 0.16, 0.15, left, 0.17, 0.42, cap);
    p.box(left / 2, 0, 0.08, left, 0.87, 0.25, putty);
    for (const x of [left + 0.47, w - 0.36]) column(f, p, x);
    display(f, p, 29.81, 2.59, 5.93);
    if (f.fine) panel(p, 29.63, 12.39, 6.85, 1.69, 0.389, limestone, putty);
  } else {
    for (const x of [0.51, 8.54, 20.07, 32.82, 44.78, w - 0.49]) column(f, p, x);
    for (const [x, v] of [
      [4.57, 6.62],
      [14.27, 10.38],
      [26.46, 11.48],
      [38.71, 10.54],
      [50.72, 10.48],
    ]) {
      if (f.fine) {
        panel(p, x, 12.34, v - 0.21, 1.69, 0.35, limestone, putty);
        panel(p, x, 14.67, v - 0.28, 1.11, 0.36, limestone, putty);
      }
      crown(f, p, x, Math.min(5.63, v * 0.49));
    }
    display(f, p, 4.44, 2.46, 6.35);
    display(f, p, 14.13, 2.12, 9.66);
    display(f, p, 26.38, 1.75, 10.69);
    display(f, p, 50.71, 1.53, 10, true);
    letters(f, p, 15, 8.48, 0.396, 3.31, 0.63, "Messuri’s", cream);
    letters(f, p, 15, 7.79, 0.397, 3.19, 0.63, "Corner", cream);
    entrance(f, p, 38.93, 3.98, 8.94, iron);
    for (const x of [35.27, 42.41]) light(f, p, x, 1.22, 2.69, 7.81, { frame: iron, kind: 2, seed: 0.339 });
    light(f, p, 38.8, 9.26, 10.23, 2.32, { kind: 4, frame: iron, cols: 4 });
    nameplate(f, p, 26.42, 7.16, "R E S I D E");
    nameplate(f, p, 38.76, 8.68, "LAURA JEAN FLORAL");
    for (const x of [23.1, 29.81, 35.22, 42.16, 47.23, 53.98]) lamp(f, p, x);

    // The three short, light rectangles share the same plane. The
    // municipal mesh has a single flat head here, with no raised boxes.
    roofBox(f, p, 22.61, -18.53, 3.97, 1.79, 1.31);
    for (const x of [23.07, 38.51]) roofBox(f, p, x, -28.22, 1.85, 3.88, 1.36);
  }
  return true;
}
