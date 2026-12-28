// 130 Fawcett. The nine recorded photovoltaic rows are on a roof over
// the brick shop. The other two arrays bridge the open yard, on different
// inclines. Keep the survey and the original City roof mesh in place.
import { rail } from "../district-stonework.mjs";
import { ground } from "../neighborhood-east-joinery.mjs";
import { pivot } from "../neighborhood-joinery.mjs";
import { arcade } from "./arcade.mjs";
import { coversRoof } from "./flat-roof.mjs";
import { band, facing } from "./joinery.mjs";
import { charcoal, roofAt, roofLight, shutter, steel, surface, zinc } from "./shed-parts.mjs";

export const solarYard = {
  12923: {
    kind: "brick", floors: 1, tone: 0x965240, roof: 0x685e55, bearing: 189,
    frontX: -9895.02, frontY: 5558.82, groundSection: true, minW: 1.4, minH: 5,
    seams: true, paint: paintYard,
  },
};

const sage = 0x51605a, chalk = 0xdedcd3, silver = 0x949d99;

function loading(f, p, doors, top, trim) {
  const runs = [];
  const d = 0.92, back = pivot(p,0,-d,0);
  let prev = -Infinity;
  for (const [x,w] of doors) {
    const a = x-w/2, b = x+w/2, low = ground(f,x,0);
    runs.push([prev,a,0],[a,b,d]);
    prev = b;
    for (const u of [a,b]) p.box(u,low - 0.7,-d/2,0.16,top-low + 0.7,d + 0.09,trim);
    p.box(x,top - 0.17,-d/2,w,0.24,d + 0.19,charcoal);
    p.box(x,low - 0.38,-d/2,w,0.38,d + 0.29,steel);
    shutter(f,back,x,w - 0.31,low,top - 0.12,chalk,silver);
    p.apron([[a,0],[b,0],[b,10],[a,10]],0x9b9387);
    if (f.fine) for (const u of [a-0.52,b+0.52]) {
      p.column(u,ground(f,u,0.82) - 0.45,0.82,0.37,4.18,0xcfad62);
    }
  }
  runs.push([prev,Infinity,0]);
  f.recess = arcade(f,top,runs);
}

// Depth d increases into the yard. The two end heights include the
// difference between the lidar reference and the seated building base.
// Only the overall slope and field limits are measured. The framing
// and module divisions are illustrations guided by the two overheads.
function array(f, p, l, r, a, b, low, high, nx, ny, posts, beams) {
  const level = d => low + (high - low) * (d - a) / (b - a);
  const at = (x,d,h) => [x,level(d) + h,-d];
  const sheet = (x,u,d,v,h,color) =>
    p.form([at(x,d,h),at(u,d,h),at(u,v,h),at(x,v,h)],0,color,"plan");
  const w = r - l, x = (l+r)/2;
  sheet(l,r,a,b,0,0x24354c);
  sheet(l,r,a,b,-0.31,0x535953);
  for (const d of [a,b]) p.box(x,level(d) - 0.36,-d,w,0.4,0.19,silver);
  for (const u of [l,r]) {
    const railPen = pivot(p,u,0,Math.PI/2);
    rail(railPen,a,low - 0.155,b,high - 0.155,0,0.38,0.21,silver);
  }
  for (const d of beams) p.box(x,level(d) - 1.36,-d,w - 0.43,0.58,0.51,steel);
  for (const u of posts) {
    const railPen = pivot(p,u,0,Math.PI/2);
    rail(railPen,a,low - 0.53,b,high - 0.53,0,0.59,0.48,steel);
    for (const d of beams) {
      const foot = ground(f,u,-d) - 0.76;
      const h = level(d) - 1.24 - foot;
      p.box(u,foot,-d,0.59,h,0.59,0x656866);
      p.box(u,foot - 0.05,-d,1.1,2.05,1.1,0xa29480);
      if (f.fine) {
        p.box(u,foot + 1.91,-d,1.17,0.19,1.17,charcoal);
        for (const sign of [-1,1])
          rail(railPen,d,foot + h - 2.6,d + sign * 2.39,level(d + sign * 2.39) - 0.71,0,0.27,0.25,steel);
      }
    }
  }
  for (let i = 1; i < nx; i++) {
    const u = l + w * i/nx;
    sheet(u - 0.047,u + 0.047,a,b,0.046,0x80909a);
  }
  for (let j = 1; j < ny; j++) {
    const d = a + (b - a) * j/ny;
    sheet(l,r,d - 0.049,d + 0.049,0.073,0x949fa3);
    if (f.fine) p.box(x,level(d) - 0.43,-d,w - 0.23,0.16,0.21,silver);
  }
}

// In the streets layer the parking surface stops at the canopy edges.
// Run the two aprons back to the walls, leaving the sidewalk island open.
function paving(f,p) {
  p.apron([[61,-20.14],[148.49,-20.61],[149.01,1.51],[61,0.88]],0x87837b);
  p.apron([[148.49,-20.61],[148.26,-51.98],[179.58,-52.06],[179.65,1.47],[149.01,1.51]],0x86837c);
  p.apron([[159.74,1.45],[166.36,1.45],[166.12,9.28],[159.74,9.28]],0x998f7e);
  const line = (a,d,b,v) => surface(f,p,[[a,d],[a + 0.39,d],[b + 0.39,v],[b,v]],0xe3dfd5);
  // Hatching on the drive side of the island, visible in both flights.
  for (let x = 161.91; x < 180; x += 4.02) line(x,7.26,Math.min(x + 8,183.13),Math.max(-5.9,7.26 - (183.13-x)*1.64));
  line(183.13,8,183.13,-5.9);
}

// Small square curbs on the large, flat rear roof. Use both dates for
// position. A bright blue patch in one flight can be dark in the next.
const curbs = [
  [5.53,183.55],[-16.17,169.26],[35.12,168.96],[57.58,159.84],[79.82,147.63],
  [20.86,144.19],[43.13,137.54],[109.82,131.41],[132.42,130.39],[20.82,119.64],
  [43.17,115.94],[65.73,116.09],[102.64,119.73],[139.5,115.51],[80.3,102.68],
  [110.14,102.44],[20.92,74.13],[72.91,80.2],[110.18,80.42],
];
function top(f, p) {
  if (!f.roof?.length || f.dist > 364) return;
  const at = roofAt(f);
  for (const [x,d] of curbs) {
    if (!coversRoof(f,x,-d,4.82,4.82,24.58)) continue;
    roofLight(f,p,at,x,d,4.82,4.82,0x718595);
  }
  // Keep the measured levels of the shop roofs and the low rail-side
  // extensions. The green shed's roof slopes up to the brick wall.
  for (const face of f.roof) {
    if (face.some(([, , h]) => h > 21.6)) continue;
    const local = face.map(([X,Y,h]) => [
      (X - f.X) * f.u + (Y - f.Y) * f.v,h + 0.068,(X - f.X) * f.v - (Y - f.Y) * f.u,
    ]);
    p.form(local,0,0xdeddd5,"plan");
  }
  for (const [x,d,w,l,rise] of [[58.12,124.1,3.08,4.88,3.18],[59.42,73.91,6.54,3.27,3.27],
    [81.95,73.73,6.54,3.21,3.19],[146.58,97.21,3.82,3.36,2.49],[-15.85,153.52,7.71,5.79,3.89]]) {
    if (!coversRoof(f,x,-d,w,l,24.58)) continue;
    p.box(x,24.43,-d,w,rise,l,steel);
    p.box(x,24.58 + rise - 0.17,-d,w + 0.13,0.18,l + 0.13,x < 0 ? zinc : sage);
  }
  // The second fan is visible on the low roof from 2023 onward.
  if (coversRoof(f,61.23,-44.96,5.28,9.31,18.13)) {
    p.box(61.23,18.04,-44.96,5.28,3.14,9.31,0x848682);
    p.box(61.23,21.12,-44.96,5.37,0.18,9.48,zinc);
    for (const d of [42.84,47.12]) {
      p.column(61.23,21.28,-d,3.51,0.13,charcoal);
      p.column(61.23,21.39,-d,0.93,0.14,silver);
    }
  }
}

function paintYard(f, p) {
  if (f.front) {
    loading(f,p,[[12.43,19.81],[35.62,20.25]],15.88,0x814734);
    band(f,p,22.29,0.41,0.42,silver);
    paving(f,p);
    array(f,p,61.24,146.79,-1.14,19.66,11.61,16.42,16,6,[64.34,90.76,117.34,143.73],[3,16.21]);
    array(f,p,149.05,179.36,-1.71,51.39,13.33,23.59,9,10,[152.41,175.85],[2.98,24.36,47.39]);
    top(f,p);
  } else if (!f.base && facing(f,189) && f.w > 30 && f.w < 32) {
    f.kind = "metal";
    f.tone = sage;
    loading(f,p,[[16.04,22.08]],15.04,sage);
    rail(p,0,17.6,f.w,20.31,0.23,0.44,0.45,chalk);
    for (const [x,h] of [[0.28,17.43],[f.w - 0.28,20.11]]) p.box(x,0,0.17,0.36,h,0.51,chalk);
  } else if (!f.base && facing(f,280) && f.w < 63) {
    f.kind = "metal";
    f.tone = sage;
    band(f,p,f.h - 0.37,0.42,0.39,chalk);
  } else if (f.base > 17 && f.w < 10) {
    f.kind = "metal";
    f.tone = steel;
  } else if (f.w > 25) band(f,p,f.h - 0.31,0.36,0.39,steel);
  return true;
}
