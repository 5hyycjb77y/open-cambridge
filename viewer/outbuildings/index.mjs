import { Color } from "three";
import { frontageStyle } from "../frontage.js";
import { homePalette } from "../residential-finish.mjs";
import { coverDetails } from "./covers.mjs";
import { current } from "../homes/identity.mjs";
import { planes, point, wallFrame } from "../homes/frame.mjs";
import { edges, panels } from "./finish.mjs";
import { opening } from "./opening.mjs";
import { surveyedRoof } from "./shape.mjs";
import drawings from "./drawings.json" with { type:"json" };

export { roofColor } from "./covers.mjs";

export function outbuilding(b,lots,model) {
  const item=drawings[b[4]];
  if (!current || !item || b[2]!=="OUTBLDG" || b[0]!==item[0] || b.business ||
      b.use!=="Residential" || b.sharedSite || b[9] || b[5].length!==1 ||
      b[5][0][0]!==item[1] || b[5][0][1]<94) return;
  const [,lot,parent,form,angle,drop,sample,ends,level,apron]=item;
  const house=lots[lot]?.main;
  if (!house?.residential || house[4]!==parent || house.business ||
      !!model!==(form==="mesh") || !!b[6]!==!!model) return;
  const {shape,rake}=surveyedRoof(b,form,angle,drop,level,model) ?? {};
  if ((drop || level) && !shape) return;
  // Coordinate the accessory structure with the site's ordinary palette,
  // without copying a building record, a dwelling or an entry address.
  const style=frontageStyle(house,"wood");
  homePalette(house,style);
  const source={
    label:"Outbuilding survey and method",
    url:"https://github.com/burhanazeem/open-cambridge/tree/main/viewer/outbuildings",
    note:(level?.sections ? "The illustrated "+form+" roof follows the 2021 USGS laser scan. "+
        "The joins are estimated. Its peak is "+level.peak.toFixed(2)+" ft above Walk’s terrain. Geometry keeps the City height. " :
      level?.feet ? "The illustrated "+level.form+" roof fits the 2021 USGS laser scan over the City walls. "+
        "Its peak is "+level.peak.toFixed(2)+" ft above Walk’s terrain. Geometry keeps the original City roof. " :
      level?.planes ? "Each slope of this illustrated "+form+" roof follows the 2021 USGS laser scan. "+
        "Its peak is "+level.peak.toFixed(2)+" ft above Walk’s terrain. Geometry keeps the City height. " :
      level?.facets ? "The illustrated roof slopes follow the 2021 USGS laser scan. "+
        "The base of each wall stays in place. Geometry keeps the City roof. " :
      level && model ? "The illustration keeps the City roof slopes and moves the eaves "+
        (Math.abs(level.offset)/20).toFixed(2)+" ft "+(level.offset<0 ? "down" : "up")+
        " to match the 2021 USGS laser scan. Geometry keeps the City height. " :
      level ? "The illustrated "+form+" roof follows the 2021 USGS laser scan. " +
        "Its peak is "+(level[1]/20).toFixed(2)+" ft above Walk’s terrain. Geometry keeps the City height. " :
      drop ? "The illustrated "+form+" roof is estimated from the 2021 USGS laser scan. " :
      "The survey uses the 2021 USGS laser scan and the City outline. ") +
      (sample?.[3] ? "Raised details follow City aerials. Their heights are approximate. " : "") +
      (apron ? "The paved strip follows City aerials. Access through the fence is uncertain. " : "") +
      (ends ? "The driveway suggests an opening. The panel design and use are uncertain. " : "") +
      "Wall colors and trim are illustrative.",
  };
  return {shape,rake,style,source,ends,sample,form,apron};
}

export function finishOutbuilding(b,faces,yard,batch,fine,riseAt,next,lines) {
  const {style,ends}=yard, row=b[4];
  const walls=planes(faces).map(p=>wallFrame(b,p)).filter(Boolean);
  const door=opening(b,walls,ends,riseAt,next,lines);
  const first=batch.trim.length;
  let shell=faces;
  for (const f of walls) {
    const p={...batch.at(row,f),...style,fine};
    edges(f,walls,p,next);
    if (door?.f===f) {
      // A taller gable leaves room for the head casing of paired
      // leaves. Low drive openings take long horizontal panels. The
      // related house informs the palette, not a date for this solid.
      // On a lower addition the highest section can be well behind the
      // drive. Use the fitted edge over the opening for this choice.
      const level=drawings[row][8];
      const head=level?.sections || level?.feet ? yard.rake.at(point(f,door.x)) : b[6]?.[4] ?? b[1];
      const clearance=head-door.top;
      p.leaves=clearance>3.1 && yard.form!=="flat" &&
        (door.width<10 || /VICTORIAN|TUDOR/.test(p.style));
      p.long=yard.form==="shed" || clearance<1.74;
      const hue=p.leaves
        ? new Color(p.accent).lerp(new Color(p.wall),.21)
        : new Color(p.trim).lerp(new Color(p.wall),p.long ? .28 : .55);
      p.wall=hue.getHex();
      p.accent=hue.multiplyScalar(p.leaves ? .54 : .725).getHex();
      shell=panels(faces,door,p);
    }
  }
  const before=batch.trim.length;
  coverDetails(row,yard.sample,batch,fine);
  return {shell,door,parts:batch.trim.length-first,roofParts:batch.trim.length-before};
}
