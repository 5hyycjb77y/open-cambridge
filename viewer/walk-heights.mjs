import { isAvenueStudy } from "./avenue.mjs";
import { illustrationHeight, studyFor } from "./avenue-catalog.mjs";
import { districtHeight, districtStudy } from "./districts.mjs";
import { squareBuilding, specHeight } from "./harvard-square-data.mjs";
import { courtWingHeight } from "./memorial-bounds.mjs";

// A parcel height can describe a tower on another wing. Use the same
// illustrated roof for the distant city and the block behind the walker.
// Only a local drawing can supply a frontage that depends on its neighbors.
export function skylineHeight(b, state, bankPeaks, terrainEnabled, frontages) {
  const square = squareBuilding(b);
  if (square && !isAvenueStudy(b)) return specHeight(square);
  const wing = state.memorial && courtWingHeight(b);
  if (wing) return wing;
  // Use the same terrain switch as districtSites, even outside the
  // current block where there is no set of active frontages.
  const h = state.districts ? districtHeight(b, frontages, false, terrainEnabled) : illustrationHeight(b);
  // Where the waterfront study supplies the illustrated shell,
  // its roof must meet the skyline even outside the downloaded area.
  const peak = state.memorial && bankPeaks.get(b[4]);
  if (peak && !b.business?.peak && !(state.avenue && studyFor(b)) &&
      !(state.districts && districtStudy(b, terrainEnabled))) return peak;
  return h || peak || 0;
}

// A drone can also look past Geometry mode's local tiles. Keep the
// original catalog there and the existing last resort for unmeasured
// buildings such as the Carleton Street tower.
export function distantHeight(b, state, bankPeaks, terrainEnabled) {
  const height = state.plain
    ? (state.districts ? districtHeight(b, undefined, true) : illustrationHeight(b))
    : skylineHeight(b, state, bankPeaks, terrainEnabled);
  return height || bankPeaks.get(b[4]) || 0;
}

// The chosen profiles still matter if the ground grid failed to load.
export function skylineStyle(state, terrainEnabled) {
  return (state.districts ? 1 : 0) | (state.textures ? 2 : 0) | (terrainEnabled ? 4 : 0) |
    (state.avenue ? 8 : 0) | (state.memorial ? 16 : 0) | (state.plain ? 32 : 0);
}
