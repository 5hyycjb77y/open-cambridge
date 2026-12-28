// Only an active study can claim a footprint. Walk checks the terrain,
// City identifiers and survey fit in districtStudy before passing it here.
import { higherEd } from "../higher-ed/index.mjs";

const individual = new Set(higherEd.flatMap(group => Object.values(group.studies)));

export function useCampusModel(row, west, study) {
  if (!study) return true;
  if (individual.has(study)) return false;
  // West and the Kendall headhouse have custom forms. Keep the other
  // district drawings in place of East's repeating elevations.
  return !!west || row === 17920;
}
