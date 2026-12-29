// 52 Holworthy. CHC 59664 sees the door under the right-hand sash.
// The more recent view along the drive sees the two angled bays and
// horizontal upper window but foliage covers the right half of the front.
import { HOME } from "../rooms.js";
import { supported } from "./frame.mjs";
import { stairRun } from "./entrance.mjs";
import { door, stairs } from "./joinery.mjs";
import { sash } from "./circle.mjs";
import { holworthyTrim } from "./holworthy-trim.mjs";

const iron=0x383938;

// The front step outline starts at the edge of a landing. On the
// side it runs nearly to the wall. Each flight must find its own steps.
function entrance(b,ctx,f,x,width,d,run,front) {
  const stair=stairRun(b,f,ctx.faces,ctx.streets,[x,width,run],d);
  if (!stair.mapped || Math.abs(stair.x-x)>.32 || stair.run<run-.31) return;
  if (!front) {
    // Fence 8592 begins at the outer corner of the surveyed steps.
    // Set the treads and ironwork inside the cheek on that side.
    stair.x+=.19;
    stair.width-=.38;
  }
  const p={...ctx.brush(f),iron:true,riser:0xa8a194,tread:0xb9b3a7};
  const {box,trim}=p, base=ctx.floors[0], c=stair.x, w=stair.width;
  const span=front ? 5.28 : 3.15;
  if (!supported(f,c,span,base,base+7.53)) return;
  const face=front ? c+.56 : c;
  door(p,face,base,-.085,front ? 3.48 : 3.07,p.accent,front);
  if (front) {
    const left=c-1.73;
    box(left,base,.096,1.19,7.33,.24,trim);
    p.glass(left,base+.74,.235,.815,5.89,0x35454e,[7.2,9,21,HOME],[-1.76,3.685,.815,5.89]);
    for (const y of [2.21,3.68,5.15]) box(left,base+y,.266,.87,.082,.059,trim);
    box(c,base+7.21,.145,5.15,.228,.39,trim);
    box(c,base+7.428,.19,5.36,.116,.52,trim);
  }
  box(c,-.14,d/2,w,base+.05,d+.07,p.riser);
  box(c,base-.11,d/2,w+.096,.114,d+.1,p.tread);
  if (front) for (const sign of [-1,1]) {
    const a=c+sign*(w/2-.149);
    for (const y of [.45,2.74]) box(a,base+y,d/2,.118,.132,d,iron);
    for (let i=0;i<9;i++) box(a,base+.51,d*(i+.5)/9,.063,2.26,.069,iron);
    box(a,base,.145,.13,2.89,.13,iron);
  }
  stair.flight=stairs(p,c,w,d,base,stair.run,iron);
  if (!stair.flight) return;
  stair.run+=d;
  stair.clear+=d;
  return {frame:f,stair};
}

function windows(ctx,frames) {
  const pane=(i,x,y,width,height,n=1,pattern="plain")=>
    sash(ctx,frames[i],x,y,width,height,n,pattern);
  // Local origins are the left jamb of each wall as seen from outside.
  if (!pane(0,5.65,15.16,2.6,5.05) || !pane(0,17.14,15.05,2.57,5.12) ||
      !pane(0,11.23,23.24,2.79,4.55,1,"two") ||
      !pane(3,21.84,4.68,2.78,5.83) || !pane(3,21.84,15.15,2.62,4.85) ||
      !pane(3,5.84,18.41,5.41,1.94,2,"picture")) return false;
  // Each bay has one larger middle light between two narrow returns.
  for (const i of [12,13,14,15,16,17]) {
    const f=frames[i], mid=i===13 || i===16;
    if (!pane(i,f.width/2,i<15 ? 4.83 : 5.32,mid ? 2.94 : 1.92,i<15 ? 5.63 : 5.38)) return false;
  }
  // No clear photograph of the north side or back. Continue a few
  // stacks at the observed heights, clear of the low shed roofs.
  for (const x of [7.89,22.98]) for (const y of [4.81,15.18])
    if (!pane(1,x,y,2.56,5.04)) return false;
  return pane(2,11.14,23.33,2.24,3.67) &&
    pane(5,3.17,4.7,2.33,4.7) && pane(5,10.01,4.7,2.33,4.7) &&
    pane(6,4.91,4.82,2.44,4.84);
}

export function holworthy(b,ctx,main) {
  const {use,brush,bearing:a}=ctx;
  const frames=[main,use(1,a-90),use(2,a+180),use(3,a+90),
    use(4,a-90),use(5,a+180),use(6,a+90),use(7,a+180),use(8,a+90),
    use(9),use(10,a+180),use(11,a-90),
    use(12,130.5),use(13),use(14,25),use(15,215.5),use(16,a+90),use(17,116)];
  if (frames.some(f=>!f) || !windows(ctx,frames)) return;
  const front=entrance(b,ctx,main,18.49,6.74,4.48,3.43,true);
  const side=entrance(b,ctx,frames[8],1.88,3.42,.8,4.59,false);
  if (!front || !side) return;
  for (const [i,f] of frames.entries()) {
    const p=brush(f), {box,trim}=p, c=f.width/2;
    p.footing(c,f.width,2.17);
    box(c,2.1,.078,f.width,.236,.222,trim);
    if (i>=12) {
      box(c,11.89,.122,f.width+.15,.64,.307,trim);
      box(c,12.47,.18,f.width+.23,.178,.46,trim);
      for (const x of [.113,f.width-.113]) box(x,2.32,.074,.24,9.62,.18,trim);
    } else {
      const under=[22.06,22.02,22.02,22.06,11.16,11.16,11.23,10.88,10.82,8.43,8.43,8.43][i];
      if (i!==0 && i!==2 && i!==5) box(c,under-.86,.044,f.width,.8,.137,trim);
      for (const x of [.17,f.width-.17]) box(x,2.33,.058,.345,under-2.4,.158,trim);
    }
  }
  holworthyTrim(ctx);
  const {x,run}=front.stair;
  const walk={x,run,width:3.79,concrete:true,garden:{edge:[-103243,-7938,-103558,-6502]}};
  // A narrow evergreen stands beside the near corner on the drive.
  const shrubs=[[.61,3.82,4.55,6.13],[.66,3.54,3.74,9.26],[.64,3.57,2.42,12.6]];
  return {...front,shell:ctx.faces,caps:[],finishes:ctx.finishes,relief:[],shrubs,
    walk,entrances:[front,side]};
}
