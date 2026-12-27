// The snapshot remains offline. Only an explicit lookup sends a City record ID.
const images = "https://gisserver.cambridgema.gov/arcgis/rest/services/Images/";
const sheet = "https://www.cambridgema.gov/-/media/files/publicworksdepartment/engineering/cityprojects/riverstreet/riverstreetplansforweb1.pdf#page=41";

// Join on both identifiers so a later OBJECTID cannot silently inherit a note.
export function comparison([,src,id,title,note]) {
  if (src !== "wet_manholes") return null;
  if (id === 821 && title.endsWith(" · S23SMH2215") && note?.includes("Surface elevation 27.91 ft.") && !note.includes("Invert elevation"))
    return {sheet, text:"River at William · The 2022 plan gives a 27.37 ft rim and 16.97 ft inverts. GIS lists a 27.91 ft surface and no usable invert."};
  if (id === 4726 && title.endsWith(" · S30SMH3125") && note?.includes("Surface elevation 29.66 ft. Invert elevation 20.80 ft."))
    return {sheet, text:"River near Kinnaird · The 2022 plan gives a 29.23 ft rim and 20.83 ft invert. GIS lists 29.66 and 20.80 ft. Check the removal plans."};
  return null;
}

export function sourceDate(src, source) {
  if (!source.date) return "Source date unknown";
  if (src.startsWith("wet_") || src === "work" || src === "index")
    return "GIS retrieved " + source.date;
  return (src === "safety" ? "Last edit " : "Layer date ") + source.date;
}

export function confidence(row) {
  const [kind,src,,,,,start,end,,extra] = row;
  if (kind === "pending") return "Other status · check source";
  if (row[4]?.startsWith("Proposed.") || extra?.status === "proposed" || kind === "plannedBike")
    return "Proposal · installation unconfirmed";
  if (extra?.flags?.length || comparison(row)) return "Check conflicting values";
  if (extra?.ground?.reason === "datum") return "Check elevation reference";
  if (kind === "retired") return "Retired record · location approximate";
  if (extra?.clipped) return "Partial geometry · depth unknown";
  if (src === "wet_gravity") {
    const n = Number(start != null) + Number(end != null);
    return ["Mapped · depth unknown","Mapped · one end estimated","Mapped · both ends estimated"][n];
  }
  if (src.startsWith("wet_")) return "Mapped · depth unknown";
  if (kind === "drawing" || kind === "project") return "Reference only · confirm construction";
  if (extra?.inferred) return "Drawing trace · burial inferred";
  if (extra?.archive || extra?.status === "historical") return "Historical · current status unknown";
  if (kind === "wire" || kind === "surveyPole") return "Survey drawing · height unknown";
  return "GIS location · current condition unverified";
}

export function imageURL(cell, width, historic = false) {
  const x = 761000 + cell.i * width, y = 2963000 - cell.j * width, half = width / 2;
  const bbox = [x-half, y-half, x+half, y+half].map(n=>n.toFixed(2)).join(",");
  return images + (historic ? "Bromley_1916" : "Cambridge_2026") +
    "/MapServer/export?bbox=" + bbox + "&bboxSR=2249&imageSR=2249&size=1200,1200&format=jpg&f=image";
}

export function recordURL([,src,id], source, live = false) {
  if (!src.startsWith("wet_") || !source.fields || !Number.isSafeInteger(id)) return source.url;
  const fields = [...source.fields];
  if (src !== "wet_bmp") fields.push(src === "wet_drains" ? "INSTALL_DATE" : "INSTALLDATE");
  const query = new URLSearchParams({
    where: "OBJECTID=" + id + (src === "wet_whydrants" ? " AND SUBTYPE=2" : ""),
    outFields: fields.join(","), returnGeometry: String(live), f: live ? "json" : "pjson"
  });
  if (live) {
    query.set("geometryPrecision","1");
    query.set("outSR","2249");
  }
  return source.url + "/query?" + query;
}

// Suppress dates if the entity, status, system or rounded path has changed.
// The Water service also has private service laterals. Restrict both the
// request and the response to hydrant branches.
export function canCheckYear(row, source) {
  return row[1].startsWith("wet_") && row[1] !== "wet_structures" &&
    source.fields?.includes("FACILITYID") && !row[9]?.noFacilityId && !row[9]?.clipped && !row[4].startsWith("Proposed.");
}

export function installYear(row, data, now = Date.now()) {
  const [kind,src,id,label,note,,,,paths,extra] = row;
  const mismatch = "The live record differs or cannot be matched. Check the source before using its date.";
  if (data.error) throw Error("City lookup unavailable");
  const sr = data.spatialReference;
  if (data.features?.length !== 1 || (sr?.latestWkid ?? sr?.wkid) !== 2249 || extra?.clipped) return mismatch;
  const {attributes:a,geometry:g} = data.features[0];
  if (!g || a?.OBJECTID !== id || !a.FACILITYID || !label.split(" · ").some(token=>token.trim() === String(a.FACILITYID).trim())) return mismatch;
  if (src === "wet_whydrants" && a.SUBTYPE !== 2) return mismatch;
  const type = {SEW:"Sanitary sewer",STORM:"Storm",COMB:"Combined sewer"}[a.WATERTYPE];
  const needsType = ["wet_gravity","wet_force","wet_drains","wet_manholes","wet_pumps","wet_outfalls","wet_lampholes"].includes(src);
  if (needsType && (!type || !label.includes(type + " "))) return mismatch;
  const status = {IS:"In service",ACT:"Active",ABN:"Abandoned",OS:"Out of service",REM:"Removed",
    UC:"Under construction",PROP:"Proposed",MITFL:"MIT fire loop"}[a.LIFECYCLESTATUS];
  if (!["wet_drains","wet_force"].includes(src) && (!status || !note.startsWith(status + "."))) return mismatch;
  const raw = g.paths || [[[g.x,g.y]]];
  if (raw.length !== paths.length || raw.some((path,i) => {
    const p = [];
    for (const [x,y] of path) {
      const u = Math.round((x-761000)*10), v = Math.round((y-2963000)*10);
      if (p.at(-2) !== u || p.at(-1) !== v) p.push(u,v);
    }
    return p.length !== paths[i].length || p.some((value,j)=>value !== paths[i][j]);
  })) return mismatch;
  const ms = src === "wet_drains" ? a.INSTALL_DATE : a.INSTALLDATE;
  if (ms == null) return "No installation date in the live City record.";
  const d = new Date(ms);
  if (!Number.isFinite(ms) || !Number.isFinite(d.getTime()) || d.getUTCFullYear() < 1800 ||
      d.toISOString().startsWith("1900-01-01") || ms > now || a.LIFECYCLESTATUS === "PROP" || kind === "pending")
    return "Date withheld. Possible placeholder, proposal or future date.";
  return "City install year field · " + d.getUTCFullYear() + ". Unconfirmed. Dates may be approximate.";
}

export const depthClasses = [
  ["Both ends estimated","#43e7c3"],
  ["One end estimated","#ffcf6a"],
  ["Unknown depth","#8da7bf"],
  ["Check profile","#ff8396"]
];

export function depthClass(row) {
  if (row[1] !== "wet_gravity" || !["sewer","combined","storm"].includes(row[0])) return -1;
  if (row[9]?.flags?.length) return 3;
  return Number(row[6] == null) + Number(row[7] == null);
}

// Walk shows a nine-cell neighborhood. Link to a cell that contains the
// selected record even if it is beyond the cell the camera stands in.
const firstCells = new WeakMap();
export function utilityLocation(pack, row) {
  if (!row[1].startsWith("wet_")) return null;
  let cells = firstCells.get(pack);
  if (!cells) {
    cells = new WeakMap();
    for (const [k, ids] of Object.entries(pack.cells)) for (const i of ids) {
      const target = pack.rows[i];
      if (target[1].startsWith("wet_") && !cells.has(target)) cells.set(target,k);
    }
    firstCells.set(pack,cells);
  }
  const key = cells.get(row);
  return key ? key+"~mains~"+row[1]+"-"+row[2] : null;
}
