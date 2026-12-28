// St. Paul AME, Bishop Allen Drive. Deeply textured buff base below
// horizontal siding. Cut little irregular bevels only at street level.
import { arc, archTrim, arched, disk, stroke } from "../district-stonework.mjs";
import { glazing } from "./glazing.mjs";
export const trim = 0x6a5149,
  buff = 0x948161,
  stone = 0x877153,
  mortar = 0x615646,
  light = 0xdacfc0,
  dark = 0x382c28,
  slate = 0x4b403c,
  shadow = 0x453630,
  brass = 0xb59456,
  lead = 0x443c35,
  cedar = 0x79523d;
const chips = [0x927b5f, 0xab9771, 0x9c876a, 0xa38c6e, 0x927758, 0x9a846a];

export function base(f, p, l = 0, r = f.w) {
  const x = (l + r) * 0.5,
    w = r - l;
  p.box(x, -0.77, 0.077, w, 11.98, 0.19, f.fine ? mortar : buff);
  p.box(x, 11.18, 0.23, w + 0.03, 0.45, 0.57, trim);
  p.box(x, 11.58, 0.21, w + 0.06, 0.18, 0.66, slate);
  if (f.dist > (f.mobile ? 182 : 335)) return;
  let y = -0.53,
    j = 0;
  const detail = f.fine && f.bearing < 218 && f.dist < (f.mobile ? 59 : 145);
  while (y < 11.1) {
    const h = Math.min([1.09, 0.71, 0.84, 1.08][j % 4], 11.21 - y);
    const n = Math.max(1, Math.round(w / 3.81) + (j % 3 === 1 && w > 5 ? 1 : 0));
    let a = l;
    for (let i = 1; i <= n; i++) {
      const b = i === n ? r : l + (w * (i + 0.19 * Math.sin(5.71 * i + j * 7.98))) / n,
        tone = chips[(173 * j + 47 * i + Math.floor(w)) % chips.length];
      const Y = y + h - 0.049,
        t = y + 0.037;
      if (detail) {
        const d = 0.23 + 0.054 * Math.cos(i * 12 + j * 17);
        p.form(
          [
            [a + 0.078, t],
            [b - 0.12, t],
            [b - 0.05, t + 0.085],
            [b - 0.063, Y - 0.087],
            [b - 0.16, Y],
            [a + 0.15, Y],
            [a + 0.04, Y - 0.087],
            [a + 0.031, t + 0.08],
          ],
          d,
          tone,
        );
        p.form(
          [
            [a + 0.09, Y - 0.17],
            [a + 0.14, Y - 0.11],
            [b - 0.24, Y - 0.086],
            [b - 0.19, Y - 0.14],
          ],
          d + 0.018,
          0xb7a480,
        );
      } else stroke(p, a, y, b, y, 0.198, 0.064, mortar);
      a = b;
    }
    y += h;
    j++;
  }
}
export function windowPair(f, p, x, y) {
  const w = 5.84,
    h = 5.77;
  p.box(x, y - 0.28, 0.35, w + 0.54, h + 0.75, 0.45, slate);
  for (const d of [-1, 1]) {
    glazing(f, p, x + 1.39 * d, y, 2.41, h, { z: 0.7, tint: dark, transom: 1.52, kind: 4 });
    archTrim(p, x + 1.39 * d, y + h - 0.42, 0.79, 1.25, 0.38, 0.23, trim);
  }
  p.box(x, y - 0.51, 0.57, w + 0.89, 0.38, 0.79, stone);
}
function pane(f, p, x, y, r, spring, rise, k) {
  arched(p, x, spring, 0.31, r, rise, y, dark);
  arched(p, x, spring, 0.39, r - 0.21, rise - 0.19, y + 0.16, 0x3d4249);
  archTrim(p, x, spring, 0.48, r, rise, 0.32, trim);
  for (const d of [-1, 1]) p.box(x + d * r, y, 0.34, 0.23, spring - y, 0.39, trim);
  if (f.dist > (f.mobile ? 154 : 286)) return;
  const count = Math.max(3, Math.floor((spring - y) / 2.44)),
    step = (spring - y) / count;
  for (let i = 0; i < count; i++) {
    const a = y + i * step,
      b = a + 0.52 * step;
    const tone = [0x5c5966, 0x504556, 0x52485a, 0x65534e, 0x4a5255][(i + k) % 5];
    p.form(
      [
        [x - r + 0.27, a + 0.13],
        [x + r - 0.27, a + 0.13],
        [x + r - 0.27, a + step - 0.13],
        [x - r + 0.27, a + step - 0.13],
      ],
      0.45,
      tone,
    );
    p.box(x, a, 0.492, r * 2, 0.12, 0.13, lead);
    if (f.fine) {
      // Small square coloured panes and lead lines at the bottom of
      // each light. The palette is illustrative.
      const u = (2 * r - 0.62) / 4;
      for (let j = -1; j <= 1; j++) stroke(p, x + j * u, a + 0.09, x + j * u, a + step - 0.1, 0.49, 0.06, lead);
      for (let j = -1; j <= 1; j++)
        stroke(p, x - r + 0.21, b + (j * step) / 4, x + r - 0.21, b + (j * step) / 4, 0.497, 0.057, lead);
      for (const j of [0, 1, 2, 3]) {
        const X = x + (j - 1.5) * u,
          Y = b + ((((i + 3 * j + k) % 4) - 1.5) * step) / 4;
        const w = u * 0.36,
          h = step * 0.093;
        p.form(
          [
            [X - w, Y - h],
            [X + w, Y - h],
            [X + w, Y + h],
            [X - w, Y + h],
          ],
          0.508,
          [0x635873, 0x6c634c, 0x75645c, 0x526366][(i + j + k) % 4],
        );
      }
    }
  }
  if (f.fine) for (const d of [-1, 1]) p.box(x + d * (r - 0.38), y, 0.545, 0.081, spring - y, 0.14, 0x92816a);
}
// One or two tall lights inside a common arched surround.
export function windowArch(f, p, x, y, w, h, pair = true) {
  const r = w / 2,
    rise = r * 1.13,
    spring = y + h - rise;
  arched(p, x, spring, 0.158, r + 0.19, rise + 0.26, y, shadow, true);
  archTrim(p, x, spring, 0.235, r + 0.1, rise + 0.14, 0.55, trim, true);
  archTrim(p, x, spring, 0.39, r + 0.65, rise + 0.69, 0.16, slate, true);
  p.box(x, y - 0.51, 0.34, w + 1.38, 0.51, 0.9, trim);
  for (const d of [-1, 1]) p.box(x + d * (r + 0.33), y, 0.24, 0.59, spring - y, 0.67, trim);
  if (pair) {
    for (const d of [-1, 1]) {
      pane(f, p, x + d * r * 0.5, y + 0.24, r * 0.46, spring - 0.29, r * 0.68, d + 3);
      if (f.fine) p.box(x + d * (r + 0.33), spring - 0.31, 0.41, 1.04, 0.6, 0.7, slate);
    }
    p.box(x, y, 0.38, 0.33, spring - y, 0.57, trim);
    disk(p, x, spring + 0.81 * rise, 0.45, 0.34, 0x846853, 12);
  } else pane(f, p, x, y + 0.17, r - 0.11, spring, rise - 0.21, 2);
}

export function plaque(f, p) {
  if (f.dist > 307) return;
  const x = 11.18,
    z = 12.32,
    y = (f.rise?.(x, z) ?? 0) + 0.25;
  for (const d of [-1, 1]) {
    p.box(x + d * 3.25, y - 0.49, z, 0.27, 6.68, 0.29, dark);
    p.box(x + d * 3.25, y + 5.91, z, 0.43, 0.28, 0.43, brass);
  }
  const form = (r, s, D, c) =>
    p.form(
      [
        [x - r, y + 2.04 + s],
        [x + r, y + 2.04 + s],
        [x + r, y + 5.65 - s],
        ...arc(x, y + 5.65 - s, 1.83 - s, 0.93 - s, 12),
        [x - r, y + 5.65 - s],
      ],
      z + D,
      c,
    );
  form(3.22, 0, -0.14, dark);
  form(3.15, 0.067, 0.08, brass);
  form(3.09, 0.14, 0.15, 0x422922);
  p.sign(x, y + 4.87, z + 0.26, 2.69, 0.48, "Saint Paul", null, light);
  p.sign(x, y + 4.14, z + 0.26, 5.56, 0.53, "African Methodist Episcopal Church", null, light);
  for (const h of [2.53, 3.56]) p.box(x, y + h, z + 0.21, 4.93, 0.31, 0.082, 0xb79b69);
  p.form(
    [
      [x - 0.31, y + 6.14],
      [x + 0.31, y + 6.14],
      [x + 0.24, y + 5.68],
      [x, y + 5.46],
      [x - 0.24, y + 5.68],
    ],
    z + 0.21,
    light,
  );
  if (f.fine) {
    stroke(p, x, y + 5.66, x, y + 6.04, z + 0.26, 0.064, 0x853523);
    stroke(p, x - 0.14, y + 5.92, x + 0.14, y + 5.92, z + 0.26, 0.065, 0x853523);
  }
}
