// One City solid for 92 and 94 Hampshire. Windsor and Hampshire
// meet at an oblique corner. Set the pair of oak leaves on the chord
// joining the two actual wall ends, below the uncut square fascia.
import { pivot } from "../neighborhood-joinery.mjs";
import { door, ground } from "../neighborhood-east-joinery.mjs";
import { arcade } from "./arcade.mjs";
import { band, facing, letters, light } from "./joinery.mjs";
import { surface } from "./shed-parts.mjs";

export const windsorCorner = {
  15066: {
    bearing: 48.36,
    frontWidth: 48.64,
    kind: "brick",
    tone: 0x824338,
    minW: 2.25,
    minH: 7,
    floors: 3,
    paint: exterior,
    exteriorNote:
      "A November 2024 view shows two oak doors with diamond lights on the Windsor corner, a second Hampshire door, glass blocks, and a balcony high above the low roof. The shop at 94 has a separate recessed entrance. The return around the corner, service doors and unseen windows are estimates.",
  },
};

const tar = 0x272630,
  lead = 0x555357,
  grey = 0x857e78,
  nickel = 0xaaa298,
  chalk = 0xe6e2de;
const oak = 0xb17b54,
  green = 0x93a49e,
  iron = 0x313437,
  plum = 0x54332b;
const opening = 9.23,
  cut = 3.58,
  halfTurn = ((107.69 - 48.36) * Math.PI) / 360;

function oakLeaf(f, p, x, width, y, side) {
  p.box(x, y + 0.085, 0.025, width, 6.77, 0.14, oak);
  const u = x + side * (width / 2 - 0.24);
  p.box(u, y + 2.97, 0.134, 0.23, 0.97, 0.077, nickel);
  if (f.fine) p.box(u, y + 3.12, 0.216, 0.088, 0.66, 0.118, lead);
  p.box(x, y + 5.05, 0.122, 0.71, 0.71, 0.076, iron, Math.PI / 4);
  if (f.fine) p.box(x, y + 5.13, 0.174, 0.55, 0.55, 0.055, 0x1d232c, Math.PI / 4);
}

function cornerDoors(f, p) {
  const start = cut * Math.cos(2 * halfTurn),
    depth = cut * Math.sin(2 * halfTurn);
  const onChord = pivot(p, -start, -depth, -halfTurn),
    span = 2 * cut * Math.cos(halfTurn);
  const middle = span / 2,
    y = ground(f, 0);
  onChord.box(middle, y - 0.25, -0.14, span, 0.34, 0.46, grey);
  onChord.box(middle, y, -0.142, span, opening - y + 0.04, 0.21, tar);
  for (const side of [-1, 1])
    oakLeaf(f, onChord, middle + side * (span / 4 - 0.033), span / 2 - 0.18, y, -side);
  p.form(
    [
      [0, opening, 0],
      [-start, opening, -depth],
      [cut, opening, 0],
    ],
    0,
    tar,
    "plan",
  );
  // The walk curves away from the building a little at this corner.
  surface(
    f,
    p,
    [
      [cut, -0.06],
      [-start, -depth - 0.06],
      [-start - 1.28, -depth + 0.86],
      [-1.33, 1.67],
      [cut, 1.45],
    ],
    grey,
  );
  letters(f, onChord, middle, 7.92, 0.013, 1.47, 0.77, "92", chalk);
}

// Translucent block bands surround the clear, wider poster windows.
// A single reflection spans each block section behind the mortar.
function blocks(f, p, a, b) {
  const w = b - a,
    x = (a + b) / 2;
  light(f, p, x, 4.65, w - 0.11, 4.43, {
    kind: 4,
    frame: grey,
    bar: 0.065,
    rows: 7,
    cols: Math.max(1, Math.round(w / 0.68)),
    z: 0.174,
  });
  if (f.fine) p.box(x, 4.39, 0.092, w, 0.24, 0.435, plum);
}
function insert(f, p, x, w) {
  light(f, p, x, 4.65, w, 4.43, { kind: 6, seed: 0.87, frame: nickel, z: 0.225 });
  p.box(x, 4.39, 0.164, w + 0.13, 0.191, 0.39, nickel);
}

function fascia(f, p) {
  const w = f.w;
  p.box(w / 2, opening, 0.169, w + 0.29, 5.54, 0.491, tar);
  p.box(w / 2, 14.68, 0.21, w + 0.46, 0.16, 0.659, lead);
  if (f.fine)
    for (const x of [7.44, 24.92, 41.78]) {
      p.box(x, 14.06, 0.76, 0.083, 0.093, 1.18, nickel);
      p.box(x, 13.78, 1.27, 0.222, 0.4, 0.24, nickel);
      p.box(x, 13.732, 1.262, 0.256, 0.049, 0.28, chalk);
    }
}

function hampshire(f, p) {
  f.recess = arcade(f, opening, [
    [-Infinity, cut, null],
    [cut, 31.68, 0],
    [31.68, 35.57, 1.04],
    [35.57, Infinity, 0],
  ]);
  fascia(f, p);
  cornerDoors(f, p);
  for (const [a, b] of [
    [cut, 8.35],
    [12.13, 15.11],
    [18.36, 21.17],
    [23.19, 25.13],
    [28.49, 31.68],
    [35.57, 38.97],
    [42.84, 46.72],
  ])
    blocks(f, p, a, b);
  for (const [x, w] of [
    [10.24, 3.45],
    [16.74, 2.93],
    [26.82, 3.04],
    [40.88, 3.57],
  ])
    insert(f, p, x, w);
  p.box(22.18, 0, 0.054, 2, opening, 0.193, tar);
  p.box(22.18, 3.78, 0.241, 1.81, 3.39, 0.242, plum);
  p.box(22.18, 4, 0.37, 1.51, 2.94, 0.052, chalk);
  if (f.fine)
    for (let i = 0; i < 7; i++) p.box(22.18, 4.39 + 0.326 * i, 0.412, i % 3 ? 0.992 : 1.22, 0.054, 0.038, grey);
  p.box(47.68, -0.18, 0.098, 1.94, opening + 0.19, 0.242, tar);
  const other = pivot(p, 33.625, -0.912, 0);
  for (const x of [31.68, 35.57]) p.box(x, 0.08, -0.5, 0.18, opening, 1.12, tar);
  other.box(0, 0.16, -0.087, 3.88, opening, 0.108, tar);
  oakLeaf(f, other, 0, 3.34, ground(f, 33.625, -0.9), -1);
  other.box(0, opening - 0.19, 0.42, 3.9, 0.22, 1.01, tar);
  surface(
    f,
    p,
    [
      [31.61, -0.96],
      [35.62, -0.96],
      [35.62, 1.08],
      [31.61, 1.08],
    ],
    grey,
  );
  // A screen above the right half rises another two feet. Preserve the
  // lower deck at the surveyed height, including its rooftop equipment.
  p.box(36.34, 13.9, -0.24, 24.56, 2.85, 0.37, green);
  p.box(36.34, 16.73, -0.24, 24.7, 0.19, 0.57, nickel);
  p.box(24.13, 13.87, -4.25, 0.32, 2.83, 8.25, grey);
  p.box(24.13, 16.68, -4.25, 0.47, 0.18, 8.49, nickel);
}

function windsor(f, p) {
  const w = f.w;
  f.recess = arcade(f, opening, [
    [-Infinity, w - cut, 0],
    [w - cut, Infinity, null],
  ]);
  fascia(f, p);
  blocks(f, p, 31.24, 33.55);
  insert(f, p, 35.21, 3.02);
  blocks(f, p, 36.91, w - cut);
  light(f, p, 10.92, 5.65, 2.39, 3.25, { frame: nickel, kind: 2, rows: 2 });
  p.box(3.12, 0.04, 0.127, 3.33, 6.96, 0.304, iron);
  p.box(3.12, 7.06, 0.239, 3.65, 0.19, 0.74, nickel);
  surface(
    f,
    p,
    [
      [1.24, 0],
      [5.01, 0],
      [5.01, 1.94],
      [1.24, 2.69],
    ],
    grey,
  );
  // Chimney and sign are on Windsor. Neither is a traffic sign.
  p.box(20.47, 13.81, -0.27, 2.03, 6.6, 1.54, lead);
  p.box(20.47, 20.33, -0.27, 2.29, 0.49, 1.89, grey);
  for (const y of [11.12, 14.56]) p.box(10.65, y, 1.81, 0.162, 0.134, 3.93, iron);
  p.box(10.65, 10.91, 2.34, 0.53, 3.92, 3.33, plum);
  for (const side of [-1, 1]) {
    const sign = pivot(p, 10.65 + side * 0.27, 2.34, (side * Math.PI) / 2);
    sign.box(0, 11.05, 0.024, 3.14, 3.63, 0.077, chalk);
    for (const [y, word, width] of [
      [13.43, "Food", 2.29],
      [12.39, "&", 0.78],
      [11.39, "Drinks", 2.76],
    ])
      letters(f, sign, 0, y, 0.098, width, 1.18, word, iron);
  }
}

function sash(f, p, x, y, w, h, pair = true) {
  light(f, p, x, y, w, h, { kind: 0, frame: iron, rows: 2, cols: pair ? 2 : 1, bar: 0.166, split: 0.54 });
  if (!f.fine) return;
  for (const side of [-1, 1]) {
    p.box(x + side * (w / 2 + 0.211), y - 0.18, 0.12, 0.244, h + 0.43, 0.39, chalk);
    p.box(x, side === 1 ? y + h + 0.094 : y - 0.26, 0.134, w + 0.67, 0.17, 0.35, chalk);
    if (pair) p.box(x + (side * w) / 4, y + h * 0.54, 0.264, 0.061, h * 0.46, 0.076, iron);
  }
}

function balcony(f, p) {
  for (const [x, w] of [
    [7.86, 2.72],
    [15.88, 2.95],
    [27.59, 6.13],
    [39.04, 5.98],
  ]) {
    sash(f, p, x, 10.71, w, 5.98, w > 4);
    if (w > 4) sash(f, p, x, 0.99, w, 5.76);
  }
  light(f, p, 11.42, 9.75, 2.84, 6.75, { frame: chalk, kind: 1, rows: 2 });
  p.box(9.08, 8.91, 1.34, 9.47, 0.57, 2.94, chalk);
  p.box(9.08, 11.99, 2.64, 9.31, 0.13, 0.154, iron);
  for (const u of [4.51, 13.65]) p.box(u, 11.99, 1.41, 0.137, 0.13, 2.61, iron);
  for (let i = 0; i <= 20; i++) p.box(4.51 + 0.457 * i, 9.42, 2.64, i % 5 ? 0.062 : 0.109, 2.65, 0.106, iron);
  if (f.fine)
    for (const x of [4.51, 13.65])
      for (let i = 0; i < 5; i++) p.box(x, 9.42, 0.43 + 0.45 * i, 0.063, 2.65, 0.082, iron);
}

// Formaggio has its own inset below the taller wing, around 55 ft
// along Hampshire from the oak leaves. The two openings flanking the
// entrance and the divided display are all in the plane of this wall.
function shop(f, p) {
  const a = 3.09,
    b = 9.72,
    d = 3.43;
  f.recess = arcade(f, 10.8, [
    [-Infinity, a, 0],
    [a, b, d],
    [b, Infinity, 0],
  ]);
  for (const [u, v] of [
    [0, a],
    [b, f.w],
  ]) {
    p.box((u + v) / 2, -0.16, 0.087, v - u, 11.42, 0.252, lead);
    p.box((u + v) / 2, 2.43, 0.198, v - u, 0.154, 0.49, nickel);
  }
  for (const x of [a, b]) p.box(x, 0, -d / 2, 0.187, 10.75, d + 0.32, lead);
  p.box((a + b) / 2, 10.55, -d / 2, b - a, 0.27, d + 0.3, iron);
  const inner = pivot(p, 0, -d, 0);
  const x = (a + b) / 2;
  door(f, inner, x, 3.48, 7.69, iron, 0.277, ground(f, x, -d));
  for (const u of [a + 1.04, b - 1.04])
    light(f, inner, u, 1.38, 1.08, 6.89, { frame: iron, kind: 6, seed: 0.15 });
  for (const [u, w, n] of [
    [2, 1.46, 1],
    [10.96, 1.93, 1],
    [18.17, 11.35, 4],
    [28.83, 6.83, 2],
  ]) {
    light(f, p, u, 2.63, w, 7.84, {
      kind: 6,
      seed: 0.13,
      frame: iron,
      cols: n,
      rows: 2,
      split: 0.727,
      z: 0.322,
    });
  }
  band(f, p, 11.08, 0.48, 0.46, chalk);
  p.box(x, 8.16, 0.375, b - a + 0.19, 2.3, 0.67, iron);
  letters(f, p, x, 8.96, 0.789, 5.61, 1.39, "FORMAGGIO", chalk);
  letters(f, p, x, 8.28, 0.79, 3.61, 0.73, "KITCHEN", chalk);
  surface(
    f,
    p,
    [
      [a, -d],
      [b, -d],
      [b, 1.17],
      [a, 1.17],
    ],
    grey,
  );
  for (const x of [6.46, 18.71, 29.07]) for (const y of [14.73, 25.11]) sash(f, p, x, y, 6.19, 5.69);
}

function exterior(f, p) {
  const { h, w, base } = f;
  if (!base && h < 15) {
    if (f.front) hampshire(f, p);
    else if (facing(f, 107.69)) windsor(f, p);
    else band(f, p, 13.42, 0.61, 0.21, lead);
    return true;
  }
  f.kind = "wood";
  f.tone = green;
  band(f, p, h - 1, 0.48, 0.42, chalk);
  band(f, p, h - 0.51, 0.39, 0.62, chalk);
  band(f, p, h - 0.14, 0.14, 0.73, lead);
  if (w <= 5) return true;
  if (base) balcony(f, p);
  else if (facing(f, 47)) shop(f, p);
  else {
    const xs =
      w > 50
        ? [5.91, 16.48, 27.3, 38.54, 49.3]
        : w > 30
          ? [5.22, 16.17, 26.61]
          : w > 16
            ? [5.12, 14.22]
            : [w / 2];
    for (const x of xs)
      for (const y of [14.73, 25.11]) sash(f, p, x, y, Math.min(5.74, w * 0.28), 5.69, w > 16);
    if (facing(f, 355)) {
      door(f, p, 10.56, 3.47, 7.7, lead, 0.239);
      for (const x of [4.4, 15.83])
        light(f, p, x, 2.6, 4.6, 7.78, { frame: iron, rows: 2, split: 0.73, kind: 6, seed: 0.2 });
      band(f, p, 11.08, 0.49, 0.47, chalk);
    } else if (facing(f, 286))
      for (const x of xs.slice(1, -1)) light(f, p, x, 4.37, 3.87, 4.43, { frame: iron, kind: 1, rows: 2 });
  }
  return true;
}
