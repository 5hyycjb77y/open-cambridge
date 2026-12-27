// 680 Huron. The projecting bay is skewed: the long garden wall and
// the return to the entrance meet the street glass at different angles.
// Work in the 17.435 ft north face. Positive depth looks out to Huron.
import { rail } from "../district-stonework.mjs";
import { arcade } from "../shopfronts/arcade.mjs";
import { glazing } from "./glazing.mjs";
export const aluminum = 0x9da7a3,
  light = 0xd1d7cc,
  iron = 0x425453,
  zinc = 0x8f9a9a,
  sill = 0xb5aca0;
const gold = 0xc67916,
  bright = 0xdc902d,
  ceiling = 0x637676,
  interior = 0x344749,
  shadow = 0x203236;

// The room is illustrative. A folded flight, two landings and an upper
// crosswalk are real solids behind the street panes. The unillustrated
// building keeps all of its surveyed walls, even at this corner.
function lobby(f, p) {
  p.box(10.44, -0.29, -9.81, 22.84, 0.59, 19.43, sill);
  p.box(11.22, -0.23, -19.24, 26.92, 36.87, 0.86, interior);
  p.box(-1.19, 0, -17.69, 1.26, 30.58, 4.86, ceiling);
  for (const y of [1.03, 16.78, 27.43]) {
    for (let j = 0; j < 4; j++)
      glazing(f, p, 1.45 + 5.81 * j, y, 5.32, 7.66, {
        z: -18.74,
        kind: y < 2 ? 3 : 1,
        tint: shadow,
        cols: 2,
        transom: 1.82,
      });
    p.box(10.9, y + 7.89, -18.26, 24.92, 1.04, 1.52, ceiling);
  }
  p.box(10.96, 12.78, -16.58, 23.25, 1.12, 5.63, iron);
  p.box(10.92, 13.87, -16.58, 23.33, 0.34, 5.87, light);
  p.box(2.33, 25.67, -7.6, 5.28, 1.21, 14.92, iron);
  p.box(2.36, 26.77, -7.6, 5.38, 0.25, 14.92, light);
  for (const s of [-1, 1]) {
    const right = s > 0;
    const a = right ? 14.42 : 3.26,
      b = right ? 3.26 : 14.42;
    const z = right ? -4.02 : -9.68,
      y = right ? 20.59 : 14.21;
    const up = 6.42;
    // The leading orange cheeks carry the long diagonal visible outside.
    for (const side of [-1, 1]) {
      const Z = z + side * 2.27;
      rail(p, a, y + 1.09, b, y + up + 1.09, Z, 3.88, 0.34, side > 0 ? gold : bright);
      rail(p, a, y + 3.39, b, y + up + 3.39, Z, 0.126, 0.121, light);
      for (const t of [0.013, 0.488, 0.987])
        p.box(a + t * (b - a), y + up * t + 2.91, Z, 0.114, 0.54, 0.122, aluminum);
      rail(p, a, y - 0.68, b, y + up - 0.68, Z, 0.24, 0.41, iron);
    }
    for (let i = 0; i < 12; i++) {
      const x = a + ((b - a) * (i + 0.5)) / 12,
        H = y + (up * (i + 1)) / 12;
      p.box(x, H - 0.375, z, 1.04, 0.38, 4.46, 0x7f6f56);
    }
  }
  p.box(16.23, 19.76, -6.83, 4.36, 0.84, 10.22, iron);
  p.box(16.23, 19.87, -1.68, 4.37, 3.84, 0.31, gold);
  p.box(18.26, 19.88, -6.89, 0.28, 3.85, 10.26, gold);
  for (const c of [1.4, 9.52, 15.91]) {
    p.column(c, 0.16, -13.62, 0.59, 34.32, aluminum);
    p.box(c, 28.62, -11, 0.44, 0.51, 16.71, iron);
  }
  for (const [y, z] of [
    [12.57, -13.88],
    [26.45, -7.5],
    [34.42, -11.25],
  ]) {
    p.box(10.58, y, z, 18.89, 0.29, 0.42, light);
    p.box(10.41, y - 0.17, z, 13.42, 0.128, 0.41, 0xf3deaf);
  }
  // Inner roof slopes back from the front edge, like the measured shell.
  const path = [
    [0, 39.19, 0],
    [17.49, 38.49, 0],
    [24.05, 36.33, -18.65],
    [-1.72, 37.17, -18.65],
  ];
  p.form(path, 0, ceiling, "plan");
}

function mullions(f, p, from, to, low, a, b, n, clear) {
  for (let i = 0; i <= n; i++) {
    const x = from + ((to - from) * i) / n,
      H = a + ((b - a) * i) / n;
    p.box(x, low, 0.28, i === 0 || i === n ? 0.425 : 0.262, H - low, 0.62, aluminum);
    if (i === n) continue;
    const dx = (to - from) / n;
    const high = H + Math.min(0, (b - a) / n) - 0.37;
    if (clear && p.clearGlass) p.clearGlass(x + dx / 2, low, 0.059, dx + 0.009, high - low);
    else p.glass(x + dx / 2, low, 0.092, dx + 0.01, high - low, 5);
  }
  rail(p, from, a - 0.426, to, b - 0.426, 0.365, 0.884, 0.97, iron);
  rail(p, from, a - 0.137, to, b - 0.137, 0.518, 0.31, 1.13, light);
  for (const y of [low, 7.82, 13.15, 15.66, 26.39])
    if (y < Math.min(a, b) - 0.87)
      p.box((from + to) / 2, y, 0.336, to - from + 0.28, 0.251, 0.52, y === 13.15 ? light : aluminum);
}
export function atrium(f, p) {
  const { w, left, right } = f;
  const clear = f.dist < (f.mobile ? 285 : 450);
  if (clear) f.omit = true;
  // Distances are sampled per face. Keep the stair for an extra 58 ft
  // so even the far end of the 53.86 ft return has a backdrop.
  if (f.dist < (f.mobile ? 343 : 508)) lobby(f, p);
  mullions(f, p, 0, w, 0.14, left, right, 4, clear);
  // Thin projecting roof blade. The street end of the glass slopes
  // down by 0.68 ft between its two corners.
  rail(p, -0.47, left - 0.48, w + 0.47, right - 0.48, 1.44, 0.89, 3.81, zinc);
  rail(p, -0.47, left - 0.14, w + 0.47, right - 0.14, 3.32, 0.254, 0.21, light);
  p.box(w / 2, -0.32, 0.19, w, 0.51, 0.82, iron);
  p.sign(w - 1.8, 0.89, 0.71, 2.38, 1.08, "680", null, 0xf4eee2);
}
export function entrance(f, p) {
  const { w, left, right } = f;
  const clear = f.dist < (f.mobile ? 285 : 450);
  if (clear) f.omit = true;
  mullions(f, p, 0, w, 0.18, left, right, 4, clear);
  const x = 5.86;
  p.box(x, -0.33, 0.35, 10.12, 0.68, 1.54, sill);
  p.box(x, 9.36, 3.34, 11.98, 0.68, 7.17, zinc);
  p.box(x, 9.32, 6.88, 12.09, 0.592, 0.24, light);
  p.box(x, 9.24, 3.61, 11.26, 0.22, 6.37, iron);
  p.box(x, 9.12, 3.43, 6.74, 0.147, 0.36, light);
  p.box(x, 0.27, 0.327, 10.12, 8.94, 0.26, iron);
  glazing(f, p, x, 0.64, 6.62, 7.67, { z: 0.69, kind: 3, cols: 2, tint: aluminum, bar: 0.26 });
  for (const s of [-1, 1]) {
    glazing(f, p, x + s * 4.22, 0.64, 1.38, 7.84, { z: 0.66, kind: 4, tint: aluminum });
    p.box(x + s * 0.49, 3.02, 0.96, 0.148, 1.76, 0.218, light);
    p.box(x + s * 1.82, 0.41, 0.73, 3.32, 0.52, 0.27, aluminum);
  }
  p.box(x - 5.22, 3.46, 0.628, 0.63, 1.17, 0.358, iron);
}
export function gardenReturn(f, p) {
  const { w, left, right } = f,
    fall = (right - left) / w;
  const cut = 19.17;
  const clear = f.dist < (f.mobile ? 285 : 450);
  if (clear)
    f.recess = arcade(f, 65, [
      [-Infinity, cut, null],
      [cut, Infinity, 0],
    ]);
  mullions(f, p, 0, cut, 0.121, left, left + fall * cut, 4, clear);
  mullions(f, p, cut, w, 0.121, left + fall * cut, right, 7, false);
  // Finish the uphill end over the falling ground.
  p.box(w / 2, -1.12, 0.17, w, 1.39, 0.59, iron);
  p.box(10.86, -1.33, -5.79, 21.78, 1.5, 11.87, iron);
  p.box(cut + 0.17, 0.12, -4.72, 0.684, left + fall * cut - 0.29, 10.38, ceiling);
  if (f.dist < 282)
    for (const x of [22.36, 29.96, 37.56, 45.16, 52.71]) {
      p.box(x, 10.11, 0.63, 0.107, 7.1, 1.24, light);
    }
}
