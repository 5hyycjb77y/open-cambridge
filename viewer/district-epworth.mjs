// Harvard-Epworth United Methodist Church, 1555 Massachusetts Avenue. The 2018
// City solid gives the walls, roofs and tower. Stonework, the belfry and the
// doorway follow two openly licensed photographs of July 15, 2023. Sources and
// estimates are in walk/harvard-epworth.md.
import { archTrim, arched, disk, roundHead } from "./district-stonework.mjs";
import { centres, pair } from "./district-harvard-stone.mjs";

export const studies = {
  8952: {
    id: "266-11",
    sourceDate: "2018-04-12",
    sourcePeak: 108.884,
    sourceHeight: 110,
    name: "Harvard-Epworth United Methodist Church",
    kind: "stone",
    tone: 0xc3a998,
    use: "civic",
    floors: 2,
    bearing: 273.3,
    frontWidth: 13.5,
    section: true,
    upper: true,
    blank: true,
    seams: true,
    roof: 0x5d6367,
  },
};

const sandstone = 0x86483b,
  dark = 0x6d382f,
  light = 0x985747,
  granite = 0xc3a998,
  pale = 0xd6c3b3,
  copper = 0x5f9180,
  slateRed = 0x8a3029,
  oak = 0x3f2f29,
  shadow = 0x2a2423;
// Feet above the lowest wall. The tower's stone ends at 88.5 ft.
export const tower = { top: 88.5, spring: 77.9, sill: 66.2, slit: 54 };
const near = (f) => f.dist < (f.mobile ? 200 : 380);

function course(p, x, y, w, t, depth = 0.4, tone = sandstone) {
  p.box(x, y, depth / 2 - 0.05, w + 0.06, t, depth, tone);
}

// Rough blocks of darker and paler granite between the red courses.
function rockface(f, p, from = 1.6, to = f.h - 1.5) {
  if (!f.fine || f.mobile || f.dist > 130 || f.w < 6) return;
  for (let y = from, j = 0; y < to; y += 1.45, j++)
    for (let x = 1.3 + ((j * 5) % 4) * 0.9, i = 0; x < f.w - 1.4; x += 4.9, i++) {
      const n = (i * 11 + j * 23 + Math.round(f.w)) % 13;
      if (n < 6) p.box(x, y, 0.02, 1.7 + (n % 3) * 0.6, 1.2, 0.1, [0xb39685, 0xd0b9a9, 0xa98c7c][n % 3]);
    }
}

// Leaded lights grouped between square sandstone piers.
function lights(f, p, x, y, h, count, w = 1.75) {
  const pitch = w + 0.75,
    wide = count * pitch + 0.75;
  p.box(x, y - 0.6, 0.18, wide + 0.7, h + 1.5, 0.3, sandstone);
  p.box(x, y - 0.75, 0.34, wide + 0.9, 0.5, 0.6, light);
  for (const a of centres(count, x, pitch)) {
    p.glass(a, y, 0.36, w, h, 4);
    if (!near(f)) continue;
    p.box(a, y + h * 0.72, 0.39, w, 0.14, 0.08, 0x3b3f3e);
    if (f.fine && !f.mobile) p.box(a, y, 0.39, 0.07, h, 0.06, 0x3b3f3e);
  }
}

function wall(f, p) {
  const { w, h } = f,
    x = w / 2;
  course(p, x, 0, w, 1.3, 0.6);
  course(p, x, h - 1.4, w, 1, 0.55);
  p.box(x, h - 0.4, 0.4, w + 0.3, 0.45, 1.1, copper);
  if (w < 3.4) return;
  course(p, x, 4.4, w, 0.75, 0.35);
  if (h > 17) course(p, x, 13.6, w, 0.7, 0.35);
  rockface(f, p);
  const groups = Math.max(1, Math.round(w / 15)),
    count = w > 11 ? 3 : w > 7.4 ? 2 : 1;
  for (const a of centres(groups, x, w / groups)) {
    lights(f, p, a, 5.9, 6.6, count);
    if (h > 19.5) lights(f, p, a, 15.5, 3.1, count);
    if (h > 29) lights(f, p, a, 22.8, 4.1, count);
  }
}

function quatrefoil(p, x, y) {
  disk(p, x, y, 0.5, 1, dark, 20);
  for (let i = 0; i < 4; i++) {
    const a = (i * Math.PI) / 2,
      c = Math.cos(a),
      s = Math.sin(a);
    p.form([[x, y], [x + 0.5 * c - 0.26 * s, y + 0.5 * s + 0.26 * c], [x + 0.93 * c, y + 0.93 * s], [x + 0.5 * c + 0.26 * s, y + 0.5 * s - 0.26 * c]], 0.54, pale);
  }
  p.form([[x - 0.36, y], [x, y - 0.36], [x + 0.36, y], [x, y + 0.36]], 0.58, dark);
}

// A broad sandstone arch, short granite columns and four oak door leaves,
// with six deep square openings and the carved verse above.
function portal(f, p) {
  const { w, h } = f,
    x = w / 2,
    spring = 9.3,
    r = 3.8,
    ring = 2.85;
  p.box(x, 0, 0.1, w, spring, 0.3, sandstone);
  p.box(x, spring, 0.05, w, 7.3, 0.2, pale);
  for (const k of pair) for (const y of [1.7, 5.4]) p.box(x + k * (w / 2 - 0.55), y, 0.28, 1.1, 1.8, 0.1, light);
  arched(p, x, spring, 0.28, r, r, 1.6, shadow);
  if (near(f)) roundHead(p, x, spring, 0.42, r, r, ring, sandstone, light, 19);
  else archTrim(p, x, spring, 0.42, r, r, ring, sandstone);
  for (const k of pair) quatrefoil(p, x + k * 5.5, 14.9);
  for (const k of pair) {
    p.box(x + k * 5.3, spring - 0.55, 0.5, 3, 0.6, 1, dark);
    p.box(x + k * 4.4, 1.6, 0.5, 1.4, 2.9, 0.9, sandstone);
    p.column(x + k * 4.3, 4.5, 0.65, 0.75, 3.4, pale);
    p.box(x + k * 4.3, 7.85, 0.65, 1.15, 0.9, 1, dark);
  }
  // Doors, transom and lunette.
  p.box(x, 1.7, 0.34, 6.6, 6.1, 0.12, oak);
  p.glass(x, 8.15, 0.42, 5.9, 1.25, 4);
  p.box(x, 7.7, 0.45, 7, 0.45, 0.24, dark);
  if (near(f))
    for (const a of centres(4, x, 1.62)) {
      p.box(a, 1.75, 0.43, 1.5, 5.85, 0.08, 0x4d3b33);
      p.glass(a, 5.3, 0.5, 1, 1.9, 4);
      for (const y of [2.6, 4]) p.box(a, y, 0.49, 1, 1.05, 0.05, oak);
      p.box(a, 1.75, 0.49, 1.4, 0.6, 0.05, 0x9a8668);
    }
  if (f.fine) {
    for (const k of pair) p.box(x + k * 0.2, 3.7, 0.56, 0.12, 1.1, 0.12, 0xc09a55);
    p.box(x, 11.2, 1.1, 0.08, 1.9, 0.08, 0x2b2f30);
    p.column(x, 9.7, 1.1, 0.75, 1.5, 0x67706c);
    p.column(x, 11.1, 1.1, 0.5, 0.4, 0x2b2f30);
  }
  // The belt over the arch and the six openings.
  p.box(x, 16.3, 0.24, w, 0.7, 0.5, sandstone);
  p.box(x, 17, 0.14, 10.4, 6.4, 0.3, sandstone);
  for (const a of centres(3, x, 3.25)) {
    p.box(a, 17.1, 0.3, 2.3, 3.7, 0.08, shadow);
    p.glass(a, 17.2, 0.36, 1.9, 1.5, 4);
    p.box(a, 21.2, 0.3, 2.3, 1.9, 0.08, shadow);
  }
  p.box(x, 23.3, 0.2, w, 1.5, 0.4, sandstone);
  if (near(f)) {
    p.sign(x, 24, 0.42, 9, 0.62, "GLORY TO GOD IN THE HIGHEST", 0x86483b, 0x5b2c24, 0, 0, 0);
    p.sign(x, 23.35, 0.42, 12.4, 0.62, "AND ON EARTH PEACE GOOD WILL TOWARD MEN", 0x86483b, 0x5b2c24, 0, 0, 0);
    for (const a of centres(9, x, 1.45)) p.box(a, 24.8, 0.4, 0.4, 0.5, 0.6, dark);
  }
  p.box(x, 25.2, 0.45, w + 0.4, 0.7, 0.9, sandstone);
  for (let i = 0; i < 4; i++) p.box(x, i * 0.42 - (i ? 0 : 1.4), 2.1 - i * 0.42, w + 1 - i, 0.42 + (i ? 0 : 1.4), 4.2 - i * 0.84, i % 2 ? 0xbfae98 : 0xcdbca6);
  p.box(x + 0.4, 1.4, 2.4, 0.13, 2.9, 0.13, 0x8b9294);
  p.box(x + 0.4, 0.2, 4.1, 0.13, 2.9, 0.13, 0x8b9294);
}

// Each side of the tower draws its own opening, checkerwork and red courses.
function belfry(f, p) {
  const { w, base } = f,
    x = w / 2,
    at = (y) => y - base;
  const { top, spring, sill, slit } = tower;
  for (const y of [50.6, 63.4, 80.7, 87]) course(p, x, at(y), w + 1, 0.9, 0.6);
  p.box(x, at(top) - 0.5, 0.5, w + 2, 0.7, 1.3, dark);
  // Three arches over a sandstone balustrade, open to the bell stage.
  for (const a of centres(3, x, 3.7)) {
    arched(p, a, at(spring), 0.12, 1.45, 1.45, at(sill), shadow);
    if (near(f)) roundHead(p, a, at(spring), 0.3, 1.45, 1.45, 0.62, sandstone, light, 9);
    else archTrim(p, a, at(spring), 0.3, 1.45, 1.45, 0.62, sandstone);
  }
  for (const a of centres(4, x, 3.7)) {
    p.box(a, at(sill), 0.28, 0.8, spring - sill, 0.5, a > x - 4 && a < x + 4 ? sandstone : light);
    p.box(a, at(spring) - 0.5, 0.35, 1.15, 0.5, 0.7, dark);
  }
  p.box(x, at(sill) + 2.4, 0.3, 11, 0.5, 0.5, sandstone);
  p.box(x, at(sill), 0.3, 11, 0.4, 0.5, sandstone);
  if (near(f)) {
    for (const a of centres(12, x, 0.92)) p.box(a, at(sill) + 0.4, 0.28, 0.35, 2, 0.3, light);
    for (let j = 0; j < 2; j++)
      for (let i = 0; i < Math.floor(w / 0.8); i++) if ((i + j) % 2) p.box(0.4 + i * 0.8, at(84) + j * 0.8, 0.1, 0.8, 0.8, 0.24, dark);
  }
  for (const k of pair) {
    p.box(x + k * 1.05, at(slit) - 0.4, 0.16, 1.9, 6.1, 0.3, sandstone);
    p.box(x + k * 1.05, at(slit), 0.33, 1, 5.2, 0.06, shadow);
  }
  rockface(f, p, at(51.6), at(63));
}

// Centres of the surveyed round turrets, whose tips stand 98 ft up.
export const turrets = [[-2112.4, -32], [-2113.4, -47.2], [-2129.4, -30.8], [-2131.2, -46.1]];
function caps(f, p) {
  for (const [X, Y] of turrets) {
    const x = (X - f.X) * f.u + (Y - f.Y) * f.v,
      z = (X - f.X) * f.v - (Y - f.Y) * f.u;
    for (const y of [50.6, 63.4, 80.7, 87]) p.column(x, y, z, 4.25, 0.9, sandstone);
    p.column(x, tower.top - 0.2, z, 4.6, 0.6, dark);
    for (let i = 0; i < 10; i++) {
      const at = (k) => [x + 2.12 * Math.cos((k * Math.PI) / 5), tower.top + 0.3, z + 2.12 * Math.sin((k * Math.PI) / 5)],
        a = at(i),
        b = at(i + 1);
      // Panels seen edge-on from the front are filled in their side view.
      p.form([a, b, [x, 98.5, z]], 0, i % 2 ? 0x7d2c25 : slateRed, Math.abs(b[0] - a[0]) > 0.5 ? "wall" : "side");
    }
    p.column(x, 97.8, z, 0.45, 1, dark);
    p.column(x, 98.8, z, 0.85, 0.5, dark);
  }
}

// Red slate on the tower only. Repaint its surveyed slopes and add the cross.
function pyramid(f, p) {
  let peak;
  for (const tri of f.roof ?? []) {
    if (tri.some((q) => q[2] < tower.top - 1)) continue;
    const q = tri.map(([X, Y, h]) => [(X - f.X) * f.u + (Y - f.Y) * f.v, h + 0.12, (X - f.X) * f.v - (Y - f.Y) * f.u]);
    for (const v of q) if (!peak || v[1] > peak[1]) peak = v;
    const plan = q.reduce((t, a, i) => t + a[0] * q[(i + 1) % 3][2] - a[2] * q[(i + 1) % 3][0], 0);
    if (Math.abs(plan) > 0.02) p.form(q, 0, slateRed, "plan");
  }
  if (!peak) return;
  const [x, y, z] = peak;
  p.column(x, y - 0.5, z, 0.9, 1.2, copper);
  p.box(x, y + 0.6, z, 0.24, 2.2, 0.24, 0x3a403e);
  p.box(x, y + 1.6, z, 1.3, 0.24, 0.24, 0x3a403e);
}

export function draw(f, p) {
  if (f.row !== 8952) return false;
  const { w, h, base } = f;
  if (f.front) {
    portal(f, p);
    pyramid(f, p);
    caps(f, p);
  } else if (base + h > 85 && w > 9) belfry(f, p);
  else if (!base && h > 15) wall(f, p);
  else if (!base || h > 3) p.box(w / 2, h - 0.5, 0.2, w + 0.2, 0.5, 0.7, sandstone);
  return true;
}
