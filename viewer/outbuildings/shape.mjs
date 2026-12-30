import { clippedRoof } from "../residential.mjs";
import { dimensions, fallback } from "../building-geometry.mjs";
import { signature } from "../homes/roof-levels.mjs";
import { sections } from "./sections.mjs";

// For a measured solid, keep the wall feet and plan.
// Some readings move the upper ring by one offset. Others fit the
// individual pitches. A new tile or floor needs a fresh reading.
function atLevel(b,model,level) {
  const {base,offset,facets}=level;
  if (b[2]!=="OUTBLDG" || !b[6] || !model ||
      !Number.isInteger(level.signature) || signature(model)!==level.signature ||
      dimensions(model).base!==base) return null;
  if (level.feet!==undefined || level.planes!==undefined)
    return offset===undefined && facets===undefined ? newRidge(model,level) : null;
  if (facets!==undefined) return offset===undefined ? pitchedCopy(model,base,facets) : null;
  if (!Number.isInteger(offset) || Math.abs(offset)<9 || Math.abs(offset)>55) return null;
  const vertices=new Float64Array(model.vertices);
  for (let i=2;i<vertices.length;i+=3) {
    const z=vertices[i]-base;
    if (z<=.5) continue;
    const h=z+offset/20;
    if (z<5 || h<4.8 || h>21) return null;
    vertices[i]+=offset/20;
  }
  return {shape:{...model,vertices}};
}

// Each upper vertex appears once, in tile order. Corrections are
// thousandths of a foot in east, north and up. The ridge can slide
// along a gable end. Eaves stay on the original wall lines.
function pitchedCopy(model,base,facets) {
  if (!Array.isArray(facets) || !facets.length) return null;
  const vertices=new Float64Array(model.vertices);
  let peak=-Infinity, count=0;
  for (let i=2;i<vertices.length;i+=3) peak=Math.max(peak,vertices[i]);
  for (let i=0;i<vertices.length;i+=3) {
    const z=vertices[i+2];
    if (z-base<=.5) continue;
    const change=facets[count++];
    if (!Array.isArray(change) || change.length!==4 || change[0]!==i/3 ||
        !change.every(Number.isSafeInteger)) return null;
    const [,x,y,h]=change;
    if (Math.abs(h)>2750 || Math.hypot(x,y)>2200 ||
        ((x || y) && z<peak-.01) || z-base<5) return null;
    vertices[i]+=x/1000;
    vertices[i+1]+=y/1000;
    vertices[i+2]+=h/1000;
    if (vertices[i+2]-base<4.8 || vertices[i+2]-base>21) return null;
  }
  return count===facets.length ? {shape:{...model,vertices}} : null;
}

// A second set of roofs has a height relative to Walk's terrain. Keep
// the old peak as a guard. Only the Illustrated copy gets new vertices.
export function surveyedRoof(b,form,angle,drop,level,model) {
  if (form==="mesh") return level && !angle && !drop ? atLevel(b,model,level) : null;
  if (!level) return drop ? {shape:pitchedOutbuilding(b,form,angle,drop)} : null;
  if (b[2]!=="OUTBLDG" || b[6] || b[3].length!==1 || b[3][0].length!==1) return null;
  if (level.planes || level.sections) return !model && angle===0 ? slopes(b,form,drop,level) : null;
  if (!Array.isArray(level) || level.length!==3 || !level.every(Number.isSafeInteger)) return null;
  const [original,top,shift]=level;
  if (original/20!==b[1] || Math.abs(top-original)>55 || top<96 || top>420 ||
      !Number.isInteger(drop) || (form!=="gable" && shift!==0)) return null;
  if (form==="flat") return !drop && !angle ? {shape:fallback(b,top/20)} : null;
  return pitch(b,form,angle,drop,top/20,shift/20);
}

export function surveyedShape(b,form,angle,drop,level,model) {
  return surveyedRoof(b,form,angle,drop,level,model)?.shape ?? null;
}

export function pitchedOutbuilding(b,form,angle,drop) {
  return pitch(b,form,angle,drop,b[1],0)?.shape ?? null;
}

// Fit independent inclinations to an exact City outline. The origin is
// the center of its east/north bounds, not a point on the original roof.
function slopes(b,form,drop,level) {
  const {original,ring,peak,eave,planes}=level;
  const source=b[3][0][0];
  if (original!==b[1] || !Array.isArray(ring) || ring.length!==source.length ||
      ring.length<6 || ring.length%2 ||
      !ring.every((v,i)=>Number.isSafeInteger(v) && v===source[i]) ||
      !Number.isFinite(peak) || !Number.isFinite(eave) || eave<4.8 || peak>21 ||
      Math.abs(original-peak)>2.75 || peak-eave<.5 || !Number.isInteger(drop) ||
      Math.abs(drop/20-(peak-eave))>.0251) return null;
  const points=[];
  let area=0;
  for (let i=0;i<ring.length;i+=2) {
    const j=(i+2)%ring.length;
    points.push([ring[i]/10,ring[i+1]/10]);
    area+=ring[i]*ring[j+1]-ring[j]*ring[i+1];
  }
  area=Math.abs(area)/200;
  if (area<32 || area>1480) return null;
  if (level.sections) {
    if (planes!==undefined || form!==level.profile ||
        !["gambrel","extended gable","stepped"].includes(form)) return null;
    return sections(points,area,level);
  }
  return planeRoof(points,area,form,level);
}

// A few City solids have the right walls but the wrong ridge. Build
// on their exact lower loop, which can differ from the footprint layer.
// Require a single level base and verify every edge in the source walls.
function newRidge(model,level) {
  const {feet,base,form,peak,eave}=level;
  const {vertices:v,index:t}=model;
  if (!Array.isArray(feet) || feet.length<3 || feet.length>16 ||
      new Set(feet).size!==feet.length || !feet.every(i=>Number.isInteger(i) && i>=0 && i*3+2<v.length) ||
      !Number.isFinite(peak) || !Number.isFinite(eave) || eave<4.8 || peak>21 ||
      peak-eave<.5 || Math.abs(peak-dimensions(model).h)>2.75) return null;
  const z=v[feet[0]*3+2];
  if (!feet.every(i=>Math.abs(v[i*3+2]-z)<=.0001 && v[i*3+2]<=base+.5)) return null;
  const points=feet.map(i=>[v[i*3],v[i*3+1]]);
  let area=0;
  for (let i=0;i<feet.length;i++) {
    const [x,y]=points[i], [a,b]=points[(i+1)%feet.length];
    area+=(a*y-b*x)/2;
  }
  if (area<32 || area>1480) return null;
  const edges=new Set();
  for (let i=0;i<t.length;i+=3) {
    const bottom=[t[i],t[i+1],t[i+2]].filter(j=>v[j*3+2]<=base+.5);
    if (bottom.some(j=>!feet.includes(j))) return null;
    if (bottom.length!==2) continue;
    const a=feet.indexOf(bottom[0]), b=feet.indexOf(bottom[1]);
    if ((a+1)%feet.length===b) edges.add(a);
    else if ((b+1)%feet.length===a) edges.add(b);
    else return null;
  }
  if (edges.size!==feet.length) return null;
  const result=planeRoof(points,area,form,level);
  if (!result) return null;
  const {shape}=result;
  shape.floor=model.floor;
  for (let i=2;i<shape.vertices.length;i+=3)
    shape.vertices[i]=shape.vertices[i]===0 ? z : shape.vertices[i]+base;
  return result;
}

function planeRoof(points,area,form,{planes,peak,eave}) {
  const f=[];
  const count=form==="hip" ? 4 : form==="gable" ? 2 : form==="shed" ? 1 : 0;
  if (!count || !Array.isArray(planes) || planes.length!==count) return null;
  function mid(k) {
    const xs=points.map(p=>p[k]);
    return (Math.min(...xs)+Math.max(...xs))/2;
  }
  const x=mid(0), y=mid(1);
  for (const row of planes) {
    if (!Array.isArray(row) || row.length!==3 || !row.every(Number.isSafeInteger)) return null;
    const [a,b,c]=row;
    if (Math.hypot(a,b)>94000) return null;
    f.push(p=>(a*(p[0]-x)+b*(p[1]-y)+c)/100000);
  }
  const at=p=>Math.min(...f.map(fn=>fn(p)));
  if (Math.abs(Math.min(...points.map(at))-eave)>.0001) return null;
  const shape=clippedRoof(points,f,peak,area-.0001);
  if (!shape) return null;
  // A duplicated plane doubles the surface. A plane wholly above
  // the others can disappear even if both heights still check out.
  // Require every pitch to own part of the roof on its own.
  const used=new Set(), v=shape.vertices;
  for (let i=0;i<v.length && used.size<count;i+=9) {
    if (!v[i+2] || !v[i+5] || !v[i+8]) continue;
    const p=[(v[i]+v[i+3]+v[i+6])/3,(v[i+1]+v[i+4]+v[i+7])/3];
    const z=at(p);
    const low=f.filter(fn=>Math.abs(fn(p)-z)<1e-7);
    if (low.length===1) used.add(low[0]);
  }
  if (used.size!==count) return null;
  return {shape,rake:{at,band:Math.max(6,Math.min(15,eave-.6))}};
}

// The angle in the horizontal plane is in ten-thousandths of a radian.
// The vertical drop to the eave is in twentieths of a survey foot.
// The sign of a single pitch selects which eave is lower.
function pitch(b, form, angle, drop, peak, shift) {
  if (b[2] !== "OUTBLDG" || b[6] || !drop || !Number.isInteger(angle) ||
      b[3].length !== 1 || b[3][0].length !== 1) return null;
  const rise = Math.abs(drop) / 20;
  if (rise < .65 || !(peak - rise >= 4.8)) return null;
  const ring = b[3][0][0], points = [];
  for (let i=0; i<ring.length; i+=2) points.push([ring[i]/10,ring[i+1]/10]);
  const c = Math.cos(angle/10000), s = Math.sin(angle/10000);
  const U = ([x,y]) => c*x+s*y, V = ([x,y]) => c*y-s*x;
  const u = points.map(U), v = points.map(V);
  const l = Math.min(...u), r = Math.max(...u), a = Math.min(...v), z = Math.max(...v);
  const half = (z-a)/2, slope = rise/half;
  if (half < 2.49 || r-l < 4.98 || Math.abs(shift)>Math.min(1,.2*half) ||
      rise/(half-Math.abs(shift)) > .94 + 1e-6) return null;
  const sides = [p=>V(p)-a, p=>z-V(p)];
  if (form === "hip") sides.push(p=>U(p)-l, p=>r-U(p));
  const eave = peak-rise;
  let planes;
  if (form === "shed") {
    const distance=sides[Number(drop<0)];
    planes=[p=>eave+slope*.5*distance(p)];
  } else if (form === "gable" && shift) {
    // The two runs can differ. Join them at the measured ridge, with
    // the same eave on both walls and no step in the end triangles.
    planes=sides.map((d,i)=>p=>eave+rise*d(p)/(half+(i ? -shift : shift)));
  } else if (form === "gable" || form === "hip") {
    planes=sides.map(d=>p=>eave+slope*d(p));
  } else return null;
  const shape=clippedRoof(points, planes, peak, .945*(r-l)*(z-a));
  if (!shape) return null;
  // The same planes split the wall triangles at each change of pitch.
  // Interpolating the height of the roof edge along each triangle keeps
  // the shadow on the rake, even on a gable drawn as several short walls.
  const rake={band:Math.max(6,Math.min(15,eave-.6)),
    at:p=>Math.min(...planes.map(height=>height(p)))};
  return {shape,rake};
}
