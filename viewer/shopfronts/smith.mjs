// Two workshops on Smith Place. Local dimensions refer to the present
// Walk walls. The oblique photos make the end lights appear much too
// narrow and the loading door at 57 look flush with its canopy.
import { rail } from "../district-stonework.mjs";
import { door, ground } from "../neighborhood-east-joinery.mjs";
import { pivot } from "../neighborhood-joinery.mjs";
import { arcade } from "./arcade.mjs";
import { coversRoof } from "./flat-roof.mjs";
import { band, facing, letters, light } from "./joinery.mjs";
import { charcoal, lamp, shutter, steel, zinc } from "./shed-parts.mjs";

const cream = 0xdddace, umber = 0x554a43, iron = 0x514641;
export const smith = {
  12322: {
    bearing: 83, tone: 0xd1ccc1, roof: 0xe7e5de, kind: "concrete", floors: 1,
    minH: 5, minW: 2.2, paint: block,
  },
  12676: {
    bearing: 100, frontX: -10799.6, frontY: 5351.2, groundSection: true,
    tone: 0x975e49, roof: 0xe4e4df, kind: "brick", floors: 1,
    minH: 5, minW: 1.4, seams: true, paint: red,
  },
};

function opening(p, x, w, h, d, low = 0) {
  for (const side of [-1,1]) p.box(x + side * w / 2, low, -d / 2, 0.13, h - low, d + 0.09, 0x9d998f);
  p.box(x, h - 0.082, -d / 2, w, 0.13, d + 0.08, umber);
  p.box(x, low - 0.14, -d / 2, w + 0.1, 0.23, d + 0.23, 0xa19a8a);
}

function block(f, p) {
  if (f.front) {
    f.kind = "stucco";
    f.tone = 0xd8cdc2;
    band(f, p, 16.98, 0.56, 0.34, zinc);
    const x = 15.07, w = 11.76, d = 1.73, h = 12.86;
    const runs = [[-Infinity,x - w/2,0],[x - w/2,x + w/2,d]];
    let end = x + w / 2;
    // At this angle a one-foot error in the reveal shifts the projected
    // pane by almost a full bay of glass. Check jambs and glass separately.
    for (const u of [28.49,36.52,44.61]) {
      const span = 4.94, y = 4.98, top = 12.56, back = 0.56;
      runs.push([end,u - span/2,0], [u - span/2,u + span/2,back,top,y]);
      end = u + span / 2;
      opening(p, u, span, top, back, y);
      light(f, pivot(p,0,-back,0), u,y + 0.14,4.53,7.21, { kind:4, cols:3, rows:5, frame:iron, bar:0.144 });
      p.box(u, y - 0.23, 0.14, span + 0.37, 0.24, 0.43, steel);
    }
    runs.push([end,Infinity,0]);
    f.recess = arcade(f, h, runs);
    const bottom = ground(f,x);
    opening(p,x,w,h,d,bottom);
    shutter(f, pivot(p,0,-d,0), x,w - 0.17,bottom,h,0xc9c9c2,steel);
    p.box(x, bottom + 0.48, -d + 0.29, w - 0.59, 0.11, 0.07, 0x963830);
    p.apron([[x-w/2,0],[x+w/2,0],[x+w/2,4.95],[x-w/2,4.95]],0xa7a096);
    const y = ground(f,4.78);
    p.box(4.78, y - 0.23, 0.16, 3.67, 7.69, 0.36, steel);
    p.box(4.78, y, 0.37, 3.31, 7.17, 0.21, 0x99988e);
    p.box(4.78, y + 7.41, 0.64, 4.24, 0.17, 1.47, umber);
    p.box(4.78, y + 5.4, 0.51, 1.93, 0.97, 0.12, cream);
    letters(f,p,4.78,y + 5.41,0.59,1.41,0.96,"25",charcoal);
    lamp(f,p,24.62,15.62);
    for (const x of [2.86,5.93]) {
      p.column(x,-0.1,1.71,0.67,4.29,cream);
      p.column(x,4.15,1.71,0.63,0.09,steel);
    }
    if (f.fine) {
      p.box(5.99,y + 3.2,0.54,0.16,0.58,0.22,charcoal);
      p.box(2.48,9.85,0.14,0.12,6.72,0.19,steel);
      p.box(22.47,9.36,0.11,1.09,1.09,0.14,0xb5a789,Math.PI/4);
    }
  } else if (facing(f,83)) {
    f.tone = 0xc2bcb0;
    f.kind = "stone";
    // Lower concrete block under the wedge of corrugated sheet metal.
    p.form([[0.02,13.34],[f.w - 0.04,13.34],[f.w - 0.04,17.43],[0.02,13.47]],0.046,0x7b8283);
    rail(p,0.05,13.5,f.w - 0.04,17.51,0.11,0.27,0.36,steel);
    if (f.fine) for (let x = 1; x < f.w; x += 0.63)
      p.box(x,13.37,0.086,0.063,0.09 + x * 0.136,0.079,0x525b5d);
    const x = 5.93, span = 9.94, d = 0.83, h = 10.37, y = ground(f,x);
    f.recess = arcade(f,h,[[-Infinity,x-span/2,0],[x-span/2,x+span/2,d],[x+span/2,Infinity,0]]);
    opening(p,x,span,h,d,y);
    const inside = pivot(p,0,-d,0);
    shutter(f,inside,x,span - 0.22,y,h,cream,zinc);
    if (f.fine) {
      for (const u of [x-2.27,x,x+2.27]) inside.box(u,y + 0.35,0.29,0.105,h - y - 0.67,0.114,0xb1aea2);
      for (const u of [x-3.27,x-1.09,x+1.09,x+3.27])
        inside.box(u,y + 0.44,0.32,1.28,0.16,0.08,0x9d3d31);
    }
    light(f,p,17.41,6.64,9.68,3.81,{kind:4,cols:15,rows:6,frame:0x536060,bar:0.087});
    p.box(17.41,10.48,0.11,10.44,0.21,0.36,steel);
    p.column(22.08,8.87,0.41,0.13,3.11,zinc);
  } else if (facing(f,172)) rail(p,0,13.45,f.w,13.45,0.09,0.27,0.37,steel);
  else if (f.w > 48) band(f,p,f.h - 0.31,0.36,0.35,steel);
  return true;
}

const deck = 1.82, green = 0x49554a, aluminum = 0xc6c7bd;

function dock(f, p) {
  const d = 10.0;
  // Recess the wall below the fascia, leaving both the roof and the
  // continuous brick return at the far end of the ramp in place.
  f.recess = arcade(f,13.99,[[-Infinity,Infinity,d]]);
  const back = pivot(p,0,-d,0);
  p.box(f.w/2,13.87,-d/2,f.w,0.18,d + 0.23,0x55534d);
  p.box(f.w/2,14.01,0.11,f.w + 0.21,0.43,0.29,charcoal);
  for (const x of [0.1, f.w - 0.11])
    p.box(x,-0.17,-d/2,0.23,14.21,d + 0.06,0x764638);
  p.box(f.w/2,-0.18,-d/2,f.w,deck + 0.18,d + 0.05,0x74695c);
  p.box(f.w/2,deck - 0.28,-d/2,f.w,0.28,d + 0.19,0x8d8c7d);
  shutter(f,back,9.91,10.73,deck,13.02,green,0x393934);
  // The short transom spans both opaque leaves.
  back.box(24.15,deck,0.14,7.42,8.36,0.29,steel);
  for (const x of [22.39,25.91]) back.box(x,deck + 0.11,0.29,3.44,7.83,0.17,0x98a1a0);
  light(f,back,24.15,10.02,7.28,3.07,{ kind:4,frame:steel,z:0.35 });
  const post = 20.94;
  p.column(post,deck - 0.09,0.06,0.24,12.24,steel);
  if (f.fine) {
    for (const x of [23.78,24.52]) back.box(x,deck + 2.91,0.48,0.13,1.11,0.19,zinc);
    for (const x of [2.48,11.56,20.93,30.33]) p.box(x,13.51,-5,0.23,0.45,10.14,steel);
    p.box(11.18,13.52,-6.14,2.8,0.15,1.42,cream);
    p.box(18,0.03,3.14,3.1,4.81,4.69,0x6b846c);
    p.box(18,4.79,3.14,3.31,0.21,4.89,0x89a38b);
    p.column(20.17,-0.28,5.14,0.38,5.44,0xd78958);
  }
}

function ramp(f, p) {
  // The loading slab runs up to the inside corner of this wall. The
  // end of the flight faces the parking area, parallel to the brick.
  const length = 15.28, depth = 4.84;
  const lower = ground(f,length,depth/2);
  const level = x => deck + (lower - deck) * x / length;
  rail(p,0,deck - 0.135,length,lower - 0.135,depth/2,0.27,depth,0x918c7f);
  rail(p,0,deck + 2.88,length - 0.53,level(length - 0.53) + 2.88,depth,0.17,0.19,steel);
  for (const x of [0.26,5.18,10.14,length - 0.53]) {
    const h = level(x);
    p.box(x,h - 0.16,depth,0.146,3.05,0.164,steel);
    if (h > 0.32) p.box(x,-0.29,depth - 0.29,0.32,h + 0.15,0.46,charcoal);
  }
  light(f,p,7.29,13.93,9.84,3.18,{ kind:4,cols:3,rows:2,split:0.34,bar:0.19,frame:aluminum,sill:aluminum });
}

function mechanical(f, p) {
  if (!f.roof?.length || f.dist > 292) return;
  // Use the axes of the south parapet for the equipment recorded on
  // the overhead views, then check support on the active east frame.
  const q = pivot(p,-34.44,-120.4,-Math.PI/2), top = f.h;
  const supported = (x,d,w,l) => coversRoof(f,d - 34.44,x - 120.4,l,w);
  // Leave the existing raised mesh at (32,97) uncovered.
  for (const [x,d,w,l,rise] of [
    [54.17,29.18,12.2,5.58,3.47], [54.13,62.17,12.24,5.62,3.36], [54.08,92.1,12.58,5.66,3.41],
    [81.73,23.13,3.92,9.52,4.43], [85.57,61.42,5.29,5.29,2.95],
  ]) {
    if (!supported(x,d,w,l)) continue;
    q.box(x,top - 0.11,-d,w - 0.63,0.63,l - 0.46,steel);
    q.box(x,top + 0.48,-d,w,rise - 0.61,l,0x858c84);
    q.box(x,top + rise - 0.16,-d,w + 0.08,0.19,l + 0.09,0xb0b7a9);
    if (!f.fine) continue;
    if (w > 10) {
      for (const a of [-3.92,0,3.92]) {
        q.column(x + a,top + rise,-d,2.81,0.15,charcoal);
        q.column(x + a,top + rise + 0.13,-d,0.81,0.15,steel);
      }
      for (let i = 0; i < 5; i++) q.box(x,top + 0.7 + i * 0.52,-d + l/2,w - 0.18,0.09,0.16,steel);
    }
  }
  for (const [x,d,w,l] of [[63.76,24.56,12.12,0.57],[60.18,81.07,0.57,26.1],
    [44.42,86.1,34.71,1.55],[44.42,57.36,34.71,1.59],[44.42,23.01,34.71,1.49],
    [25.59,54.16,1.51,65.18]]) {
    if (supported(x,d,w,l)) {
      q.box(x,top - 0.09,-d,w,0.94,l,steel);
      q.box(x,top + 0.83,-d,w,0.14,l,zinc);
    }
  }
  for (const [d,x] of [[29.12,31.23],[61.87,41.08],[91.89,42.39],[22.51,74.64]]) {
    const length = x > 62 ? 26.39 : x < 34 ? 15.17 : 24.87;
    if (!supported(x,d,length,5.24)) continue;
    for (const offset of [-2.41,2.41]) q.box(x,top + 0.24,-d + offset,length,0.41,0.21,steel);
    for (const offset of [-1,0,1]) {
      const end = x + offset * (length/2 - 0.16);
      q.box(end,top - 0.06,-d,0.26,0.67,4.84,steel);
    }
  }
}

function red(f, p) {
  if (f.base || f.w < 2) return true;
  if (f.front) {
    band(f,p,0,1.11,0.22,0x8f8a81);
    const y = ground(f,18.61);
    door(f,p,18.61,3.12,8.47,aluminum,0.23,y);
    light(f,p,21.65,y + 0.44,2.49,7.99,{ frame:aluminum, kind:4 });
    light(f,p,20.11,y + 8.87,5.97,1.22,{ frame:aluminum, kind:4,cols:2 });
    p.box(13.51,11.93,0.17,4.18,1.96,0.39,iron);
    letters(f,p,13.51,12.05,0.39,2.22,1.49,"57",cream);
    lamp(f,p,22.4,11.65);
    for (const [x,w] of [[48.37,17.39],[70.72,6.06],[81.18,6.47]]) {
      light(f,p,x,4.96,w,5.54,{frame:steel,cols:x < 50 ? 5 : 2,kind:4,bar:0.24,sill:aluminum});
      p.box(x,10.62,0.13,w + 0.71,0.33,0.37,umber);
    }
    lamp(f,p,47.47,16.97);
    mechanical(f,p);
  } else if (facing(f,100) && f.w > 32 && f.w < 34 && f.h < 15) {
    dock(f,p);
    return true;
  } else if (facing(f,190) && f.w > 16 && f.w < 18) ramp(f,p);
  if (f.w > 9 && f.h > 19) band(f,p,f.h - 0.32,0.42,0.39,steel);
  return true;
}
