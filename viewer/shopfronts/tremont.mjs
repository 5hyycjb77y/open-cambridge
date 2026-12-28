// 1167–1179 Cambridge. The right-hand storefront shares the front
// wall of the housing block. 1157 on the other side of the brown
// entry is a separate building and has a drawing of its own.
import { arcade } from "./arcade.mjs";
import { door, ground } from "../neighborhood-east-joinery.mjs";
import { pivot } from "../neighborhood-joinery.mjs";
import { rail } from "../district-stonework.mjs";
import { surface } from "./shed-parts.mjs";
import { band, facing, letters, light } from "./joinery.mjs";

// One upper corner of the long front is 0.196 ft out of plumb. A
// separate span on each triangular half would have zero clear height.
// Match all three vertices, including the shared diagonal, in Walk feet.
const corners = [
  [4121.599, -1684.563, 0],
  [4164.729, -1691.849, 34.357],
  [4164.728, -1691.849, 0],
  [4121.565, -1684.756, 34.357],
];
function pairedWall(points) {
  const ids = points.map(([x, y, z]) =>
    corners.findIndex(([u, v, h]) => Math.hypot(x - u, y - v, Math.max(0, z) - h) < 0.015),
  );
  if (ids.includes(0) && ids.includes(1) && (ids.includes(2) || ids.includes(3))) return corners.slice(0, 2);
}

export const tremont = {
  7320: {
    address: "1175 Cambridge St",
    bearing: 189.72,
    frontWidth: 41.99,
    kind: "wood",
    tone: 0xe1c282,
    floors: 3,
    minW: 1.53,
    minH: 4.7,
    pairedWall,
    paint: corner,
    exteriorNote:
      "Before renovation. The 2022 view shows the 1167 entrance next to the brick neighbor. The paired corner balconies and the long front follow the Redevelopment Authority’s February 2025 presentation. The partly hidden storefront divisions and side openings are estimates.",
  },
};

const trim = 0x8b4537,
  dark = 0x4f3933,
  cream = 0xd7d4c9,
  sill = 0xb4ae9e;
const metal = 0x404446,
  white = 0xf0eee4,
  rust = 0x9d4738,
  deck = 0x745141;

function sash(f, p, x, y, w, h, z = 0.222) {
  light(f, p, x, y, w, h, { kind: 0, rows: 2, frame: dark, z, split: 0.51 });
  if (!f.fine) return;
  for (const s of [-1, 1]) {
    p.box(x + s * (w / 2 + 0.144), y - 0.23, z - 0.052, 0.261, h + 0.48, 0.283, trim);
    p.box(x, s < 0 ? y - 0.246 : y + h + 0.016, z - 0.041, w + 0.59, 0.241, 0.31, trim);
  }
}

function capping(f, p) {
  band(f, p, f.h - 1.21, 0.28, 0.37, dark);
  band(f, p, f.h - 0.95, 0.88, 0.294, rust);
  band(f, p, f.h - 0.127, 0.17, 0.455, trim);
}

function housing(f, p, high) {
  capping(f, p);
  const xs = high ? [3.05, 7.74, 16.94, 25.63, 30.34, 35.11, 40.73] : [5.88, 10.49, 15.16, 25.41, 34.1, 38.68];
  for (const x of xs) {
    const w = high && x > 40 ? 2.72 : 3.54;
    sash(f, p, x, 14.03, w, 5.39, 0.343);
    sash(f, p, x, high ? 24.04 : 23.54, w, 5.62, 0.343);
  }
  if (f.fine && high) {
    for (const x of [25.63, 35.11, 40.73]) {
      p.box(x, 24.08, 0.714, 1.84, 1.04, 1.43, 0xbebcaa);
      for (let j = 0; j < 4; j++) p.box(x, 24.23 + j * 0.187, 1.45, 1.53, 0.079, 0.071, metal);
    }
  }
}

// The pale lower panels were already in place in both photographs.
// Keep them below the clear transoms, with no guessed tenant names.
function glazing(f, p, a, b) {
  const x = (a + b) / 2,
    w = b - a;
  light(f, p, x, 1.51, w, 8.04, { frame: white, kind: 4, z: 0.368, cols: 3, bar: 0.185 });
  p.box(x, 1.42, 0.479, w, 6.35, 0.087, 0xa5b4af);
  for (const u of [a, b, a + w * 0.67]) p.box(u, 1.39, 0.543, 0.156, 8.31, 0.121, white);
  p.box(x, 7.71, 0.531, w, 0.181, 0.179, white);
  for (let i = 0; i < 3; i++) p.box(a + 0.834 * w, 3.05 + i * 1.58, 0.538, 0.335 * w, 0.127, 0.146, white);
}

// The 2025 demolition drawing shows the old storefront about six feet
// back, with a ramp from Tremont and steps to a shared landing. Follow
// the existing corners, well inside the outer line of the balconies.
const setback = 6.14,
  end = 13.98,
  lintel = 9.91;
function entry(f, p) {
  f.recess = arcade(f, lintel, [
    [-Infinity, end, setback],
    [end, Infinity, 0],
  ]);
  const floor = ground(f, 9.4, -1.86) + 1.13;
  const inner = pivot(p, 0, -setback, 0);
  p.box(end, 0, -setback / 2, 0.347, lintel, setback + 0.21, cream);
  p.box(end / 2, lintel - 0.12, -setback / 2, end, 0.14, setback, cream);
  p.box(end / 2, floor - 1.85, -4.22, end, 1.85, 4.14, sill);
  const rise = (floor - ground(f, end / 2, 0.07)) / 3;
  for (let i = 1; i < 3; i++) {
    const z = -2.7 + i * 1.11,
      top = floor - rise * i;
    p.box(end / 2, top - 0.81, z, end, 0.81, 1.13, sill);
    if (f.fine) p.box(end / 2, top - 0.064, z + 0.51, end, 0.07, 0.196, cream);
  }
  door(f, inner, 11.55, 3.49, 7.06, metal, 0.234, floor + 0.11);
  light(f, inner, 4.93, 2.36, 8.79, 7.13, { kind: 4, frame: cream, cols: 3, rows: 2, split: 0.69, z: 0.25 });
  p.box(4.87, 1.51, -5.92, 9.39, 0.72, 0.33, cream);
  p.box(0.13, 0.01, -0.21, 0.89, 10.08, 0.79, cream);
  p.box(0, 11.93, -3.02, 0.23, 9.99, 6.13, 0xd7b473);
  p.box(7.11, 9.92, 0.061, 14.15, 1.94, 0.292, cream);
  letters(f, p, 7.08, 10.89, 0.253, 11.44, 0.966, "GORDON GOTTSCHE", metal);
  letters(f, p, 7.08, 10.02, 0.253, 11.44, 0.955, "EDUCATION CENTER", metal);
  // The base polygons leave a narrow strip of lawn between the old
  // footprint and the walk. Match its two surveyed ends.
  p.apron(
    [
      [15.78, -0.39],
      [84.07, -0.31],
      [84.07, 2.38],
      [15.78, 1.97],
    ],
    0xbab5ae,
  );
}

// The ramp descends to the left under the splayed corner. Its outer
// handrail ends at the column, leaving the stairs to the right open.
function ramp(f, p) {
  const a = -0.55,
    b = f.w + 0.06;
  const y = ground(f, a, -0.73),
    top = ground(f, b, -3.1) + 1.13;
  const at = (x) => y + ((top - y) * (x - a)) / (b - a);
  const slab = [
    [a, y, -5.79],
    [b, top, -5.79],
    [b, top, -1.02],
    [a, y, -1.02],
  ];
  p.form(slab, 0, sill, "plan");
  p.form(
    [
      [a, y, -1.02],
      [b, top, -1.02],
      [b, -0.14, -1.02],
      [a, -0.14, -1.02],
    ],
    0,
    0x888378,
  );
  for (const z of [-1.15, -5.64]) {
    rail(p, a, y + 2.78, b, top + 2.78, z, 0.128, 0.128, metal);
    if (f.fine) rail(p, a, y + 2.44, b, top + 2.44, z, 0.074, 0.072, metal);
    for (const x of [a + 0.06, 3.85, 8.47, b - 0.12]) {
      p.box(x, at(x) - 0.19, z, 0.117, 2.99, 0.117, metal);
    }
  }
  const inner = pivot(p, 0, -6.025, 0);
  light(f, inner, 6.23, 2.46, 11.85, 7.08, { kind: 4, frame: cream, cols: 3, rows: 2, split: 0.68 });
  p.box(6.21, 0.12, -5.947, 12.49, 2.24, 0.254, cream);
  p.box(-1.01, 0.0, -6.033, 2.39, 11.75, 0.277, cream);
  surface(
    f,
    p,
    [
      [-2.16, -6.1],
      [-0.51, -6.1],
      [-0.51, -0.97],
      [b, -0.97],
      [b, 0.21],
      [0, 0.16],
      [-2.65, -2.83],
    ],
    sill,
    0.368,
  );
}

// Continue both short upper walls down to the first balcony. The three
// runs turn twice above the ramp. Keep the floor against all three.
function deckCorner(p) {
  const a = [-1.125, -10.766],
    b = [-0.495, -7.994],
    c = [1.684, -6.016];
  for (const [[x, z], [u, v]] of [
    [a, b],
    [b, c],
  ]) {
    p.form(
      [
        [x, 11.77, z],
        [u, 11.77, v],
        [u, 21.91, v],
        [x, 21.91, z],
      ],
      0,
      0xd6b379,
      "side",
    );
  }
  const edge = [-2.813, -2.804],
    mid = [0, 0];
  for (const y of [9.93, 11.8]) {
    for (const shape of [
      [a, b, edge],
      [b, c, edge],
      [c, mid, edge],
    ]) {
      p.form(
        shape.map(([x, z]) => [x, y, z]),
        0,
        y > 10 ? deck : sill,
        "plan",
      );
    }
  }
}

function balconies(f, p) {
  const { w } = f;
  // Preserve the original upper deck and the short third-storey
  // walls behind it. Open the three faces below the upper deck.
  if (facing(f, 190)) {
    const bottom = arcade(f, 22, [
      [-Infinity, 1.684, null, 22, 11.78],
      [1.684, Infinity, 0],
    ]);
    const move = arcade(f, 22, [[-Infinity, Infinity, 6.016]]);
    f.recess = (face) => bottom(face).flatMap(move);
    const inner = pivot(p, 0, -6.025, 0);
    for (const x of [4.73, 8.72]) sash(f, inner, x, 13.91, 3.14, 5.69);
    p.box(w / 2, 9.91, 0.007, w + 0.16, 1.94, 0.34, cream);
    letters(f, p, w / 2, 10.04, 0.246, 11.57, 1.88, "JUST-A-START", metal);
    p.form(
      [
        [0, 9.93, 0],
        [w, 9.93, 0],
        [w, 9.93, -6.12],
        [1.684, 9.93, -6.016],
      ],
      0,
      sill,
      "plan",
    );
    p.form(
      [
        [0, 11.8, 0],
        [w, 11.8, 0],
        [w, 11.8, -6.12],
        [1.684, 11.8, -6.016],
      ],
      0,
      deck,
      "plan",
    );
    deckCorner(p);
    ramp(f, p);
  } else {
    if (facing(f, 235)) {
      f.omit = true;
      letters(f, p, w / 2, 10.34, 0.244, w - 0.26, 0.95, "YOUTHBUILD", metal);
    } else {
      // Only the last three feet of the return open at grade.
      f.recess = arcade(f, 22, [
        [-Infinity, 4.94, null, 22, 9.91],
        [4.94, Infinity, null],
      ]);
      light(f, p, 2.51, 2.12, 3.83, 6.96, { kind: 4, frame: cream, rows: 2 });
    }
    p.box(w / 2, 9.91, 0.007, w + 0.3, 1.94, 0.34, cream);
  }
  for (const base of [11.84, 21.91]) {
    p.box(w / 2, base - 0.244, 0.051, w + 0.29, 0.31, 0.451, trim);
    p.box(w / 2, base, 0.041, w + 0.18, 2.62, 0.29, deck);
    p.box(w / 2, base + 2.56, 0.074, w + 0.23, 0.115, 0.37, dark);
    p.box(w / 2, base + 3.14, 0.079, w + 0.25, 0.178, 0.389, dark);
    if (!f.fine) continue;
    for (let i = 1; i < 6; i++) p.box(w / 2, base + 0.42 * i, 0.194, w + 0.08, 0.037, 0.039, 0x4b3528);
    const n = Math.ceil(w / 0.394);
    for (let j = 0; j < n; j++) p.box(((j + 0.5) * w) / n, base + 2.62, 0.078, 0.113, 0.58, 0.157, cream);
  }
}

function brick(f, p) {
  f.kind = "brick";
  f.tone = 0x8e4433;
  capping(f, p);
  band(f, p, 11.17, 0.29, 0.42, trim);
  band(f, p, 12.18, 0.24, 0.46, dark);
  const side = 5.58,
    depth = 2.44;
  f.recess = arcade(f, 10.92, [
    [-Infinity, side, depth],
    [side, Infinity, 0],
  ]);
  const inside = pivot(p, 0, -depth, 0);
  p.box(side, 0.06, -depth / 2, 0.187, 10.86, depth, trim);
  p.box(0.008, 0.03, -depth / 2, 0.17, 10.93, depth, dark);
  p.box(side / 2, 10.82, -depth / 2, side, 0.12, depth, dark);
  door(f, inside, 3.32, 3.15, 7.32, metal, 0.174, ground(f, 3.32, -depth + 0.174));
  letters(f, inside, 3.28, 8.05, 0.289, 3.67, 1.84, "1167", cream);
  surface(
    f,
    p,
    [
      [0, -depth],
      [side, -depth],
      [side, 0.39],
      [0, 0.39],
    ],
    sill,
  );
  for (const y of [15.98, 25.62]) sash(f, p, 2.54, y, 2.59, 2.73);
}

function corner(f, p) {
  if (f.base) {
    if (Math.abs(f.base - 21.89) < 0.03) {
      capping(f, p);
      if (facing(f, 190)) for (const x of [2.68, 6.84]) sash(f, p, x, 1.84, 3.12, 5.67);
      if (facing(f, 233)) sash(f, p, 1.47, 1.84, 1.93, 5.67);
      if (facing(f, 275)) sash(f, p, 2.07, 1.89, 2.61, 5.61);
    }
    return true;
  }
  if (Math.abs(f.h - 21.89) < 0.03) balconies(f, p);
  else if (facing(f, 190) && f.h > 35) brick(f, p);
  else if (f.front || (facing(f, 190) && f.w > 43)) {
    const high = !f.front;
    housing(f, p, high);
    band(f, p, 11.69, 0.38, 0.44, trim);
    const a = high ? 0 : end;
    for (const [y, h, color] of [
      [0.04, 1.36, sill],
      [9.83, 1.86, cream],
    ])
      p.box((a + f.w) / 2, y, 0.16, f.w - a, h, 0.25, color);
    const spans = high
      ? [
          [0.21, 10.93],
          [12.13, 23.93],
          [25.26, 42.61],
        ]
      : [
          [15.29, 26.31],
          [27.48, 41.74],
        ];
    for (const [a, b] of spans) {
      p.box(a - 0.64, 0.22, 0.144, 0.97, 9.81, 0.33, cream);
      glazing(f, p, a, b);
    }
    if (f.front) entry(f, p);
  } else if (facing(f, 298)) {
    capping(f, p);
    door(f, p, 8.53, 3.41, 7.01, dark, 0.21);
    letters(f, p, 8.53, 8.02, 0.289, 2.15, 1.25, "106", dark);
    for (const x of [4.04, 13.46, 22.19, 30.39]) {
      for (const y of [14.18, 23.8]) sash(f, p, x, y, 2.83, 4.89);
    }
    sash(f, p, 27.25, 3.74, 2.63, 3.71);
  }
  return true;
}
