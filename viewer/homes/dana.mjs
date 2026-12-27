// 39–41 Dana, two frames in CHC 10334. The court and south walls
// have separate levels of glazing. Preserve the short return of the
// garden wing and the existing slope under the car bays.
import { HOME } from "../rooms.js";
import { visibleRuns } from "../perimeters.js";
import { local, supported } from "./frame.mjs";
import { pathHeight } from "./grade.mjs";
import { windowGroup, rail } from "./joinery.mjs";

const snow=0xf7f4f0, shade=0x88765f, joint=0xc6cac4;

// Only dress the portions facing the sidewalk. Keep the mapped return
// into the garden, the hedge gap, and every post of the City perimeter.
// The front caps in the two photographs are close to level despite the
// falling ground. Heights below are relative to the path at the jamb.
const runs=[
  [3234, [7946,-22756,8055,-22537,8030,-22525,8004,-22447,8050,-22354]],
  [3292, [8260,-22113,8238,-22159,8220,-22150,8145,-22158,8137,-22190]],
];

export function screenLines(f,perimeters) {
  if (!perimeters) return;
  const found=[...visibleRuns(perimeters,f.X,f.Y,82)];
  for (const [id,pts] of runs) {
    if (!found.some(([, , , ,key,kind,,line])=>key===id && kind==="FENCE" &&
        pts.every((c,i)=>line.at(i-pts.length)===c))) return;
  }
  const [x,z]=local(f,805,-2235.4);
  if (Math.abs(x-35.3)>.05 || Math.abs(z-4.26)>.05) return;
  return runs;
}

function screens(ctx,f) {
  const lines=screenLines(f,ctx.streets?.perimeters);
  if (!lines) return;
  for (const [id,line] of lines) {
    const first=id===3234;
    const [j,k]=local(f,line.at(-2)/10,line.at(-1)/10);
    const top=(ctx.brush(f).ground?.(j,k)??pathHeight)+(first ? 5.57 : 5.65);
    for (let i=0;i<line.length-2;i+=2) {
      const X=line[i]/10, Y=line[i+1]/10;
      const dx=line[i+2]/10-X, dy=line[i+3]/10-Y, w=Math.hypot(dx,dy);
      const p=ctx.brush({X,Y,u:dy/w,v:-dx/w}), {box,ground}=p;
      const end=i===line.length-4;
      const base=Math.min(ground?.(0,0)??0,ground?.(w,0)??0)-.48;
      const cap=top+(i===0 ? .29 : 0);
      box(w/2,base,0,w,cap-base-.21,.452,0xc8ae91);
      box(w/2,cap-.29,0,w,.29,.525,snow);
      for (const at of end ? [0,w] : [0]) box(at,base,0,.46,cap-base+.04,.545,snow);
      if (p.fine) {
        const count=Math.round(w/1.05);
        for (let t=1;t<count;t++) {
          box(w*t/count,base,first ? .228 : -.228,.024,cap-base-.29,.021,0x9f846c);
        }
      }
      if (!end || !first) continue;
      // The arch stands at the end of the existing fence. It frames
      // a garden passage, with no wall or door across the driveway.
      const radius=1.865, spring=top-.12;
      box(w+2*radius,base,0,.46,top-base+.04,.54,snow);
      const steps=p.fine ? 24 : 12;
      for (let t=0;t<steps;t++) {
        const angle=(t+.5)*Math.PI/steps;
        p.radial(w+radius*(1+Math.cos(angle)),spring+radius*Math.sin(angle),0,
          .36,2*(radius+.18)*Math.tan(Math.PI/(2*steps))+.009,.427,angle,snow);
      }
      for (const x of [w,w+2*radius]) box(x,spring-.12,0,.55,.16,.614,snow);
    }
  }
}

function blocks(p,x,y,w,h) {
  const {box,glass}=p;
  box(x,y,.141,w,h,.287,snow);
  const span=w-.24, tall=h-.25;
  glass(x,y+.125,.301,span,tall,0x709096,[5,h+1,x+p.row%147,HOME],[0,h/2,span,tall]);
  if (!p.fine) return;
  // Continuous mortar grid rather than a room for every glass unit.
  for (const s of [-1,1]) box(x+s*span/6,y+.12,.328,.054,tall,.072,joint);
  const n=Math.round(tall/(span/3));
  for (let j=1;j<n;j++) box(x,y+.12+tall*j/n,.328,span,.042,.07,joint);
}

function balcony(p,x,bottom,width) {
  const left=x-width/2, right=x+width/2;
  p.box(x,bottom-.21,.442,width+.21,.258,.937,snow);
  for (const at of [left,right]) {
    p.box(at,bottom,.71,.193,3.08,.257,snow);
    p.box(at,bottom+2.94,.422,.179,.155,.725,snow);
  }
  rail(p,left,right,.738,bottom,false,snow,3.09);
}

export function dana(ctx,f,{axis,project,belt,columns}) {
  const north=ctx.use(10,26), court=ctx.use(5), south=ctx.use(8,206);
  if (!north || !court || !south || columns.length!==4 ||
      !(project>.5 && project<1.16 && belt>8.9 && belt<9.19) ||
      Math.abs(f.width-36.79)>.05 || Math.abs(f.reg.cut-26.66)>.06 ||
      Math.abs(north.width-43.55)>.04 || Math.abs(court.width-22.75)>.05 ||
      Math.abs(south.width-80.09)>.06 || !supported(f,axis,10.73,17.35,26.56)) return;
  for (const face of [f,north,court,south]) {
    const {box}=ctx.brush(face), w=face.width;
    // The rear projection interrupts the first belt but not the frieze.
    const at=face===south ? 16.45 : 0;
    if (!supported(face,w/2,w-.16,23.8,26.45)) return;
    box(w/2,23.93,.045,w,2.615,.114,snow);
    box(w/2,26.36,.43,w+.68,.303,1.04,snow);
    box(w/2,26.44,.993,w+1.62,.25,.193,joint);
    box((w+at)/2,belt-.572,.115,w-at,.974,.271,snow);
    for (const x of [at+.218,w-.218]) box(x,-.53,.091,.43,26.95,.217,snow);
  }
  const p=ctx.brush(f), {box}=p;
  blocks(p,11.19,9.81,2.45,9.41);
  blocks(p,27.02,9.78,2.26,9.31);

  // The window axes in the two photographs meet about eleven inches
  // in front of the siding. The seat, reveals and segmental cap project
  // with the glazing. Neither stair strip uses this projection.
  box(axis,17.47,project/2,10.36,6.94,project+.07,snow);
  box(axis,17.36,project*.55,10.54,.22,project+.29,joint);
  p.disk(axis,21.87,project+.062,10.34,4.61,snow);
  if (!windowGroup(p,axis,17.85,8.89,3,{sill:0,h:6.17,z:project,pattern:"picture"})) return;
  const q=ctx.brush(north);
  for (const [x,w] of [[11.45,5.48],[21.04,5.71],[36.66,6.46]]) balcony(q,x,belt+.35,w);
  balcony(ctx.brush(court),17.43,belt+.35,5.77);
  for (const [x,w] of [[20.41,6.66],[45.69,8.22],[70.31,8.27]])
    balcony(ctx.brush(south),x,belt+.35,w);

  // The access lane slopes below Walk's seat. Follow it individually
  // at each pier. Only the visible panels are drawn under the balcony.
  for (const [i,x] of columns.entries()) {
    const foot=(q.ground?.(x,0)??0)-.31;
    if (x<.34 || x>north.width-.34 || (i && x-columns[i-1]<6.85)) return;
    q.box(x,foot,.19,.512,belt-foot-.39,.46,snow);
    q.box(x,foot,.195,.626,1.03,.51,shade);
    if (!i) continue;
    const c=(columns[i-1]+x)/2, w=x-columns[i-1]-.56;
    q.box(c,-1.82,.054,w,belt+1.32,.144,shade);
    q.box(c,-1.51,.13,w-.23,belt+.85,.093,0xad9075);
    if (p.fine) for (let j=1;j<=4;j++) q.box(c,belt-.73-j*1.91,.18,w-.21,.062,.055,shade);
  }
  screens(ctx,f);
  return {frame:f,shell:ctx.faces};
}
