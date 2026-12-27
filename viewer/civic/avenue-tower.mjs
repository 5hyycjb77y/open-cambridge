import { archTrim, arched, stroke } from "../district-stonework.mjs";
import { glazing } from "./glazing.mjs";
import { openings } from "./open-arches.mjs";

// The tower survey represents the whole parapet at a single elevation.
// Lower just the four top vertices on the illustration, and put the brick
// parapet back around the perimeter. Local frame starts at the front corner.
const deck = 58.33;
export function towerDeck(shape, { base }) {
  if (shape.vertices.length !== 90 || shape.index.length !== 159) return shape;
  const vertices = shape.vertices.slice(),
    corners = new Set();
  for (let i = 0; i < vertices.length; i += 3) {
    if (Math.abs(vertices[i + 2] - base - 61.2574) > 0.01) continue;
    const X = vertices[i] - 3866.4404,
      Y = vertices[i + 1] + 2504.1199;
    const x = -0.9073 * X + 0.4206 * Y,
      z = 0.4206 * X + 0.9073 * Y;
    if (Math.min(Math.abs(x), Math.abs(x - 15)) > 0.41 || Math.min(Math.abs(z), Math.abs(z + 14.58)) > 0.17)
      return shape;
    corners.add((x > 7 ? 1 : 0) + (z < -7 ? 2 : 0));
    vertices[i + 2] = base + deck;
  }
  return corners.size === 4 ? { ...shape, vertices } : shape;
}
export const red = 0x9f4933,
  darkRed = 0x813c2c,
  lightRed = 0xad543d,
  brown = 0x592e26,
  granite = 0xb1a58e,
  limestone = 0xd0bfa2,
  shadow = 0x49332b,
  bronze = 0x3e3028,
  gray = 0x787064;

export function belt(p, x, w, y, t = 0.52) {
  p.box(x, y, 0.139, w + 0.13, t, 0.49, granite);
  p.box(x, y + t - 0.1, 0.16, w + 0.21, 0.13, 0.52, limestone);
}
function corbels(f, p, y) {
  const { w } = f;
  p.box(w / 2, y - 0.24, 0.16, w - 3.87, 0.28, 0.51, brown);
  p.box(w / 2, y, 0.24, w - 3.65, 0.51, 0.7, darkRed);
  if (f.dist > 343) return;
  for (let j = 0; j < 9; j++) {
    const x = 2.43 + (w - 4.86) * (j / 8);
    p.box(x, y - 0.64, 0.22, 0.57, 0.79, 0.69, red);
    p.box(x, y - 0.91, 0.13, 0.46, 0.32, 0.41, darkRed);
  }
}
export function tower(f, p) {
  const { w, base } = f,
    x = w / 2,
    y = deck - base;
  // Two real cuts, with the upper edges and intrados in the local
  // wall plane. Keep the tall recess open between the louver blades.
  const slots = [x - 2.74, x + 2.74],
    radius = 1.22,
    bottom = 46.1 - base,
    spring = 52.46 - base;
  openings(f, p, slots, bottom, spring, radius, 1.59, 1.43, red, brown);
  for (const a of slots) {
    archTrim(p, a, spring, 0.17, radius, 1.59, 0.69, darkRed);
    archTrim(p, a, spring, 0.37, radius + 0.55, 2.13, 0.16, lightRed);
    for (const d of [-1, 1]) p.box(a + (radius + 0.07) * d, bottom, 0.12, 0.14, spring - bottom, 0.33, darkRed);
    for (let j = 0; j < 7; j++) {
      const h = bottom + 0.38 + j * 0.93;
      p.box(a, h, -0.76, 2.56, 0.24, 1.21, shadow);
      p.box(a, h + 0.04, -0.16, 2.5, 0.17, 0.16, gray);
    }
    belt(p, a, 2.71, bottom - 0.36, 0.34);
  }
  for (const a of [1.12, w - 1.12]) {
    p.box(a, 0, 0.128, 2.1, y, 0.45, lightRed);
    p.box(a, 0, 0.25, 1.74, y, 0.24, red);
  }
  for (const level of [13.86, 32.66, 45.22, 57.7]) if (level > base) belt(p, x, w, level - base);
  if (base < 44) {
    corbels(f, p, 43.01 - base);
    for (const a of slots) {
      p.box(a, 34.97 - base, 0.146, 1.94, 5.34, 0.36, brown);
      glazing(f, p, a, 35.11 - base, 1.32, 5, { z: 0.37, transom: 1.21, kind: 4, tint: bronze });
      p.box(a, 34.77 - base, 0.24, 2, 0.28, 0.73, granite);
    }
    if (base < 25) {
      glazing(f, p, x, 26.14 - base, 2.99, 5.12, { z: 0.24, tint: bronze, rows: 2, kind: 4 });
      belt(p, x, 3.36, 25.72 - base, 0.34);
    }
  }
  if (!base) {
    arched(p, x, 17.89, 0.18, 1.31, 1.68, 14.51, shadow);
    archTrim(p, x, 17.89, 0.27, 1.33, 1.7, 0.43, darkRed);
    glazing(f, p, x, 14.63, 2.19, 3.29, { z: 0.342, kind: 4, tint: bronze });
    if (f.bearing > 270) glazing(f, p, x, 4.23, 2.86, 6.43, { z: 0.38, kind: 4, tint: bronze, rows: 2 });
  }
  corbels(f, p, 56.21 - base);
  if (Math.abs(f.h + base - deck) > 0.08) return;
  // The roof edge steps up twice at each corner. Keep the coping just
  // over the walls, leaving the lower flat deck visible from above.
  const h = 61.26 - base;
  p.box(x, y - 0.02, -0.48, w + 0.1, h - y, 1.29, red);
  p.box(x, h - 0.11, -0.42, w + 0.32, 0.28, 1.57, granite);
  for (const a of [1.11, x, w - 1.11]) {
    const b = a === x ? 2.06 : 2.34;
    p.box(a, h, -0.55, b, 1.53, 1.47, red);
    p.box(a, h + 1.44, -0.51, b + 0.19, 0.31, 1.72, limestone);
  }
  if (f.fine)
    for (let j = 0; j < 9; j++) stroke(p, 0, y + 0.13 + j * 0.32, w, y + 0.13 + j * 0.32, 0.181, 0.027, lightRed);
}
