import test from "node:test";
import assert from "node:assert/strict";
import {sewerReadings, sewerSources} from "../grid/sewer-plans.mjs";
import {planEnds, planEntry, closureEntry, filterReading} from "../grid/sewer-evidence.mjs";

const main = id => planEnds(["sewer","wet_gravity",id]);

test("same named feature in another service cannot inherit a plan",()=>{
  assert.deepEqual(planEnds(["water","water_main",737853]),[]);
  for(const r of sewerReadings){
    assert.ok(main(+r.main_oid).includes(r));
    assert.ok(planEnds(["manhole","wet_manholes",+r.manhole_oid]).includes(r));
    assert.ok(r.atlas.endsWith("~mains~depth~wet_gravity-"+r.main_oid));
    const entry = planEntry(r);
    assert.ok(entry.link.startsWith(sewerSources[r.source_key].url));
    if(entry.link.includes(".pdf"))assert.ok(entry.link.endsWith("#page="+r.page));
    if(entry.link.endsWith(".zip"))assert.ok(entry.locator);
  }
});

test("Gore Street uses distinct pipe ports at one manhole",()=>{
  assert.deepEqual(main(737853).map(r=>[r.invert_ft,r.plan_depth_ft,r.plan_center_ft]),
    [["11.09","11.28","10.28"],["11.01","11.66","10.66"]]);
  assert.ok(main(737853).every(r=>!r.dpw_pipe_invert_ft));
  const adjacent=main(737852).find(r=>r.manhole_oid==="724061");
  assert.equal(adjacent.invert_ft,"10.95");
  for(const r of [...main(737854),...main(737855)]){
    assert.equal(r.section,"disputed");
    assert.ok(r.plan_depth_ft && !r.plan_center_ft);
    assert.match(planEntry(r).distance,/Center withheld/);
  }
});

test("no center from a missing rim, a low confidence match or a noncircular section",()=>{
  assert.ok(sewerReadings.some(r=>r.printed_id==="SMH-20A" && r.invert_ft && !r.rim_ft));
  for(const r of sewerReadings){
    if(!r.rim_ft)assert.ok(!r.plan_depth_ft && !r.plan_center_ft);
    if(r.confidence==="low" || r.section!=="circular" || r.link_check!=="match")
      assert.ok(!r.plan_center_ft);
  }
  assert.deepEqual(main(1281).map(r=>r.diameter_in).sort(),["10","8"]);
  assert.ok(main(1281).every(r=>!r.plan_center_ft && planEntry(r).conflict));
  const kelly=main(6590).filter(r=>r.sheet==="EX-1.25");
  assert.deepEqual(kelly.map(r=>[r.invert_ft,r.dpw_pipe_invert_ft]),[["19.97","19.87"],["19.41","21.53"]]);
  assert.ok(kelly.every(r=>!r.plan_center_ft));
});

test("keep closure evidence local to the cited reaches and away from depths",()=>{
  assert.equal(closureEntry(["retired","wet_manholes",5241]),null);
  const entry = closureEntry(["retired","wet_gravity",5241]);
  assert.match(entry.photos,/#page=14$/);
  assert.match(entry.label,/high confidence/);
  assert.match(closureEntry(["combined","wet_gravity",5050]).note,/retained/);
  assert.equal(main(5241).length,0);
});

test("keep proposed rims out of redline profiles and use signed elevations",()=>{
  const pair=main(1237357).filter(r=>r.plan_status==="markup");
  assert.deepEqual(pair.map(r=>r.invert_ft),["9.59","9.31"]);
  assert.ok(pair.every(r=>!r.rim_ft && !r.plan_depth_ft && !r.plan_center_ft));
  const kimball=main(62819).find(r=>r.end==="start");
  assert.equal(kimball.plan_depth_ft,"10.94");
  assert.equal(kimball.plan_minus_gis_center_ft,"1.28");
  assert.equal(planEntry(kimball).largeDifference,true);
  assert.equal(planEntry(main(737853)[0]).largeDifference,false);
});

test("include existing branches on record sheets and isolate size conflicts at a junction",()=>{
  const granville=main(946).find(r=>r.manhole_oid==="715");
  assert.equal(filterReading(granville,"record"),true);
  assert.equal(filterReading(granville,"difference"),true);
  const webster=main(3881).find(r=>r.end==="start");
  assert.equal(filterReading(webster,"review"),true);
  assert.match(planEntry(webster).comparison,/GIS diameter 10 in/);
  const southeast=main(1357).find(r=>r.end==="end");
  assert.equal(planEntry(southeast).conflict,false);
  assert.doesNotMatch(southeast.note,/C-13 labels/);
  assert.equal(filterReading(main(1237357)[0],"record"),false);
});

test("compare complete rim/invert pairs even when GIS cannot support a center",()=>{
  const end=main(458123).find(r=>r.end==="end");
  assert.equal(end.gis_surface_minus_pipe_ft,"5.83");
  assert.equal(end.plan_minus_gis_invert_depth_ft,"7.05");
  assert.equal(filterReading(end,"invert"),true);
  assert.equal(filterReading(end,"difference"),false);
  assert.match(planEntry(end).invertCheck,/7.05 ft more/);
  assert.ok(main(737853).every(r=>!r.plan_minus_gis_invert_depth_ft));
  assert.match(planEntry(main(1237357)[0]).detail,/February 2025/);
});
