// Check the manually transcribed readings against the shipped inventory.
// --pdf FILE also pins the exact bid set. It cannot check a visual transcription.
import { readFileSync, writeFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { gunzipSync } from "node:zlib";
import assert from "node:assert/strict";
import { comparison, riverReadings, riverPDF, riverSheet } from "../../grid/river-evidence.mjs";
import { utilityLocation } from "../../grid/evidence.mjs";

const path = file => new URL(file,import.meta.url);
const cli = process.argv.slice(2);
if (cli.includes("--pdf")) {
  const pdf=readFileSync(cli[cli.indexOf("--pdf")+1]);
  assert.equal(createHash("sha256").update(pdf).digest("hex"),
    "da44a3df21948b74ed6436819c853022f29108cacb6c56f53652bc5122cc07c3","Review changed sheet set");
}
const pack=JSON.parse(gunzipSync(readFileSync(path("../../grid/core.json.gz"))));
const byLabel=new Map();
for (const row of pack.rows) {
  if (!["wet_manholes","wet_catch"].includes(row[1])) continue;
  const key=row[3].split(" · ").at(-1);
  if (!byLabel.has(key)) byLabel.set(key,[]);
  byLabel.get(key).push(row);
}
const rows=[["plotted","pdf_page","sheet","area","printed_id","rim_ft","source","object_id",
  "gis_status","gis_surface_ft","gis_minus_rim_ft","atlas","drawing","note"]];
const differences=[];
const paired=new Set();
for (const [page,facility,place,rim,id,surface,context] of riverReadings) {
  const candidates=byLabel.get(facility)??[];
  let source="", status="", url="", delta="";
  if (id!==null) {
    assert.equal(candidates.length,1,facility);
    const row=candidates[0];
    assert.equal(row[2],id,facility);
    source=row[1];
    status=row[4].split(".")[0];
    const match=comparison(row);
    assert.equal(match?.sheet,riverPDF+"#page="+page,facility);
    assert.equal(match.drawing,riverSheet(page));
    assert.equal(paired.has(facility),false,facility);
    paired.add(facility);
    url="../../grid/#"+utilityLocation(pack,row);
    if (surface!==null) {
      delta=(surface-rim).toFixed(2);
      differences.push([facility,Number(delta)]);
    }
  } else {
    assert.ok(context && (candidates.length!==1 || paired.has(facility)),facility);
  }
  rows.push(["2022-04-15",page,riverSheet(page),place,facility,rim.toFixed(2),source,id??"",status,
    surface?.toFixed(2)??"",delta,url,riverPDF+"#page="+page,context??""]);
}
assert.equal(riverReadings.length,28);
assert.equal(paired.size,24);
assert.equal(differences.length,16);
assert.equal(pack.rows.filter(row=>comparison(row)).length,paired.size);
assert.equal(byLabel.get("S31SMH0015").length,2);
assert.equal(byLabel.has("D16DMH8215"),false);
assert.equal(byLabel.get("D12DMH8215")[0][2],6085);
const absolute=differences.map(([,value])=>Math.abs(value)).sort((a,b)=>a-b);
assert.equal((absolute[7]+absolute[8])/2,0.245);
assert.equal(absolute.at(-1),1.29);
const quote = item => /[,\n"]/.test(item) ? '"'+String(item).replaceAll('"','""')+'"' : String(item);
const csv=rows.map(row=>row.map(quote).join(",")).join("\n")+"\n";
const chart=[
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 650 654">',
  '<title>GIS surface minus 2022 drawing rim in feet, at 16 locations</title>',
  '<rect width="650" height="654" fill="#102c38"/>',
  '<g fill="#faf9f3" font-size="21" font-family="sans-serif">',
  '<text x="23" y="42" font-size="28" font-weight="bold">GIS surface minus plan rim · feet</text>',
  '<text x="23" y="90">Printed ID</text>',
  '<text x="211" y="90" text-anchor="end" fill="#ffcf6a">−0.5</text>',
  '<text x="283" y="90" text-anchor="middle">0</text>',
  '<text x="371" y="90" text-anchor="middle" fill="#43e7c3">+0.5</text>',
  '<text x="459" y="90" text-anchor="middle" fill="#43e7c3">+1.0</text>',
  '<path d="M195 101v530M371 101v530M459 101v530" stroke="#44646f"/>',
  '<path d="M283 101v530" stroke="#ffffff"/>'
];
for (const [i,[facility,diff]] of differences.sort((a,b)=>b[1]-a[1]).entries()) {
  const y=121+i*33, x=283+diff*176;
  const color=diff>0?"#43e7c3":"#ffcf6a";
  chart.push('<text x="23" y="'+(y+7)+'">'+facility+'</text>',
    '<path d="M283 '+y+'H'+x.toFixed(2)+'" stroke-width="5" stroke="'+color+'"/>',
    '<circle cx="'+x.toFixed(2)+'" cy="'+y+'" r="7" fill="'+color+'"/>',
    '<text x="615" y="'+(y+7)+'" fill="'+color+'" text-anchor="end">'+(diff>0?"+":"")+diff.toFixed(2)+'</text>');
}
chart.push('</g></svg>');
for (const [file,content] of [["river-review.csv",csv],["river-review.svg",chart.join("\n")+"\n"]]) {
  if (cli.includes("--write")) writeFileSync(path(file),content);
  else assert.equal(readFileSync(path(file),"utf8"),content,"Review changes to "+file);
}
console.log("28 River Street callouts, 24 ID links including one position conflict, 16 surface comparisons");
