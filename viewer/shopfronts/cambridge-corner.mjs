// 966 Cambridge. The existing elevations in PB-357 show the hidden
// high lights, the side door and the full extent of the garage. The
// photo of the old glass business predates a change of use.
import { door, ground } from "../neighborhood-east-joinery.mjs";
import { band, facing, letters, light } from "./joinery.mjs";
import { lamp, shutter } from "./shed-parts.mjs";

export const cambridgeCorner = {
  6909: {
    kind: "brick",
    tone: 0xdedcd4,
    bearing: 10.8,
    frontWidth: 24.12,
    floors: 2,
    minW: 2.2,
    minH: 5,
    paint: corner,
    exteriorNote:
      "The openings follow a 2013 photograph and the existing elevations filed in 2019. This drawing leaves out the former business name. Colors and window film are estimates. The side door and garage are on the lower wing.",
  },
};

const dark = 0x383e3e,
  stone = 0xb9b5aa,
  porcelain = 0xe4e2d9,
  blue = 0x455663;

function upper(f, p, x) {
  light(f, p, x, 13.88, 2.88, 3.85, { frame: stone, cols: 2, bar: 0.128, kind: 1 });
  p.box(x, 13.64, 0.164, 3.27, 0.213, 0.44, stone);
}

function windowBand(f, p, x, w) {
  light(f, p, x, 1.76, w, 6.37, { frame: dark, kind: 6, seed: 0.174 });
  // The planning set indicates a horizontal band of translucent film.
  p.box(x, 3.16, 0.211, w - 0.063, 2.18, 0.034, 0xbcc6c3);
  p.box(x, 1.49, 0.095, w + 0.22, 0.23, 0.381, stone);
  p.box(x, 8.22, 0.27, w + 0.33, 0.77, 0.631, dark);
  for (const s of [-1, 1]) p.box(x + s * (w / 2 + 0.094), 0.37, 0.22, 0.25, 8.44, 0.573, dark);
}

function front(f, p) {
  for (const x of [4.42, 11.96, 19.19]) upper(f, p, x);
  windowBand(f, p, 5.55, 8.19);
  windowBand(f, p, 18.65, 10.27);
  door(f, p, 11.64, 3.15, 7.46, dark, 0.23);
  p.box(11.64, 8.23, 0.242, 3.95, 0.76, 0.52, dark);
  p.box(12.54, 9.43, 0.21, 22.65, 1.78, 0.478, blue);
  p.box(12.54, 11.17, 0.324, 22.7, 0.132, 0.72, dark);
  letters(f, p, 11.64, 9.56, 0.481, 3.14, 1.46, "966", porcelain);
}

function service(f, p) {
  const x = 27.62,
    y = ground(f, x);
  p.box(x, y - 0.16, 0.15, 3.32, 7.78, 0.37, stone);
  p.box(x, y, 0.295, 2.98, 7.51, 0.246, porcelain);
  p.box(x, y - 0.36, 0.27, 3.48, 0.4, 0.78, stone);
  light(f, p, x - 0.54, y + 1.1, 1.01, 5.68, { z: 0.555, frame: dark, kind: 4 });
  p.box(x + 1.18, y + 3.17, 0.473, 0.12, 0.74, 0.19, dark);
  shutter(f, p, 44.48, 12.6, ground(f, 44.48), 12.53, 0x8b9392, dark);
  lamp(f, p, 44.48, 13.94);
}

function corner(f, p) {
  if (f.base) return true;
  if (facing(f, 100) && f.h > 18) return true;
  band(f, p, f.h - 0.49, 0.54, 0.31, 0x716f68);
  band(f, p, f.h - 0.62, 0.147, 0.398, porcelain);
  band(f, p, 11.84, 1.61, 0.09, 0x978175);
  if (f.front) front(f, p);
  else if (facing(f, 286) && f.h > 18) {
    upper(f, p, 7.86);
    windowBand(f, p, 5.99, 11.43);
    p.box(5.98, 8.94, 0.211, 11.98, 0.283, 0.61, blue);
  } else if (facing(f, 286)) service(f, p);
  else {
    const ends = facing(f, 202) ? [10.16, 20.38] : [13.13, 28.93];
    for (const x of ends) light(f, p, x, 10.39, 3.81, 1.25, { kind: 4, frame: stone });
  }
  return true;
}
