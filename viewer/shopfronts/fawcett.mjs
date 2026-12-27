// A long, low eave at 110 and a much taller, asymmetric gable at 160.
// The 2022 existing-site photographs of the latter show both returns,
// including the small door court and the rear overhead door.
import { rail } from "../district-stonework.mjs";
import { door, ground } from "../neighborhood-east-joinery.mjs";
import { pivot } from "../neighborhood-joinery.mjs";
import { arcade } from "./arcade.mjs";
import { cambridge } from "./fawcett-paint.mjs";
import { band, entrance, facing, letters, light } from "./joinery.mjs";
import { charcoal, flashing, lamp, roofAt, roofLight, shutter, steel, surface, zinc } from "./shed-parts.mjs";

const metal = { kind: "metal", minW: 2.2, minH: 5, seams: true };
export const fawcett = {
  12709: { ...metal, bearing: 193, tone: 0x777771, roof: 0xc8ccca, floors: 1, paint: longShop },
  12960: { ...metal, address: "180 Fawcett St", bearing: 190, tone: 0xaaaead, roof: 0x5b5d60, floors: 2, paint: factory },
};
const sash = 0x353538,
  red = 0xa13028,
  grey = 0x787975;

function vents(f, p) {
  const at = roofAt(f);
  for (const x of [31.6, 118.3]) {
    const h = at(x, 15.8);
    if (!Number.isFinite(h)) continue;
    p.column(x, h - 0.53, -15.8, 1.28, 1.87, steel);
    p.column(x, h + 1.29, -15.8, 1.74, 0.32, zinc);
  }
  const h = at(95.34, 26.47);
  if (!Number.isFinite(h)) return;
  p.box(95.34, h - 1.23, -26.47, 2.36, 4.25, 4.98, steel);
  p.box(95.34, h + 3.01, -26.47, 2.67, 0.3, 5.28, zinc);
}

function yardFence(f, p) {
  // Local steel enclosure in front of the low service grille. The
  // mapped boundary fence on the west side stays with the City layer.
  if (f.dist > 235) return;
  const a = 21.86,
    b = 80.42,
    z = 3.02;
  for (const y of [0.58, 6.11, 6.52]) {
    p.box((a + b) / 2, y, z, b - a, 0.113, 0.141, charcoal);
    for (const x of [a, b]) p.box(x, y, z / 2, 0.14, 0.114, z, charcoal);
  }
  const per = !f.fine ? 2 : f.mobile ? 6 : 14;
  for (let i = 0; i <= 10 * per; i++) {
    const x = a + ((b - a) * i) / (10 * per),
      post = !(i % per),
      width = post ? 0.171 : 0.058;
    p.box(x, post ? -0.09 : 0.64, z, width, post ? 6.94 : 5.94, width, charcoal);
  }
  if (f.fine) for (const x of [a,b])
    for (let i = 1; i <= 6; i++) p.box(x, 0.64, z * i / 7, 0.07, 5.94, 0.07, charcoal);
}

function longShop(f, p) {
  const end = f.w < 40;
  flashing(f, p, steel, end ? 15.93 : 0, 28.45);
  band(f, p, 0, 0.72, 0.18, 0x5e5b56);
  if (!f.front) return true;
  if (f.roof?.length) vents(f, p);
  p.apron([[-3.2,0],[87.46,0],[87.46,3.54],[-3.2,3.54]], 0xbbb5a7);
  const positions = [25.96, 34.22, 40.21, 49.68, 55.71, 65.23, 71.72];
  for (const [i, x] of positions.entries())
    light(f, p, x, 12.4, i === 6 ? 1.98 : 2.83, 2.89, { frame: steel, kind: 4 });
  // The business sign in the undated view is not a reliable current
  // tenant. Keep the large street number and the service equipment.
  letters(f, p, 9.32, 12.82, 0.19, 7.87, 5.89, "110", 0xe2e5dc);
  for (const x of [18.51, 79.61]) p.column(x, -0.09, 0.25, 0.31, 21.39, 0x585b58);
  const y = ground(f, 83.92);
  p.box(83.92, y - 0.14, 0.11, 3.95, 7.17, 0.25, 0x484743);
  p.box(83.92, y, 0.24, 3.6, 6.71, 0.13, 0x827d74);
  p.box(83.92, y + 6.92, 0.43, 4.15, 0.19, 1.12, steel);
  lamp(f, p, 85.13, 8.06);
  cambridge(f, p);
  if (f.fine) {
    p.box(82.41, y + 2.87, 0.42, 0.15, 0.59, 0.19, charcoal);
    p.box(58.64, 9.06, 0.119, 39.12, 0.078, 0.12, zinc);
    p.box(29.12, 1.14, 0.21, 4.71, 3.31, 0.51, charcoal);
    for (let j = 0; j < 8; j++) p.box(29.12, 1.44 + j * 0.37, 0.47, 4.67, 0.11, 0.14, steel);
    for (const h of [4.33, 6.78, 9.33]) p.box(15.9, h, 0.17, 0.59, 0.42, 0.31, red);
  }
  yardFence(f, p);
  return true;
}

function pale(f, p, a, b, y, top) {
  p.box((a + b) / 2, y, 0.024, b - a, top - y, 0.065, 0xe1e1dc);
  if (f.fine && f.dist < 125)
    for (let x = a + 0.35; x < b - 0.05; x += f.mobile ? 1.19 : 0.595)
      p.box(x, y, 0.064, 0.038, top - y, 0.047, 0xb4b5b4);
}

function divided(f, p, x, w, y = 3.16, h = 4.96) {
  light(f, p, x, y, w, h, { frame: sash, z: 0.326, kind: 1 });
  if (!f.fine) return;
  const end = Math.min(w * 0.24, 1.55);
  if (w > 4) {
    for (const side of [-1, 1]) {
      p.box(x + side * (w / 2 - end), y, 0.381, 0.22, h, 0.18, sash);
      p.box(x + side * (w - end) / 2, y + h / 2, 0.395, end, 0.19, 0.162, sash);
    }
  } else p.box(x, y + h / 2, 0.383, w, 0.16, 0.14, sash);
  p.box(x, y - 0.16, 0.352, w + 0.28, 0.19, 0.44, sash);
}

function factoryRoof(f, p) {
  const at = roofAt(f);
  // Four raised caps on the narrow east wing, clear of the main pitch.
  for (const y of [105.13, 131.86, 162.15, 190.29]) roofLight(f, p, at, 96.1, y, 3.86, 3.77, 0xcbd1ce);
  for (const y of [24.15, 80.6, 134.1]) {
    const h = at(56.15, y);
    if (!Number.isFinite(h)) continue;
    p.column(56.15, h - 0.47, -y, 0.89, 1.53, zinc);
    p.column(56.15, h + 0.97, -y, 1.34, 0.21, charcoal);
  }
  // A level rack across a steep plane. Seat its four feet independently
  // and clear the uphill edge of the platform, not only its centre.
  const legs = [[15.1,10.75],[15.1,17.6],[20.55,10.75],[20.55,17.6]];
  const deck = 19.28;
  if (legs.some(([x, y]) => !Number.isFinite(at(x, y)) || at(x, y) >= deck)) return;
  if (![10.16, 18.28].every(y => at(21.1, y) < deck)) return;
  for (const [x, y] of legs) {
    const h = at(x, y);
    p.box(x, h - 0.23, -y, 0.26, deck + 0.28 - h, 0.31, steel);
  }
  p.box(17.87, deck, -14.22, 6.46, 0.26, 8.12, steel);
  for (const y of [12.24, 16.23]) {
    p.box(18.63, deck + 0.25, -y, 3.87, 1.87, 3.24, 0xc7c4ba);
    p.column(18.63, deck + 2.11, -y, 2.53, 0.17, steel);
  }
}

// The corner screen wraps the end of the light metal siding and projects
// above the eave. The views on A-003 and in the 2026 filing agree on the
// profile and color. Stop just short of the first window on both walls.
function corner(f,p) {
  const paint = 0xe8ce93;
  p.box(1.21,0,0.31,2.91,12.07,0.64,paint);
  p.box(-0.19,0,-2.88,0.43,12.07,6.31,0xf2e7c8);
  p.box(1.18,11.89,-2.65,3.25,0.25,6.73,0xd9d5c7);
  p.box(2.61,11.83,-2.68,0.18,0.21,6.34,0xe1d9bd);
  if (f.fine) {
    for (const x of [-0.19,0.38,0.95,1.52,2.09,2.66])
      p.box(x,0.21,0.67,0.083,11.68,0.17,0xf4dfae);
    for (let i = 0; i < 10; i++)
      p.box(-0.43,0.21,-i*0.62,0.09,11.66,0.065,0xdfd0ac);
  }
  // The narrow gravel beds end on opposite sides of the entry walk.
  for (const [a,b] of [[3.65,14.8],[27.59,86.48]]) {
    const d = x => 2.85 - x*0.012;
    surface(f,p,[[a,0],[b,0],[b,d(b)],[a,d(a)]],0x8c7461);
    const y = u => ground(f,u,d(u));
    const points = [[a,y(a),d(a)],[b,y(b),d(b)]];
    p.form([...points,[b,y(b)+0.28,d(b)],[a,y(a)+0.28,d(a)]],0,0x9e978e);
    surface(f,p,[[a,d(a)],[b,d(b)],[b,d(b) - 0.27],[a,d(a) - 0.27]],0xbdb7aa,0.68);
  }
}

function sideEntry(f,p) {
  const x = 9.71, w = 14, d = 2.61;
  p.box(x,8.67,d/2,w,1.18,d,red);
  p.form([[x-w/2,10.53,0],[x+w/2,10.53,0],[x+w/2,9.8,d],[x-w/2,9.8,d]],0,0xb54435,"plan");
  for (const u of [x-w/2,x+w/2])
    p.form([[u,9.81,0],[u,10.53,0],[u,9.81,d]],0,red,"side");
  p.box(x,8.54,d,w + 0.13,0.16,0.22,0x773329);
  p.box(9.27,8.5,1.42,3.16,0.19,0.62,0xe4dcb9);
  p.apron([[6.42,0],[12.51,0],[12.51,4.41],[6.42,4.41]],0xbdb7aa);
  entrance(f,p,9.27,3.22,8.13,steel);
}

function front(f, p) {
  const a = 15.55,
    b = 27.1,
    top = 8.39,
    depth = 3.89;
  f.recess = arcade(f, top, [[-Infinity,a,0],[a,b,depth],[b,Infinity,0]]);
  for (const x of [a,b]) p.box(x, 0, -depth / 2, 0.19, top, depth + 0.12, sash);
  p.box((a + b) / 2, top - 0.09, -depth / 2, b - a, 0.14, depth + 0.13, charcoal);
  const y = ground(f, 21.3, -depth);
  p.box((a + b) / 2, -0.13, -depth / 2, b - a, y + 0.14, depth + 0.39, grey);
  p.apron([[a,0],[b,0],[b,4.46],[a,4.46]], 0xbbb7ae);
  // Work from the back of the recess. The threshold projects a few
  // inches out of that wall, and sits on a level, continuous slab.
  const inset = pivot(p, 0, -depth, 0);
  door(f, inset, 21.19, 5.98, top - y - 0.37, sash, 0.21, y);
  for (const x of [16.94,25.6]) light(f, inset, x, y + 0.28, 2.17, top - y - 0.57, { z: 0.34, frame: sash });
  inset.box(25.56, 5.28, 0.39, 1.93, 1.46, 0.13, 0xd5d6cf);
  // 160 is the lot label. The City address point on 48-16 is 180.
  letters(f, inset, 25.56, 5.77, 0.47, 1.32, 0.66, "180", charcoal);
  corner(f,p);
  pale(f, p, 0, a, 0, 9.69);
  pale(f, p, a, b, top, 9.69);
  pale(f, p, b, f.w, 0, 9.69);
  band(f, p, 9.62, 0.31, 0.34, 0x4a4b49);
  band(f, p, 9.92, 0.48, 0.4, red);
  for (const [x, w] of [[7,8.07], [29.5,2.52], [44.76,7.23], [60.14,6.51], [79.72,5.72]]) divided(f, p, x, w);
  for (const [x, w] of [[35.64,6.66], [47.96,6.51], [67.42,6.21], [79.28,5.98]])
    light(f, p, x, 13.96, w, 2.71, { frame: grey, kind: 4, cols: 3, bar: 0.159 });
  rail(p, 0, 9.68, 26.4, 21.6, 0.13, 0.38, 0.52, zinc);
  rail(p, 26.4, 21.6, 56.2, 32.79, 0.13, 0.38, 0.52, zinc);
  rail(p, 56.2, 32.79, f.w, 20.51, 0.13, 0.38, 0.52, zinc);
  if (f.fine) p.column(55.21, 0, 0.48, 0.22, 19.28, steel);
  if (f.roof?.length) factoryRoof(f, p);
}

function rear(f, p) {
  f.tone = 0x807670;
  if (f.w > 55) {
    shutter(f, p, 47.85, 11.6, ground(f, 47.85), 12.66, 0xbcb9ae, 0xd5a660);
    for (const x of [44.64, 47.85, 51.06]) light(f, p, x, 6.9, 2.27, 1.1, { z: 0.49, frame: steel, kind: 4 });
    p.box(47.85, 14.52, 1.68, 16.15, 0.25, 3.61, steel);
    for (const x of [40.41, 55.2]) p.column(x, 0, 1.1, 0.41, 3.41, 0xe1af45);
  } else if (f.w > 24) {
    light(f, p, 10.7, 7.29, 3.09, 1.71, { frame: steel, kind: 4, cols: 2 });
    p.column(4.75, 8.77, 0.64, 1.03, 12.35, zinc);
    p.column(4.75, 21.08, 0.64, 1.36, 0.34, steel);
    p.box(5.38, 5.41, 0.63, 3.47, 3.91, 1.33, 0xb0ac93);
  }
}

function factory(f, p) {
  if (f.front) front(f, p);
  else if (facing(f, 280)) {
    f.tone = 0xcfd1cb;
    band(f, p, f.h - 0.32, 0.42, 0.41, red);
    if (f.w > 110) {
      for (const x of [4.42,9.84]) light(f, p, x, 7.03, 2.26, 1.37, { kind: 4, cols: 2, frame: grey });
      shutter(f, p, 39.63, 9.48, ground(f, 39.63), 8.59, 0x727570, grey);
      p.box(39.63, 8.65, 1.14, 11.23, 0.23, 2.42, steel);
    } else if (f.w > 41) {
      f.tone = 0xe1e1dc;
      for (const x of [4.15,14.29,22.62,28.93,35.67,44.29]) divided(f, p, x, 3.41, x < 19 ? 4.59 : 3.35, x < 19 ? 4.21 : 5.27);
    } else sideEntry(f,p);
  } else if (facing(f, 100)) {
    f.tone = 0x989e9b;
    band(f, p, f.h - 0.24, 0.29, 0.41, steel);
    if (!f.base && f.w > 58 && f.w < 72) {
      light(f, p, 14.1, 12.3, 6.58, 3.16, { frame: steel, kind: 4, cols: 3 });
      divided(f, p, 13.41, 5.91, 2.39, 3.96);
      p.box(31.3, 0.06, 0.15, 4.14, 7.95, 0.33, charcoal);
      p.box(31.3, 0.24, 0.31, 3.71, 7.49, 0.16, 0x32605b);
      p.box(31.3, 7.91, 1.32, 5.54, 0.21, 2.78, steel);
      if (f.fine) p.box(32.81, 3.14, 0.49, 0.14, 0.77, 0.21, zinc);
      lamp(f, p, 51.14, 16.33);
    }
  } else if (facing(f, 356, 6)) rear(f, p);
  else if (f.w > 12) shutter(f, p, 8.16, 9.99, ground(f, 8.16), 10.25, 0xbabfbc, grey);
  return true;
}
