// East court, February 1964. Dimensions in the photographs describe
// clear glass or the span between jambs. Leave hidden walls unglazed.
import { HOME } from "../rooms.js";
import { local, recess, roundRecess, supported } from "./frame.mjs";
import { arch } from "./masonry.mjs";
import { coachPoint, stablePoint } from "./elmwood-shell.mjs";
import { coachTrim, stableTrim } from "./elmwood-trim.mjs";
import { elmwoodGarden } from "./elmwood-garden.mjs";

const shade=0x393833, lining=0xb7ac95, glass=0x344b55;

// A single short casement and the three beside the chimney have just
// one frame. The taller sash have a meeting rail and two glass faces.
function sash(ctx,f,x,sill,w,h,cols,rows,count=1,double=true) {
  if (!supported(f,x,w+.48,sill-.23,sill+h+.24)) return false;
  const p=ctx.brush(f), {box,trim}=p;
  const room=[w+4,Math.max(9,h+4),p.row+x+sill,HOME];
  box(x,sill-.16,.038,w+.4,h+.34,.172,trim);
  box(x,sill-.075,.132,w+.134,h+.15,.038,shade);
  box(x,sill-.22,.142,w+.57,.155,.424,trim);
  box(x,sill+h+.113,.115,w+.54,.144,.316,trim);
  const light=(w-(count-1)*.294)/count, high=double ? (h-.11)/2 : h;
  for (let i=0;i<count;i++) {
    const dx=(i-(count-1)/2)*(light+.294), a=x+dx;
    box(a,sill-.068,.159,light+.14,h+.13,.095,trim);
    if (i) box(a-(light+.294)/2,sill-.067,.15,.179,h+.15,.212,trim);
    if (double) box(a,sill+high,.223,light+.12,.11,.112,trim);
    for (let j=0;j<(double ? 2 : 1);j++) {
      const y=sill+j*(high+.11);
      p.glass(a,y,.214+.013*j,light,high,glass,room,[dx,1.7+y-sill+high/2,light,high]);
      if (!p.fine) continue;
      for (let k=1;k<cols;k++)
        box(a+light*(k/cols-.5),y,.25,.046,high,.048,trim);
      for (let k=1;k<rows;k++)
        box(a,y+high*k/rows-.023,.256,light,.046,.048,trim);
    }
  }
  return true;
}

// Clip the siding to the arch instead of painting a semicircle on it.
// A continuous lining closes the gap to the recessed glass or panel.
function archway(ctx,f,x,spring,radius,depth,base,band) {
  const p=ctx.brush(f);
  ctx.shell=roundRecess(ctx.shell,f,x,radius,spring,depth,radius,base,true);
  arch(p,x,spring,-.028,radius*2,radius,.224,band,p.trim);
  for (let j=0;j<16;j++) {
    const a=(j+.5)*Math.PI/16, r=radius-.019;
    p.radial(x-r*Math.cos(a),spring+r*Math.sin(a),-depth/2,
      radius*.202,.089,depth+.058,Math.PI/2-a,lining);
  }
}

function fan(ctx,f,x,y,r,spokes) {
  if (!supported(f,x,r*2+.57,y-.22,y+r+.29)) return false;
  const p=ctx.brush(f);
  archway(ctx,f,x,y,r,.187,y,.246);
  p.glass(x,y,-.124,r*2,r,glass,[r*2+4,9,p.row+x,HOME],[0,3+r/2,r*2,r]);
  p.box(x,y-.135,.026,2*r+.624,.207,.45,p.trim);
  if (spokes) {
    for (let j=1;j<=5;j++) {
      const a=j*Math.PI/6;
      p.radial(x+r/2*Math.cos(a),y+r/2*Math.sin(a),-.058,r,.052,.077,a,p.trim);
    }
    p.disk(x,y-.116,.012,.458,.447,p.trim);
  } else {
    for (const i of [-1,0,1]) p.box(x+i*.78,y,-.061,.067,r-(i ? .14 : 0),.076,p.trim);
    p.box(x,y+1.09,-.049,2*r-.51,.081,.09,p.trim);
  }
  return true;
}

// The snow hides the thresholds and the photograph shows little inside
// the dark bays. Keep the reveals shallow and close them with plain panels.
function bay(ctx,f,x,width,top,depth,round=false,base=0) {
  const p=ctx.brush(f), {box,trim}=p, half=width/2;
  if (!supported(f,x,width,base+.15,top+.16)) return false;
  const spring=round ? top-half : top;
  if (round) archway(ctx,f,x,spring,half,depth,base,.237);
  else {
    ctx.shell=recess(ctx.shell,f,x-half,x+half,top,depth,base,base>0);
    box(x,top-.076,.062-depth/2,width+.34,.231,depth+.2,trim);
  }
  for (const s of [-1,1]) {
    box(x+s*half,base-.105,-depth/2,.156,spring-base+.155,depth+.06,lining);
    box(x+s*(half+.076),base,.085,.273,spring-base,.226,trim);
  }
  box(x,base-.1,-depth+.048,width+.018,top-base+.11,.041,shade);
  // Walk's turf under the stable arch rises to .459 ft at the south
  // jamb. Keep the sill above it without extending paving into the lawn.
  box(x,base-.11,-depth/2,width,round ? .342 : .24,depth+.04,lining);
  return true;
}

function coach(ctx,main) {
  const end=ctx.use(2,ctx.bearing+90);
  if (!end || Math.abs(main.width-41.41)>.01 || Math.abs(end.width-30.57)>.01) return;
  const x=t=>local(main,...coachPoint(t,.15))[0];
  const y=t=>local(end,...coachPoint(.46,t))[0];
  if (!sash(ctx,main,x(3.45),8.09,1.04,1.61,2,2,1,false) ||
      !sash(ctx,main,x(6.87),8.09,1.03,1.61,2,2,1,false) ||
      !sash(ctx,main,x(20.35),13.44,3.02,4.7,3,2) ||
      !sash(ctx,main,x(35.52),4.03,2.86,4.26,3,2) ||
      !sash(ctx,end,y(24.15),7.65,1.05,1.64,2,2,1,false) ||
      !sash(ctx,end,y(14.54),7.64,7.24,2.07,3,2,3,false) ||
      !fan(ctx,end,y(14.32),16.67,2.25,true)) return;
  const p=ctx.brush(main);
  for (const center of [15.08,25.62]) {
    if (!bay(ctx,main,x(center),8.43,9.74,.86)) return;
    arch(p,x(center),10.04,.007,9.91,2.48,.249,.379,p.trim);
  }
  // The small openings are dark vents in a triangle above the sash.
  for (let j=0;j<3;j++) for (let i=0;i<3-j;i++) {
    const u=x(20.6+(i-1+j/2)*1.93), h=21.91+j*.715;
    p.box(u,h,.056,.38,.342,.093,shade);
    p.disk(u,h+.148,.106,.38,.389,shade);
  }
  coachTrim(ctx);
  return true;
}

function stable(ctx,main) {
  const right=ctx.use(8), north=ctx.use(9,ctx.bearing-90), side=ctx.use(6,ctx.bearing-90);
  const end=ctx.use(11,ctx.bearing+90);
  if (!right || !north || !side || !end || Math.abs(main.width-50.03)>.01 ||
      Math.abs(right.width-9.89)>.01 || Math.abs(side.width-22.06)>.01 ||
      Math.abs(end.width-22.06)>.01) return;
  // The City end runs straight down from the eave, through the
  // cypress. Set the siding back behind the corner boards. The roof,
  // collision and the surveyed tree point stay in their original places.
  const p=ctx.brush(end), w=end.width;
  ctx.shell=recess(ctx.shell,end,.32,w-.32,9.96,.72);
  for (const x of [.32,w-.32]) p.box(x,.04,-.328,.196,9.98,.869,p.trim);
  p.box(w/2,9.877,-.36,w,.131,.77,p.trim);
  const x=t=>local(main,...stablePoint(t,0))[0];
  const r=t=>local(right,...stablePoint(t,.66))[0];
  const y=t=>local(side,...stablePoint(40.78,t))[0];
  const a=x(30.83);
  if (!sash(ctx,main,x(4.88),3.75,2.24,4.36,3,2) ||
      !sash(ctx,main,x(15.4),4.88,2.49,2.79,3,1) ||
      !sash(ctx,main,a-2.14,9.39,1.15,3.62,2,2) ||
      !sash(ctx,main,a+2.14,9.39,1.13,3.62,2,2) ||
      !fan(ctx,main,a,13.29,2.61,false) ||
      !sash(ctx,main,x(48.44),4.17,2.56,2.57,2,1) ||
      !sash(ctx,north,local(north,...stablePoint(59.92,5.04))[0],4.36,3.04,4.47,3,2) ||
      !sash(ctx,side,y(3.35),10.99,2.72,3.12,3,1) ||
      !sash(ctx,side,y(16.59),10.79,2.96,3.09,3,1)) return;
  // Fit the arch and its neighbor between the two City gables.
  if (!bay(ctx,main,x(43.36),4.7,7.06,.759,true,.29) ||
      !bay(ctx,right,r(55.36),3.12,8.05,.59,false,.29) ||
      !bay(ctx,main,a,2.25,13.11,.374,false,6.18)) return;
  stableTrim(ctx,a,main);
  return true;
}

export function elmwood(b,ctx,main) {
  ctx.shell=ctx.faces;
  const draw=b[4]===8045 ? coach : b[4]===8086 ? stable : null;
  if (!draw?.(ctx,main)) return;
  const yard=b[4]===8045 && elmwoodGarden(ctx.streets,main);
  return {frame:main,shell:ctx.shell,caps:[],finishes:ctx.finishes,relief:[],entrances:[],...yard};
}
