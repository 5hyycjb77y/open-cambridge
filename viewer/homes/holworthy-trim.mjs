// The exposed rafters, bay cornices and two roof arrays use the same
// local feet as the roof faces. The front gable faces Holworthy St.
import { eave } from "./circle-trim.mjs";
import { holworthyPoint, mainTop, wingTop, mainRidge, wingRidge,
  frontLip, sideLip, leanTop, shortTop, joint } from "./holworthy-shell.mjs";

const lining=0xe1dfd0, metal=0x888782;

function edge(ctx,x,y,a,b) {
  const [X,Y]=holworthyPoint(x,y);
  const w=Math.hypot(a-x,b-y), [e,n]=holworthyPoint(a,b);
  return {...ctx.brush({X,Y,u:(n-Y)/w,v:(X-e)/w}),w};
}

function gable(ctx,l,r,ridge,f,h,z,front,back,left,right) {
  const side=(a,b,c,d,s,fall)=>eave(edge(ctx,a,b,c,d),z(a),z(c),s,fall);
  // The wing meets a taller wall, so it has only one free rake.
  if (front) {
    side(l,f,ridge,f,front,.58);
    side(ridge,f,r,f,front,.58);
  }
  side(r,h,ridge,h,back,.52);
  side(ridge,h,l,h,back,.52);
  if (left) side(l,h,l,f,left,.52);
  side(r,f,r,h,right,.52);
  const cap=edge(ctx,ridge,f,ridge,h);
  cap.box(cap.w/2,z(ridge)-.086,0,cap.w+.08,.16,.29,metal);
}

function bays(ctx,edgePts) {
  for (let i=1;i<4;i++) {
    const p=edge(ctx,...edgePts[i-1],...edgePts[i]);
    eave(p,13.34,13.34,1.32,.56);
    p.box(p.w/2,12.53,-.48,p.w+.02,.23,.46,p.trim);
    if (p.fine) p.box(p.w/2,12.42,-.55,p.w+.02,.12,.38,lining);
  }
}

// The main south plane was bare in the spring 2021 survey. Eight
// transverse joints divide the length into nine in 2023. Draw only
// the perimeter and middle rail on the smaller, shadowed rear bank.
export const racks=[
  [.74,10.88,-.72,31.02,9],
  [8.84,14.37,34.63,41.07,0],
];
export const lights=[[10.44,42.15],[19.86,42.17]];
function panels(ctx) {
  for (const [l,r,f,h,rows] of racks) {
    const x=(l+r)*.5,y=(f+h)*.5,w=r-l,d=h-f;
    const top=rows ? mainTop : wingTop;
    const p=edge(ctx,x,y,x+1,y), z=top(x);
    const slope=(top(r)-top(l))/w, ink=0x252c37;
    p.box(0,z-.071,0,w-.21,.235,d-.17,0x454544,slope);
    p.box(0,z+.15,0,w,.08,d,0x797e84,slope,0,true);
    p.box(0,z+.218,0,w-.13,.047,d-.13,ink,slope,0,true);
    if (!p.fine) continue;
    if (!rows) {
      p.box(0,z+.262,0,.055,.023,d-.13,0x444f58,slope);
      continue;
    }
    for (const s of [-1,1]) for (let k=0;k<rows;k++) {
      const a=s*w/4, b=(k+.5-rows/2)*d/rows;
      const base=z+.262+slope*a;
      p.box(a,base,b,w/2-.12,.042,d/rows-.086,
        k%3===1 ? 0x344053 : 0x313c4d,slope,0,true);
      p.box(a,base+.041,b,.028,.016,d/rows-.09,0x495365,slope);
    }
  }
  for (const [x,y] of lights) {
    const {box}=edge(ctx,x,y,x+1,y), height=wingTop(x);
    const slope=wingTop(x+1)-height;
    box(0,height-.1,0,2.42,.36,1.99,0x494440,slope);
    box(0,height+.242,0,2.54,.135,2.08,metal,slope);
    box(0,height+.365,0,2.13,.065,1.68,0x47525b,slope,0,true);
  }
}

export function holworthyTrim(ctx) {
  gable(ctx,-.89,25.34,mainRidge,-1.49,32.08,mainTop,1.55,1.86,1.94,2.04);
  gable(ctx,7.07,23.48,wingRidge,30.25,46.58,wingTop,0,1.36,0,1.74);
  const run=(a,b,c,d,z,s)=>eave(edge(ctx,a,b,c,d),z(a),z(c),s,.37);
  run(7.07,46.58,7.07,35.97,wingTop,1.53);
  run(3.15,35.97,3.15,30.25,shortTop,.83);
  run(joint,35.97,3.15,35.97,shortTop,.78);
  run(21.77,35.48,26.93,35.48,leanTop,1.17);
  run(26.93,35.48,26.93,44.47,leanTop,1.03);
  run(26.93,44.47,21.77,44.47,leanTop,.87);
  bays(ctx,frontLip);
  bays(ctx,sideLip);
  panels(ctx);
}
