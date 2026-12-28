// The stone stair spans all three Norfolk Street doors. The two outer
// flights continue between the buttresses to the higher side entrances.
import { arch, arched, archTrim, rail, disk } from "../district-stonework.mjs";
import { red, deep, edge, shade, stone, buff, granite, lead, copper, night } from "./annunciation-glass.mjs";
const oak = 0xb27a43,
  honey = 0xcf9b5c,
  casing = 0x865329,
  stair = 0xc9c1b1,
  green = 0x2c4c39;
function stairs(p, x, w, z, landing, run, n, y, start, rails) {
  const d = run / n,
    h = (y - start) / n;
  p.box(x, -0.7, z + landing / 2, w, y + 0.7, landing + 0.075, granite);
  p.box(x, y - 0.19, z + landing / 2, w + 0.24, 0.2, landing + 0.16, stair);
  for (let i = 0; i < n; i++) {
    const a = z + landing + (i + 0.5) * d,
      b = y - h * (i + 1);
    p.box(x, -0.64, a, w, b + 0.67, d + 0.022, granite);
    p.box(x, b - 0.128, a + 0.042, w + 0.12, 0.16, d + 0.11, stair);
  }
  for (const a of rails) {
    for (const i of [0, n / 2, n]) {
      const H = y - i * h,
        D = z + landing + i * d;
      p.box(a, H - 0.5, D, 0.145, 3.45, 0.145, green);
      p.box(a, H + 2.89, D + (i === 0 ? -0.42 : 0.11), 0.147, 0.15, i === 0 ? 0.95 : 0.35, green);
    }
    const u = y + 2.96,
      v = start + 2.96,
      A = z + landing,
      B = A + run;
    for (const t of [-0.082, 0.082])
      p.form(
        [
          [a + t, u, A],
          [a + t, v, B],
          [a + t, v - 0.16, B],
          [a + t, u - 0.16, A],
        ],
        0,
        green,
        "side",
      );
    p.form(
      [
        [a - 0.082, u, A],
        [a + 0.082, u, A],
        [a + 0.082, v, B],
        [a - 0.082, v, B],
      ],
      0,
      green,
      "plan",
    );
  }
}
function oakDoors(f, p, x, y, r, Y, h, z) {
  arched(p, x, Y, z, r, h, y, oak, true);
  arched(p, x, Y, z + 0.078, r - 0.35, h - 0.46, Y, lead, true);
  p.box(x, y, z + 0.11, 0.29, Y + h - y - 0.17, 0.258, honey);
  p.box(x, Y - 0.33, z + 0.139, r * 2, 0.47, 0.19, honey);
  for (const s of [-1, 1]) {
    const a = x + r * s * 0.5;
    p.box(a, y, z + 0.114, r - 0.17, Y - y - 0.41, 0.126, casing);
    p.box(a, y + 0.16, z + 0.226, r - 0.36, Y - y - 0.73, 0.155, oak);
    for (const k of [-1, 0, 1]) {
      const b = a + k * r * 0.248;
      p.box(b, y + 0.63, z + 0.297, r * 0.183, 3.91, 0.059, casing);
      p.box(b, y + 4.96, z + 0.31, r * 0.184, Y - y - 5.93, 0.067, lead);
    }
    for (const k of [0.26, 0.52, 0.73]) {
      const t = h * (1 - k * k - 0.34 * k);
      p.box(x + r * s * k, Y, z + 0.191, 0.152, t, 0.156, honey);
    }
    p.box(x + s * 0.29, y + 3.39, z + 0.436, 0.139, 0.97, 0.265, night);
    p.box(x + r * s, y, z + 0.17, 0.185, Y - y, 0.18, honey);
  }
  if (f.fine) archTrim(p, x, Y, z + 0.197, r - 0.51, h - 0.65, 0.166, honey, true);
}
function lantern(p, x, y, z) {
  p.box(x, y + 0.56, z, 0.21, 0.19, 0.93, lead);
  p.box(x, y, z + 0.56, 0.62, 1.24, 0.64, 0xefe5be);
  for (const v of [-1, 1]) p.box(x + 0.32 * v, y - 0.09, z + 0.9, 0.086, 1.43, 0.081, lead);
  for (const a of [y - 0.12, y + 1.19]) p.box(x, a, z + 0.59, 0.87, 0.17, 0.91, lead);
  p.box(x, y + 1.34, z + 0.6, 0.354, 0.26, 0.37, lead);
}
export function cross(p, x, y, d, k, c) {
  p.box(x, y, d, 0.42 * k, k * 4.62, 0.61 * k, c);
  p.box(x, y + 2.88 * k, d, k * 3.09, 0.4 * k, 0.61 * k, c);
  p.box(x, y + 4.28 * k, d, 0.79 * k, 0.37 * k, 0.73 * k, c);
  for (const s of [-1, 1]) p.box(x + s * 1.48 * k, y + 2.69 * k, d, 0.33 * k, 0.77 * k, 0.65 * k, c);
}
function portal(f, p, x, y) {
  // The outer gable projects nearly three feet. Its arch, the two inner
  // orders and the inclined cap all meet the recessed door plane.
  const r = 5.23,
    Y = 11.46,
    h = 6.81,
    d = 2.93,
    top = 25.52,
    a = 8.67;
  oakDoors(f, p, x, y, 4.81, Y, 6.47, 0.212);
  const curve = arch(x, Y, r, h, true);
  p.form([...curve, [x - a, 14.33], [x, top], [x + a, 14.33]], d, red);
  for (let i = 1; i < curve.length; i++) {
    const [m, n] = curve[i - 1],
      [u, v] = curve[i];
    p.form(
      [
        [m, n],
        [u, v],
        [u, v, d],
        [m, n, d],
      ],
      0,
      deep,
      Math.abs(u - m) > Math.abs(v - n) ? "plan" : "side",
    );
  }
  for (let i = 0; i < 3; i++)
    archTrim(p, x, Y, d - 0.86 * i, r - 0.16 * i, h - 0.16 * i, 0.312, i === 0 ? stone : deep, true);
  for (const s of [-1, 1]) {
    const b = x + (s * (a + r)) / 2;
    p.box(b, y, d / 2, a - r, Y - y, d, red);
    for (let i = 0; i < 3; i++)
      p.box(x + s * (r + 0.15 - 0.163 * i), y, d - 0.86 * i, 0.347, Y - y, 0.38, i === 0 ? stone : deep);
    // Triangle at the foot of the sloping stone rake.
    p.form(
      [
        [x + s * r, Y],
        [x + s * a, Y],
        [x + s * a, 14.33],
      ],
      d,
      red,
    );
    p.form(
      [
        [x + s * a, Y, 0],
        [x + s * a, 14.33, 0],
        [x + s * a, 14.33, d],
        [x + s * a, Y, d],
      ],
      0,
      deep,
      "side",
    );
    rail(p, x, top + 0.01, x + s * a, 14.32, d / 2, 0.69, d * 1.08, stone);
    rail(p, x, top + 0.47, x + s * (a + 0.21), 14.41, 1.61, 0.186, 3.49, copper);
    p.box(x + s * a, 14.07, 1.61, 1.23, 0.59, 3.48, stone);
    p.box(b, 6.17, d / 2, a - r + 0.22, 0.44, d + 0.31, stone);
    lantern(p, x + s * 6.56, 12.01, d + 0.41);
    arched(p, b, 7.98, d + 0.12, 1.165, 1.64, 4.09, buff, true);
    arched(p, b, 7.98, d + 0.19, 1.063, 1.47, 4.24, green, true);
    if (f.dist < 179) {
      p.sign(b, 7.19, d + 0.24, 1.89, 0.52, "Saint Mary", null, 0xf7eeda, 0, false, 0);
      p.sign(b, 6.52, d + 0.24, 1.91, 0.31, "of the Annunciation", null, buff, 0, false, 0);
      for (let i = 0; i < 4; i++) p.box(b, 4.85 + i * 0.33, d + 0.258, i % 2 ? 1.39 : 1.6, 0.077, 0.051, 0xd4b768);
    }
  }
  p.form(
    [
      [x - 3.69, 19.43],
      [x, 24.71],
      [x + 3.69, 19.43],
    ],
    d + 0.097,
    stone,
  );
  for (const t of [-1, 0, 1]) {
    const b = x + t * 1.38;
    arched(p, b, 20.89 + (t ? 0 : 1.39), d + 0.19, 0.627, 1.03, 19.91, shade, true);
  }
  p.box(x, 24.26, 2.53, 1.12, 2.36, 1.22, lead);
  cross(p, x, 26.31, 2.45, 0.91, lead);
}
export function norfolk(f, p) {
  const x = f.w / 2,
    grade = (f.rise?.(x, 10.5) ?? 0) + 0.35,
    y = grade + 2.4;
  stairs(p, 18.26, 64.68, 0, 6.06, 4.41, 5, y, grade, [-12.78, -0.49, 12.45, 24.51, 37.52, 49.28]);
  portal(f, p, x, y);
  for (const a of [7.19, 29.86]) {
    p.box(a, y, 2.14, 1.78, 1.88, 1.49, granite);
    p.box(a, y + 1.68, 2.14, 2.2, 0.36, 1.86, stair);
    if (!f.fine) continue;
    for (let i = 0; i < 7; i++)
      disk(
        p,
        a + Math.cos(2.36 * i) * 0.79,
        y + 2.26 + 0.18 * Math.sin(3.66 * i),
        2.95,
        0.29,
        i % 3 ? 0xe6b34c : 0xf4e8cd,
        7,
      );
  }
}
export function sideDoor(f, p) {
  const { w } = f,
    x = w / 2,
    left = w > 13.6,
    z = left ? 9.83 : 8.66;
  const y = (f.rise?.(x, z + 10.5) ?? 0) + 0.35 + 2.4,
    top = y + 4.82;
  stairs(p, x, w, 0, z - 4.36, 8.18, 9, top, y, [x - 4.38, x + 4.38]);
  const s = left ? -1 : 1,
    a = x + s * (w / 2 - 0.54);
  p.box(a, 0, (z - 4.22) / 2, 1.09, top + 1.23, z - 4.09, red);
  p.box(a, top + 1.1, (z - 4.22) / 2, 1.23, 0.42, z - 3.98, buff);
  // The cheek wall follows the outside of the flight, turning down
  // into the wide lower landing. The top stone is visible from above.
  const near = z - 4.23,
    far = z + 3.79;
  for (const q of [-1, 1]) {
    const b = a + q * 0.566;
    p.form(
      [
        [b, y - 0.27, near],
        [b, top + 1.01, near],
        [b, y + 0.77, far],
        [b, y - 0.27, far],
      ],
      0,
      red,
      "side",
    );
    p.form(
      [
        [b, top + 0.97, near],
        [b, top + 1.43, near],
        [b, y + 1.21, far],
        [b, y + 0.74, far],
      ],
      0,
      buff,
      "side",
    );
  }
  p.form(
    [
      [a - 0.566, top + 1.43, near],
      [a + 0.566, top + 1.43, near],
      [a + 0.566, y + 1.21, far],
      [a - 0.566, y + 1.21, far],
    ],
    0,
    buff,
    "plan",
  );
  p.box(a, y - 0.14, far, 1.16, 0.99, 0.29, red);
  p.box(a, y + 0.73, far, 1.22, 0.51, 0.38, buff);
  oakDoors(f, p, x, top, 3.42, top + 7.67, 4.39, 0.22);
  for (let i = 0; i < 3; i++)
    archTrim(
      p,
      x,
      top + 7.67,
      0.242 + 0.12 * i,
      3.67 + 0.348 * i,
      4.59 + 0.325 * i,
      0.359,
      [shade, stone, deep][i],
      true,
    );
  for (const s of [-1, 1]) {
    p.box(x + s * 4.2, top, 0.294, 1.17, 7.76, 0.76, edge);
    p.box(x + s * 4.2, top + 7.41, 0.461, 1.42, 0.52, 1.19, stone);
  }
}
