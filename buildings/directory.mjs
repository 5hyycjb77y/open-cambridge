// The row is meaningful only within its snapshot. Keep separate solids on one
// parcel, repeat IDs and existing notes visible when choosing work.
export const repo = "https://github.com/burhanazeem/open-cambridge";
export const site = "https://burhanazeem.github.io/open-cambridge/";
export const thread = repo + "/issues/173";
export const parts = {
  front: "Street-facing windows",
  entrance: "Doors, steps and porches",
  roof: "Roof, dormers and chimneys",
  side: "Side wall and shared edges",
  check: "Independent review",
};
export const limit = 5;
const examples = [16813, 13103, 5782, 6984, 14275, 6673, 6718, 8004];
const match = new Intl.Collator("en", { numeric: true, sensitivity: "base" });
const suffix = { street:"st", avenue:"ave", road:"rd", boulevard:"blvd", circle:"cir", terrace:"ter",
  place:"pl", court:"ct", drive:"dr", highway:"hwy", parkway:"pkwy", square:"sq", lane:"ln" };
const normalize = s => s.normalize("NFKD").replace(/[\u0300-\u036f.]/g, "").trim().toLowerCase()
  .replace(/\s+/g, " ").replace(/(\d)\s*[–—-]\s*(?=\d)/g, "$1-")
  .replace(/\b(massachusetts|mass) (avenue|ave)\b/g, "mass ave")
  .replace(/\b(mount|mt) auburn\b/g, "mt auburn")
  .replace(/\b[a-z]+\b/g, word => Object.hasOwn(suffix, word) ? suffix[word] : word);
const streetName = s => s.replace(/^\d+[A-Za-z]?(?:\s*[-–]\s*\d+[A-Za-z]?)?(?: 1\/2)?\s+/, "");
const kinds = { BLDG: "Building", OUTBLDG: "Outbuilding", MOBILE: "Mobile structure",
  "OVHD-WALKWAY": "Overhead walkway", "GAS-STATION": "Gas station", CONSTRUCT: "Construction" };

export function directory({ B, P }, coverage, addresses = []) {
  if (B.length !== coverage.count) throw Error("Mismatched footprint count");
  const tags = new Map(B.map(b => [b[4], new Set()]));
  if (tags.size !== B.length) throw Error("Repeated footprint row");
  const studied = new Set();
  for (const [name, members] of Object.entries(coverage.groups))
    for (const n of members) { tags.get(n).add(name); studied.add(n); }
  for (const [name, members] of Object.entries(coverage.layers))
    for (const n of members) tags.get(n).add(name);
  const ledger = new Map([...studied].sort((a,b) => a-b).map((row,i) => [row, i+2]));
  // Keep the parcel label as the reference. Street addresses can name
  // individual doors, sometimes on different buildings on the same lot.
  const aliases = new Map();
  for (const [name, loc, id] of addresses) {
    if (!name || !loc || !id) continue;
    const key = loc + "/" + id;
    if (!aliases.has(key)) aliases.set(key, new Set());
    aliases.get(key).add(name);
  }
  const ids = new Map(), lots = new Map();
  for (const [id, , , , , links] of B) {
    ids.set(id, (ids.get(id) || 0) + 1);
    if (links.length) lots.set(links[0][0], (lots.get(links[0][0]) || 0) + 1);
  }
  const rows = B.map(([id, , type, polygons, n, links, mesh]) => {
    const parcel = P[links[0]?.[0]];
    const [label, lot, loc] = parcel || [];
    const kind = kinds[type] || type.toLowerCase().replaceAll("-", " ");
    const address = label || (lot && lot !== "---" ? "Lot " + lot : kind + " " + id);
    const doors = [...(aliases.get(loc + "/" + id) || [])].filter(s => s !== address).sort(match.compare);
    const number = Number(label?.match(/^(\d+)/)?.[1]) || undefined;
    const street = streetName(label || "");
    const groups = tags.get(n);
    const record = coverage.models[n];
    const model = record && { drawn: !!record[0], passed: !!record[1], median: record[2],
      areaGap: !!record[3], camera: !!record[4] };
    const primary = links[0]?.[1];
    const others = links.slice(1).map(([i, share]) => [P[i][1], share, P[i][2]]);
    const multiple = (lots.get(links[0]?.[0]) ?? 0) > 1;
    const front = groups.has("shopfront") || groups.has("residential-front");
    const roofCheck = !!model && (model.median == null || model.median > .5);
    const checkLot = !loc || primary < 85 || groups.has("permit");
    const unstudied = !studied.has(n) && !groups.has("protected") && !model &&
      !groups.has("roof-level") && !groups.has("outbuilding-drawing") &&
      !groups.has("equipment") && !groups.has("mansard");
    const start = unstudied && !checkLot && !!number && type === "BLDG" && !multiple;
    const words = normalize([address, id, loc, lot, kind, ...others.flatMap(a => [a[0],a[2]])].join(" "));
    const doorWords = doors.map(normalize);
    const rank = examples.indexOf(n);
    return { n, id, type, kind, address, lot, loc, primary, others, multiple, repeated: ids.get(id) > 1,
      street, number, date: mesh?.[0], polygons, words, doors, doorWords, groups, model,
      studied: studied.has(n), ledger: ledger.get(n), reference: coverage.references?.[n],
      front, roofCheck, checkLot, unstudied, start, rank: rank < 0 ? Infinity : rank };
  });
  rows.sort((a, b) => match.compare(a.street || "~", b.street || "~") ||
    match.compare(a.address, b.address) || (a.type !== "BLDG") - (b.type !== "BLDG") || a.n - b.n);
  return rows;
}

export const filters = {
  all: ["All structures", () => true],
  first: ["Good first checks", r => r.start],
  openings: ["Estimated openings", r => r.model && !r.model.camera && !r.front && !r.groups.has("measured")],
  measured: ["Measured house details", r => r.groups.has("measured")],
  roof: ["Roof discrepancies", r => r.roofCheck],
  height: ["Corrected roof heights", r => r.groups.has("roof-level")],
  area: ["Floor area to check", r => r.model?.areaGap],
  models: ["Saved models", r => r.model],
  fronts: ["Drawn fronts", r => r.front],
  homes: ["Home elevations", r => r.groups.has("residential-front")],
  shops: ["Commercial drawings", r => r.groups.has("shopfront")],
  studied: ["Study ledger", r => r.studied],
  ordinary: ["Eligible for estimated details", r => r.groups.has("automatic")],
  out: ["Outbuildings", r => r.type === "OUTBLDG"],
  detached: ["Outbuilding drawings", r => r.groups.has("outbuilding-drawing")],
  lots: ["Check parcel or permit", r => r.checkLot],
  mentioned: ["Mentioned on GitHub", r => r.mentions?.length],
};
export function select(rows, { q = "", filter = "all", side = "", street = "" } = {}) {
  const term = normalize(q), exact = term.match(/^(?:#\s*|row[ #:.-]*)(\d+)$/);
  const test = filters[Object.hasOwn(filters, filter) ? filter : "all"][1];
  const numbered = /^\d+\S*\s/.test(term);
  const bareRow = /^\d{4,}$/.test(term) ? Number(term) : null;
  const contains = text => numbered ? text.startsWith(term) : text.includes(term);
  const hit = r => bareRow === r.n || contains(r.words) || r.doorWords.some(contains);
  const matches = rows.filter(r => test(r) && (!street || street === r.street) &&
    (!side || (r.number != null && (r.number % 2 ? "odd" : "even") === side)) &&
    (!term || (exact ? r.n === Number(exact[1]) : hit(r))));
  if (!term && !street && !side && filter === "all") matches.sort((a, b) => a.rank - b.rank);
  else if (term && !exact) {
    const rank = r => bareRow === r.n || r.doorWords.includes(term) ||
      [r.lot, r.id, r.loc, r.address].some(v => v?.toLowerCase() === term) ? 0 :
      r.words.startsWith(term + " ") ? 1 : 2;
    matches.sort((a, b) => rank(a) - rank(b));
  }
  return matches;
}

export function advice(r) {
  if (!r.loc || r.primary < 85) return "Check which footprint and lot match before assigning an address.";
  if (r.roofCheck) return "Compare the grade, roof edge and survey dates. Inspect small side roofs too.";
  if (r.groups.has("permit")) return "Check the permit dates against a dated exterior. A plan may still be unbuilt.";
  if (r.model?.areaGap) return "Check the first-floor outline and which wings the assessor counted.";
  if (r.groups.has("outbuilding-drawing")) return "Compare the illustrated roof to a later aerial. Check the driveway side separately.";
  if (r.type === "OUTBLDG") return "Find the detached structure by ID. Which wall faces the driveway?";
  if (r.groups.has("shopfront")) return "Check a sign date, the side entrance or where the wall meets the next building.";
  if (r.groups.has("residential-front")) return "Check the porch, stair landing or a side return from a second angle.";
  if (r.groups.has("measured")) return "Compare the measured street side with a second view. Check which side and rear details are estimates.";
  if (r.model?.passed) return "Compare the saved reading to another view. Look for bays, steps or missing side windows.";
  if (r.model) return "Count windows on one visible floor and locate the entrance. Note what is hidden.";
  if (r.groups.has("roof-level")) return "Compare the corrected upper roof in Illustrated with the City roof in Geometry.";
  if (r.groups.has("roof") || r.groups.has("equipment")) return "Compare roof equipment to a later aerial. Check the street wall separately.";
  if (r.studied || r.groups.has("protected")) return "Read the existing study and check one detail against a second dated source.";
  return r.date ? "Locate the entrance and count windows across one floor. A dated observation helps." :
    "Find the roof shape and a dated view of the entrance. The City mesh is missing.";
}

// Match namedOnLot in viewer/links.mjs. Ambiguous detached structures
// can only link to their parcel, where the reader can pick by ID.
export function exactWalk(r) {
  return !!r.loc && (r.type === "BLDG" ||
    (r.type === "OUTBLDG" && !r.others.length && r.primary >= 94));
}
export function walk(r, geometry = false) {
  if (!r.loc) return null;
  return "walk.html?light=day#" + r.loc + (r.type === "BLDG" ? "" : "~roof") +
    (geometry ? "~geometry" : "") + (exactWalk(r) ? "~row-" + r.n : "");
}

export function findWork(r, pulls = false) {
  const terms = ['"row ' + r.n + '"'];
  if (r.number) terms.push('"' + r.address.replaceAll('"', "") + '"');
  const path = pulls ? "/pulls" : "/issues";
  const type = pulls ? "is:pr" : "is:issue";
  return repo + path + "?q=" + encodeURIComponent(type + " is:open (" + terms.join(" OR ") + ")");
}
export function drawing(r) {
  if (!r.front || !r.reference) return null;
  const file = r.groups.has("shopfront") ? "walk/SHOPFRONTS.md?plain=1" : "viewer/homes/evidence/sources.json";
  return repo + "/blob/main/" + file + "#L" + r.reference;
}
export function campusNotes(r) {
  if (r.groups.has("mit-east")) return repo + "/blob/main/viewer/campus/EAST.md";
  if (r.groups.has("mit-west")) return repo + "/blob/main/viewer/campus/WEST.md";
  return null;
}
export function planURL(rows, part, snapshot) {
  const params = new URLSearchParams({ rows: rows.map(r => r.n).join(","), part, snapshot });
  return site + "buildings/?" + params;
}
export function readPlan(params, rows, snapshot) {
  if (!params.has("rows")) return [];
  if (params.get("snapshot") !== snapshot) throw Error("This list uses a different footprint snapshot. Check the addresses again.");
  const ids = params.get("rows").split(",");
  const lookup = new Map(rows.map(r => [String(r.n), r]));
  if (ids.length > limit || ids.some(n => !lookup.has(n)) || new Set(ids).size !== ids.length)
    throw Error("This list has a missing or repeated row. Check the building numbers.");
  return ids.map(n => lookup.get(n));
}
export function workNote(rows, part, snapshot) {
  const title = parts[part];
  const places = rows.map(r => {
    const label = r.address + " · " + r.kind + " · row " + r.n;
    const line = walk(r) ? "[" + label + "](" + site + walk(r) + ")" : label;
    const lot = r.lot && r.lot !== "---" ? "lot " + r.lot : r.loc || "no matched lot";
    return "- " + line + " · ID " + r.id + " · " + lot +
      (r.others.length ? " · also overlaps " + r.others.map(a => a[0] === "---" ? a[2] : a[0]).join(", ") : "");
  });
  return ["**" + title + "** · " + snapshot, "", ...places, "",
    "**Side or feature I’m checking**", "", "**Source link, view date and date checked**", "",
    "**What I can see and what’s hidden**", "", "**A second look would help with**", "",
    "[Open this list](" + planURL(rows, part, snapshot) + ") · Related work in #173"].join("\n");
}
