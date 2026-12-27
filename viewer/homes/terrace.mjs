// Columbia Terrace, lot 91-72. The three buildings have separate City
// address points, wall planes, door locations and roof observations.
import { point, roundRecess, supported } from "./frame.mjs";
import { flatEntry, canopy } from "./entrance.mjs";
import { door, rail, stairs, windowGroup } from "./joinery.mjs";
import { arch, masonryWindow } from "./masonry.mjs";
import { entryClearance } from "../entry.js";

const stone=0xdac9ad, lead=0x5a5655, iron=0x292e32;
const fronts=[113,163,144,129,98,92,65,113,158,143,126,105,85,73,113,153,139,120,99,83,66,113];

// A City bow is split at every change of bearing. Span the complete
// opening with a chord, then move it just outside the intervening
// vertices. Keep the width in the chord plane, not the horizontal
// distance in the photo or the length measured around the curve.
export function onBow(frames,at,w) {
  let length=0, start, end, joints=[];
  const left=at-w/2, right=at+w/2;
  for (let i=0;i<frames.length;i++) {
    const f=frames[i];
    const stop=length+f.width;
    if (i) {
      const prev=frames[i-1], [x,y]=point(prev,prev.width);
      if (Math.hypot(f.X-x,f.Y-y)>.05) return;
    }
    if (left>=length && left<=stop) start=point(f,left-length);
    if (length>left && length<right) joints.push(point(f,0));
    if (right>=length && right<=stop) end=point(f,right-length);
    length=stop;
  }
  if (!start || !end) return;
  const [x,y]=start, dx=end[0]-x, dy=end[1]-y, width=Math.hypot(dx,dy);
  if (width<.82*w) return;
  const u=dy/width,v=-dx/width;
  const offset=Math.max(0,...joints.map(([a,b])=>(a-x)*u+(b-y)*v));
  return {X:x+offset*u,Y:y+offset*v,u,v,width,offset};
}

function mansard(ctx,frames) {
  const {brush,caps}=ctx;
  // Both pieces at a bend share the miter point. Over the projecting
  // cornice the slate slopes back to the existing City roof edge.
  function miter(f,other) {
    if (!other) return [f.u,f.v];
    const scale=1/(1+f.u*other.u+f.v*other.v);
    return [(f.u+other.u)*scale,(f.v+other.v)*scale];
  }
  let prev;
  for (let i=0; i<frames.length; i++) {
    const f=frames[i], left=miter(f,frames[i-1]),right=miter(f,frames[i+1]);
    if (f.reg.cut<37.1 || !supported(f,f.width/2,f.width-.035,.45,36.95)) return false;
    const p=brush(f), w=f.width, m=w/2;
    const [x,y]=point(f,w);
    const a=prev?.[0] ?? [f.X+1.14*left[0],f.Y+1.14*left[1],27.93];
    const b=[x+1.14*right[0],y+1.14*right[1],27.93];
    const h=f.reg.hi;
    const c=[x+.055*right[0],y+.055*right[1],h+.03];
    const d=prev?.[1] ?? [f.X+.055*left[0],f.Y+.055*left[1],h+.03];
    caps.push([a,b,c],[a,c,d]);
    if (!i) caps.push([a,d,[f.X,f.Y,27.93]]);
    if (i===frames.length-1) caps.push([b,[x,y,27.93],c]);
    prev=[b,c];
    p.box(m,25.74,.16,w+.19,.99,.42,0x805947);
    p.box(m,26.53,.25,w+.37,.343,.68,0x694538);
    p.box(m,27.28,.512,w+.58,.476,1.24,stone);
    p.box(m,27.69,.68,w+.88,.246,1.58,lead);
    p.box(m,h-.105,.069,w+.14,.179,.284,lead);
    const n=Math.max(1,Math.round(w/1.87));
    for(let j=0;j<n;j++) {
      const x=(j+.5)*w/n;
      p.box(x,26.67,.624,.34,.641,.822,stone);
      if (p.fine) p.box(x,27.207,.781,.437,.147,1.018,0xe3d5be);
    }
  }
  return true;
}

function dormer(ctx,f,x,w,count) {
  const p=ctx.brush(f), base=29.03, z=1.12;
  for (const s of [-1,1]) {
    const at=x+s*(w/2-.152);
    p.box(at,base,.481,.385,4.884,1.327,0xb6a98e);
    p.box(at,base-.06,z+.13,.311,4.911,.307,stone);
  }
  p.box(x,base-.32,.872,w+.18,.35,1.176,stone);
  if (!windowGroup(p,x,base,w-.61,count,{sill:.092,h:4.617,z,sash:stone,pattern:"plain"})) return false;
  p.box(x,base+4.76,.634,w+.375,.426,1.89,stone);
  p.box(x,base+5.179,.638,w+.558,.152,2.016,lead);
  return true;
}

function street(b,ctx) {
  const {use,brush}=ctx;
  const frames=fronts.map((angle,i)=>use(i+4,angle));
  if (!frames.every(Boolean) || !mansard(ctx,frames)) return;
  for (const [first,centers] of [[5,[4.43,9.98]],[12,[5.09,11.02]],[19,[5.35,11.33]]]) {
    const bay=frames.slice(first-4,first+2);
    for (const station of centers) {
      const f=onBow(bay,station,3.58);
      if (!f) return;
      const p=brush(f), x=f.width/2;
      for (const y of [7.57,18.52]) {
        p.box(x,y-.011,-f.offset*.5-.033,f.width+.069,6.59,f.offset+.209,0x73433a);
        masonryWindow(p,x,y,f.width,6.44,{stone,sash:0xded8c6});
      }
      p.box(x,1.64,-.074,f.width,.25,.665,0xb8aca0);
      p.box(x,1.82,-.11,f.width-.282,1.95,.514,iron);
      p.box(x,3.71,-.091,f.width+.27,.643,.723,stone);
      if (p.fine) p.box(x,1.84,.174,.106,1.93,.135,stone);
    }
    const f=onBow(bay,bay.reduce((s,f)=>s+f.width,0)/2+.72,6.45);
    if (!f || !dormer(ctx,f,f.width/2,6.21,2)) return;
  }
  let shell=ctx.faces;
  const entrances=[];
  for (const [i,x] of [[11,3.61],[18,3.66],[18,10.79]]) {
    const f=frames[i-4], p=brush(f);
    const entry=flatEntry(b,{
      steps:[x,4.81,4.08],span:5.24,inset:2.61,doorWidth:3.91,
      landing:1.26,hood:false,hoodHeight:13.64,lite:false,transom:1.21,lights:1,
      railColor:iron,finish:{iron:true,riser:0xb6afa6,tread:0xccc4b7},
    },{...ctx,faces:shell},f);
    if (!entry) return;
    shell=entry.shell;
    entrances.push({stair:entry.stair,frame:entry.frame});
    // Solid stone cheeks follow the actual risers, inside the
    // clearance envelope already checked for this recessed stair.
    const {stair}=entry, back=ctx.brush(entry.frame);
    const {count,tread,rise,ground}=stair.flight;
    for (const side of [-1,1]) {
      const at=stair.x+side*(stair.width/2-.19);
      const pad=stair.run-count*tread, front=stair.run;
      const foot=Math.min(-.1,ground-.2);
      const slope=-rise/tread;
      for (let j=0; j<count; j++) {
        const top=ground+(count+.5-j)*rise+.135;
        back.box(at,foot,pad+(j+.5)*tread,.41,top-foot,tread+.014,0xa9a298);
      }
      back.box(at,ground+rise*(1+count/2)+.24,(front+pad)/2,.464,.232,count*tread+.08,
        0xcec6b8,0,slope);
    }
    canopy({...p,wall:stone},x,6.41,.73,14.28,"pediment",stone);
    if (!supported(f,x,3.55,18.2,25.82) ||
        !masonryWindow(p,x,18.52,3.39,6.44,{stone}) || !dormer(ctx,f,x,3.92,1)) return;
    for (const s of [-1,1]) p.box(x+s*2.71,.11,-1.12,.19,13.46,2.48,stone);
  }
  for (const [i,x] of [[11,.22],[18,.23],[18,13.98]]) {
    const p=brush(frames[i-4]);
    p.box(x,.23,.222,.17,27.53,.177,0x563f35);
  }
  return {shell,entrances,slate:true};
}

// July 2019 survey, the owner's exterior views and the curved step
// footprints in the 2023 and 2026 orthophotos. On the north side the
// last flight runs along the wall. The two runs diverge to the east.
// Stations grow westward on the south block, eastward on the north.
const courses={
  south:{
    stations:[5.3,10.6,18.65,25.84,32.65,37.93,46.13,51.98,59.32,66.69,73.94,78.95,86,91.15,99.63,106.65,111.89],
    arches:[2,3,8,9,14], doors:[3,8,14], leaders:[41.87,82.34],
    depths:[5.82,5.84,5.44], widths:[7.18,10.21,9.8],
  },
  north:{
    stations:[4.7,10.28,18.06,25.58,32.35,37.75,45.67,51.71,59.58,66.74,73.71,79.14,85.95,91.32,98.67,105.71,113.49,119.13],
    arches:[2,3,8,9,14,15], doors:[3,9,14], leaders:[41.55,82.62],
    depths:[5.75,5.95], widths:[10.15,10.12],
  },
};

function courtyardSteps(ctx,f,x,span,depth) {
  const [X,Y]=point(f,x);
  const clear=entryClearance({...f,X,Y,top:6},ctx.faces,ctx.streets)(-span/2-.055,span/2+.055);
  const run=Math.min(depth,clear-.08);
  if (run<2.72) return;
  const p=ctx.brush(f), ground=p.ground?.(x,run) ?? 0;
  const base=ctx.floors[0], count=Math.max(2,Math.ceil((base-ground)/.674)-1);
  const rise=(base-ground)/(count+1), tread=Math.min(.975,(run-1.48)/count);
  if (tread<.43 || rise<.15) return;
  const foot=Math.min(-.13,ground-.21);
  for (let j=0; j<=count; j++) {
    const y=ground+(j+1)*rise, d=run-j*tread, w=span-j*1.25;
    if (w<3.74) return;
    p.halfStep(x,foot,0,w-.12,y-foot-.09,d-.08,0xafa89e);
    p.halfStep(x,y-.112,0,w,.121,d,0xd1cbc0);
  }
  // A handrail follows a chord of the curved steps. Intersect the
  // offset posts with the first and last ellipse, just inside the nosing.
  const shift=Math.min(2.27,(span-1.25*count)*.377), at=x+shift;
  const along=j=>(run-j*tread)*Math.sqrt(1-(2*shift/(span-j*1.25))**2)-.16;
  const start=along(count), end=along(0), pitch=-rise*count/(end-start);
  for (const [d,y] of [[start,base],[end,ground+rise]])
    p.box(at,y-.16,d,.095,3.136,.095,iron);
  p.box(at,base+2.84,start/2,.116,.116,start+.07,iron);
  p.box(at,base+2.84-count*rise/2,(end+start)/2,.116,.116,end-start+.09,iron,0,pitch);
  p.box(at+(2.87-shift)/2,base+2.84,0,2.87-shift,.116,.116,iron);
  if (p.fine && span>=9 && start>2.14) planter(p,x-2.68,base,.993);
  return {frame:f,stair:{x,width:span,run,clear,flight:{ground,count,rise,tread}}};
}

// Small terra-cotta pots sit on the top step, beside the handrail.
function planter(p,x,y,d) {
  p.shaft(x,y,d,1.24,1.33,0x9d513d,true);
  p.shaft(x,y+1.11,d,1.424,.338,0xb66b4e);
  p.shaft(x,y+1.404,d,1.216,.118,0x4a392a);
  for (let j=0; j<18; j++) {
    const a=j*2.4, r=.39+.221*Math.sin(7*a), h=.372+.272*Math.sin(2*a);
    const t=x+Math.cos(a)*r, s=d+Math.sin(a)*r;
    p.radial(t,y+1.497+h*.45,s,.212,h+.09,.19,Math.sin(a),j%3 ? 0x576c2b : 0x819436);
    p.radial(t,y+1.468+h,s,.149,.116,.138,a,j%3 ? 0xe2b837 : 0xdfd8b5);
  }
}

function sideLanding(ctx,f,x) {
  const start=x+3.53, depth=5.06, width=4.62, base=4.14;
  const [X,Y]=point(f,start,depth), frame={...f,X,Y,u:-f.v,v:f.u,width:depth};
  const center=depth/2, [a,b]=point(frame,center);
  const clear=entryClearance({...frame,X:a,Y:b,top:8},ctx.faces,ctx.streets)(-width/2-.1,width/2+.1);
  const run=Math.min(clear,5.98);
  const p=ctx.brush(f);
  p.box(x,-.24,depth/2,7.06,base+.02,depth,0xada7a0);
  p.box(x,base-.22,depth/2,7.08,.22,depth+.07,0xc4bfb4);
  rail(p,x-3.44,x+3.45,depth-.17,base,false,iron);
  for (const s of [-1,1]) p.box(x+3.39*s,base,depth-.17,.18,2.91,.18,iron);
  const flight=stairs({...ctx.brush(frame),iron:true,tread:0xccc3b5},
    center,width,0,base,run,iron);
  if (flight) return {frame,stair:{x:center,width,run,clear,base,flight}};
}

function portal(p,x,south,landing) {
  const depth=landing ? 4.68 : .64, spring=9.01, r=2.83;
  const brick=south ? p.trim : 0x954938;
  const reveal=south ? 0xb3946a : 0xa07252;
  const {box}=p;
  // Set the door/window behind the spring line. The thickness of
  // the inner ring makes a real soffit, even looking up from a step.
  arch(p,x,spring,-depth,r*2,r,depth+.11,.38,reveal);
  arch(p,x,spring,.015,r*2,r,.321,.828,brick,south ? 0xb18455 : 0x753d36);
  for (const side of [-1,1]) {
    const at=x+side*(r+.346);
    box(at,-.16,-depth/2,.78,spring+.17,depth+.21,reveal);
    box(at,-.17,.123,.821,spring+.17,.376,brick);
    if (p.fine && landing) for (let j=0;j<23;j++) {
      const y=spring-.69-j*.251;
      box(at,y,-depth/2,.798,.026,depth+.23,south ? 0x927455 : 0x855f48);
      box(at,y,.308,.831,.026,.035,south ? 0xc6a978 : 0xb27261);
    }
    for (let j=0; j<3; j++)
      box(at,spring-.61+j*.196,.14,.848+.119*j,.182,.416+.101*j,brick);
  }
  if (landing) {
    const doorBase=4.14;
    box(x,-.19,-depth/2,2*r,landing+.19,depth+.045,0xb4ab9d);
    box(x,landing-.17,-depth/2,2*r,.178,depth+.091,stone);
    if (doorBase>landing) {
      const n=4, tread=.815, rise=(doorBase-landing)/n;
      for (let j=0; j<n; j++) {
        const d=-depth+.44+tread*(j+.5), top=doorBase-j*rise;
        box(x,landing-.035,d,2*r-.04,top-landing+.025,tread+.05,0xada297);
        box(x,top-.128,d+.04,2*r-.04,.132,tread+.095,0xc6bdb1);
      }
      const extent=n*tread;
      for (const s of [-1,1]) box(x+s*(r-.16),
        landing+2.83+(doorBase-landing)/2,-depth+.44+extent/2,.14,.132,extent,iron,0,-rise/tread);
    }
    box(x,doorBase,-depth+.037,2*r,7.27,.179,p.accent);
    box(x,doorBase+7.23,-depth+.064,3.24,.406,.213,0x54443b);
    door({...p,trim:0xbc915b},x,doorBase,-depth+.085,3.48,p.accent,false);
    if (p.fine) for (const side of [-1,1]) for (const y of [.36,3.77]) {
      box(x+side*2.22,doorBase+y,-depth+.212,.86,2.73,.116,0xb08857);
      box(x+side*2.22,doorBase+y+.12,-depth+.279,.68,2.5,.047,p.accent);
    }
    box(x,13.34,.153,.254,.568,.387,iron);
    box(x,13.61,.91,.111,.118,1.77,iron);
    p.shaft(x,13.29,1.73,.201,.39,iron);
    p.shaft(x,13.08,1.73,.65,.271,iron);
    p.shaft(x,12.92,1.73,1.006,.17,iron);
    p.lamp(x,12.81,1.73,.579,.128,.579);
  } else {
    // The broad light infills one former entrance. The top follows
    // the arch in close views, shaded by the projecting ring.
    const n=p.fine ? 20 : 8;
    for (let j=0;j<n;j++) {
      const a=(j+.5)/n*2-1;
      box(x+a*r,9.71,-depth+.049,r*2/n+.02,Math.max(.05,r*Math.sqrt(1-a*a)-.674),.183,0x26272a);
    }
    masonryWindow(p,x,5.52,5.13,4.48,{z:-depth,head:false,sash:iron,stone:brick});
    box(x,-.11,-.247,5.61,5.52,.726,brick);
    if (south) box(x,.33,.141,4.85,4.73,.147,0x493f35);
    if (p.fine) for (let j=0;j<15;j++)
      box(x,.45+.318*j,.207,4.76,.099,.109,south ? 0x736b56 : 0x8b4235);
  }
  return {depth,spring,r};
}

function court(ctx,spec) {
  const f=ctx.use(spec.main), p=ctx.brush(f), south=spec.terrace==="south";
  const {stations,arches,doors,leaders,widths,depths}=courses[spec.terrace];
  const {box}=p, entrances=[];
  let shell=ctx.faces, left=0;
  function base(right) {
    if (right-left>.1 && south)
      box((left+right)/2,-.13,.026,right-left,2.44,.112,0xbfb3a2);
  }
  for (const [i,x] of stations.entries()) {
    if (!supported(f,x,arches.includes(i) ? 7.28 : 3.48,.28,32.76)) return;
    const head=south ? "arch" : "flat", sash=0x433b35;
    for (const [y,h] of [[15.41,5.62],[25.12,5.92]])
      masonryWindow(p,x,y,2.91,h,{head,sash,stone:south ? p.trim : stone});
    if (arches.includes(i)) {
      const j=doors.indexOf(i);
      let stair;
      if (j>=0) {
        stair=widths[j] ? courtyardSteps(ctx,f,x,widths[j],depths[j]) : sideLanding(ctx,f,x);
        if (!stair) return;
        entrances.push(stair);
      }
      const {depth,spring,r}=portal(p,x,south,stair && (stair.stair.base ?? ctx.floors[0]));
      base(x-r);
      left=x+r;
      shell=roundRecess(shell,f,x,r,spring,depth);
    } else {
      masonryWindow(p,x,5.88,2.89,5.56,{head,sash,stone:south ? p.trim : stone});
      box(x,.42,.136,2.38,2.08,.113,0x403c33);
      box(x,.28,.153,2.59,.194,.373,0xa69b8b);
      if (p.fine) for (let j=0;j<6;j++)
        box(x,.64+j*.312,.236,2.39,.082,.097,0x847965,0,-.46);
      if (south) arch(p,x,2.431,.094,2.41,.301,.197,.453,0x87483b,0x71362d);
      else box(x,2.49,.053,2.63,.59,.237,stone);
    }
  }
  base(f.width);
  for (const at of leaders) {
    box(at,.16,.127,.241,34.91,.263,0x693832);
    for(let y=1.21;y<34;y+=8.46) box(at,y,.183,.319,.107,.253,0x815744);
  }
  const w=f.width, h=f.reg.cut;
  box(w/2,h-.43,.144,w+.14,.417,.514,lead);
  box(w/2,h-1.21,.073,w,.792,.324,0x904937);
  if (!south) box(w/2,23.31,.072,w,.467,.269,0xb69277);
  else for (let x=1;x<w-.62;x+=1.63) box(x,h-1.85,.135,.418,.861,.512,0x934c41);
  return {shell,entrances,court:[spec.terrace,f]};
}

export function terrace(b,ctx,spec) {
  const drawn=spec.terrace==="street" ? street(b,ctx) : court(ctx,spec);
  if (!drawn) return;
  const {caps,faces,taken,finishes}=ctx;
  return {...drawn,caps,finishes,...drawn.entrances[0],relief:faces.filter(t=>!taken.has(t[2]))};
}
