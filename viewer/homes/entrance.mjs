import { point, supported, recess, local, openWalls, wallFrame, backing } from "./frame.mjs";
import { column, door, latticework, rail, stairs, sconce, sideLights } from "./joinery.mjs";
import { entryClearance } from "../entry.js";
import { HOME } from "../rooms.js";

// A landing is located by the measured steps when they touch this front.
// Do not use a stair across the house or one on a different side.
export function stairRun(b, frame, faces, streets, guess, z = 0, maxWidth = 9.5, minWidth = 2.7) {
  const [at, width, run] = guess;
  let nearest, score = Infinity;
  for (const r of b.entryFeatures?.steps ?? []) {
    let left = Infinity, right = -Infinity, back = Infinity, front = -Infinity;
    for (let i = 0; i < r.length; i += 2) {
      const [x, d] = local(frame, r[i]/10, r[i+1]/10);
      left = Math.min(left, x);
      right = Math.max(right, x);
      back = Math.min(back, d-z);
      front = Math.max(front, d-z);
    }
    const center = (left+right)/2, span = right-left;
    const delta = Math.abs(center-at) + Math.abs(back);
    if (back < -1.5 || back > 2 || front < 1.1 || front > 11 || span < minWidth ||
        span > maxWidth || Math.abs(center-at) > 2.6 || delta >= score) continue;
    nearest = [center, span, front];
    score = delta;
  }
  const [middle,w,d] = nearest ?? guess;
  const half=Math.min(Math.max(w, width-.65), width+.6)/2;
  const left=Math.max(.14,middle-half), right=Math.min(frame.width-.14,middle+half);
  const x=(left+right)/2, size=right-left;
  const [X,Y] = point(frame,x,z);
  const clear = entryClearance({ ...frame, X, Y, top: 7.5 }, faces, streets)(-size/2-.055, size/2+.055);
  return { x, width: size, run: Math.min(clear, d, run+.7), clear, mapped: !!nearest };
}

// A portico, hood and raised landing can be added to a flat wall without
// cutting the mesh. The canopy and stair have separate clearance checks.
export function canopy(p, x, width, z, bottom, kind, paint = p.trim) {
  const { box } = p;
  if (kind === "awning") {
    box(x,bottom+.72,z*.5,width,.105,z+.08,paint,0,-1.52/z);
    box(x,bottom-.33,z,width,.441,.102,paint);
    for (const side of [-1,1]) box(x+side*(width/2-.12),bottom,z/2,.076,.084,z,0x56534a);
    return;
  }
  box(x,bottom-.286,z*.5,width-.16,.245,z+.09,p.trim);
  box(x,bottom-.074,z*.5,width+.17,.19,z+.28,paint);
  if (kind === "pediment") {
    const rise = Math.min(2.25,width*.274);
    for (const side of [-1,1]) {
      const a=x+side*width*.25;
      box(a,bottom+.52*rise,z*.5,width*.5+.226,.217,z+.24,p.trim,-side*2*rise/width);
      box(a,bottom+.52*rise+.216,z*.5,width*.5+.239,.111,z+.31,0x514e4c,-side*2*rise/width);
    }
    // Vertical boards beneath the two sloping fascia pieces.
    const n = Math.ceil(width/.26), step=width/n;
    for (let i=0; i<n; i++) {
      const u=(i+.5)*step - width*.5;
      box(x+u,bottom+.04,z-.118,step+.012,rise*(1-2*Math.abs(u)/width)+.114,.12,p.wall);
    }
  } else {
    box(x,bottom+.106,z*.5,width+.11,.126,z+.266,0x55514e);
    box(x,bottom-.495,z-.039,width-.32,.292,.238,paint);
  }
}

// A small hood can appear in the City mesh as three walls all the way
// to grade. Check both ends of both returns before freeing the space
// beneath it. Keep the roof and close its underside at the measured rake.
function underHood(b, ctx, main, ids, x) {
  if (!Array.isArray(ids) || ids.length!==3 || !ids.every(Number.isInteger)) return;
  const [front,left,right]=ids;
  const face = wallFrame(b,ctx.walls[front],ctx.bearing);
  if (!face || face.reg===main.reg || face.width<3 || face.width>12) return;
  const w=face.width, h=face.reg.cut;
  const [a,d]=local(main,face.X,face.Y);
  const [end,far]=local(main,...point(face,w));
  if (d<.7 || d>5 || Math.abs(far-d)>.15 || Math.abs((a+end)/2-x)>.62 ||
      a<-.1 || end>main.width+.1 || h<ctx.floors[0]+7.65 || face.reg.lo>1.2) return;
  const cut=new Map([[face.reg,Infinity]]);
  const jambs=[];
  let rise=0;
  for (const [j,index] of [left,right].entries()) {
    const side=wallFrame(b,ctx.walls[index],ctx.bearing+(j ? -90 : 90));
    if (!side || side.reg===main.reg || cut.has(side.reg)) return;
    const corners=[local(face,side.X,side.Y),local(face,...point(side,side.width))];
    corners.sort((p,q)=>q[1]-p[1]);
    const [[u,v],[s,t]]=corners;
    if (Math.hypot(u-j*w,v)>.17 || Math.hypot(s-j*w,t+d)>.22 ||
        Math.abs(side.reg.hi-h)>1.5 || side.reg.lo>1.2) return;
    rise+=(side.reg.hi-h)/2;
    jambs.push(local(main,...point(face,s,t))[0]);
    cut.set(side.reg,Infinity);
  }
  const shell=openWalls(ctx.faces,cut);
  const [l,r]=jambs;
  // Restore only the missing strip. Express the two new triangles
  // in the main wall's coordinates for full door and sidelight checks.
  const start=shell.length;
  backing(shell,main,l,r,0,main.reg.lo,h+rise);
  const added=shell.slice(start).map(([points])=>[points,points.map(([x,y])=>
    main.start-main.sign*local(main,x,y)[0])]);
  const frame={...main,tris:[...main.tris,...added]};
  if (!supported(frame,(l+r)/2,r-l+.25,ctx.floors[0],h-.2)) return;
  for (const reg of cut.keys()) ctx.taken.add(reg);
  const p=ctx.brush(face);
  p.box(w/2,h+rise/2-.19,-d/2,w+.04,.18,d+.04,p.trim,0,-rise/d);
  p.box(w/2,h-.23,0,w+.15,.232,.168,p.trim);
  return {shell,frame};
}

// Both flights at 38–40 Speridakis run parallel to the facade, in
// opposite directions. The mapped landing is slightly to the left of
// the hood. Use its actual ends, not the ends of the roof above it.
export function crossLanding(b, ctx, main, opt) {
  const front=underHood(b,ctx,main,[11,10,12],19.26);
  if (!front || Math.abs(main.width-38.32)>.03) return;
  const {shell}=front, [y]=ctx.floors, p=ctx.brush(main);
  const left=12.88, right=23.75;
  const flights=[];
  // The outer edges share vertices with the sidewalk. Allow the
  // projecting nosing to stay inside the narrower end of each flight.
  for (const [sign,x,w,guess] of [[1,left,2.62,opt.steps],[-1,right,2.82,opt.right]]) {
    const at=sign>0 ? 0 : w;
    const [X,Y]=point(main,x,at);
    const frame={X,Y,u:sign*main.v,v:-sign*main.u,width:w};
    const step=stairRun(b,frame,shell,ctx.streets,guess,0,2.68,2.2);
    if (!step.mapped || Math.abs(step.x-guess[0])>.13 || Math.abs(step.width-guess[1])>.21 ||
        Math.abs(step.run-guess[2])>.16) return;
    const q={...ctx.brush(frame),narrowFlight:true};
    step.flight=stairs(q,step.x,step.width,0,y,step.run);
    if (!step.flight) return;
    flights.push({frame,stair:step});
  }
  // A second shell ends just behind both studied elevations. Retain
  // the walls but do not lay out another window grid behind the sash.
  for (const i of [18,19]) ctx.taken.add(ctx.walls[i].reg);
  const {box,trim}=p, c=(left+right)/2, w=right-left;
  box(c,-.18,1.84,w,y-.09,3.74,0x574c48);
  box(c,y-.31,1.926,w+.095,.271,3.86,p.riser);
  box(c,y-.085,1.945,w+.148,.096,3.982,p.tread);
  rail(p,left,right,3.77,y,false,p.rail,2.82);
  for (const x of [left,c,right]) box(x,y,3.77,.117,2.94,.117,p.rail);
  if (p.fine) latticework({...p,trim:0x776960},left+.18,right-.18,.16,y-.34,3.768);
  for (const x of [17.01,21.57]) {
    if (!supported(front.frame,x,3.94,y,y+7.37)) return;
    door(p,x,y,0,3.64,x<19 ? 0x383435 : p.accent);
  }
  for (const h of [5.33,6.22]) box(19.28,h,.318,.881,.497,.491,p.rail);
  // Curved knee braces under the shallow sloping roof.
  for (const [x,s] of [[14.3,1],[23.43,-1]]) {
    box(x,y,3.225,.29,7.49,.31,trim);
    box(x,9.74,3.225,.436,.419,.416,trim);
    const n=p.fine ? 9 : 5, delta=Math.PI/(2*n);
    for (let j=0;j<n;j++) {
      const a=(j+.5)*delta;
      p.radial(x+s*2.06*(1-Math.cos(a)),7.948+2.06*Math.sin(a),3.237,
        .18,4.3*Math.tan(delta/2)+.01,.246,-s*a,trim);
    }
  }
  box(19.25,9.951,3.43,10.86,.24,.32,trim);
  box(19.25,10.226,3.47,10.99,.107,.417,0x454048);
  for (const frame of [main,ctx.use(6,309)]) {
    if (!frame) return;
    const q=ctx.brush(frame), w=frame.width, h=frame.reg.cut;
    q.box(w/2,h-1.43,.076,w+.11,1.243,.268,trim);
    q.box(w/2,h-.4,.284,w+.65,.427,.742,trim);
    q.box(w/2,h-.49,.291,w+.69,.089,.763,0xaaa49c);
  }
  return {shell,...flights[0],secondFrame:flights[1].frame,second:flights[1].stair};
}

export function flatEntry(b, spec, ctx, frame) {
  const { floors, streets, brush } = ctx;
  let faces=ctx.faces;
  const { steps, leaves=1, landing=1.55, hood="flat", posts=false } = spec;
  const base = floors[0], x=spec.x ?? steps[0], top = spec.hoodHeight ?? base+7.87;
  const span = spec.span ?? Math.max(steps[1]+.31,leaves===2 ? 6.81 : 4.92);
  const width = spec.doorWidth ?? (leaves===2 ? 3.01 : 3.47);
  const center=spec.doorX ?? x;
  if (spec.underHood) {
    const front=underHood(b,ctx,frame,spec.underHood,x);
    if (!front) return;
    faces=front.shell;
    frame=front.frame;
  }
  if (Math.abs(center-x)+width*leaves/2>span/2 ||
      !supported(frame,center,width*leaves+.13,base+.023,top-.35)) return;
  if (spec.inset) {
    const h=top+.21, depth=spec.inset;
    const half=span/2+.273;
    if (depth<.4 || depth>6.7 || !supported(frame,x,half*2,.49,h+.18)) return;
    faces=recess(faces,frame,x-half,x+half,h,depth);
    const front=brush(frame), {box,trim}=front;
    if (spec.awning) {
      // The hood is fixed to the street wall, outside the stair recess.
      const [w,d] = spec.awning;
      if (w<2*half || x<w/2 || x+w/2>frame.width || d<.85 || d>2) return;
      canopy(front,x,w,d,h+.2,"awning");
      if (front.fine) {
        const n=Math.round(w/.218), pitch=w/n;
        for (let i=0; i<n; i++)
          box(x+(i-(n-1)*.5)*pitch,h-.21,d,pitch*.79,.142,.108,trim);
      }
    }
    for (const side of [-1,1]) {
      const at=x+side*half;
      box(at,0,-depth/2,.17,h,depth+.065,trim);
      box(at,.03,.105,.38,h,.337,trim);
      if (spec.piers) {
        const w=spec.piers;
        box(at,.04,.149,w,h-.21,.335,trim);
        box(at,-.12,.185,w+.08,base+.35,.373,0x938d84);
        box(at,h-.44,.206,w+.14,.23,.465,trim);
        box(at,h-.67,.197,w+.101,.118,.437,trim);
        if (spec.reveal) {
          box(at,base+.56,.332,w*.32,h-base-1.81,.047,spec.reveal);
          box(at,base+.69,.366,w*.26,h-base-2.07,.063,trim);
        }
      }
    }
    box(x,h-.12,-depth/2,half*2+.15,.194,depth+.15,trim);
    box(x,h-.26,.176,half*2+.53,.388,.544,trim);
    box(x,h+.127,.179,half*2+.76,.161,.742,trim);
    if (spec.piers && spec.lintel) {
      box(x,h+.19,.142,2*half+spec.piers,spec.lintel,.354,trim);
      box(x,h+spec.lintel+.157,.202,2*half+spec.piers+.185,.181,.536,trim);
    }
    if (spec.divider) {
      box(x,.01,.162,.467,h,.491,trim);
      box(x,h-.42,.227,.718,.336,.545,trim);
      box(x,-.12,.126,.617,base+.189,.491,trim);
    }
    const [X,Y]=point(frame,0,-depth);
    frame={...frame,X,Y};
  }
  const [X,Y] = point(frame,x);
  const clear = entryClearance({...frame,X,Y,top},faces,streets);
  const available = clear(-span/2-.15,span/2+.15);
  const side = spec.stairSide;
  const d = Math.min(landing,available-(side ? .14 : .62));
  if (d < .53 || x-span/2<-.08 || x+span/2>frame.width+.08) return;
  const p={...brush(frame),...spec.finish};
  if (spec.light != null) sconce(p,spec.light,base+5.56,0);
  const paint = spec.railColor ?? p.rail;
  let stair, approach=frame;
  if (side) {
    // A stoop parallel to the facade. Rotate both the obstacle sweep
    // and the walk connection. Keep the door and hood on the main wall.
    const s=side==="left" ? -1 : 1;
    if (d<2.76 || spec.inset || (s>0 && side!=="right")) return;
    const edge=x+s*span/2;
    const [X,Y]=point(frame,edge,s<0 ? 0 : d);
    const u=-s*frame.v, v=s*frame.u;
    approach={...frame,X,Y,u,v,width:d};
    const [a,b]=point(approach,d/2);
    const gap=entryClearance({...approach,X:a,Y:b,top},faces,streets)(-.5*d,.5*d);
    const run=Math.min(steps[2],gap,s<0 ? edge : frame.width-edge);
    if (run<.53 || clear(Math.min(-span/2,s*span/2+s*run)-.08,
                         Math.max(span/2,s*span/2+s*run)+.08)<d+.1) return;
    stair={x:d/2,width:d-.24,run,clear:gap,mapped:false};
    stair.flight=stairs({...brush(approach),...spec.finish},stair.x,stair.width,0,base,run,paint,false,spec.rails);
    if (!stair.flight) return;
    rail(p,x-span/2,x+span/2,d-.185,base,false,paint);
    const far=x-s*(span/2-.18);
    p.box(far,base,d-.185,.204,3.03,.204,paint);
    rail(p,.22,d-.07,far,base,true,paint);
  } else {
    stair = stairRun(b,frame,faces,streets,steps,d);
    stair.width = Math.min(span-.14,stair.width);
    stair.x = Math.min(x+span/2-stair.width/2,Math.max(x-span/2+stair.width/2,stair.x));
    // Recheck the entire sweep at its seated centre. A mapped stair can
    // be wider than the landing or slightly to one side of the door.
    stair.clear = clear(stair.x-x-stair.width/2-.12,stair.x-x+stair.width/2+.12);
    stair.run = Math.min(stair.run,stair.clear-d);
    stair.flight=stairs(p,stair.x,stair.width,d,base,stair.run,paint,!!spec.divider,spec.rails);
    if (!stair.flight) return;
    stair.run+=d;
  }
  if (spec.screen) {
    const [l,r]=spec.screen;
    if (!spec.inset || d<spec.inset || l<x-span/2 || r>x+span/2 || r-l<.45 ||
        (l<stair.x+stair.width/2+.17 && r>stair.x-stair.width/2-.17) ||
        (l<center+width/2 && r>center-width/2)) return;
    const z=spec.inset-.22;
    for (const a of [l,r]) p.box(a,base,z,.24,top-base,.25,p.trim);
    for (const y of [base+.06,base+2.8,top-.32]) p.box((l+r)/2,y,z,r-l,.224,.288,p.trim);
    latticework(p,l,r,base+.24,top-.29,z);
  }
  p.box(x,-.13,d/2,span-.08,base-.09,d+.17,spec.apron ?? 0xa59a89);
  p.box(x,base-.22,d/2,span+.098,.22,d+.1,p.tread);
  for (let i=0; i<leaves; i++)
    door(p,center+(i-(leaves-1)*.5)*(spec.doorPitch ?? width-.09),base,0,width,p.accent,spec.lite);
  if (spec.doorHead) {
    if (top-base<7.42+spec.doorHead) return;
    p.box(center,base+7.29,.086,width,spec.doorHead,.232,p.accent);
    p.box(center,base+7.36,.194,width-.36,spec.doorHead-.13,.06,0x36302a);
  }
  const glassSpan=spec.surround ?? span;
  if (spec.sideLights && (!supported(frame,x,glassSpan,base,base+7.22) ||
      !sideLights(p,x,base,glassSpan,width))) return;
  if (spec.transom) {
    const y=base+7.33, h=spec.transom, n=spec.lights ?? 5;
    if (y+h+.23>top || !supported(frame,x,span,base+.01,top)) return;
    p.box(x,y-.07,.119,span,h+.19,.245,p.trim);
    const step=(glassSpan-.19)/n;
    for (let i=0;i<n;i++) {
      const a=(i-(n-1)*.5)*step;
      p.glass(x+a,y+.053,.253,step-.087,h-.116,0x344858,
        [span+2,10.5,p.row%793+x,HOME],[a,7.33+h/2,step-.087,h-.116]);
    }
    p.box(x,y+h,.126,span,top-y-h,.304,p.trim);
    p.box(x,y+h+.04,.192,span+.13,.126,.416,p.trim);
    const pier=(span-glassSpan)*.5;
    if (pier>.12) for (const s of [-1,1]) {
      const at=x+s*(span-pier)/2;
      p.box(at,base,.14,pier+.04,top-base-.22,.332,p.trim);
      p.box(at,base,.214,pier+.154,.58,.45,p.trim);
      p.box(at,top-.65,.219,pier+.17,.39,.463,p.trim);
    }
  }
  for (const s of [-1,1]) {
    const a = x+s*(span/2-.18);
    if (posts && d>1.54) column(p,a,d-.43,base,top-.205,spec.post ?? .361);
    if (!side && base>1.82 && d>1.04 && (!spec.rails || spec.rails.includes(s)))
      rail(p,.22,d-.07,a,base,true,paint);
  }
  if (hood && available > 1.15) {
    const depth=Math.min(available-.16,spec.projection ?? (posts ? d+.16 : 2.22));
    if (spec.pilasters) {
      const h=top-base;
      for (const s of [-1,1]) {
        const a=x+s*(span/2-.56);
        p.box(a,base,.078,1.12,h-.18,.242,p.trim);
        p.box(a,top-2.29,.239,.57,2.03,.365,p.trim);
        p.box(a,top-1.33,depth*.41,.5,.57,depth*.83,p.trim,0,1.48/depth);
      }
      p.box(x,base+7.24,.095,span-.15,h-7.24,.251,p.trim);
    }
    const hoodBrush=spec.brackets ? {...p,trim:spec.brackets} : p;
    if (hood==="hip") {
      const rise=spec.hoodRise??2.12;
      if (spec.inset || depth<1.5 || !(rise>.6 && rise<3) ||
          !supported(frame,x,span+.47,top-.5,top+rise+.25)) return;
      const half=span/2+.2, edge=top+.11;
      p.box(x,top-.42,depth/2,span+.24,.46,depth+.1,p.trim);
      p.box(x,top-.059,depth/2,2*half,.17,depth+.28,p.trim);
      const at=(i,j,h=edge)=>[...point(frame,x+i,j),h];
      const a=at(-half,-.11), b=at(-half,depth+.14), c=at(half,depth+.14), e=at(half,-.11);
      // On Brattle the sides of the hood run into the two jambs
      // of the stair light. Keep a ridge across the full sill.
      if (spec.ridge==null) {
        const peak=at(0,-.11,edge+rise);
        ctx.caps.push([a,b,peak],[b,c,peak],[c,e,peak]);
      } else {
        const ridge=spec.ridge/2;
        if (!(ridge>0 && ridge<half)) return;
        const left=at(-ridge,-.11,edge+rise), right=at(ridge,-.11,edge+rise);
        ctx.caps.push([a,b,left],[b,c,right],[b,right,left],[c,e,right]);
      }
      if (p.fine && spec.ridge) {
        for (let i=-3;i<=3;i++) p.box(x+i*(span-.49)/6,top-.472,depth+.067,.197,.331,.197,p.accent);
        for (const s of [-1,1]) for (let i=0;i<2;i++)
          p.box(x+s*(span/2+.129),top-.472,depth*(.31+i*.43),.21,.331,.193,p.accent);
      }
    } else canopy(hoodBrush,x,span+.16,depth,top,hood,spec.canopyColor);
    if (!posts && !spec.pilasters && !spec.transom && hood!=="awning") for (const s of [-1,1]) {
      const a=x+s*(span/2-.31);
      p.box(a,top-1.32,.154,.22,1.19,.378,hoodBrush.trim);
      p.box(a,top-.975,depth*.34,.211,.238,depth*.65,hoodBrush.trim,0,1.31/depth);
    }
  }
  const walk=spec.drive && stair && {x:stair.x,run:stair.run,width:stair.width,
    drive:spec.drive,concrete:true,verge:0};
  return { frame:approach, stair, shell:faces, walk };
}
