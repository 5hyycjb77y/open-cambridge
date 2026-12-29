// The address on the City solid is 805. Address points put 799 in the long
// restaurant frontage and 795 in the dark shop at the east end of Main.
import { signature } from "../homes/roof-levels.mjs";
import { pivot } from "../neighborhood-joinery.mjs";
import { door, ground } from "../neighborhood-east-joinery.mjs";
import { rail } from "../district-stonework.mjs";
import { arcade } from "./arcade.mjs";
import { facing, light, letters } from "./joinery.mjs";
import { surface } from "./shed-parts.mjs";

export const mainCherry = {
  14152: {
    bearing: 185.58,
    frontWidth: 93.85,
    minW: 2.8,
    minH: 6,
    kind: "brick",
    tone: 0xe2c794,
    roof: 0x505054,
    floors: 1,
    upper: false,
    displayShape: behindCanvas,
    paint: exterior,
    exteriorNote:
      "The 2018 City model takes the shades down to the sidewalk. A view published in 2025 shows red cloth and the windows behind it. The restaurant closed in 2023. The door recesses, service side and sign supports are estimates. The river graphic is an original illustration in place of advertising.",
  },
};

// On the matching 2018 solid only, restore the wall behind the awnings
// and the sloping roof under the two raised signboards. Keep the returns,
// back wing, flues and original grade. The City model is shared with Geometry.
function behindCanvas(shape) {
  if (signature(shape) !== 2693600858) return shape;
  const vertices = shape.vertices.slice(),
    index = [];
  const cloth = (i) => i === 3 || i === 5 || (i >= 68 && i <= 112) || (i >= 145 && i <= 154);
  const boards = [30, 31, 33, 34, 35, 36];
  for (let i = 0; i < shape.index.length; i += 3) {
    const t = shape.index.subarray(i, i + 3);
    if (!t.some(cloth) && !t.some((v) => boards.includes(v))) index.push(...t);
  }
  // Drop the feet of the intermediate corner facets to the survey base.
  const foot = [144, 145, 146, 147, 87, 7],
    eave = [21, 13, 16, 17, 18, 4];
  for (const i of [146, 147]) vertices[i * 3 + 2] = vertices[145 * 3 + 2];
  for (let j = 1; j < foot.length; j++) {
    const a = foot[j - 1],
      b = foot[j],
      c = eave[j],
      d = eave[j - 1];
    index.push(a, b, c, a, c, d, 126, b, a);
  }
  index.push(32, 29, 37, 37, 29, 14, 14, 29, 15, 29, 19, 15);
  return { ...shape, vertices, index: new Uint32Array(index) };
}

const limestone = 0xe5d5b5,
  ledge = 0xcbb993,
  frame = 0x29262a,
  cap = 0x272c34;
const canvas = 0xa32d3d,
  border = 0x792030,
  base = 0xa05040,
  iron = 0x252628;
const bend = [261.17, 235.42, 207.34];

// The curved shade has no closed ends. The last edge runs vertically
// down to the lower hem. At the turn the three runs share both end points
// of every seam in world space, even as the projection increases.
function shade(f, p, a, b, depth, i = -1) {
  const mitre = (j) =>
    j < 0 || j >= bend.length - 1 ? 0 : Math.tan(((bend[j] - bend[j + 1]) * Math.PI) / 360);
  const left = mitre(i - 1),
    right = mitre(i);
  const profile = [
    [10.95, 0.12],
    [10.14, depth * 0.12],
    [9.4, depth * 0.31],
    [8.78, depth * 0.6],
    [8.28, depth],
    [7.71, depth],
  ];
  function edge(k, far) {
    const [y, d] = profile[k];
    return [far ? b + right * d : a - left * d, y, d];
  }
  for (let k = 1; k < profile.length; k++)
    p.form(
      [edge(k - 1, 0), edge(k - 1, 1), edge(k, 1), edge(k, 0)],
      0,
      k === 5 ? border : canvas,
      k <= 2 || k === 5 ? "wall" : "plan",
    );
  const low = a - left * depth,
    high = b + right * depth;
  p.box((low + high) / 2, 7.68, depth, high - low, 0.072, 0.084, border);
  if (!f.fine) return;
  p.box((low + high) / 2, 8.12, depth - 0.09, high - low, 0.11, 0.098, frame);
  for (const x of [a + 0.16, b - 0.16]) {
    p.box(x, 8.1, depth / 2, 0.085, 0.103, depth, iron);
    p.box(x, 8.14, 0.073, 0.088, 2.39, 0.135, iron);
  }
  if (i < 0) {
    // Sewn ribs follow the curved profile instead of crossing through the cloth.
    const count = Math.round((b - a) / 2.8);
    for (let j = 1; j < count; j++) {
      const x = a + ((b - a) * j) / count;
      for (let k = 1; k < profile.length - 1; k++) {
        const [y, d] = profile[k - 1],
          [Y, D] = profile[k];
        p.form(
          [
            [x - 0.024, y + 0.014, d + 0.014],
            [x + 0.024, y + 0.014, d + 0.014],
            [x + 0.024, Y + 0.014, D + 0.014],
            [x - 0.024, Y + 0.014, D + 0.014],
          ],
          0,
          0x962536,
          k < 3 ? "wall" : "plan",
        );
      }
    }
  }
}

function courses(f, p, end = f.w, turn = false) {
  const width = end + (turn ? 0.19 : 0);
  for (const [h, r, d, tint] of [
    [11.04, 0.35, 0.29, ledge],
    [11.38, 0.6, 0.41, limestone],
    [11.96, 0.19, 0.61, limestone],
    [15.82, 0.3, 0.31, cap],
    [16.09, 0.53, 0.55, cap],
  ])
    p.box(end / 2, h, d * 0.45, width, r, d, tint);
  if (f.fine) {
    p.box(end / 2, 12.16, 0.1, width, 0.107, 0.23, ledge);
    p.box(end / 2, 16.43, 0.27, width, 0.08, 0.13, 0x49484d);
  }
}

function windowBay(f, p, a, b, cols, sill, corner = false) {
  const x = (a + b) / 2,
    w = b - a;
  p.box(x, -0.4, 0.049, w + (corner ? 0.28 : 0.24), sill + 0.31, 0.147, base);
  p.box(x, sill - 0.23, 0.14, w + 0.31, 0.236, 0.39, frame);
  light(f, p, x, sill, w, 9.97 - sill, { frame, kind: 6, seed: 0.68, cols, z: 0.193, bar: 0.194 });
  if (f.fine) {
    p.box(x, 0.34, 0.118, w + 0.23, 0.35, 0.136, 0xad6251);
    p.box(x, 8.83, 0.23, w, 0.19, 0.18, frame);
  }
}

function corner(f, p, i) {
  courses(f, p, f.w, true);
  const a = i === 0 ? 0.42 : 0,
    b = f.w - (i === 2 ? 0.37 : 0);
  windowBay(f, p, a + 0.1, b - 0.1, 1, 3.78, true);
  shade(f, p, a, b, 2.38, i);
}

function cherry(f, p) {
  // The roof pitches away from Main, but a low parapet screens it.
  p.box(f.w / 2, 13.18, -0.26, f.w, 2.73, 0.5, 0xe0c396);
  p.box(0.16, 13.26, -0.34, 0.39, 2.71, 0.72, 0xd8b579);
  courses(f, p);
  windowBay(f, p, 26.73, 39.98, 4, 3.83);
  shade(f, p, 26.54, 40.11, 2.6);
  p.box(40.96, -0.26, 0.086, 1.03, 12.48, 0.222, limestone);
  p.box(40.96, 12.21, 0.065, 0.92, 3.61, 0.217, limestone);
  if (f.fine) {
    p.box(21.83, 2.41, 0.188, 1.19, 0.68, 0.42, 0x9d8772);
    for (const x of [21.46, 22.14]) p.column(x, 0.02, 0.21, 0.096, 2.49, 0x827466);
    for (let i = 0; i < 3; i++) p.box(21.83, 2.59 + i * 0.138, 0.416, 0.87, 0.063, 0.051, 0x5b5352);
  }
}

function threshold(f, p, a, b, depth, trim, wide) {
  const x = (a + b) / 2,
    w = b - a,
    y = ground(f, x, -depth) + 0.064,
    h = wide ? 7.08 : 7.51;
  const lintel = wide ? 10.42 : 8.3;
  for (const u of [a, b]) p.box(u, -0.42, -depth / 2, 0.14, lintel + 0.51, depth + 0.21, trim);
  p.box(x, lintel, -depth / 2, w, 0.25, depth + 0.18, trim);
  surface(
    f,
    p,
    [
      [a, -depth],
      [b, -depth],
      [b, 0.4],
      [a, 0.4],
    ],
    0x9a8e7b,
    0.42,
  );
  const back = pivot(p, 0, -depth, 0);
  back.box(x, -0.36, 0.048, w, lintel + 0.44, 0.139, frame);
  door(f, back, x, w - 0.61, h, wide ? 0x433832 : iron, 0.202, y);
  if (wide) light(f, back, x, y + h + 0.31, w - 0.62, 10.12 - y - h, { z: 0.29, kind: 2, cols: 2, frame });
  if (f.fine) {
    for (const u of [a + 0.4, b - 0.4]) p.box(u, lintel - 0.17, -depth * 0.47, 0.39, 0.084, 0.37, 0xf6e3bb);
  }
}

// The City district photograph shows the transom spanning the side
// displays. The 2022 close view adds the paired boards below the glass,
// the projecting central post and the lamps below the lettering.
function eventSpace(f, p) {
  const oak = 0xbc8651,
    post = 0x252728;
  const a = 62.53,
    b = f.w,
    x = (a + b) / 2;
  p.box(x, 10.39, 0.143, b - a, 1.14, 0.43, post);
  p.box(x, 15.81, 0.15, b - a, 0.81, 0.44, post);
  p.box(x, 12.09, 0.17, b - a, 0.268, 0.473, post);
  p.box(x, 11.92, 0.201, b - a, 0.104, 0.62, 0x494744);
  letters(f, p, x, 12.84, 0.257, 20.78, 2.06, "CLOUD & SPIRITS", 0x26252a);
  const sides = [
    [63.46, 77.93, 3],
    [82.91, 92.85, 2],
  ];
  for (const [l, r, n] of sides) {
    const mid = (l + r) / 2,
      w = r - l;
    p.box(mid, -0.27, 0.181, w + 0.31, 2.18, 0.438, post);
    for (const y of [0.75, 1.24]) p.box(mid, y, 0.412, w - 0.14, 0.438, 0.13, oak);
    p.box(mid, 1.7, 0.304, w + 0.16, 0.24, 0.57, post);
    light(f, p, mid, 1.95, w, 6.24, { kind: 6, cols: n, frame: post, z: 0.336, bar: 0.175, seed: 0.53 });
    if (f.fine) for (let j = 0; j <= n; j++) p.box(l + (w * j) / n, 1.89, 0.344, 0.17, 8.63, 0.34, post);
  }
  for (const [l, r, n] of [...sides, [78.5, 82.31, 1]]) {
    light(f, p, (l + r) / 2, 8.46, r - l, 1.966, { kind: 2, cols: n, frame: post, z: 0.339, bar: 0.177 });
    p.box((l + r) / 2, 8.19, 0.291, r - l + 0.48, 0.267, 0.41, post);
  }
  for (const u of [62.97, 78.22, 82.63, 93.35]) {
    const h = u === 62.97 || u === 93.35 ? 16.11 : 10.79;
    p.box(u, -0.31, 0.237, 0.55, h, 0.657, post);
    p.box(u, h - 0.78, 0.28, 0.76, 0.174, 0.756, post);
    if (f.fine) {
      p.box(u, 0.38, 0.26, 0.63, 1.75, 0.714, post);
      for (const q of [-0.154, 0.154]) p.box(u + q, 2.15, 0.559, 0.063, h - 3.01, 0.06, 0x42403f);
    }
  }
  if (f.fine) {
    for (const u of [62.97, 78.22, 93.35]) {
      p.box(u, 11.43, 0.469, 0.326, 0.375, 0.399, post);
      p.box(u, 11.59, 1.473, 0.077, 0.08, 1.912, post);
      p.box(u, 11.35, 2.39, 0.083, 0.295, 0.092, post);
      p.column(u, 11.28, 2.39, 0.496, 0.137, post);
      p.column(u, 11.22, 2.39, 0.318, 0.079, 0xf7e6b5);
    }
    for (const u of [62.97, 93.35]) {
      p.box(u, 12.47, 1.039, 0.118, 0.113, 1.147, post);
      p.box(u, 12.12, 1.55, 0.088, 0.39, 0.095, post);
      p.column(u, 12.08, 1.55, 0.661, 0.113, post);
      p.column(u, 11.69, 1.55, 0.532, 0.416, 0x722d27);
      p.column(u, 11.54, 1.55, 0.318, 0.19, 0x98473a);
    }
  }
}

function main(f, p) {
  // Different lintels. Only the entrances step back into the building.
  f.recess = arcade(f, 10.44, [
    [-Infinity, 38.32, 0],
    [38.32, 46.38, 3.22],
    [46.38, 78.48, 0],
    [78.48, 82.35, 1.62, 8.3],
    [82.35, Infinity, 0],
  ]);
  courses(f, p, 62.53);
  for (const [a, b, n, h] of [
    [1.39, 15.1, 3, 3.56],
    [16.91, 31.9, 4, 3.46],
    [33.41, 38.1, 1, 3.31],
    [48.2, 61.5, 3, 3.34],
  ])
    windowBay(f, p, a, b, n, h);
  for (const [a, b, d] of [
    [1.34, 15.43, 2.29],
    [16.82, 32.07, 2.22],
    [33.56, 46.99, 2.36],
    [48.29, 61.88, 2.26],
  ])
    shade(f, p, a, b, d);
  for (const x of [0.62, 16.16, 32.84, 47.6]) {
    p.box(x, -0.4, 0.066, 1.13, 12.56, 0.28, limestone);
    p.box(x, 12.15, 0.067, 1.13, 3.73, 0.216, limestone);
    if (f.fine) for (const y of [10.77, 12.13]) p.box(x, y, 0.256, 1.47, 0.24, 0.56, limestone);
  }
  threshold(f, p, 38.32, 46.38, 3.22, 0xc49f6b, true);
  letters(f, p, 42.34, 7.69, 2.431, 2.19, 0.63, "799", limestone);
  threshold(f, p, 78.48, 82.35, 1.62, iron, false);
  eventSpace(f, p);
  letters(f, p, 80.42, 8.81, 0.59, 2.13, 0.876, "795", limestone);
}

// The advertisements change. An original two-tone river and bridge print
// keeps the light border and dark field without naming a sponsor.
function riverPrint(q, u, sign) {
  const blue = 0x698396,
    mist = 0xabc3c7;
  const sun = Array.from({ length: 20 }, (_, i) => {
    const a = (i * Math.PI) / 10;
    return [u + sign * 5.2 + Math.cos(a) * 1.92, 28.04 + Math.sin(a) * 1.92];
  });
  q.form(sun, 0.128, 0xe6ac68, "wall");
  q.box(u, 24.73, 0.134, 19.52, 0.19, 0.043, mist);
  for (const t of [-9.6, -3.2, 3.2, 9.6]) {
    q.box(u + t, 22.25, 0.142, 0.4, 2.5, 0.058, blue);
    q.box(u + t, 24.9, 0.141, 0.3, 0.78, 0.062, mist);
  }
  for (const t of [-6.4, 0, 6.4]) {
    const profile = [
      [-3.08, 22.9],
      [-2.13, 23.76],
      [0, 24.21],
      [2.13, 23.76],
      [3.08, 22.9],
    ];
    for (let j = 1; j < profile.length; j++) {
      const [x, y] = profile[j - 1],
        [X, Y] = profile[j];
      rail(q, u + t + x, y, u + t + X, Y, 0.158, 0.32, 0.061, blue);
    }
    q.box(u + t - 0.33, 22, 0.158, 4.72, 0.106, 0.047, blue);
    q.box(u + t + 1.15, 21.63, 0.158, 2.87, 0.087, 0.047, mist);
  }
}

// The City roof supplies both directions of the V. Scan returns cluster
// near the walkways at 20 ft and the upper edges a little above 32 ft.
// The posts and diagonal struts are a sketch. Omit advertising copy.
function signboards(f, p) {
  for (const [x, d, X, D, y, Y] of [
    [18.19, -15.54, 40.45, -3.57, 15.53, 16.3],
    [40.45, -3.57, 62.4, -14.03, 16.3, 15.62],
  ]) {
    const w = Math.hypot(X - x, D - d),
      q = pivot(p, x, d, Math.atan2(d - D, X - x)),
      u = w / 2;
    const trim = 0xa2a3a2,
      steel = 0x434449,
      slate = 0x28333f;
    q.box(u, 20.02, -0.18, w, 12.18, 0.34, trim);
    q.box(u + 0.32, 20.66, 0.037, w - 2.02, 10.96, 0.1, slate);
    riverPrint(q, u, d < D ? -1 : 1);
    q.box(u, 19.78, 0.31, w + 0.42, 0.25, 1.73, steel);
    q.box(u, 19.53, -1.26, w - 0.34, 0.36, 0.36, steel);
    for (const t of [0.068, 0.35, 0.65, 0.932]) {
      const a = w * t,
        base = y + (Y - y) * t - 0.23;
      q.box(a, base, -1.31, 0.32, 20.2 - base, 0.41, steel);
      q.box(a, 19.49, -0.69, 0.26, 0.27, 2.08, steel);
      q.box(a, 19.75, -0.47, 0.17, 12.44, 0.23, steel);
      if (f.fine) {
        q.box(a, 20.01, 1.65, 0.14, 0.135, 1.77, steel);
        q.box(a, 20.03, 2.39, 0.94, 0.36, 0.44, steel);
        q.box(a, 20.39, 2.38, 0.78, 0.053, 0.29, limestone);
        const rib = pivot(q, a, -0.51, Math.PI / 2);
        rail(rib, 0, 30.58, 4.23, 19.8, 0, 0.186, 0.216, steel);
        rib.box(2.17, 19.72, 0, 4.51, 0.237, 0.245, steel);
        rib.box(4.22, base - 0.24, 0, 0.206, 20.16 - base, 0.228, steel);
      }
    }
    if (f.fine || !f.mobile) {
      for (const h of [21.08, 24.4, 28.77, 31.72]) q.box(u, h, -0.62, w, 0.148, 0.18, steel);
      rail(q, w * 0.073, 16.49, w * 0.347, 19.55, -1.31, 0.14, 0.14, steel);
      rail(q, w * 0.647, 19.55, w * 0.928, 16.49, -1.31, 0.14, 0.14, steel);
    }
  }
}

function rear(f, p) {
  // Low parapet, coping and a service entrance facing the parking area.
  p.box(f.w / 2, 13.29, -0.17, f.w, 2.8, 0.47, 0xcfb383);
  p.box(f.w / 2, 16.04, -0.14, f.w, 0.309, 0.73, cap);
  const x = 18.27,
    y = ground(f, x);
  p.box(x, y - 0.38, 0.118, 3.58, 7.66, 0.26, 0x655e59);
  p.box(x, y, 0.276, 3.24, 7.04, 0.143, 0x887f71);
  p.box(x, y + 7.43, 0.34, 1.04, 0.5, 0.7, iron);
  if (f.fine) {
    p.box(x, y + 7.33, 0.43, 0.89, 0.11, 0.39, 0xece1c7);
    p.box(x - 1.21, y + 3, 0.439, 0.38, 0.145, 0.19, iron);
  }
}

// The sidewalk in Walk goes around the outer edges of the 2018
// solids. Continue the pavement underneath the fabric, stopping at
// the outline of the existing path. Keep the two tree pits at 795.
function sidewalk(p) {
  const side = 0xb8b6b0;
  p.apron(
    [
      [-0.25, -0.1],
      [62.09, -0.1],
      [61.89, 0.17],
      [61.87, 2.08],
      [48.91, 2.04],
      [48.83, 0.24],
      [46.92, 0.22],
      [46.9, 2.03],
      [33.53, 2.03],
      [33.56, 0.22],
      [31.76, 0.3],
      [31.71, 1.91],
      [16.95, 1.94],
      [16.99, 0.33],
      [15.28, 0.3],
      [15.25, 2.01],
      [1.48, 2.05],
      [1.42, 0.35],
      [-0.19, 0.3],
    ],
    side,
  );
  p.apron(
    [
      [-0.19, 0.3],
      [-0.94, 1.88],
      [-3.91, 0.36],
      [-7.26, -3.13],
      [-8.75, -6],
      [-6.75, -7.2],
      [-6.37, -7.2],
      [-5.58, -4.18],
      [-3.31, -1.42],
      [-0.25, -0.1],
    ],
    side,
  );
}

function exterior(f, p) {
  if (f.front && Math.abs(f.w - 93.85) < 0.02) {
    main(f, p);
    sidewalk(p);
    signboards(f, p);
  } else if (facing(f, 276.59, 0.12) && Math.abs(f.w - 41.52) < 0.02) {
    cherry(f, p);
    p.apron(
      [
        [0.2, -0.08],
        [41.57, -0.08],
        [41.57, 0.26],
        [39.86, 0.26],
        [39.93, 2.67],
        [26.77, 2.88],
        [26.71, 0.57],
        [0.2, 1.26],
      ],
      0xb8b6b0,
    );
  } else if (facing(f, 5.91, 0.12) && Math.abs(f.w - 72.62) < 0.02) rear(f, p);
  else {
    const i = bend.findIndex((v) => facing(f, v, 0.13));
    if (i !== -1 && f.w < 4 && f.h > 15) corner(f, p, i);
  }
  return true;
}
