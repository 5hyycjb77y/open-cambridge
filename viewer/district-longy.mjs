// The Longy School of Music building at 27 Garden Street, at the head of
// Concord Avenue: yellow stone with brownstone bands, red tile roofs, a round
// corner tower and a later brick wing joined by a glazed entrance. The 2010
// City solid gives walls and roofs. Looks follow a photograph of December 27,
// 2026. Sources and estimates are in walk/concord-avenue.md.
import { arc, stroke } from "./district-stonework.mjs";
import { centres, pair } from "./district-harvard-stone.mjs";

export const studies = {
  9242: {
    id: "252-30",
    sourceDate: "2010-04-14",
    sourcePeak: 53.015,
    sourceHeight: 51.6,
    name: "Longy School of Music",
    kind: "stone",
    tone: 0xb8975a,
    use: "civic",
    floors: 2,
    bearing: 150,
    frontWidth: 37.3,
    section: true,
    upper: true,
    blank: true,
    seams: true,
    roof: 0xa5402c,
  },
};

const brown = 0x6d4f3e,
  deep = 0x573d31,
  gold = [0xa9803f, 0xc7a868, 0x96703c, 0xbf9a55, 0x8c6b44, 0xcdb47c],
  dark = 0x2b2826,
  brick = 0x8a4635,
  oak = 0x9a642f,
  metal = 0xc9cac6,
  gutter = 0x9b9c98;

const band = (p, x, y, w, t, z = 0.3, tone = brown) => p.box(x, y, z / 2 - 0.03, w + 0.06, t, z, tone);

function rubble(f, p, from, to) {
  if (!f.fine || f.dist > (f.mobile ? 80 : 150)) return;
  for (let y = from, j = 0; y < to - 1; y += 1.25, j++)
    for (let x = 0.2 + ((j * 7) % 5) * 0.5, i = 0; x < f.w - 1.3; i++) {
      const n = (i * 13 + j * 29 + Math.round(f.w * 3)) % 17,
        w = Math.min(1.5 + (n % 5) * 0.45, f.w - x - 0.1);
      if (n < 12 && w > 0.5) p.box(x + w / 2, y, 0.02, w - 0.07, 1.17, 0.11, gold[n % 6]);
      x += w + (n < 12 ? 0 : 0.8);
    }
}

function sash(f, p, x, y, w, h, mullion = false) {
  p.box(x, y - 0.75, 0.24, w + 1.1, 0.7, 0.5, brown);
  p.box(x, y + h, 0.2, w + 1.1, 1, 0.4, brown);
  p.box(x, y - 0.05, 0.12, w, h + 0.1, 0.24, dark);
  p.glass(x, y + 0.12, 0.27, w - 0.35, h - 0.24, 0);
  p.box(x, y + h * 0.5, 0.31, w - 0.2, 0.17, 0.1, dark);
  if (mullion) p.box(x, y, 0.31, 0.22, h, 0.14, dark);
}

function eaves(f, p) {
  const { w, h } = f,
    x = w / 2;
  p.box(x, h - 2.1, 0.12, w + 0.05, 1.5, 0.3, 0x74402f);
  if (f.dist < 170) for (const a of centres(Math.max(1, Math.floor(w / 1.05)), x, 1.05)) p.box(a, h - 1.75, 0.35, 0.5, 0.85, 0.5, 0x86503b);
  p.box(x, h - 0.65, 0.45, w + 0.2, 0.45, 0.95, gutter);
}

function lampGlobe(p, x, z) {
  p.column(x, 0, z, 0.22, 7.4, 0x24282a);
  for (let i = 0; i < 5; i++) p.column(x, 7.4 + i * 0.2, z, [0.6, 0.95, 1.05, 0.95, 0.6][i], 0.21, 0xf3efe0);
}

// The wide segmental doorway on Follen Street and the windows beside it.
function front(f, p) {
  const { w } = f,
    x = 13.5;
  rubble(f, p, 2.2, f.h - 2.2);
  band(p, w / 2, 0, w, 2, 0.45);
  band(p, w / 2, 14.2, w, 0.8);
  p.box(x, 0.6, 0.18, 9, 7.6, 0.36, deep);
  const outer = arc(x, 8.1, 11.4, 2.8, 18),
    inner = arc(x, 8.1, 8.4, 1.6, 18).reverse();
  p.form([...outer, ...inner], 0.42, brown, "wall");
  p.form(arc(x, 8.1, 8.4, 1.6, 18), 0.36, dark, "wall");
  if (f.dist < 160)
    for (let i = 1; i < 12; i++) {
      const t = (i * Math.PI) / 12;
      stroke(p, x + 4.25 * Math.cos(t), 8.1 + 1.65 * Math.sin(t), x + 5.6 * Math.cos(t), 8.1 + 2.7 * Math.sin(t), 0.46, 0.09, deep);
    }
  for (const k of pair) {
    p.box(x + k * 2.05, 0.9, 0.4, 3.7, 7, 0.1, 0x4b3023);
    if (f.dist < 160)
      for (let i = 0; i < 4; i++) for (let j = 0; j < 5; j++) p.glass(x + k * 2.05 + (i - 1.5) * 0.82, 2.9 + j * 0.94, 0.48, 0.66, 0.8, 0);
  }
  for (let i = 0; i < 2; i++) p.box(x, i * 0.45, 2.2 - i * 0.6, 10.5 - i, 0.45, 4.4 - i * 1.2, 0x8c7a69);
  for (const a of [26.4, 32.4]) sash(f, p, a, 5, 2.9, 6.4);
  sash(f, p, 7.2, 17.4, 1.7, 3.6);
  sash(f, p, 14, 16.4, 3.6, 5.8, true);
  sash(f, p, 29, 16.4, 3.6, 5.8, true);
  for (const a of [5, 22.4]) p.box(a, 0.4, 0.42, 0.42, f.h - 1, 0.42, 0xa8a9a5);
  eaves(f, p);
  for (const a of [22.8, 35.8]) lampGlobe(p, a, 3.6);
}

function stoneWall(f, p) {
  const { w, h } = f,
    x = w / 2;
  rubble(f, p, 2.2, h - 2.2);
  band(p, x, 0, w, 2, 0.45);
  band(p, x, 14.2, w, 0.8);
  if (w > 7) {
    const n = Math.max(1, Math.floor(w / 10.5));
    for (const a of centres(n, x, w / n)) {
      sash(f, p, a, 5, 3, 6.4);
      sash(f, p, a, 16.4, 3, 5.8);
    }
  }
  eaves(f, p);
}

// Each facet of a round tower has a tall light on both main floors.
function towerFacet(f, p) {
  const { w, h } = f,
    x = w / 2;
  band(p, x, 0, w, 2, 0.45);
  for (const y of [13.6, 24.4]) band(p, x, y, w, 0.8, 0.42);
  rubble(f, p, 2.2, 4.6);
  sash(f, p, x, 5.6, Math.min(2.4, w - 1.6), 6.6);
  sash(f, p, x, 16.2, Math.min(2.4, w - 1.6), 6.6);
  if (h > 30) {
    rubble(f, p, 25.4, h - 1.6);
    if (Math.round(f.bearing) % 2) sash(f, p, x, 27.6, 1.9, 3.6);
  }
  p.box(x, h - 1, 0.35, w + 0.35, 0.55, 0.9, brown);
  p.box(x, h - 0.45, 0.6, w + 0.55, 0.4, 1.3, gutter);
}

function dormer(f, p) {
  const { w, h } = f,
    x = w / 2;
  sash(f, p, x, 0.9, Math.min(3, w - 2), Math.max(1.8, h - 1.7));
  p.form([[x - w / 2 - 0.2, h], [x + w / 2 + 0.2, h], [x, h + w * 0.72]], 0.16, 0xa88a55, "wall");
  for (const k of pair) stroke(p, x + k * (w / 2 + 0.3), h - 0.1, x, h + w * 0.75, 0.24, 0.6, brown);
  p.column(x, h + w * 0.75, 0.1, 0.55, 0.7, brown);
}

function brickWing(f, p) {
  f.kind = "brick";
  f.tone = brick;
  const { w, h } = f,
    x = w / 2;
  p.box(x, h - 0.6, 0.15, w + 0.2, 0.6, 0.6, 0x9a9890);
  p.box(x, 0, 0.1, w, 1.4, 0.3, 0x8f8a80);
  if (w < 9 || h < 20) return;
  const n = Math.max(1, Math.round(w / 11));
  for (const a of centres(n, x, w / n))
    for (const y of [4.2, 14.6, ...(h > 30 ? [23.6] : [])]) {
      p.box(a, y - 0.2, 0.08, 4.4, 6, 0.18, 0x4b5053);
      p.glass(a, y, 0.2, 4, 5.6, 0);
      p.box(a, y + 2.7, 0.24, 4, 0.16, 0.1, 0x4b5053);
      p.box(a, y - 0.5, 0.2, 4.8, 0.35, 0.45, 0xa9a59a);
    }
}

// Tall glass and oak doors between the old house and the wing.
function entrance(f, p) {
  f.kind = "brick";
  f.tone = brick;
  const { w } = f,
    x = w / 2;
  p.box(x, 0, 0.3, w - 0.6, 12.4, 0.5, oak);
  for (const a of centres(4, x, (w - 1.2) / 4)) {
    p.glass(a, 0.7, 0.58, (w - 1.2) / 4 - 0.5, 7.2, 0);
    p.glass(a, 8.5, 0.58, (w - 1.2) / 4 - 0.5, 3.3, 0);
    p.box(a + 0.55, 3.1, 0.66, 0.1, 1.4, 0.15, metal);
  }
  p.box(x, 12.6, 3, w + 3.4, 0.6, 7, metal);
  p.box(x, 12.5, 3, w + 3, 0.12, 6.6, oak);
  for (const k of pair) p.column(x + k * (w / 2 + 0.9), -3.6, 5.6, 0.35, 16.2, metal);
}

// The later wing has a flat dark membrane, unlike the tiled house.
function flatRoofs(f, p) {
  for (const tri of f.roof ?? []) {
    const hs = tri.map((q) => q[2]);
    if (Math.max(...hs) - Math.min(...hs) > 0.7 || hs[0] > 33) continue;
    const q = tri.map(([X, Y, h]) => [(X - f.X) * f.u + (Y - f.Y) * f.v, h + 0.1, (X - f.X) * f.v - (Y - f.Y) * f.u]),
      wall = q.reduce((t, a, i) => t + a[0] * q[(i + 1) % 3][2] - a[2] * q[(i + 1) % 3][0], 0);
    if (Math.abs(wall) > 0.02) p.form(q, 0, 0x4a4d50, "plan");
  }
}

export function draw(f, p) {
  if (f.row !== 9242) return false;
  const { w, h, base } = f;
  if (f.front) {
    front(f, p);
    flatRoofs(f, p);
  } else if (!base && h > 34) towerFacet(f, p);
  else if (!base && h > 26 && h < 30) stoneWall(f, p);
  else if (!base && h > 20) brickWing(f, p);
  else if (base > 3 && base < 4 && w > 11) entrance(f, p);
  else if (base > 3 && base < 4) brickWing(f, p);
  else if (!base) p.box(w / 2, h - 0.5, 0.2, w + 0.2, 0.5, 0.5, 0x8c7a69);
  else if (base > 28 && base < 31.5 && w > 5.6 && w < 9 && h > 2.8 && [150, 240, 60].some((q) => Math.abs(f.bearing - q) < 1.2)) dormer(f, p);
  else if (base > 23 && base < 31 && h < 9 && w > 9) {
    f.kind = "brick";
    f.tone = brick;
    p.box(w / 2, h - 0.35, 0.1, w, 0.35, 0.4, 0x9a9890);
  } else return false;
  return true;
}
