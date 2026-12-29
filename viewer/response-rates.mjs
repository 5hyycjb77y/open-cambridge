// The public hourly tables cover only some entries and cannot establish
// dispatch volumes. These are illustrative weights. See walk/RESPONDERS.md.
import counts from "../walk/response-counts.json" with { type: "json" };
import { bodyShares, departureRates, random } from "../traffic/model.mjs";

export const services = {
  ambulance: { body: "van", name: "Ambulance", color: "White" },
  fire: { body: "truck", name: "Fire engine", color: "Red" },
  police: { body: "suv", name: "Police cruiser", color: "White" },
};
// Existing weekday trips, seed 1. Use the normal routing and ride code
// for previews too. No extra cars are spawned for the buttons.
export const samples = {
  ambulance: [472, 2144, -2690],
  fire: [506, 138, -7180],
  police: [952, 5709, -8696],
};
const byBody = Object.fromEntries(Object.entries(services).map(([k, v]) => [v.body, k]));

// Use one trip per average public entry as a scale assumption, then
// sample only vehicles of matching length. Never add a duplicate car,
// change a route or replace the vehicle while its trip is in progress.
export function responseRates(city) {
  const shares = bodyShares(city);
  function probability(role, day, start) {
    const hour = Math.floor(((start % 1440) + 1440) % 1440 / 60);
    const eligible = shares[services[role].body] * departureRates(city, day, start).total;
    return eligible ? Math.min(1, counts[role][hour] / 365 / eligible) : 0;
  }
  function choose(c, body) {
    const role = byBody[body];
    if (role && random("response", c.key)() < probability(role, c.day, c.start)) return role;
    return null;
  }
  return { choose, probability };
}
