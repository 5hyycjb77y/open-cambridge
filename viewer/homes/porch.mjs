import { HOME } from "../rooms.js";
import { canopy, stairRun } from "./entrance.mjs";
import { local, point, wallFrame, backing, openWalls, supported } from "./frame.mjs";
import { entryClearance } from "../entry.js";
import { column, door, latticework, rail, sconce, sideLights, stairs, windowGroup } from "./joinery.mjs";

function skirt(p, w, depth, y, z, apron) {
  const { box, trim, fine } = p, c = w/2, ht = y-.49;
  const lattice = apron === "lattice" && ht > .9;
  const paint = lattice ? 0x484543 : apron ?? 0x9b978e;
  box(c, -.16, z-depth/2-(lattice ? .27 : .06), w-.22, Math.max(.18, ht+.21), depth+.08, paint);
  if (lattice) {
    for (const x of [.26,c,w-.26]) box(x, 0, z-.046, .37, ht+.03, .177, trim);
    box(c, .12, z-.063, w-.22, .17, .16, trim);
    if (fine) latticework(p,.32,w-.32,.23,ht,z-.108);
  }
}

// The top of the sandwich is the floor datum for all railings, doors
// and stair posts. Return the soffit datum for the supporting columns.
function deck(p, w, depth, y, z) {
  const { box, trim } = p, c = w/2;
  box(c, y-.54, z-depth/2, w+.05, .445, depth+.09, trim);
  box(c, y-.106, z-depth/2+.022, w+.175, .117, depth+.225, p.tread);
  box(c, y-.37, z+.05, w+.15, .083, .161, 0x9d9282);
  box(c, y-.582, z+.052, w+.21, .135, .238, trim);
  box(c, y-.84, z-.193, w-.065, .28, .57, trim);
  return y-.84;
}

function enclosure(p, w, base, top, pattern, panels, measured) {
  const h = Math.min(5.96, top-base-2.49), sill = Math.min(3.1, top-base-h-.71);
  if (panels) {
    p.box(w/2, base-.09, .054, w, top-base-.08, .154, panels);
    for (let i = 1; i < pattern.length; i++) p.box(w*i/pattern.length, base, .158, .1, sill, .08, p.trim);
    p.box(w/2, base, .14, w+.07, .22, .17, p.trim);
  }
  if (measured) return;
  const inset = .47, bay = (w-2*inset)/pattern.length;
  for (let i = 0; i < pattern.length; i++) {
    windowGroup(p, inset+(i+.5)*bay, base, bay-.23, pattern[i],
      { sill, h, z: panels ? .145 : 0, pattern: p.enclosed ?? "plain" });
  }
}

// At 390 Broadway the paired shafts share three stone pedestals.
// Work from the post centres so neither shaft hangs off its cap.
function pedestals(p, spec, floor, w) {
  const height=floor+2.98, depth=1.57, z=-.34;
  for (const [x,width] of spec.piers) {
    if (x-width/2<0 || x+width/2>w) return;
    p.box(x,-.14,z,width,height+.08,depth,0x79716a);
    p.box(x,height-.17,z,width+.17,.22,depth+.22,0xaaa398);
    if (p.fine) {
      // The course joints are schematic. Stagger them at each lift.
      const count=Math.round(height/1.03), h=(height-.15)/count;
      for (let i=0;i<count;i++) {
        const split=width*(i%2 ? .38 : .62), a=x-width/2;
        for (const [l,r] of [[0,split],[split,width]]) {
          const stone=[0x645f59,0x58504d,0x6c6966,0x615e5c][(i+(l ? 1 : 0))%4];
          p.box(a+(l+r)/2,i*h,z,r-l-.052,h-.047,depth+.102,stone);
        }
      }
    }
  }
  return spec.posts.every(a=>spec.piers.some(([x,width])=>Math.abs(x-a)+(spec.post+.17)/2<=width/2));
}

function gallery(p, floor, top, w, depth, stairs, opt, level, roof, second) {
  const { x, width } = stairs;
  const left = x-width/2, right = x+width/2;
  const full = level || opt.stairSide || opt.vestibule;
  // Keep the rails between the two flights of a paired entry. Both
  // openings use the actual width after seating between the posts.
  const spans = full ? [[0,w]] : second ?
    [[0,left],[right,second.x-second.width/2],[second.x+second.width/2,w]] :
    [[0,left],[right,w]];
  const posts = opt.posts ?? [.42, w-.42];
  const near = -.265;
  const seat=!level && opt.piers ? floor+3.03 : floor;
  for (const a of posts) column(p, a, near, seat, top, opt.post ?? .46);
  if (opt.solidRail?.includes(level)) {
    for (const [l,r] of spans) if (r-l>.28) {
      p.box((r+l)/2,floor,near,r-l-.07,2.94,.26,p.wall);
      p.box((r+l)/2,floor+2.92,near,r-l+.024,.131,.4,p.trim);
    }
  } else if (level || opt.rail !== false) {
    for (let i = 1; i < posts.length; i++) {
      const a = posts[i-1], b = posts[i];
      for (const [l,r] of spans) rail(p,Math.max(a,l),Math.min(b,r),near,floor);
    }
  }
  for (const a of [posts[0],posts.at(-1)]) {
    if (opt.vestibule && a===posts[0]) continue;
    if (opt.wrap?.[a < w/2 ? 0 : 1]) continue;
    const d = a < w/2 ? opt.depthLeft ?? depth : opt.depthRight ?? depth;
    const side = a < w/2 ? "left" : "right";
    if (!level && opt.stairSide === side) {
      const lo=side==="right" ? -right : left-d, hi=lo+width;
      rail(p,-d+.08,lo,a,floor,true);
      rail(p,hi,near,a,floor,true);
    } else if (d > 1) rail(p,-d+.08,near,a,floor,true);
  }
  if (!full) {
    for (const a of spans.flat().slice(1,-1)) {
      if (a < 0 || a > w || posts.some(px => Math.abs(px-a)<.37)) continue;
      column(p,a,near,floor,floor+3.13,.272,p.rail);
    }
  }
  if (roof) {
    p.box(w/2,top+.453,-depth/2,w,.083,depth,p.trim);
    p.box(w/2, top, -.2, w+.15, .55, .56, p.trim);
    p.box(w/2, top+.49, -.188, w+.3, .162, .82, p.trim);
  }
}

// A gallery can turn more than once at a tower. Follow the actual
// footprint segments from the end post to the adjoining wall. Each
// return gets its own handrail and apron. Close the two small fans
// between those segments and the rectangular floor and soffit.
function turnGallery(b, ctx, spec, frame, shell, depth, top) {
  const {walls,brush,caps,floors}=ctx;
  for (const [j,segments] of spec.wrap.entries()) {
    if (!segments) continue;
    const edge=j ? frame.width : 0;
    let last=point(frame,edge);
    const inner=point(frame,edge,-depth);
    const fan=(a,b)=>{
      const tri=[inner,a,b];
      if (!j) tri.reverse();
      caps.push(tri.map(q=>[...q,floors[0]-.024]),
        tri.reverse().map(q=>[...q,top-.19]));
    };
    for (const [i,bearing] of segments) {
      const f=wallFrame(b,walls[i],bearing);
      if (!f) return false;
      const start=point(f,j ? 0 : f.width), end=point(f,j ? f.width : 0);
      if (Math.hypot(last[0]-start[0],last[1]-start[1])>.13) return false;
      const p=brush(f), w=f.width;
      backing(shell,f,0,w,0,.01,floors[0]-.05);
      p.box(w/2,floors[0]-.47,0,w+.043,.47,.15,p.trim);
      p.box(w/2,top-.75,0,w+.058,.69,.26,p.trim);
      rail(p,0,w,-.094,floors[0]);
      column(p,j ? w : 0,-.094,floors[0],top-.54,.25);
      fan(last,end);
      last=end;
    }
    // On the left a projecting window hides the short cheek against
    // the wall behind. On the right the tower provides that wall.
    const [x,d]=local(frame,...last);
    if (!j) {
      if (d<=-depth || x>=0) return false;
      const [X,Y]=point(frame,x);
      backing(shell,{X,Y,u:-frame.v,v:frame.u,reg:frame.reg},-d,depth,0,.01,top);
      fan(last,point(frame,x,-depth));
    } else fan(last,point(frame,spec.to ?? edge,-depth));
  }
  return true;
}

// The surveyed stair polygon can include the newel and a corner pier.
// Keep the clear opening inside that survey and between the actual posts.
export function betweenPosts(stair, spec, w) {
  const posts=spec.posts ?? [.42,w-.42];
  const margin=(spec.post ?? .46)/2+.065;
  let a=stair.x-stair.width/2, b=stair.x+stair.width/2;
  for (const x of posts) {
    if (x<stair.x) a=Math.max(a,x+margin);
    else b=Math.min(b,x-margin);
  }
  for (const [x,width] of spec.piers ?? []) {
    if (x<stair.x) a=Math.max(a,x+width/2+.12);
    else b=Math.min(b,x-width/2-.12);
  }
  if (b-a<2.5) return false;
  stair.x=(a+b)/2;
  stair.width=b-a;
  return true;
}

// A porch outside the City wall gets no cuts. Check the projecting
// gallery, its cap and the steps as separate sweeps from their own bases.
function projecting(b, spec, ctx, main) {
  const { faces, brush, streets, floors } = ctx;
  const { width:w, left, depth, cap, steps, doors, divider } = spec;
  const base=floors[0], mid=left+w/2, roof=spec.overhang ?? depth;
  if (depth<1.5 || depth>9 || !supported(main,mid,w,.46,cap+.23)) return;
  const [cx,cy]=point(main,mid);
  const gap=entryClearance({...main,X:cx,Y:cy,top:cap},faces,streets)(-w/2-.2,w/2+.2);
  if (roof<depth || gap<roof+.33) return;
  const [X,Y]=point(main,left,depth);
  const frame={...main,X,Y,width:w};
  const stair=stairRun(b,frame,faces,streets,steps);
  if (!betweenPosts(stair,spec,w)) return;
  const p=brush(frame);
  stair.flight=stairs(p,stair.x,stair.width,0,base,stair.run,p.stair,divider);
  if (!stair.flight) return;
  for (const x of doors) door(p,x,base,-depth,spec.doorWidth,p.accent,spec.groundLite);
  if (spec.light != null) sconce(p,spec.light,base+5.31,-depth);
  skirt(p,w,depth,base,0,spec.apron);
  deck(p,w,depth,base,0);
  gallery(p,base,cap-.78,w,depth,stair,spec,0,false);
  const eave = roof-depth;
  p.box(w/2,cap-.33,eave-roof/2,w,.19,roof,p.trim);
  p.box(w/2,cap-.8,-.19,w+.12,.61,.55,p.trim);
  p.box(w/2,cap-.65,eave-.135,w+.27,.428,.35,p.trim);
  p.box(w/2,cap-.17,eave-roof/2,w+.25,.21,roof+.53,0x545251,0,-.52/roof);
  p.box(w/2,cap-.89,-.14,w+.14,.28,.419,p.trim);
  if (p.fine) for (let x=.34; x<w; x+=.39) p.box(x,cap-.76,.12,.103,.51,.134,p.trim);
  if (spec.screen) latticework(p,...spec.screen,base+.33,cap-.81,-.151);
  return { shell:faces, frame, stair, depth };
}

export function porch(b, spec, ctx, main) {
  if (spec.projecting) return projecting(b,spec,ctx,main);
  const { faces, walls, use, brush, streets } = ctx;
  const { open, returns = [], omit = [], closeBay = [], steps, doors, extra, upper, enclosed } = spec;
  const full = use(spec.face, ctx.bearing);
  if (!full || !main || Math.abs(full.width-spec.width) > .1) return;
  let frame = full, keep;
  if (spec.partial!=null) {
    // One continuous street plane across two different building parts.
    // Split at an original vertex and clip the porch portion only.
    const left=full.tris.flatMap(([,s])=>s.map(x=>(full.start-x)*full.sign))
      .find(a=>Math.abs(a-spec.partial)<.025);
    if (!open || spec.wing || returns[0]!=null || !(left>2 && full.width-left>4)) return;
    const [X,Y]=point(full,left);
    frame={...full,X,Y,width:full.width-left};
    keep={reg:full.reg,front:full,left};
  } else if (spec.wing) {
    const {left=0,right=full.width}=spec.wing;
    const split=left || right;
    if (main.reg !== full.reg || split<5 || full.width-split<5 || !spec.depth) return;
    const [X,Y]=point(full,left);
    frame={...full,X,Y,width:right-left};
  }
  const w = frame.width, front = frame.reg.cut;
  const cheeks = closeBay.map(([i])=>i);
  if ([...returns,...omit,...cheeks].some(i=>i!=null && !walls[i])) return;
  const [start, d] = local(frame, main.X, main.Y);
  const depth = spec.depth ?? -d;
  if (!(depth >= 1.9 && depth <= 14)) return;
  const floors = ctx.floors;
  const top = spec.cap ?? floors[open] ?? front;
  const shared = [];
  for (const [j,i] of returns.entries()) {
    if (i==null) continue;
    const side = wallFrame(b,walls[i],spec.angles?.[j] ?? ctx.bearing+(j ? -90 : 90));
    if (!side) return;
    const ends = [local(frame,side.X,side.Y),local(frame,...point(side,side.width))];
    if (Math.min(...ends.map(([x,d]) => Math.hypot(x-(j ? w : 0),d)))>.29) return;
    if (side.width>depth+.59) {
      if (!spec.shared?.includes(i)) return;
      shared.push({reg:side.reg,front:frame,depth});
    }
  }
  const cuts = new Map();
  if (spec.wing?.right) {
    const {endWall,inset}=spec.wing;
    const edge=wallFrame(b,walls[endWall],ctx.bearing-90);
    if (!edge || edge.width<inset+.49 || Math.hypot(...local(edge,...point(full,full.width)))>.15) return;
    cuts.set(edge.reg,top);
    ctx.taken.add(edge.reg);
    shared.push({reg:edge.reg,front:full,depth:inset});
  }
  if (open) {
    if (top <= floors[open-1]+7.4 || top > frame.reg.hi+.4) return;
    for (const i of [spec.face, ...returns]) if (i!=null) cuts.set(walls[i].reg, top);
    for (const i of omit) cuts.set(walls[i].reg, Infinity);
  }
  for (const i of [...returns,...omit,...cheeks]) if (i!=null) ctx.taken.add(walls[i].reg);
  const shell = openWalls(faces,cuts,keep ? [...shared,keep] : shared);
  if (keep) walls[spec.face].tris=shell.filter(t=>t[2]===full.reg);
  for (const edge of shared) {
    // One long wall also frames the open end of the porch. Preserve
    // the rest as a supported run for the usual side-window generator.
    const kept=shell.filter(t=>t[2]===edge.reg);
    if (ctx.seen?.some(([i])=>walls[i]?.reg===edge.reg)) {
      walls.find(t=>t.reg===edge.reg).tris=kept;
      continue;
    }
    const s=kept.flatMap(([pts,s])=>s.filter((_,i)=>pts[i][2]<top-.15));
    if (!s.length) return;
    const reg={...edge.reg,min:Math.min(...s),max:Math.max(...s)};
    ctx.returnFaces ??= [];
    for (const [pts,s] of kept) ctx.returnFaces.push([pts,s,reg]);
  }
  if (open) {
    // A three-decker can have its open gallery and an angled bay
    // simplified into a single wall. Rebuild the adjacent cheek too.
    if (spec.wing?.right) {
      const {right,turn,end,inset,lights}=spec.wing;
      if (!(right<turn && turn<end && end<full.width && inset>0 && inset<depth)) return;
      const line=[[right,-inset],[turn,0],[end,0],[full.width,-inset]];
      for (let k=0;k<3;k++) {
        const [a,z]=line[k], [b,t]=line[k+1], dx=b-a, dz=t-z;
        const [X,Y]=point(full,a,z), span=Math.hypot(dx,dz);
        const run={X,Y,u:(full.u*dx+full.v*dz)/span,v:(full.v*dx-full.u*dz)/span,reg:full.reg};
        backing(shell,run,0,span,0,.01,top);
        const [x,width]=lights[k];
        if (x<width/2+.08 || x+width/2>span-.08) return;
        const p=brush(run);
        for (const floor of floors) {
          if (!windowGroup(p,x,floor,width,1,{sill:1.63,h:5.97})) return;
          p.box(span/2,floor-.26,.079,span+.11,.25,.31,p.trim);
        }
      }
      for (const j of [0,2]) {
        const [a,d]=line[j], [b,e]=line[j+1];
        ctx.caps.push([[a,d],[b,e],[d ? a : b,0]].map(([x,z])=>[...point(full,x,z),top-.038]));
      }
    } else if (spec.wing) {
      const { left, turn, inset, lights }=spec.wing;
      if (!(turn>0 && turn<left && inset>0 && inset<depth)) return;
      const [X,Y]=point(full,turn);
      const length=Math.hypot(left-turn,inset);
      const angle={X,Y,reg:full.reg,u:(full.u*(left-turn)-full.v*inset)/length,
        v:(full.v*(left-turn)+full.u*inset)/length};
      backing(shell,full,0,turn,0,.01,top);
      backing(shell,angle,0,length,0,.01,top);
      backing(shell,{...frame,u:-frame.v,v:frame.u},inset,depth,0,.01,top);
      for (const [face,span,center,width] of [[full,turn,...lights[0]],[angle,length,...lights[1]]]) {
        if (center-width/2<.08 || center+width/2>span-.08) return;
        for (const floor of floors)
          if (!windowGroup(brush(face),center,floor,width,1,{sill:2.14,h:5.75})) return;
      }
      // A small soffit covers the angled return under the level roof.
      const corners=[[turn,0],[left,0],[left,-inset]].map(([x,z])=>[...point(full,x,z),top-.035]);
      ctx.caps.push(corners.reverse());
    }
    // Rebuild only the revealed portion, including a missing angled cheek
    // where a filled porch ran right into a bay.
    const from=spec.from ?? Math.max(-.035,start-.05), to=spec.to ?? Math.min(w+.035,start+main.width+.05);
    if (from>=to) return;
    // On a shed roof the back of the void can be considerably higher
    // than the front fascia. Seat the replacement under the actual seam.
    let back=top;
    if (spec.backEave!=null) {
      back=main.tris.flatMap(([pts])=>pts).find(p=>Math.abs(p[2]-spec.backEave)<.02)?.[2];
      if (!(back>top && back<top+5 && Math.abs(depth+d)<.07)) return;
    }
    backing(shell, frame, from, to, -depth+.049, .01, back+.04);
    if (spec.vestibule) {
      // The small glassed-in entry and the open sitting porch share
      // one shed roof. Close the return between them at the deck.
      const x=spec.vestibule;
      if (open!==1 || x<=4 || x>=w-4 || returns[0]!=null || !spec.posts ||
          spec.posts[0]<x || doors.some(d=>d<1.65 || d>x-1.65)) return;
      backing(shell,frame,0,x,0,.01,top);
      const [X,Y]=point(frame,x);
      backing(shell,{X,Y,u:frame.v,v:-frame.u,reg:frame.reg},-depth,0,0,.01,top);
    }
    if (spec.wrap && !turnGallery(b,ctx,spec,frame,shell,depth,top)) return;
    for (const [j, limit] of [spec.depthLeft,spec.depthRight].entries()) {
      if (closeBay.length || limit==null || limit>=depth) continue;
      const [X,Y]=point(frame,j ? w : 0);
      const sign = j ? -1 : 1;
      const flank={X,Y,u:-frame.v*sign,v:frame.u*sign,reg:frame.reg};
      backing(shell,flank,j ? -depth : limit,j ? -limit : depth,0,.01,top+.01);
    }
    for (const [i, angle, left = 0, right] of closeBay) {
      const side = wallFrame(b, walls[i], angle);
      if (!side) return;
      // Use the exact cut in a partially filled cheek. The drawing is
      // rounded to hundredths of a foot, the measured vertices are not.
      const edges=side.tris.flatMap(([,s])=>s.map(x=>(side.start-x)*side.sign));
      const snap=x=>edges.find(a=>Math.abs(x-a)<.025);
      const from=left === 0 ? 0 : snap(left), end=right == null ? side.width : snap(right);
      if (!(from>=0 && end<=side.width && end>from)) return;
      const start=shell.length;
      backing(shell, side, from, end, .018, .01, top+.012);
      // Use the new return in the same signed coordinate system as the
      // original triangles when checking the support of a window.
      for (const [pts] of shell.slice(start)) {
        const s=pts.map(([x,y])=>x*side.reg.ny-y*side.reg.nx);
        walls[i].tris.push([pts,s,side.reg]);
      }
    }
  }
  const notch=spec.notch ?? 0;
  if (notch<0 || notch>depth-1.2 || (notch && !open)) return;
  // Where the stair meets a side return, use the return for its guide,
  // obstacle sweep and path. Keep the gallery in its original frame.
  let approach = frame;
  if (spec.stairSide) {
    const j=spec.stairSide==="right" ? 1 : 0;
    if (!open || notch || returns[j]==null || (!j && spec.stairSide!=="left")) return;
    const edge=wallFrame(b,walls[returns[j]],ctx.bearing+(j ? -90 : 90));
    if (!edge || edge.width<depth-.1) return;
    const [X,Y]=point(edge,j ? 0 : edge.width-depth);
    approach={...edge,X,Y,width:depth};
  }
  const stair = stairRun(b, approach, shell, streets, steps,-notch);
  if (stair.width < 2.5 || stair.run < .5) return;
  if (open && !betweenPosts(stair,spec.stairSide ? {post:spec.post} : spec,approach.width)) return;
  const p = brush(frame);
  let second;
  if (spec.secondSteps) {
    if (!open || spec.stairSide || notch || spec.vestibule || doors.length!==2) return;
    second=stairRun(b,frame,shell,streets,spec.secondSteps);
    if (!betweenPosts(second,spec,w) || second.x-stair.x<(second.width+stair.width)/2+.49 ||
        Math.abs(doors[0]-stair.x)>stair.width/2 || Math.abs(doors[1]-second.x)>second.width/2) return;
    second.flight=stairs(p,second.x,second.width,0,floors[0],second.run,p.stair);
    if (!second.flight) return;
  }
  if (spec.balcony || spec.roofDoor!=null) {
    // The flat top of an enclosed porch doubles as a landing. Pin
    // the upstairs threshold to the deck and to the supporting wall.
    const [at,...posts]=spec.balcony ?? [spec.roofDoor];
    const height=front, first=posts[0], last=posts.at(-1);
    const [x,gap]=local(main,...point(frame,at,-depth));
    if (!Number.isFinite(floors[1]) || Math.abs(front-floors[1])>.12 ||
        Math.abs(gap)>.15 || !supported(main,x,3.26,height+.025,height+7.48) ||
        !supported(frame,at,3.26,front-.31,front-.01)) return;
    if (spec.balcony) {
      if (open || posts.length<2 || first<.13 || last>w-.13 || at<first+1.74 || at>last-1.74) return;
    } else if (open!==1 || Math.abs(top-front)>.05 || depth<3) return;
    for (let i=0;i<posts.length;i++) {
      const a=posts[i];
      if (i && a-posts[i-1]<.52) return;
      p.box(a,height,-.23,.33,3.16,.33,p.rail);
      p.box(a,height+3.12,-.23,.47,.146,.47,p.rail);
      if (i) rail(p,posts[i-1],a,-.23,height);
    }
    if (posts.length) for (const a of [first,last]) rail(p,-depth+.11,-.23,a,height,true);
    door(brush(main),x,height,0,3.09,p.accent,"french");
  }
  stair.flight=stairs(brush(approach), stair.x, stair.width, -notch, floors[0], stair.run, p.stair);
  if (!stair.flight) return;
  stair.run-=notch;
  stair.clear-=notch;
  if (stair.run<=0) return;
  const z = open && !spec.vestibule ? -depth+.074 : 0;
  for (const x of doors) door(p,x,floors[0],z,spec.doorWidth,spec.groundPaint??p.accent,spec.groundLite);
  if (spec.backSurround) {
    const w=spec.backSurround, x=doors[0];
    if (z>=0 || doors.length!==1 || x<w/2 || x+w/2>frame.width ||
        !sideLights(p,x,floors[0],w,spec.doorWidth,z)) return;
    p.box(x,floors[0]+7.27,z+.18,w+.07,.45,.372,p.trim);
    p.lamp(x,top-.97,-depth+.77,.48,.295,.48);
  }
  if (spec.surround) {
    const x=doors[0], width=spec.surround, y=floors[0]+7.36;
    if (z!==0 || x<width/2 || x+width/2>(spec.vestibule ?? w) ||
        !sideLights(p,x,floors[0],width,spec.doorWidth ?? 3.3)) return;
    const h=Math.min(1.48,top-y-.39);
    if (h>.48) {
      p.box(x,y-.15,.11,width,h+.24,.241,p.trim);
      if (h>.84) {
        const span=width-.31;
        for (let i=-1;i<=1;i++) {
          const a=span*i/3;
          p.glass(x+a,y,.244,span/3-.13,h-.13,0x354859,
            [width+2,10,p.row%793+x,HOME],[a,7.36+h/2,span/3-.13,h-.13]);
        }
      }
    }
  }
  if (spec.light != null) sconce(p,spec.light,floors[0]+5.4,z);
  if (open) {
    skirt(p,w,depth-notch,floors[0],-notch,spec.apron);
    if (spec.piers && !pedestals(p,spec,floors[0],w)) return;
    if (notch) {
      // The stair begins within the deck. Split its front strip into
      // two short returns, leaving the mapped opening clear.
      for (const [a,b] of [[0,stair.x-stair.width/2],[stair.x+stair.width/2,w]]) {
        if (b-a<.44) return;
        const [X,Y]=point(frame,a);
        const side=brush({...frame,X,Y});
        skirt(side,b-a,notch,floors[0],0,spec.apron);
        deck(side,b-a,notch,floors[0],0);
      }
    }
    for (let i=0; i<open; i++) {
      const end = i+1===open ? top : floors[i+1];
      deck(p,w,depth-(i ? 0 : notch),floors[i],i ? 0 : -notch);
      const roof = Math.abs(end-front)<.2 && (!floors[i+1] || spec.cap);
      gallery(p,floors[i],end-(roof ? .65 : .84),w,depth,stair,spec,i,roof,second);
      if (i && upper?.[i-1] != null) door(p,upper[i-1],floors[i],z,3,spec.upperPaint);
    }
    if (floors[open] && !spec.cap) {
      deck(p,w,depth,top,0);
      if (!enclosed && top >= front-.4) {
        const ht = spec.pergola ?? 3.16;
        if (ht < 2.9 || (spec.pergola && top+ht+.55 > main.reg.hi)) return;
        gallery(p,top,top+ht,w,depth,stair,{...spec,post:spec.pergola ? .36 : .287},open,false);
        if (spec.pergola) {
          // The top landing has spaced rafters rather than a solid roof.
          const span=spec.posts.at(-1)+.33, y=top+ht;
          for (const z of [-.265,-depth+.075])
            p.box(span/2,y-.24,z,span+.43,.41,.252,p.trim);
          const bays=Math.ceil(span/2.46);
          for (let i=0; i<=bays; i++)
            p.box(i*span/bays,y+.156,-depth/2+.28,.158,.362,depth+.83,p.trim);
        }
        if (upper?.[open-1] != null) door(p,upper[open-1],top,-depth+.03,3,spec.upperPaint);
      }
    }
  } else {
    p.box(w*.5,-.13,.03,w,floors[0]+.1,.17,spec.apron ?? 0x999187);
    p.box(w*.5,floors[0]-.34,.092,w+.05,.28,.28,p.trim);
  }
  for (const [x, span, count, opt={}] of spec.backWindows ?? []) {
    for (let i=0; i<open; i++) {
      if (opt.levels && !opt.levels.includes(i)) continue;
      if (!windowGroup(p,x,floors[i],span,count,{...opt,z:-depth+.074})) return;
    }
  }
  if (spec.pediment) {
    const [x,span,d,y]=spec.pediment;
    canopy(p,x,span,d,y,"pediment");
    for (const a of [x-span/2+.47,x+span/2-.47]) column(p,a,d-.34,floors[0]-.21,y-.17,.369);
  }
  if (enclosed) {
    for (let level=Math.max(1,open); level<floors.length; level++) {
      const base = floors[level], end = floors[level+1] ?? front;
      const measured = i => ctx.seen?.some(([index]) => i === index);
      enclosure(p,w,base,end,enclosed,spec.panels,measured(spec.face));
      for (const [j,index] of returns.entries()) {
        if (measured(index)) continue;
        const side = wallFrame(b,walls[index],ctx.bearing+(j ? -90 : 90));
        if (side && side.width>3.25 && side.width<9.5)
          windowGroup(brush(side),side.width/2,base,Math.min(5.4,side.width-1.28),spec.side ?? 1,
            { sill:2.65, h:Math.min(5.42,end-base-3.5), pattern:"plain" });
      }
    }
  }
  // A covered gallery in the model may have an additional thin shed
  // projecting over the stair. Fit its fascia to that edge.
  if (extra) {
    const [x, span, depth, height] = extra;
    p.box(x,height-.3,depth-.09,span+.03,.305,.25,p.trim);
    for (const a of [x-span*.5,x+span*.5]) p.box(a,height-.15,depth/2,.137,.275,depth,p.trim,0,-.1);
  }
  for (const a of [.168,w-.168]) {
    if (enclosed) p.box(a,open ? floors[1] : floors[0],.145,.326,front-(open ? floors[1] : floors[0]),.29,p.trim);
  }
  p.box(w*.5,front-.36,.08,w+.28,.36,.35,p.trim);
  return { shell, stair, frame:approach, depth, second };
}
