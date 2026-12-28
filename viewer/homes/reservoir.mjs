// 29 Reservoir St. CHC 196796 shows a continuous porch between
// entrances on two different wall lines. The stair polygons project
// onto separate parts of the porch edge, 12 feet apart in depth.
import { local, point, openWalls, backing } from "./frame.mjs";
import { stairRun } from "./entrance.mjs";
import { betweenPosts } from "./porch.mjs";
import { door, stairs, windowGroup } from "./joinery.mjs";
import { HOME } from "../rooms.js";

const dark=0x22293d;
function floor(p,a,b,depth,y,top) {
  const x=(a+b)/2, w=b-a;
  p.box(x,-.16,-depth/2,w,y-.21,depth,dark);
  p.box(x,y-.37,-depth/2,w,.26,depth,0x394155);
  p.box(x,y-.112,-depth/2,w,.112,depth,0x6f7280);
  p.box(x,top-.156,-depth/2,w,.15,depth,p.trim);
}

// The leftmost steps meet single posts. The two broad pedestals
// on the projecting front each carry a pair of square columns.
function post(p,x,y,h,paired) {
  const w=paired ? 1.98 : 1, c=p.trim;
  p.box(x,y,-.58,w,3.08,1.13,c);
  p.box(x,y,-.58,w+.16,.31,1.24,c);
  p.box(x,y+2.99,-.58,w+.25,.21,1.31,c);
  for (const dx of paired ? [-.507,.507] : [0]) {
    p.box(x+dx,y+3.2,-.56,.645,h-y-3.28,.645,c);
    p.box(x+dx,h-.46,-.56,.83,.46,.83,c);
    if (p.fine) p.box(x+dx,y+.59,.008,.536,1.99,.073,0xe3deda);
  }
}

function doubleDoor(p,x,y) {
  const w=5.41, trim=p.trim;
  p.box(x,y,.088,w+.71,8.61,.28,trim);
  p.box(x,y,.232,w,8.35,.13,0x111824);
  for (const sign of [-1,1]) {
    const a=x+sign*w/4;
    p.box(a,y+.08,.291,w/2-.065,8.12,.107,p.accent);
    p.glass(a,y+4.52,.371,1.44,3.4,0x364451,[9.3,9.2,p.row%997,HOME],
      [sign*w/4,6.22,1.44,3.4]);
    if (p.fine) {
      for (const t of [.43,2.23]) p.box(a,y+t,.369,1.71,1.36,.066,0x303853);
      p.box(a-sign*.984,y+3.3,.42,.104,.77,.144,0xb4945e);
    }
  }
}

function balusters(p,w,y) {
  p.box(w/2,y+.26,-.38,w,.27,.39,p.trim);
  p.box(w/2,y+2.93,-.38,w,.22,.48,p.trim);
  for (let i=1; i<=6; i++) {
    const x=w*i/7;
    p.shaft(x,y+.5,-.38,.346,2.46,p.trim);
    if (p.fine) {
      p.shaft(x,y+.96,-.38,.566,.671,p.trim);
      p.shaft(x,y+1.65,-.38,.412,.21,p.trim);
    }
  }
}

function pediment(p,x,y) {
  p.box(x,y,.224,5.73,.285,.562,p.trim);
  for (const sign of [-1,1]) {
    p.box(x+sign*1.44,y+.744,.263,2.99,.197,.63,p.trim,-sign*.367);
    p.box(x+sign*1.44,y+.913,.263,3.06,.106,.692,0x858483,-sign*.367);
  }
  for (let i=-9; i<=9; i++)
    p.box(x+i*.28,y+.242,.19,.284,1.15-Math.abs(i)*.108,.283,p.trim);
}

function cornice(p,w,pairs) {
  p.box(w/2,24.93,.154,w+.21,.74,.49,p.trim);
  p.box(w/2,25.55,.46,w+.42,.18,1.05,p.trim);
  if (p.fine) for (const x of pairs) for (const dx of [-.56,.56]) {
    p.box(x+dx,24.34,.371,.358,1.17,.517,p.trim);
    p.box(x+dx,24.56,.567,.472,.226,.637,p.trim);
    p.box(x+dx,24.99,.668,.364,.39,.49,p.trim,0,1.26);
  }
}

export function reservoir(b,ctx,main,spec) {
  const { faces, streets, brush, use, floors }=ctx;
  if (spec.face!==43) return;
  const left=use(39), link=use(41), front=use(43);
  const leftBack=use(45), rear=use(46), corner=use(47,173);
  const edge=[use(38,173),left,use(40,173),link,use(42,173),front,use(44,353)];
  const back=[leftBack,rear,corner,main];
  if ([...edge,...back].some(f=>!f)) return;
  const meet=(a,b)=>Math.hypot(...local(b,...point(a,a.width)))<.055;
  for (const run of [edge,back]) for (let i=1;i<run.length;i++) if (!meet(run[i-1],run[i])) return;
  if (Math.hypot(...local(leftBack,edge[0].X,edge[0].Y))>.05) return;
  const [end,off]=local(main,...point(edge.at(-1),edge.at(-1).width));
  if (Math.abs(end-16.47)>.055 || Math.abs(off)>.05) return;
  const top=front.reg.cut, y=floors[0];
  if (Math.abs(top-14.984)>.03 || Math.abs(front.width-15.36)>.04 ||
      edge.some(f=>Math.abs(f.reg.cut-top)>.03 || f.reg.lo>.1)) return;

  // Keep the City roof. Complete the two missing lower walls and
  // their return directly under the upper storey, following its jog.
  const shell=openWalls(faces,new Map(edge.map(f=>[f.reg,Infinity])));
  for (const f of [rear,corner]) backing(shell,f,0,f.width,0,0,top);
  backing(shell,main,0,end,0,0,top);
  const stair=stairRun(b,front,shell,streets,spec.steps,0,10);
  const second=stairRun(b,left,shell,streets,spec.left);
  if (!stair.mapped || !second.mapped ||
      !betweenPosts(stair,{posts:[1.29,14.19],post:2.27},front.width) ||
      !betweenPosts(second,{posts:[.61,6.72],post:1.32},left.width)) return;

  const p=brush(front), q=brush(left), l=brush(link);
  stair.flight=stairs(p,stair.x,stair.width,0,y,stair.run,dark,false,[]);
  second.flight=stairs(q,second.x,second.width,0,y,second.run,dark,false,[]);
  if (!stair.flight || !second.flight) return;
  const [split,deep]=local(link,main.X,main.Y);
  if (!(split>5 && split<link.width && deep<0)) return;
  floor(q,0,left.width,edge[0].width,y,top);
  floor(l,0,split,edge[2].width+edge[0].width,y,top);
  floor(l,split,link.width,-deep,y,top);
  floor(p,0,front.width,edge[6].width,y,top);
  for (const f of edge) {
    const {box,trim}=brush(f), w=f.width;
    box(w/2,top-1.39,-.43,w,1.324,.91,trim);
    box(w/2,top-.58,.035,w+.22,.217,.494,trim);
    box(w/2,top-.32,.081,w+.25,.319,.713,trim);
    box(w/2,y-.33,.041,w,.328,.117,dark);
  }
  post(p,1.29,y,top-1.34,true);
  post(p,14.19,y,top-1.34,true);
  post(q,.61,y,top-1.34,false);
  post(q,6.72,y,top-1.34,false);
  post(q,17.6,y,top-1.34,false);
  post(l,.67,y,top-1.34,false);
  balusters(l,link.width,y);
  door(brush(leftBack),3.94,y,0,3.53,dark,"french");
  door(brush(rear),2.72,y,0,3.53,dark,"french");
  const r=brush(main);
  doubleDoor(r,11.34,y);
  if (!windowGroup(brush(rear),14.13,y,3.51,1,{sill:3.88,h:5.72}) ||
      !windowGroup(r,4.52,y,3.61,1,{sill:3.97,h:5.96})) return;
  for (const x of [19.92,31.08]) pediment(r,x,13.88);
  cornice(r,main.width,[1.29,13.91,25.56,35.75]);
  cornice(brush(rear),rear.width,[1.36,10.49,15.83]);
  return {shell,stair,frame:front,second,secondFrame:left};
}
