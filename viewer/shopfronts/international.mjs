// 102 Columbia. The display sill runs much higher than the door handle.
// The plywood, glass and grille sit on different planes beneath the old
// shingled canopy. The later blue panel stands in front of a long fascia.
import { door, ground } from "../neighborhood-east-joinery.mjs";
import { disk, rail, stroke } from "../district-stonework.mjs";
import { coversRoof } from "./flat-roof.mjs";
import { band, facing, letters, light } from "./joinery.mjs";
import { roofAt } from "./shed-parts.mjs";

export const convenience = {
  14374: {
    bearing: 292.5,
    frontWidth: 21.018,
    kind: "brick",
    tone: 0x973f34,
    roof: 0x716d68,
    floors: 1,
    upper: false,
    seams: true,
    paint: store,
    exteriorNote:
      "Three undated views show the high shop glass, brick doorway and two versions of the sign. The drawing uses the view with the raised blue panel and painted base. The 2021 scan fixes the pitch of the front shingles. The side hardware, grille, colors, sign details and roof finishes are estimates.",
  },
};
const dark = 0x342829,
  metal = 0xb5b6b3,
  zinc = 0x878989,
  steel = 0x66605a,
  porcelain = 0xe3ddc9;
const red = 0x912d2c,
  blue = 0x173560,
  lemon = 0xd0a041,
  ink = 0x201e1e;

function marquee(f, p) {
  const w = f.w + 0.06,
    run = 1.883;
  p.box(f.w / 2, 9.06, run / 2, w, 0.19, run, 0xb5a990);
  for (const x of [-0.02, f.w + 0.02]) {
    p.form(
      [
        [x, 9.21, 0.006],
        [x, 9.21, run],
        [x, 11.39, 0.006],
      ],
      0,
      0x763e39,
      "side",
    );
    if (f.fine) p.box(x, 9.07, run / 2, 0.05, 0.24, run, steel);
  }
  // Four overlapping courses. Keep the step in each butt and the
  // little wedge of red showing on the return at either end.
  const end = (x, i, tip) => [x, 11.38 - 0.529 * i - 0.551 * tip, 0.03 + (run * (i + tip)) / 4 + 0.08 * tip];
  for (let j = 0; j < 4; j++) {
    const a = end(-0.04, j, 0),
      b = end(-0.04, j, 1),
      c = end(w, j, 1),
      d = end(w, j, 0);
    p.form([a, b, c, d], 0, [0x774439, 0x8e5747, 0x7c5040, 0x855043][j], "plan");
    p.box(f.w / 2, b[1] - 0.068, b[2] - 0.045, w + 0.1, 0.078, 0.142, dark);
    if (f.fine)
      for (let x = 0.36 + 0.225 * (j % 2); x < w - 0.08; x += 0.655) {
        if (x > 5.16 && x < 16.5) continue;
        p.form(
          [
            [x, a[1] + 0.016, a[2]],
            [x, b[1] + 0.016, b[2]],
            [x + 0.042, b[1] + 0.016, b[2]],
            [x + 0.042, a[1] + 0.016, a[2]],
          ],
          0,
          0x53342d,
          "plan",
        );
      }
  }
  // A wide pale cover with a smaller blue strip at its left. It falls
  // over the shingle edges, including the lip of the lowest course.
  for (const [l, r, depth, color] of [
    [4.74, 16.52, 0.17, 0xdcd7c8],
    [4.92, 8.98, 0.205, 0x254979],
  ]) {
    p.form(
      [
        [l, 11.33, depth],
        [l, 9.32, run + depth],
        [r, 9.32, run + depth],
        [r, 11.33, depth],
      ],
      0,
      color,
      "plan",
    );
  }
  p.box(10.63, 9.27, run + 0.11, 11.78, 0.12, 0.174, porcelain);
  if (f.dist > 180) return;
  for (const x of [4.1, 10.64, 16.81]) {
    p.box(x, 8.95, 1.12, 4.19, 0.13, 0.57, zinc);
    if (f.fine) p.box(x, 8.902, 1.12, 3.84, 0.067, 0.4, 0xfff7d6);
  }
}

function signs(f, p) {
  const x = 10.26;
  band(f, p, 11.37, 1.59, 0.26, metal);
  band(f, p, 12.89, 0.215, 0.47, porcelain);
  for (const u of [2.98, 17.67]) {
    p.box(u, 11.46, 0.294, 5.49, 1.38, 0.125, 0xced8d9);
    letters(f, p, u, 11.87, 0.383, 4.26, 0.79, "LOTTERY", 0x536276);
  }
  for (const u of [8.41, 11.38]) {
    p.box(u, 12.47, 0.062, 0.095, 1.77, 0.128, dark);
    p.box(u, 13.69, -0.689, 0.09, 0.106, 1.51, dark);
  }
  p.box(9.89, 14.13, 0.038, 3.08, 0.098, 0.116, dark);
  p.box(10.18, 13.01, -0.679, 0.127, 1.92, 0.153, dark);
  if (f.fine) {
    rail(p, 8.49, 13.03, 9.94, 14.13, 0.055, 0.094, 0.135, dark);
    p.box(10.18, 14.24, -0.602, 0.13, 0.097, 1.31, dark);
  }
  p.box(x, 11.56, 0.35, 8.37, 2.35, 0.53, 0x2c282c);
  p.box(x, 11.63, 0.625, 8.22, 2.2, 0.072, 0x152347);
  p.box(x, 13.17, 0.679, 3.97, 0.519, 0.054, lemon);
  letters(f, p, x, 13.079, 0.729, 4.25, 0.737, "INTERNATIONAL", ink);
  letters(f, p, x, 11.56, 0.696, 5.24, 1.74, "CONVENIENCE", 0xfffced);
  if (f.dist > 194) return;
  for (const u of [7.04, 13.5]) {
    p.box(u, 11.77, 0.681, 1.33, 1.824, 0.069, porcelain);
    // A small crate of produce on each side of the lettering.
    for (const [j, color] of [0x64874d, red, lemon, 0x709433, 0xd1502a].entries()) {
      const dx = u + 0.67 * Math.cos(1.49 * j + 0.202) * 0.5,
        y = 13.073 - j * 0.14,
        z = 0.738 + j * 0.012;
      disk(p, dx, y, z, 0.26, color, 11);
      if (f.fine) {
        stroke(p, dx, y + 0.216, dx + 0.08, y + 0.341, z + 0.006, 0.045, dark);
        p.form(
          [
            [dx, y + 0.22],
            [dx - 0.171, y + 0.235],
            [dx - 0.221, y + 0.337],
            [dx - 0.045, y + 0.287],
          ],
          z + 0.009,
          0x536729,
        );
      }
    }
    p.form(
      [
        [u - 0.579, 12.39],
        [u - 0.419, 11.904],
        [u + 0.419, 11.904],
        [u + 0.579, 12.39],
      ],
      0.829,
      0x9b6231,
    );
    if (f.fine)
      for (const v of [12.005, 12.2, 12.355]) stroke(p, u - 0.451, v, u + 0.451, v, 0.84, 0.043, 0xe2b761);
  }
}

function display(f, p) {
  // The curb is continuous under the projecting shutter. The right
  // jamb and the outer end of the first window share a brick pier.
  const tones = [
    [174, 53, 56],
    [204, 77, 44],
    [213, 141, 44],
    [206, 175, 52],
    [137, 164, 56],
  ];
  const left = 1.98,
    w = 13.26;
  p.box(left + w / 2, -0.07, 0.094, w, 4.962, 0.228, red);
  // Paint on the projecting panel. Narrow flat strips share an edge,
  // with no interior faces or coplanar returns between the colors.
  const n = f.fine ? 40 : 12;
  for (let i = 0; i < n; i++) {
    const t = ((i + 0.5) / n) * (tones.length - 1),
      j = Math.floor(t);
    const [r, g, b] = tones[j].map((a, k) => Math.round(a + (tones[j + 1][k] - a) * (t - j)));
    const a = left + (i * w) / n,
      c = left + ((i + 1) * w) / n;
    p.form(
      [
        [a, 0],
        [c, 0],
        [c, 4.83],
        [a, 4.83],
      ],
      0.224,
      (r << 16) | (g << 8) | b,
    );
  }
  p.box(8.42, 4.71, 0.23, 12.78, 0.178, 0.361, zinc);
  p.box(8.42, 7.77, 0.289, 12.81, 0.192, 0.409, dark);
  for (const [u, span, seed] of [
    [5.32, 5.77, 0.52],
    [11.67, 5.52, 0.28],
  ]) {
    light(f, p, u, 4.92, span, 2.81, { cols: 2, rows: 3, frame: dark, kind: 2, z: 0.359, bar: 0.107, seed });
  }
  for (const u of [2.12, 8.49, 14.74]) p.box(u, 4.76, 0.251, 0.32, 3.13, 0.458, red);
  // The housing stops short of the door.
  p.box(8.42, 7.91, 0.395, 13.07, 0.91, 0.81, blue);
  p.box(8.42, 8.38, 0.514, 13.14, 0.49, 0.729, 0xbfc2bd);
  if (!f.fine) return;
  for (const [x, w] of [
    [5.13, 5.9],
    [10.35, 1.57],
    [12.85, 1.14],
  ]) {
    p.box(x, 8.126, 0.803, w, 0.145, 0.05, 0x849494);
  }
  for (const [u, w, t, c] of [
    [3.82, 2.32, "OPEN", 0xe9614e],
    [12.84, 1.78, "ATM", 0x4ecfa6],
  ]) {
    const y = t === "OPEN" ? 6.07 : 7.02;
    p.box(u, y - 0.081, 0.494, w + 0.143, 0.776, 0.124, ink);
    letters(f, p, u, y, 0.585, w, 0.607, t, c);
  }
  // Small cards rest on a shallow ledge behind the bottom rail.
  for (const [i, c] of [blue, porcelain, 0xcfcbbc, 0x73919a].entries()) {
    p.box(3.95 + 3.15 * i, 4.998, 0.456, 2.63, 0.726, 0.091, c);
    if (i % 2) disk(p, 3.92 + 3.15 * i, 5.35, 0.52, 0.304, red, 14);
  }
  letters(f, p, 3.95, 5.031, 0.532, 2.62, 0.655, "LOTTERY", porcelain);
  p.box(1.12, 2.52, 0.465, 0.97, 2.76, 0.946, steel);
  p.box(1.12, 2.84, 0.932, 0.8, 2.02, 0.096, 0x4d5151);
  p.box(1.12, 4.7, 0.996, 0.35, 0.076, 0.14, metal);
}

// The older metal screen is folded in front of the right pier. It
// overlaps the surveyed side fence in elevation only. Keep it off the
// threshold and ahead of the existing fence at the property return.
function grille(f, p) {
  const left = 19.29,
    right = 23.08,
    x = (left + right) / 2;
  for (const u of [left, right]) p.box(u, 0.379, 0.45, 0.098, 7.16, 0.116, metal);
  for (const y of [0.53, 4.609, 7.406]) p.box(x, y, 0.41, right - left, 0.113, 0.141, metal);
  p.box(x, 4.732, 0.471, right - left - 0.16, 2.65, 0.097, 0x9c3839);
  p.box(x, 4.96, 0.531, right - left - 0.24, 2.12, 0.056, 0xab302c);
  if (!f.fine) return;
  disk(p, x, 6.042, 0.58, 0.822, 0xefd9c0, 20);
  disk(p, x, 6.042, 0.591, 0.77, 0xb9443c, 20);
  stroke(p, x - 0.33, 6.361, x + 0.327, 5.664, 0.61, 0.21, porcelain);
  for (const v of [-1, 1]) {
    const i = x + 0.364 * v,
      j = 6.03 - 0.357 * v;
    stroke(p, i, j, i + 0.28, j + 0.285, 0.621, 0.2, porcelain);
  }
  const y = 0.644;
  for (const s of [-1, 1]) {
    const slope = s * 0.444;
    for (let i = -4; i <= 13; i++) {
      const start = left + i * 0.432;
      const a = (left - start) / slope,
        b = (right - start) / slope;
      const lo = Math.max(0, Math.min(a, b)),
        hi = Math.min(3.96, Math.max(a, b));
      if (hi > lo)
        stroke(p, start + lo * slope, y + lo, start + hi * slope, y + hi, 0.445 + s * 0.013, 0.044, metal);
    }
  }
}

function storefront(f, p) {
  p.apron(
    [
      [0.27, 0],
      [16.87, 0],
      [16.87, 1.48],
      [0.27, 1.37],
    ],
    0x9f9a91,
  );
  const y = ground(f, 17.08, 0.64);
  p.box(17.08, y - 0.52, 0.724, 3.91, 0.7, 1.61, 0x8c8172);
  door(f, p, 17.08, 3.14, 6.55, metal, 0.206, y + 0.178);
  p.box(17.08, 7.238, 0.239, 3.51, 0.369, 0.38, metal);
  letters(f, p, 17.08, 7.257, 0.447, 0.79, 0.344, "102", ink);
  p.box(17.08, 4.57, 0.386, 2.82, 0.123, 0.131, zinc);
  p.box(18.22, 2.79, 0.602, 0.115, 1.82, 0.12, steel);
  for (const x of [15.46, 18.702]) p.box(x, 0.39, 0.224, 0.165, 6.98, 0.34, metal);
  if (f.fine) {
    p.box(17.04, 4.714, 0.417, 0.796, 0.83, 0.108, porcelain);
    disk(p, 17.12, 2.11, 0.471, 0.343, red, 14);
  }
  display(f, p);
  marquee(f, p);
  signs(f, p);
  grille(f, p);
}

function side(f, p, ac) {
  // The painted render covers most of each side. The front pier
  // returns in brick before the thin blue side panels.
  p.box(f.w / 2, 0.01, 0.01, f.w - 0.06, 12.74, 0.049, 0xcec7a7);
  band(f, p, 12.44, 0.481, 0.206, porcelain);
  const x = ac ? 32.69 : 4.05;
  p.box(x, 10.34, 0.083, 6.49, 2.056, 0.143, 0x2e4973);
  for (const y of [10.4, 12.31]) p.box(x, y, 0.159, 6.492, 0.072, 0.04, metal);
  letters(f, p, x, 11.052, 0.184, 6.415, 1.218, "GROCERY STORE", porcelain);
  if (f.fine) letters(f, p, x, 10.451, 0.184, 6.026, 0.568, "INTERNATIONAL", porcelain);
  if (!ac) return;
  p.box(27.72, 6.928, 0.635, 3.36, 1.92, 1.254, 0x553332);
  p.box(27.72, 7.049, 1.278, 2.98, 1.57, 0.106, 0x393330);
  if (!f.fine) return;
  for (let i = -3; i <= 3; i++) p.box(27.72, 7.837 + i * 0.192, 1.347, 2.95, 0.056, 0.083, 0x827871);
  for (const u of [26.6, 28.85]) {
    p.box(u, 6.807, 0.62, 0.114, 0.122, 1.281, steel);
    p.box(u, 5.834, 0.106, 0.112, 1.068, 0.098, steel);
  }
}

// Preserve the gabled skylight already present in the City roof.
// A second light rectangle near the step is visible in both aerials.
// Laser returns fall toward the rear. Stop before the lower support.
function roof(f, p) {
  if (!f.roof?.length) return;
  const at = roofAt(f);
  for (const [u, v, w, d] of [
    [9.29, 18.764, 1.876, 5.15],
    [11.743, 18.669, 1.907, 5.15],
  ]) {
    const path = [
      [u - w / 2, v - d / 2],
      [u + w / 2, v - d / 2],
      [u + w / 2, v + d / 2],
      [u - w / 2, v + d / 2],
    ];
    const pane = path.map(([x, y]) => [x, at(x, y) + 0.049, -y]);
    if (pane.every((q) => q[1] > 15 && q[1] < 16.55)) p.form(pane, 0, 0x7c9092, "plan");
  }
  if (!coversRoof(f, 10.99, -34.27, 4.025, 5.146, 12.86)) return;
  const a = 8.98,
    b = 13,
    front = -31.75,
    back = -36.712;
  p.box(10.99, 12.78, -34.231, 4.019, 1.893, 4.984, 0x989384);
  for (const x of [a, b])
    p.form(
      [
        [x, 14.648, back],
        [x, 14.648, front],
        [x, 15.48, front],
      ],
      0,
      0xa39d90,
      "side",
    );
  p.box(10.99, 14.62, front, 4.026, 0.882, 0.086, 0xa49f93);
  p.form(
    [
      [a, 15.5, front],
      [b, 15.5, front],
      [b, 14.686, back],
      [a, 14.686, back],
    ],
    0,
    0xdeddd4,
    "plan",
  );
}

function store(f, p) {
  if (f.front) {
    storefront(f, p);
    roof(f, p);
  } else if (facing(f, 22.5, 0.1) && f.w > 36) side(f, p, true);
  else if (facing(f, 202.5, 0.1) && f.w > 36) side(f, p, false);
  return true;
}
