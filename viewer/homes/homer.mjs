// 25 Homer Avenue. The front photograph resolves the narrow stair
// lights, paired shutters and through-wall units. CHC 59716 sees the
// long south wall and the second entrance part way down the drive.
import { HOME } from "../rooms.js";
import { slider } from "./apartment.mjs";
import { pathHeight } from "./grade.mjs";
import { point, supported, recess } from "./frame.mjs";

const metal=0xa6a5a1, dark=0x333033, cream=0xe8e5db, masonry=0x764135;

// Approximate clumps, not tree records. The photograph and the 2021
// low vegetation returns agree on three beds separated by the two
// paved openings. The tall shrubs are in front of the shuttered pair,
// the riser and the far side of the garage.
const shrubs=[
  [2.43,3.1,3.46,4.96],[2.74,7.84,3.74,6.71],
  [6.24,3.14,4,3.31],[9.66,3.48,3.59,3.26],[12.37,4.33,2.56,3.34],
  [23.84,3.41,2.54,2.93],[27.22,3.55,4.21,7.95],[31.31,3.57,3.81,3.48],
  [34.25,3.41,3.34,3.4],[37.79,3.62,3.15,5.89],[39.26,3.05,2.13,4.08],
  [53.64,3.24,3.62,6.32],
  [4.57,4.21,3.45,2.62],[7.51,4.58,3.41,2.36],[11.07,4.46,3.06,2.72],
  [25.79,4.27,3.62,3.83],[28.6,3.74,3.75,4.17],[33.61,4.53,3.31,2.66],
  [36.91,4.86,3.59,4.52],[54.31,4.72,3.58,3.48],
];
// A lower border faces the sidewalk and turns toward the lobby.
for (const [l,r] of [[1.82,13.02],[23.35,36.78]]) {
  for (let x=l;x<r;x+=1.63) shrubs.push([x,9.48,2.12,1.12]);
}
for (const x of [13.05,23.39]) for (const d of [6.15,7.81])
  shrubs.push([x,d,1.85,1.19]);

function casements(ctx,f,x,y,w,count=2,h=4.04) {
  return supported(f,x,w+.17,y-.25,y+h+.12) && slider(ctx.brush(f),x,y,w,h,count);
}

function shutters({box,fine},x,y) {
  for (const sign of [-1,1]) {
    const a=x+2.55*sign;
    box(a,y,.087,.912,4.04,.181,0x302d30);
    for (const h of [.087,2.09]) {
      box(a,y+h,.189,.71,1.84,.07,0x49444a);
      if (fine) box(a,y+h+.09,.219,.55,1.65,.044,0x3a393f);
    }
  }
}

function unit({box,fine},x,y) {
  box(x,y,.26,2.26,1.31,.86,0xabaaa6);
  box(x,y+.099,.698,2.08,1.1,.072,dark);
  if (fine) {
    for (const t of [.55,.72]) box(x+t,y+.05,.75,.081,1.18,.058,cream);
    for (let i=1;i<6;i++) box(x-.26,y+.183*i,.752,1.52,.057,.087,metal,0,-.27);
    for (const side of [-1,1]) box(x+side*.61,y-.13,.29,.127,.132,.632,masonry);
  }
}

// The two stacks alongside the stairs differ by half a storey. The
// ground floor of the wide stack is a shutter in the same brick wall.
function front(ctx,main) {
  const p=ctx.brush(main);
  for (const y of [8.69,17.4,25.35])
    if (!casements(ctx,main,2.78,y,1.29,1,4.06)) return false;
  for (const y of [3.98,12.58,20.96,29.42])
    if (!casements(ctx,main,11.73,y,1.3,1,4.08)) return false;
  for (const y of [4.16,12.66,21.22,29.78]) {
    if (!casements(ctx,main,27.37,y,4.09)) return false;
    shutters(p,27.37,y);
  }
  for (const y of [12.68,21.12,29.47])
    if (!casements(ctx,main,47.17,y,7.65,3,3.98)) return false;
  for (const y of [15.47,23.99,32.44]) unit(p,41.54,y);
  p.box(39.01,.38,.187,.304,20.75,.346,0xa8634d);
  p.box(39.01,20.88,.26,.35,.34,.72,dark);
  if (p.fine) {
    for (const y of [1.6,9.8,19.94]) p.box(39.01,y,.162,.48,.092,.42,dark);
    p.box(39.63,.48,.07,.093,12.09,.145,0x643a2e);
    p.box(47.57,12.52,.105,15.89,.081,.132,0x643a2e);
  }
  return true;
}

function door(ctx,f,x,width,head,offset=0) {
  const {box,glass,ground}=ctx.brush(f);
  const low=(ground?.(x,.42) ?? pathHeight)+.091;
  const height=head-low;
  if (height<6.48 || !supported(f,x,width+.24,Math.max(low,.26),head+.19)) return;
  const depth=.41, clear=width-.37, side=(clear-3.21)/2;
  const c=x+offset;
  ctx.shell=recess(ctx.shell,f,x-width/2,x+width/2,head,depth);
  const base=Math.min(-.24,low-.56);
  box(x,base,.18,width+.073,low-base,1.43,0xada89e);
  box(x,low,-.324,width,height,.16,dark);
  for (const sign of [-1,1]) {
    box(x+sign*(width/2-.06),base,-.216,.155,head-base,.446,metal);
    box(c+sign*1.577,low,-.15,.116,height,.166,metal);
  }
  const room=[width+1.38,9,175.9+3*x,HOME];
  for (const [dx,w] of [[offset,2.97],[-1.605-(side-offset)/2,side+offset-.132],
    [1.605+(side+offset)/2,side-offset-.132]])
    glass(x+dx,low+.25,-.205,w,height-.46,0x25313a,room,[dx,height/2,w,height-.46]);
  box(x,head-.07,-.215,width,.175,.48,dark);
  box(x,low,-.144,width,.239,.132,metal);
  for (const y of [.91,1.38,3.36,5.48,6.14]) box(c,low+y,-.121,3.12,.098,.094,metal);
  box(c-1.23,low+2.86,-.012,.083,1.28,.165,cream);
  if (offset) box(x-1.86,low,-.121,.084,height,.163,dark);
  return true;
}

function canopy({box,fine},x,width,d,top,pitch) {
  const h=top+pitch*d/2;
  box(x,h-.68,d/2,width,.55,d,0x544843,0,pitch);
  box(x,h-.15,d/2,width+.17,.165,d+.115,dark,0,pitch);
  box(x,h-.79,d/2,width-.14,.13,d-.08,0xcec6ad,0,pitch);
  if (fine) for (let i=1;i<d;i++)
    box(x,top+pitch*i-.811,i,width-.17,.033,.044,0xa69d90,0,pitch);
}

function lobby(ctx,main) {
  const x=18.24;
  if (!door(ctx,main,x,6.18,7.38,.67)) return;
  const p=ctx.brush(main);
  canopy(p,x,10.35,6.13,10.91,-.143);
  p.box(x,9.55,2.94,.67,.16,.67,metal);
  p.lamp(x,9.33,2.94,.53,.24,.53);
  // The lot boundary stops 1.27 ft short of the mapped walk.
  return {x,run:.7,width:7.15,verge:1.39,concrete:true};
}

// The mapped step polygon fills the notch in the parking surface.
// Ground returns under it are level. Above them the 2021 scan picks
// up a separate short slope. The actual door finish is unknown.
function rearDoor(b,ctx,f) {
  const step=b.entryFeatures?.steps?.find(r=>r.join()===
    "-96373,-8099,-96430,-8106,-96437,-8065,-96446,-8066,-96447,-8057,-96434,-8055,-96379,-8048");
  if (!step) return;
  const p=ctx.brush(f), {box}=p, x=13.35;
  const low=(p.ground?.(x,.42) ?? pathHeight)+.087;
  if (!supported(f,x,6.83,.34,11.16) || low < -1.44 || low>.51) return;
  canopy(p,12.65,6.98,5.21,low+10.68,-.182);
  box(x,low-.18,.084,3.76,7.62,.21,0x332e2c);
  box(x,low,.187,3.38,7.25,.13,0x595950);
  box(x,low-.18,.18,3.94,.189,.688,metal);
  box(x+1.27,low+2.86,.33,.123,.68,.194,metal);
  return [point(f,10.746,0),point(f,15.87,0),
    [step.at(-2)/10,step.at(-1)/10],[step[0]/10,step[1]/10]];
}

function shutter(ctx,f) {
  const {box,ground,fine}=ctx.brush(f);
  const x=46.34,w=9.23,top=7.22;
  const low=Math.min(...[x-w/2,x+w/2].map(c=>ground?.(c,.36) ?? pathHeight));
  if (!supported(f,x,w+.16,low,top+.18) || low>1) return;
  ctx.shell=recess(ctx.shell,f,x-w/2,x+w/2,top,.43);
  const h=top-.075-low;
  box(x,low-.55,-.342,w,h+.61,.138,0x75655d);
  box(x,low-.07,-.223,w-.14,h+.09,.137,0xd8d7cf);
  box(x,low-.44,0,w+.012,.46,.927,0xc5bfb4);
  box(x,top-.114,-.195,w,.131,.49,masonry);
  for (const sign of [-1,1]) box(x+sign*(w/2-.059),low-.08,-.182,.115,h+.14,.47,masonry);
  const d=(w-.44)/4;
  for (let j=0;j<4;j++) {
    const y=low+j*h/4;
    box(x,y,-.14,w-.25,.043,.064,0xaaa9a1);
    if (fine) for (let i=0;i<4;i++) {
      const c=x+(i-1.5)*d;
      box(c,y+.21,-.131,d-.18,h/4-.39,.062,0xbdbcb4);
      box(c,y+.28,-.083,d-.32,h/4-.54,.087,cream);
    }
  }
  return true;
}

// Points in the same survey frame as the building, relative to the
// old front corner. Register them on the new deck, clear of the existing
// lift and pitched vent. Shadows indicate relief but not the function.
export const upstands=[[19.12,61.4],[34.1,53.43],[19.32,34.46],[34.35,26.75]];
function cover(p) {
  const {box,fine}=p;
  const z=35.817;
  for (const [east,back] of upstands) {
    const x=east-.68,d=1.24-back;
    box(x,z-.05,d,1.06,.155,1.14,0x464747);
    box(x,z+.09,d,.45,.93,.45,0x646463);
    box(x,z+.98,d,.491,.139,.491,0x494641);
    if (fine) box(x,z+1.114,d,.29,.017,.29,0x2e2e2e);
  }
  // Small, light middle patch within a darker square. Only the
  // contrast and position recur in the newer flights.
  box(22.5,z-.045,-42.12,2.83,.096,3.01,0x474a4d);
  box(22.5,z+.049,-42.12,1.19,.061,1.25,0xaaa69b);
}

export function homer(b,ctx,main) {
  const {bearing:a,use,brush}=ctx;
  const side=use(3,a-90),rear=use(6,a+180),left=use(7,a+90);
  if (!side || !rear || !left || !front(ctx,main)) return;
  ctx.shell=ctx.faces;
  const walk=lobby(ctx,main);
  if (!walk || !shutter(ctx,main) || !door(ctx,side,31.28,6.43,7.35)) return;
  // Four ground-floor openings visible along the south drive. Above
  // them the archival view shows five stacks. The opposite side and
  // rear repeat that spacing approximately, clear of the roof return.
  for (const y of [12.39,20.98,29.57]) {
    for (const x of [19.78,31.94,45.29,58.87,71.84])
      if (!casements(ctx,side,x,y,4.69)) return;
    for (const x of [9.64,22.7,36.06,49.11,62.15])
      if (!casements(ctx,left,x,y,4.69)) return;
    for (const x of [5.59,18.71,32.52,45.84])
      if (!casements(ctx,rear,x,y,4.13)) return;
  }
  for (const [x,y,w,h] of [[13.63,5.19,3.07,2.58],[24.1,3.81,3.98,3.73],[62.32,5.34,3.44,2.62]])
    if (!casements(ctx,side,x,y,w,2,h)) return;
  for (const f of [main,side,left,rear,use(0),use(1,a+90),use(4,a+180)]) {
    if (!f) return;
    const {box}=brush(f), w=f.width;
    // The rear coping stops where the lift housing rises.
    const start=f===rear ? 14.48 : 0;
    box((w+start)/2,35.23,.018,w-start+.16,.63,.23,0x51494a);
    box((w+start)/2,35.79,-.077,w-start+.21,.124,.51,0x736f6d);
  }
  const landing=rearDoor(b,ctx,rear);
  cover(brush(main));
  return {shell:ctx.shell,frame:main,walk,landing,shrubs,entrances:[],caps:[],finishes:ctx.finishes,relief:[]};
}
