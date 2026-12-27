// A projecting window is a short three-sided extension, with separate
// wall planes, sash and a closed cap. It stays in the Illustrated shell.
import { backing, point, supported } from "./frame.mjs";
import { entryClearance } from "../entry.js";
import { windowGroup } from "./joinery.mjs";

export function cantedBay(ctx, shell, caps, f, spec) {
  const { x, width, face, depth, bottom, top, lights, rise=.43 } = spec;
  if (face >= width || depth <= 0 ||
      !supported(f,x,width+.39,Math.max(.48,bottom),top+rise+.05)) return false;
  const [X,Y]=point(f,x);
  const half=width*.5+.21;
  const clear=entryClearance({...f,X,Y,top},shell,ctx.streets);
  if (clear(-half,half)<depth+.37) return false;
  const line=[[x-width/2,0],[x-face/2,depth],[x+face/2,depth],[x+width/2,0]];
  for (let i=0; i<3; i++) {
    const [a,b]=line[i], [c,d]=line[i+1];
    const dx=c-a, dz=d-b, w=Math.hypot(dx,dz);
    const [X,Y]=point(f,a,b);
    const side={X,Y,u:(f.u*dx+f.v*dz)/w,v:(f.v*dx-f.u*dz)/w,reg:f.reg};
    const p=ctx.brush(side);
    const reg=backing(shell,side,0,w,0,bottom,top);
    if (spec.color) ctx.finishes.set(reg,[spec.color]);
    if (spec.panels) p.box(w/2,bottom,.024,w,top-bottom,.099,p.trim);
    p.box(w/2,bottom-.08,.094,w+.16,.21,.323,p.trim);
    p.box(w/2,top-.3,.089,w+.2,.33,.347,p.trim);
    p.box(w/2,top-.062,.093,w+.26,.161,.431,0x514f4d);
    for (const [sill,h,front,wing,count=1] of lights) {
      const span=i===1 ? front : wing;
      if (!span) continue;
      if (span>w || sill<bottom || sill+h>top ||
          !windowGroup(p,w/2,sill,span,i===1 ? count : 1,{sill:0,h,z:.076})) return false;
    }
  }
  for (const upper of [true,false]) {
    const ring=line.map(([x,z])=>[...point(f,x,z),upper ? top+.04+rise*(1-z/depth) : bottom]);
    if (!upper) ring.reverse();
    caps.push([ring[0],ring[1],ring[2]],[ring[0],ring[2],ring[3]]);
  }
  return true;
}
