// Seven Sumner. The arch spans across the route to the entrance,
// then the visitor turns toward a flight along the recessed court.
import { pair, rail } from "../district-harvard-stone.mjs";
import { stroke } from "../district-stonework.mjs";
import { corner, panel } from "./panels.mjs";
import { site } from "./site.mjs";

const red = 0x8e4939, oxide = 0x853e2e, dark = 0x452f29, bronze = 0x392f2c;
const rust = 0xb44326, stone = 0xb99e84, buff = 0xd0b69c, shade = 0x846d5d;
const cap = 0xd7cdbb, granite = 0xa7a09a, steel = 0x81898c, metal = 0x38383c;
const ink = 0x282727, glass = 0x3f4a50, roof = 0x515156;

export const studies = {
  8185: site(8185, "7 Sumner Road · Graduate School of Design", "brick", red, roof, 4,
    188.3, 22.44, { minW: 2.2 }),
};

function windowBay(f, p, x, y, w = 2.94) {
  const h = 4.9, z = 0.122;
  panel(p, x, y - 0.21, 0.04, w + 0.54, h + 0.52, dark);
  p.box(x, y - 0.19, 0.082, w + 0.29, h + 0.35, 0.16, bronze);
  p.glass(x, y, 0.196, w, h, 0);
  if (w > 4.2) p.box(x, y, 0.25, 0.19, h, 0.17, bronze);
  p.box(x, y - 0.44, z, w + 0.68, 0.27, 0.46, stone);
  const top = y + h + 0.31, r = w / 2 + 0.22;
  p.form([[x - r, top], [x + r, top], [x + r + 0.28, top + 0.81],
    [x - r - 0.28, top + 0.81]], 0.05, oxide);
  p.form([[x - 0.26, top], [x + 0.26, top], [x + 0.43, top + 1.09],
    [x - 0.43, top + 1.09]], 0.079, buff);
  if (!f.fine) return;
  const n = Math.round((r - 0.17) * 3.4);
  for (const s of pair) for (let j = 1; j <= n; j++) {
    const a = 0.26 + (r - 0.26) * j / n;
    stroke(p, x + s * a, top, x + s * (a + 0.15 + j * 0.14 / n),
      top + 0.8, 0.093, 0.042, 0xbc8772);
  }
}

function lamp(p, x) {
  p.box(x, 4.69, 0.09, 0.48, 1.33, 0.22, ink);
  p.column(x, 4.78, 0.28, 0.39, 1.14, cap);
  for (let j = 0; j <= 6; j++) p.column(x, 4.7 + j * 0.207, 0.28, 0.43, 0.076, metal);
}

function jamb(p, x, side) {
  for (let j = 0; j < 43; j++) {
    const w = j % 2 ? 1.46 : 0.86;
    panel(p, x + side * w / 2, 0.75 + j * 1.036, 0.071, w, 0.99, j % 3 ? stone : buff);
  }
}

// A nearly flat arch with short curved haunches. Build both sides
// and the soffit, leaving a real opening from either direction.
function portal(f, p) {
  const contour = [[2.32, 9.54], [2.29, 9.79], [2.18, 10.06], [1.96, 10.28],
    [1.58, 10.48], [0, 11.19]];
  p.box(0, 0.26, 0, 8.07, 0.93, 2.64, granite);
  p.box(0, 12.25, 0, 8.07, 0.96, 2.59, rust);
  for (const s of pair) {
    p.box(s * 3.675, 0.43, 0, 0.72, 11.84, 2.59, rust);
    p.box(s * 2.83, 1.13, 0, 1.02, 8.42, 2.12, stone);
    p.box(s * 2.83, 1.13, -1.13, 1.02, 8.42, 0.29, oxide);
    const path = contour.map(([x, y]) => [x * s, y]);
    const head = [...path, [0, 12.26], [3.33 * s, 12.26], [3.33 * s, 9.54]];
    p.form(head, 1.06, stone);
    p.form(head, -1.27, oxide);
    for (let i = 1; i < path.length; i++) {
      const a = path[i - 1], b = path[i];
      p.form([[...a, -1.27], [...a, 1.06], [...b, 1.06], [...b, -1.27]], 0, shade, "plan");
    }
    if (f.dist > (f.mobile ? 132 : 236)) continue;
    for (const [r, z, color] of [[2.42, 1.12, buff], [2.57, 1.13, shade], [2.71, 1.12, buff]]) {
      p.box(s * r, 1.16, z, 0.125, 8.43, 0.125, color);
      const delta = r - 2.32;
      let prev = [r * s, 9.54];
      for (const [x, y] of contour.slice(1)) {
        const pt = [s * x * r / 2.32, y + delta * Math.min(1, (y - 9.54) * 1.5)];
        stroke(p, ...prev, ...pt, z + 0.06, 0.129, color);
        prev = pt;
      }
    }
    p.box(s * 3.19, 1.17, 1.154, 0.19, 10.94, 0.19, buff);
    for (const y of [4.07, 6.82, 9.51])
      panel(p, s * 2.827, y, 1.214, 1.02, 0.046, shade);
  }
  p.box(0, 11.97, 1.145, 6.49, 0.19, 0.19, buff);
}

function court(f, p) {
  portal(f, corner(p, 14.86, 8.18, 1));
  // Threshold and brick-edged platform. Adapt the base to the
  // existing slope, with the arch and its landing kept level.
  p.box(9.26, 0.16, 7.63, 8.98, 1, 7.24, 0x904937);
  for (const [x, z, w] of [[9.34, 11.59, 8.89], [18.08, 4.07, 7.09]]) {
    p.box(x, 0.19, z, w, 2.18, 0.74, oxide);
    p.box(x, 2.36, z, w + 0.13, 0.18, 0.88, stone);
    if (f.fine) for (let j = 0; j < 8; j++) {
      const y = 0.52 + 0.23 * j;
      panel(p, x, y, z + 0.392, w, 0.027, stone);
      for (let t = 0.32 + (j % 2) * 0.34; t < w; t += 0.68)
        panel(p, x - w / 2 + t, y, z + 0.406, 0.026, 0.23, stone);
    }
  }
  p.box(8.85, 3.32, 0.05, 9.11, 8.89, 0.14, ink);
  for (const s of pair) {
    const x = 8.85 + s * 1.59;
    p.box(x, 3.42, 0.17, 3.12, 7.19, 0.17, bronze);
    p.glass(x, 4.06, 0.29, 2.79, 6.23, 0);
    p.box(8.85 + s * 0.39, 5.88, 0.48, 0.093, 1.96, 0.27, steel);
  }
  p.glass(8.85, 10.71, 0.19, 6.24, 1.16, 0);
  p.box(8.85, 0.58, 0.64, 9.42, 2.97, 1.52, dark);
  for (let k = 0; k < 5; k++)
    p.box(9.46, 0.69, 1.14 + k * 0.83, 7.94, 2.86 - 0.478 * k, 0.84, granite);
  p.box(3.38, 0.41, 2.61, 4.23, 5.98, 5.11, shade);
  panel(p, 3.38, 1.32, 5.19, 3.81, 4.86, bronze);
  panel(p, 3.38, 1.44, 5.21, 3.32, 4.48, 0x807a70);
  for (const x of [5.59, 13.19]) {
    const r = corner(p, x, 4.88, 1);
    for (const [a, y] of [[0, 1.45], [3.6, 3.46]]) r.column(a, y, 0, 0.101, 3.15, ink);
    rail(r, 0, 4.62, 3.6, 6.67, 0, 0.137, 0.129, ink);
    r.box(3.99, 6.6, 0, 0.86, 0.14, 0.13, ink);
  }
  if (f.fine) {
    lamp(p, 17.11);
    p.box(1.99, 2.24, 5.35, 0.086, 0.86, 0.17, steel);
    for (const y of [2.26, 3.06]) p.box(2.14, y, 5.35, 0.35, 0.07, 0.09, steel);
  }
  windowBay(f, p, 16.88, 7.09, 3.31);
  // The court's lower windows are obscured on the view from Sumner.
  for (const y of [16.71, 26.27, 35.86]) {
    windowBay(f, p, 3.86, y, 5.55);
    windowBay(f, p, 10.52, y);
    windowBay(f, p, 16.62, y, 3.31);
  }
}

function roofscape(f, p) {
  // Splayed central rooflight. The red square hatch lies to its north-east.
  p.box(10.2, 46.53, -19.27, 11.46, 0.89, 7.92, shade);
  p.box(10.2, 47.38, -19.27, 11.53, 0.29, 7.99, cap);
  p.box(10.2, 47.63, -19.27, 10.26, 0.11, 6.68, glass);
  for (const s of pair) {
    p.box(10.2 + s * 1.71, 47.7, -19.27, 0.132, 0.15, 7.07, steel);
    for (const t of pair)
      p.column(10.2 + s * 5.41, 47.55, -19.27 + t * 3.68, 0.97, 0.81, buff);
  }
  p.box(27.86, 46.53, -26.33, 3.51, 0.46, 3.65, metal);
  p.box(27.86, 46.93, -26.33, 3.71, 0.19, 3.85, 0x9e503d);
  for (const [x, z, w, d, h] of [[-12.35, 5.39, 4.15, 3.23, 1.79],
    [64, -16.44, 3.62, 4.04, 2.15], [36.98, 5.61, 3.49, 1.73, 1.27]]) {
    p.box(x, 46.54, z, w, h, d, metal);
    p.box(x, 46.62 + h / 2, z, w + 0.23, h * 0.56, d + 0.24, steel);
    if (f.fine) for (const s of [-1, 0, 1])
      p.box(x + s * w * 0.31, 46.61 + 1.06 * h, z, 0.081, 0.081, d + 0.21, cap);
  }
  p.column(56.96, 46.52, -28.79, 1.64, 1.09, cap);
  p.column(56.96, 47.53, -28.79, 1.82, 0.21, granite);
}

function well(p) {
  // Only the lip and railing rise above the continuous terrain.
  const x = 21.31;
  panel(p, x, 0.02, 0.09, 3.73, 3.26, bronze);
  p.box(x, 3.28, 0.12, 4.07, 0.24, 0.46, stone);
  p.box(x, -0.12, 1.86, 9.18, 0.22, 3.31, shade);
  p.box(x, 0.07, 3.32, 9.31, 0.32, 0.43, granite);
  p.box(x, 3.31, 3.32, 9.38, 0.15, 0.14, metal);
  for (let j = 0; j <= 16; j++)
    p.column(x - 4.52 + 0.565 * j, 0.35, 3.32, j % 8 ? 0.063 : 0.13, 3.02, metal);
  const a = x + 4.53;
  p.box(a, 0.09, 1.75, 0.39, 0.29, 3.18, granite);
  p.box(a, 3.31, 1.77, 0.15, 0.15, 3.21, metal);
  for (let j = 0; j < 6; j++) p.column(a, 0.35, 0.27 + j * 0.53, 0.085, 3.02, metal);
  rail(p, x - 4.48, 0.31, x - 2.53, 0.1, 1.79, 0.13, 2.88, granite);
}

function flue(f, p, x, width) {
  // Two stages of projecting brickwork break the coping at the stacks.
  for (const [w, y, h] of [[width, 46.57, 0.52], [width - 3.21, 47.15, 0.93]]) {
    p.box(x, y - 0.04, -1.33, w, h, 2.93, oxide);
    p.box(x, y + h - 0.04, -1.36, w + 0.29, 0.22, 3.12, cap);
  }
  if (f.dist < 240)
    for (const s of pair) p.box(x + s * 1.19, 48.29, -1.36, 1.66, 0.081, 0.89, metal);
}

export function draw(f, p) {
  const { w, h, bearing } = f;
  p.box(w / 2, h - 0.41, -0.09, w + 0.06, 0.38, 0.47, oxide);
  p.box(w / 2, h - 0.11, -0.17, w + 0.27, 0.23, 0.97, cap);
  p.box(w / 2, 0.1, 0.032, w, 0.88, 0.26, stone);
  if (f.front) {
    court(f, p);
    roofscape(f, p);
    return true;
  }
  let bays = [];
  if (bearing < 40) {
    if (w > 30) {
      bays = [4.25, 14.1, 29.66];
      flue(f, p, 9.47, 10.48);
    } else if (w > 26) {
      bays = [[5.42, 5.03]];
      flue(f, p, 18.97, 10.53);
    } else if (w > 24) {
      bays = [3.41, [9.12, 5.13], 21.12];
      for (const y of [12.07, 21.64, 31.19]) windowBay(f, p, 15.76, y, 2.42);
    }
  } else if (bearing < 115) {
    if (w > 40) {
      well(p);
      bays = [4.49, 10.13, 14.88, [21.07, 4.73], 26.51, 31.74, 36.66];
    } else if (w > 11) {
      bays = [6.54];
      jamb(p, 0.12, 1);
      if (f.fine) lamp(p, 1.93);
    }
  } else if (bearing < 210) {
    if (w > 24) {
      bays = [[5.08, 5.02], 10.64, 21.24];
      flue(f, p, 15.74, 10.31);
      jamb(p, w - 0.08, -1);
    } else if (w > 20) bays = [2.89, 7.61, 12.37, 17.26];
    else if (w > 18) {
      bays = [3.17, 15.63];
      flue(f, p, 9.41, 9.33);
    } else if (w > 4.34) bays = [[w / 2, 2.41]];
  } else if (w > 30) bays = [4.17, 9.19, 14.35, [25.16, 5.97]];
  else if (w > 7.91 || bearing > 300 || (bearing > 230 && bearing < 238 && w > 4.65))
    bays = [[w / 2, w < 6 ? 2.64 : 3.11]];
  for (const entry of bays) {
    const [x, width] = Array.isArray(entry) ? entry : [entry];
    for (const y of [7.1, 16.69, 26.23, 35.85]) windowBay(f, p, x, y, width);
  }
  return true;
}
