// The Bolton Street pair. The two site IDs have separate court entrances.
// Local feet, viewed from the street for the bays and from the drive for
// the galleries. The east house has a taller, wider City roof envelope.
import { HOME } from "../rooms.js";
import { backing, local, openWalls, point, supported } from "./frame.mjs";

const ivory=0xf4e4bd, cap=0xf9ecca, sill=0xcdbc98, blue=0x344251;
const white=0xf6f3e4, bronze=0x675646, stone=0x96897a;

function canopy(p,x,y,z,w) {
  const {box}=p;
  box(x,y,z+.44,w+.23,.19,1.17,ivory);
  box(x,y+.18,z+.47,w+.43,.093,1.3,cap);
  if (p.fine) for (let i=0;i<5;i++) {
    const a=x+(i-2)*(w-.62)/4;
    box(a,y-.35,z+.27,.176,.36,.59,sill);
    box(a,y-.23,z+.62,.182,.21,.49,ivory);
  }
}

function rail(p,x,y,z,w,d) {
  const {box}=p;
  for (const s of [-1,1]) {
    const at=x+s*(w-.23)/2;
    box(at,y,z,.266,3.19,.266,ivory);
    box(at,y+3.14,z,.34,.13,.34,cap);
    for (const h of [.22,2.97]) box(at,y+h,z-d/2,.154,.164,d,cap);
    const n=Math.ceil(d/(p.fine ? .46 : .68));
    for (let j=1;j<n;j++) box(at,y+.32,z-d*j/n,.106,2.71,.119,ivory);
  }
  for (const h of [.22,2.97]) box(x,y+h,z,w,.164,.168,cap);
  const n=Math.ceil(w/(p.fine ? .45 : .68));
  for (let j=1;j<n;j++) box(x-w/2+w*j/n,y+.32,z,.102,2.71,.113,ivory);
}

// The tall third-floor openings have a separate fixed light above
// the double hung sash. The smaller staircase openings are awnings.
function light(p,x,y,w,h,n=1,z=0) {
  const {box,glass}=p;
  if (w/n<1.37 || h<1.9) return false;
  const room=[w+3.45,11,p.row%683+x+y*2.1,HOME];
  box(x,y,z+.064,w,h,.198,white);
  box(x,y-.075,z+.147,w+.094,.14,.299,ivory);
  const pitch=(w-.176)/n, width=pitch-.155;
  for (let i=0;i<n;i++) {
    const dx=(i-(n-1)/2)*pitch, a=x+dx;
    function pane(low,high) {
      const t=high-low;
      glass(a,y+low,z+.171,width,t,0x455963,room,[dx,2.11+low+t/2,width,t]);
    }
    const transom=h>7.41, top=transom ? h-1.72 : h-.17;
    if (transom) {
      pane(top+.176,h-.17);
      if (p.fine) box(a,y+top+.16,z+.196,.045,1.42,.052,white);
    }
    if (h>4) {
      const m=top*.491;
      pane(.162,m-.04);
      pane(m+.073,top);
      box(a,y+m-.051,z+.196,width,.141,.108,white);
      if (p.fine) {
        const hh=(top-m)/2;
        box(a,y+top-hh,z+.19,width,.05,.071,white);
        box(a,y+top-hh,z+.19,.05,hh,.071,white);
      }
    } else {
      pane(.162,top);
      box(a,y+h*.46,z+.189,width,.067,.09,white);
    }
  }
  return true;
}

function surround(p,f,bands,lo=0,wide=false) {
  const {box}=p, w=f.width, x=w/2, h=f.reg.cut;
  for (const y of bands) {
    if (y<lo+.42 || h<y+.51) continue;
    box(x,y-.34,.042,w+.056,.687,.173,ivory);
    if (p.fine) box(x,y+.29,.109,w+.191,.115,.284,cap);
  }
  for (const v of [.156,w-.156]) box(v,lo,.041,.309,h-lo,.164,ivory);
  if (wide) {
    box(x,h-1.62,.083,w+.22,1.63,.244,ivory);
    box(x,h-.97,.29,w+.71,.89,.668,sill);
    box(x,h-.66,.352,w+.91,.72,.879,cap);
    if (p.fine && w>6.1) {
      const n=Math.max(2,Math.floor((w-.54)/1.44));
      for (let i=1;i<n;i++) box(w*i/n,h-1.54,.299,.225,.63,.653,ivory);
    }
  }
}

function inPlane(a,b,height) {
  const dx=b[0]-a[0],dy=b[1]-a[1],width=Math.hypot(dx,dy);
  return {X:a[0],Y:a[1],u:dy/width,v:-dx/width,width,reg:{cut:height}};
}

// In the survey model the projecting cornice continues down to grade.
// Intersections of sight lines on three photographs of 69 and returns
// below the eaves put the four sets of windows behind its outline.
// 61 is seen mainly from the front. Its drive return is an estimate.
// Retain the ends, the full roof edge and its uppermost strip.
function corner(ctx,main,spec,cuts,bands,panes) {
  const {turn,inside}=spec;
  if (turn.length!==8 || inside.length!==7) return;
  const edge=[],frames=[],soffit=spec.tower-2.42;
  for (const [id,angle] of turn) {
    const f=ctx.use(id,angle);
    if (!f || cuts.has(f.reg) || Math.abs(f.reg.cut-spec.tower)>.09 || Math.abs(f.reg.lo)>.11) return;
    if (edge.length && Math.hypot(edge.at(-1)[0]-f.X,edge.at(-1)[1]-f.Y)>.08) return;
    if (!edge.length) edge.push([f.X,f.Y]);
    edge.push(point(f,f.width));
    cuts.set(f.reg,soffit);
    frames.push(f);
  }
  const inset=[edge[0],...inside.map(([x,d])=>point(main,x,d)),edge.at(-1)];
  const returns=[];
  for (const [i,f] of frames.entries()) {
    const a=inset[i],b=inset[i+1], face=inPlane(a,b,soffit+.02);
    if (face.width<1.5 || face.u*f.u+face.v*f.v<.82 ||
        Math.hypot(a[0]-f.X,a[1]-f.Y)>3.25) return;
    const q=ctx.brush(f);
    // Projecting fascia over the folded soffit.
    q.box(f.width/2,soffit-.02,.043,f.width+.1,f.reg.cut-soffit+.04,.267,ivory);
    q.box(f.width/2,f.reg.cut-.75,.202,f.width+.39,.78,.461,cap);
    q.box(f.width/2,soffit-.04,.125,f.width+.254,.201,.323,sill);
    if (i>0) ctx.caps.push([[...edge[i],soffit],[...a,soffit],[...edge[i+1],soffit]]);
    if (i+1<frames.length) ctx.caps.push([[...a,soffit],[...b,soffit],[...edge[i+1],soffit]]);
    const p=ctx.brush(face);
    surround(p,face,bands);
    p.box(face.width/2,soffit-1.21,.072,face.width+.09,1.24,.214,ivory);
    p.box(face.width/2,soffit-1.21,.115,face.width+.19,.148,.326,sill);
    const group=panes.get(turn[i][0]);
    for (const [x,y,w,h,n] of group ?? []) {
      if (x-w/2<.105 || x+w/2>face.width-.105 || y<.4 || y+h>33.7 || !light(p,x,y,w,h,n)) return;
    }
    returns.push(face);
  }
  return returns;
}

function door(p,x,base,z,width,height,sliding) {
  const {box,glass}=p,paint=sliding ? white : bronze;
  box(x,base,z+.02,width,height,.174,paint);
  const room=[11,10,p.row%111+x+base,HOME];
  for (const dir of [-1,1]) {
    const a=x+dir*width/4,w=width/2-.255,h=height-.76;
    box(a,base+.295,z+.113,w+.064,h+.16,.136,ivory);
    glass(a,base+.37,z+.191,w,h,0x35414a,room,[a-x,height/2,w,h]);
    if (p.fine) box(a,base+.39,z+.214,.048,h-.08,.078,paint);
  }
  if (!sliding) {
    box(x,base-.62,z+.007,width+.06,.68,.46,stone);
    box(x,base-.04,z+.246,width,.126,.24,ivory);
    box(x,base+height-1.38,z+.216,width,.116,.12,bronze);
    for (const s of [-1,1]) box(x+s*.236,base+2.37,z+.273,.108,1.91,.16,0xb59a66);
  }
  canopy(p,x,base+height+.12,z,width+.47);
}

function garage(p,x,w,z) {
  const {box}=p;
  box(x,-.11,z,w,9.12,.32,ivory);
  box(x,.12,z+.19,w-.65,8.42,.138,0x675e50);
  box(x,.162,z+.23,w-1,8.32,.133,0xc9bd9f);
  for (let i=1;i<(p.fine ? 16 : 5);i++)
    box(x,.23+i*(p.fine ? .512 : 1.625),z+.305,w-1.005,.067,.08,sill);
}

// The driveway faces are sealed solids in the survey. The centre
// stair is above a covered passage. Each flank has two open galleries
// with the front door under the nearer one and a garage under the other.
function court(ctx,cuts,spec,bands) {
  const {axis,court,returns,angle}=spec;
  const f=ctx.use(axis,angle);
  if (!f || Math.abs(f.width-10.8)>.24 || !supported(f,f.width/2,f.width-.25,.2,33.9)) return;
  const p=ctx.brush(f),{box}=p,w=f.width, depth=5.59;
  const bottom=8.67,first=bands[0]-.42;
  cuts.set(f.reg,bottom);
  for (const [j,id] of returns.entries()) {
    const cheek=ctx.use(id,angle+(j ? -90 : 90));
    if (!cheek) return;
    const [[x,y],[s,t]]=[local(f,cheek.X,cheek.Y),local(f,...point(cheek,cheek.width))]
      .sort((a,b)=>a[1]-b[1]);
    if (Math.abs(t)>.05 || Math.abs(y+depth)>.13 ||
        Math.abs(x-j*w)>.08 || Math.abs(s-j*w)>.08) return;
    cuts.set(cheek.reg,bottom);
  }
  // The belt on the two outer wings stops at the stair. Its middle
  // light is halfway between floors.
  surround(p,f,[bands[0]],bottom,true);
  box(w/2,-.05,-depth+.071,w+.015,bottom+.08,.159,0xb69570);
  box(w/2,-.12,-depth+.128,w+.034,2.64,.173,stone);
  box(w/2,2.36,-depth+.199,w+.052,.151,.253,sill);
  box(w/2,bottom,-depth/2,w+.04,first-bottom,depth+.036,ivory);
  box(w/2,bottom,-depth/2,w+.05,.13,depth+.13,sill);
  for (const [i,y] of [13.03,20.21,27.24].entries()) {
    if (!light(p,w/2,y,3.18,3.11)) return;
    if (i<2) box(w/2,y+3.23,.075,3.37,3.82,.163,0xe8d4ae);
  }
  for (const a of [.48,w/2,w-.48]) {
    box(a,-.18,-.63,.78,bottom+.23,.83,ivory);
    box(a,-.18,-.63,1.02,1.51,1.052,sill);
    box(a,bottom-.43,-.63,.97,.45,1.01,cap);
  }
  const walls=[[0,w,bottom]], corners=[];
  for (const [i,[front,ret,above,side,doorway]] of court.entries()) {
    const bay=ctx.use(front,angle), cheek=ctx.use(ret,angle+(i ? -90 : 90));
    const rear=ctx.use(above,angle), end=ctx.use(side,angle+(i ? -90 : 90));
    if (!bay || !cheek || !rear || !end) return;
    const [l,z]=local(f,bay.X,bay.Y), [r,t]=local(f,...point(bay,bay.width));
    const [a,b]=local(f,rear.X,rear.Y), [c,d]=local(f,...point(rear,rear.width));
    const x=(l+r)/2, span=r-l,top=bay.reg.cut;
    if (Math.abs((i ? l : r)-(i ? w : 0))>.08 || Math.abs(t-z)>.074 ||
        Math.abs(z+1.17)>.29 || Math.abs(top-rear.reg.lo)>.08 ||
        Math.abs(b+depth)>.11 || Math.abs(d+depth)>.11 ||
        a<l-.06 || c>r+.06 || a-l>1.45 || r-c>1.19 ||
        span<(doorway ? 6.76 : 10.61) || span>13.18 || top<22.63 || top>25.59) return;
    cuts.set(bay.reg,top);
    cuts.set(cheek.reg,top);
    // At 61 the lower balconies lap the outer wall by 1.42 and
    // 1.15 feet. Stop their backing at the upper wall returns.
    walls.push([a,c,top]);
    corners.push([i ? c : a,i,end,top]);
    const thickness=.48;
    const run=depth+z;
    for (const y of [first,top]) {
      box(x,y-thickness,(z-depth)/2,span+.078,thickness,run+.26,ivory);
      box(x,y-thickness+.053,z+.096,span+.092,.116,.15,sill);
      rail(p,x,y,z-.014,span-.211,run-.012);
      const ww=Math.min(6.67,span-1.37);
      door(p,x,y+.012,-depth,ww,Math.min(7.12,34.36-y-.9),true);
    }
    if (doorway) door(p,x,1.04,-depth,4.89,7.78,false);
    else garage(p,x,span,-depth+.052);
  }
  return {f,depth,walls,corners};
}

export function bolton(ctx,main,spec) {
  const data=spec.bolton, {bands,turn}=data;
  const cuts=new Map(), panes=new Map(ctx.seen.map(([i,,w])=>[i,w]));
  if (panes.size!==ctx.seen.length) return;
  const fold=corner(ctx,main,data,cuts,bands,panes);
  if (!fold) return;
  const courtData=court(ctx,cuts,data,bands);
  if (!courtData) return;
  const {f,depth,walls,corners}=courtData;
  const shell=openWalls(ctx.faces,cuts);
  for (const facade of fold) backing(shell,facade,0,facade.width,0,.01,facade.reg.cut);
  for (const [left,right,top] of walls) backing(shell,f,left,right,-depth,-.08,top+.019);
  for (const [x,right,side,top] of corners) {
    const edge=point(f,x,-depth),end=point(f,x,-depth+side.width);
    const cheek=right ? inPlane(edge,end,top) : inPlane(end,edge,top);
    backing(shell,cheek,0,cheek.width,0,-.08,top+.021);
  }
  for (const [i,angle,windows,opts={}] of ctx.seen) {
    if (turn.some(([j])=>j===i)) continue;
    const plane=ctx.use(i,angle);
    if (!plane || cuts.has(plane.reg)) return;
    const p=ctx.brush(plane),x=plane.width/2;
    surround(p,plane,bands,Math.max(.04,plane.reg.lo),true);
    for (const [c,y,w,h,n] of windows) {
      if (!supported(plane,c,w+.111,y-.13,y+h+.12) || !light(p,c,y,w,h,n)) return;
    }
    if (opts.rail) {
      const [c,y,w,h]=windows[0],span=w+.79;
      if (!supported(plane,c,span,y-.58,y+h+.71)) return;
      canopy(p,c,y+h+.38,.052,span+.18);
      p.box(c,y-.417,.615,span+.28,.454,1.45,ivory);
      p.box(c,y-.514,.487,span+.161,.118,1.14,sill);
      rail(p,c,y,.983,span,.97);
    }
    if (opts.vent) {
      p.box(x,4.25,.05,3.51,4.15,.157,white);
      p.box(x,4.45,.141,3.12,3.79,.092,blue);
      for (let i=0;i<10;i++) p.box(x,4.59+i*.37,.218,3.16,.088,.1,sill);
    }
    if (opts.hood) canopy(p,x,8.91,.05,7.54);
  }
  const left=walls[1][0], right=walls[2][1];
  const apron=[point(f,left,-depth),point(f,right,-depth),
    point(f,right,data.apron),point(f,left,data.apron)];
  return {shell,relief:ctx.faces.filter(t=>!ctx.taken.has(t[2])),frame:f,
    entrances:[],caps:ctx.caps,finishes:ctx.finishes,apron};
}
