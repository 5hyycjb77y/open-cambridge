// 679 Concord, parcel label 681. The two entrances are on different
// faces. The shorter one sits in a diagonal only 3.53 ft across.
import { disk } from "../district-stonework.mjs";
import { door } from "../neighborhood-east-joinery.mjs";
import { band, entrance, facing, letters, light } from "./joinery.mjs";
import { roofAt } from "./shed-parts.mjs";

export const driveThrough = {
  12229: {
    address: "679 Concord Ave",
    bearing: 284,
    kind: "stucco",
    tone: 0xc1a47d,
    minW: 2.2,
    minH: 5,
    floors: 1,
    seams: true,
    paint: restaurant,
    exteriorNote: "The illustrated sign wall rises to about 18 ft using 2021 laser measurements.",
  },
};

const black = 0x302d2d,
  red = 0xb3312b,
  silver = 0xd8d9d4,
  seams = 0x788087;

function mansard(f, p) {
  // Keep the City folds and the previously fitted roof unit. In particular,
  // the back screen is lower than the three ridges around the dining area.
  if (!f.roof?.length) return;
  for (const tri of f.roof) {
    const z = tri.map((q) => q[2]);
    if (Math.min(...z) < 10.4 || Math.max(...z) - Math.min(...z) < 2) continue;
    const path = tri.map(([X, Y, h]) => [
      (X - f.X) * f.u + (Y - f.Y) * f.v,
      h + 0.06,
      (X - f.X) * f.v - (Y - f.Y) * f.u,
    ]);
    p.form(path, 0, silver, "plan");
  }
  for (const [x, y, w, l] of [
    [32.35, 4.38, 55.9, 0.32],
    [32.35, 54.83, 55.9, 0.32],
    [60.13, 6.25, 0.35, 3.68],
    [60.13, 43.54, 0.35, 22.5],
  ])
    p.box(x, 15.11, -y, w, 0.96, l, red);
  if (!f.fine) return;
  const at = roofAt(f);
  const seam = (x, y, w, d) => {
    const points = [
      [x, y],
      [x + w, y],
      [x + w, y + d],
      [x, y + d],
    ];
    const path = points.map(([u, v]) => [u, at(u, v) + 0.118, -v]);
    if (path.every((q) => Number.isFinite(q[1]))) p.form(path, 0, seams, "plan");
  };
  for (let j = 0; j < 28; j++) {
    const x = 5.36 + 1.98 * j;
    seam(x, 0.12, 0.11, 4.07);
    seam(x, 55.12, 0.11, 4.75);
  }
  for (let j = 0; j < 12; j++) seam(60.44, 32.96 + 1.92 * j, 4.43, 0.121);
}

// The 2010 model ends at the short projecting lid. The raised wall in
// the later view has a sloping cap in the scan, falling 2.3 ft in 7 ft.
function signWall(f, p) {
  const { w } = f;
  p.apron(
    [
      [0, 0],
      [w, 0],
      [w + 3.1, -2.2],
      [w + 9.4, -2.2],
      [w + 9.4, 4.31],
      [0, 4.31],
    ],
    0xc5c1b5,
  );
  p.apron(
    [
      [w - 0.8, 4.31],
      [w + 4.44, 4.31],
      [w + 4.44, 22],
      [w - 0.8, 22],
    ],
    0xc5c1b5,
  );
  p.box(w / 2, -0.08, 0.072, w, 10.68, 0.19, black);
  p.box(w / 2, 8.35, -3.49, w, 7.56, 7.1, black);
  p.box(w / 2, 15.9, 0.017, w, 2.29, 0.29, black);
  p.form(
    [
      [0, 18.23, 0.17],
      [w, 18.23, 0.17],
      [w, 15.94, -7.04],
      [0, 15.94, -7.04],
    ],
    0,
    seams,
    "plan",
  );
  for (const x of [0, w])
    p.form(
      [
        [x, 15.86, -7.04],
        [x, 15.86, 0.13],
        [x, 18.23, 0.13],
        [x, 15.94, -7.04],
      ],
      0,
      black,
      "side",
    );
  p.box(w / 2, 0.14, 0.2, w - 5, 10.62, 0.14, red);
  p.box(w / 2, 10.54, 1.42, w + 0.68, 1.12, 3.02, silver);
  for (const [x, bg] of [
    [6.22, 0xa9512e],
    [12.1, 0x503c38],
    [18.18, 0x744037],
  ]) {
    p.box(x, 3.14, 0.32, 5.18, 6.3, 0.19, black);
    if (!f.fine) continue;
    p.box(x, 3.52, 0.432, 4.47, 5.53, 0.11, bg);
    p.box(x, 7.95, 0.514, 3.08, 0.23, 0.056, 0xf1dab0);
    p.box(x, 7.34, 0.512, 2.25, 0.12, 0.045, 0xe5ca9e);
    for (let i = 0; i < 3; i++) p.box(x, 4.24 + i * 0.55, 0.517, 3.16 - i * 0.3, 0.116, 0.059, 0xefd3a2);
  }
  if (f.fine) for (let i = 0; i < 11; i++) p.box(w / 2, 11.94 + i * 0.54, 0.174, w, 0.064, 0.074, 0x484544);
  letters(f, p, w / 2, 11.1, 2.991, 14.24, 0.93, "BURGER KING", black);
  // Keep the medallion and menu panels schematic.
  disk(p, 19.94, 15.34, 0.34, 2.58, silver);
  disk(p, 19.94, 15.34, 0.37, 2.05, red);
}

function restaurant(f, p) {
  const { w } = f;
  if (facing(f, 194) && w > 22 && w < 24) {
    signWall(f, p);
    return true;
  }
  if (facing(f, 157)) {
    door(f, p, w / 2, 3.11, 7.21, black, 0.27);
    return true;
  }
  band(f, p, 0, 3.4, 0.126, 0x685044);
  band(f, p, 10.17, 0.32, 0.44, black);
  const pane = (x, width, cols, y = 3.72, h = 5.38) =>
    light(f, p, x, y, width, h, { frame: black, cols, kind: 2, bar: 0.193 });
  if (f.front) {
    mansard(f, p);
    pane(46.1, 6.4, 2, 3.86, 3.23);
    p.box(46.1, 3.56, 0.65, 6.68, 0.21, 1.32, black);
    pane(60.24, 6.18, 2);
  } else if (facing(f, 194) && w > 24) {
    pane(1.36, 2.24, 1, 1.45, 7.59);
    pane(13.89, 21.95, 7);
  } else if (facing(f, 104)) {
    pane(3.26, 5.96, 3);
    pane(18.03, 4.66, 3, 4.08, 4.29);
    entrance(f, p, 22.67, 3.17, 8.81, black);
  }
  return true;
}
