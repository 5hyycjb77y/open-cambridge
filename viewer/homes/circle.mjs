// 1–2 Brattle Circle, facing the small turnaround. The wall planes and
// window positions are local to this building, not to its parcel.
import { HOME } from "../rooms.js";
import { local, recess, supported } from "./frame.mjs";
import { stairRun } from "./entrance.mjs";
import { door, stairs, windowGroup } from "./joinery.mjs";
import { bayCorners, circlePoint, dormers, terraceHeight } from "./circle-shell.mjs";
import { circleTrim } from "./circle-trim.mjs";

const glass=0x334454, shadow=0x524842;
export const at=(frame,x,y)=>local(frame,...circlePoint(x,y))[0];

// Dimensions describe the clear opening, including both sash. Paired
// units have one heavy dividing stile under a continuous head.
export function sash(ctx,f,x,low,w,h,n=1,pattern="six",inset=0) {
  if (!supported(f,x,w+.6,low-.24,low+h+.24)) return false;
  const p=ctx.brush(f), sill=n===2 || low<10 ? 1.8 : 1.65;
  if (inset) {
    // The south casings stand proud of the boards. The glass sits back
    // behind them. The two oblique photographs constrain this reveal.
    const half=w*.5+.134;
    ctx.shell=recess(ctx.shell,f,x-half,x+half,low+h+.144,inset+.15,low-.146,true);
    const depth=inset+.21, z=.121-depth/2;
    for (const s of [-1,1]) p.box(x+s*(half+.078),low-.124,z,.286,h+.271,depth,p.trim);
    p.box(x,low-.32,z,w+.73,.23,depth,p.trim);
    p.box(x,low+h+.093,z,w+.73,.238,depth,p.trim);
    p.box(x,low-.423,.143,w+.92,.132,.365,p.trim);
    p.box(x,low+h+.306,.143,w+.94,.147,.389,p.trim);
    if (p.fine) p.box(x,low+h+.447,.09,w+.78,.088,.207,p.trim);
  }
  return windowGroup(p,x,low-.28-sill,w+.66,n,{sill,h:h+.56,z:-.073-inset,pattern,glass});
}

function entrance(b,ctx,frame) {
  const p=ctx.brush(frame), {box,trim,fine}=p;
  const base=ctx.floors[0], x=at(frame,20.34,.14), span=5.06, top=8.59, d=1.92;
  const stair=stairRun(b,frame,ctx.faces,ctx.streets,[x,7.4,2.08]);
  if (Math.abs(stair.x-x)>.41 || stair.run<1.22 ||
      !supported(frame,x,span,base,top)) return;
  const shell=recess(ctx.faces,frame,x-span/2,x+span/2,top,d);
  const stone=0xb9aa93;
  box(x,-.13,-d*.5,span,base+.04,d,stone);
  box(x,base-.09,-d*.5,span+.05,.1,d+.17,0xd5c7b5);
  box(x,top-.125,-d*.5,span,.13,d,shadow);
  for (const s of [-1,1]) {
    const a=x+s*span*.5;
    box(a,base,-d*.5,.127,top-base,d,0xd3c2ac);
    box(a+s*.16,0,.11,.37,top,.39,trim);
    box(a+s*.29,0,.15,.65,1.23,.5,trim);
    if (fine) box(a+s*.19,top-.14,.163,.49,.14,.47,trim);
  }
  door(p,x,base,-d,3.26,0x312e30,false);
  stair.flight=stairs(p,stair.x,stair.width,0,base,stair.run,trim,false,[]);
  if (!stair.flight) return;
  for (const side of [-1,1]) {
    const a=stair.x+side*(stair.width*.5+.22);
    box(a,Math.min(-.23,stair.flight.ground-.29),stair.run/2,.43,
      base-Math.min(-.23,stair.flight.ground-.29),stair.run,stone);
    box(a,base,stair.run/2,.49,.126,stair.run+.078,0xd8cbb8);
  }
  // Only four feet of the surveyed road edge run straight across the
  // foot of the steps. Keep the short landing inside those endpoints.
  const walk={x:stair.x,run:stair.run,width:4.09,concrete:true,road:[-79452,-8879,-79447,-8924]};
  return {shell,frame,stair,walk,entrances:[{frame,stair}]};
}

function oculus(ctx,upper,x,y,angle) {
  const p=ctx.brush(upper), diameter=1.73;
  if (!supported(upper,x,2.31,y-1.15,y+1.15)) return false;
  p.disk(x,y-1.154,.082,2.308,2.308,p.trim);
  p.oval(x,y-diameter*.5,.158,diameter,diameter,p.sash,glass,
    [7,8,angle,HOME],[0,3,diameter,diameter]);
  if (p.fine) for (const s of [-1,1]) {
    p.box(x+s*.284,y-.803,.194,.05,1.606,.047,p.sash);
    p.box(x,y+s*.274-.025,.191,1.606,.05,.047,p.sash);
  }
  return true;
}

function front(ctx,main,upper) {
  // The two pairs on either side of the doorway are wider than the
  // three upstairs lights. The porch piers do not follow their axes.
  for (const [x,w] of [[4.39,5.12],[11.62,5.21],[29.16,5.41],[36.52,5.52]])
    if (!sash(ctx,main,at(main,x,.14),1.97,w,6.55,2)) return false;
  for (const [x,w] of [[8.54,2.36],[20.41,2.43],[32.42,2.54]])
    if (!sash(ctx,upper,at(upper,x,5.55),13.43,w,5.17)) return false;
  if (!oculus(ctx,upper,at(upper,20.45,5.55),23.91,ctx.bearing)) return false;
  for (const [j,a] of dormers.entries()) {
    const f=ctx.use(5+3*j);
    if (!f || !sash(ctx,f,at(f,a,6.19),24.02,j ? 2.48 : 2.39,3.93)) return false;
  }
  return true;
}

function southWindows(ctx,side,wing) {
  // Screens cover the lower sash in the south view. The porch also
  // returns one opening deep, behind the corner pier.
  if (!sash(ctx,side,at(side,40.47,2.85),2.02,3.34,6.35,1,"plain")) return;
  for (const y of [11.89,20.31]) {
    const x=at(side,40.47,y);
    if (!sash(ctx,side,x,2.31,2.54,5.98,1,"plain",.35) ||
        !sash(ctx,side,x,13.44,2.54,5.27,1,"six",.35)) return;
  }
  if (!sash(ctx,side,at(side,40.47,16.22),22.31,2.57,4.06,1,"plain")) return;
  for (const y of [30.86,36.51])
    if (!sash(ctx,wing,at(wing,36.63,y),13.24,2.58,4.98)) return;
  for (let i=0;i<3;i++) {
    const [x,y]=bayCorners[i], [x2,y2]=bayCorners[i+1];
    const angle=ctx.bearing-90+Math.atan2(x2-x,y2-y)*180/Math.PI;
    const f=ctx.use(22+i,angle);
    if (!f || !sash(ctx,f,f.width/2,2.29,[2.49,2.68,2.35][i],5.98,1,"plain")) return;
    const p=ctx.brush(f);
    p.box(f.width/2,1.47,.07,f.width+.07,.59,.22,p.trim);
    p.box(f.width/2,8.71,.069,f.width+.07,1.12,.23,p.trim);
    const end=9.83;
    for (const a of [.19,f.width-.19]) p.box(a,1.84,.045,.38,end-1.84,.159,p.trim);
  }
  return true;
}

// A square in each quadrant, connected by the two diagonals. Both
// halves of the rail are visible above the north terrace in CHC 152390.
function gallery(p,start,w,n) {
  const {box,trim,fine}=p, h=3.17, y=terraceHeight, pitch=w/n;
  for(const dy of [.09,h-.17]) box(start+w/2,y+dy,0,w,.14,.172,trim);
  for(let i=0;i<=n;i++) {
    const a=start+i*pitch;
    box(a,y,0,.168,h,.172,trim);
    if (i===0 || i===n) {
      box(a,y,0,.317,h+.2,.317,trim);
      box(a,y+h+.16,0,.414,.105,.414,trim);
    }
    if (i===n) break;
    const x=a+pitch/2;
    for (const s of [-1,1]) {
      box(x,y+h/2-.047,0,pitch-.1,.105,.084,trim,s*(h-.31)/pitch);
      if (fine) for (const t of [.65,.39,.16]) {
        const u=(pitch-.1)*t,v=(h-.31)*t;
        box(x,y+h/2+s*v/2-.05,.012,u,.094,.085,trim);
        box(x+s*u/2,y+(h-v)/2,.011,.091,v,.089,trim);
      }
    }
  }
}

// The north and east elevations are estimates from PB-264 A401,
// September 2011, checked against the fitted volumes. The later
// photographs take precedence on the two visible sides. In particular
// the south end has two upstairs windows and no ground-floor door.
function returns(ctx,side) {
  const {bearing,use,brush}=ctx;
  const north=use(1,bearing+90),wing=use(14,bearing+90);
  const back=use(4,bearing+180),gable=use(16,bearing+180),end=use(19,bearing+180);
  const shed=use(13,bearing+180);
  if (!north || !wing || !back || !gable || !end || !shed) return;
  // One door opens onto the terrace, a pair of glazed leaves below.
  const landing=at(north,.52,14.33), p=brush(side);
  if (!supported(north,landing,3.59,terraceHeight,terraceHeight+7.39) ||
      !sash(ctx,north,at(north,.52,16.22),22.31,2.57,4.31,1,"roundHead")) return;
  door(brush(north),landing,terraceHeight,-.067,3.53,0x736251,false);
  for (const s of [-1,1]) {
    const x=side.width/2+s*1.555;
    // Mirror the hardware so the handles meet at the two inner stiles.
    const leaf=s<0 ? p : {...p,box:(a,...args)=>p.box(2*x-a,...args)};
    door(leaf,x,.98,-.08,3.08,p.trim,"french");
    if (!sash(ctx,side,side.width/2+s*5.06,2.24,2.46,6.33)) return;
  }
  if (!sash(ctx,end,end.width/2,2.26,5.29,6.09,2)) return;
  gallery(brush(end),.08,7.04,2);
  const rearDoor=at(wing,15.43,29.12);
  if (!supported(wing,rearDoor,3.57,.93,8.4) ||
      !sash(ctx,wing,at(wing,15.43,35.08),3.96,5.12,4.48,2,"plain")) return;
  door(brush(wing),rearDoor,1.03,-.079,3.44,0x786e65,false);

  // The rear wing occupies the middle of the long back wall. Its low
  // paired sash fits just inside the return of the three-sided bay.
  if (!sash(ctx,back,at(back,7.06,26.9),3.98,2.58,4.41) ||
      !sash(ctx,back,at(back,10.54,26.9),13.49,2.51,4.61) ||
      !sash(ctx,gable,at(gable,33.17,39.85),3.94,5.78,4.55,2,"plain")) return;
  for (const x of [18.39,26,33.7])
    if (!sash(ctx,gable,at(gable,x,39.85),15.71,2.54,2.23,1,"picture")) return;
  for (const x of [17.83,24.71])
    if (!sash(ctx,gable,at(gable,x,39.85),7.26,3.19,1.14,1,"hopper")) return;
  if (!oculus(ctx,gable,at(gable,26,39.85),23.72,bearing+180) ||
      !sash(ctx,shed,at(shed,10.51,26.62),24.69,5.09,3.36,2,"plain") ||
      !sash(ctx,shed,at(shed,33.34,26.62),25.85,2.06,1.97,1,"picture")) return;
  return true;
}

export function circle(b,ctx,main) {
  if (Math.abs(main.width-39.95)>.01 || ctx.walls.length!==25) return;
  const {bearing,use,brush}=ctx;
  const upper=use(3),side=use(2,bearing-90),wing=use(15,bearing-90),
    deck=use(17),retn=use(18,bearing+90);
  if (!upper || !side || !wing || !deck || !retn) return;
  const entry=entrance(b,ctx,main);
  if (!entry || !front(ctx,main,upper)) return;
  ctx.shell=entry.shell;
  if (!southWindows(ctx,side,wing)) return;
  for (const x of [-4.565,-1.21])
    if (!sash(ctx,deck,at(deck,x,6.84),2.31,2.36,6.37)) return;
  gallery(brush(deck),.03,7.11,2);
  gallery(brush(retn),.1,14.84,4);
  if (!returns(ctx,retn)) return;
  circleTrim(ctx);
  return {...entry,shell:ctx.shell,caps:[],finishes:ctx.finishes,relief:[]};
}
