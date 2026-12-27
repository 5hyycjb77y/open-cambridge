// Render the April GIS rows separately from later project reports.
// Offline by default. --fetch and --raw recheck all source row names and codes.
import {readFileSync,writeFileSync} from "node:fs";
import {join} from "node:path";
import {createHash} from "node:crypto";
import {gunzipSync} from "node:zlib";
import assert from "node:assert/strict";
import {records, nearestStreet, distance2} from "../../trees/records.mjs";
import {bikeEvidence} from "../../grid/bike-evidence.mjs";

const file = path => new URL(path,import.meta.url);
const read = path => readFileSync(file(path));
const args = process.argv.slice(2);
const raw = args.indexOf("--raw");
const write = args.includes("--write");
const fetchData = args.includes("--fetch");
if ((raw>=0 && (fetchData || !args[raw+1])) || (write && !fetchData && raw<0))
  throw Error("Use --fetch or --raw DIRECTORY to check the City file before --write.");
const index = JSON.parse(read("../../grid/index.json"));
const source = index.sources.RECREATION_BikeFacilities;
const rows = JSON.parse(gunzipSync(read("../../grid/surface.json.gz"))).rows
  .filter(r=>r[1]==="RECREATION_BikeFacilities");
const roads = JSON.parse(gunzipSync(read("../../grid/core.json.gz"))).rows.filter(r=>r[0]==="street");
const planned = rows.filter(r=>r[0]==="plannedBike");
const groups = [[],[],[],[]];
const checked = row => bikeEvidence(row,source);
for (const row of planned) {
  const id = row[2];
  if (!checked(row)) groups[0].push(row);
  else if (id>=566 && id<=597) groups[2].push(row);
  else if ([620,621,623].includes(id)) groups[3].push(row);
  else groups[1].push(row);
}
assert.deepEqual(groups.map(g=>g.length),[51,42,32,3]);
assert.equal(rows.filter(checked).length,90);
assert.equal(rows.length,666);

function compare(name, text) {
  if (write) writeFileSync(file(name),text);
  else assert.equal(read(name).toString()===text,true,name+" differs from the latest checks");
}

// Sample nine positions at tenths of the drawn length. This only screens
// street labels. Some facility names cover a whole project or a path.
const centerlines = records({
  trees:[], outline:[], water:[], streets:roads.filter(r=>r[3]).map(r=>[r[3],r[8]])
}).streets;
function sample(paths) {
  let length = 0;
  const segments = [];
  for (const p of paths) {
    for (let i=2;i<p.length;i+=2) {
      const x=p[i-2]/10, y=p[i-1]/10, dx=p[i]/10-x, dy=p[i+1]/10-y;
      const d = Math.hypot(dx,dy);
      if (d) segments.push({x,y,dx,dy,start:length,d});
      length += d;
    }
  }
  return Array.from({length:9},(_,i)=>{
    const position = (i+1)*length/10;
    const {x,y,dx,dy,start,d} = segments.find(s=>s.start+s.d>=position);
    return {x:x+dx*(position-start)/d,y:y+dy*(position-start)/d};
  });
}

if (raw>=0 || fetchData) {
  const hashes = JSON.parse(read("../../parking/inputs/sources.json")).sha256;
  const url = Object.keys(hashes).find(u=>u.endsWith("/RECREATION_BikeFacilities.geojson"));
  assert.equal(new URL(url).hostname,"raw.githubusercontent.com");
  const bytes = fetchData
    ? Buffer.from(await (await fetch(url,{signal:AbortSignal.timeout(45000)})).arrayBuffer())
    : readFileSync(join(args[raw+1],"RECREATION_BikeFacilities.geojson"));
  assert.equal(createHash("sha256").update(bytes).digest("hex"),hashes[url]);
  const original = JSON.parse(bytes).features;
  assert.equal(original.length,source.count);
  let named=0, datedPlans=0;
  const distant = [];
  const nameChecks = new Map([[141,"Brookline St"], [244,"DeWolfe St"], [287,"Quincy St"],
    [366,"Alewife Brook Pkwy"], [620,"Kirkland St"], [621,"Quincy St"], [623,"Quincy St"]]);
  const lines = ["row,street_in_gis,april_2026_status,facility_type,year_added_field,review,scope,city_source,additional_source,photo_source"];
  const escape = text => '"'+String(text??"").replaceAll('"','""')+'"';
  for (const row of rows) {
    const [kind,,id,name] = row;
    const {id: originalID,properties:p} = original[id-1];
    assert.equal(id,originalID);
    assert.equal(name,p.FacilityType);
    assert.equal(Boolean(p.ExistingFacility),kind==="bike");
    assert.equal(Boolean(p.PlannedFacility),kind==="plannedBike");
    if (p.YearAdded && kind==="plannedBike") datedPlans++;
    if (kind==="plannedBike") assert.equal(row[4],"No existing facility code. Planned code "+p.PlannedFacility.toFixed(1));
    const same = centerlines.get(p.STREET);
    const points = sample(row[8]);
    if (same) {
      named++;
      const minimum = Math.min(...points.flatMap(pt=>same.map(line=>distance2(pt,line))));
      if (minimum>100**2) distant.push(id);
    }
    if (nameChecks.has(id)) {
      const target = nameChecks.get(id);
      const n = points.filter(pt=>nearestStreet(centerlines,pt).name===target).length;
      assert.equal(n,id===620 ? 6 : 9);
      console.log("Row", id, "says", p.STREET, "and follows", target, "at", n, "of 9 samples");
    }
    const item = checked(row);
    if (!item && kind==="bike") continue;
    const links = item?.links.map(([,url])=>url)??[];
    lines.push([id,p.STREET,kind==="bike"?"Existing":"Planned",name,p.YearAdded,
      item?.title??"Installation unverified",item?.text,links[0],links[1],links[2]].map(escape).join(","));
  }
  assert.equal(datedPlans,21);
  assert.equal(named,558);
  assert.deepEqual(distant,[109,244,287,500,620,621,623,636]);
  console.log("Minimum sampled distance to same-name street over 100 feet",distant);
  assert.equal(lines.length,142);
  compare("bike-review.csv",lines.join("\n")+"\n");
  console.log("Checked source names, planned and existing codes for 666 retained City bike rows.");
}

// EPSG:2249, tenths of a foot. True north is approximated by grid north.
const x = east => Math.round(500+east/280);
const y = north => Math.round(459-north/280);
function path(lines) {
  return lines.map(p=>{
    const points = [];
    for (let i=0;i<p.length;i+=2) {
      const xy = x(p[i])+","+y(p[i+1]);
      if (xy!==points.at(-1)) points.push(xy);
    }
    return "M"+points.join(" ");
  }).join("");
}
const svg = [`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1420 880">
<title>Cambridge bicycle facilities marked planned in the April 1, 2026 City GIS inventory</title>
<desc>December 27, 2026 review. Of 128 planned alignments, 32 on Broadway and Main Street have corridor completion reports, 42 have other project updates, 3 have conflicting street names and 51 remain unchecked.</desc>
<rect width="1420" height="880" fill="#102c38"/>
<g font-family="system-ui,sans-serif" fill="#f8f7ec">
<text x="42" y="58" font-size="34" font-weight="700">Cambridge bike lanes and paths</text>
<text x="44" y="92" font-size="20">128 alignments marked planned in City GIS on April 1, 2026</text>
<text x="1374" y="60" text-anchor="end" font-size="20" fill="#c6dedf">Checked December 27, 2026</text>
<path fill="#193e4c" stroke="#7196a1" stroke-width="1.4" d="${path(index.outline)}Z"/>
<g fill="none" stroke-linecap="round" stroke-linejoin="round">
<path stroke="#2b5260" stroke-width="1.25" d="${path(roads.flatMap(r=>r[8]))}"/>`];
const colors = ["#96aeba","#ffd073","#43e7c3","#ff8199"];
for (const [i,g] of groups.entries())
  svg.push(`<path stroke="${colors[i]}" stroke-width="${[3,4,5,6][i]}" d="${path(g.flatMap(r=>r[8]))}"/>`);
svg.push(`<path d="M49 174V135m-8 14 8-14 8 14M45 813v9h189v-9" stroke="#f8f7ec" stroke-width="2.5"/>
</g>
<g font-size="18"><text x="42" y="199">N</text><text x="44" y="801">1 mile</text></g>
<g font-size="18" fill="#eff5ef" stroke="#102c38" stroke-width="5" paint-order="stroke">`);
for (const [name,l,t] of [["Harvard",361,571],["Central",548,658],["Kendall",744,697],
  ["Inman",613,487],["Porter",381,287],["Alewife",98,232],["Broadway",488,567],["Main St",675,637]])
  svg.push(`<text x="${l}" y="${t}">${name}</text>`);
svg.push(`</g>
<rect x="991" y="143" width="386" height="650" rx="15" fill="#193e4c"/>
<text x="1016" y="191" font-size="24" font-weight="700">What the City reports</text>`);
for (const [i,t,title,detail,next] of [
  [2,248,"on completed corridors","30 Broadway and 2 Main Street","records overlap completed routes."],
  [1,374,"with other updates","Includes construction, design","and temporary installations."],
  [3,500,"with street name conflicts","Three rows say Broadway near","Quincy and Kirkland streets."],
  [0,626,"without a project check","The GIS class alone cannot","establish installation."]
]) svg.push(`<text x="1017" y="${t}" font-size="22" font-weight="700" fill="${colors[i]}">${groups[i].length}   ${title}</text>
<text x="1017" y="${t+32}" font-size="18">${detail}</text>
<text x="1017" y="${t+57}" font-size="18">${next}</text>`);
svg.push(`<text x="1017" y="748" font-size="17" fill="#c6dedf">Counts describe GIS line segments.</text>
<text x="1017" y="771" font-size="17" fill="#c6dedf">Opening dates may differ by block.</text>
<text x="44" y="857" font-size="17" fill="#c6dedf">City of Cambridge GIS and Department of Transportation · Lines show April geometry. Existing facilities are omitted.</text>
</g></svg>\n`);
compare("bike-review.svg",svg.join("\n"));
console.log("Checked 128 plan rows, 77 with notes. 13 earlier existing lines also have notes.");
