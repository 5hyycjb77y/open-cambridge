// A raised gable can be split at the peak into two individually unusable
// walls. Keep the source triangles intact. Project them onto one local
// plane only if they share a vertical seam and agree within an inch.
import { onSlope } from "../residential-gables.mjs";
import { wallSupports } from "../entry.js";
import { planes, point, supported, wallFrame } from "./frame.mjs";
import { windowGroup } from "./joinery.mjs";
import { mansardLights, steepRoof } from "./mansards.mjs";

function canJoin(a,b) {
  if (Math.abs(a.reg.lo-b.reg.lo)>.22 || Math.abs(a.reg.hi-b.reg.hi)>.16 ||
      Math.abs(a.reg.nx*b.reg.nx+a.reg.ny*b.reg.ny)<.998) return;
  // Require identical vertices at both ends of the seam. Never bridge
  // an alley, a missing triangle, or a step in front of a second dormer.
  let low=false, high=false;
  for (const [x,y,z] of a.points) {
    if (!b.points.some(([X,Y,Z])=>x===X && y===Y && z===Z)) continue;
    if (z<a.reg.lo+.22) low=true;
    if (z>a.reg.hi-.16) high=true;
  }
  return low && high;
}

function opening(parts, slopes) {
  const points=parts.flatMap(p=>p.points), { nx, ny }=parts[0].reg;
  const low=Math.max(...parts.map(p=>p.reg.lo)), hi=Math.max(...parts.map(p=>p.reg.hi));
  const left=points.reduce((a,b)=>a[0]*ny-a[1]*nx < b[0]*ny-b[1]*nx?a:b);
  const right=points.reduce((a,b)=>a[0]*ny-a[1]*nx > b[0]*ny-b[1]*nx?a:b);
  const width=Math.hypot(right[0]-left[0],right[1]-left[1]);
  if (width<3.02 || width>10.6 || hi-low<3.63 || hi-low>10.7) return;
  const X=(right[0]+left[0])/2, Y=(right[1]+left[1])/2;
  let u=(left[1]-right[1])/width, v=(right[0]-left[0])/width;
  const project=([x,y])=>(y-Y)*u-(x-X)*v;
  let peak=false;
  for (const [x,y,z] of points) {
    if (Math.abs((x-X)*u+(y-Y)*v)>.074) return;
    if (z>hi-.16 && Math.abs(project([x,y]))<width*.24) peak=true;
  }
  if (!peak) return;
  if (!onSlope(slopes,X,Y,u,v,low)) {
    u=-u;
    v=-v;
    if (!onSlope(slopes,X,Y,u,v,low)) return;
  }
  for (const x of [-width*.29,width*.29])
    if (!onSlope(slopes,X-v*x,Y+u*x,u,v,low)) return;
  const tris=parts.flatMap(p=>p.tris.map(([ps])=>[ps,ps.map(project)]));
  const w=Math.min(3.37,width*.692), sill=low+.41;
  for (let h=Math.min(4.68,hi-low-.96);h>=2.23;h-=.12)
    if (wallSupports(tris,0,w+.24,sill+h+.18,sill-.21))
      return {X,Y,u,v,w,h,sill};
}

// Some City dormers rise directly from the eave, in the same registration
// as the entire wall below. Find the actual end triangle of each cap. Both
// rakes must be shared with pitched roof faces extending into the house.
// This also identifies which way a high, detached face looks.
function raked(f, slopes) {
  const {reg:r, width} = f;
  const base=r.lo>6 ? r.lo : r.cut;
  if (base<7 || r.hi-base<4.25 || r.hi-base>11.6) return [];
  const result=[];
  const x=([a,b])=>(b-f.Y)*f.u-(a-f.X)*f.v;
  const same=(p,q)=>p===q || (p[0]===q[0] && p[1]===q[1] && p[2]===q[2]);
  const meets=(a,b)=>slopes.some(t=>t.some(q=>same(a,q)) && t.some(q=>same(b,q)) &&
    t.some(([X,Y])=>(X-f.X)*f.u+(Y-f.Y)*f.v<-.43));
  for (const [pts] of f.tris) {
    const [left,tip,right]=pts.slice().sort((a,b)=>x(a)-x(b));
    const h=Math.min(left[2],right[2])-base;
    if (h<3.39 || h>9.35 || Math.abs(left[2]-right[2])>.16 ||
        tip[2]-base-h<.62 || tip[2]-base-h>4.16) continue;
    const l=x(left), t=x(tip), a=x(right), w=a-l, mid=(a+l)/2;
    if (w<3.12 || w>9.44 || Math.abs(t-mid)>w*.18 || l<-.02 || a>width+.02 ||
        !meets(left,tip) || !meets(tip,right)) continue;
    // The support slopes *behind* the foot of these faces. The ordinary
    // attic test samples in front of the cheek instead.
    if (![l+.37,mid,a-.37].every(at=>onSlope(slopes,...point(f,at),f.u,f.v,base,-.13)) ||
        !supported(f,mid,w-.17,base+.04,base+h-.056)) continue;
    const span=Math.min(w-.73, w>6.41?6.43:3.78);
    const rise=Math.min(5.51,h-1.03);
    if (rise<2.32 || !supported(f,mid,span+.31,base+.23,base+.82+rise)) continue;
    result.push({mid,span,rise,base,h,edges:[[l,left[2],t,tip[2]],[t,tip[2],a,right[2]]]});
  }
  return result;
}

function rake(p, f) {
  const {mid,span,rise,base,h,edges}=f;
  if (!windowGroup(p,mid,base,span,span>5.48?2:1,{sill:.58,h:rise,z:.014})) return false;
  const l=edges[0][0], r=edges[1][2];
  for (const [a,y,b,t] of edges) {
    const slope=(t-y)/(b-a), depth=.226*Math.hypot(1,slope);
    p.box((a+b)/2,(y+t)/2-depth,.118,b-a+.048,depth,.305,p.trim,slope);
    if (p.fine) p.box((a+b)/2,(y+t)/2-depth-.078,.108,b-a+.02,.105,.246,p.trim,slope);
  }
  for (const at of [l+.115,r-.115]) p.box(at,base+.04,.062,.22,h-.13,.154,p.trim);
  if (p.fine) p.box(mid,base+h-.086,.09,r-l+.087,.131,.27,p.trim);
  return true;
}

// A registration can also contain a separate raised gable. Retain any
// standard attic opening on it which does not intersect a new casing.
function visible(frames, {x,y,u,v,low,high,w}) {
  for (const f of frames) {
    if (low>f.high+.13 || high<f.low-.13 || Math.abs(f.u*u+f.v*v)<.984) continue;
    const dx=x-f.x, dy=y-f.y;
    if (Math.abs(dx*f.u+dy*f.v)<.34 && Math.abs(dy*f.u-dx*f.v)<(f.w+w)/2+.24) return false;
  }
  return true;
}

export function dormers(b, faces, style, slopes, batch, fine, next) {
  if (!slopes || b[8]?.[0]==="flat") return;
  const steep=steepRoof(b);
  if (steep) slopes=slopes.concat(faces.filter(([pts])=>steep(pts)).map(([pts])=>pts));
  const walls=planes(faces), used=new Set(), frames=[];
  const surveyed=mansardLights(b,style,batch,fine,frames);
  let count=surveyed, joined=0, eaves=0;
  for (const wall of walls) {
    const r=wall.reg;
    if (r.hi-(r.lo>6?r.lo:r.cut)<4.25 || r.max-r.min<3.12) continue;
    let f=wallFrame(b,wall), end;
    if (!f) {
      // An attached lower wing may hide this wall in plan. In that
      // case the roof and the two rakes must agree on a unique side.
      const a=Math.atan2(r.nx,r.ny)*180/Math.PI;
      const matches=[a,a+180].map(t=>wallFrame(b,wall,t))
        .map(p=>[p,raked(p,slopes)]).filter(([,ends])=>ends.length);
      if (matches.length!==1) continue;
      [f,end]=matches[0];
    } else end=raked(f,slopes);
    // Keep single ordinary gable ends with the normal attic renderer.
    if (!end.length || (r.lo<6 && end.length===1 && b[8]?.[0]!=="mansard")) continue;
    const p={...style,row:b[4],sash:style.sash??style.trim,fine,...batch.at(b[4],f)};
    for (const face of end) {
      const [x,y]=point(f,face.mid);
      if (next?.blocked(x,y,f.u,f.v,face.span+.23,face.base+.58) || !rake(p,face)) continue;
      frames.push({x,y,u:f.u,v:f.v,w:face.span,low:face.base+.58,high:face.base+.58+face.rise});
      used.add(r);
      count++;
      eaves++;
    }
  }
  const list=walls.filter(({reg:r})=>r.lo>6 && r.hi>12 &&
    r.hi-r.lo>=3.28 && r.hi-r.lo<=10.7 && r.max-r.min<10.6);
  for (const part of list) part.points=part.tris.flatMap(t=>t[0]);
  for (const a of list) {
    if (used.has(a.reg)) continue;
    const other=list.find(t=>t!==a && !used.has(t.reg) && canJoin(a,t));
    // Leave the standard larger single dormers with atticOpenings.
    if (!other && a.reg.max-a.reg.min>=3.8 && a.reg.hi-a.reg.lo>=4.6) continue;
    const f=opening(other?[a,other]:[a],slopes);
    if (!f || next?.blocked(f.X,f.Y,f.u,f.v,f.w+.25,f.sill)) continue;
    const p={...style,row:b[4],sash:style.sash??style.trim,fine,...batch.at(b[4],f)};
    if (!windowGroup(p,0,f.sill,f.w,1,{sill:0,h:f.h,z:.088})) continue;
    frames.push({x:f.X,y:f.Y,u:f.u,v:f.v,w:f.w,low:f.sill,high:f.sill+f.h});
    used.add(a.reg);
    if (other) {
      used.add(other.reg);
      joined++;
    }
    count++;
  }
  if (count) return {count,joined,eaves,surveyed,frames,keep:o=>visible(frames,o)};
}
