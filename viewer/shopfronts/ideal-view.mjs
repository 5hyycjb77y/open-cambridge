// 799–801 Cambridge Street. The taller decorated brick front occupies
// only the last 19.64 feet before the white bay. The other brick bays
// in the photograph belong to a separate building.
import { door, ground } from "../neighborhood-east-joinery.mjs";
import { rail } from "../district-stonework.mjs";
import { band, letters, light } from "./joinery.mjs";
import { coversRoof } from "./flat-roof.mjs";

export const idealView = {
  6916: {
    bearing: 190,
    seams: true,
    frontWidth: 19.64,
    kind: "brick",
    tone: 0x814037,
    minW: 2.2,
    minH: 5,
    floors: 3,
    paint: frontage,
    exteriorNote:
      "The IDEAL VIEW tablet and peaked molding are visible above the middle windows. The 2021 laser survey puts the parapet about 3.7 feet above the City roof. The right middle bay, door finish and trim behind the tree are estimates.",
  },
};

const cream = 0xeee5d8,
  slate = 0x666058,
  dark = 0x343635,
  lintel = 0xb9ab96;

function storefront(f, p) {
  p.box(10.21, 0.12, 0.047, 16.4, 10.92, 0.14, cream);
  for (const [x, w] of [
    [3.64, 2.46],
    [8.14, 4.52],
    [12.55, 2.71],
  ]) {
    light(f, p, x, 3.92, w, 4.12, { frame: cream, z: 0.24, kind: 2, seed: 0.894 });
    light(f, p, x, 8.57, w, 1.37, { frame: cream, z: 0.242, kind: 1 });
    p.box(x, 1.51, 0.175, w - 0.34, 1.78, 0.19, 0x2c4945);
    p.box(x, 3.46, 0.29, w + 0.24, 0.19, 0.59, cream);
  }
  p.box(8.12, 0.05, 0.12, 12.19, 1.09, 0.29, 0x703a31);
  p.box(8.12, 8.08, 0.22, 12.26, 0.39, 0.27, cream);
  const at = 16.76;
  door(f, p, at, 3.11, 6.98, dark, 0.264, ground(f, at));
  light(f, p, at, 8.57, 2.84, 1.37, { frame: cream, z: 0.242, kind: 1 });
  letters(f, p, at, 7.97, 0.41, 2.44, 0.57, "799–801", dark);
  band(f, p, 11.33, 0.17, 0.22, slate);
  band(f, p, 12.33, 0.23, 0.34, lintel);
  if (f.fine) for (let x = 0.38; x < f.w - 0.2; x += 0.33) p.box(x, 11.52, 0.05, 0.261, 0.78, 0.16, 0x914c3e);
}

function plaque(f, p) {
  const mid = f.w / 2;
  band(f, p, 22.42, 0.41, 0.59, slate);
  band(f, p, 22.79, 0.21, 0.88, lintel);
  p.box(mid, 24.33, 0.128, 6.81, 1.42, 0.37, lintel);
  if (f.dist < 229) p.sign(mid, 24.39, 0.339, 6.61, 1.29, "IDEAL VIEW", null, 0x573c34, 0, false, 0);
  for (const s of [-1, 1]) {
    p.box(mid + s * 7.95, 26.13, 0.257, 3.64, 0.38, 0.52, slate);
    p.box(mid + s * 5.63, 26.63, 0.326, 1.24, 0.38, 0.66, slate);
    rail(p, mid, 29.43, mid + s * 5.27, 26.97, 0.49, 0.32, 0.99, slate);
    rail(p, mid, 29.58, mid + s * 5.36, 27.06, 0.61, 0.13, 1.28, lintel);
    p.box(mid + s * 5.27, 25.07, 0.056, 0.66, 0.66, 0.27, lintel, Math.PI / 4);
  }
}

// A level front edge appears in the 2021 cloud across the width of
// the wall. Do not raise the lid or any of the five surveyed fixtures.
function parapet(f, p) {
  const mid = f.w / 2;
  if (!coversRoof(f, mid, -0.84, f.w - 0.22, 1.39)) return;
  p.box(mid, f.h - 0.041, -0.729, f.w - 0.09, 3.37, 1.56, 0x793d35);
  p.box(mid, 37.84, 0.163, f.w - 0.02, 0.71, 0.51, slate);
  p.box(mid, 38.48, 0.228, f.w, 0.182, 0.59, lintel);
  p.box(mid, 39.87, -0.436, f.w, 0.29, 1.96, dark);
  p.box(mid, 40.14, -0.385, f.w, 0.77, 2.26, slate);
  p.box(mid, 40.88, -0.369, f.w, 0.1, 2.39, lintel);
  if (f.fine) for (let x = 0.4; x < f.w - 0.16; x += 0.585) p.box(x, 39.57, 0.235, 0.27, 0.32, 0.45, slate);
}

function frontage(f, p) {
  if (!f.front) return true;
  storefront(f, p);
  for (const x of [5.8, 14.33]) {
    light(f, p, x, 14.89, 7.05, 6.09, {
      frame: dark,
      z: 0.206,
      rows: 2,
      split: 0.49,
      sill: lintel,
      head: lintel,
    });
    for (const s of [-1, 1]) p.box(x + s * 1.73, 14.82, 0.248, 0.163, 6.22, 0.16, dark);
  }
  plaque(f, p);
  for (const x of [3.79, 16.82]) {
    light(f, p, x, 30.3, 2.57, 4.56, { frame: dark, rows: 2, sill: lintel, head: lintel, kind: 0 });
  }
  parapet(f, p);
  return true;
}
