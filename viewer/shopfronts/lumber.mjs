// 125 Fawcett St. Three building IDs on one lot. The red office and the
// long, open loading frame are part of 69-5. The staggered rows of roof
// lights belong to the separate, double-gabled building 69-4.
import { rail } from "../district-stonework.mjs";
import { ground } from "../neighborhood-east-joinery.mjs";
import { pivot } from "../neighborhood-joinery.mjs";
import { arcade } from "./arcade.mjs";
import { alewife, yardPaint } from "./fawcett-paint.mjs";
import { band, facing, letters, light } from "./joinery.mjs";
import { charcoal, flashing, lamp, roofAt, roofLight, shutter, steel, zinc } from "./shed-parts.mjs";

const metal = { kind: "metal", minW: 1.4, minH: 5, seams: true, tone: 0xe1e0da };
export const lumber = {
  12682: {
    ...metal, bearing: 96, frontX: -9400.6, frontY: 5380.7, groundSection: true,
    roof: 0x42454a, floors: 2, openRoof: loadingPanels, paint: timber,
  },
  12729: { ...metal, address: "135 Fawcett St", bearing: 9, roof: 0xb9bcb9, floors: 1, paint: twins },
  15587: { ...metal, address: "131 Fawcett St", bearing: 6, tone: 0xdddcd2, roof: 0xeeeada, floors: 1, paint: unit },
};

const barn = 0x973937,
  trim = 0x682c2c,
  white = 0xf3efdf,
  girder = 0x5a5350;

// In the 2010 model two triangles span the entire loading yard. Both
// overhead views and the laser returns show daylight between 21 rafters.
// Match the long wall, both ends and all four corners. A neighbouring
// slope meets this one only 0.15 ft higher at the inner eave.
function loadingPanels(frames, roof) {
  const walls = frames.map(({ f }) => f);
  const side = (angle, w, h) => walls.find(f =>
    facing(f, angle, 0.35) && Math.abs(f.w - w) < 0.04 && Math.abs(f.h - h) < 0.04 && !f.base);
  const f = side(186, 250.85, 18.64);
  if (!roof || !f || !side(96, 24.46, 18.64) || !side(276, 85.99, 18.64)) return;
  const corner = ([x, y, z]) => {
    const u = (x - f.X) * f.u + (y - f.Y) * f.v,
      d = (y - f.Y) * f.u - (x - f.X) * f.v;
    const a = Math.abs(u) < 0.04 ? 0 : Math.abs(u - f.w) < 0.04 ? 1 : -1;
    if (a < 0) return -1;
    if (Math.abs(d) < 0.04 && Math.abs(z - 18.645) < 0.04) return a;
    if (Math.abs(d - 24.46) < 0.04 && Math.abs(z - 20.295) < 0.04) return a + 2;
    return -1;
  };
  const panels = roof.filter(t => t.every(p => corner(p) >= 0));
  if (panels.length !== 2) return;
  const keys = panels.map(t => t.map(corner).sort().join("")).sort().join("/");
  if (keys === "012/123" || keys === "013/023") return panels;
}

function frame(f, p) {
  // Look north into the yard. The beam nearest the viewer carries
  // alternate posts at 25 ft centres. Only the joints are conjectural.
  const inset = 24.46, outer = 1.22;
  f.recess = inset;
  p.box(f.w / 2, f.h - 0.12, -inset, f.w, 20.46 - f.h + 0.12, 0.12, metal.tone);
  p.box(f.w / 2, 19.86, -inset + 0.1, f.w, 0.57, 0.51, steel);
  p.box(f.w / 2, 15.73, -outer, f.w - 0.32, 0.79, 0.58, girder);
  for (let j = 0; j <= 20; j++) {
    const x = f.w - (0.14 + j * 12.49);
    const r = pivot(p, x, -outer, Math.PI / 2);
    rail(r, -0.23, 16.26, inset - outer + 0.06, 18.17, 0, 0.61, 0.37, girder);
    if (f.fine) {
      rail(r, -0.25, 16.56, inset - outer, 18.47, 0, 0.095, 0.56, steel);
      rail(r, -0.25, 15.96, inset - outer, 17.87, 0, 0.09, 0.51, girder);
    }
    if (j % 2) continue;
    p.box(x, -0.21, -outer, 0.44, 16.31, 0.49, girder);
    p.box(x, -0.3, -outer, 0.87, 2.04, 0.92, 0x898477);
    if (f.fine) rail(r, 0, 13.32, 2.83, 16.33, 0, 0.24, 0.26, girder);
  }
}

function cap(f, p, path, trim) {
  for (let i = 1; i < path.length; i++)
    rail(p, ...path[i - 1], ...path[i], 0.11, 0.4, 0.45, trim);
}

// The small flat top at 131 is independent of the larger building.
// Its three raised caps show in both overheads. No storefront inferred.
function unit(f, p) {
  band(f, p, f.h - 0.42, 0.51, 0.34, white);
  band(f, p, 0, 1.13, 0.23, steel);
  for (const x of [0.12, f.w - 0.12]) p.box(x, 0.48, 0.07, 0.29, f.h - 0.65, 0.23, zinc);
  if (f.front) {
    for (const x of [8.62,19.61,30.45]) {
      p.column(x, f.h - 0.1, -6.63, 1.22, 0.48, steel);
      p.column(x, f.h + 0.34, -6.63, 1.58, 0.21, white);
    }
    if (f.fine) for (let x = 5; x < f.w - 3; x += 5)
      p.box(x, 1.08, 0.064, 0.12, 10.31, 0.12, zinc);
  } else if (facing(f,276)) {
    p.box(4.91, 2.34, 0.51, 3.73, 4.18, 1.25, zinc);
    if (f.fine) for (let i = 0; i < 10; i++) p.box(4.91, 2.75 + 0.32 * i, 1.16, 3.29, 0.14, 0.14, steel);
  }
  return true;
}

function twins(f, p) {
  if (f.front) {
    alewife(f, p);
    // Open in the 2023 view. Closed white doors in the 2026 street
    // photograph. Preserve the jamb spacing and the smaller door.
    for (const [x, w] of [[32.67,15.96],[91.66,18.18]])
      shutter(f, p, x, w, ground(f,x), 16.13, 0xe0e3de, 0x687b79);
    const bottom = ground(f, 74.09);
    p.box(74.09,bottom - 0.22,0.13,3.69,7.79,0.29,0x548a81);
    p.box(74.09,bottom,0.28,3.35,7.37,0.09,0x88b7ab);
    p.box(75.28,bottom + 3.11,0.41,0.18,0.41,0.2,charcoal);
    if (f.fine) {
      p.column(111.33,0,1.38,0.39,3.81,0xe6ae47);
      lamp(f,p,35.23,17.85);
      lamp(f,p,98.26,17.85);
    }
    cap(f, p, [[0,20.27],[30.7,32.2],[60.98,20.05],[91.35,29.12],[f.w,18.7]], steel);
    // Do not continue a facade across the valley. In the south the
    // western shed projects a further 22.8 feet into the yard.
    for (const x of [0.19,60.98,f.w - 0.19]) p.box(x, 0, 0.13, 0.48, x > 100 ? 18.7 : 20.1, 0.36, steel);
    const at = roofAt(f);
    for (const [x, ys] of [
      [23.13, [14.52]], [38.69, [14.48]],
      [26.24, [43.41,67.54,93.45,119.64]], [35.48, [29.27,54.83,80.81,104.94,130.86]],
      [73.54, [8.91,33.17,54.77,76.41,97.85,119.72,143.54]],
      [84.05, [19.47,41.29,62.94,84.43,106.03,130.04,151.74]],
      [99.29, [18.98,40.49,62.01,83.8,105.02,129.05,150.76]],
      [109.79, [8.16,32.61,54.04,75.87,96.93,118.65,142.74]],
    ]) for (const y of ys) roofLight(f, p, at, x, y, 7.59, 3.41, x < 31 || (x > 61 && x < 91) ? 0xd8dbd3 : 0x909c9b);
    for (const [x, y, h] of [[30.7,137.68,32.2], [91.35,160.44,29.12]])
      p.box(x, h - 0.21, -y / 2, 1.02, 0.34, y, zinc);
  } else if (facing(f, 189)) {
    const west = f.h < 19;
    cap(f, p, west ? [[0,18.7],[30.93,29.12],[f.w,20.05]] : [[0,20.05],[30.28,32.2],[f.w,20.27]], steel);
  } else if (facing(f, 99) && f.w > 100) {
    yardPaint(f, p);
    flashing(f, p, steel);
    shutter(f, p, 17.56, 15.24, ground(f,17.56), 16.17, 0xe0e3de, 0x687b79);
  } else {
    flashing(f, p, steel);
    if (facing(f, 279)) {
      f.tone = 0xaecec0;
      light(f,p,6.18,9.32,3.19,3.01,{kind:4,frame:0x618981,cols:5,rows:5,bar:0.067});
    }
  }
  if (!f.front && !facing(f,99)) band(f, p, 0, 0.83, 0.18, 0x928b7b);
  return true;
}

function sash(f, p, x, y, w = 2.85) {
  light(f, p, x, y, w, 4.21, { frame: white, rows: 2, sill: white, bar: 0.146 });
}

function board(f, p, x, y, w, upper, lower) {
  p.box(x, y - 0.19, 0.21, w + 0.21, 1.98, 0.32, 0x4c3324);
  p.box(x, y, 0.41, w, 1.68, 0.21, 0xbca68a);
  letters(f, p, x, y + 0.89, 0.53, w - 0.43, 0.77, upper, 0x2e241e);
  letters(f, p, x, y + 0.08, 0.53, w - 0.27, 0.78, lower, 0x2e241e);
}

function showroom(f, p) {
  cap(f, p, [[0,20.46],[12.19,26.59],[f.w,21.2]], trim);
  for (const x of [6.53,19.03]) {
    sash(f, p, x, 4.69, 3);
    sash(f, p, x, 14.79, 3);
  }
  // Retain the three timber boards from the undated view. Leave out
  // the old tenant name and logo, which cannot establish present use.
  board(f, p, 5.36, 11.83, 6.34, "FLOORING", "& PANELING");
  board(f, p, 20.23, 11.83, 6.41, "RECLAIMED", "WOOD");
  board(f, p, 12.8, 9.35, 8.47, "SHOWROOM &", "RETAIL WAREHOUSE");
  p.box(12.78, 13.26, 0.24, 5.55, 4.44, 0.47, 0x422b22);
  p.box(12.78, 13.47, 0.49, 5.17, 4.05, 0.11, 0x2e5942);
  p.box(12.78, 14.57, 0.57, 1.87, 1.87, 0.09, 0xcca85a, Math.PI / 4);
  lamp(f, p, 12.83, 19.08);
  p.box(12.57, 23.20, 0.06, 1.78, 1.78, 0.16, 0x442e29);
  if (f.fine) {
    for (let i = 0; i < 7; i++) p.box(12.57, 23.29 + i * 0.249, 0.17, 1.75, 0.117, 0.19, 0xb15c4c);
    p.box(2.76, 4.07, 0.32, 1.03, 1.41, 0.73, 0xbe5a23);
    p.box(2.76, 4.77, 0.71, 0.51, 0.27, 0.06, white);
  }
}

function hood(f, p) {
  // These are little roofs above two separate doors. Retain the original
  // slopes, move just the face below each and rebuild the triangular truss.
  const rear = f.X < -9440,
    d = rear ? 2.21 : 2.19,
    x = f.w / 2,
    peak = rear ? 12.34 : 12.49;
  f.recess = d;
  const floor = ground(f, x, -d + 0.24) + (rear ? 0.64 : 1.05);
  const back = pivot(p, 0, -d, 0);
  back.box(x, floor, 0.12, 3.87, 7.66, 0.28, trim);
  back.box(x, floor, 0.26, 3.42, 7.33, 0.17, rear ? 0xc0bdb2 : 0x463934);
  back.box(x + 1.21, floor + 3.09, 0.47, 0.18, 0.62, 0.23, zinc);
  const wood = 0x79604a;
  p.box(x, -0.17, -0.11, 6.05, floor + 0.17, 4.55, wood);
  p.box(x, floor - 0.22, -0.13, 6.29, 0.22, 4.72, 0x94816b);
  const bottom = ground(f, x, 3.52), steps = Math.max(1, Math.ceil((floor - bottom) / 0.6));
  for (let i = 1; i <= steps; i++) {
    const top = floor - (floor - bottom) * i / (steps + 1);
    p.box(x, -0.19, 1.77 + 0.91 * i, 4.34, top + 0.19, 1, wood);
    p.box(x, top - 0.11, 1.79 + 0.91 * i, 4.49, 0.13, 1.09, 0x94816b);
  }
  p.box(x, 9.57, 0, f.w + 0.22, 0.55, 0.48, trim);
  cap(f, p, [[-0.24,9.97],[x,peak],[f.w + 0.24,9.97]], trim);
  for (const dx of [-1,1]) {
    rail(p, x, 9.91, x + dx * 1.51, peak - 0.82, 0.02, 0.23, 0.25, barn);
    const side = pivot(p, x + dx * 3.97, 0, Math.PI / 2);
    rail(side, 0, 9.76, d, 7.54, 0, 0.19, 0.24, trim);
    side.box(d / 2, 9.71, 0, d, 0.37, 0.36, trim);
    if (f.fine) p.box(x + dx * 2.76, 0, 1.94, 0.43, floor + 2.87, 0.45, wood);
  }
  p.box(x, 9.91, 0.03, 0.28, peak - 9.98, 0.3, barn);
  if (f.fine) lamp(f, p, x - 2.43, 8.29, -d);
}

function office(f, p) {
  f.kind = "wood";
  f.tone = barn;
  if (f.w < 2.4) {
    f.omit = true;
    return;
  }
  if (f.base) {
    band(f, p, f.h - 0.37, 0.42, 0.53, trim);
    if (f.X < -9440) sash(f, p, 7.47, 1.75);
    return;
  }
  if (f.h < 11) return hood(f, p);
  band(f, p, 0, 0.87, 0.22, 0x918b79);
  if (f.front) showroom(f, p);
  else {
    band(f, p, f.h - 0.37, 0.42, 0.53, trim);
    if (facing(f, 186)) {
      // At the two hoods a slight change in depth moves a window a
      // long way along the wall in the oblique photograph. Keep each
      // complete sill inside its own strip of original wall.
      const xs = f.w > 20 ? [18.28] : f.w > 10 ? [5.48,11.77] : [5.01];
      for (const x of xs) {
        sash(f, p, x, f.w > 20 ? 4.59 : 4.14);
        sash(f, p, x, f.w > 20 ? 14.65 : 14.15);
      }
      if (f.w > 20) {
        sash(f, p, 9.54, 10.02, 2.33);
        lamp(f, p, 8.62, 19.21);
      } else if (f.w > 10) lamp(f, p, 0.78, 18.99);
    }
  }
  if (f.front || f.w > 60) for (const x of [0.15,f.w - 0.15]) p.box(x, 0.66, 0.09, 0.35, f.h - 0.66, 0.25, trim);
}

function dock(f, p) {
  const a = 21.12, b = 35.35, top = 17.15, depth = 14.64;
  f.recess = arcade(f, top, [[-Infinity,a,0],[a,b,depth],[b,Infinity,0]]);
  const x = (a + b) / 2, w = b - a;
  const floor = ground(f, x);
  p.box(x, 0, -depth / 2, w, floor, depth + 0.22, 0x999587);
  p.box(x, top - 0.13, -depth / 2, w, 0.16, depth + 0.12, charcoal);
  p.box(x, 0, -depth + 0.1, w, top, 0.17, 0x222124);
  for (const u of [a,b]) {
    p.box(u, 0, -depth / 2, 0.15, top, depth + 0.13, 0x534f48);
    p.box(u, 0, 0.08, 0.33, top, 0.29, white);
  }
  p.box(x, top - 0.08, 0.09, w + 1.1, 0.23, 0.33, steel);
  for (const d of [1.88,6.27,11.04]) {
    p.box(x, 16.38, -d, w, 0.49, 0.26, steel);
    p.box(x, 16.29, -d, 5.41, 0.12, 0.71, 0xf3e4c5);
  }
  if (f.fine) {
    for (const u of [a + 1.29,b - 1.32]) {
      for (let j = 0; j < 4; j++) {
        p.box(u, floor + j * 2.45, -10.86, 2.31, 2.11, 6.49, j % 2 ? 0x886949 : 0x775436);
        p.box(u, floor + j * 2.45 + 2.11, -10.86, 2.46, 0.21, 6.74, steel);
      }
    }
    p.box(18.02, floor, 0.09, 3.41, 7.49, 0.31, 0x88857c);
    p.box(19.31, floor + 3.12, 0.33, 0.15, 0.48, 0.25, charcoal);
  }
  cap(f, p, [[0,20.45],[30.86,33.65],[48.39,26.1]], steel);
}

function timber(f, p) {
  if (facing(f, 186) && f.w > 200) frame(f, p);
  else if (facing(f, 276) && f.w > 80) {
    f.recess = arcade(f, Infinity, [[-Infinity,61.53,0],[61.53,Infinity,null]]);
    cap(f, p, [[0,20.45],[30.67,33.65],[61.53,20.45]], steel);
  } else if (facing(f, 96) && f.w > 30) dock(f, p);
  else if (facing(f, 96) && f.w > 24 && f.h < 19) f.omit = true;
  else if (facing(f, 6) && f.w > 200) {
    flashing(f, p, steel);
    p.box(f.w / 2, 33.46, -30.67, f.w, 0.29, 0.97, steel);
    for (const x of [23.64,73.45,120.87,175.73,215.81]) {
      p.column(x, 33.21, -30.68, 0.96, 1.57, zinc);
      p.column(x, 34.73, -30.68, 1.35, 0.23, steel);
    }
  } else office(f, p);
  return true;
}
