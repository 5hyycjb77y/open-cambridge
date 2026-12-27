// The turreted house beside Francis T. Downey MD Square. Its walls, roof and
// turret come from the 2010 City solid. Cream shingles, green sash and trim
// follow photographs of December 27, 2026. See walk/downey-square.md.
import { doubleHung } from "./neighborhood-porch.mjs";
import { centres, pair } from "./district-harvard-stone.mjs";

export const studies = {
  10091: {
    id: "210-25",
    sourceDate: "2010-04-14",
    sourcePeak: 35.964,
    sourceHeight: 39.9,
    name: "House at Francis T. Downey MD Square",
    kind: "shingle",
    tone: 0xdcc3a6,
    use: "housing",
    floors: 2,
    bearing: 204.5,
    frontWidth: 29.9,
    section: true,
    upper: true,
    blank: true,
    roof: 0x55575a,
  },
};

const cream = 0xe6d5bd,
  green = 0x3f5a50;

export function draw(f, p) {
  if (f.row !== 10091) return false;
  const { w, h, base } = f,
    x = w / 2;
  p.box(x, h - 0.7, 0.15, w + 0.1, 0.7, 0.4, cream);
  if (base || h < 15) {
    if (w > 5 && h > 5) doubleHung(f, p, x, 1.2, 2.4, Math.min(4.2, h - 2.4), cream, green);
    return true;
  }
  p.box(x, 0, 0.1, w, 1.6, 0.3, 0x8b8a84);
  if (w < 5.5) {
    // Turret facets are too narrow for more than a small stair light.
    if (w > 2.6 && f.dist < 260) for (const y of [6, 14.6]) doubleHung(f, p, x, y, 1.5, 3.2, cream, green);
    return true;
  }
  for (const k of pair) p.box(x + k * (w / 2 - 0.22), 1.6, 0.12, 0.44, h - 2.3, 0.3, cream);
  p.box(x, 11.9, 0.12, w, 0.6, 0.35, cream);
  const n = Math.max(1, Math.round(w / 7.6));
  for (const a of centres(n, x, w / n)) for (const y of [4.2, 14]) doubleHung(f, p, a, y, 2.9, 5.6, cream, green);
  return true;
}
