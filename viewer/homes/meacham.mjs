// 22–24 Meacham Road. Cambridge Historical Commission 63875 and
// 63876 show both bays, the second-floor balcony and a change from
// horizontal boards to square shingles above the belt.
import { local, openWalls, point, supported, upperFinish } from "./frame.mjs";
import { column, door, rail, stairs, windowGroup } from "./joinery.mjs";
import { stairRun } from "./entrance.mjs";

const recess=0x746d67, shadow=0x474343, bar=0x3b3737;

// Individually framed panels below the two upper rows of windows.
// On the long elevation two lights flank a solid central panel.
function bay(p,start,end,panels) {
  const {box,trim}=p, w=end-start, c=(end+start)/2;
  for (const [bottom,top] of [[9.83,12.99],[20.07,23.28]]) {
    const step=(w-.48)/panels;
    box(c,bottom,.119,w,top-bottom,.344,trim);
    for (let i=0;i<panels;i++) {
      const x=start+.24+step*(i+.5);
      box(x,bottom+.55,.292,step-.39,top-bottom-1.09,.039,shadow);
      box(x,bottom+.58,.314,step-.52,top-bottom-1.26,.048,recess);
    }
    for (const h of [bottom-.09,top-.16]) box(c,h,.2,w+.116,.216,.584,trim);
    box(c,top-.026,.213,w+.18,.082,.629,shadow);
    if (p.fine) box(c,bottom+.15,.231,w+.09,.081,.507,0xc6bcae);
  }
  for (const x of [start+.14,end-.14]) box(x,2.43,.121,.28,27.06,.278,trim);
  box(c,29.43,.103,w,.157,.324,trim);
}

function fascia(p,w,h) {
  const {box,trim}=p, x=w/2;
  box(x,h-3.42,.103,w+.051,2.116,.369,trim);
  box(x,h-3.495,.131,w+.14,.13,.492,trim);
  box(x,h-1.44,.147,w+.247,.171,.635,trim);
  box(x,h-1.24,.132,w+.06,1.12,.376,shadow);
  box(x,h-.41,.698,w+.81,.455,1.691,trim);
  box(x,h-.231,.726,w+.903,.076,1.81,recess);
  box(x,h+.025,.753,w+1.04,.175,1.93,trim);
  const n=Math.max(2,Math.round(w/1.68));
  for (let i=0;i<n;i++) {
    const at=w*(i+.5)/n;
    box(at,h-1.21,.599,.215,.796,.788,bar);
    box(at,h-.756,.841,.334,.345,1.168,trim);
    if (p.fine) box(at,h-1.043,.816,.22,.201,.97,shadow,0,.836);
  }
}

function balcony(p,y,top) {
  const {box,trim}=p;
  for (const [x,side] of [[1.45,-1],[17.56,1]]) {
    column(p,x,3.74,y,top-1.014,.777);
    box(x,top-1.21,3.74,1.23,.21,1.26,trim);
    rail(p,.18,3.63,x,y,true,trim,2.49);
    rail(p,.17,3.88,x,top,true,bar,3.12);
    box(x,top+2.988,1.967,.24,.162,3.89,trim);
    box(x,top-1.016,2.132,.626,.84,4.293,trim);
    box(x+side*.12,top-.406,2.121,.78,.204,4.38,shadow);
  }
  // The lower gate interrupts the railing at the head of the path.
  for (const [a,b] of [[1.51,6.415],[11.425,17.51]]) {
    rail(p,a,b,4.084,y,false,trim,2.48);
    box((a+b)/2,y+2.41,4.084,b-a,.19,.32,trim);
  }
  for (const x of [1.45,9.16,17.56]) {
    box(x,top,4.001,.748,3.231,.722,trim);
    box(x,top+3.205,4.001,.915,.148,.91,trim);
    box(x,top+.393,4.372,.406,2.367,.07,recess);
    if (p.fine) box(x,top+.456,4.414,.28,2.244,.035,trim);
  }
  for (const [a,b] of [[1.76,8.84],[9.5,17.28]]) {
    rail(p,a,b,4.001,top,false,bar,3.12);
    box((a+b)/2,top+3.029,4.001,b-a,.177,.334,trim);
    box((a+b)/2,top+.13,4.001,b-a,.166,.244,trim);
  }
  box(9.5,top-1.063,2.045,17.11,.991,4.318,trim);
  box(9.5,top-.513,4.144,17.28,.12,.431,shadow);
  box(9.5,top-.13,2.052,17.49,.132,4.553,0x615e5b);
  box(9.5,top-.29,4.175,17.46,.19,.452,trim);
}

function entry(b,ctx,main,spec,shell) {
  const {brush,floors}=ctx, [y,top]=floors;
  // The centre of the pale walk lines up with the break in the rail.
  // No City steps polygon. Estimate the treads between the porch and
  // the first ground returns at 6.56 feet from the front wall.
  const d=4.4, [X,Y]=point(main,0,d), frame={...main,X,Y};
  const stair=stairRun(b,frame,shell,ctx.streets,spec.porch.steps);
  if (stair.mapped || Math.abs(stair.run-2.16)>.08 ||
      !supported(main,8.96,4.37,y,y+7.43) || !supported(main,13.16,3.61,top,top+7.41)) return;
  const p=brush(main);
  stair.flight=stairs(p,stair.x,stair.width,d,y,stair.run,p.trim);
  if (!stair.flight) return;
  p.box(9.53,-.2,2.125,17.83,y-.12,4.233,0x4d4c47);
  p.box(9.53,y-.399,2.183,18.054,.388,4.393,p.trim);
  p.box(9.53,y-.114,2.186,18.125,.122,4.468,p.tread);
  balcony(p,y,top);
  door(p,8.96,y,0,3.89);
  door(p,13.16,top,0,3.39,p.accent,"french");
  const walk={x:stair.x,run:stair.run,width:4.6,verge:.55,concrete:true,garden:spec.garden};
  return {frame,stair,walk,entrances:[{frame,stair}]};
}

export function meacham(b,ctx,main,spec,panels) {
  const {faces,brush,finishes,use,taken}=ctx, top=spec.floors[1];
  const plates=new Map(), cuts=new Map();
  for (const tri of panels ?? []) {
    if (tri.every(([x,y,h])=>Math.abs(h-top)<.01 && local(main,x,y)[1]>-.85)) plates.set(tri,tri);
  }
  if (plates.size!==3 || Math.abs(main.reg.cut-35.07)>.04) return;
  for (const [i,a] of [[22,322],[23,231],[24,143],[25,47]]) {
    const side=use(i,a);
    if (!side || Math.abs(side.reg.hi-top)>.02 || side.reg.lo>.03) return;
    cuts.set(side.reg,Infinity);
  }
  const opened=openWalls(faces,cuts);
  const front=entry(b,ctx,main,spec,opened);
  if (!front) return;
  const upper=new Set();
  for (const [i,a,lights] of ctx.seen) {
    const f=use(i,a);
    if (!f) return;
    const p=brush(f), w=f.width;
    for (const [x,y,width,h] of lights) {
      if (!supported(f,x,width+.135,y-.265,y+h+.18) ||
          !windowGroup(p,x,y,width,1,{sill:0,h,pattern:"plain",z:.101})) return;
    }
    if (i===15 || i===16) {
      // The bottom of the second bay is lost in shadow in both
      // photographs. Continue the upper rhythm as an estimate.
      for (const [x,y,width] of lights) if (y<20) {
        if (!supported(f,x,width+.135,2.58,9.07) ||
            !windowGroup(p,x,2.91,width,1,{sill:0,h:5.92,pattern:"plain",z:.101})) return;
      }
    }
    if (i===11 || i===12 || i===15 || i===16) {
      const start=i===11 ? 2.68 : 0, end=i===16 ? 7.98 : w;
      bay(p,start,end,i===11 || i===16 ? 3 : 1);
    } else {
      upper.add(f.reg);
      p.box(w/2,21.1,.096,w+.049,.621,.298,p.trim);
      p.box(w/2,21.624,.112,w+.161,.124,.426,shadow);
      for (const x of [.231,w-.231]) p.box(x,1.89,.055,.452,19.33,.176,p.trim);
    }
    p.footing(w/2,w,1.71);
    fascia(p,w,f.reg.cut);
  }
  const shell=upperFinish(opened,upper,21.55,["#8b8883",null,"cedar"],finishes);
  return {...front,shell,plates,relief:faces.filter(t=>!taken.has(t[2])),finishes,caps:[]};
}
