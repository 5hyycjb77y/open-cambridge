// 158–178 Concord. Work in the City mesh datum. The laser places the
// stack top at 63.6 ft, the parapet at 44.9 and the stone bands at
// 13 and 41.3. The usual site placement raises them all by 3.06 ft.
import { ground } from "../neighborhood-east-joinery.mjs";
import { arcade } from "./arcade.mjs";
import { band, entrance, facing, letters, light } from "./joinery.mjs";
import { lamp, shrub, surface } from "./shed-parts.mjs";

export const oldSchool = {
  10157: {
    bearing: 39,
    frontWidth: 120.56,
    minW: 2.37,
    minH: 14,
    upper: false,
    kind: "brick",
    use: "office",
    tone: 0x955444,
    floors: 3,
    requiresTerrain: true,
    surveyBase: 53.591,
    paint: school,
    exteriorNote:
      "The former school uses the survey elevation. Sill returns and the parking court view locate the windows. The red shelter follows the mapped porch. The opposite facade and hidden doors are estimates.",
  },
};

const stone = 0xcabda2,
  cream = 0xe3e1d8,
  brick = 0x774235,
  iron = 0x484442,
  red = 0x9d3731;

// The tall double hung windows have a shallow transom across the top.
// Keep the light frame at middle distance and simplify the grille.
function sash(f, p, x, y, w, h, depth = 0) {
  const z = depth + 0.231;
  const high = h > 5;
  p.box(x, y - 0.15, z - 0.128, w + 0.37, h + 0.33, 0.22, cream);
  p.glass(x, y, z, w, h, 1);
  if (!f.fine && (f.mobile || f.dist > 262)) return;
  p.box(x, y - 0.28, z + 0.03, w + 0.53, 0.24, 0.59, stone);
  p.box(x, y + h * (high ? 0.784 : 0.67), z + 0.041, w, 0.19, 0.147, cream);
  if (high) p.box(x, y + h * 0.394, z + 0.052, w, 0.137, 0.135, cream);
  if (!f.fine || f.dist > 112) return;
  for (const i of [-1, 1]) p.box(x + (i * w) / 6, y, z + 0.034, 0.052, h, 0.068, 0xcccac1);
  if (high && !f.mobile)
    for (const v of [0.19, 0.581]) p.box(x, y + h * v, z + 0.038, w, 0.054, 0.092, 0xcccac1);
}

function stack(f, p, x, w = 3.42, low = true) {
  sash(f, p, x, 16.04, w, 8.19);
  sash(f, p, x, 29.03, w, 8.15);
  if (low) {
    const y = Math.max(7.74, ground(f, x) + 0.61);
    if (y < 9.18) sash(f, p, x, y, w, 11.32 - y);
  }
}

function five(f, p, x, first = true) {
  for (let j = 0; j < 5; j++) stack(f, p, x + 5.29 * j, 3.42, first || j > 0);
  // The pale continuous lintel stops at the brick pier.
  p.box(x + 10.58, 37.61, 0.137, 25.15, 0.9, 0.33, stone);
}

function cornice(f, p) {
  band(f, p, f.h - 0.21, 0.23, 0.41, 0x7a7266);
  band(f, p, 40.25, 0.93, 0.75, stone);
  band(f, p, 37.58, 0.96, 0.204, 0xc5b596);
  band(f, p, 12.15, 0.97, 0.51, stone);
  if (f.fine) {
    band(f, p, 41.13, 0.18, 1.16, cream);
    band(f, p, 39.86, 0.36, 0.48, brick);
    band(f, p, 13.09, 0.164, 0.72, 0xd9d0bc);
    band(f, p, 11.93, 0.21, 0.37, brick);
  }
}

function service(f, p) {
  // A wide solid door replaces the first lower window. Do not extend
  // the upper pattern behind the loading area.
  const left = 7.87,
    right = 16.03,
    top = 10.72,
    d = 0.89;
  const x = (left + right) / 2,
    w = right - left;
  f.recess = arcade(f, top, [
    [-Infinity, left, 0],
    [left, right, d],
    [right, Infinity, 0],
  ]);
  for (const u of [left, right]) p.box(u, 2.93, -d / 2, 0.25, top - 2.89, d + 0.06, brick);
  p.box(x, top - 0.13, -d / 2, w, 0.19, d + 0.04, iron);
  const y = ground(f, x, -d);
  p.box(x, y - 0.37, -d + 0.11, w - 0.07, top - y + 0.34, 0.26, 0x53302a);
  for (const side of [-1, 1]) {
    const u = x + side * (w / 4 - 0.05);
    p.box(u, y, -0.58, w / 2 - 0.23, top - y - 0.23, 0.18, 0x673e35);
    if (f.fine) p.box(x + side * 0.32, y + 2.57, -0.417, 0.11, 1.46, 0.21, 0xb3aea1);
  }
  surface(
    f,
    p,
    [
      [left, -d],
      [right, -d],
      [right, 0],
      [left, 0],
    ],
    0x777572,
  );
  p.box(x, 12.21, 0.299, 4.55, 0.81, 0.28, cream);
  for (const a of [6.83, 16.42]) {
    const base = ground(f, a, 8.63);
    p.column(a, base - 0.28, 8.63, 0.55, 4.42, 0xc09930);
    if (f.fine) p.column(a, base + 3.92, 8.63, 0.59, 0.13, 0xead48a);
  }
  if (f.fine) {
    for (const u of [18.26, 23.66, 29.06])
      p.box(u, ground(f, u, 6.21) - 0.16, 6.21, 0.13, 3.81, 0.16, 0xb29242);
    for (const y of [5.43, 6.49, 7.51]) p.box(23.66, y, 6.21, 10.87, 0.123, 0.135, 0xb29242);
  }
}

function court(f, p) {
  stack(f, p, 3.19, 2.19);
  five(f, p, 13.72, false);
  five(f, p, 46.39);
  // The leaves hide most of the final bank. Two independent rows of
  // sill returns end at 103.7 ft, then resume at the short end bay.
  five(f, p, 80.11);
  stack(f, p, 112.04);
  lamp(f, p, 41.06, 29.96);
  service(f, p);
  surface(
    f,
    p,
    [
      [0, 0],
      [17.46, 0],
      [17.46, 12.04],
      [0, 12.04],
    ],
    0x777470,
  );
  surface(
    f,
    p,
    [
      [17.46, 0],
      [26.65, 0],
      [26.65, 12.04],
      [17.46, 12.04],
    ],
    0x777470,
  );
  for (let a = 57.22; a < 120; a += 12) {
    const b = Math.min(a + 12, f.w);
    surface(
      f,
      p,
      [
        [a, 0],
        [b, 0],
        [b, 9.68],
        [a, 9.68],
      ],
      0x6c5948,
    );
  }
  // Both flights show two banks of faded stall lines. Leave the through
  // lane and the loading apron clear.
  if (f.fine)
    for (const [a, b] of [
      [-0.44, 36.72],
      [59.27, 94.93],
      [112.43, 132.72],
    ]) {
      for (let j = 0; j < 6; j++) {
        const d = 23.13 + j * 8.91;
        for (const x of [a, (a + b) / 2]) {
          const u = x + (b - a) / 2;
          surface(
            f,
            p,
            [
              [x, d],
              [u, d],
              [u, d + 0.26],
              [x, d + 0.26],
            ],
            0xc2b69a,
            0.442,
          );
        }
      }
    }
}

// Fit one continuous patch to each side of the ivy-covered corner.
// Keep its irregular edge in the blank brickwork, clear of the sashes.
function vine(f, p, left, right, crest) {
  if (!f.fine || f.dist > 151) return;
  const broad = right - left > 5;
  const cols = broad ? 5 : 3,
    rows = f.mobile ? 21 : 32;
  const foot = ground(f, (left + right) / 2, 0.23) - 0.31;
  const greens = [0x4d602e, 0x44532b, 0x576632, 0x364923, 0x526530, 0x3c4e29];
  let seed = Math.round(f.w * 379);
  const pick = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const peaks = Array.from({ length: cols + 1 }, () => crest - pick() * 3);
  let prev;
  for (let i = 0; i <= rows; i++) {
    const edge = left + (broad ? 1.4 + 1.1 * Math.sin(i * 0.44) + 1.27 * pick() : 0);
    const strip = [];
    for (let j = 0; j <= cols; j++) {
      const u = (j + (j && j < cols ? (pick() - 0.5) * 0.62 : 0)) / cols;
      const x = edge + (right - edge) * u;
      const y = foot + ((peaks[j] - foot) * i) / rows + (pick() - 0.5) * 0.52;
      const offset = y > 38.6 ? 1.07 : Math.abs(y - 12.6) < 1.94 ? 0.72 : 0.13;
      // Carry the trailing edge across each outside corner so the
      // brick does not show through as a straight vertical slit.
      const overlap = offset + 0.34 + 0.34 * pick();
      const v = [
        x + (j === cols && (broad || f.h > 60) ? overlap : !j && facing(f, 309) ? -overlap : 0),
        y,
        offset + 0.48 * pick(),
      ];
      if (i && j) {
        p.form([prev[j - 1], prev[j], v], 0, greens[Math.floor(6 * pick())]);
        p.form([prev[j - 1], v, strip[j - 1]], 0, greens[Math.floor(6 * pick())]);
      }
      strip.push(v);
    }
    prev = strip;
  }
}

// The 6.2 by 8.4 ft porch footprint, the shadow and the scan put the
// outer cover almost 11 feet off the wall. Fit the crown and haunches
// separately and leave the door clear below.
function shelter(f, p) {
  const x = 40.46,
    w = 6.28,
    d = 10.72,
    spring = 8.98;
  const edge = (angle, z) => [x + (Math.sin(angle) * w) / 2, spring + 1.86 * Math.cos(angle), z];
  const count = f.fine ? 14 : 8;
  for (let j = 0; j < count; j++) {
    const a = (j / count - 0.5) * Math.PI,
      b = ((j + 1) / count - 0.5) * Math.PI;
    p.form([edge(a, 0.11), edge(b, 0.11), edge(b, d), edge(a, d)], 0, j % 2 ? red : 0x9a3530, "plan");
    const u = edge(a, d),
      v = edge(b, d);
    p.form([u, v, [v[0], v[1] - 0.29, d], [u[0], u[1] - 0.29, d]], 0, 0x782823);
  }
  for (const u of [x - w / 2, x + w / 2]) {
    p.box(u, spring - 0.29, d / 2, 0.133, 0.33, d, 0x742e2c);
    for (const z of [2.01, d - 0.44]) {
      const y = ground(f, u, z) - 0.24;
      p.box(u, y, z, 0.15, spring - y, 0.15, iron);
    }
  }
  // Recessed panels on the wider center pier behind the small cover.
  for (const u of [x - 3.94, x + 3.94]) {
    p.box(u, 0.3, 0.269, 1.13, 13.08, 0.73, stone);
    p.box(u, 12.61, 0.474, 1.46, 0.83, 1.04, 0xdaceb8);
  }
  p.box(x, 11.41, 0.489, 9.34, 2.04, 0.87, stone);
  p.box(x, 13.39, 0.65, 9.66, 0.57, 1.07, 0xd5cab6);
  letters(f, p, x, 12.51, 1.01, 3.31, 1.45, "160", iron);
  entrance(f, p, x, 5.04, 9.22, iron);
  surface(
    f,
    p,
    [
      [34.36, 0],
      [46.69, 0],
      [46.69, 10.38],
      [34.36, 10.38],
    ],
    0xb5ada0,
  );
  for (let j = 0; j < 8; j++) {
    const a = j * 10.05,
      b = a + 10.05;
    surface(
      f,
      p,
      [
        [a, 10.38],
        [b, 10.38],
        [b, 16.89],
        [a, 16.89],
      ],
      0xbab09f,
    );
    if (j !== 3 && j !== 4)
      surface(
        f,
        p,
        [
          [a, 0],
          [b, 0],
          [b, 10.38],
          [a, 10.38],
        ],
        0x6d594a,
      );
  }
  for (const u of [9.42, 24.16, 58.63]) shrub(f, p, u, 6.79, 3.45);
}

function school(f, p) {
  const { w, h } = f;
  if (f.base) return true;
  if (h > 60) {
    band(f, p, 63.26, 0.61, 0.52, stone);
    band(f, p, 61.22, 0.32, 0.38, brick);
    vine(f, p, 0, w, 45);
    return true;
  }
  cornice(f, p);
  if (f.front) court(f, p);
  else if (w > 120) {
    // The Concord side is in shade in the overhead images. Its fenestration
    // is an illustration based on the parallel court facade.
    for (const x of [16.27, 51.96, 86.08]) five(f, p, x);
    for (const x of [5.71, 118.41]) stack(f, p, x, 2.8);
  } else if (w > 79) {
    five(f, p, 7.63);
    five(f, p, 51.13);
    if (facing(f, 129)) {
      shelter(f, p);
      for (const y of [17.84, 26.13]) sash(f, p, 40.48, y, 4.34, 6.79, 0.13);
    }
  } else if (w > 25) {
    const seen = facing(f, 39) && w > 28.6;
    // The triple group remains visible under the ivy at the left wing.
    // Its broad middle window sits a foot lower than the court windows.
    for (const [x, width] of [
      [9.37, 1.87],
      [13.59, 3.27],
      [18.03, 1.96],
    ]) {
      const u = seen ? x : x + (w - 27.24) / 2;
      stack(f, p, u, width, false);
      const sill = Math.max(seen ? 6.66 : 7.74, ground(f, u) + 0.59);
      sash(f, p, u, sill, width, 11.27 - sill);
    }
    if (seen) vine(f, p, 20.82, w, 43);
  } else if (facing(f, 309) && w < 4.1) vine(f, p, 0, w, 42);
  return true;
}
