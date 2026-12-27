// Filter local readings only. No network request on search or page load.
import {sewerReadings, sewerSources} from "../../grid/sewer-plans.mjs";
import {planEntry} from "../../grid/sewer-evidence.mjs";

const form=document.querySelector("#sewer-filter");
const search=form.querySelector("input"), scope=form.querySelector("select");
const results=form.querySelector("ol"), count=form.querySelector("output");
const more=form.querySelector("button");
const rows=sewerReadings.map(r=>({
  r, search:[r.location,r.printed_id,r.main_oid,r.manhole_oid,r.dpw_manhole,r.dpw_main,
    r.sheet,r.note,r.main_year,r.manhole_year,sewerSources[r.source_key].date].join(" ").toLowerCase()
})).sort((a,b)=>a.r.location.localeCompare(b.r.location,"en",{numeric:true}));
function append(parent,tag,text,link){
  const el=document.createElement(tag);
  el.textContent=text;
  if(link)el.href=link;
  parent.append(el);
  return el;
}
function addRow(r){
  const entry=planEntry(r);
  const item=append(results,"li","");
  append(item,"a",r.location+" · "+r.main_oid,r.atlas);
  append(item,"small",entry.name+" · "+entry.match);
  append(item,"div",entry.distance);
  if(entry.comparisonDepth)append(item,"small",entry.comparisonDepth);
  const detail=append(item,"details","");
  append(detail,"summary",entry.heading+" · "+r.sheet);
  append(detail,"p",entry.comparison+" "+r.note);
  if(entry.years)append(detail,"small",entry.years);
  const s=sewerSources[r.source_key];
  append(detail,"small",[s.credit,s.edition,s.locator,s.datum].join(" "));
  append(detail,"a","Open "+entry.title+" ↗",entry.link);
}
let matches, shown;
function show(){
  for(const {r} of matches.slice(shown,shown+6))addRow(r);
  shown=results.children.length;
  more.hidden=shown===matches.length;
  count.textContent=shown ? "Showing "+shown+" of "+matches.length+" readings" :
    "No matching readings. Try a different street or clear the filter.";
}
function update(){
  const terms=search.value.trim().toLowerCase().split(/\s+/);
  matches=rows.filter(({r,search})=>terms.every(t=>search.includes(t)) && (
    scope.value==="all" ||
    (scope.value==="missing" && r.plan_depth_ft && !r.dpw_pipe_invert_ft) ||
    (scope.value==="difference" && Math.abs(Number(r.plan_minus_gis_center_ft))>1) ||
    (scope.value==="record" && r.plan_status==="record" && r.plan_depth_ft) ||
    (scope.value==="review" && (!r.plan_depth_ft || planEntry(r).conflict))));
  shown=0;
  results.replaceChildren();
  show();
}
search.addEventListener("input",update);
scope.addEventListener("change",update);
more.addEventListener("click",show);
update();
form.hidden=false;
