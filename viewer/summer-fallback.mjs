// Display-only models. Never add an estimate to the survey or home cache.
// Table fields: BldgID, source TOP_GL, display peak, form, slope votes / 9,
// optionally [ordinary peak, form] when the district drawing is absent.
import earcut from "earcut";
import { houseLook } from "./house-models.mjs";
import estimates from "./summer-roofs.json" with { type: "json" };
import { fallback } from "./building-geometry.mjs";
import { pitchedHouse } from "./residential.mjs";
import { kendallTiers } from "./commercial.mjs";

function profile(b) {
  const p = estimates[b[4]];
  if (p && b[2] === "BLDG" && !b[6] && !houseLook(b) && b[0] === p[0] && b[1] === p[1]) return p;
}

export function fittedPeak(b, withoutStudy = false) {
  const p = profile(b);
  return withoutStudy && p?.[5] ? p[5][0] : p?.[2];
}

export function needsFittedRoof(b, withoutStudy = false) {
  const p = profile(b);
  return !!p && (p[3] !== "study" || (withoutStudy && !!p[5]));
}

// Lower the deck behind a coping. The original footprint, walls and peak
// stay fixed. Move the roof vertices toward the solid side of each edge,
// reversing the direction for the interior rings around courtyards.
const cross = ([x,y],[a,b],[c,d]) => (a-x)*(d-y)-(b-y)*(c-x);

function insetRoof(poly, h, acute=false) {
  const shape = fallback({3:[poly]},h);
  const {vertices:v, index:f} = shape;
  const n = poly.reduce((sum,ring)=>sum+ring.length/2,0), top = n*4;
  // Triangulating in the original integer tenths keeps exactly collinear
  // vertices collinear. Converting to feet first can create sliver ears.
  const holes=[];
  let at=0;
  for (const ring of poly) {
    if (at) holes.push(at);
    at+=ring.length/2;
  }
  f.length = n*6;
  for (const index of earcut(poly.flat(),holes)) f.push(top+index);
  const pts = Array.from({length:n}, (_,i) => [v[3*(top+i)],v[3*(top+i)+1]]);
  const next=[], signs=[], offset=[];
  let start=0;
  for (const ring of poly) {
    const end=start+ring.length/2;
    let twiceArea=0;
    for (let i=start; i<end; i++) {
      next[i] = i+1===end ? start : i+1;
      twiceArea += cross([0,0],pts[i],pts[next[i]]);
    }
    const sign = Math.sign(twiceArea)*(start ? -1 : 1);
    const inward = [];
    for (let i=start; i<end; i++) {
      const [x,y]=pts[i], [a,b]=pts[next[i]];
      const k=sign/Math.hypot(a-x,b-y);
      inward[i]=[(y-b)*k,(a-x)*k];
      signs[i]=sign;
    }
    for (let i=start; i<end; i++) {
      const [u,w]=inward[i], [x,y]=inward[i===start ? end-1 : i-1];
      const k = 1/Math.max(acute ? 1e-6 : .5,1+u*x+w*y);
      offset[i]=[(x+u)*k,(y+w)*k];
    }
    start=end;
  }
  // A uniform ledge works for most contours. At a narrow return only
  // shorten the offending mitres. Check every strip and every original
  // triangle before emitting anything, including the bridges over holes.
  function folds(outer,inner) {
    const reduce=new Set();
    for (let i=0;i<n;i++) {
      const j=next[i];
      if (signs[i]*cross(outer[i],outer[j],inner[j])<=0 ||
          signs[i]*cross(outer[i],inner[j],inner[i])<=0) {
        reduce.add(i);
        reduce.add(j);
      }
    }
    for (let j=6*n;j<f.length;j+=3) {
      const a=f[j]-top, b=f[j+1]-top, c=f[j+2]-top;
      if (cross(inner[a],inner[b],inner[c])<=0) {
        reduce.add(a);
        reduce.add(b);
        reduce.add(c);
      }
    }
    return reduce;
  }
  const width=new Float64Array(n).fill(.82);
  const outer32=pts.map(p=>p.map(Math.fround));
  for (let pass=0; pass<24; pass++) {
    const inner=pts.map(([x,y],i)=>[x+offset[i][0]*width[i],y+offset[i][1]*width[i]]);
    const reduce=folds(pts,inner);
    if (reduce.size) {
      for (const i of reduce) width[i]*=.5;
      continue;
    }
    // Check the actual GPU coordinates as well. The clipped mitres of
    // some needle-like fragments disappear when rounded to float32.
    const rounded=folds(outer32,inner.map(p=>p.map(Math.fround)));
    if (rounded.size) {
      if (!acute) return insetRoof(poly,h,true);
      for (const i of rounded) width[i]*=.82;
      continue;
    }
    for (let i=0;i<n;i++) v.push(...inner[i],h-.46*width[i]);
    for (let i=6*n;i<f.length;i++) f[i]+=n;
    for (let i=0;i<n;i++) {
      const a=top+i,b=top+next[i];
      if (signs[i]>0) f.push(a,b,b+n, a,b+n,a+n);
      else f.push(a,a+n,b+n, a,b+n,b);
    }
    shape.form="inset";
    return shape;
  }
  shape.form="flat";
  return shape;
}

function lowRoof(b,h) {
  if (b[3].length===1) return insetRoof(b[3][0],h);
  const shape={ vertices:[],index:[],floor:0,form:"inset" };
  for (const poly of b[3]) {
    const part=insetRoof(poly,h),base=shape.vertices.length/3;
    shape.vertices.push(...part.vertices);
    for (const i of part.index) shape.index.push(base+i);
    if (part.form==="flat") shape.form="flat";
  }
  return shape;
}

export function cityFallback(b, design) {
  const p = profile(b);
  if (!p) return null;
  const ordinary = !design && p[5];
  const peak = ordinary ? ordinary[0] : p[2], form = ordinary ? ordinary[1] : p[3];
  if (form === "study") return design?.fittedFallback?.(b) ?? kendallTiers(b) ?? fallback(b,peak);
  if (form !== "flat") {
    const roof=pitchedHouse(b,peak,form);
    if (roof) return {...roof, form};
  }
  return lowRoof(b,peak);
}
