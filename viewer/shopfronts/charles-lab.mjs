// 534-1 is indexed at 117 Sixth. The red canopy belongs to the long,
// lower street wall. The steps rise into the taller east wing instead.
import { signature } from "../homes/roof-levels.mjs";
import { ground } from "../neighborhood-east-joinery.mjs";
import { pivot } from "../neighborhood-joinery.mjs";
import { rail } from "../district-stonework.mjs";
import { facing, letters, light } from "./joinery.mjs";
import { lamp, roofAt, shrub, surface, shutter } from "./shed-parts.mjs";
import { arcade, wallSections } from "./arcade.mjs";

const buff = 0xd6cbb1,
  biscuit = 0xe1d5bd,
  stone = 0xa49379,
  cement = 0xb3b0a9,
  iron = 0x454447,
  charcoal = 0x343638,
  stainless = 0xa6aba8,
  flash = 0xc7c9c3,
  porcelain = 0xf0eee5;

export const charlesLab = {
  14907: {
    address: "320 Charles St",
    bearing: 9.39,
    frontWidth: 370.91,
    groundSection: true,
    kind: "stucco",
    tone: buff,
    roof: 0x686766,
    floors: 2,
    upper: true,
    seams: true,
    requiresTerrain: true,
    displayShape: measured,
    paint: exterior,
    exteriorNote:
      "Two property views show the red canopy on Charles and the offset stair and continuous window band facing Sixth. Mapped approaches and the 2021 laser scan guide their heights, the roofs and the mounting levels of 22 surveyed fixtures. Ramp grades, concealed openings and finishes are estimates. This shows the older lab.",
  },
};

const east = 31.83,
  spine = 29.76,
  south = 32.38,
  low = 19.55,
  court = 19.14,
  service = 25.86;

// Heights above Walk’s seated base, in feet. Index the source planes by
// their elevations in hundredths. Carry the feet of the mechanical rooms
// along with each plate. The small gabled enclosure keeps its own levels.
const plates = {
  2199: low,
  2243: court,
  3074: service,
  3161: 29.02,
  3249: 28.98,
  3380: spine,
  3468: 30.31,
  3730: 33.43,
  3818: 35.43,
  4080: 37.74,
  4124: 37.84,
  4211: 39.2,
  4343: 40.22,
  4561: 43.65,
  4649: 43.44,
  4693: 43.53,
  4736: 44.77,
  4824: 45.73,
  5174: 49.7,
};

// City fan or housing ID → [support, lid]. Keep the archived footprints.
// Several lids already agreed with the laser despite a high support.
const commercialMounts = {
  2052: [spine, 34.74],
  2053: [spine, 34.74],
  2054: [spine, 35.76],
  2055: [spine, 35.76],
  2056: [spine, 35.76],
  2058: [spine, 35.76],
  2057: [south, 43.1],
  2059: [south, 43.1],
  2060: [south, 43.1],
  2061: [south, 43.1],
  2063: [spine, 35.4],
  5631: [court, 22.24],
  5633: [east, 37.03],
  5635: [service, 29.92],
  5639: [east, 37.03],
  5643: [spine, 35.23],
  5645: [spine, 35.23],
  5646: [spine, 38.41],
  5647: [spine, 36.43],
  5648: [spine, 36.43],
  5649: [spine, 35.91],
  5651: [spine, 35.91],
};

function measured(shape, size) {
  if (signature(shape) !== 2370205794) return shape;
  const v = [...shape.vertices],
    index = [];
  for (let i = 2; i < v.length; i += 3) {
    const level = plates[Math.round((v[i] - size.base) * 100)];
    if (level !== undefined) v[i] = size.base + level;
  }
  for (const i of [157, 212, 214, 215, 219]) v[3 * i + 2] = size.base + east;
  for (const i of [198, 200, 201, 206]) v[3 * i + 2] = size.base + south;
  // The tile spans the east wing, central roof and raised south return
  // with one flat polygon. Break the nine triangles between them so the
  // transitions clear the fan curbs. No change to the outside plan.
  const split = new Set([294, 295, 301, 302, 303, 306, 308, 309, 310]);
  for (let i = 0; i < shape.index.length; i += 3)
    if (!split.has(i / 3)) index.push(shape.index[i], shape.index[i + 1], shape.index[i + 2]);
  const x = v[226 * 3],
    y = v[226 * 3 + 1],
    dx = v[224 * 3] - x,
    dy = v[224 * 3 + 1] - y,
    w = Math.hypot(dx, dy),
    u = dx / w,
    t = dy / w;
  function point(along, back, height) {
    const id = v.length / 3;
    v.push(x + u * along - t * back, y + t * along + u * back, size.base + height);
    return id;
  }
  const p = point(7.2, 77, spine),
    a = point(26, 92, spine),
    b = point(101, 92, spine),
    c = point(35, 100, south),
    d = point(92.85, 100, south),
    e = point(110, 110, spine);
  index.push(157, 159, p, 159, 162, p, p, 208, 210, p, 210, 212, p, 212, 157);
  index.push(p, 162, a, 162, 168, a, a, 168, b, 168, 170, b, 170, 192, b);
  index.push(b, 192, e, 192, 198, e, b, e, 198, b, 198, d);
  index.push(a, b, d, a, d, c, c, d, 198, c, 198, 206, a, c, 206, a, 206, 208, a, 208, p);
  return { ...shape, vertices: new Float32Array(v), index: new Uint32Array(index), commercialMounts };
}

// Looking down on the roof in the Charles frame. Plan depths increase
// towards the yard here. Both overhead views retain the two enclosures,
// fan banks, duct elbows and a higher block directly over the red canopy.
function equipment(f, p) {
  const at = roofAt(f);
  if (Math.abs(at(145, 71) - spine) > 0.002 || Math.abs(at(51, 85) - 43.53) > 0.002) return;
  const dark = 0x606263,
    deck = 0x79797a,
    duct = 0xd3d1c6,
    grille = 0x777773;

  // The stair enclosure projects forward of the upper wall in the tile.
  p.box(329.33, low - 0.05, -27.65, 19.01, 30.91 - low + 0.05, 23.97, buff);
  p.box(329.33, 30.88, -27.65, 19.37, 0.27, 24.25, flash);
  p.box(329.33, 31.125, -27.65, 18.42, 0.08, 23.22, dark);
  // Four sides of the shallow reveal around its upper grille.
  p.box(329.78, 26.8, -15.608, 16.7, 2.68, 0.19, stone);
  p.box(329.78, 27.01, -15.515, 16.25, 2.19, 0.14, grille);
  if (f.fine)
    for (let i = 0; i < 7; i++) p.box(329.78, 27.08 + i * 0.314, -15.415, 16.23, 0.112, 0.117, stainless);

  // These raised platforms surround the feet of the archived fittings.
  // They also carry two banks already present as solids in the tile.
  function pad(x1, x2, y1, y2, z) {
    p.box((x1 + x2) / 2, spine - 0.052, -(y1 + y2) / 2, x2 - x1, z - spine + 0.052, y2 - y1, deck);
  }
  pad(21.27, 97.69, 61.5, 94.85, 35.27);
  pad(33.68, 93.48, 94.8, 109.45, 35.24);
  pad(250.13, 296.16, 104.53, 165.35, 32.46);
  pad(296.14, 321.21, 120.33, 159.92, 32.43);

  function screen(x1, y1, x2, y2, top) {
    const dx = x2 - x1,
      dy = y2 - y1,
      length = Math.hypot(dx, dy);
    const q = pivot(p, x1, -y1, Math.atan2(dy, dx));
    q.box(length / 2, spine - 0.03, 0, length + 0.25, top - spine, 0.71, grille);
    q.box(length / 2, top - 0.21, 0, length + 0.62, 0.21, 1.04, duct);
    if (!f.fine) return;
    const n = Math.max(1, Math.round(length / 9));
    for (let i = 0; i <= n; i++)
      q.box((i * length) / n, spine - 0.05, 0, 0.19, top - spine - 0.14, 0.98, stainless);
  }
  screen(21.34, 61.1, 97.82, 61.44, 43.78);
  screen(21.34, 61.1, 21.43, 109.92, 43.74);
  screen(21.43, 109.92, 27.03, 109.96, 43.71);
  screen(279.61, 103.56, 325.95, 103.82, 41.78);
  screen(325.95, 103.82, 326.12, 132.75, 41.74);
  screen(326.12, 132.75, 321.94, 132.7, 41.79);
  screen(321.94, 132.7, 321.88, 159.98, 41.78);

  // Low metal covers, a transverse plenum and the two returns behind it.
  function cover(x, y, w, d, h, level, paint = stainless) {
    p.box(x, level - 0.04, -y, w - 0.2, h - level - 0.08, d - 0.2, grille);
    p.box(x, h - 0.27, -y, w, 0.27, d, paint);
  }
  cover(270.78, 162.98, 40.11, 5.08, 36.76, 32.46, duct);
  cover(302.39, 147.89, 22.34, 5.31, 39.51, 32.43, iron);
  cover(293.86, 155.31, 4.49, 9.78, 39.45, 32.43);
  cover(294.94, 141.45, 6.38, 7.43, 39.45, 32.46);
  cover(311.64, 139.04, 4.12, 11.96, 39.49, 32.43);
  cover(286.79, 154.81, 4.72, 9.18, 39.12, 32.46);
  // The white case is present in 2023 and 2026. The 2021 roof is
  // exposed here. Estimate its height from the adjoining housings.
  cover(311.31, 113.29, 26.54, 10.34, 36.39, spine, flash);
  screen(297.6, 121, 325.59, 121.19, 41.68);
  cover(29.45, 99.68, 5.19, 10.18, 42.03, spine, flash);
  cover(41.43, 99.77, 8.96, 9.51, 38, 35.24, stainless);
  // The end of the high run falls between the two pairs of fans.
  cover(56.16, 110.8, 58.85, 3.16, 46.34, spine, flash);
  cover(89.07, 110.64, 7.01, 4.49, 44.31, spine, flash);
  cover(101.01, 110.55, 16.95, 4.2, 49.61, spine, duct);
  cover(116.75, 111.05, 14.63, 3.66, 47.6, spine, flash);
  cover(111.97, 106.42, 15.85, 3.27, 41.76, spine, grille);
  cover(174.21, 109.05, 21.1, 2.97, 38.42, spine, flash);
  // The long mechanical room extends past the lower terrace. Its
  // east cladding reaches the edge visible just beside the risers.
  cover(95.37, 143.97, 1.68, 38.05, 39.19, service, duct);
  cover(103.56, 123.21, 5.43, 3.39, 39.14, service, duct);
  cover(87.32, 116.63, 6.63, 5.53, 41.06, south);
  cover(97.02, 12.57, 3.83, 12.1, 25.32, low);
  cover(97.44, 26.7, 3.1, 5.16, 25.27, low);
  cover(34.35, 130.49, 1.31, 30.38, 32.96, court);
  cover(154.48, 61.77, 12.15, 3.94, 37.72, spine);
  cover(170.74, 61.09, 10.4, 2.94, 37.64, spine);
  // Slim casings over the central ridge and the large dogleg on the west.
  p.box(157.19, 37.81, -54.32, 38.61, 0.11, 10.56, duct);
  p.box(103.48, 44.73, -83.24, 11.15, 0.15, 39.8, duct);
  p.box(267.51, 49.65, -128.17, 6.83, 0.12, 33.35, duct);
  cover(267.11, 148.39, 19.28, 8.87, 49.8, 43.65, duct);
  p.box(257.5, 49.65, -107.82, 11.04, 0.117, 5.69, duct);

  // Read the top of each bank separately. A blank panel interrupts
  // the north pair. Leave that gap, including at orbit distance.
  function bank(start, y, z, count, pitch, yaw) {
    const q = pivot(p, start, -y, yaw),
      w = count * pitch;
    q.box(0, z - 0.038, 0, w + 0.18, 0.145, 6.63, duct);
    for (const side of [-1, 1]) {
      if (!f.fine) {
        q.box(0, z + 0.1, side * 1.58, w - 0.37, 0.104, 1.86, dark);
        continue;
      }
      for (let i = 0; i < count; i++) {
        const x = (i - (count - 1) / 2) * pitch;
        q.column(x, z + 0.088, side * 1.58, 2.43, 0.19, dark);
        q.column(x, z + 0.245, side * 1.58, 0.68, 0.102, stainless);
      }
    }
  }
  bank(62.7, 70.47, 43.44, 14, 3.13, 0.0106);
  bank(50.37, 85.81, 43.53, 7, 2.94, 0.007);
  bank(75.1, 85.99, 43.53, 5, 3.03, 0.007);
  bank(306.36, 127.33, 40.22, 9, 3.03, 0.006);

  highWork(f, p);

  // The thin ties at the back of the service roof turn at the risers.
  if (f.fine) {
    for (const x of [121, 137.7, 157.7, 178.66, 199.45])
      p.column(x, service - 0.05, -144.1, 0.62, 0.97, grille);
    p.box(161.14, 26.61, -144.1, 81.49, 0.47, 1.36, flash);
    p.box(120.92, service, -138.33, 1.3, 1.104, 10.69, flash);
    p.box(200.99, service, -135.97, 1.46, 1.104, 15.29, flash);
    p.box(76.24, south - 0.02, -144.8, 32.4, 1.76, 2.02, flash);
    p.box(59.71, south - 0.02, -140.09, 2.08, 1.71, 11.61, flash);
  }
}

const berry = 0x753035,
  red = 0x843635,
  redMetal = 0x9f4940,
  glassTrim = 0x302e2c,
  spandrel = 0x71685b,
  charcoalBrick = 0x463938,
  doorSill = 1.61,
  entry = 324.81;

// Roof runs from the overhead views and the developer aerial. The
// thin returns on several photographed stacks are classified as high
// vegetation. Use their plan positions only where both views agree.
// Heights at the open ends are estimates from the oblique photograph.
function highWork(f, p) {
  const pipe = 0x34363b,
    silver = 0xb1bac1,
    collar = 0x747c83;
  for (const [x, y, foot, top, width] of [
    [26.8, 78.53, 35.27, 57.6, 1.56],
    [68.94, 98.32, 35.24, 58.03, 2.09],
    [89.08, 98.87, 35.24, 58.07, 2.06],
    [43.15, 125.13, south, 57.6, 2.19],
    [61.16, 124.55, south, 57.55, 2.09],
    [298.69, 139.21, 32.43, 57.26, 1.92],
    [301.74, 139.68, 32.43, 57.2, 1.89],
    [306.78, 139.72, 32.43, 57.29, 2.17],
  ]) {
    const rise = top - foot;
    p.column(x, foot - 0.04, -y, width * 1.35, 0.28 * rise, collar);
    p.column(x, foot + 0.23 * rise, -y, width, 0.77 * rise, silver);
    p.column(x, top - 0.23, -y, width * 1.09, 0.27, collar);
    p.column(x, top + 0.035, -y, width * 0.86, 0.061, charcoal);
    if (f.fine)
      for (const y0 of [0.29, 0.52, 0.78]) p.column(x, foot + y0 * rise, -y, width + 0.1, 0.18, collar);
  }
  // Runs turn independently into the two corrugated housings. Model
  // the elbow and support piers, leaving daylight beneath the longer
  // spans. The narrow upper cross run goes between fixtures 5643–51.
  function run(top, w, h, points) {
    for (let i = 1; i < points.length; i++) {
      const [a, b] = points[i - 1],
        [c, d] = points[i];
      const length = Math.hypot(c - a, d - b);
      const q = pivot(p, a, -b, Math.atan2(d - b, c - a));
      q.box(length / 2, top - h, 0, length + 0.08, h, w, pipe);
      if (i < points.length - 1) q.column(length, top - h - 0.03, 0, w * 1.045, h + 0.058, pipe);
      if (length > 11) {
        const count = Math.ceil(length / 18);
        for (let j = 0; j < count; j++) {
          const x = (length * (j + 0.5)) / count;
          q.box(x, spine - 0.03, 0, 0.39, top - h - spine + 0.09, w * 0.82, iron);
          if (f.fine) q.box(x, top - h - 0.074, 0, 0.166, h + 0.135, w + 0.143, grilleColor);
        }
      }
    }
  }
  run(37.7, 3.41, 3.58, [
    [204.59, 112.74],
    [204.39, 48.71],
    [180.63, 48.6],
    [176.4, 52.8],
  ]);
  run(36.47, 3.08, 3.34, [
    [177, 57.5],
    [185.59, 57.48],
    [185.53, 71.35],
    [128.81, 71.12],
    [128.87, 54.11],
    [137.13, 54.14],
  ]);
  run(34.38, 2.81, 2.69, [
    [219.07, 108.81],
    [219.18, 54.21],
    [212.35, 54.19],
    [212.42, 47.14],
    [206.1, 47.19],
  ]);
  run(37.54, 3.16, 3.09, [
    [123.71, 109.33],
    [164.02, 109.49],
  ]);
  run(38.29, 3.2, 3.37, [
    [184.28, 109.57],
    [201.2, 109.54],
    [204.59, 112.55],
  ]);
  run(34.08, 2.73, 3.06, [
    [21.45, 48.18],
    [107.82, 48.32],
    [111.84, 52.66],
    [111.81, 97.23],
    [108.44, 100.1],
  ]);
  run(36.52, 3.44, 3.12, [
    [97.68, 63.51],
    [112.72, 55.95],
    [118.3, 55.98],
    [124.95, 49.2],
    [136.92, 49.28],
  ]);
  run(34.56, 1.44, 1.73, [
    [122.4, 84.38],
    [160.04, 84.41],
    [179.47, 103.77],
  ]);
}

// Return each jamb and the head to the inset panel.
function reveal(p, l, r, top, inset, tone) {
  for (const x of [l, r]) p.box(x, 0, -inset / 2, 0.109, top, inset + 0.09, tone);
  p.box((l + r) / 2, top - 0.08, -inset / 2, r - l, 0.09, inset + 0.03, stone);
}

function charles(f, p) {
  const l = 321.68,
    r = 327.94;
  f.recess = arcade(f, 10.46, [
    [-Infinity, 58.89, 0],
    [58.89, 68.52, 1.47, 12.92],
    [68.52, l, 0],
    [l, r, 1.12],
    [r, Infinity, 0],
  ]);
  for (const [x, X] of [
    [0, 58.89],
    [68.52, l],
    [r, f.w],
  ]) {
    p.box((x + X) / 2, 0, 0.046, X - x, 1.53, 0.126, cement);
    if (f.fine) p.box((x + X) / 2, 3.58, 0.031, X - x, 0.041, 0.064, stone);
  }
  p.box(f.w / 2, low - 0.17, 0.06, f.w + 0.22, 0.33, 0.58, stainless);
  p.box(f.w / 2, low + 0.12, -0.44, f.w, 0.15, 1.55, flash);
  reveal(p, 58.89, 68.52, 12.92, 1.47, stone);
  const pavement = ground(f, 63.6);
  shutter(f, p, 63.71, 9.29, pavement + 0.13, 12.54, 0x77716b, iron, -1.19);
  surface(
    f,
    p,
    [
      [58.89, -1.44],
      [68.52, -1.44],
      [68.83, 8.34],
      [58.66, 8.34],
    ],
    0xbb9b83,
  );

  // The small single lights give way to wider industrial pairs and
  // a taller group at the lobby. The middle bay behind the tree is
  // inferred from the repeated spacing of the four clear bays.
  const pane = (x, w, b, t, cols = 1, split = 0.48) =>
    light(f, p, x, b, w, t - b, {
      cols,
      rows: 2,
      kind: 1,
      split,
      frame: glassTrim,
      z: 0.139,
      bar: 0.104,
      seed: (x * 0.41) % 1,
    });
  for (const [x, w] of [
    [11.35, 3.83],
    [19.66, 7.26],
    [30.57, 7.63],
    [42.87, 7.42],
    [50.27, 3.55],
  ])
    pane(x, w, 6.45, 13.21, w > 5 ? 2 : 1);
  for (const x of [87.76, 96.31, 104.78]) pane(x, 3.85, 7.5, 12.83);
  for (const x of [124.54, 146.68, 168.87, 191.12, 213.14, 235.24, 257.36]) pane(x, 11.76, 6.79, 12.71, 3);
  pane(269.87, 3.63, 3.64, 11.43);
  pane(280.48, 12.69, 3.61, 11.66, 3);
  pane(290.98, 3.77, 3.55, 11.55);
  for (const x of [304.05, 310.96]) pane(x, 3.87, 3.57, 9.91, 1, 0.39);
  pane(332.79, 7.82, 3.42, 9.84, 2, 0.36);
  pane(341.71, 3.86, 3.32, 9.79, 1, 0.37);
  pane(348.85, 4.04, 3.26, 9.65, 1, 0.38);
  pane(360.94, 7.92, 3.16, 9.45, 2, 0.38);
  if (f.fine) {
    for (const x of [304.05, 310.96, 332.79, 341.71, 348.85, 360.94]) {
      const w = [332.79, 360.94].includes(x) ? 7.93 : 3.95;
      p.box(x, x > 340 ? 3.1 : 3.31, 0.185, w + 0.18, 0.16, 0.3, iron);
    }
    // Two dark wall packs flanking the address, each crossed diagonally.
    for (const x of [314.31, 354.09, 367.6]) {
      p.box(x, 8.38, 0.16, 0.81, 1.03, 0.36, iron);
      p.box(x, 8.48, 0.361, 0.61, 0.82, 0.09, porcelain);
      rail(p, x - 0.3, 9.31, x + 0.3, 8.52, 0.427, 0.089, 0.068, iron);
    }
    for (const x of [21.5, 36.5, 75, 116.8, 139.73, 183.8, 206, 227.8, 251, 298.5, 328.87, 353.7])
      p.box(x, 1.55, 0.029, 0.043, 17.84, 0.071, stone);
  }
  reveal(p, l, r, 10.46, 1.12, buff);
  for (const x of [entry - 1.384, entry + 1.384]) {
    light(f, p, x, doorSill + 0.81, 2.531, 6.21, {
      z: -0.974,
      frame: berry,
      kind: 3,
      rows: 2,
      split: 0.31,
      bar: 0.14,
    });
    p.box(x, doorSill + 0.078, -0.985, 2.82, 0.74, 0.246, berry);
    p.box(x, doorSill + 0.065, -0.841, 2.71, 0.22, 0.077, stainless);
  }
  light(f, p, entry, 8.94, 5.32, 0.96, { frame: berry, cols: 2, z: -0.97 });
  for (const x of [entry - 2.73, entry, entry + 2.73]) p.box(x, doorSill, -0.91, 0.186, 8.52, 0.21, berry);
  p.box(entry, 8.603, -0.943, 5.48, 0.31, 0.25, berry);
  p.box(entry, doorSill - 0.055, -0.81, 6.14, 0.115, 0.67, stainless);
  if (f.fine) {
    for (const x of [entry - 0.33, entry + 0.33]) {
      p.column(x, 4.38, -0.628, 0.083, 1.17, stainless);
      for (const y of [4.47, 5.44]) p.box(x, y, -0.754, 0.081, 0.086, 0.345, stainless);
    }
    p.box(321.77, 5.27, -0.51, 0.217, 1.26, 0.68, iron);
    p.box(321.91, 5.62, -0.51, 0.131, 0.29, 0.39, 0xb9482d);
    p.box(entry, 10.286, -0.53, 0.54, 0.091, 0.43, porcelain);
  }
  for (const x of [323.71, 329.01, 334.46]) {
    p.box(x, 11.33, 0.49, 4.19, 0.29, 1.09, charcoal);
    if (f.fine) for (const j of [-1.48, 1.48]) p.box(x + j, 11.36, 0.198, 0.13, 0.44, 0.48, iron);
  }
  ramp(f, p);
  canopy(f, p);
  if (f.fine)
    for (const [x, w] of [
      [5.7, 3.7],
      [17.34, 3.33],
      [31.55, 3.26],
      [44.32, 3.44],
      [97.54, 3.3],
      [104.88, 2.8],
      [113.54, 3.21],
      [200.57, 2.6],
      [298.83, 2.1],
      [306.7, 1.98],
      [353.71, 2.45],
    ])
      shrub(f, p, x, 2.06, w);
}

// A level landing inside the two tall posts, then one continuous
// incline down to the local sidewalk. The rear rail starts past the door.
function ramp(f, p) {
  const start = 328.42,
    end = 342.63,
    toe = ground(f, end, 3.05) + 0.047,
    edge = 5.61,
    inner = 0.48,
    shade = 0x9e9990;
  p.box(324.33, 0, 2.288, 8.18, doorSill, 6.84, cement);
  p.box(320.47, 0, 0.243, 0.45, doorSill, 0.52, cement);
  const top = p.object ?? p.form;
  top(
    [
      [start, doorSill, inner],
      [start, doorSill, edge],
      [end, toe, edge],
      [end, toe, inner],
    ],
    0,
    cement,
    "plan",
  );
  for (const d of [edge, inner]) {
    top(
      [
        [start, doorSill, d],
        [end, toe, d],
        [end, -0.44, d],
        [start, -0.44, d],
      ],
      0,
      shade,
    );
    const z = d === edge ? 5.44 : 0.67;
    for (const y of [1.34, 2.93]) rail(p, start, doorSill + y, end, toe + y, z, 0.106, 0.127, berry);
    for (let j = 0; j <= 5; j++)
      p.box(
        start + ((end - start) * j) / 5,
        doorSill + ((toe - doorSill) * j) / 5 - 0.07,
        z,
        0.117,
        3.05,
        0.122,
        berry,
      );
  }
  for (const y of [1.34, 2.93]) {
    p.box(324.46, doorSill + y - 0.097, 5.44, 8, 0.097, 0.109, berry);
    p.box(320.52, doorSill + y - 0.097, 2.83, 0.113, 0.097, 5.35, berry);
  }
  for (const x of [320.52, 324.49]) p.box(x, doorSill - 0.055, 5.44, 0.128, 3.02, 0.132, berry);
  for (const z of [0.23, 2.88]) p.box(320.52, doorSill - 0.055, z, 0.124, 3.02, 0.124, berry);
}

// Six independent sloping panels. The outer pair is clear in the
// frontal photograph. The other four have diffusing glass.
function canopy(f, p) {
  const left = 319.66,
    right = 337.65,
    front = 5.77,
    slope = Math.atan2(4.62, front),
    len = Math.hypot(4.62, front);
  const axis = pivot(p, left, 0, -Math.PI / 2);
  for (const x of [320.42, 336.91]) {
    const floor = x < entry ? doorSill : ground(f, x, front) - 0.09;
    p.box(x, floor, front - 0.12, 0.391, 11.62 - floor, 0.398, berry);
    p.box(x, floor - 0.16, front - 0.12, 0.56, 0.33, 0.52, iron);
  }
  const cuts = [0, 3.78, 4.83, 9.01, 13.14, 14.11, 17.99];
  for (const [j, x] of cuts.entries()) {
    axis.box(front / 2, 13.83, -x, len, 0.227, 0.18, j % 3 === 0 ? red : redMetal, -slope);
    if (!j) continue;
    const a = left + cuts[j - 1] + 0.074,
      b = left + x - 0.074;
    p.form(
      [
        [a, 16.25, 0.055],
        [b, 16.25, 0.055],
        [b, 11.714, 5.702],
        [a, 11.714, 5.702],
      ],
      0,
      [1, 6].includes(j) ? 0x7b8e99 : 0xb7cbce,
      "plan",
    );
  }
  p.box((left + right) / 2, 15.91, 0.138, right - left + 0.14, 0.61, 0.36, berry);
  p.box((left + right) / 2, 10.86, front - 0.094, right - left + 0.28, 0.866, 0.526, red);
  if (f.fine) {
    p.box((left + right) / 2, 11.694, front + 0.013, right - left + 0.38, 0.18, 0.52, redMetal);
    p.box((left + right) / 2, 10.827, front + 0.014, right - left + 0.3, 0.077, 0.451, berry);
    for (const x of [left + 0.21, right - 0.21]) p.box(x, 11.48, 2.957, 0.114, 0.22, 5.62, berry);
  }
  letters(f, p, 323.05, 11.32, 6.069, 5.81, 0.583, "320 Charles Street", porcelain);
}
// Sixth Street faces the parking court. The tan upper storey projects
// a little more than a foot past the survey wall. The lower brickwork
// sits farther back than the glass lobby between its two returns.
const landing = 4.44,
  lobby = 0.96,
  soffit = 15.67;
function sixth(f, p) {
  const left = 30.21,
    right = 60.16,
    brick = 5.49;
  f.recess = (face) => {
    const base = face[2].district;
    const shade = base && { ...base, color: base.color.clone().setHex(charcoalBrick) };
    return wallSections(f, [
      [-Infinity, Infinity, soffit, Infinity, 0],
      [-Infinity, left, -Infinity, soffit, brick, shade],
      [left, right, -Infinity, soffit, lobby, shade],
      [right, Infinity, -Infinity, soffit, brick, shade],
    ])(face);
  };
  p.box(f.w / 2, soffit, 0.58, f.w, east - soffit, 1.25, biscuit);
  p.box(f.w / 2, east - 0.14, 0.67, f.w + 0.34, 0.37, 1.66, flash);
  p.box(f.w / 2, soffit - 0.16, -2.12, f.w, 0.171, 6.69, 0x29272a);
  for (const x of [left, right]) {
    p.box(x, 0, -(lobby + brick) / 2, 0.21, soffit - 0.15, brick - lobby + 0.23, iron);
    // Dark return glazing under the cantilever.
    if (f.fine) {
      p.box(x + (x === left ? -0.11 : 0.11), 5.26, -3.29, 0.09, 9.64, 4.18, 0x273238);
      for (const d of [-1.14, -3.34, -5.38]) p.box(x, 4.99, d, 0.39, 10.54, 0.15, charcoal);
      for (const y of [6.06, 10.65, 13.96]) p.box(x, y, -3.27, 0.39, 0.16, 4.21, iron);
    }
  }
  for (const x of [0.066, f.w - 0.066])
    p.box(x, 0, -brick / 2, 0.139, soffit - 0.14, brick + 0.03, charcoalBrick);
  // The long band starts with a narrow sidelight. The last two
  // panes disappear into the perspective of the yard photograph.
  const stile = [
    0.24,
    1.38,
    6.43,
    11.48,
    16.52,
    21.51,
    26.46,
    31.41,
    36.51,
    41.57,
    46.55,
    51.51,
    56.37,
    61.28,
    66.3,
    71.22,
    76.13,
    81.03,
    86.03,
    90.89,
    f.w - 0.22,
  ];
  for (let j = 1; j < stile.length; j++) {
    const a = stile[j - 1],
      b = stile[j];
    p.glass((a + b) / 2, 21.02, 1.281, b - a - 0.124, 6.78, 1, (0.074 + 0.378 * j) % 1);
  }
  for (const x of stile) p.box(x, 20.88, 1.29, 0.133, 7.05, 0.209, iron);
  for (const y of [20.83, 27.79]) p.box(f.w / 2, y, 1.198, f.w - 0.32, 0.19, 0.438, iron);
  if (f.fine) {
    for (const j of [1, 5, 9, 13, 17, 19]) {
      const x = stile[j];
      for (const [y, h] of [
        [soffit, 5.16],
        [28, 3.7],
      ])
        p.box(x, y, 1.213, 0.059, h, 0.039, stone);
    }
    for (const x of [8.67, 19.71, 35.11, 42.96, 50.86, 58.61, 71.42, 82.31])
      p.box(x, soffit - 0.209, -0.06, 0.58, 0.068, 0.58, porcelain);
  }
  // Pair of doors with sidelights. A second, shallower course of
  // transoms follows the entire vestibule above the name panel.
  const grid = [left + 0.14, 34.91, 39.49, 43.81, 46.85, 50.01, 53.17, 56.37, right - 0.14];
  const z = -lobby + 0.133;
  for (let j = 1; j < grid.length; j++) {
    const a = grid[j - 1],
      b = grid[j],
      x = (a + b) / 2,
      door = j === 5 || j === 6;
    const y = landing + (door ? 0.81 : 0.53);
    p.glass(x, y, z, b - a - 0.146, 11.93 - y, door ? 3 : 1, (0.22 + j * 0.42) % 1);
    if (door) {
      p.box(x, landing + 0.039, z - 0.055, b - a, 0.79, 0.18, iron);
      p.box(x, landing + 0.054, z + 0.051, b - a - 0.18, 0.283, 0.081, stainless);
      p.box(x, 7.26, z + 0.05, b - a - 0.09, 0.146, 0.17, iron);
      if (f.fine) {
        p.column(50.01 + (j === 5 ? -0.283 : 0.283), 6.91, z + 0.28, 0.102, 1.54, stainless);
        for (const h of [7.03, 8.39])
          p.box(50.01 + (j === 5 ? -0.283 : 0.283), h, z + 0.17, 0.087, 0.082, 0.27, stainless);
      }
    }
    // Over the two doors the address occupies the whole panel.
    if (!door) p.glass(x, 12.134, z, b - a - 0.146, 1.583, 1, (0.11 + 0.38 * j) % 1);
    p.glass(x, 13.918, z, b - a - 0.146, 1.27, 1, (0.16 + 0.24 * j) % 1);
  }
  for (const x of grid) p.box(x, landing, z + 0.014, 0.153, 10.91, 0.22, charcoal);
  for (const y of [11.91, 13.714, 15.18]) p.box(45.18, y, z + 0.038, 29.74, 0.206, 0.236, charcoal);
  p.box(50.01, 12.071, z + 0.164, 6.32, 1.716, 0.21, porcelain);
  letters(f, p, 50.01, 12.916, z + 0.291, 5.86, 1.02, "320 CHARLES", iron);
  for (const [x, text, w] of [
    [45.33, "Sixth Street", 2.62],
    [54.77, "320 Charles", 2.76],
  ]) {
    letters(f, p, x, 9.07, z + 0.061, w, 0.591, text, porcelain);
    letters(f, p, x, 8.44, z + 0.061, w - 0.34, 0.502, x < 50 ? "Entrance" : "Street", porcelain);
  }
  stairs(f, p);
  // Two retaining beds leave the mapped flight and its landing clear.
  for (const [l, r] of [
    [0.61, 41.89],
    [60.32, f.w - 0.65],
  ]) {
    p.box((l + r) / 2, 0, 0.62, r - l, 3.19, 8.86, stone);
    p.box((l + r) / 2, 3.14, 0.62, r - l + 0.08, 0.18, 9.06, cement);
    p.box((l + r) / 2, 3.29, 0.32, r - l - 0.29, 0.091, 8.77, 0x514033);
  }
  // Bushes on the terrace, with a lower row near the landing.
  planting(f, p, 0.88, 41.8, [6.23, 6.72, 5.56, 5.93, 4.76, 5.02, 4.74, 3.79, 3.18]);
  planting(f, p, 60.61, f.w - 0.82, [4.71, 5.49, 6.06, 5.93, 6.86, 7.09, 6.44]);
  forecourt(f, p);
  if (f.fine) {
    for (const x of [9.91, 40.48, 66.58, 79.69, 89.71]) {
      p.box(x, 0, 4.89, 0.11, 3.18, 0.47, spandrel);
    }
    for (const x of [10.14, 41.47]) {
      const base = ground(f, x, 6.65);
      p.column(x, base - 0.45, 6.65, 0.226, 13.29, iron);
      p.column(x, base - 0.47, 6.65, 0.66, 0.85, iron);
      p.column(x, base + 12.64, 6.65, 0.89, 0.43, porcelain);
      p.column(x, base + 13.05, 6.65, 1.57, 0.26, iron);
    }
  }
}

// The steps break a deep, clipped hedge. Give each bank a continuous
// skirt down to its raised soil, with separate, overlapping crowns.
// Shorten the shrubs adjacent to the rails as in the parking-lot view.
function planting(f, p, left, right, heights) {
  const count = heights.length,
    span = (right - left) / count;
  const base = 3.34;
  const dark = 0x364228,
    leaf = 0x4c6131,
    shoot = 0x627838;
  for (let j = 0; j < count; j++) {
    const x = left + span * (j + 0.5),
      h = heights[j];
    const n = f.fine ? 9 : 6,
      r = span * (j === 0 || j === count - 1 ? 0.517 : 0.614);
    const point = (i, band, scale) => {
      const a = ((i + 0.17 * j) * 2 * Math.PI) / n;
      const t = Math.sin(7 * (i % n) + j * 5 + x * 0.71);
      const y = base + h * band + 0.24 * t;
      return [x + r * scale * Math.cos(a), y, 1.41 + scale * (3.37 + 0.39 * t) * Math.sin(a)];
    };
    const center = [x + 0.17 * Math.sin(x), base + h + 0.31, 1.51];
    for (let i = 0; i < n; i++) {
      const a = point(i, 0.72, 0.94),
        b = point(i + 1, 0.72, 0.94);
      p.form(
        [point(i, 0.018, 0.66), point(i + 1, 0.018, 0.66), b, a],
        0,
        (i + j) % 3 ? dark : 0x3e5029,
        "plan",
      );
      if (!f.fine) {
        p.form([a, b, center], 0, leaf, "plan");
        continue;
      }
      const l = point(i, 0.95, 0.62),
        r = point(i + 1, 0.95, 0.62);
      p.form([a, b, r], 0, (i + j) % 2 ? 0x475d2d : leaf, "plan");
      p.form([a, r, l], 0, (i + j) % 4 ? 0x536a33 : leaf, "plan");
      p.form([l, r, center], 0, i % 3 ? shoot : 0x597132, "plan");
    }
  }
}

function forecourt(f, p) {
  // Extend the path to the surveyed slot between the parked cars.
  // Its narrow return meets the wider sidewalk at 11.7 ft.
  p.apron?.(
    [
      [1.83, 4.86],
      [90.47, 4.86],
      [90.51, 12.16],
      [1.84, 11.57],
    ],
    0xc4b7a0,
  );
  p.apron?.(
    [
      [49.11, 11.86],
      [53.28, 11.9],
      [53.23, 28.04],
      [49.09, 28.01],
    ],
    0xc4b7a0,
  );
  const bed = (a, b) =>
    p.apron?.(
      [
        [a, 11.94],
        [b, 11.94],
        [b, 27.92],
        [a, 27.92],
      ],
      0x705b4d,
    );
  bed(44.12, 49.08);
  bed(53.31, 57.55);
  if (!f.fine) return;
  for (const x of [44.43, 48.92, 53.46, 57.31])
    surface(
      f,
      p,
      [
        [x - 0.14, 11.88],
        [x + 0.14, 11.88],
        [x + 0.14, 27.88],
        [x - 0.14, 27.88],
      ],
      cement,
      0.498,
    );
  // Short wheel stops and lines stay outside the measured stair path.
  for (const x of [9.44, 18.01, 26.62, 35.16, 43.72, 57.85, 66.61, 75.39, 84.12, 92.66]) {
    surface(
      f,
      p,
      [
        [x - 0.116, 12.04],
        [x + 0.116, 12.04],
        [x + 0.09, 27.88],
        [x - 0.142, 27.88],
      ],
      0xd7d2bc,
      0.407,
    );
  }
  for (const x of [13.77, 22.32, 30.94, 39.46, 62.19, 71.02, 79.71, 88.43]) {
    p.box(x, ground(f, x, 13.97) - 0.173, 13.97, 5.31, 0.489, 0.59, cement);
  }
}

function stairs(f, p) {
  const l = 42.4,
    r = 59.8,
    start = 1.36,
    end = 6.84,
    count = 7,
    w = r - l,
    x = (l + r) / 2,
    run = (end - start) / count;
  const toe = (ground(f, l, end) + ground(f, r, end)) / 2;
  // The landing goes under the entire glass lobby. Only the flight
  // between the three handrails runs out into the parking court.
  p.box(45.16, 0, 0.141, 30.09, landing, 2.438, cement);
  p.box(50.01, landing - 0.09, -0.554, 6.33, 0.18, 0.683, stainless);
  const height = (i) => landing - ((i + 1) * (landing - toe)) / (count + 1);
  for (let i = 0; i < count; i++) {
    const z = start + (i + 0.5) * run,
      level = height(i);
    p.box(x, 0, z, w, level, run + 0.009, cement);
    if (f.fine) p.box(x, level - 0.047, z + run / 2 - 0.061, w, 0.053, 0.137, 0xd4cfc0);
  }
  for (const u of [l + 0.29, 50.01, r - 0.29]) {
    const q = pivot(p, u, start, -Math.PI / 2);
    if (u !== 50.01) rail(q, -1.39, landing + 3.016, 0, landing + 3.016, 0, 0.135, 0.143, stainless);
    rail(q, 0, landing + 3.016, end - start, height(count - 1) + 3.016, 0, 0.135, 0.143, stainless);
    rail(
      q,
      end - start,
      height(count - 1) + 3.016,
      end - start + 0.54,
      height(count - 1) + 3.016,
      0,
      0.135,
      0.143,
      stainless,
    );
    if (u !== 50.01) p.column(u, landing - 0.081, start - 0.98, 0.136, 3.023, stainless);
    for (const i of [0, 3, 6]) {
      const floor = height(i);
      p.column(
        u,
        floor - 0.09,
        start + i * run + 0.06,
        0.136,
        landing + 3.09 - ((landing - height(count - 1)) * (i + 0.06 / run)) / count - floor,
        stainless,
      );
    }
  }
}
// The eastern and middle clerestories sit behind different lengths of
// the lower roof. The short row on the west returns towards Charles.
function upper(f, p) {
  if (Math.abs(f.base - low) > 0.02 || !facing(f, 9.2, 1.4)) return;
  const centers =
    f.w > 164
      ? [6.41, 17.58, 26.13, 40.48, 48.7, 62.75, 71.07, 89.21, 97.64, 111.71, 119.91, 134.27, 142.34, 156.53]
      : Math.abs(f.w - 77.25) < 0.13
        ? [11.5, 19.75, 34.16, 42.44]
        : Math.abs(f.w - 55.94) < 0.17
          ? [8.49, 16.58, 30.95, 39.36]
          : [];
  const sill = f.w > 164 ? 1.08 : 1.73;
  for (const x of centers) light(f, p, x, sill, 3.68, 3.78, { z: 0.139, frame: iron, kind: 1 });
  if (f.w > 14 && Math.abs(f.w - 19.13) > 0.1)
    p.box(f.w / 2, f.h - 0.16, 0.042, f.w + 0.04, 0.217, 0.33, flash);
  if (Math.abs(f.w - 21.12) < 0.11) {
    p.box(10.22, 2.94, 0.16, 13.21, 5.63, 0.31, iron);
    if (f.fine)
      for (let i = 0; i < 11; i++) p.box(10.22, 3.08 + 0.474 * i, 0.348, 12.91, 0.231, 0.136, grilleColor);
  }
}

const grilleColor = 0x6b6b68;
function fulkerson(f, p) {
  p.box(f.w / 2, 0, 0.045, f.w, 1.86, 0.19, stone);
  p.box(f.w / 2, f.h - 0.22, 0.097, f.w + 0.16, 0.33, 0.495, flash);
  if (f.w < 45) {
    light(f, p, 9.17, 4.37, 7.75, 5.75, { cols: 2, rows: 2, frame: glassTrim });
    return;
  }
  // The oblique view and the lidar gaps agree on four broad lower
  // openings, each under a pair of smaller square openings.
  for (const x of [11.36, 31.96, 52.56, 73.23]) {
    light(f, p, x, 7.71, 11.48, 6.46, { cols: 3, rows: 2, frame: glassTrim });
    for (const side of [-1, 1]) light(f, p, x + side * 4.12, 20.46, 3.65, 4.32, { frame: iron });
  }
  for (const x of [89.41, 97.53, 106.07]) {
    light(f, p, x, 20.51, 3.62, 4.23, { frame: iron });
    if (x < 100) light(f, p, x, 7.79, 3.67, 6.29, { rows: 2, frame: iron });
  }
  if (f.fine) {
    for (const x of [1.14, 21.65, 42.34, 62.93, 83.47, 102.15])
      p.box(x, 1.84, 0.032, 0.062, 27.73, 0.087, stone);
    for (const x of [6.61, 35.75, 51.83, 57.38, 75.95, 97.2]) shrub(f, p, x, 1.88, 3.21);
  }
}

function yard(f, p) {
  // The mapped porch and 2021 scan mark a lean-to over the rear
  // work area. The number of shutter bays under it is illustrative.
  const start = 68.81,
    end = f.w,
    center = (start + end) / 2,
    w = end - start;
  p.apron?.(
    [
      [start, 0],
      [end, 0],
      [end, 12.62],
      [start, 12.42],
    ],
    0x928e87,
  );
  p.apron?.(
    [
      [18.1, 0],
      [24.99, 0],
      [24.92, 18.55],
      [17.83, 18.55],
    ],
    0x9b988f,
  );
  if (f.fine)
    for (const x of [70.07, 78.54, 87.11, 95.68, 104.15, 112.67, 121.14])
      surface(
        f,
        p,
        [
          [x - 0.118, 7.31],
          [x + 0.118, 7.31],
          [x + 0.075, 25.17],
          [x - 0.161, 25.17],
        ],
        0xe4dfc7,
        0.412,
      );
  p.form(
    [
      [start, 17.51, 0],
      [end, 17.51, 0],
      [end, 16.94, 12.52],
      [start, 16.94, 12.52],
    ],
    0,
    grilleColor,
    "plan",
  );
  p.box(center, 16.54, 12.37, w, 0.416, 0.43, iron);
  p.box(center, 16.97, 12.37, w, 0.131, 0.52, stainless);
  for (const x of [69.27, 90.94, 112.66, 134.43, 156.21]) {
    p.column(x, 0, 11.84, 0.371, 16.74, iron);
    p.box(x, 16.51, 6.08, 0.231, 0.4, 12.49, iron);
    p.column(x, 0, 11.84, 0.589, 2.34, cement);
  }
  p.box(f.w / 2, 0, 0.054, f.w, 2.4, 0.17, cement);
  for (const x of [25.51, 46.96]) {
    shutter(f, p, x, 11.19, ground(f, x) + 0.1, 13.32, 0x858482, grilleColor);
    lamp(f, p, x, 14.73);
    if (f.fine) for (const side of [-1, 1]) p.column(x + 6.21 * side, 0, 2.36, 0.49, 4.11, 0xc79941);
  }
  for (const x of [79.94, 101.8, 123.55, 145.32])
    shutter(f, p, x, 13.04, ground(f, x) + 0.1, 13.18, 0x777672, iron);
  p.box(f.w / 2, f.h - 0.25, 0.099, f.w, 0.29, 0.49, flash);
  for (let j = 0; j < 7; j++) light(f, p, 10.56 + 22.56 * j, 19.42, 7.76, 2.78, { cols: 2, frame: iron });
}

function returnBand(f, p) {
  const count = f.w > 65 ? 15 : 11;
  const pitch = (f.w - 3.52) / count;
  p.box(f.w / 2, 0, 0.027, f.w, 15.55, 0.12, charcoalBrick);
  p.box(f.w / 2, 15.46, 0.03, f.w, 0.22, 0.36, charcoal);
  p.box(f.w / 2, f.h - 0.14, 0.11, f.w + 0.27, 0.32, 0.53, flash);
  for (let j = 0; j < count; j++) {
    const x = 1.76 + pitch * (j + 0.5);
    light(f, p, x, 21.02, pitch - 0.24, 6.78, { frame: iron, seed: 0.63 });
  }
  if (f.w > 65) for (const x of [16.9, 37.64, 61.05]) p.box(x, 6.11, 0.124, 6.03, 3.96, 0.169, iron);
}

function exterior(f, p) {
  if (f.front) {
    charles(f, p);
    equipment(f, p);
  } else if (f.base) upper(f, p);
  else if (facing(f, 99.24, 0.05) && Math.abs(f.w - 92.87) < 0.05) sixth(f, p);
  else if (facing(f, 279, 1)) fulkerson(f, p);
  else if (facing(f, 189.26, 0.1) && f.w > 155) yard(f, p);
  else if (
    (facing(f, 189.81, 0.1) && Math.abs(f.w - 59.71) < 0.05) ||
    (facing(f, 8.8, 0.1) && Math.abs(f.w - 79.73) < 0.06)
  )
    returnBand(f, p);
  return true;
}
