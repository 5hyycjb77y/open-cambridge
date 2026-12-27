// 769 Concord. The low display front is forward of the four upstairs
// sashes. The return beyond it splits at the ridge, above the angled bay.
import { rail } from "../district-stonework.mjs";
import { band, facing, flight, ink, letters, light, white } from "./joinery.mjs";

const ivory = 0xe1e0d9,
  linen = 0xe6d7ba,
  scarlet = 0x9c3932,
  oxblood = 0x772d29,
  pewter = 0x777e7c,
  terra = 0x884b37,
  gold = 0xd3ae6e;
export const rugs = {
  12273: {
    kind: "stucco",
    tone: ivory,
    roof: 0x9b6756,
    floors: 2,
    bearing: 189,
    seams: true,
    minW: 2.2,
    minH: 5,
    paint: showroom,
  },
};

function patch(p, x, y, z, w, h, color) {
  p.form(
    [
      [x, y],
      [x + w, y],
      [x + w, y + h],
      [x, y + h],
    ],
    z,
    color,
  );
}

function lozenge(p, x, y, z, w, h, color) {
  p.form(
    [
      [x - w, y],
      [x, y + h],
      [x + w, y],
      [x, y - h],
    ],
    z,
    color,
  );
}

// Original motifs in flat colour, behind the glazing bars. The shop
// photograph shows a red hanging, a pale blue one and a flag at left.
function hanging(p, x, color, pale) {
  patch(p, x - 1.87, 5.97, 0.266, 3.74, 4.29, color);
  patch(p, x - 1.74, 6.08, 0.27, 3.48, 4.08, gold);
  patch(p, x - 1.63, 6.19, 0.277, 3.26, 3.85, color);
  for (const sign of [-1, 1]) {
    for (const v of [-1, 1]) lozenge(p, x + sign * 1.3, 8.13 + 1.55 * v, 0.284, 0.25, 0.29, linen);
    for (let i = 0; i < 8; i++) {
      const a = x + sign * 1.68;
      lozenge(p, a, 6.35 + i * 0.51, 0.285, 0.08, 0.117, pale);
    }
  }
  for (const [i, c] of [linen, pale, gold, color].entries())
    lozenge(p, x, 8.12, 0.285 + i * 0.009, 1.17 - i * 0.21, 1.61 - i * 0.29, c);
  for (const t of [-1, 0, 1]) lozenge(p, x, 8.12 + t * 0.381, 0.322, 0.188, 0.222, gold);
}

function hangings(f, p) {
  const navy = 0x253b55;
  for (let i = 0; i < 13; i++) patch(p, 9.29, 6.09 + i * 0.329, 0.268, 7.77, 0.331, i % 2 ? linen : 0xa44940);
  patch(p, 9.29, 8.064, 0.277, 3.29, 2.306, navy);
  if (!f.fine) {
    patch(p, 18.89, 5.97, 0.26, 3.74, 4.29, 0x793f36);
    patch(p, 23, 5.97, 0.26, 3.74, 4.29, 0x658795);
    return;
  }
  for (let i = 0; i < 9; i++) {
    const count = i % 2 ? 5 : 6;
    for (let j = 0; j < count; j++)
      lozenge(p, 10.93 + (j - (count - 1) * 0.5) * 0.56, 8.26 + i * 0.239, 0.285, 0.092, 0.108, linen);
  }
  hanging(p, 20.76, 0x793f36, navy);
  hanging(p, 24.87, 0x658795, 0x3d6572);
  for (const x of [11.26, 14.98, 22.77, 24.44]) p.box(x, 5.72, 0.384, 0.159, 4.94, 0.15, ivory);
}

function ridge(f, p) {
  // The brick stack is visible in three aerials. Nine high laser returns
  // over its footprint reach 34.3 ft. Require both ends of the gable.
  if (
    f.dist > 285 ||
    ![0, f.w].every((x) =>
      f.roof?.some((tri) =>
        tri.some(
          ([X, Y, z]) =>
            Math.abs((X - f.X) * f.u + (Y - f.Y) * f.v - x) < 0.06 &&
            Math.abs((Y - f.Y) * f.u - (X - f.X) * f.v - 23.86) < 0.06 &&
            Math.abs(z - 29.74) < 0.05,
        ),
      ),
    )
  )
    return;
  // The ridge and both principal eaves are parallel to the shop. Lay
  // courses along the measured pitch, keeping the lean-to roof distinct.
  if (f.fine)
    for (const [d, e, y, t] of [
      [0, 7.8, 12.45, 13.67],
      [7.805, 23.855, 21.004, 29.743],
      [40.141, 23.855, 21.004, 29.743],
    ]) {
      const count = Math.round(Math.hypot(e - d, t - y) / 0.52);
      for (let i = 1; i < count; i++)
        p.box(
          f.w / 2,
          y + ((t - y) * i) / count + 0.019,
          -d - ((e - d) * i) / count,
          f.w - 0.14,
          0.024,
          0.049,
          0x835547,
        );
    }
  p.box(14.79, 27.08, -25.07, 1.99, 6.89, 3.46, terra);
  if (f.fine) for (let i = 0; i < 14; i++) p.box(14.79, 29.41 + i * 0.32, -25.07, 2.01, 0.033, 3.48, 0xb37c65);
  p.box(14.79, 33.86, -25.07, 2.24, 0.27, 3.74, oxblood);
  p.box(14.79, 34.13, -25.07, 2.42, 0.19, 3.84, ink);
}

function display(f, p) {
  f.tone = scarlet;
  ridge(f, p);
  const threshold = 1.69;
  flight(f, p, 4.52, 7.69, threshold, 2.71, 2, terra);
  p.box(4.52, threshold - 0.06, 0.12, 7.84, 8.92, 0.24, ivory);
  for (const x of [2.81, 6.44]) {
    p.box(x, threshold + 0.12, 0.3, 3.44, 7.57, 0.18, pewter);
    p.box(x, threshold + 0.29, 0.41, 3.17, 3.62, 0.095, scarlet);
    light(f, p, x, 5.88, 3.07, 3.25, { z: 0.52, frame: pewter, kind: 4 });
    p.box(x, 5.63, 0.548, 3.09, 0.14, 0.14, pewter);
    p.box(x + (x < 4 ? 1.13 : -1.13), 5.08, 0.561, 0.16, 1.18, 0.234, ink);
  }
  p.box(4.52, 9.51, 0.26, 7.02, 0.81, 0.18, scarlet);
  p.box(4.52, 9.69, 0.36, 6.65, 0.46, 0.09, white);
  for (const [x, width] of [
    [13.22, 8.46],
    [22.75, 8.34],
  ]) {
    light(f, p, x, 5.72, width, 4.92, { frame: ivory, kind: 4 });
    p.box(x, 5.46, 0.29, width + 0.41, 0.27, 0.52, ivory);
  }
  hangings(f, p);
  for (const x of [0.51, 8.58, 17.95, 27.26]) {
    p.column(x, 0.02, 0.399, 0.63, 10.59, scarlet);
    p.column(x, 10.01, 0.399, 0.77, 0.29, oxblood);
    p.column(x, 10.34, 0.399, 0.91, 0.17, scarlet);
    p.box(x, 10.49, 0.43, 0.93, 0.32, 0.92, scarlet);
  }
  band(f, p, 10.74, 1.62, 0.51, oxblood);
  band(f, p, 12.13, 0.29, 1.06, scarlet);
  p.box(11.9, 10.69, 0.87, 14.52, 1.64, 0.36, gold);
  p.box(11.9, 10.76, 1.06, 14.36, 1.48, 0.076, oxblood);
  letters(f, p, 11.9, 10.84, 1.112, 13.86, 1.27, "Fine Rugs   Hand Cleaning   Authentic Restoration", gold);
  if (f.fine)
    for (const x of [0.46, 27.33]) {
      p.box(x, 10.12, 1.04, 0.11, 0.12, 1.35, ink);
      p.box(x, 10.09, 1.74, 0.99, 0.37, 0.51, pewter);
      p.box(x, 10.021, 1.78, 0.85, 0.095, 0.44, ivory);
    }
}

function sash(f, p, x, y, w = 2.4, h = 4.81) {
  light(f, p, x, y, w, h, { kind: 0, rows: 4, cols: 3, bar: 0.075, frame: ivory, head: ivory, sill: white });
  if (f.fine) p.box(x, y + h / 2, 0.31, w + 0.11, 0.16, 0.112, white);
}

function showroom(f, p) {
  const { w, h, base } = f;
  if (f.front) display(f, p);
  else if (facing(f, 189) && base) {
    for (const x of [4.22, 9.7, 17.58, 23.11]) sash(f, p, x, 1.12);
    band(f, p, h - 0.27, 0.268, 0.92, oxblood);
    band(f, p, h - 0.47, 0.207, 0.63, scarlet);
    p.box(13.89, 0.15, 0.131, 0.12, 6.83, 0.19, pewter);
  } else if (facing(f, 99) && base) {
    sash(f, p, 3.76, 1.54, 2.31, 4.61);
    rail(p, 0, 29.74 - base, w, h, 0.27, 0.43, 0.67, scarlet);
  } else if (facing(f, 99) && h > 20) {
    rail(p, 0, h, w, 29.74, 0.27, 0.43, 0.67, scarlet);
    sash(f, p, 8.01, 14.63, 2.38, 4.7);
    sash(f, p, 8.02, 5.47, 2.43, 4.62);
    light(f, p, 13.62, 22.61, 1.73, 2.07, { frame: white, kind: 4, cols: 2, rows: 2 });
    p.box(0.16, 12.33, 0.28, 0.22, 8.61, 0.35, oxblood);
  } else if (facing(f, 99) && Math.abs(w - 7.81) < 0.06) {
    light(f, p, 1.51, 5.64, 2.21, 4.82, { cols: 2, rows: 2, frame: ivory, kind: 4 });
    rail(p, 0, h - 0.21, w, 11.34, 0.32, 0.33, 0.88, scarlet);
    rail(p, 0.32, h - 0.14, 4.62, 0.42, 0.41, 0.31, 0.32, oxblood);
  } else if (facing(f, 145) || facing(f, 58) || (facing(f, 99) && w > 8 && !base)) {
    light(f, p, w / 2, 4.12, w - 1.47, 5.68, { frame: white, cols: w > 6 ? 3 : 1, kind: 4, sill: ivory });
    band(f, p, h - 0.52, 0.47, 0.72, oxblood);
  } else if (facing(f, 279) && w > 29) {
    rail(p, 0, h, w / 2, 29.74, 0.23, 0.39, 0.58, scarlet);
    rail(p, w / 2, 29.74, w, h, 0.23, 0.39, 0.58, scarlet);
    for (const x of [7.23, 24.69]) sash(f, p, x, 14.75);
  } else if (facing(f, 9) && base) {
    for (const x of [5.42, 13.71, 22.15]) sash(f, p, x, 0.89, 2.3, 4.39);
    band(f, p, h - 0.33, 0.31, 0.72, scarlet);
  } else if (w > 6) {
    band(f, p, h - 0.43, 0.35, 0.58, oxblood);
    if (w > 10) sash(f, p, w / 2, 4.21);
  }
  return true;
}
