// 47 Bishop Allen Drive. The gray projections turn the corner under
// the top storey. All dimensions use the City's original wall frame.
import { HOME } from "../rooms.js";
import { gateOpenings } from "../neighborhood-gates.mjs";
import { local, point, supported } from "./frame.mjs";
import { stairRun } from "./entrance.mjs";
import { stairs } from "./joinery.mjs";

const gray=0x54585c, cap=0x34383e, stone=0xaaa5a0;

// The survey runs through the lobby approach shown in CHC 246654.
// Keep the returns and both ends of the long section. The same 8.55 ft
// gap must clear the full width of the walk, including the end posts.
export const unionGate=gateOpenings(new Set([15473]),[{
  row:15473, id:13908, segment:3, from:.333, to:.442,
  path:[32988,-48827,32918,-48923,32845,-48863,32536,-48619,31913,-48143],
}]);

// A dark rail below the main pane. The widest windows split into
// unequal lights, with their narrow panel toward the middle of the wall.
export function fixedLight(p,x,y,w,h,count,z=0) {
  const {box,glass}=p;
  if (count>2 || count<1 || w/count<1.62 || h<3.72) return false;
  const low=Math.min(1.67,h*.236), seam=.141;
  const room=[w+3.5,10,p.row%991+x+1.77*y,HOME];
  box(x,y,z+.043,w,h,.166,cap);
  box(x,y-.103,z+.133,w+.06,.145,.324,gray);
  const span=w-.32-(count-1)*seam;
  const first=count===1 ? span : span*(w<6 ? .54 : x<8 ? .64 : .36);
  let left=-w/2+.16;
  for (let j=0;j<count;j++) {
    const width=j ? span-first : first, dx=left+width/2;
    if (j) box(x+left-seam/2,y+.051,z+.151,seam,h-.09,.13,p.sash);
    for (const [sill,height] of [[.16,low-.23],[low+.073,h-low-.25]])
      glass(x+dx,y+sill,z+.162,width,height,0x506369,room,[dx,sill+height/2+.78,width,height]);
    left+=width+seam;
  }
  box(x,y+low-.071,z+.16,w-.14,.145,.128,p.sash);
  if (p.fine) for (const s of [-1,1]) box(x+s*(w/2-.085),y,z+.157,.102,h,.11,gray);
  return true;
}

function corner(p,f,x,w,low,high,z) {
  if (x-w/2<-.62 || x+w/2>f.width+.62 || !supported(f,
    Math.max(.11,Math.min(f.width-.11,x)),.17,low,high)) return false;
  p.box(x,low,z/2,w,high-low,z+.054,gray);
  for (const h of [low,20.81,high]) p.box(x,h-.083,z/2,w+.019,.089,z+.119,cap);
  return true;
}

export function unionHouse(b,ctx,main,{left,right,depth}) {
  if (Math.abs(main.width-9.42)>.08 || Math.abs(depth-4.36)>.09) return;
  const cheek=ctx.use(left,128), opposite=ctx.use(right,309);
  if (!cheek || !opposite) return;
  // Look at both ends. The two projecting blocks are not parallel.
  for (const [f,x] of [[cheek,0],[opposite,main.width]]) {
    const [[a,t],[u,v]]=[local(main,f.X,f.Y),local(main,...point(f,f.width))].sort((p,q)=>p[1]-q[1]);
    if (Math.abs(a-x)>.26 || Math.abs(u-x)>.21 || t>0 || Math.abs(v-depth)>.31) return;
  }
  const {brush,faces,streets}=ctx, p=brush(main), base=ctx.floors[0];
  const x=main.width/2;
  if (!supported(main,x,main.width-.25,base,10.3)) return;
  const [X,Y]=point(main,0,depth);
  const frame={...main,X,Y}, seat=brush(frame);
  const stair=stairRun(b,frame,faces,streets,[x,7.58,1.14]);
  if (stair.width<6.8 || stair.run<.75) return;
  stair.flight=stairs({...seat,riser:0x766b66,tread:stone},stair.x,stair.width,0,base,stair.run,cap,false,[]);
  if (!stair.flight) return;
  const w=main.width;
  p.box(x,-.24,depth/2,w-.06,base+.23,depth+.027,stone);
  p.box(x,base,depth/2,w-.05,8.63,depth-.13,0x28282c);
  p.box(x,base+8.49,depth/2,w+.02,.59,depth+.31,cap);
  seat.box(x,9.82,.83,w+.57,.6,2.04,gray);
  seat.box(x,10.29,.83,w+.71,.119,2.32,0x8a8784);
  const lobby=[11,10,p.row%997,HOME];
  // The entry has a red surround, one leaf and a fixed side light.
  for (const [a,width] of [[2.69,3.59],[6.63,3.51]]) {
    seat.box(a,base,.017,width+.29,8.51,.172,a<x ? 0x7b3c30 : cap);
    seat.glass(a,base+.31,.125,width-.34,7.81,0x2f4046,lobby,[a-x,4.215,width-.34,7.81]);
    seat.box(a,base+6.9,.147,width-.09,.147,.093,cap);
  }
  seat.box(x-.61,base+2.14,.215,.095,2.41,.16,0xbdbabb);

  // The stone base is scored at the joints, including the returns.
  for (const [id,az] of [[19,218],[15,219],[7,219],[8,128],[16,128],[20,128],[14,309],[6,309],[60,219]]) {
    const f=ctx.use(id,az);
    if (!f) return;
    const q=brush(f), length=f.width;
    q.box(length/2,-.082,.014,length-.019,10.46,.096,stone);
    for (let y=1.81;y<10.3;y+=1.63) q.box(length/2,y,.07,length,.08,.061,0x615b5a);
    q.box(length/2,10.26,.089,length+.12,.44,.26,0xd1cdc8);
    const h=f.reg.cut;
    q.box(length/2,h-1.23,.088,length+.13,1.25,.25,0x555455);
    q.box(length/2,h-.29,.182,length+.22,.31,.43,cap);
  }
  for (const [id,az,c,width,y,h] of [
    [19,218,3.91,7.62,11.39,29.93],
    [15,219,16.68,8.18,11.42,29.74],[16,128,1.48,4.01,11.42,29.74],
    [7,219,17.14,8.32,11.16,29.84],[8,128,1.71,4.47,11.16,29.84],
  ]) {
    const f=ctx.use(id,az);
    if (!f || !corner(brush(f),f,c,width,y,h,.53)) return;
  }
  return {frame,shell:faces,stair,
    walk:{x:stair.x,width:stair.width,run:stair.run,verge:1.65,gate:unionGate,concrete:true}};
}
