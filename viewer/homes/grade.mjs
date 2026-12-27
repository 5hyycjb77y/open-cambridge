// Fit to the surface of the approach, in survey feet relative to the
// building seat. The same surface height is used by paths.mjs. Never
// translate a wall, change the lot slope or extend the cleared footprint.
import { point } from "./frame.mjs";
import { wallSupports } from "../entry.js";

export const pathHeight=.356;

export function groundAt(riseAt, b, f) {
  return (x,d)=>pathHeight+riseAt(b,...point(f,x,d));
}

// Keep the photographed threshold and run. Redistribute the steps from
// that threshold down to the middle of the walk. The ends of a tread are
// level even on a cross slope.
export function flight(top, ground, length) {
  const height=top-ground;
  if (length<.53 || height<.31) return;
  const few=Math.ceil(length/2.1), many=Math.floor(length/.44);
  if (many<few) return;
  const target=Math.max(Math.ceil(height/.68),Math.round(height/.595));
  const count=Math.max(few,Math.min(many,target-1));
  return {count, rise:height/(count+1), tread:length/count};
}

// For an illustrated, unmeasured entry we can also adjust the threshold.
// Prefer its original floor. On a slope first divide the flight into
// more or fewer treads. Only shorten the landing if the run is too steep.
function seating(site, at, depth, landing) {
  const {l,r,half,offset,posts,top}=site;
  const left=at(offset-half,depth), right=at(offset+half,depth);
  const ground=at(offset,depth);
  const rear=Math.max(at(l,0),at(r,0));
  const lower=Math.max(.64,rear+.17,
    left+.225,right+.225,ground+.355);
  const lift=Math.max(0,Math.max(rear,ground)-pathHeight);
  const limit=Math.min(site.reg.hi-.18,.46+1.17*site.band+lift);
  const upper=limit-6.93;
  if (lower>upper) return false;
  const minPad=Math.min(landing,posts ? 2.34 : .57);
  const maxCount=Math.min(13,Math.floor((depth-minPad)/.52));
  let best, cost=Infinity;
  for (let count=0;count<=maxCount;count++) {
    const pad=Math.min(landing,depth-count*.52);
    const run=count ? (depth-pad)/count : 0;
    if (run>1.43 || (!count && pad<depth-.005)) continue;
    const levels=count+1;
    const low=Math.max(lower,ground+levels*.315);
    const high=Math.min(upper,ground+levels*.69);
    if (low>high) continue;
    const base=Math.max(low,Math.min(high,site.base));
    const rise=(base-ground)/levels;
    // The lowest tread needs to clear the high side of the path too.
    if (ground+rise-Math.max(left,right)<.12) continue;
    const score=2*Math.abs(base-site.base)+Math.abs(pad-landing)+
      .135*Math.abs(count-site.count)+.7*Math.abs(rise-.55)+
      (count ? .16*Math.abs(run-.91) : 0);
    if (score<cost) {
      cost=score;
      best={base,depth,landing:pad,run,count,rise,ground,
        foot:Math.min(-.28,ground-.37,left-.26,right-.26)};
    }
  }
  if (!best) return false;
  if (best.base+6.93>top) {
    const head=Math.min(limit,best.base+7.31);
    if (!wallSupports(site.tris,site.center,site.width,head)) return false;
    best.top=best.doorTop=head;
    best.opening=[site.opening[0],site.opening[1],head];
    best.cap=Math.min(site.cap,limit-head-.32);
    best.gable=site.gable && best.cap>1.12;
  }
  Object.assign(site,best);
  return true;
}

export function seatEntry(site, at, clear=site.depth) {
  if (seating(site,at,site.depth,site.landing)) return true;
  // A flight ending on the high side of the grade may be too long.
  // A deep street cut may require another step or two within the same
  // obstacle sweep. The tread and rail never cross its original limit.
  for (const d of [site.landing,site.landing+1.01,site.depth+1.07,site.depth+2.51,clear]) {
    if (d>clear || d>site.depth+3.1 || d>site.landing+7.84) continue;
    if (seating(site,at,d,site.landing)) return true;
  }
  return false;
}
