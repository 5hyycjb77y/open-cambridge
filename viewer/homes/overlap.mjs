// Some City solids contain multiple near-parallel versions of the
// same exterior. Test openings against the visible skin of that same
// solid, separately from the clearance test against nearby buildings.
import reviewed from "./overlap.json" with { type:"json" };
import { current, sameHouse } from "./identity.mjs";
import { signature } from "./roof-levels.mjs";
import { clip } from "./neighbors.mjs";
import { local, planes, point, wallFrame } from "./frame.mjs";
import { supportedRuns } from "../wall-runs.mjs";

// On a doubled wall, removing only the inner panes can leave a second
// drainpipe, belt and cornice projecting through the exposed one.
// Both ends must sit behind the other wall and one continuous sheet
// must cover the full range that could carry the inner window grid.
export function behindWall(a,b) {
  if (a===b || a.width<6 || Math.abs(a.width-b.width)>1 ||
      a.u*b.u+a.v*b.v<.99995 || Math.abs(a.reg.cut-b.reg.cut)>1.2 ||
      a.reg.lo>.4 || b.reg.lo>.4 || a.reg.cut<8) return false;
  const [x,d]=local(b,a.X,a.Y), [y,e]=local(b,...point(a,a.width));
  if (d>-.055 || e>-.055 || d<-.8 || e<-.8 ||
      Math.abs(x)>.72 || Math.abs(y-b.width)>.72) return false;
  const left=b.start-b.sign*(x+.84), right=b.start-b.sign*(y-.84);
  return supportedRuns(b.tris,.5,a.reg.cut-1.24).some(([lo,hi])=>
    Math.min(left,right)>=lo && Math.max(left,right)<=hi);
}

// In a wall's frame the first axis runs along the facade, the second
// points outside, and the third is height. A wall crossing only the
// middle of an opening must still be seen. Ignore edge contact.
export function obstructionTop(tri,half,low,high,start=.018) {
  let p=clip(tri,0,-half,1);
  if (p.length) p=clip(p,0,half,-1);
  if (p.length) p=clip(p,2,low,1);
  if (p.length) p=clip(p,2,high,-1);
  if (p.length) p=clip(p,1,start,1);
  if (p.length) p=clip(p,1,1.55,-1);
  if (p.length<3) return -Infinity;
  let area=0, a=p.at(-1);
  for (const b of p) {
    area+=a[0]*b[2]-a[2]*b[0];
    a=b;
  }
  return Math.abs(area)>.048 ? Math.max(...p.map(t=>t[2])) : -Infinity;
}

// Where the roof of a lower wing only covers the sill, keep a shorter
// pair of sashes with the original head. Move the mitres, trim and room
// coordinates with the glass. Leave at least 3 ft and half the opening.
export function raiseSill(parts,glass,low,high,sill) {
  if (sill<=low) return true;
  if (high-sill<Math.max(3,(high-low)*.5)) return false;
  const at=z=>z>=high ? z : z<=low ? z+sill-low : sill+(z-low)*(high-sill)/(high-low);
  for (const [target,t] of parts) {
    const z=t[3], h=t[7], a=at(z-h/2), b=at(z+h/2);
    t[3]=(a+b)/2;
    t[7]=b-a;
    if (target===glass) {
      t[11][1]+=t[3]-z;
      t[11][3]=t[7];
    }
  }
  return true;
}

export function windowMask(b,lots,model,faces) {
  const record=reviewed[b[4]];
  if (!current || !record || !model || !sameHouse(b,lots,record[1]) ||
      signature(model)!==record[0]) return;
  function visibleFaces(site) {
    const walls=planes(faces).map(p=>wallFrame(b,p)).filter(Boolean);
    const hidden=new Set();
    for (const a of walls) {
      if (site?.reg===a.reg || site?.bays?.some(t=>t.reg===a.reg || t.edges.some(e=>e.reg===a.reg))) continue;
      if (walls.some(outer=>behindWall(a,outer))) hidden.add(a.reg);
    }
    return hidden.size ? faces.filter(t=>!hidden.has(t[2])) : faces;
  }
  function obstruction(x,y,u,v,half,low,high,reg,site) {
    if (site && site.reg!==reg && low<site.top+.2 && u*site.u+v*site.v>.99) {
      const [a,d]=local(site,x,y);
      if (Math.abs(d)<1.55 && Math.abs(a-site.offset)<half+site.radius+.12) return Infinity;
    }
    let top=-Infinity;
    for (const [pts,,r] of faces) {
      if (r===reg || r.hi<low || r.lo>high || Math.abs(u*r.nx+v*r.ny)<.997) continue;
      const tri=pts.map(([a,b,h])=>[(b-y)*u-(a-x)*v,(a-x)*u+(b-y)*v,h]);
      if (tri.every(v=>v[1]<.018) || tri.every(v=>v[1]>1.55) ||
          tri.every(v=>v[0]<-half) || tri.every(v=>v[0]>half)) continue;
      // Two almost parallel walls can cross inside the same window.
      // Prefer the wall in front at the midpoint if its whole sash
      // clears the other surface. Even the lower pane stands .064 ft
      // off the siding.
      const offset=((pts[0][0]-x)*r.nx+(pts[0][1]-y)*r.ny)/(u*r.nx+v*r.ny);
      top=Math.max(top,obstructionTop(tri,half,low,high,offset<0 ? .062 : .018));
    }
    return top;
  }
  function fit(r,d,parts,glass,site) {
    let low=Infinity, high=-Infinity, top=-Infinity;
    for (const [target,t] of parts) {
      if (target!==glass) continue;
      const [,x,y,z,u,v,w,h]=t;
      // Locate the backing wall before the outward glazing offset.
      const depth=x*r.nx+y*r.ny-d;
      low=Math.min(low,z-h/2);
      high=Math.max(high,z+h/2);
      top=Math.max(top,obstruction(x-r.nx*depth,y-r.ny*depth,u,v,w/2,z-h/2,z+h/2,r,site));
    }
    return raiseSill(parts,glass,low,high,top+.38);
  }
  return {blocked:(...args)=>obstruction(...args)>-Infinity,fit,visibleFaces};
}
