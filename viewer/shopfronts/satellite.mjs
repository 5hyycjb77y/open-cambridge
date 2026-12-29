// 877 Cambridge. Three successively lower roofs run toward Hunting.
// The old photograph supplies the upper stories, Remnant's closer
// photograph supplies the divided display and two separate thresholds.
import { ground } from "../neighborhood-east-joinery.mjs";
import { cafeTable } from "../neighborhood-patio.mjs";
import { arcade } from "./arcade.mjs";
import { band, facing, letters, light } from "./joinery.mjs";

const pine = 0x20322f,
  forest = 0x192824,
  cedar = 0xb48b72,
  oak = 0x946649,
  molding = 0x643f30,
  cream = 0xf0dfbd,
  stone = 0xafa194,
  red = 0x965645;

export const satellite = {
  6990: {
    bearing: 189.33,
    kind: "wood",
    tone: 0xb79578,
    floors: 3,
    trim: forest,
    paint: exterior,
    exteriorNote:
      "The undated City view shows a long left sash behind a low rail on each upper floor. Remnant’s exterior view shows the two inset doors, four-part display, hanging lamps and café table. The high front cornice follows the 2021 laser survey. The recess depths, step heights, finishes and rear openings are estimates.",
  },
};

function sash(f, p, x, y, w, h, long) {
  light(f, p, x, y, w, h, { frame: pine, rows: 2, kind: 0, split: long ? 0.44 : 0.48, z: 0.208 });
  p.box(x, y - 0.27, 0.16, w + 0.43, 0.29, 0.51, long ? forest : stone);
  p.box(x, y + h + 0.02, 0.141, w + 0.6, 0.2, 0.46, forest);
  if (!f.fine) return;
  for (let j = -1; j <= 1; j += 2) {
    p.box(x + (j * w) / 6, y + (long ? 0.44 : 0.48) * h, 0.249, 0.059, h * (long ? 0.56 : 0.52), 0.068, pine);
    p.box(x + j * (w * 0.5 + 0.189), y - 0.17, 0.1, 0.152, h + 0.28, 0.292, forest);
  }
  p.box(x, y + h * (long ? 0.72 : 0.74), 0.261, w, 0.067, 0.077, pine);
  if (long) {
    p.box(x, y + 2.11, 0.665, w + 0.34, 0.104, 0.115, forest);
    for (let i = 0; i < 8; i++) p.box(x - 1.35 + (i * 2.7) / 7, y - 0.03, 0.65, 0.064, 2.167, 0.078, forest);
    for (const side of [-1, 1]) p.box(x + side * 1.35, y + 2.09, 0.43, 0.088, 0.129, 0.54, forest);
  }
}

// The display ends short of the first step. The second flight is
// narrower and only one riser high, sharing the pier with the menu.
function lobby(f, p, left, right, depth, count) {
  const x = (left + right) / 2,
    w = right - left,
    y = ground(f, x, 0),
    top = 8.89;
  const sill = y + count * 0.48,
    lip = -depth + 0.109;
  p.box(x, top, 0.18 - depth / 2, w, 0.18, depth + 0.38, oak);
  for (const a of [left, right]) p.box(a, -0.084, -depth / 2 + 0.06, 0.116, top + 0.22, depth + 0.39, molding);
  for (let j = 0; j < count; j++) {
    const d = depth - (count - 1 - j) * 0.94,
      t = y + (count - j) * 0.48;
    p.box(x, -0.11, d / 2 - depth + 0.104, w - 0.05, t + 0.11, d + 0.21, red);
    p.box(x, t - 0.117, d / 2 - depth + 0.155, w - 0.08, 0.136, d + 0.28, stone);
  }
  p.box(x, sill, lip, w - 0.124, top - sill, 0.18, forest);
  const doorWidth = count === 2 ? 3.5 : 2.96;
  const glassY = sill + 2.71,
    glassH = top - 1.31 - glassY;
  // A small light above the molded panels, like the transom above it.
  light(f, p, x, glassY, doorWidth - 0.83, glassH, {
    frame: count === 2 ? oak : pine,
    kind: 4,
    z: lip + 0.148,
  });
  light(f, p, x, top - 0.93, doorWidth - 0.29, 0.76, { frame: pine, z: lip + 0.136, kind: 4 });
  if (!f.fine) return;
  for (const s of [-1, 1]) {
    p.box(x + s * (doorWidth / 2 + 0.06), sill, lip + 0.15, 0.129, top - sill, 0.134, oak);
    p.box(x + s * 0.726, sill + 0.49, lip + 0.107, 1.21, 1.74, 0.085, count === 2 ? 0xb6955d : pine);
    p.box(x + s * 0.726, sill + 0.582, lip + 0.151, 1.063, 1.552, 0.041, forest);
  }
  p.box(x - doorWidth / 2 + 0.15, sill + 2.38, lip + 0.24, 0.108, 1.56, 0.16, cream);
}

function storefront(f, p) {
  f.recess = arcade(f, 8.89, [
    [-Infinity, 10.94, 0],
    [10.94, 16.11, 2.45],
    [16.11, 17.89, 0],
    [17.89, 21.49, 1.43],
    [21.49, Infinity, 0],
  ]);
  lobby(f, p, 10.94, 16.11, 2.45, 2);
  lobby(f, p, 17.89, 21.49, 1.43, 1);
  for (const [a, b] of [
    [0, 10.94],
    [16.11, 17.89],
    [21.49, f.w],
  ])
    p.box((a + b) / 2, -0.13, 0.047, b - a, 9.05, 0.159, oak);
  const x = 5.48;
  light(f, p, x, 2.27, 7.9, 6.35, {
    frame: pine,
    kind: 6,
    seed: 0.893, // Bar and bottle shelves behind the four panes.
    cols: 4,
    rows: 2,
    split: 0.795,
    bar: 0.191,
    z: 0.269,
  });
  p.box(x, 2.01, 0.227, 8.34, 0.238, 0.533, forest);
  for (const a of [0.85, 10.22, 17.01, 22.06]) {
    const w = a > 21 ? 1.046 : 1.29;
    p.box(a, 0.292, 0.21, w, 8.673, 0.258, cedar);
    if (f.fine) {
      for (const end of [-1, 1]) p.box(a + end * (w * 0.5 - 0.076), 0.52, 0.383, 0.084, 8.33, 0.087, cream);
      p.box(a, 0.35, 0.23, w + 0.062, 0.29, 0.416, molding);
      p.box(a, 2.22, 0.25, w + 0.05, 0.11, 0.366, cream);
    }
  }
  band(f, p, 8.85, 2.79, 0.397, oak);
  band(f, p, 11.25, 0.284, 0.874, forest);
  p.box(11.57, 9.53, 0.549, 16.12, 1.26, 0.296, 0xadc4bf);
  letters(f, p, 12.01, 9.601, 0.726, 10.39, 1.13, "S A T E L L I T E", pine);
  letters(f, p, 5.15, 10.15, 0.719, 2.86, 0.456, "REMNANT", pine);
  letters(f, p, 5.15, 9.737, 0.719, 2.26, 0.376, "BREWING", pine);
  letters(f, p, 18.37, 10.15, 0.72, 1.49, 0.456, "EST.", pine);
  letters(f, p, 18.37, 9.684, 0.72, 1.67, 0.443, "2018", pine);
  letters(f, p, 17.01, 8.162, 0.405, 0.988, 0.391, "877", cream);
  for (const x of [5.39, 11.64, 17.96]) {
    p.box(x, 11.83, 0.726, 0.088, 0.093, 1.38, pine);
    p.column(x, 10.987, 1.382, 0.12, 0.898, pine);
    p.column(x, 10.932, 1.382, 0.677, 0.279, pine);
    if (f.fine) p.column(x, 10.891, 1.38, 0.604, 0.047, cream);
  }
  if (f.fine) {
    p.box(17.02, 2.54, 0.408, 0.97, 4.71, 0.139, molding);
    p.box(17.02, 2.69, 0.482, 0.85, 4.42, 0.077, pine);
    for (const y of [3.89, 5.21, 6.17]) p.box(17.02, y, 0.54, 0.67, 0.78, 0.06, cream);
    for (let j = 0; j < 4; j++) p.box(x + 1.98 * (j - 1.5), 0.65, 0.172, 1.83, 1.27, 0.138, cedar);
  }
  cafeTable(f, p, 5.27, 2.34, 0xb67e47, null);
}

function exterior(f, p) {
  if (!f.front) {
    // The undated view shows blank flanks at the upper stories.
    // Leave the rear stair and the narrow gap by 875 free of trim.
    if (facing(f, 99, 2) || facing(f, 279, 2) || f.base) return true;
    return;
  }
  storefront(f, p);
  for (const [y, h, v] of [
    [12.38, 6.11, 14.05],
    [21.41, 5.89, 23.11],
  ]) {
    sash(f, p, 4.01, y, 2.55, h, true);
    sash(f, p, 13.12, v, 2.59, 4.56, false);
    sash(f, p, 18.02, v, 2.58, 4.56, false);
  }
  // Two courses of pointed shingle butts below the upper overhang.
  if (f.fine)
    for (const y of [19.87, 20.32]) {
      const pitch = (f.w - 0.2) / 32;
      for (let j = 0; j < 32; j++) {
        const x = 0.1 + j * pitch;
        p.form(
          [
            [x, y + 0.46],
            [x + pitch * 0.5, y + 0.13],
            [x + pitch, y + 0.46],
          ],
          0.038,
          j % 3 ? 0x8b6755 : 0x936d55,
        );
      }
    }
  // The surveyed roof is lower than the front parapet. Keep the
  // coping at the front of the roof, clear of the two observed units.
  p.box(f.w / 2, f.h - 0.09, -0.794, f.w, 33.12 - f.h, 1.67, cedar);
  band(f, p, 29.43, 0.52, 0.827, forest);
  band(f, p, 32.56, 0.53, 1.05, forest);
  band(f, p, 33.04, 0.26, 1.36, 0x464340);
  if (f.fine) {
    for (let y = 30.28; y < 32.5; y += 0.44) band(f, p, y, 0.04, 0.151, 0x80604e);
    for (const end of [0.46, f.w - 0.46]) p.box(end, 29.8, 0.13, 0.848, 2.92, 0.294, forest);
  }
  return true;
}
