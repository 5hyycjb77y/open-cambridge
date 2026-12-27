// Sheraton Commander, 16 Garden Street. The walls and setbacks are the 2010
// City solid. The red rooftop sign, the side toward the Common and the white
// vestibule follow a photograph of December 27, 2026. The Garden Street wings
// were first drawn for the Charles Circuit. See walk/sheraton-commander.md.
import { arched } from "./district-stonework.mjs";
import { centres, pair, rail } from "./district-harvard-stone.mjs";

export const studies = {
  8758: {
    id: "290-3",
    sourceDate: "2010-04-14",
    sourcePeak: 93.207,
    sourceHeight: 93.5,
    name: "Sheraton Commander",
    kind: "brick",
    tone: 0x96513f,
    use: "civic",
    floors: 7,
    bearing: 56.7,
    frontWidth: 58.2,
    section: true,
    upper: true,
    blank: true,
    roof: 0x77736b,
  },
};

const chalk = 0xe5dcc6,
  limestone = 0xc9b99c,
  granite = 0xa9a093,
  dark = 0x2c3336,
  blue = 0x194976,
  iron = 0x283535,
  bronze = 0x725443,
  letterRed = 0xc4170f,
  steel = 0x24282a;
const wall = 74.5;
const near = (f) => f.dist < (f.mobile ? 230 : 430);
// The middle of each upper floor's windows, above the sidewalk.
export const floors = [19.9, 29.4, 38.9, 48.4, 57.9, 67.3];

function sash(f, p, x, y, w = 3.2, h = 5.9, out = 0) {
  p.box(x, y - h / 2 - 0.25, 0.14 + out, w + 0.5, h + 0.5, 0.26, 0xd8cfbd);
  p.glass(x, y - h / 2, 0.29 + out, w, h);
  if (!near(f)) return;
  p.box(x, y - 0.1, 0.33 + out, w, 0.2, 0.12, chalk);
  if (f.mobile) return;
  p.box(x, y - h / 2 - 0.6, 0.4 + out, w + 0.9, 0.35, 0.8, limestone);
  p.box(x, y + h / 2 + 0.25, 0.16 + out, w + 0.9, 0.6, 0.3, 0x874635);
}

// Limestone base, belt courses, dentils and the brick parapet's stone cap.
function bands(f, p, w, h) {
  const x = w / 2;
  p.box(x, 0, 0.2, w, 14.6, 0.4, granite);
  for (const [y, t, d, tone] of [[0.9, 0.5, 1, chalk], [14.6, 0.8, 1.2, chalk], [25.1, 0.5, 0.8, limestone]]) p.box(x, y, d / 2, w + 0.2, t, d, tone);
  if (h < 70) return p.box(x, h - 0.8, 0.5, w + 0.3, 0.8, 1, chalk);
  p.box(x, 62.8, 0.4, w + 0.2, 0.5, 0.8, limestone);
  p.box(x, h - 3.4, 1.1, w + 1, 0.8, 2.3, chalk);
  p.box(x, h - 0.55, 0.3, w + 0.4, 0.55, 1.4, chalk);
  if (!near(f) || f.mobile) return;
  const n = Math.round(w / 1.8);
  for (const a of centres(n, x, w / n)) p.box(a, h - 4.1, 0.7, 0.8, 0.7, 1.4, limestone);
}

function rows(f, p, xs, from = 0, to = 1e3) {
  for (const y of floors) if (y - 3.6 > from && y + 3.6 < to) for (const x of xs) sash(f, p, x, y - f.base);
}

// Seven bays on Garden Street: arched shopfronts below, small balconies above.
function wing(f, p, left) {
  const { w, h } = f,
    x = w / 2,
    bays = [0.093, 0.27, 0.386, 0.5, 0.614, 0.73, 0.907].map((t) => t * w);
  bands(f, p, w, h);
  rows(f, p, bays);
  for (const [i, t] of bays.entries()) {
    arched(p, t, 10.1, 0.46, 1.9, 1.7, 2.3, 0x31383a);
    p.glass(t, 2.4, 0.5, 3.5, 7.6, 4);
    if (near(f)) for (const y of [5.3, 7.9, 10]) p.box(t, y, 0.56, 3.7, 0.14, 0.12, granite);
    if (left) {
      p.form([[t - 2.55, 12.9, 0], [t + 2.55, 12.9, 0], [t + 2.55, 9.8, 4], [t - 2.55, 9.8, 4]], 0.5, 0x253b50);
      p.box(t, 9, 4.45, 5.1, 0.85, 0.1, blue);
    }
    if (near(f) && (i === 0 || i === 6))
      for (const y of [floors[2], floors[4]]) {
        p.box(t, y - 3.4, 1.9, 5.1, 0.25, 3.4, iron);
        p.box(t, y - 0.5, 3.6, 5.1, 0.14, 0.16, iron);
        for (const s of centres(7, t, 0.8)) p.box(s, y - 3.2, 3.6, 0.1, 2.8, 0.1, iron);
      }
  }
  if (left) {
    p.box(x, 22.5, 0.5, 26.4, 2.5, 0.7, chalk);
    p.sign(x, 22.65, 0.92, 26, 2.2, "Sheraton Commander Hotel", 0x194976, 0xfff6dc, 0, false, 0);
  } else {
    p.box(x, 9, 5, 9.4, 3.2, 10, 0x27313c);
    for (const k of pair) p.box(x + k * 4.4, 0, 9.9, 0.2, 9, 0.2, iron);
  }
}

// The entry and its canopy stand between the two wings.
export function toFrame(f, X, Y) {
  const a = X - f.X,
    b = Y - f.Y;
  return [a * f.u + b * f.v, a * f.v - b * f.u];
}
function entry(f, p) {
  let [x, z] = toFrame(f, -2979.5, -228.7);
  p.box(x, 0, z + 0.4, 10.7, 11.7, 1.4, iron);
  p.box(x, 0.3, z + 1.2, 8.7, 8.6, 0.2, 0x151a1d);
  p.glass(x, 0.5, z + 1.4, 4, 8, 4);
  p.box(x, 0.5, z + 1.5, 0.17, 8, 0.13, bronze);
  p.sign(x, 11.3, z + 1.7, 9, 1.3, "SHERATON", 0x283141, 0xe5dcc6);
  p.sign(x, 9.6, z + 1.73, 10.2, 1.5, "16 GARDEN ST", 0x283141, 0xe5dcc6);
  [x, z] = toFrame(f, -3011, -249.2);
  p.box(x, 7.9, z + 1, 16, 1.8, 17, 0x2f3842);
  for (const k of pair) p.box(x + k * 7.6, 0, z + 8.9, 0.3, 8.6, 0.3, iron);
  p.sign(x, 8.1, z + 9.6, 15.9, 1.5, "16 GARDEN ST", 0x2f3842, 0xe5dcc6);
}

// Letter strokes on a grid four wide and six high.
const glyphs = {
  S: [4, 5, 3, 6, 1, 6, 0, 5, 0, 4, 1, 3, 3, 3, 4, 2, 4, 1, 3, 0, 1, 0, 0, 1],
  H: [[0, 0, 0, 6], [4, 0, 4, 6], [0, 3, 4, 3]],
  E: [[4, 6, 0, 6, 0, 0, 4, 0], [0, 3, 3, 3]],
  R: [[0, 0, 0, 6, 3, 6, 4, 5, 4, 4, 3, 3, 0, 3], [2, 3, 4, 0]],
  A: [[0, 0, 0, 4.6, 1.4, 6, 2.6, 6, 4, 4.6, 4, 0], [0, 2.4, 4, 2.4]],
  T: [[0, 6, 4, 6], [2, 6, 2, 0]],
  O: [1, 0, 0, 1, 0, 5, 1, 6, 3, 6, 4, 5, 4, 1, 3, 0, 1, 0],
  N: [0, 0, 0, 6, 4, 0, 4, 6],
  C: [4, 5, 3, 6, 1, 6, 0, 5, 0, 1, 1, 0, 3, 0, 4, 1],
  M: [0, 0, 0, 6, 2, 2.6, 4, 6, 4, 0],
  D: [0, 0, 0, 6, 2.8, 6, 4, 4.8, 4, 1.2, 2.8, 0, 0, 0],
};
export function strokes(letter) {
  const g = glyphs[letter];
  return (Array.isArray(g[0]) ? g : [g]).flatMap((line) =>
    Array.from({ length: line.length / 2 - 1 }, (_, i) => line.slice(2 * i, 2 * i + 4)),
  );
}
export const sign = [
  { text: "SHERATON", y: 91.6, pitch: 5.2 },
  { text: "COMMANDER", y: 79.4, pitch: 5.75 },
];
const letter = { w: 3.7, h: 7.4 };

// Red open letters in two rows on a black steel frame, facing the Common.
function rooftop(f, p) {
  const mid = f.w - 29,
    z = -7;
  for (const { text, y, pitch } of sign) {
    for (const [i, x] of centres(text.length, mid, pitch).entries())
      for (const [a, b, c, d] of strokes(text[i])) {
        const X = (t) => x + (t / 4 - 0.5) * letter.w,
          Y = (t) => y + (t / 6) * letter.h;
        rail(p, X(a), Y(b) + 0.6, X(c), Y(d) + 0.6, z, 1.25, 0.9, letterRed);
        if (near(f)) rail(p, X(a), Y(b) + 0.12, X(c), Y(d) + 0.12, z + 0.47, 0.22, 0.06, 0xdf6a5c);
      }
    for (const h of [y - 0.8, y + letter.h * 0.5, y + letter.h + 1]) p.box(mid, h, z - 0.8, 55, 0.22, 0.22, steel);
  }
  for (const x of centres(8, mid, 7.4)) {
    p.box(x, wall, z - 1, 0.3, 26, 0.3, steel);
    if (!near(f)) continue;
    // Raking braces run back to the roof.
    p.box(x, wall, z - 9, 0.26, 12, 0.26, steel);
    p.box(x, wall + 11.8, z - 5, 0.22, 0.22, 8, steel);
  }
  if (near(f)) for (const x of centres(7, mid, 7.4)) for (const k of pair) rail(p, x - 3.7 * k, wall + 0.5, x + 3.7 * k, wall + 4.6, z - 1, 0.16, 0.16, steel);
}

// The long side toward the Common, with a white gabled vestibule at its corner.
function common(f, p) {
  const { w, h } = f;
  bands(f, p, w, h);
  const bays = centres(14, w / 2, 7.15);
  rows(f, p, bays);
  for (const x of bays) if (x < w - 24) sash(f, p, x, 7.4, 3.2, 6.4, 0.32);
  rooftop(f, p);
  const x = w - 15,
    out = 7;
  p.box(x, 0, out / 2, 11, 9.4, out, 0xe8e6df);
  p.form([[x - 6.3, 9.3], [x + 6.3, 9.3], [x, 14.6]], out + 0.1, 0xe8e6df);
  for (const k of pair) {
    const a = x + k * 6.6;
    // Two dark roof slopes run back to the wall.
    p.form([[a, 9.1, 0], [x, 15, 0], [x, 15, out + 0.8], [a, 9.1, out + 0.8]], 0, 0x3b4043, "plan");
    rail(p, a, 9, x, 14.8, out + 0.4, 0.5, 0.5, 0xf4f2ec);
    p.glass(x + k * 3.5, 2.4, out + 0.1, 2.6, 5.4, 4);
    p.glass(x + k * 1.05, 0.4, out + 0.14, 1.8, 7.6, 4);
  }
  // Three poles in the planted bed. The flags hang still.
  for (const [i, s] of [w - 42, w - 33, w - 24].entries()) {
    p.column(s, 0, 16, 0.5, 33, 0xd9dad6);
    p.column(s, 33, 16, 0.75, 0.6, 0xb18d3f);
    if (i === 1) for (let j = 0; j < 9; j++) p.box(s + 0.6, 23 + j * 0.7, 16, 0.9, 0.7, 0.16, j % 2 ? 0xe9e4da : 0xa8323a);
    else p.box(s + 0.6, 24, 16, 0.9, 6, 0.16, i ? 0x3f5a86 : 0xe4e2da);
  }
}

export function draw(f, p) {
  if (f.row !== 8758) return false;
  const { w, h, base } = f,
    garden = Math.abs(f.bearing - 57) < 2;
  if (f.front) {
    wing(f, p, true);
    entry(f, p);
  } else if (garden && !base && w > 50) wing(f, p, false);
  else if (!base && w > 95 && Math.abs(f.bearing - 147.3) < 1) common(f, p);
  else if (w > 8 && h > 7) {
    const n = Math.max(1, Math.round(w / 8));
    if (!base && h > 50) {
      bands(f, p, w, h);
      for (const x of centres(n, w / 2, w / n)) sash(f, p, x, 7.4, 3.2, 6.4, 0.32);
    }
    if (h > 14) rows(f, p, centres(n, w / 2, w / n), base, base + h);
  }
  return true;
}
