// 181 Concord, parcel label 183. The individual address projects to
// 20.46 ft along the street wall, just inside the photographed opening.
import { ground } from "../neighborhood-east-joinery.mjs";
import { arcade } from "./arcade.mjs";
import { band, letters, light } from "./joinery.mjs";
import { surface } from "./shed-parts.mjs";

export const dental = {
  10318: {
    address: "181 Concord Ave",
    bearing: 220,
    frontWidth: 49.08,
    kind: "brick",
    tone: 0x884936,
    minH: 5,
    minW: 3,
    floors: 1,
    use: "office",
    paint: practice,
    exteriorNote:
      "The street door on the lot labeled 183 is numbered 181. The three shallow shades and the sign follow an undated view. The side next to the adjoining house stays blank.",
  },
};

const bronze = 0x392f2e,
  trim = 0xb9bfbc,
  steel = 0x7c8990,
  pale = 0xe3ddd0;

// Three shallow metal awnings. Project the folds out from the masonry
// instead of laying a rectangular patch over the tops of the windows.
function shade(f, p, x, span, high, low) {
  const a = x - span / 2,
    b = x + span / 2;
  function panel(l, r, d, color) {
    p.form(
      [
        [l, low, 0.78 + d],
        [r, low, 0.78 + d],
        [r, high, 0.06 + d],
        [l, high, 0.06 + d],
      ],
      0,
      color,
    );
  }
  panel(a, b, 0, 0x71808a);
  p.box(x, high - 0.17, 0.117, span + 0.12, 0.21, 0.22, trim);
  p.box(x, low - 0.12, 0.78, span + 0.13, 0.23, 0.18, trim);
  if (!f.fine) return;
  for (const u of [a, b]) {
    panel(u - 0.09, u + 0.09, 0.054, trim);
    p.form(
      [
        [u, high, 0.04],
        [u, low, 0.78],
        [u, low, 0.04],
      ],
      0,
      steel,
      "side",
    );
  }
  for (const u of [a + span / 3, b - span / 3]) panel(u - 0.035, u + 0.035, 0.028, 0x485660);
}

function entry(f, p) {
  const a = 17.83,
    b = 23.75,
    x = (a + b) / 2,
    depth = 1.16,
    top = 8.48;
  f.recess = arcade(f, top, [
    [-Infinity, a, 0],
    [a, b, depth],
    [b, Infinity, 0],
  ]);
  for (const u of [a, b]) p.box(u, -0.41, -depth / 2, 0.21, top + 0.49, depth + 0.19, 0x794131);
  p.box(x, top - 0.11, -depth / 2, b - a, 0.19, depth + 0.17, 0x654d44);
  surface(
    f,
    p,
    [
      [a, 0],
      [a, -depth],
      [b, -depth],
      [b, 0],
    ],
    0x8b8881,
  );
  const y = ground(f, x, -depth);
  p.box(x, y - 0.31, -depth + 0.036, b - a - 0.14, top - y + 0.24, 0.146, 0x443332);
  p.box(x, y - 0.2, -0.75, b - a - 0.22, 0.31, 0.92, 0xb2a89c);
  p.box(21.26, y + 0.09, -0.93, 3.89, 7.31, 0.253, 0x522d2c);
  light(f, p, 21.26, 3.72, 3.12, 3.07, { kind: 4, frame: steel, z: -0.718 });
  if (f.fine) {
    p.box(22.75, y + 2.33, -0.689, 0.104, 1.94, 0.122, trim);
    for (const u of [16.02, 25.64]) {
      p.box(u, 6.49, 0.153, 1.07, 1.12, 0.35, 0x776b5f);
      p.box(u, 6.57, 0.32, 0.58, 0.97, 0.29, 0xb8b7aa);
    }
  }
  letters(f, p, x, 9.05, 0.143, 2.04, 1.24, "181", pale);
}

function practice(f, p) {
  if (!f.front) {
    band(f, p, f.h - 0.19, 0.23, 0.18, bronze);
    return true;
  }
  // The laser parapet is about 9 inches higher than the flat City roof.
  p.box(f.w / 2, f.h - 0.22, -0.67, f.w, 0.89, 1.37, 0x864735);
  p.box(f.w / 2, 16.18, -0.68, f.w + 0.16, 0.16, 1.6, bronze);
  for (const [x, w, center, span] of [
    [6.07, 6.29, 6.55, 7.37],
    [31.03, 5.98, 31.88, 7.18],
    [42.53, 5.71, 43.87, 6.91],
  ]) {
    light(f, p, x, 4.35, w, 3.84, { frame: bronze, cols: 3, sill: 0x644536, bar: 0.21 });
    shade(f, p, center, span, 11.13, 8.16);
  }
  entry(f, p);
  p.box(15.61, 11.62, 0.159, 25.77, 0.14, 0.18, trim);
  if (f.dist < (f.mobile ? 164 : 254))
    p.sign(15.61, 12.64, 0.217, 29.09, 1.89, "RESTORATIVE DENTAL GROUP OF CAMBRIDGE", null, pale, 0, false, 0);
  if (f.fine) {
    p.sign(19.2, 10.91, 0.17, 13.37, 1.06, "General · Preventive · Prosthetic", null, pale, 0, false, 0);
    p.box(13.74, 3.54, 0.097, 2.57, 4.16, 0.19, 0xbcbdb3);
    letters(f, p, 13.74, 7.21, 0.23, 2.15, 0.39, "DENTAL GROUP", bronze);
    for (let i = 0; i < 7; i++)
      p.box(13.41, 4.82 + i * 0.289, 0.211, 1.31 + 0.19 * (i % 3), 0.052, 0.064, steel);
  }
  return true;
}
