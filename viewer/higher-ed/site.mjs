// Add only a Walk elevation. No overrides to the parcel name, entrance
// search, model cache, terrain or geometry in the City layer.
// A study on an extrusion must supply its own illustrated wall height.
import { survey } from "./survey.mjs";

export function site(row, name, kind, tone, roof, floors, bearing, frontWidth, options = {}) {
  const [id, sourceHeight, sourceParcels, date, peak, ring] = survey[row];
  return {
    id, sourceHeight, sourceParcels,
    sourceDate: date, sourcePeak: peak,
    ...(ring && { ring }),
    ...(!date && { activeHeightOnly: true }),
    name, kind, tone, roof, floors, bearing, frontWidth,
    use: "academic", blank: true, upper: true, section: true,
    // Stay on Walk's terrain. The standalone circuit also imports districts.
    requiresTerrain: true,
    ...options,
  };
}
