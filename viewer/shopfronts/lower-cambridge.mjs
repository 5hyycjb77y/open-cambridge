// Lechmere to Seventh. The inset store entrances, door heights and
// ornaments describe street views. No openings are cut in the solid.
import { rail } from "../district-stonework.mjs";
import {
  facing,
  ink,
  iron,
  white,
  cream,
  sand,
  slate,
  bronze,
  band,
  light,
  row,
  cornice,
  awning,
  shop,
  entrance,
  sidingAbove,
  letters,
  balcony,
} from "./joinery.mjs";

const stone = 0xd0bba3,
  grey = 0x989286,
  oxblood = 0x833535;
export const lower = {
  16661: { kind: "wood", tone: 0xe2dfd7, bearing: 190, floors: 3, paint: whiteGable, blind: [280, 100] },
  6304: { kind: "brick", tone: 0xaa5e4a, bearing: 190, floors: 3, use: "office", paint: ribbon },
  6350: { kind: "brick", tone: 0x904637, bearing: 190, floors: 3, paint: oriel, blind: [280] },
  6175: {
    kind: "brick",
    tone: 0x825644,
    bearing: 10,
    floors: 2,
    use: "office",
    paint: narrow,
    blind: [100, 280],
  },
  6563: { kind: "wood", tone: 0x8d816c, bearing: 189, floors: 3, paint: pediments },
  6439: { kind: "wood", tone: 0xcebb9d, bearing: 9, floors: 3, paint: stairs, blind: [189, 279] },
};

function whiteGable(f, p) {
  if (!f.front) return;
  const { w } = f;
  // The right eave stops higher than the left. Follow the half-hidden
  // rake and its short, level return at the party wall.
  rail(p, 0.18, 32.06, 19.7, 47.63, 0.22, 0.61, 0.69, white);
  rail(p, 19.7, 47.63, 35.42, 36.51, 0.22, 0.61, 0.69, white);
  p.box(w - 2.5, 36.16, 0.22, 5, 0.61, 0.69, white);
  band(f, p, 31.25, 0.65, 0.61, white);
  for (const [x, width] of [
    [4.24, 2.41],
    [15.03, 2.41],
    [32.28, 4.86],
  ]) {
    for (const y of [12.51, 23.59])
      light(f, p, x, y, width, 5.38, { frame: white, sill: white, rows: 2, cols: width < 3 ? 1 : 2, kind: 0 });
    if (x === 15.03) continue;
    p.box(x, 11.93, 0.14, 8.32, 0.47, 0.44, cream);
    for (const side of [-1, 1]) p.box(x + side * 3.91, 12.27, 0.081, 0.33, 18.2, 0.23, white);
    p.box(x, 30.51, 0.26, 8.39, 0.56, 0.67, white);
  }
  band(f, p, 9.89, 1.8, 0.47, cream);
  band(f, p, 11.69, 0.32, 0.78, white);
  shop(f, p, 0.82, 17.3, 10, { frame: grey, panel: sand, width: 5.34, doorAt: 0.72, seed: 0.18 });
  entrance(f, p, 20.28, 3.86, 9.15, white);
  shop(f, p, 23.64, w - 0.81, 10, { frame: grey, panel: sand, doorAt: 0.12, sill: 2.29, seed: 0.89 });
  letters(f, p, 20.28, 10.46, 0.54, 10.43, 1.46, "255 – 261", bronze);
  return true;
}

function ribbon(f, p) {
  const { w } = f;
  if (f.base || !facing(f, 190) || w < 10) return;
  cornice(f, p, grey, 0.49);
  const metal = { frame: ink, rows: 3, bar: 0.27, kind: 1 };
  if (w > 40) {
    band(f, p, 0, 8.04, 0.086, 0x826b62);
    for (const [y, h] of [
      [4.83, 5.87],
      [15.08, 6.9],
      [26.17, 5.29],
    ]) {
      // Compare the two views. The broad and narrow ribbons share a
      // steel lintel but meet at one tall red mullion.
      light(f, p, 22.43, y, 15.84, h, { ...metal, rows: y > 11 ? 4 : 2 });
      light(f, p, 33.17, y, 3.98, h, metal);
      p.box(30.79, y - 0.27, 0.17, 0.71, h + 0.5, 0.46, oxblood);
      p.box(24.81, y - 0.68, 0.043, 21.32, 0.58, 0.27, slate);
      if (y > 11) p.box(12.42, y + h - 1.2, 0.079, 3.18, 1.2, 0.21, grey);
    }
    light(f, p, 6.03, 16.29, 1.91, 9.35, { ...metal, rows: 4 });
    entrance(f, p, 7.02, 4.66, 10.32, ink);
  } else if (w > 20) {
    // The pale infill is solid. Its curved skirt overhangs a narrow
    // clerestory, flanked by two deep vertical openings.
    for (const x of [4.56, 23.51]) {
      for (const [y, h] of [
        [14.37, 7.76],
        [25.41, 6.99],
      ])
        light(f, p, x, y, x > 20 ? 2.18 : 2.71, h, { ...metal, rows: 4 });
      entrance(f, p, x, 3.97, 10.79, ink);
    }
    const soffit = Array.from({ length: 23 }, (_, i) => {
      const t = i / 11 - 1;
      return [14.44 + 7.29 * t, 15.29 - 1.51 * t * t];
    });
    p.form([[7.15, 27.28], ...soffit, [21.73, 27.28]], 0.25, 0xd2ab87);
    for (let i = 1; i < soffit.length; i++) rail(p, ...soffit[i - 1], ...soffit[i], 0.23, 0.21, 0.49, bronze);
    p.box(14.44, 27.19, 0.17, 14.76, 6.45, 0.45, grey);
    light(f, p, 14.41, 28.81, 7.13, 3.87, { ...metal, z: 0.57, rows: 1 });
    light(f, p, 14.69, 10.98, 6.13, 3.08, { ...metal, rows: 2, cols: 3 });
    p.box(14.41, 14.27, 0.57, 7.47, 0.33, 1.25, bronze);
    for (let j = 1; j < 7; j++) p.box(w / 2, j * 1.46, 0.06, w - 0.04, 0.069, 0.09, 0x663c33);
  } else {
    for (const [y, h] of [
      [6.23, 2.82],
      [16.97, 3.52],
      [25.02, 6.19],
    ])
      light(f, p, 4.55, y, 3.48, h, { ...metal, rows: h > 5 ? 3 : 2, cols: 2 });
    p.box(4.55, 4.53, 0.108, 3.84, 1.31, 0.23, slate);
  }
  return true;
}

function oriel(f, p) {
  const { w } = f,
    side = facing(f, 100) && w > 50;
  if (f.base || (!side && !facing(f, 190))) return;
  if (w < 4) {
    sidingAbove(f, p, 12.23, white, 0x904637, sand);
    cornice(f, p, cream, 1.33);
    return true;
  }
  cornice(f, p, cream, 1.35, true);
  if (f.front) {
    // The centre oriel is already proud of both flanks in the mesh.
    // The curved underside is represented by four progressively wider
    // courses. The two differently painted storeys have paired sash.
    for (let i = 0; i < 4; i++) band(f, p, 11.72 + i * 0.43, 0.44, 0.33 + i * 0.221, sand);
    for (let i = 0; i < 2; i++) {
      const y = 13.45 + 12.14 * i;
      p.box(w / 2, y, 0.065, w - 0.06, 12.14, 0.15, i ? 0xf0dfbc : 0xe4e0d9);
      band(f, p, y + 11.29, 0.64, 0.43, white);
      const slots = [0.182, 0.319, 0.644, 0.785];
      row(f, p, i ? 28.01 : 16.84, 5.88, slots, 2.24, {
        kind: 0,
        z: 0.32,
        frame: white,
        rows: 2,
        sill: white,
        gap: 0.66,
      });
      if (f.fine)
        for (const t of slots) {
          const x = w * t;
          p.box(x, y + 9.23, 0.196, 2.86, 0.31, 0.46, white);
          for (const d of [-1, 1]) rail(p, x, y + 10.37, x + d * 1.34, y + 9.49, 0.254, 0.19, 0.28, white);
        }
    }
    for (const x of [4.28, w - 4.28]) {
      p.box(x, 0.26, 0.039, 7.22, 10.05, 0.098, 0x312926);
      entrance(f, p, x, 5.36, 10.24, 0x43362d);
      for (const d of [-1, 1]) p.box(x + d * 3.72, 0.1, 0.32, 0.57, 10.23, 0.81, 0x804335);
    }
    p.box(w / 2, 10, 0.35, w - 0.09, 1.69, 0.82, sand);
    letters(f, p, w / 2, 10.07, 0.79, 4.8, 1.47, "337", ink);
    return true;
  }
  const slots = side ? [0.111, 0.355, 0.622, 0.883] : w > 15.04 ? [0.332, 0.796] : [0.175, 0.662];
  for (const y of [16.63, 27.83])
    for (const t of slots) {
      const x = w * t;
      light(f, p, x, y, side ? 2.94 : 2.61, 6.07, {
        frame: cream,
        rows: 2,
        sill: cream,
        arch: 0.41,
        head: stone,
        kind: 0,
      });
      if (f.fine) {
        p.box(x, y + 6.42, 0.29, 0.64, 0.62, 0.34, cream);
        if (!side)
          for (const d of [-1, 1]) {
            p.box(x + d * 2.07, y, 0.19, 1.09, 6.36, 0.23, ink);
            p.box(x + d * 2.07, y + 0.17, 0.33, 0.88, 2.93, 0.11, 0x363530);
          }
      }
    }
  if (side) {
    light(f, p, 5.17, 3.11, 7.08, 8.36, { cols: 2, rows: 2, split: 0.76, frame: white, kind: 2, seed: 0.83 });
    row(f, p, 3.56, 7.09, slots.slice(1), 3.14, { rows: 2, sill: sand, arch: 0.4, head: stone });
  } else {
    band(f, p, 11.5, 2.07, 0.83, cream);
    band(f, p, 13.59, 0.31, 1.01, 0x396456);
    shop(f, p, 0.69, w - 0.66, 11.29, {
      sill: 3.3,
      frame: 0x395349,
      panel: white,
      doorAt: null,
      kind: 2,
      seed: 0.86,
    });
    for (const x of [1.43, w - 1.43]) {
      p.box(x, 12.1, 0.86, 0.17, 0.81, 0.23, bronze);
      p.box(x, 12.43, 0.91, 0.89, 0.146, 0.26, bronze);
    }
  }
  return true;
}

function narrow(f, p) {
  if (!f.front) return;
  const { w } = f;
  cornice(f, p, 0x76645b, 0.82, true);
  for (const x of [0.63, w - 0.63]) p.box(x, 0, 0.19, 1.13, 12.32, 0.58, stone);
  for (const x of [3.07, 18.24]) entrance(f, p, x, 3.16, 10.42, ink);
  for (const x of [8.04, 13.27])
    light(f, p, x, 1.86, 3.86, 8.37, { frame: ink, cols: 2, rows: 3, bar: 0.21, sill: stone });
  band(f, p, 11.49, 2.03, 0.64, stone);
  letters(f, p, w / 2, 11.59, 0.68, 12.86, 1.78, "350  CAMBRIDGE", 0x235658);
  light(f, p, 10.52, 14.79, 9.29, 5.17, {
    frame: 0xc09a62,
    rows: 2,
    cols: 3,
    sill: stone,
    head: stone,
    bar: 0.223,
  });
  for (const x of [2.72, w - 2.72]) p.box(x, 16.51, 0.07, 0.81, 2.86, 0.22, stone);
  return true;
}

function pediments(f, p) {
  if (!f.front) return;
  const { w } = f;
  cornice(f, p, white, 1.33);
  const sash = { rows: 2, frame: white, sill: white, head: white, kind: 0 };
  for (const x of [5.9, 14.53, 23.5, 37.08, 46.46, 54.8]) {
    light(f, p, x, 18.03, 3.34, 5.73, sash);
    light(f, p, x, 28.63, 3.11, 5.61, sash);
    for (const d of [-1, 1]) rail(p, x, 25.68, x + d * 2.14, 24.24, 0.278, 0.25, 0.47, cream);
  }
  for (const x of [1.47, 10.35, 19.24, 28.91, 39.15, 48.52, 57.18]) p.box(x, 37.81, 0.48, 0.39, 1.77, 1.21, sand);
  band(f, p, 0, 12.22, 0.094, 0x938775);
  band(f, p, 13.04, 0.52, 0.73, cream);
  band(f, p, 12.37, 0.16, 0.59, white);
  shop(f, p, 0.67, 21.01, 9.39, {
    frame: sand,
    panel: grey,
    doorAt: 0.81,
    sill: 3.97,
    fabric: 0x433c8a,
    sign: 0x29285e,
    seed: 0.85,
  });
  entrance(f, p, 27.44, 6.58, 9.13, cream);
  shop(f, p, 32.23, w - 0.72, 9.19, {
    frame: sand,
    panel: grey,
    width: 5.93,
    doorAt: 0.535,
    sill: 3.79,
    sign: cream,
    seed: 0.54,
  });
  letters(f, p, 10.51, 9.75, 0.54, 14.53, 1.47, "473");
  letters(f, p, 44.98, 9.53, 0.54, 20, 1.47, "DUMPLING  XUAN", 0x493927);
  return true;
}

function stairs(f, p) {
  if (!f.front) return;
  const { w } = f;
  sidingAbove(f, p, 11.74, 0xcebb9d, 0x794333, grey);
  cornice(f, p, bronze, 0.52);
  for (const y of [16.07, 24.64])
    for (const x of [3.97, 9.79, 16.54, 22.96, 29.47, 35])
      light(f, p, x, y, 2.54, 4.04, { frame: white, rows: 2, sill: white, kind: 0, z: 0.24 });
  entrance(f, p, 3.72, 3.14, 9, bronze);
  light(f, p, 11.86, 3.67, 10.36, 5.25, { frame: bronze, cols: 2, kind: 2, seed: 0.095, sill: sand });
  light(f, p, 22.09, 3.67, 7.73, 5.25, { frame: bronze, cols: 2, kind: 2, seed: 0.095, sill: sand });
  shop(f, p, 28.21, w - 0.49, 9, {
    frame: bronze,
    panel: null,
    sill: 3.31,
    seed: 0.18,
    doorAt: 0.475,
    sign: cream,
  });
  band(f, p, 10.95, 1.39, 0.77, grey);
  letters(f, p, w - 5.59, 9.31, 0.55, 9.21, 1.46, "564", bronze);
  for (const y of [14.65, 24.09]) balcony(f, p, w / 2, y, 15.78, 2.84);
  if (f.fine) {
    for (const z of [1.49, 2.66]) rail(p, w * 0.426, 24.09, w * 0.674, 14.67, z, 0.23, 0.19, ink);
    for (let i = 0; i < 12; i++) p.box(w * (0.438 + 0.02 * i), 23.61 - i * 0.773, 2.075, 0.87, 0.13, 1.41, ink);
  }
  return true;
}
