// 40 Huron Ave. The porch, two tiers of trim and rounded window
// heads follow CHC 182795. The oblique view in 182796 also shows
// where the deck rail turns the corner. Dimensions are Walk feet.
import { HOME } from "../rooms.js";
import { local, openWalls, point, supported } from "./frame.mjs";
import { stairRun } from "./entrance.mjs";
import { column, stairs } from "./joinery.mjs";
import { arch } from "./masonry.mjs";

const slate=0x454351, edge=0xd1cbbd, glass=0x303d4e, shade=0x232128;

// The glass consists of two lights. Small pieces of the upper casing
// cover the corners above the arc, including on the Palladian sash.
function light(p,x,y,w,h,kind) {
  const {box,trim,sash,fine}=p;
  const side=kind==="side", high=kind==="fan", attic=kind==="attic";
  const span=w-.62, rise=high ? span/2 : side ? 0 : .116*span;
  const bottom=y+.23, top=y+h-.24, spring=top-rise, mid=(bottom+spring)/2;
  box(x,y,.052,w,h-rise,.18,trim);
  box(x,y+.14,.144,w-.37,h-rise-.29,.094,sash);
  box(x,y-.13,.11,w+.26,.236,.442,trim);
  const room=[w+3,Math.max(8.8,h+3.4),p.row%997+x*1.9+y,HOME];
  for (const [a,b] of [[bottom,mid-.058],[mid+.058,top]]) {
    const t=b-a, v=(b+a)/2;
    p.glass(x,a,.216,span,t,glass,room,[0,v-y+1.61,span,t]);
  }
  box(x,mid-.059,.232,span+.07,.118,.102,sash);
  if (side || high || attic) box(x,bottom,.25,.056,top-bottom,.082,sash);
  if (side) {
    box(x,mid+(spring-mid)*.52,.24,span,.074,.073,sash);
    box(x,y+h-.16,.15,w+.21,.23,.39,trim);
    return;
  }
  const r=span*span/(8*rise)+rise/2;
  const n=high ? 18 : 8, step=span/n;
  for (let i=0;i<n;i++) {
    const a=(i+.5)*step-span/2;
    // The centre of the circle is one radius below the crown.
    // Only mask glass above the arc, leaving the fan unobstructed.
    const z=top+Math.sqrt(Math.max(0,r*r-a*a))-r;
    box(x+a,z+.013,.244,step+.008,top-z+.054,.044,sash);
  }
  arch(p,x,spring,.204,span,rise,.156,.127,sash);
  arch(p,x,spring,.113,span+.18,rise+.045,.28,.253,trim);
  arch(p,x,spring+.051,.155,span+.67,rise+.138,.263,.114,edge);
  if (high) box(x,spring-.052,.243,span+.066,.099,.087,sash);
  if (fine) {
    arch(p,x,spring+.13,.084,span+.87,rise+.167,.347,.071,slate);
    for (const s of [-1,1]) {
      const a=x+s*(w/2-.064);
      box(a,y,.171,.107,h-rise,.136,trim);
      box(a,y-.206,.222,.193,.29,.253,trim);
    }
    if (high) for (const a of [-.82,.82]) {
      p.radial(x+Math.sin(a)*rise/2,spring+Math.cos(a)*rise/2,.252,
        .067,rise,.093,-a,sash);
    }
    if (attic) for (let i=1;i<=8;i++) box(x,bottom+i*.391,.248,span,.059,.064,edge);
  }
}

function pilasters(p,w,right) {
  const {box,trim}=p, at=right ? w-.63 : .63;
  box(at,2.83,.144,1.39,19.34,.43,trim);
  box(at,21.78,.238,1.73,.419,.667,edge);
  box(at,22.04,.195,1.93,.337,.791,trim);
  box(w/2,13.12,.056,w,.234,.262,trim);
  box(w/2,13.36,.107,w,.094,.308,slate);
  box(w/2,22.36,.239,w+.4,1.44,.651,trim);
  box(w/2,22.25,.164,w+.29,.189,.631,edge);
  box(w/2,23.51,.481,w+.86,.35,1.18,trim);
  box(w/2,23.81,.839,w+1.31,.175,1.94,trim);
  if (p.fine) {
    box(w/2,23.975,.846,w+1.43,.119,2.11,slate);
    const x=right ? at-1.26 : at+1.26;
    box(x,21.7,.391,.41,2.02,.81,trim);
    box(x,21.39,.409,.68,.47,.918,slate);
    box(x,22.6,.906,.511,.314,1.46,trim,0,1.28);
  }
}

function entry(p,y) {
  const {box,trim,accent}=p, x=6.34, h=7.26;
  box(x,y,.092,5.51,h,.195,trim);
  box(x,y+.03,.209,4.49,h-.026,.108,shade);
  arch(p,x,y+h,.09,4.49,.49,.283,.39,trim);
  arch(p,x,y+h,.11,5.27,.574,.219,.111,edge);
  for (let i=-9;i<=9;i++) {
    box(x+i*.23,y+h-.12,.169,.24,.624-.0049*i*i,.172,accent);
  }
  for (const s of [-1,1]) {
    const a=x+s*1.018;
    box(a,y+.08,.281,1.966,h-.083,.116,accent);
    box(x+s*2.87,y,.194,.286,h,.243,edge);
    if (p.fine) {
      for (const [v,height] of [[.37,1.74],[2.32,1.31],[3.86,2.94]]) {
        box(a,y+v,.354,1.54,height,.085,0x101521);
        box(a,y+v+.085,.408,1.36,height-.17,.068,accent);
      }
      box(x+s*.147,y+2.77,.461,.064,.754,.137,0x988056);
    }
  }
  box(x,y-.064,.379,5.24,.151,.917,edge);
}

// The front of the balcony bends out over the steps. Follow each
// registered segment, including the two short returns against the house.
function balcony(p,w,y) {
  const {box,trim}=p;
  box(w/2,y-1.733,-.096,w+.16,1.69,.29,trim);
  box(w/2,y-1.87,.152,w+.17,.237,.541,edge);
  box(w/2,y-.62,.15,w+.23,.31,.61,edge);
  box(w/2,y-.39,.246,w+.3,.389,.743,trim);
  box(w/2,y,.018,w+.15,.219,.617,slate);
  box(w/2,y+.19,-.115,w+.044,.225,.422,trim);
  box(w/2,y+2.41,-.115,w+.094,.18,.521,trim);
  const count=Math.max(2,Math.round(w/.957));
  for (let i=0;i<count;i++) {
    const x=w*(i+.5)/count;
    p.shaft(x,y+.406,-.115,.205,2.037,trim);
    if (p.fine) {
      p.shaft(x,y+.537,-.115,.371,.649,trim);
      p.shaft(x,y+1.19,-.115,.288,.125,trim);
    }
  }
}

function rail(p,a,b,y) {
  const w=b-a, x=(a+b)/2;
  p.box(x,y+.12,0,w,.176,.327,p.trim);
  p.box(x,y+2.72,0,w+.17,.171,.393,p.trim);
  const n=Math.ceil(w/.715);
  for (let j=0;j<=n;j++) {
    const end=j===0 || j===n;
    const t=a+w*j/n, s=end ? .489 : .136;
    p.box(t,y,0,s,2.786,s,p.trim);
    if (end) p.box(t,y+2.69,0,.598,.261,.588,p.trim);
  }
}

function terrace(p,from,to,y,front,back) {
  const w=to-from, x=(to+from)/2, z=(front+back)/2, depth=front-back;
  p.box(x,-.19,z,w,y-.16,depth,0x86817e);
  p.box(x,y-.369,z,w+.054,.32,depth+.092,p.trim);
  p.box(x,y-.101,z,w+.14,.108,depth+.141,edge);
}

// A raking board has a horizontal projection in two directions.
// Follow the actual vertices along each side of the mansard.
function rakes(ctx,main,slopes) {
  const vertices=slopes.flatMap(f=>f.tris.flatMap(t=>t[0]));
  for (const [low,high] of [[.56,2.66],[12.39,10.32]]) {
    const corner=x=>vertices.find(p=>Math.abs(local(main,...p)[0]-x)<.02);
    const a=corner(low), b=corner(high);
    if (!a || !b || b[2]-a[2]<8.9) return false;
    const dx=b[0]-a[0], dy=b[1]-a[1], d=Math.hypot(dx,dy);
    const p=ctx.brush({X:(a[0]+b[0])/2,Y:(a[1]+b[1])/2,u:dy/d,v:-dx/d});
    const pitch=(b[2]-a[2])/d;
    p.box(0,(a[2]+b[2])/2-.378,0,d+.043,.932,.393,p.trim,pitch);
  }
  return true;
}

function attic(p) {
  // The ocular frame stands vertically off two sloping triangles.
  // A dark lining fills the wedge back to the steeper mansard.
  const x=6.45, y=30.45, z=-1.626, w=2.22;
  p.disk(x,y-1.45,z,2.945,2.9,p.trim);
  const n=p.fine ? 24 : 16;
  for (let i=0;i<n;i++) {
    const a=2*Math.PI*i/n;
    p.radial(x+1.326*Math.sin(a),y+1.326*Math.cos(a),z-.797,
      2.942*Math.tan(Math.PI/n)+.006,.269,1.59,-a,edge);
  }
  p.oval(x,y-w/2,z+.091,w,w,slate,glass,[6,7,p.row%997,HOME],[0,3.4,w,w]);
  p.box(x,y-1.134,z+.168,.083,2.263,.084,slate);
  p.box(x,y-.041,z+.168,2.262,.082,.084,slate);
  arch(p,x,y,z,2.61,1.303,.223,.282,p.trim);
  p.box(x,y-1.65,z-.262,3.68,.26,1.46,p.trim);
  p.box(x,y-1.386,z-.213,3.46,.22,1.12,edge);
  p.box(x,34.23,-3.03,8.204,.37,.855,p.trim);
  if (p.fine) p.box(x,34.59,-2.992,8.484,.135,.992,slate);
}

function stacks(p) {
  // The two eastern stacks are part of the mesh. Add only their
  // stepped caps. The western stack is visible in both front views.
  const brick="#815147", dark=0x312d34;
  p.masonry(22.83,27.1,-12.41,3.03,11.66,3.59,brick);
  for (const [x,z,w,d] of [[-9.91,-12.46,3.12,3.73],[-7.91,-34.1,4.77,5.12],[22.83,-12.41,3.03,3.59]]) {
    for (const dy of [36.66,37.52,38.52]) {
      p.masonry(x,dy,z,w+.46,.27,d+.44,brick);
      if (p.fine) p.box(x,dy-.065,z,w+.4,.125,d+.39,0x573938);
    }
    p.box(x,38.774,z,w-.12,.63,d-.15,dark);
    p.box(x,39.392,z,w+.17,.123,d+.2,0x484047);
  }
}

function porch(b,ctx,main,opt) {
  const {faces,brush,use,streets,floors}=ctx, [y]=floors;
  const perimeter=[58,327,357,336,299,323,232,146].map((a,i)=>use(90+i,a));
  if (perimeter.some(f=>!f || Math.abs(f.reg.cut-15.69)>.03 || f.reg.lo>.1)) return;
  // The last face crosses the wall behind the portico. Remove it
  // entirely so the new doorway reads from the original wall.
  const cuts=new Map(perimeter.map((f,i)=>[f.reg,i===7 ? Infinity : 13.94]));
  const shell=openWalls(faces,cuts);
  // Stair and sidewalk clearance use the bottom of each wall. The
  // frieze above the steps no longer reaches the ground. Keep the
  // original registrations intact for Geometry and future draws.
  const lintels=new Map(perimeter.slice(0,7).map(f=>[f.reg,{...f.reg,lo:cuts.get(f.reg)}]));
  for (const tri of shell) if (lintels.has(tri[2])) tri[2]=lintels.get(tri[2]);
  const depth=3.07, [X,Y]=point(main,0,depth);
  const frame={...main,X,Y}, stair=stairRun(b,frame,shell,streets,opt.steps);
  if (!stair.mapped || Math.abs(stair.x-6.03)>.36 || stair.width<4.7 || stair.width>5.65) return;
  const p=brush(main);
  stair.flight=stairs(p,stair.x,stair.width,depth,y,stair.run);
  if (!stair.flight) return;
  terrace(p,.21,12.11,y,depth,-.04);
  p.box(6.08,13.88,1.424,11.37,.145,2.898,p.trim);
  terrace(p,-15.92,.23,y,-.284,-2.31);
  terrace(p,12.1,28.19,y,.48,-2.12);
  const shifted=(x,z,u=main.u,v=main.v)=>{
    const [X,Y]=point(main,x,z);
    return brush({X,Y,u,v});
  };
  rail(shifted(0,-.406),-15.84,.669,y);
  rail(shifted(0,.289),11.49,28.06,y);
  rail(shifted(-15.84,-.406,-main.v,main.u),0,5.79,y);
  rail(shifted(28.06,.289,-main.v,main.u),0,19.76,y);
  terrace(p,26.04,28.17,y,-2.12,-19.55);
  terrace(p,-15.98,-13.17,y,-2.31,-6.42);
  for (const x of [.62,2.72,9.58,11.49]) {
    column(p,x,2.286,y,13.897,.892);
    p.box(x,13.36,2.286,1.169,.266,1.22,p.trim);
    p.box(x,13.814,2.286,1.461,.22,1.586,edge);
  }
  for (const x of [.88,11.11]) {
    p.box(x,y,.14,.672,10.8,.4,p.trim);
    p.box(x,13.6,.231,.93,.285,.64,p.trim);
  }
  for (const f of perimeter.slice(0,7)) balcony(brush(f),f.width,perimeter[1].reg.cut);
  for (const x of [.67,11.23]) {
    p.box(x,15.69,2.77,1.04,2.67,.74,p.trim);
    p.box(x,15.97,3.146,.63,2.018,.107,edge);
    p.box(x,16.081,3.21,.492,1.816,.105,p.trim);
  }
  arch(p,6.15,13.289,2.655,5.73,.67,.471,.243,p.trim);
  p.box(6.15,13.616,2.96,.412,.52,.694,edge);
  entry(p,y);
  const walk={x:stair.x,run:stair.run,...opt.walk};
  return {shell,frame,stair,walk,entrances:[{frame,stair}]};
}

export function huron(b,ctx,main,opt,panels) {
  if (Math.abs(main.width-12.945)>.02 || Math.abs(main.reg.cut-23.844)>.025) return;
  // These flat surfaces already have railings or chimney caps. Leave
  // their triangles in place but omit the automatic roof overhangs.
  const plates=new Map();
  let stacksSeen=0;
  for (const tri of panels ?? []) {
    if (tri.every(([x,y,h])=>Math.abs(h-38.735)<.025 && local(main,x,y)[0]<-5)) {
      plates.set(tri,tri);
      stacksSeen++;
    } else if (tri.every(([x,y,h])=>Math.abs(h-15.69)<.025 && local(main,x,y)[1]>-.02)) {
      plates.set(tri,tri);
    }
  }
  if (stacksSeen!==4 || plates.size!==11) return;
  const {brush,faces,finishes,seen,taken,use}=ctx;
  const portico=porch(b,ctx,main,opt);
  if (!portico) return;
  const p=brush(main);
  for (const [i,bearing,lights] of seen) {
    const f=use(i,bearing);
    if (!f) return;
    const q=brush(f);
    for (const [x,y,w,h] of lights) {
      const kind=i===72 ? w>3 ? "fan" : "side" : i===53 || i===48 ? "attic" : "sash";
      if (!supported(f,x,w,y-.1,y+h-.39) || !supported(f,x,.35,y,y+h)) return;
      light(q,x,y,w,h,kind);
    }
    if (i===70 || i===74) pilasters(q,f.width,i===74);
    if (i===48 || i===53) {
      finishes.set(f.reg,["#eee9df"]);
      const right=i===48, w=right ? 5.69 : 5.37, h=right ? 30.7 : 30.37;
      arch(q,w/2,h-.21,.045,w,right ? .97 : 1.52,.36,.246,q.trim);
      if (q.fine) arch(q,w/2,h+.015,.082,w+.23,right ? .98 : 1.57,.392,.083,slate);
    }
    if (i===89) {
      // Below the small side hood the hedge conceals the sill.
      light(q,12.53,3.49,4.19,7.19,"side");
      q.box(12.53,10.84,.567,6.22,.407,1.45,q.trim);
      q.box(12.53,11.72,.69,6.48,.27,1.65,slate,0,-.77);
    }
  }
  // Carry the corner blocks up both sides of the central window.
  for (const x of [.561,12.337]) {
    p.box(x,15.61,.047,1.05,8.16,.213,p.trim);
    if (p.fine) for (let j=0;j<8;j++)
      p.box(x,15.83+j*1.015,.158,1.202,.893,.299,p.trim);
  }
  p.box(6.44,23.32,.336,13.601,.594,.743,edge);
  p.box(6.44,23.87,.554,14.29,.267,1.269,p.trim);
  p.box(6.44,24.129,.571,14.49,.113,1.341,slate);
  const slopes=[];
  for (const i of [71,73,116,117]) {
    const f=use(i,i===71 ? 58 : i===73 ? 239 : 328);
    if (!f) return;
    if (i>=116) {
      slopes.push(f);
      finishes.set(f.reg,["#504e55"]);
    }
  }
  if (!rakes(ctx,main,slopes)) return;
  for (const [i,a] of [[38,328],[39,238],[40,147],[41,59],[42,330],[43,238],[44,147],[45,59]]) {
    const f=use(i,a);
    if (!f || Math.abs(f.reg.hi-38.735)>.055) return;
    finishes.set(f.reg,["#b4897d",null,"brick"]);
  }
  attic(p);
  stacks(p);
  return {...portico,plates,relief:faces.filter(t=>!taken.has(t[2])),finishes,caps:[]};
}
