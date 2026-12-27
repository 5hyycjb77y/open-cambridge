// The plan interpretation and the inventory depth have independent inputs and dates.
import {sewerReadings, sewerSources, sewerStatus} from "./sewer-plans.mjs";

const byFeature = new Map();
const sizes = new Map();
for (const r of sewerReadings) {
  if (!sizes.has(r.main_oid)) sizes.set(r.main_oid, new Set());
  if (r.diameter_in) sizes.get(r.main_oid).add(Number(r.diameter_in));
  for (const key of ["wet_gravity-"+r.main_oid, "wet_manholes-"+r.manhole_oid]) {
    if (!byFeature.has(key)) byFeature.set(key, []);
    byFeature.get(key).push(r);
  }
}
const status = {markup:"Annotated drawing",existing:"Existing conditions",record:"Record drawing","record-existing":"Existing on record drawing"};

export function planEnds(row) {
  return byFeature.get(row[1]+"-"+row[2]) || [];
}

export function closureEntry(row) {
  if (row[1] !== "wet_gravity") return null;
  const s = sewerStatus[row[2]];
  if (!s) return null;
  return {
    note:s.note, label:s.match_confidence+" confidence in match · C-32 "+s.note_or_detail,
    drawing:sewerSources["concord-c32"].url,
    photos:sewerSources["cam004-2016"].url+"#page=14",
  };
}

export function sizeDisputed(r) {
  return r.section === "disputed" || sizes.get(r.main_oid)?.size > 1 ||
    Boolean(r.diameter_in && r.dpw_diameter_in && +r.diameter_in !== +r.dpw_diameter_in);
}

export function filterReading(r, filter) {
  switch (filter) {
    case "all": return true;
    case "missing": return Boolean(r.plan_depth_ft && !r.dpw_pipe_invert_ft);
    case "invert": return Math.abs(Number(r.plan_minus_gis_invert_depth_ft)) > 1;
    case "difference": return Math.abs(Number(r.plan_minus_gis_center_ft)) > 1;
    case "record": return Boolean(["record","record-existing"].includes(r.plan_status) && r.plan_depth_ft);
    case "review": return !r.plan_depth_ft || planEntry(r).conflict;
    default: return false;
  }
}

export function planEntry(r) {
  const s = sewerSources[r.source_key], pdf = /\.pdf$/i.test(s.url);
  const archive = /\.zip$/i.test(s.url);
  const size = r.diameter_in ? " · "+r.diameter_in+" in" : "";
  const heading = (r.plan_status === "markup" ? "Markup on sheet revised " : status[r.plan_status]+" · ")+s.date;
  const conflict = r.link_check !== "match" || r.confidence === "low" || sizeDisputed(r);
  const years = [r.main_year && "main "+r.main_year, r.manhole_year && "manhole "+r.manhole_year].filter(Boolean);
  const position = r.end === "start" ? "Start" : "End";
  const name = [position, r.printed_id || "Unnamed", r.bearing+size].join(" · ");
  const delta = r.plan_minus_gis_center_ft ? Number(r.plan_minus_gis_center_ft) : NaN;
  const compare = Number.isFinite(delta) ? " GIS center estimate "+r.gis_center_ft+" ft. "+
    (delta===0 ? "Same to 0.01 ft." : "Drawing estimate "+Math.abs(delta).toFixed(2)+" ft "+(delta>0?"deeper.":"shallower.")) : "";
  const contrast = Number(r.plan_minus_gis_invert_depth_ft);
  const check = Math.abs(contrast)>1 ?
    "Check depth to invert. GIS surface minus pipe invert gives "+r.gis_surface_minus_pipe_ft+
    " ft. The drawing gives "+Math.abs(contrast).toFixed(2)+" ft "+(contrast>0?"more.":"less.") : "";
  const invert = Number(r.invert_ft)<0 ? "(−"+r.invert_ft.slice(1)+")" : r.invert_ft;
  const distance = r.plan_depth_ft ?
    "Rim "+r.rim_ft+" − pipe invert "+invert+" = "+r.plan_depth_ft+" ft." :
    "Pipe invert "+r.invert_ft+" ft. No usable rim on this sheet.";
  const center = r.plan_center_ft ? " Approx. "+r.plan_center_ft+" ft to center." : " Center withheld.";
  const diameter = sizeDisputed(r) && r.dpw_diameter_in ? " GIS diameter "+r.dpw_diameter_in+" in. Check size." : "";
  const query = r.dpw_pipe_invert_ft ? "GIS pipe invert "+r.dpw_pipe_invert_ft+" ft." : "GIS pipe invert missing.";
  return {
    heading, name, conflict, distance:distance+center,
    years:years.length ? "GIS installation fields · "+years.join(", ") : "",
    comparisonDepth:compare, largeDifference:Math.abs(delta)>1,
    invertCheck:check,
    detail:r.location+". "+r.note+" "+s.edition+" "+s.datum,
    comparison:query+diameter+(r.link_check === "match" ? "" : " Check the GIS link · "+r.link_check+"."),
    match:r.confidence+" confidence in match",
    link:s.url+(pdf ? "#page="+r.page : ""),
    title:r.sheet+(pdf ? " · PDF p. "+r.page : archive ? " · ZIP" : " · scan"),
    locator:s.locator,
  };
}
