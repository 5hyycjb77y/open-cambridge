// 85 Sherman. The survey shows the galleries and the dogleg at the
// front door. The photograph records a temporarily closed landing.
// For the flight use the shared edge of the City's deck and step rings.
import { point, local, backing, openWalls, supported } from "./frame.mjs";
import { door, latticework, rail, sconce, stairs } from "./joinery.mjs";
import { entryClearance } from "../entry.js";

function flightEdge(main, b) {
  for (const ring of b.entryFeatures?.steps ?? []) {
    if (ring.length!==8) continue;
    const corners=[];
    for (let i=0;i<8;i+=2) corners.push([ring[i]/10,ring[i+1]/10]);
    const [a,bottom,foot,end]=corners;
    const [x,z]=local(main,...a), [X,Y]=end;
    if (Math.abs(x-19.31)>.16 || Math.abs(z-8.04)>.16) continue;
    const deck=b.entryFeatures.decks?.some(ring=>{
      const has=([x,y])=>ring.some((v,i)=>!(i%2) && v/10===x && ring[i+1]/10===y);
      return has(a) && has(end);
    });
    const width=Math.hypot(a[0]-X,a[1]-Y);
    if (!deck || width<4 || width>5) return;
    const f={X,Y,u:(a[1]-Y)/width,v:(X-a[0])/width,width,reg:main.reg};
    const [l,d]=local(f,...foot),[r,t]=local(f,...bottom);
    if (Math.abs(l)>.17 || Math.abs(r-width)>.17 || Math.abs(t-d)>.08 ||
        d<5.6 || d>6.4 || Math.abs(main.u*f.u+main.v*f.v)>.06) return;
    return {frame:f,run:Math.min(t,d)};
  }
}

function floor(p, a, b, front, back, y, skirt=false) {
  const x=(a+b)/2, z=(front+back)/2, w=b-a, d=front-back;
  p.box(x,y-.49,z,w,.41,d,p.trim);
  p.box(x,y-.092,z,w+.045,.11,d+.06,0x84817b);
  p.box(x,y-.49,front,w+.04,.466,.11,p.trim);
  if (!skirt) return;
  p.box(x,-.1,z-.184,w-.18,y-.37,d-.14,0x55504a);
  for (const px of [a+.12,x,b-.12]) p.box(px,-.09,front-.064,.216,y-.23,.2,p.trim);
  if (p.fine) latticework(p,a+.07,b-.07,.05,y-.4,front-.12);
}

function guard(p,a,b,z,y) {
  const mid=(a+b)/2;
  for (const x of [a,mid,b]) {
    p.box(x,y-.02,z,.34,3.17,.34,p.trim);
    p.box(x,y+3.1,z,.43,.11,.43,p.trim);
  }
  rail(p,a,mid,z,y);
  rail(p,mid,b,z,y);
}

// Two storeys of balconies, each with its own glazed door. The deck
// shape follows the front step in the plan where it meets a bay.
function galleries(ctx, main, wall, at, a, b, front, side) {
  const f=ctx.use(wall,62), p=ctx.brush(main), [low,high]=ctx.floors;
  const inner=side ? a : b, outer=side ? b : a;
  if (!f || !supported(f,at,3.43,low,high+7.54)) return false;
  const back=Math.min(local(main,f.X,f.Y)[1],local(main,...point(f,f.width))[1]);
  if (front-back<6 || front-back>8.4) return false;
  for (const y of [low,high]) {
    door(ctx.brush(f),at,y,0,3.2,0x293239,"french");
    sconce(ctx.brush(f),at+(side ? -2.08 : 2.08),y+6.51,0);
    floor(p,a,b,front,back-.09,y,y===low);
    guard(p,a+.15,b-.15,front-.17,y);
    rail(p,back+.12,front-.17,outer+(side ? -.15 : .15),y,true);
    if (y===high || !side) rail(p,side ? 2 : 3.71,front-.17,inner+(side ? .15 : -.15),y,true);
  }
  for (const x of [a+.15,b-.15]) p.box(x,low,front-.17,.39,high-low,.39,p.trim);
  return true;
}

export function sherman(b, ctx, main) {
  const {faces,streets,brush,floors:[low]}=ctx;
  const p=brush(main), edge=flightEdge(main,b);
  if (!edge || !supported(main,4.95,9.72,.23,10.4)) return;
  // Keep gallery and landing clear of sidewalks. The side flight has
  // its own clearance sweep below in the actual rotated step frame.
  for (const [left,right,depth] of [[-24.71,-13.8,7.19],[14.12,35.21,6.28],[15.19,19.4,12.44]]) {
    const [X,Y]=point(main,(left+right)/2);
    if (entryClearance({...main,X,Y},[],streets)((left-right)/2,(right-left)/2)<depth) return;
  }
  const bay=[ctx.use(40,93),ctx.use(41,62),ctx.use(42,11)];
  if (bay.some(f=>!f || !supported(f,f.width/2,f.width-.14,.1,15))) return;
  const a=point(bay[0],0), end=point(bay[2],bay[2].width);
  const w=Math.hypot(end[0]-a[0],end[1]-a[1]);
  if (w<8.2 || w>9.3) return;
  const chord={X:a[0],Y:a[1],u:(end[1]-a[1])/w,v:(a[0]-end[0])/w,width:w,reg:main.reg};
  const shell=openWalls(faces,new Map(bay.map(f=>[f.reg,14.48])));
  backing(shell,chord,0,w,0,0,14.49);
  for (const [i,f] of bay.entries()) {
    // Trim and sash must use the retained triangles. A board on the
    // original lower face would dangle across the recessed front door.
    ctx.walls[40+i].tris=shell.filter(t=>t[2]===f.reg);
    const cap=[a,point(f,0),point(f,f.width)];
    if (f!==bay[0]) ctx.caps.push(cap.reverse().map(x=>[...x,14.475]));
  }
  const q=brush(chord);
  door(q,3.23,low,0,3.67,p.accent,"french");
  for (const x of [.68,5.78]) sconce(q,x,low+6.31,0);
  q.box(w/2,14.14,.09,w+.025,.35,.39,p.trim);
  if (!galleries(ctx,main,29,5.48,-24.71,-13.8,7.14,false) ||
      !galleries(ctx,main,1,2.63,24.39,35.21,6.21,true)) return;
  // The main landing is continuous with the right-hand ground gallery.
  floor(p,14.16,24.39,6.21,2,low,true);
  floor(p,15.38,19.32,12.41,6.2,low,true);
  if (p.fine) {
    const [X,Y]=point(main,15.36,6.23);
    const side=brush({X,Y,u:main.v,v:-main.u});
    latticework(side,.04,6.16,.08,low-.43,.01);
  }
  guard(p,19.39,24.45,6.04,low);
  rail(p,3.06,6.04,14.33,low,true);
  rail(p,6.04,12.26,15.54,low,true);
  guard(p,15.54,19.1,12.26,low);
  rail(p,6.04,8.04,19.18,low,true);
  const {frame,run}=edge, x=frame.width/2, width=frame.width-.45;
  const clear=entryClearance({...frame,top:low+3.31},shell,streets)(.09,frame.width-.09);
  if (clear<run) return;
  const flight=stairs(brush(frame),x,width,0,low,run);
  if (!flight) return;
  const stair={x,width,run,flight,clear,mapped:true};

  // Short panelled dormers against the dark top storey. Their casings
  // follow the same faces and centres as the measured upper sash.
  for (const [i,angle,lights,opt] of ctx.seen) {
    if (!opt?.out) continue;
    const face=ctx.use(i,angle), base=face?.reg.lo;
    if (!face) return;
    const q=brush(face);
    for (const [x,y,w,h] of lights) {
      const width=w+1.09, top=y+h+.67, depth=opt.out;
      if (!supported(face,x,width+.15,base+.08,top+.32)) return;
      q.box(x,base,depth/2-.01,width,top-base,depth+.03,p.trim);
      q.box(x,top-.22,depth/2+.06,width+.26,.23,depth+.39,p.trim);
      q.box(x,top+.01,depth/2+.05,width+.34,.09,depth+.48,0x524f51);
      q.box(x,base+.12,depth+.087,width+.11,.24,.27,p.trim);
      for (const s of [-1,1]) q.box(x+s*(w/2+.31),base,depth,width-w-.74,top-base,.25,p.trim);
      q.box(x,base+.69,depth+.037,w,y-base-1.22,.08,0xdad6cd);
    }
  }

  // The low garage and its slate hood are under the stair window.
  const center=main.width/2, wDoor=main.width-.97;
  p.box(center,-.12,.137,wDoor+.58,6.48,.33,p.trim);
  p.box(center,-.1,.316,wDoor,6.19,.08,0x918e85);
  for (let i=0;i<12;i++) p.box(center,i*.503,.376,wDoor-.14,.47,.08,0xd6d2c7);
  p.box(center,6.11,1.14,wDoor+.78,.3,2.44,p.trim);
  p.box(center,7.41,1.11,wDoor+.8,.24,2.45,0x323944,0,-1.06);
  return {shell,frame,stair};
}
