// Cornices and small projections follow the fitted eaves directly.
// An edge runs from left to right when seen from outside its wall.
import { eave } from "./circle-trim.mjs";
import { arch } from "./masonry.mjs";
import { coachPoint,stablePoint,coachWings,crest,crossing,high,lantern,
  join } from "./elmwood-shell.mjs";

const metal=0x756e64, shade=0x474339, lining=0xd9cdb7;

function edges(ctx,point) {
  function edge(x,y,a,b) {
    const [X,Y]=point(x,y), [east,north]=point(a,b), w=Math.hypot(a-x,b-y);
    return {...ctx.brush({X,Y,u:(north-Y)/w,v:(X-east)/w}),w};
  }
  function lip(z,w,x,y,a,b,h=.49) {
    eave(edge(x,y,a,b),z(x,y),z(a,b),w,h);
  }
  return {edge,lip};
}

function corner(p,x,h) {
  p.box(x,.03,.055,.404,h-.06,.171,p.trim);
  if (p.fine) p.box(x,h-.72,.103,.544,.242,.205,p.trim);
}

function cornice(p,x,w,z) {
  p.box(x,z-.39,.118,w,.402,.32,p.trim);
  p.box(x,z-.089,.163,w+.18,.14,.45,p.trim);
  if (p.fine) p.box(x,z-.462,.117,w,.079,.343,lining);
}

// In 171067 the light leader turns around the corner board, then
// kicks out just above the dark foundation. The snow hides the drain.
function leader(p,x,h) {
  const {box,trim}=p;
  box(x,.977,.229,.177,h-1.88,.18,trim);
  box(x,h-.876,.396,.179,.18,.537,trim,0,.93);
  box(x,h-.71,.634,.185,.378,.196,trim);
  box(x,.919,.424,.182,.19,.543,trim,0,-.415);
  if (p.fine) {
    for (const y of [1.73,6.52,11.13]) box(x,y,.171,.23,.067,.339,lining);
    box(x,.733,.717,.163,.132,.037,metal,0,-.415);
  }
}

// Both faces in the photograph show paired openings with white slats.
// Repeat the pair on the two concealed faces of the cupola.
function vents(p) {
  const y=26.58, h=28.06;
  p.box(p.w/2,y-.26,.066,p.w,.306,.261,p.trim);
  for (const i of [-1,1]) {
    const x=p.w/2+i*1.008;
    p.box(x,y,.046,1.536,h-y,.094,shade);
    p.disk(x,h-.767,.099,1.536,1.535,shade);
    arch(p,x,h,.085,1.536,.768,.116,.122,p.trim);
    for (const s of [-1,1]) p.box(x+s*.81,y,.111,.158,h-y+.05,.137,p.trim);
    for (let k=0;k<5;k++)
      p.box(x,y+.09+k*.341,.172,1.568,.1,.226,p.trim,0,-.43);
  }
  cornice(p,p.w/2,p.w,29.33);
}

// The white stack has a shallow pitched hood over four arch-shaped
// cutouts. Its shoulder meets the south roof below the ridge.
function coachStack(edge) {
  const p=edge(0,20.97,5,20.97), x=2.08;
  p.box(x,19.02,0,1.69,8.57,1.94,lining);
  for (const s of [-1,1]) {
    const a=s<0 ? edge(1.235,21.94,1.235,20) : edge(2.925,20,2.925,21.94);
    const b=s<0 ? edge(1.235,20,2.925,20) : edge(2.925,21.94,1.235,21.94);
    for (const q of [a,b]) {
      q.box(q.w/2,26.76,.033,.78,.32,.099,shade);
      q.disk(q.w/2,26.89,.087,.78,.599,shade);
    }
    p.box(x+s*.586,27.724,0,1.18,.157,2.48,metal,-s*.32);
    p.box(x+s*.548,27.55,0,1.1,.198,2.39,p.trim,-s*.32);
  }
  const chase=edge(.46,23,.46,18);
  chase.box(2.3,0,.451,2.06,13.31,.98,lining);
  chase.box(2.3,13.22,.51,2.225,.11,1.144,metal,0,-.364);
}

export function coachTrim(ctx) {
  const {edge,lip}=edges(ctx,coachPoint);
  for (const [sign,end,east,west,cheek,rake,z] of coachWings) {
    const wall=sign>0 ? edge(end,30.72,end,.15) : edge(end,.15,end,30.72);
    const sill=Math.min(z(end,.15),z(end,30.72));
    cornice(wall,wall.w/2,wall.w,sill-.14);
    for (const at of [.194,wall.w-.194]) corner(wall,at,sill);
    wall.box(wall.w/2,.64,.062,wall.w,.386,.192,wall.trim);
    wall.box(wall.w/2,-.28,.02,wall.w-.28,.938,.107,0x716b60);
    if (sign>0) leader(wall,wall.w-.223,sill);
    for (const [y,v,rim,dir] of [[-.5,.15,east,1],[31.52,30.72,west,-1]]) {
      const [,meet]=join(rim,crest,y,crossing,high,z);
      const forward=sign*dir>0;
      const across=(f,a,b,w)=>lip(f,w,forward?a:b,y,forward?b:a,y,.57);
      across(z,rake,cheek,Math.abs(y-v)+.06);
      across(high,rim,crest,Math.abs(y-v)+.06);
      lip(z,Math.abs(end-rake)+.045,rake,forward?crossing:y,rake,forward?y:crossing,.51);
      lip(high,Math.abs(cheek-rim)+.06,rim,forward?meet:y,rim,forward?y:meet,.59);
      const p=forward ? edge(end,v,cheek,v) : edge(cheek,v,end,v);
      for (const a of [.198,p.w-.198]) corner(p,a,z(end,v)-.36);
      if (dir===1 && sign<0) leader(p,p.w-.222,z(end,v)-.24);
    }
  }
  for (const y of [.15,30.72]) {
    const p=y===.15 ? edge(10,y,32.28,y) : edge(32.28,y,10,y);
    cornice(p,p.w/2,p.w+.2,20.94);
    for (const x of [.314,p.w-.314]) {
      p.box(x,.16,.103,.573,20.44,.24,p.trim);
      p.box(x,20.1,.156,.737,.38,.29,p.trim);
    }
  }
  const front=edge(10,.15,32.28,.15);
  cornice(front,11.14,22.42,10.119);
  const lamp=10.35;
  front.box(lamp,.16,.085,1.58,9.661,.199,front.trim);
  for (const x of [.421,lamp,20.72]) {
    front.box(x,9.426,.192,x===lamp ? 2.018 : 1.054,.314,.273,front.trim);
    front.box(x,9.67,.211,x===lamp ? 2.104 : 1.151,.127,.321,front.trim);
  }
  front.box(lamp,7.41,.407,.128,.117,.806,shade);
  front.lamp(lamp,6.57,.686,.489,.879,.502);
  for (const z of [6.48,7.412]) front.box(lamp,z,.686,.677,.125,.676,shade);
  for (const s of [-1,1]) front.box(lamp+s*.257,6.56,.945,.051,.887,.061,shade);
  for (const q of [edge(18.69,12.87,23.65,12.87),edge(23.65,17.68,18.69,17.68),
    edge(18.69,17.68,18.69,12.87),edge(23.65,12.87,23.65,17.68)]) vents(q);
  for (const [l,r,y,d] of [[18.36,23.97,12.49,.414],[23.97,18.36,18.18,.546]]) {
    lip(lantern,d,l,y,21.17,y,.237);
    lip(lantern,d,21.17,y,r,y,.237);
  }
  lip(lantern,.37,18.36,18.18,18.36,12.49,.236);
  lip(lantern,.37,23.97,12.49,23.97,18.18,.236);
  coachStack(edge);
}

// The 2021 survey picks up the outside rail 2.5 ft in front of the
// east wall. The underside and brackets follow the Commission view.
function balcony(p,x) {
  const {box,trim}=p, low=6.19, top=8.96, depth=2.58, half=3.037;
  box(x,low-.309,depth/2,half*2+.234,.327,depth+.23,lining);
  box(x,low-.218,depth+.088,half*2+.29,.266,.163,trim);
  for (const side of [-1,1]) {
    const edge=x+side*half;
    for (const d of [.124,depth]) box(edge,low,d,.218,top-low+.067,.218,trim);
    box(edge,top-.102,depth/2,.206,.152,depth,trim);
    box(edge,low+.087,depth/2,.168,.112,depth,trim);
    for (let j=1;j<7;j++) box(edge,low+.17,j*depth/7,.069,top-low-.259,.068,trim);
  }
  box(x,low+.088,depth,half*2,.109,.159,trim);
  box(x,top-.103,depth,half*2+.23,.163,.229,trim);
  for (let j=1;j<18;j++)
    box(x-half+2*half*j/18,low+.17,depth,.068,top-low-.259,.069,trim);
  for (let j=-2;j<=2;j++) {
    box(x+j*1.36,low-.573,depth/2,.157,.281,depth,trim);
    if (p.fine) box(x+j*1.36,low-1.227,.99,.137,.164,2.06,lining,0,.706);
  }
}

// Keep the earlier 2.03 ft adjustment to the City stable roof. These
// short returns and eaves follow its actual triangle edges. The link
// has a different depth and a lower gutter on each side of the gable.
export function stableTrim(ctx,center,main) {
  const {edge}=edges(ctx,stablePoint);
  const e=(x,y,h,a,b,k,d=.481)=>eave(edge(x,y,a,b),h,k,d,.365);
  for (const [l,m,r,low,peak,f,h] of [
    [0,4.96,9.52,10.27,13.12,0,22.06],
    [21.13,31.09,40.78,14.47,20.025,0,22.06],
    [50.03,54.96,59.92,10.57,12.67,.66,14.23],
  ]) {
    e(l-.18,f-.21,low-.09,m,f-.21,peak);
    e(m,f-.21,peak,r+.18,f-.21,low-.09);
    e(r+.18,h+.21,low-.09,m,h+.21,peak);
    e(m,h+.21,peak,l-.18,h+.21,low-.09);
    e(l-.18,h+.21,low-.09,l-.18,f-.21,low-.09,l===0 ? .92 : .37);
    e(r+.18,f-.21,low-.09,r+.18,h+.21,low-.09);
    for (const q of [edge(l,f,r,f),edge(r,h,l,h)]) {
      for (const a of [.19,q.w-.19]) corner(q,a,low-.28);
      if (l!==21.13) cornice(q,q.w/2,q.w,low-.186);
    }
  }
  e(9.52,-.218,8.92,21.13,-.218,8.92);
  e(21.13,22.8,8.92,9.52,22.8,8.92);
  e(40.78,-.195,8.02,50.03,-.195,8.02);
  e(50.03,14.85,8.02,40.78,14.85,8.02);
  const g=ctx.brush(main);
  // Low painted stack behind the north pitch.
  g.box(34.61,16.53,-20.03,2.03,4.735,1.792,lining);
  g.box(34.61,21.261,-20.03,2.265,.292,2.013,lining);
  g.box(34.61,21.54,-20.03,2.328,.116,2.079,metal);
  balcony(g,center);
  const q=edge(50.03,.66,59.92,.66), u=55.36-50.03;
  q.box(u,8.14,.08,3.63,1.81,.25,q.trim);
  cornice(q,u,3.84,10.072);
  if (q.fine) for (let i=0;i<7;i++) q.box(u,8.336+.19*i,.212,3.23,.059,.147,lining,0,-.52);
}
