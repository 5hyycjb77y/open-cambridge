// Harvard Street at Ware. The middle 22.24 feet of the front are
// behind the outer bays. Work outward from that face for both balconies,
// the three-centred loggia, stairs and inclined west approach.
import { centres, ledge, pair, rail } from "../district-harvard-stone.mjs";
import { arc, archTrim, arched, disk, stroke } from "../district-stonework.mjs";
import { arcade } from "../shopfronts/arcade.mjs";
import { site } from "./site.mjs";
import { panel } from "./panels.mjs";
import { sash } from "./union.mjs";

const brick = 0xa05a47, dark = 0x4b322b, stone = 0xc2b4a0, light = 0xe2d7c2;
const ash = 0x9c9183, green = 0x77958c, metal = 0x373c40, paint = 0xe2e1d9;
const door = 0x673321, glow = 0xffd499;

export const studies = {
  6670: site(6670, "Pennypacker Hall", "brick", brick, 0xdad7ca, 4, 199.76, 22.24,
    { minH: 4.2, minW: 2.4 }),
};

function belt(f, p, street) {
  const { w, h } = f, x = w / 2;
  if (!f.front) {
    p.box(x, -1.17, 0.046, w + 0.05, 5.27, 0.19, ash);
    ledge(p, x, 4.04, w + 0.37, 0.47, stone, 0.79);
  }
  if (street) ledge(p, x, 36.02, w + 0.18, 0.28, stone, 0.42);
  if (h > 49) {
    p.box(x, 44.07, 0.06, w + 0.17, 1.32, 0.29, stone);
    ledge(p, x, 45.42, w + 0.98, 0.61, light, 1.31);
    p.box(x, 46.03, 0.29, w + 1.18, 0.24, 1.41, ash);
    if (f.fine) {
      const n = Math.floor(w / 0.74);
      for (const a of centres(n, x, w / n)) p.box(a, 45.23, 0.39, 0.32, 0.37, 0.48, light);
    }
  }
  p.box(x, h - 0.24, 0.045, w + 0.41, 0.31, 0.94, h > 49 ? green : ash);
}

function quoin(f, p, right, toothed) {
  const x = right ? f.w : 0, s = right ? -1 : 1;
  p.box(x + s * 0.54, 4.43, 0.056, 1.17, 39.67, 0.26, stone);
  if (!toothed || f.dist > 248) return;
  for (let i = 0; i < 26; i++) {
    const w = i % 2 ? 1.7 : 1.21;
    panel(p, x + s * w / 2, 4.48 + i * 1.52, 0.21, w, 1.47, i % 2 ? 0xcdbeaa : 0xc5b7a5);
  }
}

const floors = [[6.94, 6.45], [17.85, 6.35], [28.05, 6.18], [37.17, 5.96]];

function stack(f, p, x, w, count = 1, framed = false) {
  if (f.dist < 238) sash(f, p, x, 1.09, Math.min(w, 3.58), 2.42, 1, "base");
  for (const [k, [y, h]] of floors.entries()) {
    const up = framed && k < 3 ? 0.97 : 0;
    sash(f, p, x, y + up, w, h - up - (up ? 0.31 : 0), count, up ? "stone" : "three");
  }
}

// Quartered panels of the two iron balconies. Four brackets set under
// the continuous deck. The scrolls reduce to diamonds at street range.
function balcony(f, p, x, y) {
  const z = 2.62, span = 21.8, base = y + 0.23;
  p.box(x, y - 0.28, 1.37, span, 0.46, 2.8, metal);
  p.box(x, y + 0.12, z, span, 0.14, 0.19, metal);
  p.box(x, y + 2.72, z, span, 0.145, 0.17, metal);
  p.box(x, y + 3.06, z, span, 0.165, 0.2, metal);
  for (const a of centres(4, x, 6.48)) {
    p.box(a, y - 0.69, 1.38, 0.19, 0.46, 2.72, metal);
    p.box(a, y - 1.42, 1.03, 2.47, 0.12, 0.14, metal, 0.72, -Math.PI / 2);
  }
  for (const s of pair) {
    const a = x + s * (span / 2 - 0.07);
    p.box(a, y + 3.06, 1.35, 0.16, 0.165, 2.63, metal);
    for (let j = 0; j < 5; j++) p.box(a, base, 0.53 + j * 0.5, 0.086, 2.83, 0.096, metal);
  }
  for (let j = -19; j <= 19; j++) {
    const a = j * 0.56;
    if (Math.abs(a) > 2.92 && Math.abs(a) < 5.43) continue;
    panel(p, x + a, base, z + 0.048, j % 5 ? 0.079 : 0.142, 2.84, metal);
  }
  for (const a of [x - 4.2, x + 4.2]) {
    for (const s of pair) {
      stroke(p, a, base, a + s * 1.22, base + 1.25, z + 0.057, 0.097, metal);
      stroke(p, a, base + 2.5, a + s * 1.22, base + 1.25, z + 0.057, 0.097, metal);
    }
    if (f.fine) {
      for (const s of pair) for (const t of pair) {
        const b = a + 0.55 * s, h = base + 1.25 + 0.55 * t;
        archTrim(p, b, h, z + 0.066, 0.4, 0.4, 0.083, metal);
        p.form([...arc(b, h, 0.48, 0.48, 7, Math.PI, 2 * Math.PI),
          ...arc(b, h, 0.4, 0.4, 7, 2 * Math.PI, Math.PI)], z + 0.069, metal);
      }
      disk(p, a, base + 1.24, z + 0.099, 0.19, metal, 9);
    }
  }
}

function access(f, p) {
  // The scan shows the landing flanked by a 32 ft incline at left and
  // five short treads at right. Both runs are parallel with the façade.
  // Keep their rails behind the City's separate fence at z ≈ 7.5.
  const start = -23.94, top = 8.96, end = 14.19, foot = 19.17;
  const low = (f.rise?.(foot, 5.58) ?? 0) + 0.24, level = low + 2.83;
  const west = Math.min(level - 1.93, (f.rise?.(start, 5.44) ?? 0.15) + 0.3);
  p.box(11.11, -0.93, 1.86, 21.74, level + 0.93, 4.05, ash);
  p.box(11.12, level - 0.24, 1.84, 21.9, 0.24, 4.17, stone);
  p.box((top + end) / 2, -0.83, 5.43, end - top + 0.22, level + 0.83, 3.9, ash);
  rail(p, start, west - 0.16, top, level - 0.16, 5.4, 0.34, 3.94, stone);
  p.form([[start, west - 0.23], [top, level - 0.23], [top, -1.1], [start, -1.1]], 7.27, ash);
  for (let j = 1; j <= 5; j++) {
    const y = level - (level - low) * j / 5;
    p.box(end + j - 0.5, -0.8, 5.41, 1.02, y + 0.8, 3.87, ash);
    p.box(end + j - 0.49, y - 0.13, 5.41, 1.09, 0.135, 3.99, light);
  }
  for (const z of [3.67, 7.2]) {
    for (const y of [2.23, 2.87]) {
      rail(p, start, west + y, top, level + y, z, 0.137, 0.139, paint);
      rail(p, end, level + y, foot, low + y, z, 0.137, 0.139, paint);
      if (z > 6) rail(p, top, level + y, end, level + y, z, 0.137, 0.139, paint);
    }
    for (let j = 0; j <= 7; j++) {
      const x = start + (top - start) * j / 7;
      p.box(x, west + (level - west) * j / 7 - 0.08, z, 0.184, 3.38, 0.19, paint);
    }
    for (const a of [end, foot]) p.box(a, (a === foot ? low : level) - 0.13, z, 0.19, 3.4, 0.19, paint);
  }
  return level;
}

function loggia(f, p, x) {
  const level = access(f, p), z = 3.17, depth = 0.94;
  f.recess = arcade(f, 13.32, [
    [-Infinity, x - 2.75, 0], [x - 2.75, x + 2.75, depth], [x + 2.75, Infinity, 0],
  ]);
  arched(p, x, 12.33, 0.096, 2.89, 1.77, 12.12, dark);
  archTrim(p, x, 12.33, 0.181, 2.88, 1.81, 0.46, 0x874935);
  p.box(x, level, -0.83, 5.65, 13.35 - level, 0.37, dark);
  p.box(x, level - 0.22, -0.45, 5.65, 0.26, 1.17, stone);
  p.box(x, level, -0.45, 4.84, 11.11 - level, 0.19, door);
  for (const s of pair) {
    p.box(x + s * 2.66, level, -0.33, 0.39, 12.48 - level, 1.16, door);
    p.glass(x + s * 1.13, level + 1.98, -0.299, 1.74, 8.64 - level, 3);
    p.box(x + s * 0.28, level + 2.95, -0.11, 0.094, 1.14, 0.19, glow);
    p.box(x + s * 1.11, level + 0.51, -0.325, 1.64, 1.02, 0.18, dark);
    sash(f, p, x + s * 7.41, 6.94, 2.69, 6.45);
    p.box(x + s * 7.24, level, 2.68, 6.09, Math.max(0.51, 5.08 - level), 0.78, stone);
    p.box(x + s * 7.24, 5.05, 2.68, 6.1, 0.32, 0.98, light);
  }
  p.box(x, 11.03, -0.24, 4.96, 0.32, 0.71, door);
  p.glass(x, 11.36, -0.36, 4.84, 0.74, 3);
  p.box(x, 13.83, 1.45, 0.76, 1.25, 0.76, 0x4e3e30);
  p.box(x, 14.12, 1.45, 0.84, 0.66, 0.85, glow);
  const posts = [x - 10.34, x - 4.25, x + 4.25, x + 10.34];
  p.box(x, 15.07, 1.69, f.w, 2.13, 3.36, stone);
  for (const [y, h, d, color] of [[14.89, 0.22, 3.54, light], [16.79, 0.37, 3.53, ash], [17.12, 0.28, 3.86, light]]) {
    p.box(x, y, 1.7, f.w + 0.18, h, d, color);
  }
  for (const a of posts) {
    p.box(a, level, 2.71, 1.52, Math.max(0.65, 5.25 - level), 1.3, stone);
    p.box(a, 5.21, 2.71, 1.16, 8.94, 1.14, stone);
    p.box(a, 13.94, 2.71, 1.44, 0.96, 1.32, light);
    p.box(a, 14.78, 2.71, 1.82, 0.34, 1.59, stone);
    p.box(a, 17.38, 2.72, 1.07, 2.71, 0.93, stone);
    if (!f.fine) continue;
    for (const b of centres(5, a, 0.215)) panel(p, b, 5.45, 3.31, 0.078, 8.36, ash);
    for (const s of pair) for (let j = 0; j < 3; j++)
      disk(p, a + s * (0.21 + j * 0.18), 14.14 + j * 0.187, 3.402, 0.208, ash, 8);
  }
  for (let j = 0; j < 3; j++) {
    const a = (posts[j] + posts[j + 1]) / 2, w = posts[j + 1] - posts[j] - 1.13;
    archTrim(p, a, 14.34, z + 0.17, w / 2, 0.55, 0.22, light);
    for (const s of pair) p.form([[a, 15.16], [a + s * w / 2, 15.16], [a + s * w / 2, 14.31],
      [a + s * w * 0.45, 14.53], [a + s * w * 0.32, 14.76], [a, 14.87]], z, stone);
    if (f.fine) {
      const curve = arc(a, 16.35, w * 0.46, 0.48, 12, Math.PI, 2 * Math.PI);
      for (let i = 0; i < 12; i++) stroke(p, ...curve[i], ...curve[i + 1], 3.397, 0.074, ash);
    }
    const n = j === 1 ? 9 : 6;
    for (const b of centres(n, a, w / n)) {
      p.column(b, 17.36, 2.72, 0.33, 2.48, light);
      if (f.fine) {
        p.column(b, 18.16, 2.72, 0.54, 0.55, stone);
        p.column(b, 17.51, 2.72, 0.51, 0.28, stone);
        p.column(b, 19.5, 2.72, 0.51, 0.28, stone);
      }
    }
  }
  p.box(x, 19.78, 2.72, 22.15, 0.35, 1.07, light);
  p.box(x, 20.08, 2.72, 22.32, 0.18, 1.22, stone);
}

// Positions across the membrane, read against the 2018 and 2026 roofs.
// The two large penthouses are already separate parts of the E-3 mesh.
function roof(f, p) {
  if (f.dist > 314) return;
  for (const [a, d] of [[-23.1, 62.8], [-0.5, 70.7], [-10.9, 55.9], [-3.7, 57.8],
    [34.6, 68.9], [41.4, 79.7], [44.3, 54.5], [17.3, 36.7], [-21.5, 18.4],
    [-9.7, 18], [27.8, 17.2], [43.5, 16.1], [34.1, 5.6], [-13.3, 4.1]]) {
    const r = a === 17.3 ? 2.91 : 1.43;
    p.column(a, 47.24, -d, r, 0.84, metal);
    p.column(a, 48.07, -d, r + 0.34, 0.41, ash);
    p.column(a, 48.48, -d, r - 0.12, 0.28, paint);
  }
}

export function draw(f, p) {
  const { bearing, w, h, base, front } = f, x = w / 2;
  if (base > 44) {
    f.kind = "stucco";
    f.tone = 0xc0bdb6;
    p.box(x, h - 0.27, 0.03, w + 0.49, 0.31, 0.59, paint);
    if (w > 10 && bearing > 180) {
      panel(p, x, 1.42, 0.09, 4.65, 3.06, 0x535555);
      for (let j = 0; j < 7; j++) panel(p, x, 1.57 + j * 0.43, 0.16, 4.44, 0.12, ash);
    }
    return true;
  }
  const street = h > 49 && bearing > 190 && bearing < 208;
  belt(f, p, street);
  if (front) {
    roof(f, p);
    loggia(f, p, x);
    for (let j = 1; j < 4; j++) {
      const [y, h] = floors[j];
      sash(f, p, x, y - 0.39, 5.12, h + 0.39, 2);
      for (const s of pair) sash(f, p, x + 7.32 * s, y - 0.39, 2.74, h + 0.39);
    }
    balcony(f, p, x, 27.77);
    balcony(f, p, x, 36.82);
    panel(p, x, 47.18, 0.14, 5.86, 1.52, stone);
  } else if (street) {
    quoin(f, p, false, true);
    quoin(f, p, true, true);
    for (const [i, a] of centres(5, x, 5.34).entries()) stack(f, p, a, i === 2 ? 2.38 : 3.04, 1, i === 2);
  } else if (h > 49 && w < 3) {
    // The short blind returns between the porch and the five-bay wings.
    quoin(f, p, bearing > 180, false);
  } else if (h > 49 && bearing > 104 && bearing < 115) {
    quoin(f, p, false, w < 15);
    if (w > 40) {
      for (const [a, width, n] of [[5.67, 7.03, 3], [15.52, 4.92, 2], [23.26, 4.87, 2], [32.16, 6.82, 3], [41.41, 2.77, 1]])
        stack(f, p, a, width, n);
    } else {
      if (w > 20) quoin(f, p, true, true);
      for (const a of centres(w > 20 ? 4 : 2, x, 5.5)) stack(f, p, a, 2.78);
    }
  } else if (h < 49 && w >= 7.88) {
    const n = Math.max(1, Math.round((w - 1.45) / 7.82));
    for (const [i, a] of centres(n, x, (w - 1.25) / n).entries()) {
      const wide = w > 18 && i % 3 === 1;
      stack(f, p, a, wide ? 4.84 : 2.88, wide ? 2 : 1);
    }
  }
  return true;
}
