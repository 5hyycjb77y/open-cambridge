// The entry at 495 Concord is a narrow return between a tiled wall and
// the fork in the road. The window wall turns the corner in four chords.
import { arcade } from "./arcade.mjs";
import { band, entrance, facing, letters, light } from "./joinery.mjs";

export const showroom = {
  11702: {
    address: "495 Concord Ave",
    kind: "stucco",
    tone: 0xe4e3dc,
    bearing: 335,
    frontWidth: 13,
    floors: 2,
    minH: 5,
    minW: 2.2,
    paint: corner,
  },
};

const blue = 0x1673ac,
  navy = 0x193860,
  steel = 0x333b40,
  trim = 0xb7bfbd;
const lid = 24.02817,
  walk = 30.87,
  board = 32.61;

// Only the part between the low roof and the bottom of the display is
// open. Both end planes continue below the low roof, one of them along
// the entire back of the shop. Clip in the original vertical datum.
function display(f, p) {
  const { w, base } = f;
  f.recess = arcade(f, board, [[-Infinity, Infinity, null, board, lid]]);
  if (!base) {
    for (const x of [0.32, w - 0.32]) p.box(x, lid, -0.13, 0.28, board - lid, 0.3, steel);
    if (facing(f, 302)) {
      p.box(w / 2, 33.58, 0.24, 3.17, 13.47, 0.58, navy);
      for (const s of [-1, 1]) p.box(w / 2 + s * 1.55, 33.57, 0.55, 0.11, 13.51, 0.1, trim);
      for (const [j, char] of [..."SOZIO"].entries())
        letters(f, p, w / 2, 44.38 - j * 2.54, 0.6, 2.33, 2.32, char, 0xeeeeda);
    }
    return;
  }
  const deck = walk - base,
    bottom = board - base;
  const extra = facing(f, 210) ? 1.34 : 0;
  // The two faces are slightly skew. A narrow overlap inside the sign
  // closes the missing strip of roof and the soffit from either side.
  const mid = (w - extra) / 2,
    length = w + extra;
  p.box(mid, -0.105, -1.27, length, 0.12, 2.59, 0x686863);
  p.box(mid, bottom, -1.27, length, 0.21, 2.59, steel);
  p.box(mid, deck - 0.24, 1.43, length + 0.26, 0.24, 3.16, 0x656e70);
  p.box(mid, bottom + 0.16, 0.047, length - 0.31, f.h - bottom - 0.34, 0.18, 0xe1decb);
  for (const y of [bottom, f.h - 0.24]) p.box(mid, y, 0.11, length + 0.17, 0.25, 0.48, steel);
  for (const x of [0.12 - extra, w - 0.12]) p.box(x, bottom, 0.13, 0.26, f.h - bottom, 0.51, steel);
  const bay = length / 5;
  for (let j = 0; j <= 5; j++) {
    const x = j * bay - extra;
    if (j > 0 && j < 5) {
      p.box(x, 0, -0.27, 0.33, bottom, 0.43, steel);
      p.box(x, 0.02, -0.27, 0.86, 0.38, 0.92, 0x99978e);
    }
    p.box(x, deck - 0.48, 1.21, 0.19, 0.28, 3.66, steel);
    if (!f.fine) continue;
    p.box(x, deck, 2.94, 0.089, 2.86, 0.095, steel);
    if (j === 5) continue;
    const rise = deck - 0.79;
    p.box(
      x + bay / 2,
      0.19 + rise / 2,
      -0.25,
      Math.hypot(bay, rise),
      0.14,
      0.16,
      steel,
      (j % 2 ? 1 : -1) * Math.atan2(rise, bay),
    );
    const lamp = x + bay / 2;
    p.box(lamp, deck - 0.37, 3.1, 0.13, 0.14, 6.42, steel);
    p.box(lamp, deck - 0.3, 6.13, 0.93, 0.31, 0.62, steel);
    p.box(lamp, deck + 0.01, 6.05, 0.77, 0.04, 0.45, 0xd9d5b9);
  }
  if (f.fine) for (const y of [deck + 1.54, deck + 2.86]) p.box(mid, y, 2.94, length, 0.083, 0.092, steel);
}

function fabric(f, p) {
  const x = 6.9,
    w = 11.47,
    end = x - w / 2;
  const n = f.fine ? 8 : 3;
  const arc = (a, t) => [a, 7.92 + 2.02 * Math.cos(t), 0.08 + 2.82 * Math.sin(t)];
  for (let j = 0; j < n; j++) {
    const a = (j * Math.PI) / (2 * n),
      b = ((j + 1) * Math.PI) / (2 * n);
    p.form([arc(end, a), arc(end, b), arc(end + w, b), arc(end + w, a)], 0, blue, "plan");
    for (const u of [end, end + w]) p.form([[u, 7.92, 0.08], arc(u, a), arc(u, b)], 0, blue, "side");
  }
  p.box(x, 7.53, 2.87, w, 0.41, 0.09, blue);
  p.box(x, 7.51, 2.92, w, 0.056, 0.08, navy);
}

function escape(f, p) {
  p.box(24.83, 12.57, 0.1, 3.49, 7.43, 0.34, navy);
  p.box(22.53, 12.32, 1.61, 8.72, 0.26, 3.39, steel);
  if (!f.fine) return;
  // Folded fire stair, held clear of the drive. The upper door is solid.
  for (const d of [0.37, 3.03]) {
    p.box(9.84, 10.89, d, 17.17, 0.28, 0.15, steel, 0.168);
    p.box(12.28, 10.16, d, 21.72, 0.15, 0.1, steel, 0.055);
    p.box(9.42, 12.98, d, 16.69, 0.1, 0.09, steel, 0.061);
  }
  for (let j = 0; j < 17; j++) {
    p.box(1.84 + j, 9.58 + j * 0.17, 1.68, 0.83, 0.115, 2.64, steel);
    p.box(18.25 + j * 0.53, 12.55, 3.19, 0.057, 2.93, 0.078, steel);
  }
  p.box(22.53, 15.41, 3.19, 8.72, 0.118, 0.136, steel);
  for (const x of [19.79, 21.24]) p.box(x, 12.56, 0.79, 0.104, 12.15, 0.17, steel);
  for (let j = 0; j < 13; j++) p.box(20.51, 12.98 + j * 0.94, 0.79, 1.49, 0.075, 0.11, steel);
  for (const y of [13, 18, 23.1]) p.box(20.51, y, 0.38, 1.62, 0.12, 0.83, steel);
  p.box(13.08, 19.69, 0.29, 1.84, 0.71, 0.72, trim);
}

function corner(f, p) {
  const { w, base, h } = f;
  if (Math.abs(base + h - 46.98547) < 0.02) display(f, p);
  if (base) return true;
  band(f, p, lid - 0.39, 0.39, 0.47, trim);
  if (f.front || facing(f, 347)) {
    if (f.fine) {
      for (let j = 1; j < w; j++) p.box(j, 0, 0.007, 0.024, lid, 0.04, 0xc6c6bf);
      for (let j = 1; j < lid; j++) p.box(w / 2, j, 0.01, w, 0.025, 0.044, 0xc6c6bf);
    }
    band(f, p, 11.27, 1.28, 0.125, blue);
    band(f, p, 20.89, 2.24, 0.125, blue);
    band(f, p, 0, 0.49, 0.14, steel);
    if (f.front) {
      entrance(f, p, 7.32, 3.71, 7.57, trim);
      light(f, p, 10.24, 0.51, 1.47, 6.9, { frame: trim, kind: 2 });
      p.box(7.73, 10.34, 0.36, 5.11, 12.71, 0.86, navy);
      p.box(7.73, 14.72, 0.81, 4.78, 3.65, 0.09, 0x943c41);
      letters(f, p, 7.73, 11.86, 0.83, 4.35, 1.57, "SOZIO", 0xefe3cd);
      letters(f, p, 7.73, 19.69, 0.83, 4.6, 0.87, "APPLIANCES", 0xe8e2d9);
      fabric(f, p);
    } else escape(f, p);
  } else if (w > 13 && f.bearing >= 209 && f.bearing < 302) {
    const frame = 0xadb5b1;
    band(f, p, 0.11, 0.37, 0.41, trim);
    band(f, p, 9.33, 3.54, 0.72, blue);
    band(f, p, 9.25, 0.147, 0.81, navy);
    const opts = { frame, cols: 3, bar: 0.146, seed: 0.75, z: 0.24 };
    light(f, p, w / 2, 0.56, w - 0.34, 8.64, { ...opts, kind: 2 });
    light(f, p, w / 2, 12.99, w - 0.34, 9.74, { ...opts, rows: 2, split: 0.78 });
    for (const a of [0.064, w - 0.064]) p.box(a, 0.34, 0.23, 0.24, 22.76, 0.48, frame);
    band(f, p, 22.88, 0.21, 0.51, frame);
  }
  return true;
}
