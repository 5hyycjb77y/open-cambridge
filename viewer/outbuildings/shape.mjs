import { clippedRoof } from "../residential.mjs";
import { dimensions, fallback } from "../building-geometry.mjs";
import { signature } from "../homes/roof-levels.mjs";

// For a measured solid, keep the wall feet, plan, slopes and every
// intermediate fold. Only the upper ring moves. A new tile, survey floor
// or vertex between the ground and the eaves needs a fresh reading.
function atLevel(b,model,level) {
  const {base,offset}=level;
  if (b[2]!=="OUTBLDG" || !b[6] || !model || !Number.isInteger(offset) ||
      Math.abs(offset)<9 || Math.abs(offset)>55 ||
      !Number.isInteger(level.signature) || signature(model)!==level.signature ||
      dimensions(model).base!==base) return null;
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

// A second set of roofs has a height relative to Walk's terrain. Keep
// the old peak as a guard. Only the Illustrated copy gets new vertices.
export function surveyedRoof(b,form,angle,drop,level,model) {
  if (form==="mesh") return level && !angle && !drop ? atLevel(b,model,level) : null;
  if (!level) return drop ? {shape:pitchedOutbuilding(b,form,angle,drop)} : null;
  if (b[2]!=="OUTBLDG" || b[6] || b[3].length!==1 || b[3][0].length!==1 ||
      !Array.isArray(level) || level.length!==3 || !level.every(Number.isSafeInteger)) return null;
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
