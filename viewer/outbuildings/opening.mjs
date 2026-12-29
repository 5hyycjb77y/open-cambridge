import { local, point, supported } from "../homes/frame.mjs";
import { fenceClearance } from "../homes/streets.mjs";

// The two endpoints are in hundredths of a survey foot. Resolve them
// against this particular solid. Never carry a wall index from another
// version of the mesh or turn a corner when one wall is unavailable.
export function opening(b, walls, ends, riseAt, next, lines) {
  if (!ends || ![4,5].includes(ends.length) || !ends.every(Number.isSafeInteger)) return;
  const apron=(ends[4] ?? 83)/100;
  if (apron<.83 || apron>1.5) return;
  for (const f of walls) {
    const [l,z]=local(f,ends[0]/100,ends[1]/100);
    const [r,d]=local(f,ends[2]/100,ends[3]/100);
    const width=r-l, x=(l+r)/2;
    if (Math.max(Math.abs(z),Math.abs(d))>.016 || l<.74 || r>f.width-.74 ||
        width<7.58 || width>17.43 || f.reg.lo>.34) continue;
    const [X,Y]=point(f,x);
    const center={X,Y,u:f.u,v:f.v};
    const pad=width/2+.48;
    if (next?.hit(center,-pad,pad,.13,-.45,.56) ||
        next?.hit(center,-width/2,width/2,.13,.48,10.75) ||
        fenceClearance(center,()=>11,lines)(-width/2,width/2)<10.75 ||
        fenceClearance(center,()=>1,lines)(-pad,pad)<.56) continue;
    const level=(s,t)=>.33+(riseAt?.(b,...point(center,s,t)) ?? 0);
    const at=[-pad,-pad/2,0,pad/2,pad];
    const bottom=at.map(s=>level(s,.16));
    const low=Math.min(...bottom), high=Math.max(...bottom);
    if (high-low>.46 || low<-.36 || high>1.55 ||
        at.some(s=>Math.abs(level(s,10.7)-level(s,.16))>1.68)) continue;
    // Bed the sill on the measured drive. A short join to the pavement
    // hides the gap between a surveyed roof edge and the older wall.
    const slope=(level(width/2,.22)-level(-width/2,.22))/width;
    const pitch=level(0,.72)-level(0,-.28);
    const samples=apron>.83 ? [-.32,.22,.76,apron] : [-.32,.22,.76];
    const offsets=at.flatMap(s=>samples.map(t=>level(s,t)-slope*s-pitch*(t-.22)));
    const seat=Math.max(...offsets)+.035;
    if (seat-Math.min(...offsets)>.18 || Math.abs(pitch)>.115) continue;
    // Keep an uninterrupted wall behind the entire head and trim,
    // including beneath a sloped eave. Prefer a seven-foot panel.
    for (const height of [7.25,7,6.75,6.5]) {
      const top=high+height;
      if (supported(f,x,width+1,Math.max(.4,high),top+.91))
        return {f,x,l,r,width,low,high,top,seat,slope,pitch,apron};
    }
  }
}
