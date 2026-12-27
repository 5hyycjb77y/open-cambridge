import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {gunzipSync} from "node:zlib";
import {canCheckYear, comparison, confidence, depthClass, imageURL, installYear, recordURL} from "../grid/evidence.mjs";

const data = file => readFileSync(new URL("../grid/" + file, import.meta.url));
const {rows, cells} = JSON.parse(gunzipSync(data("core.json.gz")));
const index = JSON.parse(data("index.json"));
const find = (src, id) => rows.find(r => r[1] === src && r[2] === id);

test("all gravity records and cell summaries agree after boundary and conflict checks", () => {
  const counts = [0,0,0,0];
  for (const row of rows) {
    const level = depthClass(row);
    if (level >= 0) counts[level]++;
    if (row[1] !== "wet_gravity") continue;
    if (row[9]?.clipped || row[9]?.flags || row[0] === "retired") {
      assert.deepEqual(row.slice(6,8), [null,null]);
      assert.doesNotMatch(row[4], /Estimated center/);
    }
    if (level === 0 || level === 1) {
      assert.equal(row[9].section,"circular");
      for (const i of [0,1]) if (row[6+i]!=null) assert.equal(row[9].ends[i],"match");
    }
    assert.equal(row[4].includes("Estimated center"), level === 0 || level === 1);
  }
  assert.deepEqual(counts, [1061,1975,7953,234]);
  for (const [k,c] of Object.entries(index.cells)) {
    const ends = cells[k].reduce((n,i)=>n+Number(rows[i][6]!=null)+Number(rows[i][7]!=null),0);
    assert.equal(c.estimates, ends, k);
  }
  assert.equal(find("wet_gravity",1534)[5],null);
  assert.equal(find("wet_gravity",1534)[9].section,"elliptical");
  assert.deepEqual(find("wet_gravity",1747)[9].ends,["ID at opposite end","ID at opposite end"]);
  assert.match(recordURL(find("wet_gravity",1534),index.sources.wet_sections),/24\/query.*PIPESHAPE/);
  assert.ok(find("wet_gravity",969)[9].clipped);
});

test("record links limit fields, preserve hydrant filtering and separate map imagery from plan evidence", () => {
  const row = find("wet_manholes",821);
  assert.match(comparison(row).sheet, /#page=41$/);
  assert.match(confidence(row), /conflicting/);
  assert.equal(comparison([...row.slice(0,3),"Changed ID"]),null);
  assert.equal(canCheckYear(rows.find(r=>r[1]==="wet_structures"),index.sources.wet_structures),false);
  assert.match(confidence(find("wet_wfittings",104961)),/Proposal/);
  const branch = rows.find(r=>r[1] === "wet_whydrants");
  const url = new URL(recordURL(branch,index.sources.wet_whydrants));
  assert.match(url.searchParams.get("where"), / AND SUBTYPE=2$/);
  assert.doesNotMatch(url.searchParams.get("outFields"), /\*/);
  const maps = [true,false].map(old=>new URL(imageURL(index.cells["1,6"],index.width,old)));
  assert.equal(maps[0].search, maps[1].search);
  assert.notEqual(maps[0].pathname, maps[1].pathname);
});

test("live install year requires a matching entity, system and complete rounded shape", () => {
  const row = ["storm","wet_gravity",1,"Storm gravity main · A_B","In service.",null,null,null,[[0,0,10,20]]];
  const data = (overrides={}, paths=[[[761000,2963000],[761001,2963002]]]) => ({
    spatialReference:{wkid:2249}, features:[{geometry:{paths},attributes:{
      OBJECTID:1,FACILITYID:"A_B",WATERTYPE:"STORM",LIFECYCLESTATUS:"IS",
      INSTALLDATE:Date.UTC(2002,0,1),...overrides}}]
  });
  assert.match(installYear(row,data()),/2002/);
  for (const date of [1753,1900,9999]) assert.match(installYear(row,data({INSTALLDATE:Date.UTC(date,0,1)})),/withheld/);
  assert.match(installYear(row,data({INSTALLDATE:null})),/No installation/);
  for (const edit of [{OBJECTID:2},{FACILITYID:"B_A"},{WATERTYPE:"COMB"},{WATERTYPE:null},{LIFECYCLESTATUS:null},{LIFECYCLESTATUS:"ABN"}])
    assert.match(installYear(row,data(edit)),/cannot be matched/);
  assert.match(installYear(row,data({},[[[761000,2963000],[761001,2963005]]])),/cannot be matched/);
});

test("ground comparisons distinguish severe conflicts from a possible change of reference", () => {
  const points = rows.filter(row=>row[9]?.ground);
  assert.equal(points.length,96);
  assert.equal(points.filter(row=>row[9].flags?.includes("ground")).length,26);
  for (const row of points) {
    const {city,usgs,reason} = row[9].ground;
    assert.ok(Math.abs(city-usgs) <= 1.0001);
    assert.equal(!!row[9].flags?.includes("ground"),reason==="conflict");
  }
  assert.equal(find("wet_catch",4238)[9].ground.reason,"conflict");
  assert.equal(find("wet_manholes",3194)[9].ground.row,22052);
  assert.deepEqual(find("wet_gravity",2785).slice(6,8),[null,11.57]);
  assert.deepEqual(find("wet_gravity",7213).slice(6,8),[null,null]);
  for (const row of rows) for (const [position,id,reason] of row[9]?.surfaceChecks||[]) {
    assert.equal(find("wet_manholes",id)[9].ground.reason,reason);
    assert.equal(row[position==="Start"?6:7] == null,reason==="conflict");
  }
});

test("paired stormwater footprints keep both IDs and competing years", () => {
  const pairs = rows.filter(r => r[9]?.practice);
  assert.equal(pairs.length,360);
  assert.equal(new Set(pairs.map(r=>r[9].practice.id)).size,360);
  assert.equal(pairs.filter(r=>r[9].practice.yearsDiffer).length,24);
  assert.equal(pairs.filter(r=>r[9].practice.labelsDiffer).length,28);
  assert.ok(pairs.every(r=>r[1]==="wet_structures" && r[6]===null && r[7]===null));
  const sample = find("wet_structures",274199);
  assert.match(sample[4],/2018 for the structure and 2016 for the practice/);
  assert.equal(confidence(sample),"Reported installation years differ");
  const id = sample[9].practice.id;
  assert.equal(id,862);
  const url = new URL(recordURL([null,"wet_bmp",id],index.sources.wet_bmp));
  assert.match(url.pathname,/\/27\/query$/);
  assert.equal(url.searchParams.get("where"),"OBJECTID=862");
  assert.ok(url.searchParams.get("outFields").split(",").includes("Installed"));
  assert.equal(confidence(find("wet_structures",769075)),"Compare City descriptions");
  assert.match(find("wet_structures",769075)[4],/no year for the structure and 2020 for the practice/);
});
