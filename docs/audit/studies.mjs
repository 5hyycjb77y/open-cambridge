// Read the actual illustration schedules. The audit runs in Node, outside Walk.
import { readFileSync } from "node:fs";
import { gunzipSync } from "node:zlib";
import { districts, districtStudy, neighborhoods } from "../../viewer/districts.mjs";
import { studies as shopfronts } from "../../viewer/shopfronts/index.mjs";
import { isShelter } from "../../viewer/river-path.mjs";
import { catalog, studyFor } from "../../viewer/avenue-catalog.mjs";
import { atlasColor, buildings } from "../../viewer/harvard-square-data.mjs";
import { fitWestBuilding } from "../../viewer/circuit-west.mjs";
import { eastSchedule, eastBuilding } from "../../viewer/campus/east-plan.mjs";
import { schedule as westSchedule, westBuilding } from "../../viewer/campus/west-plan.mjs";
import { landmarks } from "../../viewer/campus/landmarks.mjs";
import { selectPilot } from "../../viewer/pilot.js";

const { B } = JSON.parse(gunzipSync(readFileSync(new URL("../../walk/sites.dat", import.meta.url))));
const rows = new Map(B.map(b => [b[4], b]));
const records = [];
function add(row, id, group, height = null) {
  if (!id || rows.get(+row)?.[0] !== id) throw Error("Check " + group + " row " + row);
  records.push([+row, id, group, height]);
}
for (const district of districts) {
  const group = district.studies === shopfronts ? "shopfront" :
    neighborhoods.includes(district) ? "neighborhood" : "district";
  for (const [row, s] of Object.entries(district.studies)) {
    if (districtStudy(rows.get(+row)) !== s) throw Error("Inactive study " + row);
    add(row, s.id, group, s.peak ?? s.height);
  }
}
// A residential drawing is a site study. Eligibility for estimated
// steps and siding on nearby houses does not count as an observation.
const fronts = JSON.parse(readFileSync(new URL("../../viewer/homes/links.json", import.meta.url)));
for (const [row, [id]] of Object.entries(fronts)) add(row, id, "residential-front");
const basin = JSON.parse(readFileSync(new URL("../../walk/river-basin.json", import.meta.url)));
for (const [row] of basin.shelters) {
  const b = rows.get(row);
  if (!isShelter(b)) throw Error("Inactive river shelter " + row);
  add(row, b[0], "river-shelter");
}
for (const [row, s] of Object.entries(catalog)) {
  if (studyFor(rows.get(+row)) !== s) throw Error("Inactive Avenue row " + row);
  add(row, s[0], "avenue", s[3] || null);
}
for (const { site, id } of landmarks) add(site.row, id, "campus");
// A campus treatment can share a row with an earlier drawing. Its display
// height belongs to that layer and must not replace the earlier estimate.
for (const [group, schedule, lookup] of [
  ["mit-east", eastSchedule, eastBuilding],
  ["mit-west", westSchedule, westBuilding],
]) {
  for (const [row, spec] of Object.entries(schedule)) {
    if (lookup(rows.get(+row)) !== spec) throw Error("Inactive " + group + " row " + row);
    add(row, spec[0], group);
  }
}
for (const [row, s] of Object.entries(buildings)) add(row, s.id, "square");
const pilot = new Set(selectPilot(0, 0, 1e5).map(b => b.id));
for (const b of B) {
  if (pilot.has(b[0])) {
    add(b[4], b[0], "pilot");
    pilot.delete(b[0]);
  }
  if (fitWestBuilding(b) !== b) add(b[4], b[0], "circuit");
  if (atlasColor(b)) add(b[4], b[0], "square");
}
if (pilot.size) throw Error("Missing pilot sites");
// Extra wall finishes in harvard-square.js outside the atlas colour schedule.
for (const [row, id] of [[7623, "318-20"], [7604, "318-21"], [16992, "345-5"], [7603, "345-3"]])
  add(row, id, "square");
console.log(JSON.stringify(records));
