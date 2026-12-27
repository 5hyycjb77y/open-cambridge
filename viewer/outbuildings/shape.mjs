import { clippedRoof } from "../residential.mjs";

// The angle in the horizontal plane is in ten-thousandths of a radian.
// The vertical drop to the eave is in twentieths of a survey foot.
// The sign of a single pitch selects which eave is lower.
export function pitchedOutbuilding(b, form, angle, drop) {
  if (b[2] !== "OUTBLDG" || b[6] || !drop || !Number.isInteger(angle) ||
      b[3].length !== 1 || b[3][0].length !== 1) return null;
  const peak = b[1], rise = Math.abs(drop) / 20;
  if (rise < .65 || !(peak - rise >= 4.8)) return null;
  const ring = b[3][0][0], points = [];
  for (let i=0; i<ring.length; i+=2) points.push([ring[i]/10,ring[i+1]/10]);
  const c = Math.cos(angle/10000), s = Math.sin(angle/10000);
  const U = ([x,y]) => c*x+s*y, V = ([x,y]) => c*y-s*x;
  const u = points.map(U), v = points.map(V);
  const l = Math.min(...u), r = Math.max(...u), a = Math.min(...v), z = Math.max(...v);
  const half = (z-a)/2, slope = rise/half;
  if (half < 2.49 || r-l < 4.98 || slope > .94 + 1e-6) return null;
  const sides = [p=>V(p)-a, p=>z-V(p)];
  if (form === "hip") sides.push(p=>U(p)-l, p=>r-U(p));
  const eave = peak-rise;
  let planes;
  if (form === "shed") {
    const distance=sides[Number(drop<0)];
    planes=[p=>eave+slope*.5*distance(p)];
  } else if (form === "gable" || form === "hip") {
    planes=sides.map(d=>p=>eave+slope*d(p));
  } else return null;
  return clippedRoof(points, planes, peak, .945*(r-l)*(z-a));
}
