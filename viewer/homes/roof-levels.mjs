import levels from "./roof-levels.json" with { type:"json" };
import { current, sameHouse } from "./identity.mjs";
import { dimensions } from "../building-geometry.mjs";
import { pathHeight } from "./grade.mjs";
import links from "./links.json" with { type:"json" };
import { circleShell } from "./circle-shell.mjs";
import { cottageShell } from "./cottage-shell.mjs";
import { holworthyShell } from "./holworthy-shell.mjs";
import { homerShell } from "./homer-shell.mjs";
import { coachShell } from "./elmwood-shell.mjs";
import { circleCottage, residentialShell, residentialWing } from "./scope.mjs";

// Detect a different triangle set even when the source ID is unchanged.
// Hash the float32 bit patterns and the original indices in source order.
export function signature(shape) {
  const v=shape.vertices;
  if (!(v instanceof Float32Array) || !(shape.index instanceof Uint32Array)) return;
  let h=2166136261;
  for (const words of [new Uint32Array(v.buffer,v.byteOffset,v.length),shape.index])
    for (const word of words) h=Math.imul(h^word,16777619);
  return h>>>0;
}

// The illustrated building still starts at Walk's seated base. Move
// only the approved upper vertices together, keeping the measured pitch,
// overhang, lower doors and survey floor. Never edit a cached City tile.
export function seatedRoof(b,lots,model,riseAt) {
  // The Elmwood garage only. Keep the existing stable correction below.
  if (b[4]===8045) {
    const saved=links[b[4]];
    if (!current || !model || !saved || !sameHouse(b,lots,saved) ||
        !residentialShell(b) || !residentialWing(b,lots) || lots[719]?.main?.[4]!==7965) return;
    if (b[1]===31.7 && b[6].join()==="2010-04-14,96.9,overlap,D-3,34.285" &&
        signature(model)===1756184652 && model.floor===26.77865219116211)
      return coachShell(model.floor);
    return;
  }
  if (b[4]===8177 || b[4]===8137) {
    const saved=links[b[4]];
    if (!current || !model || !saved || !sameHouse(b,lots,saved) || !residentialShell(b)) return;
    if (b[4]===8177 && b[1]===35 && residentialWing(b,lots) && lots[5056]?.main?.[4]===8131 &&
        b[6].join()==="2010-04-14,87.9,id+overlap,C-3,29.64" &&
        signature(model)===4101396734 && model.floor===28.908061981201172)
      return holworthyShell(model.floor);
    if (b[4]===8137 && b[1]===45.1 && b.residential && lots[3006]?.main?.[4]===8137 &&
        b[6].join()==="2010-04-14,94.4,id+overlap,D-3,44.217" &&
        signature(model)===3919165989 && model.floor===16.43466567993164)
      return homerShell(model);
    return;
  }
  // Both Brattle Circle solids also miss in plan. A vertical correction
  // alone would put the glazed porch below the main slope and displace
  // the cottage from its corner stair. Retire each independently.
  if (b[4]===8015 || b[4]===8007) {
    const saved=links[b[4]];
    if (!current || !model || !saved || !sameHouse(b,lots,saved) ||
        !residentialShell(b) || !residentialWing(b,lots) || lots[549]?.main?.[4]!==7899) return;
    if (circleCottage(b) && signature(model)===164955855 && model.floor===28.210508346557617)
      return cottageShell(model.floor);
    if (b[4]===8015 && b[1]===30.5 && b[6].join()==="2014-04-12,73,id+overlap,D-3,31.321" &&
        signature(model)===786080047 && model.floor===28.14287567138672)
      return circleShell(model.floor);
    return;
  }
  const record=levels[b[4]];
  if (!current || !record || !model || !sameHouse(b,lots,record.link) ||
      signature(model)!==record.signature || dimensions(model).base!==record.base) return;
  const {cut,lower,hood}=record;
  let change=0;
  if (hood) {
    // The covered entrance has its own laser returns. When the hill
    // is switched off, retain enough space above the level approach.
    const [x,y]=hood.at ?? [1066.028,-2714.094];
    const base=pathHeight+.11+(riseAt?.(b,x,y)??0);
    change=Math.max(0,hood.source-Math.max(hood.top,base+7.97));
  }
  const vertices=new Float64Array(model.vertices);
  for (let k=2;k<vertices.length;k+=3) {
    if (vertices[k]>=record.base+cut) vertices[k]-=lower;
    else if (hood && vertices[k]>=record.base+hood.source-.02) vertices[k]-=change;
  }
  return {...model,vertices,lower};
}
