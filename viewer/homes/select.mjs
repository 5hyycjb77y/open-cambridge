// Offline scope audit. Keep unrelated district, game and parcel data out of
// the Walk bundle. Run from the repository root after checking other work.
import { readFileSync, writeFileSync, readdirSync } from "node:fs";
import { gunzipSync } from "node:zlib";
import { createHash } from "node:crypto";
import { pathToFileURL } from "node:url";
import { studies } from "./studies.mjs";
import { residentialShell, residentialWing, separateWing } from "./scope.mjs";
import { sites, footprint, links } from "./identity.mjs";
import { readCity } from "../context.js";
import { districtStudy, districts } from "../districts.mjs";
import { selectPilot } from "../pilot.js";
import { isAvenueStudy } from "../avenue.mjs";
import { fitWestBuilding } from "../circuit-west.mjs";
import { squareBuilding, atlasColor } from "../harvard-square-data.mjs";
import { isFoundry } from "../foundry.mjs";
import { landmarkFor } from "../campus/landmarks.mjs";
import mechanicals from "../commercial-roofs.json" with { type: "json" };
import profiles from "../../data/assessment-notes.json" with { type: "json" };
import history from "../../data/site-history.json" with { type: "json" };
import exterior from "../../data/exterior-observations.json" with { type: "json" };
import cityWalls from "./city-walls.json" with { type: "json" };
import reserved from "./reserved.json" with { type: "json" };
import neighborWalls from "./neighbor-walls.json" with { type: "json" };
import reviewed from "./evidence/neighbors.json" with { type:"json" };
import shared from "./evidence/shared-walls.json" with { type: "json" };
import bank from "../../walk/memorial-buildings.json" with { type: "json" };
import decks from "../neighborhoods/decks.json" with { type: "json" };

function hash(path) {
  return createHash("sha256").update(readFileSync(path)).digest("hex");
}

export async function localCity() {
  if (hash("sources/BASEMAP_Buildings.shp.zip") !== footprint || hash("walk/sites.dat") !== sites)
    throw Error("Reconcile building IDs, parcel links and reserved rows for the new footprint snapshot");
  const fetch = globalThis.fetch;
  globalThis.fetch = async path => new Response(readFileSync(path.split("?")[0]));
  try {
    return await readCity();
  } finally {
    globalThis.fetch = fetch;
  }
}

// Derive exclusions from the same saved records used to pack Walk.
// A model with estimated openings is still a starting point for that row.
export function savedModelRows() {
  const rows = new Set();
  for (const file of readdirSync("building-models/specs")) {
    if (!file.endsWith(".json")) continue;
    const { row, building_id } = JSON.parse(readFileSync("building-models/specs/" + file));
    // Match the packing exception by ID too. Keep adjoining wings on the
    // same parcel eligible when the saved shell won't be installed.
    if (cityWalls[row] !== building_id && neighborWalls[row] !== building_id) rows.add(row);
  }
  return rows;
}

// A parcel can clip a neighbouring house without its walls, glazing,
// stairs or roof touching the new model. Only the individual, reviewed
// pairs qualify. Replay their roof gaps with check_neighbors.py.
// Another model, a changed spec or a new mass or dormer supplied by
// walk-parts.json changes the clearance we checked. The reviewed models
// use only the geometry in their specs.
export function separateBuildings(b, adjacent, digest, parts, walls = shared) {
  if (!adjacent.size) return false;
  const pairs=(file,ok)=>file[b[4]]?.[0]===b[0] ? file[b[4]].slice(1).filter(ok) : [];
  // An attached house can't clear its neighbor. Its own list holds pairs
  // which barely overlap and were looked at in Walk. The drawing already
  // stops windows, doors and steps at the model (neighbors.mjs).
  const checked=[...pairs(reviewed,([,gap])=>gap>=1.5), ...pairs(walls,([,reach])=>reach<=.3)];
  return [...adjacent].every(row=>row!==b[4] && !parts[row]?.length &&
    checked.some(([id,,hash])=>id===row && hash===digest(id)));
}

// Keep the entire lot clear for a proposed building, including small
// secondary overlaps. The pilot renderer itself uses building IDs.
export function protectedSites(B, P) {
  const permits = JSON.parse(gunzipSync(readFileSync("walk/permits.json.gz")));
  const modeled = savedModelRows();
  const parts = JSON.parse(readFileSync("building-models/walk-parts.json"));
  const lots = new Set(Object.keys(permits)), neighbors=new Map();
  for (const b of B) if (modeled.has(b[4])) {
    for (const [i] of b[5]) {
      const lot=P[i][2];
      if (!neighbors.has(lot)) neighbors.set(lot,new Set());
      neighbors.get(lot).add(b[4]);
    }
  }
  const digest=row=>hash("building-models/specs/"+row+".json");
  return new Set(B.filter(b => modeled.has(b[4]) || b[5].some(([i,pct]) => {
    const parcel=P[i][2];
    if (lots.has(parcel)) return true;
    // Reviewed corner sliver between 243 and 251 Columbia. The former
    // sits on 86-64, a separate lot from the model on 86-107.
    if (b[4]===5326 && b[0]==="475-22" && P[b[5][0][0]][1]==="86-64" &&
        parcel==="F_765153_2960022" && pct===.0008) return false;
    return neighbors.has(parcel) && !separateBuildings(b,neighbors.get(parcel),digest,parts);
  })).map(b => b[4]));
}

// The same exclusions apply to a detached outbuilding and a house.
// A drawing on a house does not automatically describe its outbuildings.
export function availableForDrawing(B, P) {
  const records = [];
  for (const file of readdirSync("evidence/records")) {
    if (!file.endsWith(".json")) continue;
    const { place } = JSON.parse(readFileSync("evidence/records/"+file));
    const row = /\brow (\d+), building /.exec(place);
    if (row) records.push(Number(row[1]));
  }
  const pilot = new Set(selectPilot(0, 0, Infinity).map(t => t.id));
  // Some first-time district studies replace an existing automatic
  // facade. Keep its tested fallback when districts or terrain are off.
  // housesSteps already chooses just one of the two for each building.
  const drawings = new Map(districts.flatMap(d => Object.entries(d.studies)));
  const skip = new Set([
    ...bank.map(r => r[0]), ...decks.map(r => r.row),
    ...Object.values(reserved).flat(),
    ...protectedSites(B, P), ...records, ...Object.keys(mechanicals).map(Number),
    ...[...profiles, ...history, ...exterior.records].map(note => note.row),
  ]);
  return b => {
    const [id, , , , row] = b;
    const art = drawings.get(String(row));
    if (art && (!art.keepAutomatic || studies[row] || b[2] !== "BLDG" || districtStudy(b) !== art)) return false;
    if (skip.has(row) || pilot.has(id) || isAvenueStudy(b) || squareBuilding(b) ||
        atlasColor(b) || fitWestBuilding(b) !== b || isFoundry(b) || landmarkFor(b)) return false;
    return true;
  };
}

export function select(B, P) {
  const clear = availableForDrawing(B, P);
  const available = B.filter(b => residentialShell(b) && clear(b));
  // A smaller solid on a residential lot can be a wing or an outbuilding.
  // Only decorate it if *every* overlapping lot has a clear main building.
  const mains = new Set(available.filter(b => b.residential));
  return available.filter(b => mains.has(b) || residentialWing(b,P) &&
    b[5].every(([i]) => mains.has(P[i].main) || separateWing(b,P[i].main)));
}

export function serialize(rows) {
  const lines = [];
  for (let i = 0; i < rows.length; i += 20) lines.push("  " + rows.slice(i, i + 20).join(", "));
  return "[\n" + lines.join(",\n") + "\n]\n";
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const { B, P } = await localCity();
  const selected = select(B, P);
  const drawn = selected.filter(b => studies[b[4]]);
  if (drawn.length !== Object.keys(studies).length || drawn.some(b => b[0] !== studies[b[4]].id))
    throw Error("Reconcile the residential studies with the current protected buildings");
  const sources = Object.fromEntries(drawn.map(b => [b[4], links(b,P)]));
  const generated = {
    "rows.json": serialize(selected.map(b => b[4])),
    "links.json": "{\n" + Object.entries(sources).map(([row, ref]) =>
      '  "' + row + '": ' + JSON.stringify(ref)).join(",\n") + "\n}\n",
  };
  for (const [name,data] of Object.entries(generated)) {
    const target = new URL(name, import.meta.url);
    if (process.argv.includes("--write")) writeFileSync(target, data);
    else if (readFileSync(target, "utf8") !== data) throw Error("Review changes to "+name);
  }
  console.log(selected.length, "residential candidates including",
    selected.filter(b => !b.residential).length, "secondary solids and", drawn.length, "drawn elevations");
}
