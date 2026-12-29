// Unit 3 on the September 2011 PB-264 sheets. The estimated openings
// follow A401 on the matching walls of the later City and laser surveys.
// A301 puts the door behind a covered stair turning toward the court.
import { entryClearance } from "../entry.js";
import { stairRun } from "./entrance.mjs";
import { point, supported } from "./frame.mjs";
import { door, stairs } from "./joinery.mjs";
import { at, sash } from "./circle.mjs";
import { edge, eave } from "./circle-trim.mjs";
import { ridge, valley, cross, main, wing, dormer, low, bay, corners, lip, entryTop } from "./cottage-shell.mjs";

function corner(ctx,front,side) {
  const p=ctx.brush(front), base=ctx.floors[0];
  const x=at(front,27.6,52.31);
  if (!supported(front,x,3.6,base,base+7.39)) return;
  door(p,x,base,-.069,3.55,p.accent,false);
  const run=2.89, land=front.width-run, depth=4.17;
  p.box(land/2,-.64,depth/2,land,base+.56,depth,0xb7afa3);
  p.box(land/2,base-.123,depth/2,land+.06,.128,depth+.105,0xa1998d);
  p.box(front.width/2,entryTop-.129,depth/2,front.width,.133,depth,0xdccfbb);
  p.box(front.width/2,entryTop-.18,depth-.033,front.width+.15,.39,.293,p.trim);
  for (const a of [.16,front.width-.16]) {
    const bottom=a<1 ? base : -.73;
    p.box(a,bottom,depth-.16,.34,entryTop-bottom,.34,p.trim);
    p.box(a,bottom,depth-.16,.45,1.42,.45,p.trim);
    if (p.fine) p.box(a,entryTop-.43,depth-.16,.448,.21,.448,p.trim);
  }
  // Run back from the open south edge so the bottom step ends at
  // that edge. Keep the flight and its ground query in this frame.
  const [X,Y]=point(side,0,-run);
  const frame={...side,X,Y,width:depth};
  const width=3.52,center=2.26;
  const clear=entryClearance({...frame,top:7.46},ctx.faces,ctx.streets)
    (center-width/2-.03,center+width/2+.03);
  if (clear<run) return;
  const q=ctx.brush(frame);
  const flight=stairs(q,center,width,0,base,run,q.trim,false,[]);
  if (flight) return {frame,stair:{x:center,width,run,clear,base,flight}};
}

function northStep(b,ctx,frame) {
  const x=at(frame,2.72,64.29), p=ctx.brush(frame), base=1.61;
  const stair=stairRun(b,frame,ctx.faces,ctx.streets,[x,3.66,1.52]);
  if (Math.abs(stair.x-x)>.22 || stair.run<1.1 || !supported(frame,x,3.44,base,base+7.4)) return;
  stair.base=base;
  stair.flight=stairs(p,stair.x,stair.width,0,base,stair.run,p.trim,false,[]);
  if (!stair.flight) return;
  door(p,x,base,-.068,3.37,0x77685a,false);
  return {frame,stair};
}

function boards(ctx) {
  const h=main(47.48);
  eave(edge(ctx,2.07,47.48,34.94,47.48),h,h,.74,.371);
  for (const x of [2.07,34.94]) {
    const a=x===2.07 ? ridge : 47.48, b=x===2.07 ? 47.48 : ridge;
    eave(edge(ctx,x,a,x,b),main(a),main(b),.72,.381);
    const s=x===2.07 ? 8.42 : x, y=valley(s);
    const u=x===2.07 ? y : ridge, v=x===2.07 ? ridge : y;
    eave(edge(ctx,x,u,x,v),main(u),main(v),.72,.381);
    const pen=x===2.07 ? edge(ctx,s,80.72,s,y) : edge(ctx,s,y,s,80.72);
    eave(pen,wing(s),wing(s),.76,.369);
    const from=Math.max(s,cross), to=Math.min(s,cross);
    eave(edge(ctx,from,80.72,to,80.72),wing(from),wing(to),.88,.381);
  }
  const end=valley(8.42), back=main(end);
  eave(edge(ctx,8.42,end,2.07,end),back,back,.51,.358);
  const d=dormer(34.11);
  eave(edge(ctx,34.11,65.13,34.11,76.03),d,d,.62,.287);
  eave(edge(ctx,21.92,65.13,34.11,65.13),dormer(21.92),d,.54,.287);
  eave(edge(ctx,34.11,76.03,21.92,76.03),d,dormer(21.92),.54,.287);
  eave(edge(ctx,34.91,83.91,14.83,83.91),low(83.91),low(83.91),.74,.32);
  for (const x of [14.83,34.91]) {
    const a=x===14.83 ? 83.91 : 79.89, b=x===14.83 ? 79.89 : 83.91;
    eave(edge(ctx,x,a,x,b),low(a),low(b),.6,.31);
  }
  for (let i=1;i<lip.length;i++) {
    const [x,y]=lip[i],[u,v]=lip[i-1];
    eave(edge(ctx,x,y,u,v),bay(x),bay(u),.57,.34);
  }
  const front=edge(ctx,2.72,48.14,34.4,48.14);
  front.box(front.w/2,h-.854,.062,front.w,.587,.185,front.trim);
  front.box(11.205,.977,.071,22.41,.253,.228,front.trim);
  for (const x of [22.29,front.w-.165]) {
    const top=x>30 ? entryTop : .07;
    front.box(x,top,.076,.33,h-.47-top,.206,front.trim);
  }
  for (const [x,y,dx,dy,top] of [
    [2.72,48.14,1,1,13.29],[2.72,68.11,1,-1,13.4],
    [9.15,79.89,1,-1,13.4],[34.4,79.89,-1,-1,13.21],
    [15.3,83.25,1,-1,8.43],[34.4,83.25,-1,-1,8.43],
  ]) {
    const p=edge(ctx,x,y,x+1,y);
    p.box(dx*.137,-.03,-dy*.035,.388,top,.154,p.trim);
    p.box(dx*.035,-.03,-dy*.137,.154,top,.388,p.trim);
  }
}

export function cottage(b,ctx,mainFace) {
  if (Math.abs(mainFace.width-31.68)>.01 || ctx.walls.length!==16) return;
  const {use,bearing}=ctx;
  const side=use(1,bearing-90),entry=use(3),north=use(4,bearing+90);
  const upper=use(6,bearing-90),other=use(9,bearing+90);
  const back=use(10,bearing+180),rear=use(12,bearing+180);
  if (!side || !entry || !north || !upper || !other || !back || !rear) return;
  const path=corner(ctx,entry,side);
  if (!path) return;
  // Fence 10449 returns to this wall at x=21.81. Keep the second
  // estimated pair, including its entire casing, clear of the post.
  for (const [x,w] of [[7.87,6.74],[17.86,6.23]])
    if (!sash(ctx,mainFace,at(mainFace,x,48.14),3.03,w,5.96,2,"plain")) return;
  if (!sash(ctx,side,at(side,34.4,61.27),5.61,2.73,2.47,1,"picture")) return;
  for (const y of [68.24,77.13])
    if (!sash(ctx,side,at(side,34.4,y),3.72,2.96,4.41,1,"plain")) return;
  if (!sash(ctx,upper,at(upper,33.57,70.64),15.73,2.71,2.08,1,"picture") ||
      !sash(ctx,other,at(other,9.15,73.67),3.18,5.92,5.33,2,"plain") ||
      !sash(ctx,back,at(back,cross,79.89),11.88,6.09,4.93,2,"plain") ||
      !sash(ctx,back,at(back,11.86,79.89),3.46,2.95,4.57,1,"plain") ||
      !sash(ctx,rear,at(rear,30.14,83.25),5.46,2.81,2.48,1,"picture")) return;
  const second=northStep(b,ctx,north);
  if (!second) return;
  for (let j=0;j<3;j++) {
    const [x,y]=corners[j],[x2,y2]=corners[j+1];
    const angle=bearing+90+Math.atan2(x2-x,y2-y)*180/Math.PI;
    const f=use(13+j,angle);
    if (!f || !sash(ctx,f,f.width/2,2.84,j===1 ? 5.98 : 1.98,6.63,j===1 ? 2 : 1,"plain")) return;
    const p=ctx.brush(f);
    for (const a of [.17,f.width-.17]) p.box(a,1.13,.055,.345,9.42,.189,p.trim);
    p.box(f.width/2,1.13,.078,f.width+.04,.45,.219,p.trim);
    p.box(f.width/2,9.89,.064,f.width+.04,.683,.204,p.trim);
  }
  boards(ctx);
  return {...path,shell:ctx.faces,entrances:[path,second],caps:[],finishes:ctx.finishes,relief:[]};
}
