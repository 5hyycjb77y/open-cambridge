// Building 13. The long north curtain wall faces the paved court. The
// three central bays on the opposite side join Building 10. See EAST.md.
import { axis, V, glass, glazing } from "./west-geometry.mjs";
import { bushPlan } from "./east-plan.mjs";
import { rect, unit } from "./west-plan.mjs";

const concrete = 0xcfcac1, light = 0xe2e0d6, soffit = 0x76756f,
  bronze = 0x293237, vision = 0x273e50, sill = 0x61707a;
const deck = bushPlan.roof / unit;
const nw = [1804.3, 913.36], ne = [1939.82, 913.36], sw = [1804.3, 947.36], se = [1939.41, 947.02];
const left = [1885.49, 947.36], right = [1925.09, 947.02];
const slab = [nw, ne, se, right, [1925.09, 950.07], [1885.5, 950.3], left, sw];

function pier(g, at, x) {
  const section = (r) => [at(x - r, -1.48), at(x + r, -1.48), at(x + r, -0.63), at(x - r, -0.63)];
  const base = section(0.79), top = section(0.53);
  for (let i = 0; i < 4; i++) {
    const j = (i + 1) % 4;
    g.quad(V(base[i], -0.5), V(base[j], -0.5), V(top[j], 4.81), V(top[i], 4.81), concrete);
  }
}

function curtain(g, a, b, groups, fine, court = false) {
  const { len, at } = axis(a, b);
  const bay = len / groups;
  const strip = (x, width, lo, hi, d, color) => g.wall(at(x - width / 2, d), at(x + width / 2, d), lo, hi, color);
  function frame(x, width, lo, hi, d) {
    const l = x - width / 2, r = x + width / 2;
    g.mass([at(l), at(r), at(r, d), at(l, d)], lo, hi, concrete, light);
  }
  g.wall(a, b, 6, deck - 0.54, vision, glass);
  for (let i = 0; i < groups; i++) {
    const x = i * bay;
    if (court && i) pier(g, at, x);
    // Four lights per structural bay. Only the thin metal dividers
    // continue across the high band above the three lower grids.
    frame(x + 0.21, 0.42, 6, deck - 0.54, 0.52);
    if (fine) strip(x + 0.07, 0.037, 6, deck - 0.54, 0.54, sill);
    for (let j = 1; j < 16; j++) {
      const u = x + (bay * j) / 16;
      if (j % 4 === 0) frame(u, 0.34, 6, 20.77, 0.42);
      if (fine || j % 4 === 0) strip(u, 0.067, 6, deck - 0.54, 0.081, bronze);
    }
  }
  frame(len - 0.2, 0.4, 6, deck - 0.54, 0.52);
  for (const y of [6.01, 10.94, 15.83, 20.77]) {
    if (y > 7) frame(len / 2, len, y - 0.32, y + 0.071, 0.39);
    strip(len / 2, len, y + 0.07, y + 0.49, 0.064, 0x344049);
    if (fine) strip(len / 2, len, y + 0.44, y + 0.5, 0.083, sill);
  }
}

export function bushBuilding(g, peak, fine) {
  // The lobby is set back under a projecting slab. Broad concrete piers
  // remain at the edge. The original Walk collision footprint is unchanged.
  const lobby = rect(1807.38, 916.35, 131.99, 28.03);
  g.mass(lobby, -0.58, 4.79, 0x233344, soffit, glass);
  const { len, at } = axis(lobby[1], lobby[0]);
  for (let j = 0; j < 10; j++) {
    const x = ((j + 0.5) * len) / 10;
    if (j === 2 || j === 7) {
      glazing(g, at(x - 1.94, 0.11), at(x + 1.94, 0.11), 0.05, 3.26, 4, 1, light, 0.1);
      g.wall(at(x - 2.03, 0.15), at(x + 2.03, 0.15), 3.26, 3.42, bronze);
    } else {
      const w = j % 3 === 1 ? 3.4 : 0.25;
      g.wall(at(x - w, 0.04), at(x + w, 0.04), -0.52, 4.79, concrete);
    }
  }
  g.flat(slab, 4.79, soffit);
  g.mass(slab, 4.79, 6, concrete);
  g.mass(slab, deck - 0.54, deck, light, 0xd9d9d2);
  curtain(g, ne, nw, 10, fine, true);
  curtain(g, sw, left, 6, fine, true);
  curtain(g, right, se, 1, fine);
  curtain(g, nw, sw, 3, fine, true);
  // No glass behind the dome drum or the adjoining east wing.
  for (const i of [1, 3, 4, 5]) g.wall(slab[i], slab[i + 1], 6, deck - 0.54, concrete);
  g.box(1885.49, 944.25, 39.6, 5.92, -0.49, 4.79, concrete);
  // The 2018 model includes a high, narrow link to Building 9.
  const { passage, sill: bottom, top, headhouse } = bushPlan;
  g.mass(passage, bottom / unit, top / unit, concrete, light);
  g.flat(passage, bottom / unit, soffit);
  g.mass(headhouse, deck, peak / unit, concrete, light);
  if (fine) {
    for (const x of [1813, 1828, 1847, 1861, 1883, 1900, 1914, 1929]) {
      g.box(x - 2.81, 931.4, 5.62, 3.72, deck, deck + 0.73, sill, concrete);
      g.box(x - 0.19, 926.4, 0.38, 5.04, deck, deck + 0.47, soffit, sill);
      for (const u of [-1.72, 0, 1.72]) g.pole(x + u, 932.83, 0.38, deck + 0.73, deck + 1.64, sill, 8);
    }
  }
}
