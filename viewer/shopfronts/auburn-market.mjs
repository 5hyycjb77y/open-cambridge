// The returning corner at Mt Auburn separates the long display canopy
// from the short entrance canopy. The lower row of shops is nearly one
// floor below the walk at the street. Keep all three on the City datum.
import { door, ground } from "../neighborhood-east-joinery.mjs";
import { pivot } from "../neighborhood-joinery.mjs";
import { arcade } from "./arcade.mjs";
import { band, facing, letters, light } from "./joinery.mjs";
import { shrub, surface } from "./shed-parts.mjs";

export const auburnMarket = {
  8058: {
    address: "699 Mt Auburn St",
    kind: "brick",
    tone: 0x88493a,
    use: "shop",
    bearing: 173.7,
    frontWidth: 156.9,
    floors: 1,
    minW: 2.2,
    minH: 5,
    requiresTerrain: true,
    surveyBase: 26.18,
    paint: market,
    exteriorNote:
      "The grocery entrance is under the short east canopy. The shop windows near the far end follow the lower parking grade. The signs recall the 2016 and 2019 views. The shaded glazing, returns and flowers are illustrative.",
  },
};

const cream = 0xe1cfb1,
  stone = 0xc9ad89,
  chalk = 0xf2eee4,
  iron = 0x354248,
  zinc = 0x727779,
  brick = 0x814235,
  green = 0x387444;

// Shallow projecting ribs pick out the upper, sand-coloured wall. At
// the street that face starts on top of the long white canopy.
function parapet(f, p, piers, low) {
  const top = f.h;
  band(f, p, low, top - low, 0.14, stone);
  band(f, p, top - 1.09, 0.85, 0.42, cream);
  band(f, p, top - 0.24, 0.25, 0.61, zinc);
  for (const x of piers) {
    p.box(x, low, 0.26, 1.14, top - low - 0.24, 0.63, cream);
    if (f.fine) p.box(x, low, 0.58, 0.27, top - low - 0.24, 0.093, 0xf1dfbf);
  }
}

function marketName(f, p, x, y) {
  if (f.dist > 254) return;
  letters(f, p, x - 2.26, y - 3.97, 0.78, 13.02, 7.91, "Star", 0x224c82);
  letters(f, p, x + 0.09, y - 4.64, 0.79, 8.05, 3.07, "Market", green);
  // Five points on both returns of the corner. Leave the star visible
  // between the two sign distances on small screens.
  const at = (i) => {
    const a = (Math.PI * i) / 5,
      r = i % 2 ? 1.43 : 3.48;
    return [x + 6.47 + Math.sin(a) * r, y - 0.48 + Math.cos(a) * r, 0.81];
  };
  for (let i = 0; i < 10; i++) p.form([[x + 6.47, y - 0.48, 0.81], at(i), at(i + 1)], 0, 0x638c3a);
}

// Strip the solid below each canopy and let light in at both short
// ends. The street opening and entrance sit on different wall lines.
const shade = 18.7,
  entry = 15.54;
function fascia(f, p, top, depth) {
  f.recess = arcade(f, top, [[-Infinity, Infinity, depth]]);
  band(f, p, top, f.h - top, 0.17, chalk);
  band(f, p, f.h - 0.19, 0.23, 0.3, zinc);
  if (!depth) return;
  p.form(
    [
      [0, top, 0.1],
      [0, top, -depth],
      [f.w, top, -depth],
      [f.w, top, 0.1],
    ],
    0,
    0xd0cabe,
    "plan",
  );
  if (f.fine) {
    const count = Math.round(f.w / 7.86);
    for (let i = 1; i < count; i++)
      p.box((f.w * i) / count, top, 0.162, 0.043, f.h - top - 0.2, 0.035, 0xbdb9ad);
  }
}

function displays(f, p) {
  const depth = 8.25;
  fascia(f, p, shade, depth);
  const inner = pivot(p, 0, -depth, 0);
  for (let i = 0; i < 5; i++) {
    const x = 121.48 + 7.85 * i;
    inner.box(x, 7.36, 0.108, 5.82, 4.26, 0.24, chalk);
    light(f, inner, x, 11.64, 5.67, 6.21, { frame: zinc, bar: 0.1, kind: 4 });
    inner.box(x, 11.41, 0.214, 5.88, 0.18, 0.36, cream);
  }
  p.apron([
    [0, -depth],
    [f.w, -depth],
    [f.w, 2.14],
    [0, 2.14],
  ]);
}

function corner(f, p, coffee) {
  const depth = coffee ? 1.39 : 2.04,
    top = 16.28;
  const openings = coffee
    ? [
        [2.39, 10.12],
        [11.47, 19.31],
      ]
    : [[2.24, 19.55]];
  const runs = [];
  let last = -Infinity;
  for (const [a, b] of openings) {
    runs.push([last, a, 0], [a, b, depth]);
    last = b;
    for (const x of [a, b]) p.box(x, 5.02, -depth / 2, 0.14, top - 5.02, depth + 0.12, brick);
    p.box((a + b) / 2, top - 0.08, -depth / 2, b - a, 0.13, depth, 0x6d5144);
  }
  runs.push([last, Infinity, 0]);
  f.recess = arcade(f, top, runs);
  const inner = pivot(p, 0, -depth, 0);
  for (const x of coffee ? [7.25, 16.13] : [4.63]) {
    const w = coffee && x > 10 ? 5.32 : 3.17;
    light(f, inner, x, 9.63, w, 6.14, { cols: 2, rows: 2, split: 0.34, frame: zinc, kind: 4 });
    inner.box(x, 9.36, 0.23, w + 0.19, 0.25, 0.43, cream);
  }
  parapet(f, p, [0.58, f.w - 0.58], 21.11);
  band(f, p, 18.56, 2.68, 0.17, chalk);
  for (const x of [1.07, f.w - 1.07]) {
    p.box(x, 18.15, 0.162, 2.23, 4.1, 0.39, brick);
    p.box(x, 22.21, 0.212, 2.38, 0.32, 0.56, cream);
  }
  if (coffee) letters(f, p, 10.78, 18.77, 0.48, 17.19, 2.4, "STARBUCKS COFFEE", 0x174634);
  else marketName(f, p, 11.18, 31.51);
}

function flowers(p, x, d, y) {
  const wood = 0xa88051;
  p.box(x, y + 1.87, d, 5.93, 0.42, 2.66, wood);
  for (const u of [x - 2.68, x + 2.68])
    for (const v of [d - 1.1, d + 1.1]) p.box(u, y - 0.31, v, 0.19, 2.39, 0.19, wood);
  p.box(x, y + 0.25, d, 5.86, 0.22, 2.6, wood);
  for (let i = 0; i < 6; i++) {
    const u = x + (i - 2.5) * 0.92,
      h = 0.48 + (i % 3) * 0.14;
    p.box(u, y + 2.29, d, 0.8, h, 1.84, 0x516636);
    p.box(u, y + 2.26 + h, d, 0.65, 0.21, 1.72, [0xedc957, 0xd08c98, 0xf2eada][i % 3]);
  }
}

// The 2021 ground scan just outside the short canopy sits about two
// feet above Walk's smoothed terrain. Use the level under the canopy
// for both leaves, tapering down in three directions to meet the walks.
const landing = 8.84;
function approach(f, p, depth) {
  const draw = p.object ?? p.form;
  const left = -21.98,
    right = f.w + 21.5,
    end = 17.7;
  const apron = 0xc6bdae;
  p.box(f.w / 2, landing - 3.86, -depth / 2, f.w, 3.86, depth, apron);
  p.apron([
    [left, -depth],
    [0, -depth],
    [0, 17.8],
    [-5, 17.8],
    [left, 26.83],
  ]);
  for (const [l, r] of [
    [left, 0],
    [0, f.w],
    [f.w, right],
  ]) {
    const high = (x, d) => (x === 0 || x === f.w ? landing : ground(f, x, d));
    if (l !== 0)
      draw(
        [
          [l, high(l, -depth), -depth],
          [l, high(l, 0), 0],
          [r, high(r, 0), 0],
          [r, high(r, -depth), -depth],
        ],
        0,
        apron,
        "plan",
      );
    draw(
      [
        [l, high(l, 0), 0],
        [l, ground(f, l, end), end],
        [r, ground(f, r, end), end],
        [r, high(r, 0), 0],
      ],
      0,
      apron,
      "plan",
    );
  }
}

function grocery(f, p) {
  const depth = 7.38,
    x = 4.33;
  fascia(f, p, entry, depth);
  const inner = pivot(p, 0, -depth, 0);
  // The upper triangles continue behind the adjoining return. Bring
  // the sand-coloured course to the back edge of the canopy only.
  inner.box(f.w / 2, f.h, -1.19, f.w + 0.07, 36.57 - f.h, 2.71, stone);
  inner.box(f.w / 2, 35.48, 0.25, f.w + 0.1, 0.85, 0.44, cream);
  inner.box(f.w / 2, 36.33, 0.27, f.w + 0.1, 0.25, 0.67, zinc);
  approach(f, p, depth);
  if (f.dist < 310) crossing(f, p, 5.46, 17.89, 33.16, 10);
  door(f, inner, x, 6.21, 6.22, iron, 0.174, landing + 0.12);
  inner.box(x, landing + 3.34, 0.352, 6.18, 0.27, 0.073, zinc);
  inner.box(x, entry - 0.21, 0.194, 6.5, 0.22, 0.43, zinc);
  if (f.dist < 232) {
    flowers(p, 15.79, 2.02, landing - 0.33);
    flowers(p, 15.79, -2.01, landing);
  }
}

function east(f, p) {
  const piers = [0.84, 23.64, 47.37, 71.73, 94.98];
  parapet(f, p, piers, 21.01);
  const runs = [];
  let last = -Infinity;
  for (let i = 1; i < piers.length; i++) {
    const a = piers[i - 1] + 1.63,
      b = piers[i] - 1.63,
      x = (a + b) / 2;
    runs.push([last, a, 0], [a, b, 0.94]);
    last = b;
    for (const u of [a, b]) p.box(u, 1.1, -0.46, 0.1, 13.81, 1.08, brick);
    p.box(x, 14.78, -0.41, b - a, 0.2, 1.11, 0x694238);
    p.box(x, 17.35, 0.084, b - a, 3.43, 0.23, chalk);
    if (i > 1) letters(f, p, x, 17.74, 0.32, 13.22, 2.74, ["PHARMACY", "FLOWERS", "LIQUORS"][i - 2], iron);
  }
  runs.push([last, Infinity, 0]);
  f.recess = arcade(f, 14.89, runs);
  for (const u of piers) {
    p.box(u, 14.84, 0.111, 2.01, 6.58, 0.31, brick);
    p.box(u, 21.42, 0.181, 2.27, 0.28, 0.46, cream);
  }
  p.apron([
    [0, -0.96],
    [f.w, -0.96],
    [f.w, 1.54],
    [82, 1.7],
    [64.72, 14.32],
    [48.63, 21.39],
    [29.77, 23.81],
    [0, 24.48],
  ]);
  if (f.dist < 285)
    for (const x of [14.1, 25.34, 34.6]) {
      const y = ground(f, x, 13.51);
      p.box(x, y - 0.32, 13.51, 4.91, 0.77, 4.91, 0x8d7760);
      shrub(f, p, x, 13.51, 6.38);
    }
}

// Follow the painted crossings in the 2023 and 2026 aerials. Break the
// long edges into strips so the walk grade can vary across each bay.
function crossing(f, p, x, start = 2, length = 20, bars = 6) {
  const mark = (a, b, c, d) =>
    surface(
      f,
      p,
      [
        [x + a, c],
        [x + b, c],
        [x + b, d],
        [x + a, d],
      ],
      chalk,
      0.435,
    );
  const end = start + length;
  for (const a of [-4.39, 3.66]) for (let d = start; d < end; d += 5) mark(a, a + 0.73, d, Math.min(d + 5, end));
  for (let i = 0; i < bars; i++) {
    const d = start + 0.26 + ((length - 4) * i) / (bars - 1);
    surface(
      f,
      p,
      [
        [x - 3.66, d + 2.2],
        [x + 3.66, d],
        [x + 3.66, d + 1.24],
        [x - 3.66, d + 3.44],
      ],
      chalk,
      0.432,
    );
  }
}

function shops(f, p) {
  band(f, p, 20.12, f.h - 20.12, 0.24, 0x968b7c);
  band(f, p, 20, 0.24, 0.42, cream);
  band(f, p, f.h - 0.22, 0.24, 0.46, zinc);
  for (const u of [0.91, 19.57, 38.98, 58.87, 79.66, 98.15, 118.69]) {
    p.box(u, 0, 0.129, 1.63, 20.03, 0.32, brick);
    p.box(u, 19.88, 0.21, 1.92, 0.27, 0.57, cream);
  }
  for (const [a, b] of [
    [2.07, 18.48],
    [20.76, 37.7],
    [40.21, 57.36],
    [60.22, 69.73],
    [74.67, 78.32],
    [80.76, 84.67],
    [91.9, 96.78],
    [106.06, 117.32],
  ]) {
    const x = (a + b) / 2,
      sill = Math.max(0.78, ground(f, a) + 0.38, ground(f, b) + 0.38);
    light(f, p, x, sill, b - a, 6.11 - sill, { frame: iron, cols: Math.ceil((b - a) / 4.6) });
    p.box(x, sill - 0.25, 0.207, b - a + 0.24, 0.23, 0.47, 0xbdb4a1);
  }
  letters(f, p, 80.33, 15.04, 0.49, 22.1, 4.41, "SHOE REPAIR", chalk);
  letters(f, p, 109.34, 7.38, 0.34, 7.5, 1.65, "CLEANERS", iron, chalk);
  p.apron([
    [-19.1, 0],
    [118.86, 0],
    [118.86, 1.59],
    [-19.1, 1.59],
  ]);
  p.apron([
    [-22.97, 21.99],
    [115.55, 21.98],
    [116.76, 23.77],
    [115.34, 24.98],
    [-22.97, 25.38],
  ]);
  if (f.dist < 310) for (const x of [-30.2, -4.17, 34.33, 82.98]) crossing(f, p, x);
}

function market(f, p) {
  const { w, base, h } = f;
  if (base) {
    if (w > 156 && w < 158 && facing(f, 174)) {
      parapet(f, p, [0.57, 17.6, 34.45, 51.19, 68.4, 85.28, 102.19, 118.61, 135.75, 156.25], 0);
      marketName(f, p, 141.43, 10.36);
    } else if (facing(f, 354) && w > 16 && w < 17 && h > 14) parapet(f, p, [0.61, f.w - 0.61], 0);
  } else if (f.front) displays(f, p);
  else if (facing(f, 174) && w > 21 && w < 22) corner(f, p, true);
  else if (facing(f, 84) && w > 21.9 && w < 22.1) corner(f, p, false);
  else if (facing(f, 84) && w > 21.3 && w < 21.6) grocery(f, p);
  else if (w > 8 && w < 8.5) fascia(f, p, shade, null);
  else if (w > 7.25 && w < 7.49) fascia(f, p, entry, null);
  else if (facing(f, 84) && w > 95 && w < 97) east(f, p);
  else if (facing(f, 84) && w > 119 && w < 121) shops(f, p);
  else if (w > 18) {
    band(f, p, h - 0.26, 0.28, 0.43, zinc);
    if (w > 100) band(f, p, h - 1.76, 1.46, 0.21, 0xa29481);
    else if (facing(f, 354) && w > 52 && w < 54) band(f, p, 20.12, h - 20.39, 0.24, 0x968b7c);
  }
  return true;
}
