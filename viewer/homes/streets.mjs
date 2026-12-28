import { finishNow } from "../slices.mjs";
import { nearestStreet, planEntrySteps } from "../entry.js";
import { local } from "./frame.mjs";
import { groundAt, seatEntry } from "./grade.mjs";

// Match the widest part of the rendered perimeter in perimeters.js.
// A survey width of zero is common for fences, hedges and guardrails.
export function perimeterRadius(id, kind, width) {
  if (kind==="FENCE") return id%7<2 ? .195 : .135;
  if (kind==="GUARDRAIL") return .205;
  if (kind==="HEDGE") return Math.max((2+.19*(id%4))*.655,(2+.19*(id%4))*.34+.78);
  return Math.max(.58,Math.min(1.6,width||.84))/2+.07;
}

// Include the full thickness of the fence and the nosing of the stair.
// Compute the minimum depth where each line actually crosses a swept
// width. Testing only perimeter vertices misses most continuous fences.
export function fenceClearance(f, free, lines) {
  const {X,Y}=f, edges=[];
  for (const line of lines) {
    if (line[0]>X+27 || line[1]<X-27 || line[2]>Y+27 || line[3]<Y-27) continue;
    const [,,,,id,kind,thick,path]=line;
    const margin=perimeterRadius(id,kind,thick);
    let [x,y]=local(f,path[0]/10,path[1]/10);
    for (let i=2; i<path.length; i+=2) {
      const [u,v]=local(f,path[i]/10,path[i+1]/10);
      if (Math.max(y,v)>=-margin && Math.min(y,v)<20+margin &&
          Math.max(x,u)>=-14-margin && Math.min(x,u)<=14+margin) {
        edges.push(x<u ? [x,y,u,v,margin] : [u,v,x,y,margin]);
      }
      x=u; y=v;
    }
  }
  if (!edges.length) return free;
  return (left,right)=>{
    let clear=free(left,right);
    for (const [x,y,u,v,pad] of edges) {
      if (u<left-pad || x>right+pad) continue;
      const a=x===u ? y : y+(v-y)*Math.max(0,(left-pad-x)/(u-x));
      const b=x===u ? v : y+(v-y)*Math.min(1,(right+pad-x)/(u-x));
      if (Math.max(a,b)>=-pad) clear=Math.min(clear,Math.min(a,b)-pad);
    }
    return Math.max(0,clear);
  };
}

function evidence(site) {
  return (site?.step ? 3 : 0) + (site?.porch?.kind==="porches" ? 2 : site?.porch ? 1 : 0);
}

export function homeEntrance(...args) {
  return finishNow(homeEntranceSteps(...args));
}

export function* homeEntranceSteps(params, lines, riseAt, next) {
  if (!params.b.residential) return;
  if (riseAt) {
    const b=params.b;
    params={...params,fit:(site,gap)=>seatEntry(site,groundAt(riseAt,b,site),gap)};
  }
  const guard=(f,free)=>{
    const clear=fenceClearance(f,free,lines);
    return next ? next.entry(f,clear) : clear;
  };
  const front=yield* planEntrySteps({...params,direction:nearestStreet,guard});
  // A real side entry can have a more useful guide than the middle
  // of the street. Preserve that match when the new front loses it.
  const guides=params.b.entryFeatures;
  if (front && (front.step || !guides)) return front;
  const previous=yield* planEntrySteps({...params,guard});
  let best=previous && (!front || evidence(previous)>evidence(front)) ? previous : front;
  if (!params.b.detailed || (best && (best.step || !guides?.steps?.length))) return best;
  const narrow={...params,guard,compact:true};
  for (const direction of [nearestStreet,undefined]) {
    const site=yield* planEntrySteps({...narrow,direction});
    if (site && (!best || evidence(site)>evidence(best))) best=site;
    if (best?.step) break;
  }
  return best;
}
