// The upper storeys of 736–738 Cambridge bow out over the entrance.
// The bakery window below runs straight past the first bevel and turns
// in at the doorway. Only the sign and the sashes follow the upper bay.
import { door, ground } from "../neighborhood-east-joinery.mjs";
import { pivot } from "../neighborhood-joinery.mjs";
import { arcade } from "./arcade.mjs";
import { band, cornice, facing, letters, light } from "./joinery.mjs";
import { surface } from "./shed-parts.mjs";

export const royalPastry = {
  6666: {
    kind: "wood",
    tone: 0xd2d5d3,
    bearing: 9.5,
    frontWidth: 10.27,
    minW: 2.2,
    minH: 5,
    floors: 3,
    paint: bakery,
    exteriorNote:
      "The October 2018 view shows two doors and a straight display window below the angled sign. The inset at 738, finish, lights and parts of the door at 736 are estimates. The upper bay uses the City’s four wall faces.",
  },
};

const coal = 0x2d2825,
  white = 0xeeeae0,
  stone = 0xbfb8ab,
  blue = 0x305382,
  red = 0x9f3925;
const throwOut = 2.284,
  drop = 2.64,
  deep = throwOut + drop,
  head = 10.51;

function panes(f, p, x, w, count = 1) {
  p.box(x, 0, -0.052, w + 0.21, head, 0.14, white);
  light(f, p, x, 2.64, w, 7.31, { cols: count, frame: coal, kind: 6, bar: 0.19, seed: 0.614 });
  p.box(x, 2.45, 0.169, w + 0.16, 0.17, 0.44, coal);
  p.box(x, 9.94, 0.152, w + 0.14, 0.57, 0.31, coal);
}

function upstairs(f, p, x, w) {
  cornice(f, p, white, 0.91, true);
  for (const y of [15.87, 25.91]) {
    light(f, p, x, y, w, 4.63, { frame: white, rows: 2, bar: 0.11, kind: 0 });
    p.box(x, y - 0.26, 0.127, w + 0.48, 0.22, 0.46, white);
    if (f.fine)
      for (const sign of [-1, 1]) p.box(x + sign * (w / 2 + 0.134), y - 0.12, 0.084, 0.224, 4.92, 0.27, white);
  }
}

function board(p, a, b) {
  const center = (a + b) / 2;
  p.box(center, head, 0.11, b - a, 1.49, 0.29, white);
  p.box(center, 12, 0.199, b - a, 3.39, 0.47, 0xeae8df);
  for (const y of [11.91, 15.35]) p.box(center, y, 0.273, b - a, 0.123, 0.51, stone);
}

function left(f, p) {
  upstairs(f, p, 5.19, 2.37);
  board(p, 4.37, f.w);
  letters(f, p, 7.52, 13.16, 0.46, 5.08, 1.98, "Royal", blue);
  letters(f, p, 7.52, 12.14, 0.46, 5.22, 0.94, "PASTRY SHOP", blue);
  // The narrow white residential door at 736 has no display glazing.
  const base = ground(f, 1.82);
  p.box(2.51, 0, 0.056, 4.95, head, 0.171, 0xdcd6c9);
  p.box(1.85, base - 0.18, 0.21, 3.1, 7.43, 0.162, 0x8b8478);
  p.box(1.85, base, 0.316, 2.89, 7.11, 0.12, white);
  p.box(1.85, base - 0.54, 0.34, 3.33, 0.61, 0.89, stone);
  // The old verge polygon sticks through the open entrance. Meet the
  // existing sidewalk across the full width of the projected bay.
  surface(
    f,
    p,
    [
      [10.23, -0.08],
      [24.32, -0.08],
      [24.32, 3.12],
      [10.23, 3.12],
    ],
    0xaaa59b,
  );
  if (f.fine) {
    for (const y of [1.12, 3.74]) {
      p.box(1.85, base + y, 0.38, 2.27, 1.96, 0.024, 0xc9c4b9);
      p.box(1.85, base + y + 0.09, 0.396, 2.11, 1.78, 0.023, white);
    }
    p.box(0.74, base + 3.04, 0.487, 0.13, 0.29, 0.24, 0x735535);
    letters(f, p, 2.78, base + 5.76, 0.386, 0.72, 0.42, "736", coal);
  }
  panes(f, p, 7.63, 5.03, 2);
}

// Each lower return is expressed in the flat display's coordinates.
// Give the glass its real horizontal direction, including its reflection.
function bevel(f, p, first) {
  const angle = Math.asin(throwOut / f.w);
  upstairs(f, p, first ? 1.99 : 1.76, 2.12);
  board(p, 0, f.w);
  f.recess = arcade(f, head, [[-Infinity, Infinity, null]]);
  if (first) {
    const flat = pivot(p, 0, 0, angle);
    panes({ ...f, w: 4.97 }, flat, 2.34, 4.53);
    flat.box(4.76, 0, 0.076, 0.36, head, 0.24, coal);
    flat.form(
      [
        [0, head, 0],
        [3.392, head, throwOut],
        [4.94, head, throwOut],
        [4.94, head, 0],
      ],
      0,
      white,
      "plan",
    );
  } else {
    letters(f, p, 2.04, 12.36, 0.46, 3.72, 1.13, "BAKERY", red);
    const flat = pivot(p, 0, 0, -angle),
      side = pivot(flat, 0, -deep, 0);
    side.box(0.774, 0, -0.048, 1.67, head, 0.155, white);
    light(f, side, 0.782, 0.91, 1.34, 6.31, { kind: 6, frame: coal, seed: 0.614 });
    light(f, side, 0.782, 7.42, 1.34, 1.91, { kind: 6, frame: coal, seed: 0.614 });
    flat.box(2.56, 0.01, -throwOut - drop / 2, 2.01, head, drop + 0.1, 0xc9c1b3);
    flat.form(
      [
        [0, head, 0],
        [3.535, head, -throwOut],
        [3.535, head, -deep],
        [0, head, -deep],
      ],
      0,
      white,
      "plan",
    );
  }
}

function entry(f, p) {
  upstairs(f, p, 3.48, 2.58);
  board(p, 0, f.w);
  for (const [y, line] of [
    [14.28, "ITALIAN &"],
    [13.27, "AMERICAN"],
    [12.22, "PASTRY"],
  ])
    letters(f, p, 3.52, y, 0.46, 6.62, 1.02, line, red);
  const x = 1.55,
    center = 4.91;
  f.recess = arcade(f, head, [
    [-Infinity, x, null],
    [x, Infinity, deep],
  ]);
  // The narrow return between the two uprights flares into the entry.
  const flare = 0.265,
    run = Math.hypot(drop, flare);
  const reveal = pivot(p, x, -throwOut, Math.atan2(drop, -flare)),
    inner = pivot(p, 0, -deep, 0);
  panes(f, reveal, run / 2, run - 0.26);
  inner.box(x - flare / 2, 0.01, 0, flare + 0.16, head, 0.24, coal);
  light(f, inner, 2.42, 0.91, 1.31, 6.31, { kind: 6, frame: coal, seed: 0.614 });
  light(f, inner, 2.42, 7.42, 1.31, 1.91, { kind: 6, frame: coal, seed: 0.614 });
  door(f, inner, center, 3.22, 6.64, coal, 0.202, ground(f, center, -deep + 0.202));
  light(f, inner, center, 7.42, 3.19, 1.91, { kind: 6, frame: coal, seed: 0.614 });
  letters(f, inner, center, 7.96, 0.42, 1.54, 0.71, "738", white);
  p.box((f.w + x) / 2, head - 0.17, -deep / 2, f.w - x, 0.19, deep, white);
  surface(
    f,
    p,
    [
      [x - flare, -deep],
      [f.w + 1.59, -deep],
      [f.w + 1.59, -throwOut],
      [x, -throwOut],
    ],
    stone,
  );
}

function bakery(f, p) {
  if (f.base || f.h < 35) return true;
  if (f.front) left(f, p);
  else if (facing(f, 10) && f.w < 8) entry(f, p);
  else if (facing(f, 43)) bevel(f, p, true);
  else if (facing(f, 337)) bevel(f, p, false);
  return true;
}
