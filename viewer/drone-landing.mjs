// Evaluate the touchdown in world coordinates, independently of the
// nearest street used by route guidance. Heights and tolerances are feet.
import { column } from "./drone.mjs";

export function walkingLanding(craft, { survey, ground, blocked, wet }) {
  const { x, y, z } = craft;
  if (craft.failed || craft.splash || craft.crashed || ![x, y, z].every(Number.isFinite)) return null;
  const spot = survey(x, y);
  const { floor, ceiling, solid } = column(spot, z);
  if (solid || spot.waterline === floor || wet(x, y) || blocked(x, y)) return null;
  // A rooftop or the underside of a bridge is not the walkway below
  // or above it. Low surface trim, steps and the drawn docks are fine.
  const feet = ground(x, y);
  if (!Number.isFinite(feet) || !Number.isFinite(floor) ||
      Math.abs(feet - floor) > 3 || ceiling - feet < 6) return null;
  return [x, y];
}
