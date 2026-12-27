// Cambridge Street from Wellington-Harrington to the west end. Both
// gables, the twin pavilion roofs, the dormer and the turret are City
// geometry. Detail only goes on their existing wall triangles.
import { rail, disk, stroke } from "../district-stonework.mjs";
import {
  band,
  cornice,
  light,
  row,
  shop,
  letters,
  entrance,
  awning,
  balcony,
  white,
  sand,
  brass,
  cream,
  iron,
  bronze,
  slate,
  ink,
  facing,
} from "./joinery.mjs";

const ivory = 0xeae1c7,
  biscuit = 0xc9ae87,
  gray = 0x887e6b;
const burgundy = 0x653230,
  pine = 0x1c4c45;
const sash = { kind: 0, frame: white, rows: 2, sill: white };
const wood = { kind: "wood", minH: 5, minW: 2.2, floors: 3 };

export const upperCambridge = {
  6921: { ...wood, bearing: 189, tone: 0xe1d6ab, paint: grill },
  6984: {
    kind: "brick", bearing: 190, tone: 0xb69a79, floors: 3, paint: lintels, blind: [100, 280],
    // A second fit on the saved shape. Recheck the 12 openings after any spec change.
    fittedModel: "d42bc2fc4dffb98a06da9e692db3358d0b890f85c1e1c95b4bc7055c523cce23",
  },
  6980: { ...wood, bearing: 189, tone: 0xe6e0d2, floors: 2, paint: longGable, blind: [100] },
  6907: { ...wood, bearing: 9, tone: 0xa08273, paint: hairStudio, blind: [100, 280] },
  7098: { ...wood, bearing: 10, tone: 0xddd1b5, floors: 2, paint: pavilions, blind: [293] },
  7112: { ...wood, bearing: 23, tone: 0xbfc4be, paint: panelled, blind: [293] },
  7705: { ...wood, bearing: 189, tone: 0xdedfd6, paint: schoolhouse },
  7902: { ...wood, bearing: 190, tone: 0x793531, trim: ivory, paint: inn },
};

function rake(f, p, peak, ridge, color) {
  for (const x of [0, f.w]) {
    rail(p, x, f.h - 0.13, peak, ridge - 0.17, 0.26, 0.33, 0.73, color);
    if (f.fine) rail(p, x, f.h - 0.38, peak, ridge - 0.44, 0.18, 0.11, 0.43, gray);
  }
}

function grill(f, p) {
  const { w, front } = f;
  if (!front) {
    if (!facing(f, 279)) return;
    cornice(f, p, cream, 0.39);
    band(f, p, 0, 9.74, 0.105, 0x793a36);
    band(f, p, 9.51, 0.37, 0.34, cream);
    band(f, p, 0.15, 0.97, 0.24, 0x65524b);
    for (const x of [6.23, 19.41, 32.47, 42.67]) {
      light(f, p, x, 20.38, 2.29, 4.07, sash);
      light(f, p, x, 12.85, 2.68, 4.01, sash);
    }
    if (f.fine)
      for (const x of [14.1, 29.15]) {
        p.box(x, 0.74, 0.22, 0.28, 24.96, 0.38, slate);
        for (const y of [2.38, 11.65, 20.36]) p.box(x, y, 0.25, 0.38, 0.16, 0.46, iron);
      }
    return true;
  }
  rake(f, p, 13.5, 36.4, white);
  for (const y of [12.9, 20.38])
    for (const x of [6.17, 19.28]) light(f, p, x, y, 2.64, 4.05, { ...sash, frame: 0x898372, head: ivory });
  band(f, p, 0, 9.65, 0.128, 0x743936);
  shop(f, p, 0.47, w - 0.47, 8.32, {
    frame: bronze,
    kind: 6,
    seed: 0.678,
    doorAt: 0.41,
    width: 3.42,
    sill: 2.84,
    panel: burgundy,
    pitch: 5.2,
  });
  awning(f, p, w / 2, w - 0.16, 8.26, 0xb02c24, 3.35);
  letters(f, p, w / 2, 7.86, 3.753, 9.79, 0.38, "ORALE MEXICAN GRILL", cream);
  letters(f, p, w - 1.72, 7.86, 3.753, 2.46, 0.39, "847", white);
  return true;
}

function lintels(f, p) {
  if (!f.front) return;
  // This shop has the same single plane in both surveys. Reprojecting
  // the two camera solves puts the sashes within 0.02 ft of the same
  // fractions of that plane. Keep trim depth and sidewalk grade in feet.
  const w = 23.16334, h = 30.15754;
  const u = f.w / w, v = f.h / h;
  if (Math.abs(u - 1) < 0.001 && Math.abs(v - 1) < 0.001) return drawLintels(f, p);
  const scale = (draw) => (x, y, z, width, height, ...args) =>
    draw(x * u, y * v, z, width * u, height * v, ...args);
  const rise = (x, d) => ((f.rise?.(x * u, d) ?? 0) + 0.39) / v - 0.39;
  return drawLintels({ ...f, w, h, rise }, {
    box: scale(p.box), glass: scale(p.glass), sign: scale(p.sign),
    form: (points, ...args) => p.form(points.map(([x, y]) => [x * u, y * v]), ...args),
  });
}

function drawLintels(f, p) {
  const stone = 0xdbc7a7,
    keystone = 0xe6d4b0;
  cornice(f, p, bronze, 0.58);
  band(f, p, 27.86, 0.28, 0.75, gray);
  band(f, p, 27.54, 0.32, 0.54, stone);
  if (f.fine) for (let x = 0.38; x < f.w - 0.29; x += 0.61) p.box(x, 27.23, 0.19, 0.27, 0.31, 0.51, stone);
  for (const y of [11.05, 19.9])
    for (const x of [5.04, 9.89, 14.65, 19.16]) {
      light(f, p, x, y, 2.57, 4.54, { ...sash, sill: stone });
      const top = y + 4.59;
      p.form(
        [
          [x - 1.54, top],
          [x + 1.54, top],
          [x + 1.83, top + 1.06],
          [x - 1.83, top + 1.06],
        ],
        0.24,
        stone,
      );
      if (!f.fine) continue;
      for (const a of [-1, 1]) {
        for (const l of [0.52, 1.03]) stroke(p, x + l * a, top, x + 1.25 * l * a, top + 1.05, 0.26, 0.048, gray);
        disk(p, x + a, top + 0.55, 0.278, 0.188, keystone, 12);
      }
      p.form(
        [
          [x - 0.24, top - 0.04],
          [x + 0.24, top - 0.04],
          [x + 0.4, top + 1.14],
          [x - 0.4, top + 1.14],
        ],
        0.304,
        keystone,
      );
    }
  band(f, p, 0, 9.36, 0.104, bronze);
  for (const x of [4.43, 15.26]) {
    light(f, p, x, 1.97, 6.08, 4.96, { frame: iron, kind: 8, seed: 0.841, sill: gray });
    // The lower portion of each pane carries a pale privacy film.
    if (f.fine)
      for (let i = 0; i < 13; i++) p.box(x, 2.06 + 0.172 * i, 0.214, 5.97, 0.15 - i * 0.005, 0.026, 0x868e85);
  }
  entrance(f, p, 9.81, 3.31, 7.19, ink);
  entrance(f, p, 20.86, 2.85, 7.02, cream);
  band(f, p, 7.43, 1.97, 0.49, 0x2b3032);
  band(f, p, 9.32, 0.26, 0.86, slate);
  for (const x of [0.6, 18.8, 22.59]) {
    p.box(x, 0.18, 0.32, 0.75, 7.05, 0.63, 0x53493f);
    p.box(x, 6.83, 0.37, 1.08, 0.32, 0.9, iron);
  }
  letters(f, p, 10.32, 7.87, 0.53, 16.92, 1.14, "CHIROPRACTIC", brass);
  if (f.fine) {
    for (let i = 0; i < 6; i++) {
      const x = 20.71 + 0.1 * Math.sin(i),
        y = 7.86 + i * 0.194;
      disk(p, x, y, 0.521, 0.089, cream, 10);
      stroke(p, x - 0.34, y + 0.1, x + 0.33, y - 0.05, 0.526, 0.05, cream);
    }
  }
  return true;
}

function longGable(f, p) {
  const { w, h } = f;
  if (!f.front && !facing(f, 280)) return;
  band(f, p, 0, 2.94, 0.081, 0x813a37);
  if (f.front) {
    rake(f, p, 11.9, 27.51, cream);
    light(f, p, 4.62, 14.35, 2.53, 2.92, sash);
    // A shallow, three-sided casing below the right slope.
    p.box(17.42, 10.24, 0.51, 8.57, 7.6, 1.04, ivory);
    p.box(17.42, 17.77, 0.62, 8.91, 0.33, 1.35, white);
    light(f, p, 17.42, 12.53, 4.39, 3.72, { ...sash, z: 1.28, cols: 2 });
    band(f, p, 7.95, 2.07, 0.25, bronze);
    light(f, p, 4.36, 2.88, 6.42, 4.96, { frame: bronze, kind: 2, cols: 2, sill: sand });
    light(f, p, 12.34, 2.53, 7.01, 5.33, { frame: bronze, kind: 2, cols: 2, sill: sand });
    entrance(f, p, 19.6, 4.14, 7.99, bronze);
    letters(f, p, 11.07, 8.23, 0.296, 10.84, 1.49, "889", 0x753c2e, ivory);
  } else {
    cornice(f, p, white, 0.37);
    band(f, p, h - 0.58, 0.29, 0.55, bronze);
    for (const x of [8.01, 14.27, 24.76, 41.37]) {
      const pair = x > 40;
      light(f, p, x, 14.32, pair ? 5.78 : 2.43, 3.02, { ...sash, cols: pair ? 2 : 1 });
    }
    light(f, p, 11.33, 7.39, 2.25, 3.01, sash);
    // The side service door sits above grade in the photo.
    p.box(17.79, 2.13, 0.18, 3.31, 6.74, 0.39, 0x675e50);
    p.box(17.79, 8.81, 0.52, 4.02, 0.25, 1.46, cream);
    light(f, p, 17.79, 5.48, 2.38, 2.58, { kind: 4, z: 0.48, frame: cream });
    for (let i = 0; i < 4; i++) p.box(17.79, 0.48 * i, 0.83 - 0.16 * i, 3.42, 0.56, 1.69 - 0.32 * i, sand);
    if (f.fine) {
      for (const x of [20.14, 31.5]) {
        p.box(x, 9.01, 0.16, 1.19, 0.86, 0.34, slate);
        for (let j = 0; j < 5; j++) p.box(x, 9.11 + 0.138 * j, 0.364, 0.99, 0.066, 0.11, iron);
      }
      p.box(w - 3.21, 2.89, 0.25, 0.28, h - 3.21, 0.4, bronze);
      for (const y of [4.43, 12, 17.1]) p.box(w - 3.21, y, 0.22, 0.42, 0.21, 0.62, slate);
    }
  }
  return true;
}

function hairStudio(f, p) {
  if (f.base || !facing(f, 9, 51)) return;
  const { w, front } = f;
  const bay = !front && facing(f, 9);
  const x = front ? 5.37 : bay ? 3.75 : w / 2;
  for (const y of [12.56, 23.15]) light(f, p, x, y, 2.32, 4.96, sash);
  cornice(f, p, white, 0.77);
  band(f, p, 10.62, 0.86, 0.33, ivory);
  band(f, p, 11.45, 0.14, 0.51, white);
  band(f, p, 0, 10.24, 0.08, 0x564738);
  if (front) {
    entrance(f, p, 2.25, 3.36, 7.79, cream);
    light(f, p, 7.33, 2.5, 5.34, 5.01, { kind: 2, frame: bronze, seed: 0.7 });
    // A continuous canopy bridges the projecting bay.
    awning(f, p, 12.3, 24.5, 8.05, 0x60543d, 3.87);
    for (const xx of [4, 12, 20]) {
      p.box(xx, 10.75, 1.8, 0.19, 0.18, 3.52, iron);
      p.box(xx, 10.54, 3.53, 0.65, 0.32, 0.68, cream);
    }
    letters(f, p, 12.46, 7.67, 4.287, 12.54, 0.39, "HAIR STUDIO", white);
  } else if (bay) {
    entrance(f, p, 2.62, 3.4, 7.74, ivory);
    light(f, p, 5.89, 2.79, 2.23, 4.91, { kind: 1, frame: bronze });
  } else light(f, p, w / 2, 2.64, w - 0.58, 5.09, { kind: 2, seed: 0.7, frame: iron });
  return true;
}

// Each corbel has a little stepped foot, a sloping brace and a cap.
// The two pavilions return to the wall on different angles.
function eaves(f, p) {
  const { w, h } = f;
  band(f, p, h - 0.41, 0.4, 1.41, ivory);
  band(f, p, h - 0.6, 0.18, 1.28, biscuit);
  band(f, p, h - 0.9, 0.31, 0.98, ivory);
  band(f, p, h - 3.61, 0.19, 0.35, gray);
  if (!f.fine && f.dist > 300) return;
  const count = Math.max(1, Math.round(w / 4.34));
  for (let i = 0; i < count; i++) {
    const x = (w * (i + 0.5)) / count;
    p.box(x, h - 2.87, 0.24, 0.43, 2.31, 0.52, biscuit);
    p.box(x, h - 1.42, 0.68, 0.61, 0.57, 1.24, ivory);
    if (f.fine) {
      p.box(x, h - 3.11, 0.29, 0.53, 0.39, 0.66, cream);
      p.form(
        [
          [x, h - 2.78, 0.28],
          [x, h - 1.36, 1.22],
          [x, h - 1.36, 0.28],
        ],
        0,
        ivory,
        "side",
      );
      p.box(x, h - 1.74, 0.92, 0.4, 0.47, 0.56, biscuit);
    }
  }
}
function pavilions(f, p) {
  const { w, front } = f;
  const side = facing(f, 114, 2);
  if (f.base || (!side && !facing(f, 11, 51))) return;
  eaves(f, p);
  band(f, p, 0, 13.11, 0.116, 0x665b49);
  band(f, p, 9.94, 2.95, 0.26, 0x49382f);
  for (const y of [9.85, 12.89]) band(f, p, y, 0.22, 0.51, biscuit);
  band(f, p, 13.38, 0.16, 0.33, ivory);
  const opt = { ...sash, frame: ivory, head: biscuit, kind: 1 };
  const glass = { frame: biscuit, kind: 8, seed: 0.813, sill: ivory, z: 0.34 };
  // The top lights run around the corner below the sign band.
  function transom(x, a) {
    light(f, p, x, 8.83, a, 0.91, { frame: biscuit, z: 0.338, kind: 4, cols: Math.ceil(a / 1.84), bar: 0.083 });
  }
  if (side) {
    for (const x of [15.64, 22.15, 28.5, 34.6, 41.87]) {
      const short = x === 22.15;
      light(f, p, x, short ? 18.2 : 16.52, short ? 2.48 : 2.73, short ? 3.62 : 5.29, opt);
      p.box(x, 22.29, 0.31, 3.36, 0.16, 0.55, ivory);
    }
    const ends = [2.34, 11.56, 20.15, 29.83, 39.4, 49.03];
    for (let i = 1; i < ends.length; i++) {
      const x = (ends[i - 1] + ends[i]) / 2,
        width = ends[i] - ends[i - 1];
      light(f, p, x, 2.68, width - 0.51, 5.93, { ...glass, cols: 2 });
      transom(x, width - 0.51);
      p.box(ends[i], 0.12, 0.28, 0.32, 9.79, 0.6, biscuit);
      if (f.fine)
        for (const j of [-1, 1]) {
          p.box(x + (j * width) / 4, 0.54, 0.147, width / 2 - 0.37, 1.62, 0.25, ivory);
          p.box(x + (j * width) / 4, 0.73, 0.284, width / 2 - 0.82, 1.23, 0.064, gray);
        }
    }
    entrance(f, p, 53.43, 4.36, 8.93, bronze);
    letters(f, p, 53.38, 10.12, 0.313, 6.77, 1.69, "REAL ESTATE", cream);
    letters(f, p, 43.8, 10.14, 0.354, 9.53, 1.54, "INSURANCE", 0xd28569);
    return true;
  }
  if (front) {
    for (const x of [3.22, 13.52, 20.51]) light(f, p, x, 16.55, 2.6, 5.18, opt);
    for (const [x, a] of [
      [4.49, 8.39],
      [20.23, 5.62],
    ]) {
      light(f, p, x, 2.72, a, 5.86, { ...glass, cols: 2 });
      transom(x, a);
      p.box(x, 0.32, 0.15, a, 1.91, 0.31, ivory);
      for (const s of [-1, 1]) p.box(x + (s * a) / 4, 0.57, 0.32, a / 2 - 0.47, 1.46, 0.07, gray);
    }
    for (const x of [10.93, 15.11]) entrance(f, p, x, 3.6, 8.91, bronze);
    letters(f, p, 11.91, 10.14, 0.31, 10.89, 1.47, "1098", ivory);
    for (const x of [9.06, 13, 17.23]) {
      p.box(x, 0, 0.2, 0.4, 9.42, 0.49, gray);
      p.box(x, 0.09, 0.33, 0.65, 0.91, 0.72, biscuit);
    }
    return true;
  }
  if (w < 3.25) {
    entrance(f, p, w / 2, 2.71, 8.96, bronze);
    return true;
  }
  const flat = facing(f, 11, 4);
  const n = flat ? 2 : 1;
  for (let i = 0; i < n; i++) {
    const x = ((i + 0.5) * w) / n;
    light(f, p, x, 16.49, flat ? 1.71 : 1.9, 5.16, { ...sash, frame: ivory });
    const a = w / n - 0.47;
    p.box(x, 13.77, 0.139, a, 2.34, 0.27, biscuit);
    p.box(x, 13.88, 0.29, a - 0.27, 2.1, 0.08, 0x9c8c72);
    p.box(x, 14.04, 0.34, a - 0.56, 1.78, 0.063, ivory);
  }
  if (facing(f, 52, 2)) entrance(f, p, w / 2, 3.47, 8.89, ink);
  else {
    light(f, p, w / 2, 2.72, w - 0.54, 5.87, { ...glass, cols: n });
    transom(w / 2, w - 0.54);
    band(f, p, 0.34, 1.94, 0.27, ivory);
    for (let i = 0; i < n; i++) p.box(((i + 0.5) * w) / n, 0.61, 0.302, w / n - 0.54, 1.42, 0.083, gray);
  }
  if (flat && facing(f, 11, 1.1)) {
    letters(f, p, w / 2, 11.37, 0.313, w - 0.39, 1.07, "INSURANCE", 0xd28c72);
    letters(f, p, w / 2, 10.37, 0.313, w - 0.63, 0.81, "REAL ESTATE", ivory);
  }
  return true;
}

function panelled(f, p) {
  if (!f.front) return;
  const pewter = 0x5c696f;
  cornice(f, p, cream, 0.72);
  for (const y of [14.01, 23.21]) for (const x of [5.51, 16.58]) light(f, p, x, y, 2.64, 4.12, sash);
  band(f, p, 0, 11.84, 0.114, pewter);
  band(f, p, 11.62, 0.28, 0.78, cream);
  band(f, p, 8.87, 0.26, 0.64, 0x879295);
  entrance(f, p, 3.31, 3.17, 8.37, pewter);
  entrance(f, p, 18.91, 3.43, 8.56, ink);
  light(f, p, 13.27, 3.74, 6.49, 4.76, { kind: 6, seed: 0.76, sill: slate, frame: pewter, cols: 2 });
  for (const [x, y, a, h] of [
    [7.31, 0.68, 3.89, 7.81],
    [13.33, 0.69, 6.54, 2.58],
    [1.17, 9.58, 1.21, 1.37],
    [20.93, 9.58, 1.21, 1.37],
  ]) {
    p.box(x, y, 0.164, a, h, 0.16, 0x424f56);
    p.box(x, y + 0.139, 0.248, a - 0.26, h - 0.278, 0.101, pewter);
  }
  letters(f, p, 13.09, 9.75, 0.176, 6.15, 0.91, "momi nonmi", cream);
  return true;
}

function schoolhouse(f, p) {
  const { w, base } = f;
  if (!facing(f, 189)) return;
  if (base > 25) {
    light(f, p, 2.67, 1.13, 2.37, 3.23, { ...sash, frame: cream });
    cornice(f, p, white, 0.32);
    return true;
  }
  if (!f.front) return;
  cornice(f, p, white, 0.51);
  // Leave the area behind the gallery plain under the single dormer.
  light(f, p, 27.42, 16.81, 2.61, 5.17, sash);
  for (const x of [22.72, 27.5, 32.43]) light(f, p, x, 7.13, 2.48, 5.4, sash);
  for (const x of [4.25, 9.48]) light(f, p, x, 7.13, 2.9, 5.4, sash);
  p.box(15.27, 3.79, 0.131, 9.73, 10.11, 0.27, 0x958f82);
  p.box(17.35, 4.51, 0.213, 3.07, 8.15, 0.14, ivory);
  p.box(17.35, 4.67, 0.29, 2.81, 7.89, 0.07, 0x706154);
  light(f, p, 17.35, 7.81, 2.54, 4.67, { kind: 4, z: 0.381, frame: white, rows: 2 });
  p.box(17.35, 4.6, 0.322, 2.86, 2.9, 0.14, ivory);
  for (let i = 0; i < 8; i++)
    p.box(16.35, 0.55 * i, 1.82 - 0.174 * i, 7.72, 0.59, 3.67 - 0.348 * i, i % 2 ? 0x9c5544 : 0x854d3d);
  for (const x of [10.53, 20.17]) {
    p.column(x, 4.23, 1.16, 0.51, 9.37, white);
    for (const y of [4.08, 13.41]) p.box(x, y, 1.16, 0.8, 0.41, 0.81, cream);
  }
  balcony(f, p, 15.27, 14.19, 10.78, 1.83, cream, 6);
  band(f, p, 0, 4.4, 0.078, 0x908779);
  letters(f, p, 17.29, 12.73, 0.39, 3.14, 0.69, "1525", bronze, cream);
  return true;
}

function inn(f, p) {
  const { w, h, base } = f;
  if (!facing(f, 190, 45)) return;
  const frame = 0xdecfba;
  if (f.front) {
    // The porch is a closed solid in Walk. Set back its dark fields
    // behind the columns, with a shallow skirt over the landing.
    band(f, p, 0, 4.26, 0.11, 0x663434);
    p.box(w / 2, 4.24, 0.063, w - 0.12, h - 4.62, 0.131, 0x442a29);
    light(f, p, 5.01, 5.07, 4.61, 7.96, { kind: 4, frame: bronze, cols: 2, z: 0.281 });
    light(f, p, 12.84, 7.37, 3.83, 5.41, { ...sash, z: 0.32 });
    band(f, p, h - 0.74, 0.7, 1.23, burgundy);
    band(f, p, h - 0.16, 0.17, 1.46, cream);
    for (const x of [0.54, 8.76, w - 0.62]) {
      p.column(x, 4.38, 0.82, 0.65, 10.11, frame);
      for (const j of [4.16, 14.1]) p.box(x, j, 0.83, 0.91, 0.44, 0.98, cream);
    }
    balcony(f, p, 12.72, 4.24, 8.17, 1.11, frame, 5);
    for (let i = 0; i < 8; i++) p.box(4.71, 0.51 * i, 1.86 - 0.171 * i, 7.27, 0.57, 3.78 - 0.342 * i, 0x823a35);
    awning(f, p, 4.79, 8.32, 11.37, pine, 4.29);
    p.box(4.79, 10.6, 4.66, 8.34, 0.77, 0.18, pine);
    letters(f, p, 4.79, 10.72, 4.768, 7.93, 0.56, "A Friendly Inn", cream);
    return true;
  }
  if (h < 16) {
    if (!base && w > 5) {
      light(f, p, w / 2, 4.98, w - 1.73, 6.12, { kind: 4, frame: bronze });
      awning(f, p, w / 2, w - 0.08, 10.71, pine, 3.43);
    }
    return true;
  }
  const tower = facing(f, 190) && !base && w < 6;
  const wing = facing(f, 190) && !base && w > 7;
  const pair = base > 15 && w > 8;
  const opt = { ...sash, frame, sill: frame, cols: pair ? 2 : 1 };
  band(f, p, 33.5 - base, 0.32, 0.41, 0x622d2b);
  if (f.fine) for (const dx of [0.19, w - 0.19]) p.box(dx, 15.55 - base, 0.13, 0.26, 17.93, 0.28, 0x672724);
  const x = wing ? 4.91 : tower ? 2.92 : w / 2;
  const a = pair ? 4.61 : tower ? 3.22 : w < 4 ? 2.13 : wing ? 2.34 : 3.14;
  for (const y of [18.05, 27.62]) light(f, p, x, y - base, a, 5.19, opt);
  for (const y of [16.29, 25.73, 33.92]) if (y > base) band(f, p, y - base, 0.16, 0.36, burgundy);
  if (wing) {
    // The gable crosses the vertical split over the porch. Both runs
    // coincide at the spring, so one pair of rakes can join at the peak.
    for (const end of [-4.39, w]) {
      rail(p, end, 34.08, 1.07, 38.63, 0.27, 0.31, 0.77, burgundy);
      rail(p, end, 33.88, 1.07, 38.43, 0.17, 0.117, 0.51, biscuit);
    }
    if (f.fine) {
      for (const dx of [-1.31, -0.67, 0, 0.67, 1.31]) {
        const height = 2.36 - Math.abs(dx) * 0.91;
        p.box(1.07 + dx, 34.59, 0.18, 0.37, height, 0.16, 0x562729);
        p.box(1.07 + dx, 34.86, 0.286, 0.085, height - 0.43, 0.079, biscuit);
      }
    }
    light(f, p, 3.24, 8.62, 4.41, 4.77, { ...sash, frame });
    awning(f, p, 3.24, 5.88, 12.63, pine, 2.94);
    letters(f, p, 3.24, 12.22, 3.35, 3.01, 0.38, "1673", cream);
  } else if (!base) light(f, p, w / 2, 8.44, Math.min(3.21, w - 1.12), 4.81, opt);
  return true;
}
