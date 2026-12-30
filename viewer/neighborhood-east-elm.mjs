// 139–141 Elm, across the drive from the mansard at 135–137.
// The upper living rooms bridge the diagonal parking space. The two
// small decks behind them are open to the sky. All dimensions in feet.
import { signature } from "./homes/roof-levels.mjs";
import { site, facing, ink, brass } from "./neighborhood-east-joinery.mjs";
import { pivot } from "./neighborhood-joinery.mjs";
import { rail } from "./district-stonework.mjs";
import { light, letters } from "./shopfronts/joinery.mjs";

const cedar = 0xb67654, border = 0x985c42, plum = 0x713848, leaf = 0x45654f;
const jet = 0x252326, bronze = 0x564036, zinc = 0x716d6b, concrete = 0x848078;
const canopy = 9.43, sill = 10.13, deck = 21.23, roof = 30.24;
const left = 28.135, right = 32.596, end = 45.266, rear = 18.93, bay = 3.105;
// The break between the two levels puts the deck doors a foot closer
// to the court than the old roof lines. The two decks differ in width.
const screen = 6.43, west = 10.29, east = 38.995, depth = rear - screen;

export const elm = {
  5753: site("456-14", "139–141 Elm Street", "wood", cedar, 3, 112.93, "residential", {
    sourceParcels: "[[11290,100]]", sourceDate: "2010-04-14", sourcePeak: 31.204, sourceHeight: 33.7,
    requiresTerrain: true, frontWidth: left, minW: 2, minH: 3, section: true, groundSection: "piers",
    upper: true, displayShape: parkingCourt, roof: 0x565459,
    address: "139–141 Elm Street", courtView: [4025, -2779, 3987, -2769],
    exteriorSource: {
      label: "Cambridge Historical Commission · Elm Street courtyard",
      url: "https://cdash.cambridgema.gov/s/cdash/item/92162",
    },
    exteriorNote: "The two Elm Street numbers share the rear building. Commission photos show 141 below the striped bay, tall and narrow lights, and parking beneath two upper floors. The plan and scan guide the angled wall, roof and two decks. The partly hidden 139 entrance, unseen windows, rear stairs and finishes are estimates.",
  }),
};

// The survey carries both projections down to grade. Open the drive
// to the diagonal shown in the plan and the door to the underside of
// the window bay. Their soffits sit at different heights in the photo.
function parkingCourt(shape, { base }) {
  if (base !== 10.923206329345703 || signature(shape) !== 2245707383) return shape;
  const v = shape.vertices, vertices = [], index = [];
  const X = v[18], Y = v[19], angle = Math.atan2(v[28] - Y, v[27] - X);
  const u = Math.cos(angle), w = Math.sin(angle);
  function vertex(x, y, z) {
    vertices.push(X + u * x - w * y, Y + w * x + u * y, base + z);
    return vertices.length / 3 - 1;
  }
  // Plan points in order around the different perimeters. Two adjacent
  // panels share the same index even where a deck interrupts the wall.
  const points = {
    a: [0, 0], b: [left, 0], c: [right, 0], g: [end, 0],
    d: [left, -bay], e: [right, -bay], k: [41, 14.34], l: [39.53, rear],
    h: [end, screen], i: [end, rear], r: [east, rear], s: [west, rear],
    t: [0, rear], u: [0, screen], p: [west, screen], q: [east, screen],
  };
  function level(z) {
    const ids = {};
    return key => ids[key] ??= vertex(...points[key], z);
  }
  function each(path, fn) {
    for (let j = 0; j < path.length; j++) fn(path[j], path[(j + 1) % path.length]);
  }
  function walls(path, lo, hi) {
    each(path, (a, b) => index.push(lo(a), lo(b), hi(b), lo(a), hi(b), hi(a)));
  }
  function cap(path, at, x, y, z) {
    const o = vertex(x, y, z);
    each(path, (a, b) => index.push(o, at(a), at(b)));
  }
  const baseZ = v[20] - base, foot = level(baseZ), drive = level(canopy);
  const lip = level(sill), floor = level(deck), top = level(roof);
  const outline = "abcklrstu";
  walls(outline, foot, drive);
  cap("utsrlkcba", foot, 19, 8, baseZ);
  for (const [a, b] of ["gc", "ck", "kl", "li"]) index.push(drive("h"), drive(a), drive(b));
  walls("abcghilrstu", drive, lip);
  cap("bced", lip, 30, -1.5, sill);
  walls("abdecghilrstu", lip, floor);
  cap("upst", floor, 5, 13, deck);
  cap("qhilr", floor, 42, 13, deck);
  walls("abdecghqrspu", floor, top);
  cap("abcghqpu", top, 22, 4, roof);
  cap("bdec", top, 30, -1.5, roof);
  cap("pqrs", top, 23, 13, roof);
  return { ...shape, vertices: new Float32Array(vertices), index: new Uint32Array(index) };
}

// Glass edges are the sash openings in the two Commission views. Keep
// the narrow stacked lights on the left separate from the taller units.
function sash(f, p, x, bottom, width, height) {
  const y = bottom - f.base;
  light(f, p, x, y, width, height, { frame: jet, kind: 0, z: 0.174 });
  if (!f.fine && f.dist > 250) return;
  p.box(x, y - 0.202, 0.104, width + 0.504, 0.134, 0.351, jet);
  p.box(x, y + height + 0.072, 0.074, width + 0.428, 0.063, 0.205, bronze);
  for (const side of [-1, 1]) {
    p.box(x + side * (width / 2 + 0.177), y - 0.124, 0.071, 0.091, height + 0.195, 0.167, bronze);
  }
}

function door(f, p, x, y, marked) {
  const finish = 0x743e2c;
  p.box(x, y - 0.084, 0.101, 3.56, 7.35, 0.26, bronze);
  p.box(x, y, 0.249, 3.08, 6.97, 0.104, finish);
  p.box(x, y - 0.08, 0.28, 3.31, 0.11, 0.43, zinc);
  light(f, p, x, y + 5.04, 1.94, 1.19, { frame: bronze, z: 0.366, kind: 0, rows: 2, cols: 3, bar: 0.052 });
  if (marked) letters(f, p, x - 2.27, y + 4.21, 0.147, 0.83, 0.46, "141", brass);
  if (!f.fine) return;
  for (const side of [-1, 1]) {
    p.box(x + side * 0.644, y + 0.69, 0.314, 1.14, 3.93, 0.058, bronze);
    p.box(x + side * 0.644, y + 0.77, 0.35, 1.01, 3.76, 0.058, finish);
  }
  p.box(x - 1.322, y + 2.62, 0.407, 0.155, 0.56, 0.228, brass);
  p.box(x - 1.219, y + 2.76, 0.537, 0.369, 0.096, 0.09, brass);
  p.box(x - 2.27, y + 3.43, 0.089, 0.151, 0.423, 0.18, ink);
  p.box(x - 2.27, y + 3.49, 0.181, 0.09, 0.121, 0.065, brass);
  if (marked) {
    p.box(x - 2.22, y + 5.68, 0.161, 0.399, 0.825, 0.273, ink);
    p.box(x - 2.22, y + 5.61, 0.21, 0.293, 0.094, 0.173, 0xe8d8be);
  }
}

function stoop(f, p, x, width, depth, y) {
  // Two boarded treads. The outer edge follows the paved court.
  const grade = (f.rise?.(x, depth) ?? 0) + 0.357;
  const mid = (grade + y) / 2;
  for (const [front, back, top] of [[depth, depth - 1.02, mid], [depth - 1.02, 0, y]]) {
    const h = top - grade + 0.32;
    p.box(x, grade - 0.42, (front + back) / 2, width, h, front - back, 0x44352f);
    p.box(x, top - 0.1, (front + back) / 2 + 0.053, width + 0.12, 0.1, front - back + 0.106, 0x96654b);
  }
}

function entryWall(f, p) {
  sash(f, p, 19.1, 25.08, 3.79, 3.34);
  sash(f, p, 25.31, 26.7, 2.77, 1.35);
  sash(f, p, 20.28, 21.13, 1.4, 2.19);
  sash(f, p, 20.28, 18.34, 1.4, 2.32);
  sash(f, p, 25.32, 13.55, 2.98, 4.9);
  sash(f, p, 17.79, 6.53, 1.04, 4.82);
  sash(f, p, 25.67, 5.02, 1.41, 2.31);
  sash(f, p, 25.67, 2.34, 1.41, 2.34);
  // The front house hides most of this end. The plan places the other
  // entrance just left of the tall light. Keep the two stoops distinct.
  door(f, p, 15.22, 1.55, false);
  stoop(f, p, 15.69, 5.85, 4.07, 1.51);
  for (const x of [3.52, 10.46]) {
    sash(f, p, x, 3.11, 2.64, 4.49);
    sash(f, p, x, 14.43, 2.66, 4.16);
  }
  sash(f, p, 6.39, 24.87, 3.62, 3.32);
  p.box(22.29, 0.26, 0.226, 0.296, 29.96, 0.41, jet);
  p.box(22.29, 29.94, 0.254, 0.974, 0.48, 0.761, ink);
  if (f.fine) for (const y of [3.4, 11.75, 21.86, 29.62])
    p.box(22.29, y, 0.229, 0.423, 0.126, 0.473, zinc);
  // The municipal parking polygon ends short of the angle. Continue
  // the same paved surface beneath the overhang, stopping at its wall.
  p.apron([
    [right, 0], [41, -14.34], [39.53, -rear], [45.844, -17.643],
    [45.723, -0.219], [45.677, 1.212], [33.06, 0.904],
  ], 0x808080, false, "asphalt");
  p.apron([
    [12.45, 0], [21.77, 0], [21.77, 5.09], [23.21, 5.09], [23.21, 0],
    [right, 0], [33.06, 0.904], [32.992, 4.081], [30.13, 3.989],
    [25.143, 11.962], [22.98, 11.96], [22.98, 7.64], [12.45, 7.64],
  ], 0xcebaa8, false, "brick");
  p.apron([[21.77, 0], [23.21, 0], [23.21, 5.09], [21.77, 5.09]], 0x8d7253, false, "bed");
  for (const d of [0.333, 7.162]) {
    const base = (f.rise?.(end - 0.32, -d) ?? 0) - 0.158;
    p.box(end - 0.32, base, -d, 0.427, canopy - base + 0.057, 0.456, border);
    p.box(end - 0.32, base, -d, 0.537, 0.89, 0.56, concrete);
  }
  p.box(end - 0.32, canopy - 0.283, -3.71, 0.457, 0.314, 7.38, bronze);
  p.box(38.87, canopy - 0.139, -0.319, 12.501, 0.214, 0.274, bronze);
  // A small weatherproof fixture just below the projecting windows.
  p.box(right + 0.191, 11.68, 0.134, 0.291, 0.49, 0.329, ink);
  p.box(right + 0.191, 11.65, 0.358, 0.224, 0.198, 0.308, zinc, 0.12);
  p.box(right + 0.191, 11.69, 0.528, 0.136, 0.112, 0.059, ink);
  const h = 1.534;
  stoop(f, p, 27.893, 8.628, 4.98, h);
  const hand = pivot(p, 32.017, 0, -Math.PI / 2);
  hand.box(3.87, h - 0.124, 0, 0.272, 3.04, 0.287, border);
  rail(hand, 0.15, h + 3.16, 3.898, h + 2.863, 0, 0.171, 0.29, border);
  if (!f.fine) return;
  // The low box under the small paired lights has a dark lip.
  p.box(26.01, h, 0.747, 1.739, 0.667, 0.88, 0x8a5953);
  p.box(26.01, h + 0.651, 0.747, 1.84, 0.087, 0.98, 0x67413e);
  p.box(26.01, h + 0.727, 0.747, 1.69, 0.026, 0.839, 0x43322c);
}

function angleWall(f, p) {
  f.tone = leaf;
  for (let h = 0.7; h < canopy; h += 2.28)
    p.box(f.w / 2, h, 0.03, f.w, 1.139, 0.101, plum);
  if (f.fine) for (let y = 0.707; y < canopy; y += 1.14)
    for (const rise of [0.382, 0.762])
      if (y + rise < canopy) p.box(f.w / 2, y + rise, 0.083, f.w, 0.019, 0.024, 0x32242a);
  p.box(f.w / 2, 0.061, 0.05, f.w, 0.631, 0.124, concrete);
  sash(f, p, 1.815, 4.058, 1.74, 4.49);
  p.box(1.26, 2.183, 0.238, 1.021, 0.823, 0.381, ink);
  if (!f.fine) return;
  for (let i = 0; i < 4; i++) {
    p.box(0.488 + i * 0.611, 1.11, 0.183, 0.464, 0.41, 0.237, 0xd8cdbe);
  }
  p.box(15.2, 6.48, 0.219, 1.127, 1.38, 0.372, zinc);
  for (let i = 0; i < 5; i++) p.box(15.2, 6.71 + 0.186 * i, 0.423, 0.935, 0.091, 0.098, ink);
}

function bayWall(f, p) {
  f.kind = "shingle";
  f.tone = leaf;
  // Three courses of each color around the paired tall lights.
  for (let i = 0; i < 7; i++) {
    const y = 1.49 + i * 2.693;
    p.box(f.w / 2, y, 0.031, f.w, 1.348, 0.103, plum);
    if (!f.fine) continue;
    for (let j = 0; j < 3; j++) {
      p.box(f.w / 2, y + j * 0.449, 0.086, f.w, 0.031, 0.03, 0x452e32);
      for (const x of [0.24, f.w - 0.43])
        p.box(x + 0.17 * (j % 2), y + j * 0.449, 0.087, 0.019, 0.433, 0.024, 0x452e32);
    }
  }
  sash(f, p, 30.29 - left, 22.68, 2.78, 4.92);
  sash(f, p, 30.27 - left, 13.38, 2.79, 4.81);
  for (const x of [-0.089, f.w + 0.089]) p.box(x, -0.076, 0.068, 0.289, f.h + 0.511, 0.324, border);
  p.box(f.w / 2, -0.111, 0.09, f.w + 0.396, 0.351, 0.254, border);
}

// A long, shallow parapet with a dark coping. Only the two deck
// surfaces receive the low railing, and only on their open sides.
function fence(f, p, width, x, z) {
  const bars = f.fine ? Math.ceil(width / 0.411) : 4;
  p.box(x + width / 2, 2.913, z, width + 0.142, 0.15, 0.176, bronze);
  p.box(x + width / 2, 0.27, z, width, 0.119, 0.127, bronze);
  for (let j = 0; j <= bars; j++) {
    const thick = j === 0 || j === bars || !(j % 12);
    p.box(x + width * j / bars, thick ? 0.016 : 0.338, z,
      thick ? 0.16 : 0.067, thick ? 2.96 : 2.61, thick ? 0.162 : 0.067, bronze);
  }
}

function terrace(f, p) {
  p.box(f.w / 2, -0.039, depth / 2, f.w, 0.103, depth, 0xa07055);
  if (f.fine) for (let j = 1; j < depth / 0.55; j++)
    p.box(f.w / 2, 0.057, j * 0.55, f.w, 0.029, 0.033, bronze);
  fence(f, p, f.w - 0.23, 0.116, depth - 0.18);
  const edge = f.w > 8 ? f.w - 0.13 : 0.13;
  fence(f, pivot(p, edge, 0, -Math.PI / 2), depth - 0.26, 0.08, 0);
  p.box(f.w / 2, 0.104, 0.065, 5.77, 6.97, 0.206, bronze);
  for (const s of [-1, 1]) light(f, p, f.w / 2 + s * 1.355, 0.39, 2.495, 6.37, { frame: jet, kind: 0, z: 0.254 });
}

function rooftop(f, p) {
  // The laser classifies the top of the larger assembly as vegetation.
  // Both Commission views show the grille behind the projecting bay.
  const center = 26.34;
  p.box(center, roof - 0.049, -9.92, 3.19, 0.83, 3.79, 0x918c85);
  p.box(center, roof + 0.77, -9.92, 2.524, 4.091, 3.284, 0xc6c4b8);
  p.box(center, roof + 4.831, -9.92, 2.641, 0.131, 3.412, 0xeee7d9);
  p.box(21.52, roof - 0.023, -7.731, 1.406, 3.12, 2.692, 0xd7d2c6);
  p.box(21.52, roof + 3.081, -7.731, 1.537, 0.11, 2.819, 0xf2efe8);
  // The narrow white return along the smaller deck shows in plan.
  p.box(east - 0.251, roof + 0.428, -screen - depth / 2, 0.87, 0.077, depth, 0xe5e0d2);
  if (!f.fine) return;
  for (const x of [center - 0.524, center + 0.524]) {
    p.box(x, roof + 1.031, -8.234, 0.817, 3.53, 0.146, ink);
    for (let i = 0; i < 10; i++)
      p.box(x, roof + 1.19 + i * 0.346, -8.136, 0.905, 0.124, 0.193, 0xcac8c1);
  }
  p.box(21.52, roof + 1.93, -6.363, 1.146, 0.88, 0.101, bronze);
  for (let i = 0; i < 5; i++)
    p.box(21.52, roof + 2.005 + i * 0.161, -6.279, 1.195, 0.074, 0.094, 0xbbbbb5);
  p.box(center, roof + 0.027, -15.41, 0.212, 0.147, 7.05, 0x98989c);
  p.box(21.52, roof + 0.035, -4.95, 0.151, 0.115, 2.935, zinc);
  rail(pivot(p, 21.52, -3.49, 0.28), 0, roof + 0.083, 3.49, roof + 0.083, 0, 0.122, 0.151, zinc);
}

function stairSide(f, p) {
  for (const x of [4.55, 10.39, 18.22, 24.48]) {
    sash(f, p, x, 13.4, 2.48, 4.73);
    if (x < 5 || x > 22) sash(f, p, x, 23.91, 2.74, 4.15);
  }
  sash(f, p, 14, 25.45, 3.81, 1.83);
  const x = east - 20.5;
  p.box(x, 1.389, 0.134, 3.16, 7.05, 0.28, bronze);
  light(f, p, x, 4.21, 2.57, 3.84, { frame: ink, z: 0.39, kind: 0 });
  p.box(x, 0.999, 1.809, 4.866, 0.407, 3.72, 0x956546);
  for (const side of [-1, 1]) {
    const post = x + side * 2.269;
    p.box(post, -0.15, 3.495, 0.241, 4.52, 0.241, bronze);
    const end = x + side * 5.24;
    rail(p, post, 4.312, end, 3.29, 3.492, 0.124, 0.177, bronze);
    p.box(end, -0.182, 3.49, 0.142, 3.556, 0.161, bronze);
    for (let j = 0; j < 2; j++)
      p.box(x + side * (2.944 + j * 1.015), -0.183, 1.771, 1.016, 1.184 - j * 0.408, 3.547, 0x90604a);
  }
  p.box(x, 4.22, 3.49, 4.55, 0.171, 0.202, bronze);
  if (f.fine) for (let j = 0; j < 10; j++) p.box(x - 1.98 + j * 0.44, 1.392, 3.49, 0.071, 2.886, 0.071, bronze);
}

export function drawElm(f, p) {
  // A replacement or unloaded survey must not acquire the old soffits.
  if (![canopy, sill, deck, roof].some(z => Math.abs(f.h + f.base - z) < 0.01)) return false;
  if (f.h + f.base > roof - 0.1) {
    const w = f.w + (facing(f, 112.93) && f.base > 10 ? 0.593 : 0.109);
    p.box(f.w / 2, f.h - 0.089, -0.018, w, 0.414, 0.285, border);
    p.box(f.w / 2, f.h + 0.313, -0.014, w + 0.051, 0.137, 0.41, zinc);
  }
  if (f.front) {
    entryWall(f, p);
    rooftop(f, p);
  } else if (facing(f, 112.93)) {
    if (!f.base) door(f, p, 1.461, 1.59, true);
    else if (f.base > 10) bayWall(f, p);
    else {
      sash(f, p, 41.3 - right, 22.77, 2.79, 4.94);
      sash(f, p, 35.94 - right, 17.1, 1.27, 4.95);
      sash(f, p, 42.82 - right, 15.91, 2.86, 1.4);
      p.box(f.w / 2, -0.047, 0.031, f.w, 0.206, 0.166, border);
    }
  } else if (facing(f, 53.3)) angleWall(f, p);
  else if (facing(f, 292.93)) {
    if (f.base > 20) terrace(f, p);
    else if (f.w > 20) stairSide(f, p);
    else {
      sash(f, p, f.w / 2, 14.38, 3.12, 4.19);
      if (!f.base) sash(f, p, 4.13, 3.37, 2.38, 4.55);
    }
  } else if (facing(f, 22.93) || facing(f, 202.93)) {
    if (f.w < 4) f.tone = border;
    else if (f.base > 20) sash(f, p, f.w / 2, 24.88, 3.34, 2.24);
    else {
      const x = f.w / 2;
      if (f.h + f.base > 24) sash(f, p, x, 23.98, 1.58, 4.46);
      if (!f.base && f.w > 10) sash(f, p, x, 3.62, 2.51, 4.33);
      sash(f, p, x, 15.56, 2.56, 2.35);
    }
  }
  return true;
}
