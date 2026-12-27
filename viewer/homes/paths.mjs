// Short illustrative connections. The walk surface stays below mapped
// paths and sidewalks. Do not remove a gate or bridge a void to make a fit.
import { Color } from "three";
import { Batch } from "../ground.js";
import { entryClearance, entryObstacles, insideRing } from "../entry.js";
import { visibleRuns } from "../perimeters.js";
import { local, point } from "./frame.mjs";
import { perimeterRadius } from "./streets.mjs";
import { pathHeight } from "./grade.mjs";
import { maxSpan } from "./scope.mjs";

const walks = new WeakMap();
const concrete = new Color(0xeee8df);

function sidewalk(streets, f, half, limit, drive, edge) {
  if (edge) {
    // A long garden walk must still end on the same surveyed edge
    // of the sidewalk. Never extend to a different ground polygon.
    const [X,Y]=point(f,0,limit/2);
    for (const poly of entryObstacles(streets,X,Y)) {
      if (!streets.walks.includes(poly)) continue;
      const ring=poly[0];
      for (let i=0;i<ring.length;i+=2) {
        if (edge.length===4 && edge.every((v,j)=>v===ring[(i+j)%ring.length]))
          return meeting(f,half,limit,[[edge]]);
      }
    }
    return;
  }
  // A photographed court entrance may face a private drive. Look for
  // both surveyed endpoints. Never choose a different drive by proximity.
  if (drive) {
    if (drive.length!==4 || !streets.drives?.some(([r])=>drive.every((n,j)=>n===r[j]))) return;
    return meeting(f,half,limit,[[drive]]);
  }
  if (!walks.has(streets)) walks.set(streets, new Set(streets.walks));
  const set = walks.get(streets);
  return meeting(f,half,limit,entryObstacles(streets,f.X,f.Y),set);
}

function meeting(f,half,limit,polygons,set) {
  let best;
  for (const poly of polygons) {
    if (set && !set.has(poly)) continue;
    const ring = poly[0];
    let a = local(f,ring.at(-2)/10,ring.at(-1)/10);
    for (let i=0; i<ring.length; i+=2) {
      const b = local(f,ring[i]/10,ring[i+1]/10);
      if (Math.min(a[0],b[0]) <= -half && Math.max(a[0],b[0]) >= half) {
        const slope = (b[1]-a[1])/(b[0]-a[0]);
        const d = a[1] - a[0]*slope;
        if (d>.2 && d<limit && Math.abs(slope)<.66 && (!best || d<best.d))
          best = { d, left:d-half*slope, right:d+half*slope };
      }
      a = b;
    }
  }
  return best;
}

// Liang-Barsky on the rectangular sweep of the short walk. Test the
// entire line rather than only the vertices either side of a gate.
export function crosses(f, path, half, start, stop, slope = 0, closed = false) {
  let a = local(f,path[0]/10,path[1]/10);
  for (let i=2; i<path.length+(closed?2:0); i+=2) {
    const k = i%path.length;
    const b = local(f,path[k]/10,path[k+1]/10);
    let begin=0, end=1;
    // The last edge may follow an angled sidewalk.
    for (const [p,q] of [[a[0]+half,b[0]+half],[half-a[0],half-b[0]],
      [a[1]-start,b[1]-start],[stop+slope*a[0]-a[1],stop+slope*b[0]-b[1]]]) {
      const delta = q-p;
      if (Math.abs(delta)<1e-8) {
        if (p<0) begin=2;
      } else if (delta>0) begin = Math.max(begin,-p/delta);
      else end = Math.min(end,-p/delta);
      if (begin>end) break;
    }
    if (begin<=end) return true;
    a=b;
  }
  return false;
}

export function approach(streets, parcel, lines, faces, frame, x, start, width, next, lobby) {
  if (!parcel || width<2.55) return;
  const [X,Y] = point(frame,x);
  const f = {X,Y,u:frame.u,v:frame.v,reg:frame.reg,top:4};
  // A surveyed entrance without steps can start farther back under
  // a canopy. Keep all parcel, wall, fence and clearance tests.
  const half = Math.min(width/2-.08,lobby ? 4 : 2.37);
  const garden=lobby?.garden, limit=garden ? 55 : lobby ? 18.9 : 17;
  const edge = sidewalk(streets,f,half,limit,lobby?.drive,garden?.edge);
  if (!edge) return;
  const near = Math.min(edge.left,edge.right), far = Math.max(edge.left,edge.right);
  if (near-start < .39 || far-start > (lobby ? limit : 12.8)) return;
  if (next?.hit(f,-half-.04,half+.04,.1,start-.15,far+.08)) return;
  // Each clearance query covers at most 19 feet. Overlap the sweeps
  // on the garden path and test its full width at each station.
  for (let d=0;d<near;d+=16) {
    const [x,y]=point(f,0,d);
    const clear=entryClearance({...f,X:x,Y:y},faces,streets)(-half,half);
    if (clear < Math.min(near-d,18.9)-.15) return;
    if (near-d<=18.9) break;
  }
  // A single interior point and no boundary crossings guarantee one
  // contiguous parcel, even around a re-entrant corner or a small hole.
  // Allow the final three inches to meet the mapped walk edge, or the
  // measured strip between a lobby's property line and the sidewalk.
  const [a,b] = point(f,0,start);
  const slope = (edge.right-edge.left)/(2*half);
  const end=edge.d-(lobby?.verge ?? .25);
  if (!parcel[8].some(poly => insideRing(poly[0],a*10,b*10) &&
      !poly.slice(1).some(r=>insideRing(r,a*10,b*10)) &&
      !poly.some(r=>crosses(f,r,half,start,end,slope,true)))) return;
  for (const [left,right,south,north,id,kind,thick,path] of lines) {
    const range=garden ? limit+5 : 22;
    if (left > X+range || right < X-range || south > Y+range || north < Y-range) continue;
    const pad=perimeterRadius(id,kind,thick);
    const parts=lobby?.gate?.(id,kind,path);
    if (parts ? parts.some(p=>crosses(f,p,half+pad,start-.16-pad,far+pad)) :
      crosses(f,path,half+pad,start-.16-pad,far+pad)) return;
  }
  return [point(f,-half,start-.12),point(f,half,start-.12),
    point(f,half,edge.right+.075),point(f,-half,edge.left+.075)];
}

function gardenPath(paving,frame,pts,bands) {
  const [l,z]=local(frame,...pts[0]), [r]=local(frame,...pts[1]);
  let edge=pts.slice(0,2), start=z;
  const end=Math.min(...pts.slice(2).map(p=>local(frame,...p)[1]));
  const axis=[frame.u,frame.v];
  // The close pavement shader uses the surface code. RGB alone
  // would leave every strip looking like a slab of concrete.
  paving.types ??= new Array(paving.pos.length/3).fill(0);
  function strip(next,brick) {
    const ring=[...edge,next[1],next[0]];
    paving.kind=brick ? 2 : 1;
    paving.plane([ring.flat().map(v=>v*10)],pathHeight,new Color(brick ? 0xc58e74 : 0xe5dac4),axis);
    edge=next;
  }
  for (const [d,width] of bands) {
    if (d<=start || width<=0 || d+width>=end) continue;
    strip([point(frame,l,d),point(frame,r,d)],true);
    start=d+width;
    strip([point(frame,l,start),point(frame,r,start)],false);
  }
  strip([pts[3],pts[2]],true);
  paving.kind=0;
}

export function paths(streets, lots, ground, walk, x, y, range) {
  const paving = new Batch(walk);
  paving.alignSlabs = true;
  let court;
  let lines;
  function nearby() {
    // Distance is to the nearest point of the building box. Include
    // its far edge and the sweep beyond the longest possible stair.
    return lines ??= [...visibleRuns(streets.perimeters,x,y,range+maxSpan+28)];
  }
  return {
    nearby,
    add(b, faces, site, study, next) {
      if (study?.apron) {
        paving.plane([study.apron.flat().map(v=>v*10)],.314,concrete);
        return;
      }
      if (!study?.stair && !study?.walk && !site) return;
      const p = lots[b[5][0][0]];
      if (study?.walk) {
        const {x,run,width,garden}=study.walk;
        const runs=garden ? visibleRuns(streets.perimeters,study.frame.X,study.frame.Y,90) : nearby();
        const pts=approach(streets,p,runs,faces,study.frame,x,run,width,next,study.walk);
        if (pts && garden?.bands) return gardenPath(paving,study.frame,pts,garden.bands);
        if (pts) paving.plane([pts.flat().map(v=>v*10)],pathHeight,
          study.walk.concrete ? concrete : new Color(0xc88c70));
        return;
      }
      if (study?.court && p[1]==="91-72") {
        const [side,f]=study.court;
        (court ??= {})[side]=f;
        return;
      }
      const entries=study?.entrances ?? [{frame:site}];
      for (const {frame,stair} of entries) {
        const points=approach(streets,p,nearby(),faces,frame,stair?.x ?? site.offset,
          stair?.run ?? site.depth,stair?.width ?? 2*site.half,next);
        if (points) paving.plane([points.flat().map(v=>v*10)],pathHeight,concrete);
      }
    },
    finish() {
      // The red pavers end at the open apron. The court narrows
      // toward the west fence. Only lay it when both elevations are
      // present, continuing across the named access lane on this lot.
      if (court?.south && court.north) {
        const {south,north}=court;
        const ring=[point(south,115),point(south,1.8),point(north,103.1),point(north,1.3)];
        paving.types ??= new Array(paving.pos.length/3).fill(0);
        paving.kind=2;
        paving.plane([ring.flat().map(v=>10*v)],pathHeight,new Color(0xd6b197),[north.u,north.v]);
      }
      if (!paving.ix.length) return;
      paving.mount(ground,"Illustrated house walks");
      return ground.children.at(-1);
    },
  };
}
