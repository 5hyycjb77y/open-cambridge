// The gutters and rakes overhang the walls by different amounts. Work
// from the edges of the fitted roof and carry each soffit back to its wall.
import { circlePoint, mainHeight, frontHeight, rearHeight, shedHeight,
  terraceHeight, bayHeight, bayCorners, bayLip, porchHeight, dormers, ridge, peak, west, east } from "./circle-shell.mjs";

const dark=0x5e5952, flashing=0x696761, lining=0xe2d6c2;

// x runs between the two gable ends and y is positive toward the back.
// Each board starts and ends on the same surface as its neighbor.
export function edge(ctx,x,y,x2,y2) {
  const [X,Y]=circlePoint(x,y), [a,b]=circlePoint(x2,y2);
  const w=Math.hypot(a-X,b-Y);
  return {...ctx.brush({X,Y,u:(b-Y)/w,v:(X-a)/w}),w};
}

export function eave(p,h0,h1,soffit,drop=.47) {
  const {box,trim,w}=p,h=(h0+h1)/2, slope=(h1-h0)/w;
  box(w/2,h-drop,-.061,w+.008,drop,.192,trim,slope);
  box(w/2,h-drop-.016,-soffit/2,w,.104,soffit,lining,slope);
  if (p.fine) {
    box(w/2,h-.096,-.024,w+.026,.112,.297,flashing,slope);
    box(w/2,h-drop+.065,.017,w,.096,.113,trim,slope);
  }
}

// A short shelf with a tapered block below it. The front has paired
// brackets and the gable ends carry single blocks along both rakes.
function brackets(p,x,top,paired=false) {
  if (!p.fine) return;
  const {box,trim}=p;
  for (const t of paired ? [-.315,.315] : [0]) {
    box(x+t,top-.29,.619,.272,.276,1.35,trim);
    box(x+t,top-1.05,.179,.203,.91,.379,trim);
    box(x+t,top-.65,.728,.173,.239,.863,trim,0,.72);
    box(x+t,top-1.18,.236,.283,.19,.41,trim);
  }
}

function frontGables(ctx) {
  const h=mainHeight(west), mid=20.51, dx=(frontHeight(mid)-h)/.755;
  for (const [a,b] of [[-1.05,mid-dx],[mid+dx,42.04]]) {
    eave(edge(ctx,a,west,b,west),h,h,1.51);
    const wall=edge(ctx,a,5.55,b,5.55);
    wall.box(wall.w/2,h-1.19,.047,wall.w,.79,.154,lining);
    for (const x of [a+2.7,(a+b)/2,b-2.51]) brackets(wall,x-a,h-.431,true);
  }
  for (const s of [-1,1]) {
    const x=mid+s*dx;
    const a=Math.min(mid,x),b=Math.max(mid,x);
    eave(edge(ctx,a,west,b,west),frontHeight(a),frontHeight(b),1.51,.53);
    const center=x-s*1.83;
    const ret=edge(ctx,center-1.91,west-.14,center+1.91,west-.14);
    ret.box(ret.w/2,h-.48,-.82,ret.w,.31,1.74,ret.trim);
    ret.box(ret.w/2,h-.19,-.82,ret.w+.1,.109,1.76,dark);
  }
  for (const x of dormers) {
    for (const s of [-1,1]) {
      const a=x+3.09*s, l=Math.min(x,a),r=Math.max(x,a);
      const z=t=>peak-.66*Math.abs(t-x);
      eave(edge(ctx,l,5.42,r,5.42),z(l),z(r),.82,.365);
      const y=ridge-.66*3.09/.671;
      const side=s<0 ? edge(ctx,a,y,a,5.42) : edge(ctx,a,5.42,a,y);
      eave(side,z(a),z(a),1.06,.26);
      const wall=edge(ctx,x-2.08,6.19,x+2.08,6.19);
      wall.box(2.08+1.85*s,mainHeight(6.19),.036,.48,5.22,.129,wall.trim);
    }
  }
}

function ends(ctx) {
  for (const s of [-1,1]) {
    const x=s<0 ? -1.05 : 42.04, wallX=s<0 ? .52 : 40.47;
    for (const end of [west,east]) {
      const a=s<0 ? Math.max(ridge,end) : Math.min(ridge,end);
      const b=s<0 ? Math.min(ridge,end) : Math.max(ridge,end);
      eave(edge(ctx,x,a,x,b),mainHeight(a),mainHeight(b),1.617,.552);
    }
    const face=s<0 ? edge(ctx,wallX,26.9,wallX,5.55) : edge(ctx,wallX,5.55,wallX,26.9);
    for (const t of [-1,1]) {
      const y=t<0 ? west : east, h=mainHeight(y), q=(s*t<0 ? -.95 : face.w+.95);
      face.box(q-s*t*1.36,h-.695,.807,4.01,.332,1.71,face.trim);
      face.box(q-s*t*1.36,h-.379,.817,4.12,.09,1.74,dark);
      for (const dist of [3.72,7.88])
        brackets(face,face.w/2+s*t*dist,peak-.671*dist-.61);
      const post=s*t<0 ? .173 : face.w-.173;
      face.box(post,.03,.049,.344,h-.71,.154,face.trim);
      brackets(face,post+.59*(-s*t),h-.677,true);
    }
    const g=s<0 ? 14.02 : 38.08;
    const a=Math.max(26,g),b=Math.min(26,g);
    eave(edge(ctx,a,41.16,b,41.16),rearHeight(a),rearHeight(b),1.37);
    const rake=s<0 ? edge(ctx,g,41.16,g,26.62) : edge(ctx,g,26.62,g,41.16);
    eave(rake,rearHeight(g),rearHeight(g),1.47);
  }
  eave(edge(ctx,42.04,east,-1.05,east),mainHeight(east),mainHeight(east),1.52);
  const drop=shedHeight(27.04);
  eave(edge(ctx,35.64,27.04,5.08,27.04),drop,drop,.51,.29);
  eave(edge(ctx,5.08,27.04,5.08,ridge),drop,peak,.54,.26);
  eave(edge(ctx,35.64,ridge,35.64,27.04),peak,drop,.57,.26);
  const south=edge(ctx,36.63,26.9,36.63,39.85);
  const h=rearHeight(38.08);
  for (const x of [1.29,6.39,11.66]) brackets(south,x,h-.48,true);
  south.box(12.76,0,.085,.362,h-.46,.22,south.trim);
}

function cornice(p,h) {
  const {w,box,trim}=p;
  box(w/2,8.88,.05,w+.069,h-8.92,.162,lining);
  box(w/2,8.91,.105,w+.11,.237,.225,trim);
  box(w/2,h-.847,.162,w+.16,.212,.36,trim);
  if (p.fine) {
    box(w/2,9.24,.153,w+.09,.069,.27,trim);
    box(w/2,h-.68,.206,w+.25,.055,.47,dark);
  }
}

// In the south photograph the three-sided oriel hangs clear of the
// foundation. The boards below it slope back into the straight wall.
// Shorten both ends of each course to stay inside the two chamfers.
function apron(ctx) {
  const [[x,a],[out,b],[,c],[,d]]=bayCorners;
  const p=edge(ctx,x,a,x,d);
  const count=p.fine ? 12 : 8, span=out-x, depth=span/count;
  for (let j=0;j<count;j++) {
    const t=(j+.5)/count;
    const left=t*(b-a), right=d-a-t*(d-c);
    p.box((left+right)/2,.11+1.26*t,span*t,right-left,.227,depth+.016,lining,0,1.26/span);
  }
  for (let i=1;i<bayCorners.length;i++) {
    const side=edge(ctx,...bayCorners[i-1],...bayCorners[i]);
    // The two diagonal edge boards follow the same plane as the
    // underside. Project its rise onto both axes of each chamfer.
    if (i!==2) {
      const dy=bayCorners[i][1]-bayCorners[i-1][1];
      side.box(side.w/2,.718,0,side.w,.266,.281,side.trim,
        (i===1 ? 1 : -1)*1.26/side.w,1.26/span*dy/side.w);
    }
    side.box(side.w/2,1.31,.017,side.w+.059,.19,.156,lining);
    side.box(side.w/2,1.479,.103,side.w+.159,.113,.301,side.trim);
    if (side.fine) side.box(side.w/2,1.934,.116,side.w+.154,.119,.313,side.trim);
  }
}

function baseboards(ctx) {
  // Across the falling garden, the light base continues under the
  // side wall and the bay. The photographed cellar light is below
  // Walk's terrain here. Do not shift it up into the clapboards.
  for (const side of [edge(ctx,40.47,5.55,40.47,26.9),
    edge(ctx,40.25,26.9,40.25,39.06),edge(ctx,40.25,39.06,36.63,39.06)]) {
    const {box,w}=side;
    box(w/2,-1.62,.041,w,1.83,.137,0xb7a998);
    box(w/2,.168,.082,w+.04,.148,.24,lining);
    if (side.fine) box(w/2,.314,.06,w,.078,.201,side.trim);
  }
}

// The two small roof lights face the turnaround. The larger one lies
// on the much shallower pitch on the back, beyond the ridge.
export const lights=[
  [14.63,12.21,2.58,2.86,.39], [25.84,12.11,2.58,2.86,.35], [22.7,22,2.24,4.11,.42],
];
function roofLights(ctx) {
  for (const [x,y,w,d,h] of lights) {
    const height=y<ridge ? mainHeight : shedHeight;
    const slope=(height(y-d/2)-height(y+d/2))/d;
    const {box,fine}=edge(ctx,x,y,x+1,y);
    const base=height(y);
    box(0,base-.12,0,w+.17,.153,d+.17,dark,0,slope);
    box(0,base-.03,0,w,h-.04,d,flashing,0,slope);
    box(0,base+h-.117,0,w+.081,.128,d+.081,0xa6a9a5,0,slope);
    box(0,base+h+.009,0,w-.35,.056,d-.36,0x435461,0,slope,true);
    if (fine) box(0,base+h+.061,0,w-.54,.024,d-.56,0x536a78,0,slope,true);
  }
}

export function circleTrim(ctx) {
  frontGables(ctx);
  ends(ctx);
  roofLights(ctx);
  baseboards(ctx);
  apron(ctx);
  const h=porchHeight(-.42);
  eave(edge(ctx,-.38,-.42,41.25,-.42),h,h,.62,.55);
  eave(edge(ctx,-.38,5.55,-.38,-.42),porchHeight(5.55),h,.97);
  eave(edge(ctx,41.25,-.42,41.25,5.55),h,porchHeight(5.55),.82);
  const face=edge(ctx,.52,.14,40.47,.14);
  cornice(face,h);
  for (const x of [.52,40.47]) {
    const p=x===.52 ? edge(ctx,x,5.55,x,.14) : edge(ctx,x,.14,x,5.55);
    cornice(p,h);
    for (const a of [.37,p.w-.37]) p.box(a,0,.051,.73,8.927,.156,p.trim);
    p.box(p.w/2,0,.035,p.w,1.81,.094,p.trim);
  }
  for (const [a,b] of [[.52,15.33],[25.18,40.47]]) {
    const p=edge(ctx,a,.14,b,.14);
    for (const [bottom,top] of [[0,1.672],[8.57,9.19]]) p.box(p.w/2,bottom,.046,p.w,top-bottom,.161,p.trim);
    for (const [x,w] of [[.449,.898],[p.w/2,1.29],[p.w-.443,.886]]) {
      p.box(x,0,.052,w,9.04,.16,p.trim);
      if (p.fine) p.box(x,8.723,.109,w+.102,.171,.248,p.trim);
    }
    p.box(p.w/2,1.549,.117,p.w,.149,.357,p.trim);
  }
  const n=terraceHeight;
  eave(edge(ctx,-7.31,6.39,.52,6.39),n,n,.53);
  eave(edge(ctx,.52,22.32,-7.31,22.32),n,n,.63);
  eave(edge(ctx,-7.31,22.32,-7.31,6.39),n,n,.69);
  for (const deck of [edge(ctx,-6.72,6.84,.52,6.84),edge(ctx,-6.72,21.78,-6.72,6.84),
    edge(ctx,.52,21.78,-6.72,21.78)]) {
    cornice(deck,n);
    for (const x of [.369,deck.w-.369]) deck.box(x,0,.059,.68,9.07,.154,deck.trim);
    const w=deck.w;
    const panels=w>10 ? [[0,w/2-3.16],[w/2+3.16,w]] : [[0,w]];
    for (const [l,r] of panels) {
      deck.box((l+r)/2,0,.052,r-l,1.99,.132,deck.trim);
      deck.box((l+r)/2,1.82,.113,r-l,.123,.299,deck.trim);
    }
  }
  const cap=[[40.25,26.9],...bayLip,[36.63,39.41]];
  for (let i=1;i<cap.length;i++) {
    const [x,y]=cap[i-1],[a,b]=cap[i];
    eave(edge(ctx,x,y,a,b),bayHeight(x),bayHeight(a),.48,.356);
  }
}
