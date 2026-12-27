// The plan interpretation and the inventory depth have independent inputs and dates.
import {sewerReadings, sewerSources} from "./sewer-plans.mjs";

const byFeature = new Map();
for (const r of sewerReadings) {
  for (const key of ["wet_gravity-"+r.main_oid, "wet_manholes-"+r.manhole_oid]) {
    if (!byFeature.has(key)) byFeature.set(key, []);
    byFeature.get(key).push(r);
  }
}
const status = {existing:"Existing conditions",record:"Record drawing","record-existing":"Existing on record drawing"};

export function planEnds(row) {
  return byFeature.get(row[1]+"-"+row[2]) || [];
}

export function planEntry(r) {
  const s = sewerSources[r.source_key], pdf = /\.pdf$/i.test(s.url);
  const archive = /\.zip$/i.test(s.url);
  const size = r.diameter_in ? " · "+r.diameter_in+" in" : "";
  const heading = status[r.plan_status]+" · "+s.date;
  const conflict = r.link_check !== "match" || r.confidence === "low" || r.section === "disputed";
  const position = r.end === "start" ? "Start" : "End";
  const name = [position, r.printed_id || "Unnamed", r.bearing+size].join(" · ");
  const distance = r.plan_depth_ft ?
    "Rim "+r.rim_ft+" − pipe invert "+r.invert_ft+" = "+r.plan_depth_ft+" ft." :
    "Pipe invert "+r.invert_ft+" ft. No usable rim on this sheet.";
  const center = r.plan_center_ft ? " Approx. "+r.plan_center_ft+" ft to center." : " Center withheld.";
  const query = r.dpw_pipe_invert_ft ? "GIS pipe invert "+r.dpw_pipe_invert_ft+" ft." : "GIS pipe invert missing.";
  return {
    heading, name, conflict, distance:distance+center,
    detail:r.location+". "+r.note,
    comparison:query+(r.link_check === "match" ? "" : " Only the mapped position agrees. Check structure ID and network."),
    match:r.confidence+" confidence in match",
    link:s.url+(pdf ? "#page="+r.page : ""),
    title:r.sheet+(pdf ? " · PDF p. "+r.page : archive ? " · ZIP" : " · scan"),
    locator:archive ? s.locator : null,
  };
}
