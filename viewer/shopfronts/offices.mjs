// Concord Avenue west of Fresh Pond. The street studies use separate
// projections onto each visible City wall. Unseen returns are estimates.
import { rail } from "../district-stonework.mjs";
import { ground } from "../neighborhood-east-joinery.mjs";
import { onGround } from "../neighborhood-joinery.mjs";
import { arcade } from "./arcade.mjs";
import { band, facing, flight, iron, letters, light, white } from "./joinery.mjs";

const spans = { minW: 2.2, minH: 5, kind: "brick", use: "office" };
export const offices = {
  12118: { ...spans, tone: 0xb47c64, bearing: 196, frontX: -9559, frontY: 4188, floors: 7, paint: tower },
  12214: { ...spans, tone: 0xae5948, bearing: 190, floors: 2, paint: corner },
  12316: { ...spans, tone: 0xac5541, bearing: 125, floors: 3, paint: court },
};

const aluminum = 0xbac0bf,
  lead = 0x565b5c,
  coping = 0x979695,
  charcoal = 0x313233;
const sills = [24.64, 35.36, 45.97, 56.67, 67.36];

function ribbon(f, p, x, w, y, cols, z = 0.18) {
  const h = 4.22;
  light(f, p, x, y, w, h, { frame: lead, bar: 0.127, cols, kind: 1, z });
  if (f.fine) {
    p.box(x, y - 0.17, z + 0.02, w + 0.3, 0.17, 0.34, aluminum);
    p.box(x, y + h, z, w + 0.28, 0.08, 0.19, charcoal);
  }
}

// The visible top three bays have deep reveals. Keep the sill, brick
// piers and entire parapet in the original plane. Only the glazing and
// the backs of the openings move inside the outline in Illustrated.
function topBays(f, p) {
  const sill = 77.04,
    lintel = 86.09,
    inset = 6.38;
  const cuts = [];
  let previous = -Infinity;
  for (let i = 0; i < 3; i++) {
    const pitch = f.w / 3,
      x = pitch * (i + 0.5);
    const a = x - pitch / 2 + 1.16,
      b = x + pitch / 2 - 1.16;
    cuts.push([previous, a, 0], [a, b, inset, lintel, sill]);
    previous = b;
    for (const end of [a, b]) p.box(end, sill, -inset / 2, 0.15, lintel - sill, inset + 0.08, 0x7e503e);
    for (const h of [sill - 0.09, lintel - 0.07])
      p.box(x, h, -inset / 2, b - a + 0.08, 0.16, inset + 0.12, h < sill ? coping : 0x544942);
    ribbon(f, p, x, b - a - 0.99, sill + 0.4, 6, 0.19 - inset);
  }
  cuts.push([previous, Infinity, 0]);
  f.recess = arcade(f, lintel, cuts);
}

function tower(f, p) {
  const { w, h, base } = f;
  if (base > 50) return true;
  band(f, p, h - 0.21, 0.22, 0.34, coping);
  if (facing(f, 196) && h > 70) {
    const middle = w > 80;
    for (let i = 0; i < (middle ? 3 : 1); i++) {
      const x = middle ? ((i + 0.5) * w) / 3 : f.front ? 13.39 : w - 13.6;
      for (const y of sills) ribbon(f, p, x, middle ? 26.36 : 26.12, y, 6);
    }
    if (middle) topBays(f, p);
    // The street side starts with a tall stretch of unbroken masonry.
    band(f, p, 23.96, 0.2, 0.28, 0x825846);
    band(f, p, 0.02, 2.21, 0.19, 0x827973);
  } else if (facing(f, 106) && h + base > 70 && w > 20) {
    const centers = base ? [14.25] : [19.91, 47.7];
    for (const y of sills) if (y > base + 2) for (const x of centers) ribbon(f, p, x, 25.14, y - base - 0.28, 5);
  } else if (!base && h > 60 && w > 16) {
    // Repeat the module on unobstructed returns. Keep the bridge and
    // the short walls beside the roof equipment blank.
    const n = Math.max(1, Math.round(w / 29)),
      span = w / n;
    for (const y of sills)
      for (let i = 0; i < n; i++) ribbon(f, p, span * (i + 0.5), span - 3.67, y, Math.round(span / 5));
  }
  return true;
}

// A three-sided covered entry. The jambs close the lateral cuts and the
// ceiling is visible from the pavement. The floor can sit above grade.
function vestibule(f, p, left, right, top, d, bottom, finish) {
  f.recess = arcade(f, top, [
    [-Infinity, left, 0],
    [left, right, d],
    [right, Infinity, 0],
  ]);
  const x = (left + right) / 2;
  for (const u of [left, right]) p.box(u, bottom - 0.54, -d / 2, 0.14, top - bottom + 0.55, d + 0.03, finish);
  p.box(x, top - 0.14, -d / 2, right - left, 0.15, d + 0.03, 0x827364);
  if (f.fine) p.box(x, top - 0.183, -d * 0.55, 1.13, 0.06, 0.72, white);
}

function wireGlass(f, p, x, y) {
  light(f, p, x, y, 3.24, 3.55, { frame: aluminum, kind: 4, cols: 5, rows: 5, bar: 0.07, sill: white });
}

// The flight on the side of 689 runs parallel to the brickwork. Leave
// out the end rail at the head of the stair, directly over its first tread.
function steelStair(f, p) {
  const deck = 11.68,
    left = 26.58,
    right = 31.07,
    toe = 41.18,
    gray = 0x393738;
  const foot = ground(f, toe, 2.01);
  const zs = [0.39, 3.63];
  p.box((left + right) / 2, deck - 0.33, 1.88, right - left, 0.33, 3.71, gray);
  for (const z of zs) {
    rail(p, right, deck - 0.24, toe, foot, z, 0.41, 0.18, gray);
    rail(p, right, deck + 2.93, toe, foot + 2.93, z, 0.13, 0.14, gray);
    for (const t of [0, 0.5, 1])
      p.box(right + (toe - right) * t, deck - (deck - foot) * t - 0.18, z, 0.15, 3.18, 0.15, gray);
  }
  p.box((left + right) / 2, deck + 2.87, 3.62, right - left, 0.14, 0.15, gray);
  p.box(left, deck + 2.87, 1.83, 0.16, 0.14, 3.66, gray);
  for (const z of [0.23, 3.63]) p.box(left, deck - 0.09, z, 0.14, 3.05, 0.14, gray);
  for (const x of [left + 0.2, right - 0.2])
    rail(p, x, deck - 0.27, x - 0.92, deck - 2.21, 2.67, 0.15, 0.15, gray);
  for (let i = 0; i < 15; i++)
    p.box(
      right + ((toe - right) * (i + 0.47)) / 15,
      deck - ((deck - foot) * (i + 1)) / 16 - 0.15,
      2,
      0.78,
      0.15,
      3.28,
      gray,
    );
  if (f.fine)
    for (let i = 1; i < 10; i++) p.box(left + ((right - left) * i) / 10, deck, 3.62, 0.062, 2.92, 0.072, gray);
}

function corner(f, p) {
  const { w, h, base } = f;
  if (base > 20) return true;
  band(f, p, h - 0.32, 0.33, 0.35, aluminum);
  if (f.front) {
    const a = 51.6,
      b = 58.27,
      d = 3.91,
      x = (a + b) / 2;
    const sill = ground(f, x, -d);
    vestibule(f, p, a, b, 10.06, d, sill, 0x7c4137);
    p.box(x, sill - 0.54, -d / 2, b - a, 0.55, d + 0.22, coping);
    p.apron([
      [a, 0],
      [b, 0],
      [b, 6.34],
      [a, 6.34],
    ]);
    light(f, p, x, sill + 0.48, 3.16, 7.22, { kind: 3, frame: charcoal, z: 0.19 - d, rows: 2, split: 0.74 });
    for (const [x, w] of [
      [11.28, 7.6],
      [24.83, 7.39],
      [36.56, 3.27],
      [44.91, 7.34],
    ])
      light(f, p, x, 4.51, w, 4.13, { cols: w > 6 ? 3 : 1, frame: lead, head: white, sill: white });
    for (const x of [13.45, 29.31, 44.72, 56.75]) wireGlass(f, p, x, 17.23);
    letters(f, p, 44.61, 11.52, 0.18, 3.12, 1.25, "689", white);
    p.box(51.25, 10.99, 0.23, 0.62, 0.59, 0.44, 0x853126);
  } else if (facing(f, 100) && !base && w > 20 && w < 24) {
    for (const y of [5.31, 17.18]) wireGlass(f, p, 5.12, y);
    p.box(2.24, 0.04, 0.25, 0.37, h - 0.12, 0.43, aluminum);
    if (f.fine) for (const y of [3.9, 11.7, 20.4]) p.box(2.24, y, 0.32, 0.53, 0.16, 0.48, lead);
  } else if (facing(f, 100) && !base && w > 35) {
    for (const y of [5.59, 17.48])
      light(f, p, 16.01, y, 6.28, 3.18, { frame: lead, cols: 2, rows: 2, split: 0.69, sill: white });
    for (const y of [ground(f, 28.26), 11.73]) {
      p.box(28.26, y, 0.09, 3.51, 7.23, 0.26, charcoal);
      p.box(28.26, y + 0.06, 0.24, 3.21, 7.04, 0.11, 0x9b403a);
      p.box(28.26, y + 7.23, 0.22, 3.82, 0.18, 0.46, lead);
      if (f.fine) p.box(27.07, y + 3.16, 0.39, 0.39, 0.12, 0.3, aluminum);
    }
    steelStair(f, p);
  } else if (w > 25) {
    for (const y of [5.5, 17.26])
      if (y > base && y + 3.45 < h + base)
        for (let x = 9.92; x < w - 6; x += 15.12)
          light(f, p, x, y - base, 5.78, 3.16, { frame: lead, cols: 2, sill: white });
  }
  return true;
}

function lobby(f, p) {
  const x = 49.32,
    a = x - 6.74,
    b = x + 6.74,
    depth = 5.3,
    top = 11.13,
    z = 0.24 - depth;
  // At the driveway the terrain drops by more than four feet below
  // Walk's common base. Carry the floor out to a short flight instead of
  // placing a five-foot door below the actual mesh.
  const floor = 0.56,
    end = 12.8,
    landing = 4.36,
    w = 10.16;
  vestibule(f, p, a, b, top, depth, floor, 0x793e34);
  p.box(x, -0.84, -depth / 2, b - a, 0.96, depth + 0.08, 0x87493f);
  p.box(x, floor - 0.43, -depth / 2, b - a, 0.43, depth + 0.04, coping);
  const rise = f.rise ?? (() => 0);
  const bottom = Math.min(rise(x - w / 2, landing), rise(x + w / 2, landing), rise(x, 0)) - 0.16;
  p.box(x, bottom, landing / 2, w, floor - bottom - 0.27, landing, 0x8e5849);
  p.box(x, floor - 0.27, landing / 2, w + 0.26, 0.27, landing + 0.02, coping);
  const steps = Math.max(2, Math.ceil((floor - ground(f, x, end)) / 0.65) - 1);
  const previous = f.trimGrade;
  f.trimGrade = rise(x, end);
  flight(f, p, x, w, floor, end, steps, 0x998d83, landing, [x - w / 2 + 0.24, x + w / 2 - 0.24]);
  f.trimGrade = previous;
  for (const v of [-1, 1]) {
    const u = x + v * (w / 2 - 0.24);
    p.box(u, floor + 2.61, landing / 2, 0.133, 0.13, landing, iron);
    for (const d of [0.04, landing]) p.box(u, floor, d, 0.14, 2.72, 0.14, iron);
    light(f, p, x + v * 1.63, floor + 0.65, 3.02, 7.04, { kind: 3, frame: charcoal, z });
    light(f, p, x + v * 4.36, floor + 0.67, 2.08, 7.02, { kind: 1, frame: charcoal, z });
    p.box(x + v * 0.39, floor + 2.32, z + 0.25, 0.1, 2.13, 0.15, aluminum);
  }
  light(f, p, x, 8.58, 10.92, 2.09, { kind: 1, frame: charcoal, z, cols: 4 });
  p.apron([
    [x - w / 2, landing],
    [x + w / 2, landing],
    [x + w / 2, 26.5],
    [x - w / 2, 26.5],
  ]);
}

function court(f, p) {
  if (f.base) return true;
  const { w, h } = f;
  band(f, p, h - 0.31, 0.32, 0.37, lead);
  const lite = (x, y, width = 5.47) => {
    light(f, p, x, y, width, 4.69, { frame: charcoal, sill: coping, kind: 1 });
    if (f.fine) p.box(x + width * 0.22, y, 0.23, 0.13, 4.71, 0.12, aluminum);
  };
  if (f.front) {
    // The street entrance is under a projecting tree, between two
    // single windows. A pair shares each wider opening at the right.
    lobby(f, p);
    for (const y of [4.65, 15.45, 26.42]) {
      for (const x of [4.72, 17.13, 29.13, 38.56, 65.06, 77.83, 84.99, 96.28]) lite(x, y);
      if (y > 10) for (const x of [45.88, 58.63]) lite(x, y);
    }
    p.box(4.82, 11.75, 0.44, 1.14, 0.68, 0.91, charcoal);
    p.box(4.82, 11.68, 0.62, 0.97, 0.09, 0.63, white);
    onGround(f, p, 27.57, 18.28, (sign) => {
      for (const u of [-2.01, 2.01]) sign.box(u, -0.52, 0, 0.41, 3.04, 0.47, aluminum);
      sign.box(0, 1.95, 0, 5.17, 3.91, 0.55, 0x45464a);
      letters(f, sign, 0, 4.2, 0.3, 1.94, 1.45, "777", white);
      letters(f, sign, 0, 3.21, 0.3, 4.16, 0.63, "CONCORD AVENUE", white);
    });
  } else if (facing(f, 215)) {
    for (const y of [4.65, 15.45, 26.42])
      for (const x of [6.32, 18.85, 27.39, 43.08, 57.47]) lite(x, y, x > 53 ? 2.04 : 5.37);
  } else if (w > 14) {
    const n = Math.max(1, Math.floor(w / 12));
    for (const y of [4.65, 15.45, 26.42]) for (let j = 0; j < n; j++) lite(((j + 0.5) * w) / n, y);
  }
  return true;
}
