// Two City footprints without matching model tiles. On the north side
// of the street the little office belongs to the yard. Across the road
// the long wall ends at the joint with the three ridges of 100 Smith.
import { rail } from "../district-stonework.mjs";
import { door, ground } from "../neighborhood-east-joinery.mjs";
import { fawcettWing } from "./fawcett-wing.mjs";
import { coversRoof, roofBox } from "./flat-roof.mjs";
import { band, facing, light } from "./joinery.mjs";
import { charcoal, lamp, roofAt, roofLight, shutter, steel, zinc } from "./shed-parts.mjs";

export const yard = {
  12807: {
    bearing: 190, frontX: -10124, frontY: 5591.6, kind: "metal",
    tone: 0xe1dfd3, roof: 0x444749, floors: 1, minH: 4, minW: 1, seams: true, paint: office,
  },
  16835: {
    bearing: 9, frontX: -10032.7, frontY: 5511.7, frontWidth: 116.77, kind: "concrete",
    tone: 0x89817a, roof: 0x55575c, floors: 2, minH: 4, minW: 1.3, seams: true,
    fittedFallback: fawcettWing, peak: 31, paint: plant,
  },
};

const navy = 0x365573, milk = 0xe8e5dd, wood = 0x91694b, timber = 0x734f38;

function steps(f, p) {
  // The scan has a cluster on the landing at about 2.64 ft and a
  // second one three feet higher along its outer edge. The stair runs
  // along the office on both sides, leaving the drive clear.
  const level = 2.64, x = f.w / 2;
  p.box(x, level - 0.44, 2.43, f.w, 0.44, 4.97, timber);
  p.box(x, 0, 2.32, f.w - 0.32, level - 0.44, 4.55, 0x3c3331);
  door(f, p, x, 3.08, 7.04, navy, 0.24, level + 0.13);
  const run = 3.72, post = 4.65;
  for (const side of [-1,1]) {
    const edge = x + side * x;
    const street = ground(f, edge + side * run, post);
    const rise = (level - street) / 4;
    for (let j = 1; j <= 3; j++) {
      const pos = edge + side * (j - 0.5) * run / 3;
      const top = level - rise * j;
      p.box(pos, street - 0.24, 2.58, run / 3, top - street + 0.23, 4.14, timber);
      p.box(pos, top - 0.13, 2.58, run / 3 + 0.08, 0.13, 4.23, wood);
    }
    const foot = edge + side * run;
    p.box(foot, street - 0.36, post, 0.26, 3.48, 0.26, timber);
    p.box(edge, 0, post, 0.27, 11, 0.27, wood);
    rail(p, edge, level + 3.05, foot, street + 3.05, post, 0.19, 0.29, wood);
    if (f.fine) rail(p, edge, level + 1.2, foot, street + 1.2, post, 0.16, 0.21, timber);
  }
  for (const h of [1.23,3.05]) p.box(x, level + h - 0.09, post, f.w, 0.19, 0.29, wood);
  if (f.fine) {
    for (let i = 1; i < 12; i++) p.box(f.w * i/12, level, post, 0.1, 3, 0.1, timber);
    for (let i = 0; i < 9; i++) p.box(x, level - 0.044, 0.29 + 0.54*i, f.w, 0.07, 0.51, wood);
  }
  // Fit the sloping top to the returns over the recorded central bay.
  const l = -0.21, r = f.w + 0.24, d = 5.23;
  const top = [[l,11.83,0],[r,11.83,0],[r,10.96,d],[l,10.96,d]];
  const underside = top.map(([u,h,v]) => [u,h - 0.27,v]);
  p.form(top, 0, navy, "plan");
  p.form(underside, 0, 0x344353, "plan");
  for (let i = 1; i < 4; i++) {
    const j = (i + 1) % 4;
    p.form([top[i],top[j],underside[j],underside[i]], 0, navy, i === 2 ? "wall" : "side");
  }
}

function office(f, p) {
  band(f, p, 0, 2.48, 0.14, 0x777470);
  band(f, p, f.h - 0.34, 0.39, 0.31, milk);
  if (!facing(f, 190)) return true;
  if (f.front) {
    for (const x of [6.1,24.65,39.72,55.72]) {
      if (f.dist > 280 || !coversRoof(f,x,-7.52,1.72,1.72)) continue;
      p.box(x,f.h - 0.05,-7.52,1.7,0.32,1.7,steel);
      p.column(x,f.h + 0.19,-7.52,1.15,0.91,0x786358);
      p.column(x,f.h + 1.06,-7.52,1.52,0.18,0xb4a49a);
    }
  }
  if (Math.abs(f.w - 7.09) < 0.12) steps(f, p);
  // Dark vertical openings show up in the old oblique view. The
  // individual widths and sash divisions here are illustrative.
  const centers = f.front ? [5.15,13.45,20.57,23.9] : f.w > 18 ? [6.3,14.4] : [];
  for (const x of centers)
    light(f,p,x,5.13,2.71,4.61,{ frame: milk, sill: zinc, rows: 2, bar: 0.16 });
  if (f.w > 15 && f.fine) {
    for (const x of [0.26,f.w - 0.26]) p.box(x,2.41,0.08,0.21,f.h - 2.56,0.27,zinc);
  }
  return true;
}

// Group the 2026 aerial runs by the access paths left between them.
// The columns here are drawing intervals, not an inventory of modules.
// Ranges are half open, starting at the street end of the main hall.
const fields = [
  [0,2, 0,5, 8,11, 12,20],
  [2,4, 0,5, 6,10, 12,20],
  [4,6, 0,5, 6,11, 12,20],
  [6,7, 0,4, 6,11, 12,20],
  [7,9, 0,5, 6,11, 12,20],
  [9,10, 0,5, 6,11, 13,20],
  [10,12, 0,5, 6,11, 14,20],
  [12,15, 0,5, 6,20],
  [15,17, 0,4, 6,20],
  [17,19, 0,5, 6,20],
  [19,22, 1,5, 6,20],
  [22,23, 0,5, 6,20],
  [23,26, 0,4, 6,20],
  [26,32, 0,20],
  [32,33, 0,9, 14,20],
];

function panelRuns(f, p) {
  const x = i => 4.5 + i * 7.35, d = j => 17.6 + j * 4.26;
  const h = f.h, detailed = f.fine && !f.mobile;
  for (const [start,end,...runs] of fields) {
    const near = d(start), far = d(end);
    for (let i = 0; i < runs.length; i += 2) {
      const a = x(runs[i]), b = x(runs[i+1]), cx = (a+b)/2, cz = -(near+far)/2;
      if (!coversRoof(f,cx,cz,b-a,far-near)) continue;
      p.box(cx,h - 0.02,cz,b-a,0.42,far-near,0x9fa9ac);
      const sheet = (l,r,u,v,y,color) =>
        p.form([[l,y,-u],[r,y,-u],[r,y,-v],[l,y,-v]],0,color,"plan");
      for (let j = start; j < end; j++) {
        sheet(a+0.12,b-0.12,d(j)+0.16,d(j+1)-0.16,h+0.43,j%3 ? 0x243650 : 0x293e57);
      }
      if (f.dist < 255) {
        for (let k = runs[i]+1; k < runs[i+1]; k++)
          sheet(x(k)-0.07,x(k)+0.07,near,far,h+0.47,0x8b99a0);
        if (detailed) for (let k = runs[i]+0.5; k < runs[i+1]; k++)
          sheet(x(k)-0.04,x(k)+0.04,near,far,h+0.47,0x5b6b7a);
      }
    }
  }
}

function plantRoof(f, p) {
  if (!f.roof?.length) return;
  // The older white roof east of the hall carries two staggered sets
  // of long lights. Its ridge sits between them. Leave the join clear.
  for (const face of f.roof) {
    if (face.every(([, , h]) => Math.abs(h-f.h) < 0.04)) continue;
    const local = face.map(([X,Y,h]) => [
      (X-f.X)*f.u+(Y-f.Y)*f.v,h+0.047,(X-f.X)*f.v-(Y-f.Y)*f.u,
    ]);
    p.form(local,0,0xe4e4da,"plan");
  }
  panelRuns(f, p);
  const at = roofAt(f);
  for (const x of [-86.2,-66,-46,-26.1]) roofLight(f,p,at,x,120.5,1.72,9.85);
  for (const x of [-76,-56,-36,-16,-5.9]) roofLight(f,p,at,x,132.4,1.72,9.85);
  for (const x of [114.56,143.49]) roofBox(f,p,x,-10.1,4.8,7.2,2.12);
  for (const [x,d] of [[84.7,30.4],[43.5,51.7],[43.5,92.1]]) roofBox(f,p,x,-d,3.3,4.32,1.87);
}

function plant(f, p) {
  // Two ledges at different heights line up with the dark openings
  // in the City planning view. The lower run stops a bay earlier.
  if (!f.base) band(f,p,0,2.7,0.16,0x65605b);
  if (!(facing(f,99) && f.w > 78 && f.w < 80))
    band(f,p,f.h - 0.34,0.4,0.29,zinc);
  if (f.front) {
    plantRoof(f,p);
    p.apron([[39.4,0],[49.88,0],[49.88,3.54],[39.4,3.62]],0xb8afa1);
    const sash = { frame:charcoal, sill:0xb5afa3, cols:3, bar:0.113 };
    for (const x of [5.37,15.47,25.53,35.14,54.9,65.1,76.2])
      light(f,p,x,5.6,5.68,3.69,sash);
    for (const x of [5.37,15.47,25.53,35.14,44.76,54.9,65.1,76.2,87.52,95.92])
      light(f,p,x,16.35,x === 44.76 ? 6.44 : 5.68,3.92,sash);
    // The scan puts the twelve-foot hood over the blank in the lower
    // run. Keep the entrance within that gap and follow the local grade.
    const center = 44.64, y = ground(f,center,0.34);
    p.box(center,y-0.11,0.07,8.36,9.3,0.23,0x46484b);
    door(f,p,center,6.1,7.12,0x46484b,0.32,y);
    light(f,p,center,y+7.6,5.98,1.33,{ frame:charcoal, cols:2, z:0.36 });
    p.box(center,10.99,1.94,12.05,0.51,3.98,0x656361);
    p.box(center,11.4,1.94,12.14,0.12,4.07,zinc);
    lamp(f,p,center+5.36,9.64);
    for (const u of [center - 4.9,center + 4.9]) p.box(u,y-0.24,0.17,0.34,11.3-y,0.42,0xbab6af);
  } else if (facing(f,9) && Math.abs(f.w-41.4)<0.3) {
    // The portal is on the short return to the west of the entrance.
    // The jamb traces lie at 128 and 143 ft in the main wall's frame.
    const x = 19;
    shutter(f,p,x,14.84,ground(f,x),12.53,0x929792,charcoal);
    lamp(f,p,x,13.3);
  } else if (facing(f,99) && f.w > 84 && f.w < 87) {
    // Join the edge of the mapped drive to the sheltered side wall.
    p.apron([[0,0],[f.w,0],[f.w,3.15],[0,3.17]],0x89837a);
  }
  return true;
}
