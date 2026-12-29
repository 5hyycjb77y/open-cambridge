// The 2010 model fits the heights of the brick block, lift and roof
// vent above grade. The wall returns are offset in plan. Register the
// front wall at y=1.24 and the rear at 87.29, keeping every level.
import { wallAxes } from "./survey-shell.mjs";

const east=-9734.1064453125, north=-781.324462890625;
const u=-.993875996335, v=-.110501148903;
export const homerPoint=wallAxes(east,north,u,v);

export function homerShell(model) {
  const vertices=new Float64Array(model.vertices);
  for (let k=0;k<vertices.length;k+=3) {
    const x=vertices[k]-east,y=vertices[k+1]-north;
    const depth=-u*x-v*y, shift=1.24+.0112*depth;
    vertices[k]-=.68*v+shift*u;
    vertices[k+1]+=.68*u-shift*v;
  }
  return {...model,vertices};
}
