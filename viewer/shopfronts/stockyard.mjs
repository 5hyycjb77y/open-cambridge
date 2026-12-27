// 176 Fawcett. Three distinct buildings on the lumber yard lot. The
// street photo looks up the *east* face of the narrow, single-pitch shed.
// Do not repeat its open racks on the gabled shed across the drive.
import { rail } from "../district-stonework.mjs";
import { pivot } from "../neighborhood-joinery.mjs";
import { arcade } from "./arcade.mjs";
import { band, facing, letters } from "./joinery.mjs";
import { charcoal, flashing, lamp, oxide, roofAt, roofLight, shutter, steel, surface, zinc } from "./shed-parts.mjs";

const shed = { minW: 2.2, minH: 5, kind: "metal", floors: 1 };
export const stockyard = {
  12911: { ...shed, bearing: 190, tone: 0xe7e3d9, roof: 0xb7b6ae, paint: openShed },
  12963: { ...shed, bearing: 5, tone: 0xe3e1d5, roof: 0xd4d3c7, seams: true, paint: rearShop },
  12890: { ...shed, bearing: 190, tone: 0xd2d0c5, roof: 0xbebfb6, paint: storage },
};

const pine = [0xb59770, 0xc9aa81, 0xa9825f, 0xd0af83, 0xa18b70, 0xbca58b];
// The stock changes. These varied stacks suggest the use and depth of
// each bay. No texture, label or other content is copied from the photo.
function bundle(f, p, seed, x, bottom, front, w, h, d) {
  const color = pine[seed % pine.length];
  p.box(x, bottom + 0.23, front - d / 2, w, h - 0.23, d, color);
  if (!f.fine) return;
  for (const side of [-1, 1]) {
    const at = x + side * w * 0.315;
    p.box(at, bottom, front - d / 2, 0.43, 0.24, d - 0.31, 0x6c543b);
    p.box(at, bottom + 0.22, front + 0.045, 0.071, h - 0.2, 0.036, seed % 2 ? 0x555749 : 0x4d6459);
  }
  if (f.mobile || f.dist > 107) return;
  for (let j = 0; j < 4; j++) {
    const step = (h - 0.23) / 4;
    p.box(x, bottom + 0.23 + j * step, front - 0.035, w - 0.03, step * 0.92, 0.137, pine[(seed + j) % pine.length]);
    p.box(x, bottom + 0.23 + j * step, front + 0.026, w, 0.038, 0.033, 0x715841);
  }
}

function racks(f, p, x, i, floor) {
  // A second tier behind the low bundles, staggered back from the posts.
  const high = [5, 4, 3, 4, 5, 3][i],
    low = [2, 2, 2, 1, 1, 3][i];
  if (!f.fine) {
    bundle(f, p, i, x + 1.7, floor, -8.5, 13.6, high * 2.58, 5);
    bundle(f, p, i + 3, x - 3.9, floor, -1.62, 10.8, low * 2.55, 4.8);
    return;
  }
  for (let j = 0; j < high; j++) {
    const seed = i * 5 + j;
    bundle(f, p, seed, x + 1.4 - (j % 2) * 0.48, floor + j * 2.58, -8.1 - (seed % 3) * 0.39, 14.2 - (seed % 4), 2.58, 5.5);
  }
  for (let j = 0; j < low; j++) {
    const seed = i * 3 + j;
    bundle(f, p, seed + 5, x - 3.8, floor + j * 2.55, -1.18 - (seed % 4) * 0.43, 11.5 - seed % 3, 2.55, 4.7);
  }
  if (i === 2 || i === 5) bundle(f, p, i, x + 5.46, floor, -3.3, 6, 2.82, 4.3);
}

function bays(f, p) {
  // The manufacturer's six 20 by 18 ft doors sit inside the surveyed
  // 149.38 ft wall. Keep equal piers and a single level lintel.
  const pitch = f.w / 6,
    span = 20,
    top = 18.41,
    back = 15.8;
  const runs = [];
  let prev = -Infinity;
  for (let i = 0; i < 6; i++) {
    const x = (i + 0.5) * pitch,
      a = x - span / 2,
      b = x + span / 2;
    runs.push([prev, a, 0], [a, b, back]);
    prev = b;
    const floor = Math.max(0.4, (f.rise?.(x, 0) ?? 0) + 0.405);
    // Keep the interior dark even in a distant, shadow-free batch.
    p.box(x, 0, -back + 0.12, span, top, 0.19, 0x262626);
    p.box(x, -0.1, -back / 2, span, floor + 0.1, back + 0.19, 0x716e66);
    p.box(x, top - 0.18, -back / 2, span, 0.19, back, 0x434441);
    for (const end of [a, b]) {
      p.box(end, 0, -back / 2, 0.19, top, back, 0x504b45);
      p.box(end, 0, 0.044, 0.29, top, 0.27, oxide);
    }
    p.box(x, top - 0.14, 0.066, span + 0.28, 0.32, 0.29, oxide);
    if (f.fine) {
      for (let j = 1; j < 5; j++) p.box(x, top - 0.47, -j * 3.15, span, 0.3, 0.22, steel);
      for (const end of [a, b]) p.box(end, floor, -0.19, 0.21, top - floor, 0.3, charcoal);
    }
    racks(f, p, x, i, floor);
  }
  runs.push([prev, Infinity, 0]);
  f.recess = arcade(f, top, runs);
  for (const x of [1.25, pitch * 3, f.w - 0.88]) lamp(f, p, x, 20.94);
  if (f.fine) {
    p.box(1.14, 9.37, 0.131, 1.34, 2.17, 0.13, 0xefece4);
    letters(f, p, 1.14, 9.65, 0.21, 1.12, 1.45, "4", oxide);
    p.box(1.14, 6.32, 0.125, 1.69, 2.32, 0.17, 0xc39736);
  }
}

function openShed(f, p) {
  if (facing(f, 100)) {
    band(f, p, f.h - 0.36, 0.39, 0.3, oxide);
    bays(f, p);
  } else if (facing(f, 280)) flashing(f, p, oxide);
  else {
    const left = f.front ? 20.5 : 25.81,
      right = f.front ? 25.81 : 20.5;
    rail(p, -0.13, left, f.w + 0.13, right, 0.13, 0.39, 0.41, oxide);
    for (const [x, h] of [[0.12, left], [f.w - 0.12, right]]) p.box(x, 0, 0.08, 0.29, h, 0.21, oxide);
    band(f, p, 0, 0.76, 0.12, 0x908b80);
  }
  return true;
}

function rearShop(f, p) {
  flashing(f, p, oxide, f.w < 70 ? 31.1 : 0, 25.8);
  band(f, p, 0, 0.88, 0.14, 0x88847b);
  if (facing(f, 185)) {
    band(f, p, 20.19, 0.54, 0.23, oxide);
    band(f, p, 20.72, 0.37, 0.13, steel);
    lamp(f, p, 45.6, 16.49);
    if (f.fine) {
      for (let i = 0; i < 43; i++) {
        const x = ((i + 0.5) * f.w) / 43;
        p.box(x, 20.71, 0.18, 1.27, 0.44, 0.29, zinc);
        p.box(x, 21.46, 0.055, 1.53, 0.91, 0.059, steel);
        p.box(x, 22.27, 0.17, 1.68, 0.11, 0.3, zinc);
      }
      p.box(57.87, 8.17, 0.075, 1.88, 1.57, 0.12, 0x437663);
      letters(f, p, 57.87, 8.33, 0.16, 1.37, 0.85, "→");
    }
  }
  if (f.front && f.roof?.length) {
    const z = roofAt(f);
    for (const x of [10.6, 28.5, 46.4, 67.6, 91.6, 106.65])
      for (const y of [24.05, 38.1]) roofLight(f, p, z, x, y, 2.93, 9.8, 0x969c96);
    const seat = z(62.7, 33.6);
    if (Number.isFinite(seat)) {
      p.column(62.7, seat - 0.18, -33.6, 0.64, 2.81, zinc);
      p.column(62.7, seat + 2.58, -33.6, 0.91, 0.15, steel);
    }
  }
  return true;
}

// Across the drive, the scan returns step back about 1.4 ft between
// six distinct piers. The two oblique views on A-003 show four wide
// bays and one narrower opening at the south end. Their widths and
// spacing differ from those of the opposite shed.
function west(f,p) {
  const top = 16.23;
  const runs = [];
  let prev = -Infinity;
  for (const [a,b,open] of [[1.27,21.13,false],[22.91,43.22,false],[46.51,66.57,true],
    [70.14,90.31,false],[92.06,106.21,true]]) {
    const depth = open ? 13.85 : 1.68, w = b-a, x = (a+b)/2;
    runs.push([prev,a,0],[a,b,depth]);
    prev = b;
    const floor = Math.max(0.43,(f.rise?.(x,0) ?? 0) + 0.415);
    for (const u of [a,b]) {
      p.box(u,-0.12,-depth/2,0.19,top + 0.12,depth + 0.12,0x5c5852);
      p.box(u,-0.16,0.087,0.22,top + 0.17,0.22,oxide);
    }
    p.box(x,top - 0.18,-depth/2,w,0.22,depth + 0.07,charcoal);
    p.box(x,top,0.11,w + 0.21,0.28,0.31,oxide);
    surface(f,p,[[a,0.2],[b,0.2],[b,-depth],[a,-depth]],0x7b736b);
    if (!open) {
      shutter(f,pivot(p,0,-depth,0),x,w - 0.26,floor,top - 0.13,0xd7d7cf,zinc);
      continue;
    }
    p.box(x,0,-depth + 0.14,w,top,0.25,0x292a28);
    // Reusable stacks sit on rails. Leave an aisle at the smaller door.
    const n = w > 16 ? 4 : 2;
    for (let j = 0; j < n; j++) {
      const y = floor + j * 3.03;
      p.box(x,y,-8.42,w - 0.27,0.31,8.27,steel);
      bundle(f,p,j + n,x - 0.28,y + 0.31,-4.74,w - 1.52 - j*0.3,2.41,6.89);
    }
    for (const u of [a + 0.64,b - 0.64]) p.box(u,floor,-4.88,0.23,n * 3.03,0.27,0x994835);
    if (f.fine) for (const d of [1.03,5.39,9.48]) p.box(x,top - 0.51,-d,w,0.34,0.29,steel);
  }
  runs.push([prev,Infinity,0]);
  f.recess = arcade(f,top,runs);
  for (const x of [0.62,45.1,91.14]) lamp(f,p,x,17.97);
}

function storage(f, p) {
  flashing(f, p, oxide, f.w < 50 ? 21.37 : 0, 22.41);
  if (facing(f,280) && f.w > 100) {
    west(f,p);
    return true;
  }
  band(f, p, 0, 1.09, 0.15, 0x969088);
  if (f.w > 100) {
    band(f, p, f.h - 0.48, 0.43, 0.54, zinc);
    for (const x of [0.59, f.w / 2, f.w - 0.59]) p.column(x, 0.1, 0.17, 0.33, f.h - 0.37, zinc);
    if (f.fine) for (let i = 1; i < 9; i++)
      p.box(f.w * i / 9, 1, 0.041, 0.116, f.h - 1.41, 0.13, 0xaca99f);
  }
  return true;
}
