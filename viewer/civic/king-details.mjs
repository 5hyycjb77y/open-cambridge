// Exterior materials repeated around the Putnam and Magee classrooms.
import { stroke } from "../district-stonework.mjs";
import { glazing } from "./glazing.mjs";

export const limestone = 0xdac4a6,
  cream = 0xe6ddcd,
  ash = 0xa29681,
  steel = 0x818b8f,
  charcoal = 0x353f48,
  dark = 0x242d35,
  ebony = 0x1a2732,
  rust = 0x974931,
  lime = 0xb8c653,
  brass = 0xc78f3c;
const colors = [0xc85435, 0x2799a7, 0xf2b434, 0x9c3244];

export function masonry(f, p) {
  const { w, h } = f;
  f.kind = "brick";
  f.tone = limestone;
  p.box(w / 2, h - 0.38, 0.16, w + 0.27, 0.46, 0.53, steel);
  if (h < 35 || w < 5) return;
  for (const y of [17.33, 31.46, 45.59, h - 4.36])
    if (y < h - 3.4) p.box(w / 2, y, 0.126, w + 0.09, 0.16, 0.45, ash);
  if (f.dist < (f.mobile ? 142 : 246)) {
    for (let k = 0; k < Math.round((w * h) / 64); k++) {
      const t = (n) => Math.abs(Math.sin(k * 114.34 + n * 243.8 + f.X) * 1327.48) % 1;
      const x = 1.6 + t(39) * (w - 3.2),
        y = Math.floor(2.27 * (6 + t(1) * (h - 6.8))) / 2.27;
      const size = 0.48 + t(20) * 0.95;
      stroke(p, x - size, y, x + size, y, 0.087, 0.203, k % 4 === 0 ? 0xffedc9 : 0xb29373);
    }
  }
}

export function slit(f, p, x, y, h = 8.76) {
  p.box(x, y - 0.39, 0.12, 2.75, h + 0.83, 0.29, ash);
  glazing(f, p, x, y, 2.16, h, { z: 0.35, tint: steel, transom: h * 0.21, bar: 0.19 });
}
export function bay(f, p, x, y, t, w = 4.36, h = 5.63) {
  const tint = colors[t % colors.length];
  p.box(x, y - 0.64, 0.29, w + 1.4, h + 1.27, 0.81, cream);
  p.box(x, y - 0.17, 0.76, w + 0.52, h + 0.47, 0.29, tint);
  glazing(f, p, x, y + 0.09, w - 0.54, h - 0.37, { z: 0.97, tint: dark, kind: 1 });
  p.box(x - w / 2, y - 0.1, 1.04, 0.49, h + 0.34, 0.49, tint);
  p.box(x, y + h + 0.26, 0.88, w + 1.43, 0.27, 1.36, cream);
}

export function horizontal(f, p, x, y, w, h, shade = true) {
  p.box(x, y - 0.26, 0.116, w + 0.51, h + 0.62, 0.42, ebony);
  glazing(f, p, x, y, w, h, {
    z: 0.44,
    tint: 0x796e62,
    cols: Math.max(2, Math.round(w / 4.19)),
    transom: 1.92,
    bar: 0.223,
  });
  p.box(x, y - 0.48, 0.31, w + 0.79, 0.32, 1.05, ash);
  if (shade) {
    p.box(x, y + h - 2.39, 1.37, w + 1.27, 0.32, 2.96, steel);
    p.box(x, y + h - 2.1, 2.84, w + 1.3, 0.16, 0.18, cream);
  }
}

export function wing(f, p, { rows = 3, bays = 2, terrace = false, mirror = false } = {}) {
  const { w, h } = f;
  f.kind = "wood";
  f.tone = charcoal;
  const lip = h - 0.73;
  p.box(w / 2, lip, 0.52, w + 0.69, 0.72, 2.74, steel);
  const delta = rows === 4 ? 12.46 : 16.94;
  const plinth = lip - rows * delta;
  p.box(w / 2, -2, 0.025, w, plinth + 1.96, 0.16, 0x934d3b);
  const span = terrace ? (w - 15.7) / 2 : w / bays;
  for (let i = 0; i < rows; i++) {
    const y = lip - 1.94 - (i + 1) * delta + 5.06;
    if (terrace) {
      p.box(w / 2, y - 2.91, 0.064, 15.7, delta, 0.29, lime);
      p.box(w / 2, y - 1.61, 0.232, 14.42, delta - 1.53, 0.19, ebony);
      glazing(f, p, w / 2, y - 1.08, 11.19, 8.61, { cols: 3, z: 0.381, tint: dark, kind: 4 });
      p.box(w / 2, y - 2.88, 0.56, 15.83, 0.68, 2.46, lime);
      p.box(w / 2, y - 2.23, 1.59, 15.72, 2.73, 0.16, steel);
      for (const s of [-7.76, -3.87, 0, 3.87, 7.76]) p.box(w / 2 + s, y - 2.27, 1.72, 0.14, 3.12, 0.14, cream);
      p.box(w / 2, y + 0.67, 1.75, 15.83, 0.17, 0.26, cream);
    }
    for (let j = 0; j < bays; j++) {
      const left = j * span + (j && terrace ? 15.7 : 0);
      const before = !!((j + (mirror ? 1 : 0) + (i === rows - 1 ? 1 : 0)) % 2);
      const x = left + (before ? 5.1 : span - 5.1);
      const center = left + span / 2 + (before ? 3.62 : -3.62);
      const band = span - 11.44;
      horizontal(f, p, center, y - 0.12, band, 7.24, false);
      bay(f, p, x, y - 0.26, j * 3 + i, 4.36, 5.73);
      p.box(center, y + 5.02, 1.52, band + 2.82, 0.36, 3.38, steel);
      p.box(center, y + 5.32, 3.18, band + 2.82, 0.13, 0.21, cream);
      p.box(center, y + 7.97, 1.43, band + 3.86, 0.43, 3.33, steel);
      if (f.fine)
        for (const t of [-0.46, 0, 0.46]) {
          p.box(center + t * band, y + 6.94, 1.44, 0.149, 1.15, 2.1, dark);
        }
    }
  }
}

export function screen(f, p, w = f.w) {
  f.tone = rust;
  f.kind = "metal";
  p.box(w / 2, f.h - 0.48, 0.2, w + 0.29, 0.49, 0.61, 0x73372c);
  if (f.dist > 356) return;
  const lines = Math.round(w / 1.81);
  for (let i = 1; i < lines; i++) {
    const x = (w * i) / lines;
    stroke(p, x, 4, x, f.h - 0.41, 0.109, 0.091, 0x653328);
  }
  for (let y = 6; y < f.h; y += 4.41) stroke(p, 0, y, w, y, 0.13, 0.103, 0x794135);
  if (w < 14 || !f.fine) return;
  // A suggestion of the perforated pattern across the outer scrim.
  for (let j = 0; j < 18; j++)
    for (let k = 0; k < 11; k++) {
      const x = (w * (j + 0.61)) / 18,
        y = f.h - 5.41 - k * 1.67 + Math.sin(j * 0.66 + k * 0.52) * 1.76;
      if (Math.sin(j * 0.632 - k * 0.49) < -0.57) continue;
      p.form(
        [
          [x - 0.29, y],
          [x, y + 0.61],
          [x + 0.29, y],
          [x, y - 0.61],
        ],
        0.178,
        k % 2 === 0 ? 0x76352a : 0xac6348,
      );
    }
}
