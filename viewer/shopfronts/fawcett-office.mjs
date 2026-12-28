// 10 Fawcett Street, on the 591 Concord lot. The entrance is on the
// court between the brick office block and the long parking structure.
import { pivot } from "../neighborhood-joinery.mjs";
import { arcade } from "./arcade.mjs";
import { band, entrance, facing, light } from "./joinery.mjs";
import { surface } from "./shed-parts.mjs";

export const fawcettOffice = {
  12126: {
    address: "10 Fawcett St",
    kind: "brick",
    tone: 0x904c3e,
    bearing: 358,
    frontWidth: 79.49,
    floors: 6,
    use: "office",
    minH: 5,
    minW: 2.2,
    inset: 140,
    requiresTerrain: true,
    surveyBase: 6.077,
    paint: office,
    exteriorNote:
      "The illustration uses the survey elevation, about 3.8 ft below the usual Walk placement. The parking bays and entrance recesses are visual only.",
  },
};

const sandstone = 0xd6bf9f,
  cap = 0x625e58,
  frame = 0x564e45,
  iron = 0x35393b;
const sills = [5.48, 18.16, 30.9, 43.49, 56.14, 68.97];

// The pale precast panel includes the broad mullion. In the split bays
// it stops on either side of a brick pier. Clip the lower course at the
// adjoining garage roof, which cuts partway through the first windows.
function bay(f, p, i, x, mode = "pair") {
  if (mode === "split") {
    bay(f, p, i, x - 3.04, "one");
    bay(f, p, i, x + 3.04, "one");
    return;
  }
  const pair = mode === "pair",
    w = pair ? 7.49 : 3.58;
  const bottom = Math.max(sills[i] - f.base, 0.02);
  const y = Math.max(sills[i] + 1.57 - f.base, 0.07),
    h = sills[i] + 7.97 - f.base - y;
  if (x - w / 2 < 0 || x + w / 2 > f.w || y + h > f.h || h < 1) return;
  if (y - bottom > 0.07) p.box(x, bottom, 0.065, w + 0.1, y - bottom, 0.21, sandstone);
  p.glass(x, y, 0.178, w, h, 1);
  if (pair) p.box(x, y, 0.19, 0.77, h, 0.17, sandstone);
  if (!f.fine) return;
  p.box(x, y - 0.055, 0.083, w + 0.16, h + 0.16, 0.145, frame);
  p.box(x, y + h, 0.116, w + 0.39, 0.23, 0.32, 0x773d32);
  if (y - bottom > 0.07) p.box(x, bottom - 0.065, 0.119, w + 0.25, 0.123, 0.34, cap);
}

function vent(f, p, x, y, w, h) {
  p.box(x, y, 0.1, w, h, 0.31, cap);
  if (!f.fine) return;
  const rows = Math.round(h / 0.38);
  for (let i = 1; i < rows; i++) p.box(x, y + (i * h) / rows, 0.28, w, 0.126, 0.21, 0xa39682);
  for (let u = x - w / 2; u <= x + w / 2 + 0.01; u += w / Math.ceil(w / 4.4))
    p.box(u, y, 0.32, 0.1, h, 0.14, 0xb7ab98);
}

// Two vertical shells coincide on the tower below the main parapet.
// The taller triangles reach 97.845 ft. Retain just their exposed tops.
// One long triangle also crosses the entrance. Apply the same cut there
// in either frame so ordering within the shared plane cannot fill it in.
function outerWall(f) {
  const north = facing(f, 358);
  const edge = f.front ? 0 : 72.48;
  const court =
    north &&
    arcade(f, 26.3, [
      [-Infinity, edge + 0.83, 0],
      [edge + 0.83, edge + 76.92, 10.8],
      [edge + 76.92, Infinity, 0],
    ]);
  const tower = arcade(f, 83.205, [[-Infinity, Infinity, null]]);
  return (face) => (face[0].some((q) => q[2] > 97.82) ? tower(face) : court ? court(face) : [face]);
}

// The two aerials agree on the fan of paving at the lobby, the path
// on the outside of the circular drive and its turn towards Fawcett.
// Sample at short intervals so the edges follow the fall of the court.
function approach(f, p) {
  const path = (a, b, c, d) => surface(f, p, [a, b, c, d], 0xbeb5a5);
  const arc = (t, r) => [77.6 - Math.cos(t) * r, 72.2 - Math.sin(t) * r];
  const angles = [0, 0.16, 0.32, 0.48, 0.64, 0.8, 0.96, 1.12, 1.28, 1.44, Math.PI / 2];
  for (let i = 1; i < angles.length; i++) {
    const a = angles[i - 1],
      b = angles[i];
    path(arc(a, 52.4), arc(a, 59.6), arc(b, 59.6), arc(b, 52.4));
    if (f.fine) surface(f, p, [arc(a, 52.4), arc(a, 52.84), arc(b, 52.84), arc(b, 52.4)], 0xd4cebc, 0.46);
  }
  path([0, 0], [19.4, 0], [16.5, 22.8], [0, 16.78]);
  path([19.4, 0], [37.3, 0], [40.97, 10.3], [18, 10.3]);
  path([18, 10.3], [40.97, 10.3], arc(0.96, 59.6), [16.5, 22.8]);
  for (let i = 4; i <= 6; i++)
    surface(f, p, [[16.5, 22.8], arc(angles[i], 59.6), arc(angles[i - 1], 59.6)], 0xbeb5a5);
  path(arc(Math.PI / 2, 59.6), arc(Math.PI / 2, 52.4), [94.6, 19.8], [87.3, 12.6]);
  path([87.3, 12.6], [94.6, 19.8], [94.6, 0], [87.3, 0]);
}

function lobby(f, p) {
  const inside = pivot(p, 0, -10.8, 0);
  const back = { ...f, rise: (x, d) => f.rise?.(x, d - 10.8) ?? 4 };
  approach(f, p);
  // A single quad across the 76 ft opening sinks below grade by the
  // doors. The short slabs follow the crown in Walk's terrain grid.
  for (let i = 0; i < 14; i++) {
    const l = 0.84 + (76.06 * i) / 14,
      r = 0.84 + (76.06 * (i + 1)) / 14;
    for (const d of [0, -5.42])
      surface(
        f,
        p,
        [
          [l, d],
          [r, d],
          [r, d - 5.42],
          [l, d - 5.42],
        ],
        i % 2 ? 0xb2a999 : 0xb5ab9c,
      );
  }
  p.box(38.86, 26.27, -5.36, 76.19, 0.23, 10.98, 0xb6ac99);
  p.box(1.01, -0.54, -5.4, 0.43, 26.86, 10.82, 0x714338);
  p.box(76.76, -0.54, -5.4, 0.43, 26.86, 10.82, 0x714338);
  for (const x of [17.62, 38.65, 58.7]) {
    p.box(x, -0.72, -1.21, 2.61, 27.08, 2.68, 0x844439);
    p.box(x, 3.59, -1.21, 2.72, 1.7, 2.76, cap);
  }
  // The light-colored second-floor bridge projects from the glazing,
  // stopping short of the outer row of brick columns.
  p.box(40.26, 14.37, -7.3, 68.43, 3.68, 7.08, sandstone);
  p.box(40.26, 14.31, -7.3, 68.58, 0.21, 7.19, cap);
  p.box(40.26, 18, -7.3, 68.55, 7.99, 6.01, frame);
  for (const [a, b] of [
    [6.27, 23.19],
    [23.5, 40.44],
    [40.75, 57.22],
    [57.53, 74.16],
  ])
    light(f, p, (a + b) / 2, 18.22, b - a, 7.6, { cols: 4, frame, z: -4.07 });
  for (const [a, b] of [
    [1.69, 19.61],
    [27.39, 35.74],
    [36.12, 45.61],
    [46.03, 57.1],
  ])
    light(f, inside, (a + b) / 2, 5.18, b - a, 8.98, {
      cols: Math.round((b - a) / 4.53),
      rows: 2,
      split: 0.8,
      kind: 2,
      frame,
    });
  entrance(back, inside, 23.55, 6.84, 14.02, iron);
  if (f.fine) for (const x of [9, 28, 47, 69]) p.box(x, 26.15, -2.73, 1.51, 0.13, 0.76, 0xfff6dc);
}

function north(f, p) {
  const tower = f.h + f.base > 97;
  if (f.front || tower) f.recess = outerWall(f);
  if (f.front) {
    lobby(f, p);
    for (let i = 2; i < 6; i++) {
      for (let j = 0; j < 8; j++) {
        const x = 4 + 9.91 * j;
        if (i === 2 || i === 5 || [0, 2, 5].includes(j)) bay(f, p, i, x);
        else if (j === 7) bay(f, p, i, 74.97, "one");
        else if (j === 3) bay(f, p, i, 31.52, "one");
        else bay(f, p, i, x, "split");
      }
    }
    return;
  }
  for (let i = 1; i < 6; i++) {
    if (tower) {
      if (i === 5) for (const x of [5.48, 15.38, 25.36, 35.38]) bay(f, p, i, x);
      else {
        bay(f, p, i, 4.06, "one");
        bay(f, p, i, 15.28);
        bay(f, p, i, 30.45, "split");
      }
    } else {
      bay(f, p, i, 5.47);
      if (i === 5) {
        bay(f, p, i, 15.36);
        bay(f, p, i, 25.27);
      } else bay(f, p, i, 20.36, "split");
    }
  }
  if (tower) vent(f, p, 27.5, 83.32 - f.base, 17.6, 7.62);
}

function rails(f, p) {
  const { w, h } = f;
  for (const y of [0.78, 1.96, 3.22]) p.box(w / 2, h + y, -0.29, w, 0.108, 0.11, iron);
  const n = Math.ceil(w / 6.3);
  for (let i = 0; i <= n; i++) p.box(0.13 + ((w - 0.26) * i) / n, h - 0.23, -0.29, 0.098, 3.53, 0.104, iron);
}

function west(f, p) {
  const a = f.h > 80,
    b = f.h > 68;
  if (a) {
    f.recess = arcade(f, 25.7, [
      [-Infinity, 2.55, 0],
      [2.55, 19.96, 6.92],
      [19.96, Infinity, 0],
    ]);
    p.box(11.24, 25.65, -3.46, 17.6, 0.33, 6.98, sandstone);
    for (const x of [2.61, 19.89]) p.box(x, -0.25, -3.42, 0.33, 26, 6.94, 0x764136);
    surface(
      f,
      p,
      [
        [2.55, 0],
        [19.98, 0],
        [19.98, -6.92],
        [2.55, -6.92],
      ],
      0xafa493,
    );
    surface(
      f,
      p,
      [
        [0, 7.81],
        [0, 15.11],
        [2.56, 15.11],
        [2.56, 7.81],
      ],
      0xbeb5a5,
    );
    surface(
      f,
      p,
      [
        [2.56, 0],
        [2.56, 15.11],
        [30.06, 15.11],
        [30.06, 0],
      ],
      0xbeb5a5,
    );
    entrance(f, p, 25.8, 7.58, 14, 0xddd8ce);
    light(f, p, 14.66, 5.36, 9.29, 8.77, { cols: 2, frame, z: -6.7 });
    light(f, p, 14.66, 18.61, 9.29, 6.75, { cols: 2, frame, z: -6.7 });
    bay(f, p, 1, 27.67, "one");
  } else rails(f, p);
  for (let i = a ? 2 : 0; i < (a ? 6 : b ? 5 : 4); i++) {
    const both = i === 5 || (i === 2 && a) || (i === 4 && b && !a) || !b || i === 0;
    const x = f.w / 2;
    bay(f, p, i, x);
    if (both) {
      bay(f, p, i, x - 10.11);
      bay(f, p, i, x + 10.11);
    } else {
      bay(f, p, i, 3.97, "one");
      bay(f, p, i, f.w - 4.1, "one");
    }
  }
}

function east(f, p) {
  const { w, h } = f,
    start = h < 60,
    tower = h > 97,
    wide = w > 58;
  if (h < 80) rails(f, p);
  if (tower) {
    f.recess = outerWall(f);
    vent(f, p, 6.85, 84.38, 7.15, 10.89);
  }
  for (let i = 0; i < (h > 80 ? 6 : start ? 4 : 5); i++) {
    if (start || i === 5) {
      const count = start ? 5 : wide ? 6 : 3;
      for (let j = 0; j < count; j++) bay(f, p, i, (w * (j + 0.5)) / count);
    } else if (wide) {
      if (!i) continue;
      for (const x of [5.18, 35.43]) bay(f, p, i, x, "split");
      for (const x of [20.17, 50.44]) bay(f, p, i, x);
    } else if (tower) {
      if (!i) continue;
      bay(f, p, i, 5.6, "split");
      bay(f, p, i, 20.98);
      bay(f, p, i, 30.05, "one");
    } else if (i === 4) for (const x of [4.86, 14.9, 24.91]) bay(f, p, i, x);
    else {
      bay(f, p, i, 6.55, "split");
      bay(f, p, i, 20.42);
    }
  }
  // The older drawing shows a longer canopy. The later scan has a
  // shallow edge and the two flights show a planted strip to the south.
  if (wide || tower) {
    const left = wide ? 23.64 : 9.44,
      right = wide ? w - 0.8 : 29.13;
    const center = (left + right) / 2;
    surface(
      f,
      p,
      [
        [left, 0],
        [right, 0],
        [right, 23],
        [left, 23],
      ],
      0x80807b,
    );
    p.box(center, 15.74, 0.68, right - left + 1, 0.58, 1.53, cap);
    p.box(center, 15.77, 1.4, right - left + 1, 0.81, 0.21, iron);
    p.box(center, 0.35, 0.079, right - left, 14.39, 0.3, 0x9f8f7d);
    for (const x of wide ? [30.24, 42.58, 54.2] : [19.28]) {
      p.box(x, 0.4, 0.35, 10.02, 12.65, 0.29, iron);
      if (x === 30.24) entrance(f, p, x, 6.33, 11.86, frame, 0.58);
      else if (f.fine)
        for (let k = 0; k < 12; k++) p.box(x, 1.72 + k * 0.92, 0.54, 9.92, 0.114, 0.17, 0x4d4c4a);
    }
  }
}

function terrace(f, p) {
  const { w, h } = f;
  f.tone = sandstone;
  f.kind = "concrete";
  if (facing(f, 178)) return;
  if (h > 12) rails(f, p);
  const n = Math.max(1, Math.round(w / 9.2));
  for (let i = 0; i < n; i++)
    light(f, p, (w * (i + 0.5)) / n, 0.44, w / n - 0.38, Math.min(5.86, h - 2), {
      cols: w / n > 7 ? 2 : 1,
      frame: 0xb8ae97,
    });
}

function garage(f, p) {
  const { w } = f;
  f.kind = "concrete";
  f.tone = 0xb0b0a8;
  if (w < 30) return;
  const count = w < 105 ? 5 : 7;
  const columns = facing(f, 268)
    ? [0, 26.74, 62.32, 81.08, 99.79, 118.61, w]
    : Array.from({ length: count + 1 }, (_, i) => (i * w) / count);
  const zones = [];
  let left = -Infinity;
  for (let i = 0; i < columns.length - 1; i++) {
    const a = columns[i] + 1.25,
      b = columns[i + 1] - 1.25;
    zones.push([left, a, 0], [a, b, 7.6]);
    left = b;
    for (const x of [a, b]) p.box(x, -0.65, -3.75, 0.23, 16.26, 7.71, 0x726f68);
    p.box((a + b) / 2, 1.25, -7.39, b - a, 14.15, 0.37, 0x3e3c39);
    p.box((a + b) / 2, 15.33, -3.82, b - a, 0.25, 7.72, 0x8f897e);
    if (b < w - 5 || !facing(f, 268)) p.box((a + b) / 2, 4.67, -0.16, b - a, 0.89, 0.49, 0x84817b);
    surface(
      f,
      p,
      [
        [a, 0],
        [b, 0],
        [b, -7.55],
        [a, -7.55],
      ],
      0x64625e,
    );
  }
  zones.push([left, Infinity, 0]);
  f.recess = arcade(f, 15.45, zones);
  band(f, p, 15.42, 5.57, 0.19, 0xbcbab5);
  if (f.fine) for (let y = 16; y < 21; y += 0.76) band(f, p, y, 0.061, 0.25, 0x8c908d);
}

function office(f, p) {
  const { w, base, h } = f;
  band(f, p, h - 0.28, 0.28, 0.51, cap);
  if (base > 55) terrace(f, p);
  else if (f.front || (base && facing(f, 358) && w > 27)) north(f, p);
  else if (base) {
    f.kind = "metal";
    f.tone = 0xa4a299;
  } else if (h < 23) garage(f, p);
  else if (facing(f, 268)) west(f, p);
  else if (facing(f, 87)) east(f, p);
  else {
    rails(f, p);
    if (w > 130) {
      for (let i = 0; i < 4; i++)
        for (let j = 0; j < 14; j++) {
          const x = 5.34 + j * 10.48;
          bay(f, p, i, x, i < 3 && j % 3 === 1 ? "split" : "pair");
        }
    } else if (w > 6.4) for (let i = 0; i < 4; i++) bay(f, p, i, w / 2, "one");
  }
  return true;
}
