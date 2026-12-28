// Only an active study can claim a footprint. Walk checks the terrain,
// City identifiers and survey fit in districtStudy before passing it here.
import { higherEd } from "../higher-ed/index.mjs";
import { eastBuilding } from "./east-plan.mjs";

const individual = new Set(higherEd.flatMap(group => Object.values(group.studies)));

export function useCampusModel(row, west, study) {
  if (!study) return true;
  if (individual.has(study)) return false;
  // West and the Kendall headhouse have custom forms. Keep the other
  // district drawings in place of East's repeating elevations.
  return !!west || row === 17920;
}

// The tallest East Campus silhouettes are still distinct at the normal
// 1,000 ft cutoff. Their scheduled meshes need no extra survey tiles.
export function inTowerRange(b, x, y) {
  const [left, bottom, right, top] = b.box;
  const range = 1450;
  return x + range >= left && x - range <= right && y + range >= bottom && y - range <= top &&
    eastBuilding(b)?.[1] >= 250;
}
