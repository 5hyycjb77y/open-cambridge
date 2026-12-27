// 100 Smith Place. The brick office turns onto Fawcett Street. The
// shorter, adjoining wall belongs to three parallel gables. Their
// City triangles already describe the valleys and the five roof boxes.
import { door, ground } from "../neighborhood-east-joinery.mjs";
import { pivot } from "../neighborhood-joinery.mjs";
import { arcade } from "./arcade.mjs";
import { band, facing, light } from "./joinery.mjs";
import { charcoal, lamp, roofAt, shutter, steel, zinc } from "./shed-parts.mjs";

export const smithCorner = {
  12779: {
    bearing: 9, frontX: -10363.3, frontY: 5567.3, frontWidth: 27.13,
    kind: "brick", tone: 0x87493b, roof: 0x53565c, floors: 2, minW: 2.2,
    minH: 5, seams: true, paint: corner,
  },
};

const sash = 0x342e2c, concrete = 0x988c80, brick = 0x733932;

function ribbon(f,p,a,b,y,h,cols) {
  const x = (a+b)/2, w = b-a;
  light(f,p,x,y,w,h,{ frame:sash, cols, bar:0.27, z:0.12, sill:0x908579 });
  if (f.fine) p.box(x,y+h+0.07,0.16,w+0.45,0.21,0.22,sash);
}

// The upper ribbon wraps the corner. The lower row stops well before
// the tall doorway. The guards stand in front of the utility lines.
function office(f,p) {
  ribbon(f,p,3.78,23.89,14.41,4.68,6);
  ribbon(f,p,3.5,24.06,6.45,2.43,6);
  p.apron([[0,0],[f.w,0],[f.w,1.62],[0,1.32]],0xb9b0a2);
  for (const x of [0.94,3.26,5.68]) {
    const h = ground(f,x,2.29);
    p.column(x,h-0.25,2.29,0.62,3.63,0xd9a54d);
    if (f.fine) p.column(x,h+3.38,2.29,0.55,0.06,0xb38d53);
  }
  if (f.fine) {
    p.box(3.51,5.24,0.56,6.88,0.17,0.19,steel);
    for (const x of [1.57,4.24,5.66]) {
      p.column(x,0,0.56,0.16,5.31,steel);
      p.box(x,2.43,0.58,0.89,1.14,0.73,0x686763);
      p.column(x+0.56,0,0.56,0.14,3.07,zinc);
    }
  }
  if (!f.roof?.length || f.dist > 252) return;
  const at = roofAt(f);
  // Two pairs of short flues on the first slope. Keep the older
  // equipment outline on the office and all the existing roof boxes.
  for (const [x,d] of [[-69.31,3.62],[-69.31,6.19],[-40.9,3.91],[-39.37,6.16]]) {
    const h = at(x,d);
    if (!Number.isFinite(h) || h < 19 || h > 22) continue;
    p.column(x,h-0.49,-d,0.65,2.83,steel);
    p.column(x,h+2.27,-d,1.01,0.19,zinc);
  }
}

function loading(f,p) {
  const finish = 0x994036;
  // The service doors disappear into shadow in the oblique photo.
  // The City planning view confirms two pale shutters, a broad pier
  // between them and a pedestrian entrance near the office.
  const openings = [[178.5,10.18],[196.74,10.44]];
  const runs = [];
  let prev = -Infinity;
  for (const [x,w] of openings) {
    const a = x-w/2, b = x+w/2, depth = 0.89, top = 14.06;
    const left = Math.max(0,prev);
    p.box((left+a)/2,0,0.07,a-left,1.68,0.15,0x796f66);
    runs.push([prev,a,0],[a,b,depth]);
    prev = b;
    for (const u of [a,b]) {
      p.box(u,0,-depth/2,0.23,top,depth+0.21,brick);
      p.box(u,0,0.18,0.47,top+0.31,0.45,finish);
    }
    p.box(x,top-0.16,-depth/2,w,0.28,depth+0.38,concrete);
    p.box(x,top+0.1,0.09,w+0.81,0.24,0.39,finish);
    p.box(x,0,-depth/2,w,ground(f,x),depth+0.09,concrete);
    shutter(f,pivot(p,0,-depth,0),x,w-0.24,ground(f,x),top-0.11,0xd5d2c9,finish);
  }
  runs.push([prev,Infinity,0]);
  p.box((prev+211)/2,0,0.07,211-prev,1.68,0.15,0x796f66);
  f.recess = arcade(f,14.06,runs);
  lamp(f,p,187.91,15.93);
  const x = 214, h = ground(f,x);
  p.box(x,h-0.13,0.12,5.88,8.36,0.27,brick);
  for (const u of [x-1.34,x+1.34]) p.box(u,h,0.32,2.65,7.86,0.17,0xa49d90);
  p.box(x+0.19,h+3.13,0.49,0.18,0.73,0.23,steel);
  ribbon(f,p,207.81,218.12,10.78,4.91,4);
  p.box(212.81,10.21,0.35,11.82,0.32,0.87,concrete);
}

function portal(f,p) {
  // The City has a shallow projection here. Recess the entrance
  // within it. Preserve the solid lintel and both broad side pieces.
  const w = 9.72, x = f.w/2, d = 2.24, h = 19.84;
  const a = x-w/2, b = x+w/2, y = ground(f,x,0);
  f.kind = "concrete";
  f.tone = 0x8e8273;
  f.recess = arcade(f,h,[[-Infinity,a,0],[a,b,d],[b,Infinity,0]]);
  for (const u of [a,b]) {
    p.box(u,0,-d/2,0.29,h,d+0.24,0x665b53);
    p.box(u,0,0.19,0.8,h,0.48,concrete);
  }
  p.box(x,h-0.18,-d/2,w,0.22,d+0.16,steel);
  p.box(x,0,-d/2,w,y,d+0.13,concrete);
  p.box(x,y,-d+0.16,w,h-y,0.32,0x352f2d);
  // The door leaves and dark transom are estimates inside the reveal.
  door(f,pivot(p,0,-d,0),x,6.48,7.5,sash,0.48,y);
  light(f,p,x,y+7.99,6.41,h-y-8.41,{frame:sash,cols:2,rows:2,z:-d+0.51});
  p.apron([[0,0],[f.w,0],[f.w,1.02],[0,1.22]],0xb9b0a2);
}

function corner(f,p) {
  if (f.base) return true;
  band(f,p,f.h-0.32,0.37,0.43,steel);
  if (facing(f,9) && f.w>210) {
    loading(f,p);
    return true;
  }
  if (facing(f,279) && Math.abs(f.w-16.32)<0.3) {
    portal(f,p);
    return true;
  }
  band(f,p,0,1.95,0.16,0x84796d);
  if (f.front) office(f,p);
  if (facing(f,279)) {
    if (Math.abs(f.w-55.32)<0.25) {
      p.apron([[0,0],[f.w,0],[f.w,3.28],[0.17,3.34]],0xb9b0a2);
      ribbon(f,p,1.78,53.12,14.37,4.81,14);
      ribbon(f,p,1.89,45.12,6.41,2.44,13);
    } else if (Math.abs(f.w-57.24)<0.25) {
      p.apron([[0,0],[f.w,0],[f.w,2.79],[0,3.04]],0xb9b0a2);
      ribbon(f,p,12.92,54.87,14.41,4.76,11);
      ribbon(f,p,15.48,51.54,6.46,2.4,10);
    }
  }
  return true;
}
