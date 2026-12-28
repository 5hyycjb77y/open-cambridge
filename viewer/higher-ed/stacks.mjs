// Harvard College Observatory. The split stair and the cuts through the
// roof parapet belong to D. The older arched brick wing behind it is C.
import {
  pair, centres, white, granite, limestone, iron, arch, ledge, sash, pediment, doorway, rail,
} from "../district-harvard-stone.mjs";
import { site } from "./site.mjs";
import { local } from "./roof.mjs";
import { offset, panel } from "./panels.mjs";
import { dome } from "./domes.mjs";

const paint = 0xeeeae0, weathered = 0xbbb7a8, brick = 0x984e36, lip = 0x6a392c;

export const studies = {
  16933: site(16933, "Plate Stacks · Building D", "brick", brick, 0x49494a, 3, 270, 25.21,
    { minW: 2, minH: 3.8, crown: [40.5, 0xdbd9ce, "metal"] }),
  16934: site(16934, "Astronomical Photographic Museum wing · Building C", "brick", 0x974e39,
    0xd2d1c7, 3, 180, 55.5, { minW: 3, minH: 4 }),
};

function frontDoor(f, p, x) {
  // The fanlight, shallow pilasters and the suspended lantern sit on
  // the brick wall, 3.63 feet behind the leading edge of the landing.
  const y = 10.94;
  p.box(x, y, 0.19, 10.12, 13.75, 0.56, white);
  doorway(offset(p, 0, 0, 0.51), f, x, y, 5.11, 7.89, paint, white, 2);
  arch(p, x, 18.91, 2.78, 2.79, 0.27, paint, 0x393737, false, 7, 0.85);
  if (f.fine) {
    arch(p, x, 18.91, 1.24, 1.24, 0.115, paint, null, false, 4, 0.91);
    for (let i = 1; i < 6; i++) {
      const a = i * Math.PI / 6;
      rail(p, x, 18.91, x + Math.cos(a) * 2.6, 18.91 + Math.sin(a) * 2.6, 0.96, 0.09, 0.1, white);
    }
  }
  for (const s of pair) {
    const a = x + s * 4.48;
    p.box(a, y, 0.59, 1.71, 13.09, 0.79, paint);
    p.box(a, y, 0.67, 2.04, 1.52, 1.18, white);
    p.box(a, 23.22, 0.74, 2.14, 0.6, 1.29, white);
    if (f.fine) {
      for (const t of centres(5, a, 0.26)) panel(p, t, y + 1.74, 1.02, 0.083, 10.24, weathered);
      rail(p, x, 23.95, x + s * 2.89, 22.09, 1.33, 0.13, 0.117, iron);
    }
  }
  p.box(x, 23.74, 0.7, 11.02, 1.74, 1.52, paint);
  if (f.fine) for (const a of centres(18, x, 0.596))
    p.box(a, 25.21, 1.31, 0.36, 0.53, 0.81, white);
  pediment(p, f, x, 25.78, 11.83, 3.1, 1.75, paint, white);
  p.box(x, 24.08, 2.15, 0.21, 0.24, 2.43, iron);
  p.box(x, 23.22, 3.27, 0.12, 1.18, 0.12, iron);
  p.box(x, 21.72, 3.27, 0.91, 1.6, 0.91, iron);
  panel(p, x, 21.93, 3.76, 0.59, 1.21, 0xffdfad);
  p.box(x, 23.27, 3.27, 1.17, 0.23, 1.17, iron);
  p.box(x + 6.76, 15.96, 0.24, 2.36, 1.23, 0.52, 0x982d25);
}

function stairs(f, p, x) {
  const y = 10.95;
  p.box(x, y - 0.3, -1.68, 11.57, 0.3, 4, limestone);
  p.box(x, 0.26, 0.16, 5.25, 8.14, 0.39, white);
  doorway(offset(p, 0, 0, 0.4), f, x, 0.64, 4.39, 6.11, paint, white, 2);
  for (const a of centres(5, x, 0.87)) panel(p, a, 6.93, 0.74, 0.71, 0.77, 0x353232);
  p.box(x, 8.69, 0.53, 0.44, 1.01, 0.62, iron);
  p.box(x, y + 3.04, 0.084, 11.53, 0.18, 0.18, iron);
  for (const a of centres(f.fine ? 23 : 11, x, f.fine ? 0.5 : 1))
    p.box(a, y, 0.084, 0.075, 3.07, 0.078, iron);

  for (const s of pair) {
    const low = s < 0 ? 6.64 : 6.95, corner = s < 0 ? 3.98 : 4.31;
    const a = x + s * 5.71, b = x + s * 12.6;
    rail(p, a, y + 3.12, b, low + 3.12, 0.08, 0.18, 0.18, iron);
    for (let i = 0; i < 7; i++) {
      const dy = (y - low) / 7, step = y - (i + 1) * dy, u = a + s * (i + 0.5) * 0.984;
      p.box(u, step - 0.22, -1.71, 1.046, dy + 0.194, 3.91, i % 2 ? granite : limestone);
      p.box(u, step, 0.08, 0.093, dy * 0.5 + 3.12, 0.12, iron);
      if (f.fine) p.box(u + s * 0.41, step, 0.08, 0.069, 3.09, 0.09, iron);
    }
    // Each flight turns out over a short return. The model stops at a
    // vertical 5.33 ft plinth. Carry the visible steps down to the hill.
    p.box(a, y - 0.21, 0.08, 0.15, 3.4, 0.17, iron);
    const width = s < 0 ? 5.12 : 4.91;
    const mid = b + s * width / 2, ground = f.rise?.(mid, corner + 5.5) ?? (s < 0 ? 0.35 : 1.35);
    const treads = 7;
    p.box(mid, low - 0.28, -1.79, width, 0.28, 3.68, limestone);
    p.box(b + s * (width - 0.17), low + 3.02, -1.76, 0.15, 0.19, 3.62, iron);
    p.box(b + s * (width - 0.17), low, -3.46, 0.14, 3.16, 0.16, iron);
    for (let j = 0; j < 3 + treads; j++) {
      const z = j < 3 ? j * corner / 3 : corner + (j - 3) * 0.8;
      const d = j < 3 ? corner / 3 : 0.8;
      const v = j < 3 ? low - (low - 5.46) * j / 3 : 5.46 + (ground - 5.46) * (j - 3) / treads;
      p.box(mid, j < 3 ? v - 0.62 : ground - 1, z + d / 2, width,
        j < 3 ? 0.62 : v - ground + 1, d + 0.04, j % 2 ? 0xb8afa1 : granite);
      for (const t of pair) {
        const edge = mid + t * (width / 2 - 0.17);
        p.box(edge, v - 0.06, z, 0.117, 3.21, 0.12, iron);
        const high = v + 3.13, next = high - (j < 3 ? (low - 5.46) / 3 : (5.46 - ground) / treads);
        p.form([[edge, high, z], [edge, next, z + d], [edge, next - 0.18, z + d],
          [edge, high - 0.18, z]], 0, iron, "side");
      }
    }
  }
}

function parapet(f, p) {
  // Open just the vertical faces of the measured, closed rooftop rail.
  // The cap and the two roof levels remain in their original positions.
  f.omit = true;
  if (f.w < 34 || (f.w > 90 && f.w < 96)) return;
  const w = f.w, x = w / 2, n = w > 90 ? 6 : 2, pitch = (w - 5.7) / n;
  p.box(x, -0.14, -0.72, w + 0.28, 0.79, 1.99, white);
  p.box(x, 3.92, -0.71, w + 0.34, 0.54, 2, white);
  p.box(x, 4.37, -0.7, w + 0.54, 0.28, 2.25, paint);
  for (let i = 0; i <= n; i++) {
    const a = 2.85 + i * pitch;
    p.box(a, 0.5, -0.75, i === 0 || i === n ? 5.78 : 3.83, 3.64, 1.65, paint);
    if (i === n) continue;
    const l = a + (i === 0 ? 2.86 : 1.9), r = a + pitch - (i === n - 1 ? 2.86 : 1.9);
    for (const u of centres(8, (l + r) / 2, (r - l) / 8)) {
      p.box(u, 0.61, -0.68, 0.41, 3.44, 0.51, white);
      if (f.dist > (f.mobile ? 148 : 278)) continue;
      const half = [[0.43, 0.53], [0.43, 0.99], [0.25, 1.32], [0.48, 2.11],
        [0.46, 2.64], [0.23, 3.03], [0.48, 3.68], [0.48, 4.05]];
      p.form([...half.map(([a, b]) => [u + a, b]),
        ...half.reverse().map(([a, b]) => [u - a, b])], -0.32, paint);
    }
  }
}

function plateWall(f, p, x, w, front, rear) {
  ledge(p, x, 25.44, w + 0.27, 0.45, 0x945341);
  ledge(p, x, 26.13, w + 0.33, 0.3, 0x995540);
  p.box(x, 38.27, 0.34, w + 0.64, 0.38, 1.03, weathered);
  p.box(x, 38.65, 0.29, w + 0.71, 1.23, 1.11, 0xbfb7aa);
  p.box(x, 39.68, 0.68, w + 2.39, 0.72, 1.52, paint);
  p.box(x, 40.32, 0.77, w + 3.38, 0.43, 2.24, white);
  const count = Math.round(w / 1.66);
  if (f.dist < 339) for (const a of centres(count, x, w / count))
    p.box(a, 38.77, 1.06, 0.86, 1.08, 1.03, paint);
  const bays = front || rear ? centres(9, x, 10.53) : centres(4, x, 9.26);
  for (const [i, a] of bays.entries()) {
    if (rear && Math.abs(a - x) < 15) continue;
    const middle = front && i === 4;
    if (!middle) {
      if (!front || Math.abs(a - x) > 15) sash(p, f, a, 2.07, 3.92, 6.18, paint, 1);
      sash(p, f, a, 12.46, 3.97, 10.8, paint);
      if (front && f.fine && (i === 1 || i === 2 || i === 3 || i === 6)) {
        const y = i % 2 === 1 ? 21.34 : 12.44;
        p.box(a, y, 0.73, 2.65, 1.8, 1.65, 0xbab2a3);
        panel(p, a, y + 0.29, 1.61, 2.23, 1.13, 0x746e64);
      }
    }
    sash(p, f, a, 29.54, 3.89, 6.83, paint, 1);
    if (front && f.fine && i !== 4) {
      p.box(a, 34.45, 0.6, 2.65, 1.82, 1.5, weathered);
      panel(p, a, 34.72, 1.38, 2.14, 1.24, 0x655e58);
      for (let j = 0; j < 4; j++) panel(p, a, 34.81 + j * 0.26, 1.41, 2.18, 0.07, 0x989087);
    }
  }
  if (front) frontDoor(f, p, x);
}

function stacks(f, p) {
  if (f.front) {
    const x = 12.85;
    plateWall(f, offset(p, 0, 0, -3.63), x, 100.56, true, false);
    stairs(f, p, 12.63);
    const [a, y, z] = local(f, -4471.47, 1328.49, 47.55);
    dome(f, p, a, y, z, 8.52, 0.33);
    p.box(-2.25, 49.58, -23.64, 41.52, 0.23, 25.98, 0xd9dad5);
    return;
  }
  if (f.base > 40) {
    if (f.h < 5) parapet(f, p);
    else if (f.w > 17) {
      p.box(f.w / 2, f.h - 0.1, 0.06, f.w + 0.78, 0.37, 0.76, white);
      panel(p, f.w / 2, 0, 0.05, f.w, f.h, 0xdeddd6);
      if (f.dist < 262)
        for (let a = 0.8; a < f.w; a += 1.11) panel(p, a, 0, 0.103, 0.11, f.h, 0xb6b5ab);
    }
  } else if (f.w > 38 && f.base === 0) {
    plateWall(f, p, f.w / 2, f.w, false, f.w > 90);
  }
}

function museumRoof(f, p) {
  // The little wedge on C falls to the north. It is absent from the
  // older flat mesh but stands out in both the aerial and scan.
  const [x, y, z] = local(f, -4422.23, 1346.34, 39.54);
  const w = 6.35, a = x - w / 2, b = x + w / 2, r = y + 7.02, d = z - 11.09;
  p.box(x, y, z + 0.62, w, 7.02, 1.29, 0xbebbb3);
  for (const u of [a, b])
    p.form([[u, y, z], [u, r, z], [u, y + 1.03, d], [u, y, d]], 0, 0xa9aba7, "side");
  p.form([[a, r, z], [b, r, z], [b, y + 1.03, d], [a, y + 1.03, d]], 0, 0xe3e3d7, "plan");
  p.box(x, y, d, w, 1.04, 0.19, white);
  p.box(x, r - 0.1, z, w + 0.52, 0.34, 0.52, white);
  if (f.dist < 310) {
    for (const a of centres(11, x, 4.74))
      p.box(a, y + 0.024, z - 8.29, 0.078, 0.079, 30.68, 0xaaa9a3);
  }
}

function museum(f, p) {
  const { w, h, bearing } = f;
  if (f.front) museumRoof(f, p);
  if (bearing > 250 && bearing < 280 && w > 25) return; // Joined to D.
  const crossing = h < 32 && !f.base;
  const x = w / 2;
  if (crossing) {
    f.tone = 0xbdafa0;
    f.kind = "concrete";
    ledge(p, x, h - 0.72, w + 0.57, 0.83, weathered);
    if (w < 23 || (bearing > 160 && bearing < 195)) return;
    for (const a of centres(3, x, 9.3))
      for (const y of [4.6, 17.69]) sash(p, f, a, y, 4.29, 7.58, white);
    return;
  }
  const over = h - 1.91;
  p.box(x, over, 0.17, w + 0.51, 1.28, 0.78, lip);
  p.box(x, over + 1.14, 0.34, w + 1.13, 0.56, 1.2, 0x9b5640);
  p.box(x, h - 0.33, 0.47, w + 1.92, 0.43, 1.39, 0x877967);
  const blocks = Math.round(w / 1.53);
  if (f.dist < 305) for (const a of centres(blocks, x, w / blocks))
    p.box(a, over - 0.3, 0.62, 0.73, 1.45, 0.63, 0x995139);
  if (w < 11 || f.base) return;
  const n = w > 44 ? 4 : w > 20 ? 2 : 1;
  for (const a of centres(n, x, w / n)) {
    for (let i = 0; i < 3; i++) {
      const y = [3.72, 16.04, 29.4][i], wh = i === 2 ? 5.32 : 6.64;
      sash(p, f, a, y, 3.41, wh, weathered, 0);
      arch(p, a, y + wh, 2.28, 1.44, 0.48, 0x783a2b, 0x393433, false, 5, 0.28);
      ledge(p, a, y - 0.59, 4.24, 0.42, granite);
      if (f.fine) {
        for (let j = -2; j <= 2; j++) {
          const q = j * 0.43;
          rail(p, a + 1.81 * Math.sin(q), y + wh + 0.94 * Math.cos(q),
            a + 2.26 * Math.sin(q), y + wh + 1.46 * Math.cos(q), 0.326, 0.087, 0.075, 0xbc7e61);
        }
      }
    }
  }
}

export function draw(f, p) {
  if (f.row === 16933) stacks(f, p);
  else museum(f, p);
  return true;
}
