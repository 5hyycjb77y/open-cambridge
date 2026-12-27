// Thin aluminum frames, sliding lights and the taller, continuous
// glazing of a common stairwell. All dimensions are in wall feet.
import { HOME } from "../rooms.js";
import { backing, local, openWalls, point, supported } from "./frame.mjs";
import { pathHeight } from "./grade.mjs";

const shadow=0x352926, metal=0xabb1ae, blue=0x475963;

export function slider(p,x,y,w,h,count) {
  if (h<1.8 || w/count<1.26 || ![1,2,3].includes(count)) return false;
  const {box,glass}=p;
  box(x,y,.035,w,h,.134,shadow);
  box(x,y+.084,.102,w-.17,h-.158,.091,p.sash);
  box(x,y-.153,.138,w+.19,.172,.41,0xc5baab);
  if (p.fine) {
    box(x,y-.249,.08,w-.02,.101,.212,shadow);
    box(x,y+h-.04,.085,w+.123,.092,.236,0x59332d);
  }
  const inner=w-.33, light=h-.355, room=[w+3,9,p.row%997+1.9*x+y*2.1,HOME];
  let edge=-inner/2;
  for (let j=0;j<count;j++) {
    const width=count===3 ? (inner-.22)*(j===1 ? .52 : .24) : (inner-.11*(count-1))/count;
    const dx=edge+width/2;
    glass(x+dx,y+.178,.165+.03*(j%2),width,light,0x425561,room,[dx,2.56+light/2,width,light]);
    if (j) box(x+edge-.055,y+.107,.198,.112,h-.187,.096,p.sash);
    edge+=width+.11;
  }
  return true;
}

// 329 Harvard. The metal awning is already in the mesh but its three
// outside walls run all the way to grade. Verify the sides against the
// opening and the City porch polygon before removing any triangles.
function canopy(b,ctx,main,ids,x) {
  const [i,j,k]=ids, front=ctx.use(i), left=ctx.use(j,ctx.bearing+90), right=ctx.use(k,ctx.bearing-90);
  if (!front || !left || !right || new Set([front,left,right,main].map(f=>f.reg)).size!==4) return;
  const [l,d]=local(main,front.X,front.Y), [r,t]=local(main,...point(front,front.width));
  const w=r-l, h=front.reg.cut, c=(l+r)/2;
  if (Math.abs(w-13.79)>.1 || Math.abs(d-8.44)>.1 || Math.abs(t-d)>.08 ||
      h<6.52 || h>8.6 || Math.abs(x-c)>.46) return;
  for (const [f,edge] of [[left,l],[right,r]]) {
    const [[a,z],[u,v]]=[local(main,f.X,f.Y),local(main,...point(f,f.width))].sort((p,q)=>p[1]-q[1]);
    if (Math.hypot(a-edge,z)>.1 || Math.hypot(u-edge,v-d)>.1 ||
        Math.abs(f.reg.cut-h)>.09 || Math.abs(f.reg.lo)>.12) return;
  }
  const mapped=b.entryFeatures?.porches?.some(ring=>{
    const ends=[];
    for (let a=0;a<ring.length;a+=2) {
      const [u,v]=local(main,ring[a]/10,ring[a+1]/10);
      if (v>d-1 && v<d+.5) ends.push(u);
    }
    return ends.some(u=>Math.abs(u-l)<.8) && ends.some(u=>Math.abs(u-r)<.8);
  });
  if (!mapped) return;
  const shell=openWalls(ctx.faces,new Map([front,left,right].map(f=>[f.reg,Infinity])));
  backing(shell,main,l+.002,r-.002,0,main.reg.lo,h);
  const {box}=ctx.brush(main);
  box(c,h-.63,d/2,w+.33,.64,d+.36,blue);
  for (const y of [h-.59,h-.34,h-.09]) box(c,y,d/2,w+.51,.082,d+.51,metal);
  box(c,h-.72,d/2,w-.09,.12,d-.04,0xb7b6af);
  // The door sits at the back of the covered walk. Its lower part is
  // hidden in both views. The threshold follows the seated ground.
  return {frame:main,shell,l,r,h,d,c};
}

export function glassLobby(b,ctx,main,{hood,x,w,head,rails}) {
  const entry=canopy(b,ctx,main,hood,x);
  if (!entry || w<6.2 || w>8 || rails.at(-1)!==head ||
      !supported(main,x,w+.35,entry.h+.04,head+.25)) return;
  rails=[Math.max(rails[0],entry.h+.43),...rails.slice(1)];
  const p=ctx.brush(main), {box,glass}=p;
  const {l,r,d,c,h}=entry;
  const base=(p.ground?.(x,.25)??pathHeight)+.11;
  if (base>h-7.95 || base < -3) return;
  const room=[w+.96,9.5,p.row%881+x,HOME];
  box(x,base-.34,.21,w+.19,.341,.51,0xa49b91);
  box(x,base,.04,w,h-.63-base,.157,0x505252);
  for (const sign of [-1,1]) {
    const a=x+sign*w/4;
    glass(a,base+.42,.18,w/2-.32,6.51,0x283b42,room,[sign*w/4,3.67,w/2-.32,6.51]);
    box(a,base+7.06,.188,w/2-.16,.12,.104,metal);
    box(a-sign*(w/4-.44),base+2.58,.37,.074,1.34,.126,metal);
  }
  const top=h-.74;
  if (top>base+7.55)
    glass(x,base+7.29,.154,w-.32,top-base-7.39,0x3b4652,room,[0,8.52,w-.32,top-base-7.39]);
  for (const at of [x-w/2,x,x+w/2]) box(at,base,.175,.129,h-.68-base,.15,metal);
  box(x,rails[0]-.16,.039,w+.19,head-rails[0]+.28,.14,shadow);
  const span=w-.23;
  for (let j=1;j<rails.length;j++) {
    const y=rails[j-1], gap=rails[j]-y;
    if (gap<.65) return;
    const room=[w+1,Math.max(9,gap+.61),p.row%881+x+y,HOME];
    box(x,y-.067,.173,w,.152,.176,metal);
    let edge=-span/2;
    for (const f of [.248,.504,.248]) {
      const width=f*(span-.21), dx=edge+width/2;
      if (j===2) box(x+dx,y+.082,.13,width,gap-.15,.045,0x9aa6ac);
      else glass(x+dx,y+.082,.144,width,gap-.15,0x394954,room,[dx,1.13+gap/2,width,gap-.15]);
      edge+=width+.105;
    }
  }
  for (const offset of [-w/2,-w/4,w/4,w/2]) box(x+offset,rails[0]-.14,.201,.133,head-rails[0]+.23,.161,metal);
  box(x,head-.01,.19,w+.08,.135,.176,metal);
  // Cap the visible walls and carry the concrete along the sloping
  // sides. Stop at the lobby. Avoid a continuous sill across the door.
  for (const [i,angle] of [[21,204],[20,294],[22,114]]) {
    const f=ctx.use(i,angle);
    if (!f) return;
    const q=ctx.brush(f), a=f.width/2, top=f.reg.cut;
    q.box(a,top-1.01,.075,f.width+.12,1.012,.195,blue);
    for (const y of [top-.96,top-.55,top-.15]) q.box(a,y,.125,f.width+.35,.146,.238,metal);
    for (const [s,e] of i===21 ? [[0,l],[r,f.width]] : [[0,f.width]])
      q.box((s+e)/2,-.09,.035,e-s,1.12,.096,0xa4978b);
  }
  // Grilles in the inner bays are set below the pale stone sills.
  for (const [a,y] of [[18.72,26.21],[40.48,26.29],[18.63,17.66],[40.39,17.62],[18.56,8.83],[40.34,8.91]]) {
    box(a,y-1.65,.068,2.37,1.31,.149,0x4a302d);
    for (let k=0;k<(p.fine ? 5 : 2);k++)
      box(a,y-1.55+k*(p.fine ? .226 : .81),.156,2.23,.095,.082,0x946359);
  }
  // The back edge of the Harvard Street sidewalk is 1.23–1.37 feet
  // beyond this lot. The offline check also tests this strip against
  // every other parcel on the block.
  return {...entry,walk:{x,run:.18,width:8.06,verge:1.42}};
}
