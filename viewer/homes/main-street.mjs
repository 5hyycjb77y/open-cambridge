// 821–823 Main. CHC 105717 looks diagonally along the low brick
// garden wall. This drawing follows the three separate balcony solids
// and their own returns. The roof racks stay in the City roof batch.
import { HOME } from "../rooms.js";
import { backing, local, openWalls, point, supported } from "./frame.mjs";
import { door } from "./joinery.mjs";

const pale=0xeee8d7, shadow=0x61584d, stone=0xb7ab96, white=0xf8f5e8;
const sash=0x1f2226, zinc=0x6c6a66, brick=0xb7b7b3, base=0x837565;

// Local horizontal coordinates to .01 ft. A surface at railing height
// can also belong to an adjoining wing. Require these exact three
// patches including internal diagonals. Keep the remaining roof intact.
const vertices=[
  [62.51,2.74],[69.01,7.04],[69.01,-9.26],[62.51,-9.05],[56.22,7.04],[62.51,4.76],[56.22,4.76],
  [-21.71,-9.82],[-16.62,3.06],[-16.62,-9.81],[-10.34,4.25],[-16.62,4.25],[-10.34,6.32],[-21.71,6.32],
  [34.77,2.12],[11.87,6.15],[34.88,6.14],[11.75,2.12],
];
const patches=[
  [0,1,2],[2,3,0],[4,1,5],[6,4,5],[5,1,0],
  [7,8,9],[10,11,12],[13,8,7],[11,8,13],[11,13,12],
  [14,15,16],[14,17,15],
];
const key=ids=>ids.slice().sort((a,b)=>a-b).join(",");

function decks(main,panels,height,deck) {
  if (!panels || Math.abs(deck-10.86)>.05) return;
  const plates=new Map(), remaining=new Set(patches.map(key));
  for (const tri of panels) {
    if (!tri.every(p=>Math.abs(p[2]-height)<.027)) continue;
    const ids=tri.map(p=>{
      const [x,y]=local(main,...p);
      return vertices.findIndex(([a,b])=>Math.hypot(x-a,y-b)<.025);
    });
    if (ids.includes(-1)) continue;
    if (!remaining.delete(key(ids))) return;
    plates.set(tri,tri.map(([x,y])=>[x,y,deck]));
  }
  if (!remaining.size) return plates;
}

function opening(p,x,y,w,h,n=1,full=false) {
  const {box,glass}=p,room=[w+4,10,p.row%919+x+y,HOME];
  const pitch=(w-.29)/n, width=pitch-.23;
  box(x,y,.041,w,h,.155,pale);
  box(x,y+.153,.134,w-.28,h-.29,.104,sash);
  box(x,y-.098,.167,w+.28,.155,.39,white);
  for (let j=0;j<n;j++) {
    const dx=(j-(n-1)/2)*pitch, a=x+dx;
    const start=.267, size=h-.534, low=full || h<4.41 ? size : (size-.13)*.5;
    glass(a,y+start,.205,width,low,0x2c3a46,room,[dx,start+low/2+1.47,width,low]);
    if (low<size) {
      glass(a,y+start+low+.13,.216,width,low,0x38434b,room,[dx,start+1.5*low+1.6,width,low]);
      box(a,y+start+low-.025,.227,width,.169,.083,sash);
    }
    if (j) box(a-pitch/2,y+.079,.17,.117,h-.126,.158,pale);
    if (p.fine) {
      const upper=low<size ? y+start+low+.13 : y+start;
      box(a,upper,.239,.079,low,.073,sash);
      const count=full ? 3 : 1;
      for (let i=1;i<=count;i++)
        box(a,upper+low*i/(count+1)-.039,.244,width,.079,.085,sash);
    }
  }
}

function cornice(p,f,y,overhang) {
  const {box}=p,w=f.width;
  box(w/2,y-.66,overhang*.48,w+overhang*.92,.48,overhang+.16,stone);
  box(w/2,y-.43,overhang*.51,w+overhang,.36,overhang+.154,pale);
  box(w/2,y-.12,overhang*.52,w+overhang+.088,.176,overhang+.24,white);
  if (p.fine) box(w/2,y-.29,overhang+.067,w+overhang+.072,.063,.158,zinc);
}

function balcony(p,f,deck) {
  const {box}=p,w=f.width;
  box(w/2,deck-.47,-.14,w+.159,.48,.72,pale);
  box(w/2,deck-.087,-.059,w+.17,.071,.75,shadow);
  box(w/2,deck+.104,.074,w+.04,.09,.246,zinc);
  for (const y of [.24,3.14]) box(w/2,deck+y,.01,w,.163,.229,white);
  const n=Math.ceil(w/5.93),bay=(w-.27)/n;
  for (let i=0;i<=n;i++) {
    const x=.135+bay*i;
    box(x,deck,-.046,.294,3.52,.291,pale);
    box(x,deck+3.45,-.046,.367,.14,.374,white);
    if (i===n) break;
    box(x+bay/2,deck-.91,-.24,.317,.49,1.32,pale);
    const count=Math.ceil(bay/(p.fine ? .41 : .71));
    for (let j=1;j<count;j++)
      box(x+bay*j/count,deck+.398,-.02,.11,2.78,.106,white);
  }
}

function surround(p,f,bottom,top) {
  for (const x of [.33,f.width-.33])
    p.box(x,bottom,.049,.637,top-bottom,.174,pale);
}

function garden(p,frame) {
  const {box}=p, courses=[];
  // Continue the same brick courses around the piers, along the low
  // garden wall and down the returns. One full tile spans eight feet.
  function masonry(x,y,z,w,h,d) {
    const l=x-w/2, r=x+w/2, f=z+d/2, b=z-d/2;
    const corners=[[l,f],[r,f],[r,b],[l,b]];
    let start=0;
    for (let i=0;i<4;i++) {
      const left=point(frame,...corners[i]), right=point(frame,...corners[(i+1)%4]);
      const a=[...left,y], c=[...right,y+h], end=start+(i%2 ? d : w)/8;
      const A=[start,y/8], C=[end,(y+h)/8];
      courses.push([[a,[...right,y],c],[A,[end,A[1]],C]],[[a,c,[...left,y+h]],[A,C,[start,C[1]]]]);
      start=end;
    }
  }
  // The gap between piers is on the entrance axis. The pergola spans
  // that gap overhead. Its lower wall stops on either side.
  const piers=[-20.87,-9.01,2.68,17.86,29.57,40.74,52.68,65.94],d=6.51;
  for (const [i,x] of piers.entries()) {
    masonry(x,-.21,d,1.53,8.91,1.48);
    box(x,-.18,d,1.72,1.34,1.71,base);
    box(x,8.44,d,1.69,.183,1.62,stone);
    box(x,8.62,d,1.88,.315,1.79,pale);
    box(x,8.91,d,1.13,.318,1.12,zinc);
    if (!i || i===4) continue;
    const left=piers[i-1],w=x-left-1.42,c=(x+left)/2;
    masonry(c,.76,d,w,2.55,1.08);
    box(c,-.173,d,w,1.11,1.34,0xc1b6a4);
    box(c,3.27,d,w,.218,1.31,stone);
  }
  const length=piers.at(-1)-piers[0]+2,x=(piers.at(-1)+piers[0])/2;
  box(x,9.19,d,length,.9,.744,pale);
  for (let i=0;i<29;i++) {
    const a=piers[0]+i*(length-2)/28;
    box(a,9.83,d-1.99,.31,.51,5.56,pale);
    box(a,9.92,d+.79,.25,.3,.062,stone);
  }
  return {courses,brick};
}

function lobby(ctx,frame) {
  const p=ctx.brush(frame),x=23.57;
  p.box(x,-.16,1.04,8.35,.49,2.33,base);
  p.box(x,.278,1.08,8.29,.103,2.29,0xc6bbac);
  p.box(x,.24,.024,8.31,8.96,.21,shadow);
  p.box(x,8.59,1.1,8.41,1.62,2.27,pale);
  for (const side of [-1,1]) {
    p.box(x+side*4.05,.18,1.07,.25,8.7,2.26,pale);
    p.box(x+side*3.8,.23,2.08,.495,8.44,.39,white);
    opening(p,x+side*2.63,.89,1.48,6.58,1,true);
  }
  door(p,x,.37,0,3.71,0x4e3932,"french");
  p.box(x,7.78,.141,6.97,.336,.254,white);
  p.lamp(x,8.3,1.25,.71,.14,.61);
  const [X,Y]=point(frame,0,2.12);
  return {frame:{...frame,X,Y},walk:{x,run:.14,width:7.05,verge:1.74,concrete:true}};
}

export function mainStreet(ctx,main,{height,deck},panels) {
  const plates=decks(main,panels,height,deck);
  if (!plates || Math.abs(main.width-47.02)>.03) return;
  const cuts=new Map();
  for (const [id,angle] of [[56,185],[57,95],[58,275],[59,275],[60,185],[61,95],
    [62,275],[63,185],[64,95]]) {
    const f=ctx.use(id,angle);
    if (!f || Math.abs(f.reg.hi-height)>.031 || Math.abs(f.reg.lo)>.08) return;
    cuts.set(f.reg,height+.05);
    balcony(ctx.brush(f),f,deck);
  }
  const shell=openWalls(ctx.faces,cuts);
  // The west projection stops 0.96 ft in front of the upper storey.
  // Its two photographed lights straddle the split at 24.8 ft. Carry
  // the lower plane up to the next cornice and close both narrow ends.
  const west=ctx.use(31,275), returnWall=ctx.use(41,185), front=ctx.use(18,185);
  if (!west || !returnWall || !front || Math.abs(returnWall.width-.965)>.025 ||
      Math.abs(west.reg.hi-24.8)>.02) return;
  const span=west.width-1.19;
  backing(shell,west,0,span,0,24.792,29.22);
  backing(shell,returnWall,0,returnWall.width,0,24.792,29.22);
  backing(shell,front,0,.965,0,24.792,29.22);
  const qWest=ctx.brush(west);
  qWest.box(span/2,29.07,-.37,span,.294,1.48,pale);
  for (const [x,y,w,h] of [[7.74,23.19,3.11,4.15],[15.03,22.08,3.25,5.25]]) {
    if (x+w/2>span || !supported(west,x,w,y-.09,24.69)) return;
    opening(qWest,x,y,w,h);
  }
  const seen=new Map(ctx.seen.map(o=>[o[0],o[2]]));
  // Return the exposed wall behind each balcony down to the ground.
  // The centre bay steps back behind the entrance and two side lights.
  for (const [i,angle,l,r] of [[32,185,0,6.286],[31,275,4.08,18.14],
    [36,185,12.785,19.11],[23,95,0,13.814],[34,185,8.69,31.72]]) {
    const face=ctx.use(i,angle);
    if (!face || face.width<r-.08 || face.reg.lo>height+.026) return;
    if (i===34) {
      backing(shell,face,l,16.34,0,-.12,height+.02);
      backing(shell,face,24.71,r,0,-.12,height+.02);
      backing(shell,face,16.31,24.73,0,8.62,height+.02);
    } else backing(shell,face,l,r,0,-.12,height+.02);
  }
  for (const [i,angle,readings] of ctx.seen) {
    const f=ctx.use(i,angle);
    if (!f) return;
    const p=ctx.brush(f);
    const upper=[17,18,20,22].includes(i);
    if (upper) {
      cornice(p,f,f.reg.hi,1.61);
      cornice(p,f,29.38,i===20 ? .49 : 1.17);
      surround(p,f,i===17 ? 24.8 : 20,f.reg.hi-.27);
    } else {
      cornice(p,f,20.01,.82);
      surround(p,f,.42,19.87);
    }
    for (const [x,y,w,h,n] of readings) {
      if (!supported(f,x,w+.12,y-.12,y+h+.12)) return;
      opening(p,x,y,w,h,n);
    }
    if (i===20) for (const [x,y] of [[9.78,31.46],[19.99,22.42]]) {
      p.box(x,y,.39,1.95,1.29,.78,stone);
      p.box(x,y+.117,.797,1.69,1.05,.069,zinc);
      if (p.fine) for (let j=0;j<9;j++) p.box(x-.697+j*.171,y+.193,.846,.042,.866,.085,shadow);
    }
  }
  for (const [i,a] of [[19,95],[21,275],[33,95],[35,275]]) {
    const f=ctx.use(i,a);
    if (!f) return;
    cornice(ctx.brush(f),f,i<30 ? 40.45 : 20,.65);
  }
  // The true glass continues below the guard rail. The setback panels
  // behind it are recovered above, independent of the rail geometry.
  for (const [i,x,w,n] of [[32,7.14,5.84,2],[34,14.68,6.18,2],[34,26.58,6.23,2],[36,15.87,3.27,1]]) {
    if (!seen.has(i)) return;
    const f=ctx.use(i);
    if (x-w/2<.2 || x+w/2>f.width-.2) return;
    opening(ctx.brush(f),x,deck+.09,w,7.12,n,true);
  }
  const center=ctx.use(34),outer=ctx.use(36),wing=ctx.use(32);
  const q=ctx.brush(center);
  for (const [x,w] of [[5.41,5.62],[35.15,4.66]]) opening(q,x,1.84,w,6.71,2);
  for (const f of [wing,outer]) opening(ctx.brush(f),f.width*.43,1.91,5.31,6.53,2);
  const side=ctx.use(42,275);
  if (!side) return;
  ctx.brush(side).masonry(side.width/2,-.1,.042,side.width,15.57,.147,brick);
  const mainBrush=ctx.brush(main);
  const boundary=garden(mainBrush,main);
  return {...lobby(ctx,main),shell,plates,relief:ctx.faces.filter(f=>!ctx.taken.has(f[2])),
    caps:ctx.caps,finishes:ctx.finishes,entrances:[],boundary};
}
