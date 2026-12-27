import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import test from "node:test";
import {gunzipSync} from "node:zlib";
import {bikeEvidence} from "./bike-evidence.mjs";

const read = path => readFileSync(new URL(path,import.meta.url));
const source = JSON.parse(read("./index.json")).sources.RECREATION_BikeFacilities;
const records = JSON.parse(gunzipSync(read("./surface.json.gz"))).rows
  .filter(r=>r[1]==="RECREATION_BikeFacilities");
const byId = new Map(records.map(r=>[r[2],r]));
const at = id => bikeEvidence(byId.get(id),source);

test("bike notes follow the reviewed archive and layer, never row number alone", () => {
  assert.equal(byId.size,666);
  const planned = records.filter(r=>r[0]==="plannedBike");
  assert.equal(planned.length,128);
  assert.equal(planned.filter(r=>at(r[2])).length,77);
  const checked = records.filter(r=>at(r[2]));
  assert.equal(checked.length,90);
  for (const row of checked) {
    const note = at(row[2]);
    assert.equal(new Set(note.links.map(([,url])=>url)).size,note.links.length);
    for (const [label,url] of note.links) {
      assert.ok(label);
      assert.equal(new URL(url).origin,"https://www.cambridgema.gov");
    }
    assert.equal(bikeEvidence(row,{...source, date:"2027-01-01"}),null);
    assert.equal(bikeEvidence(row,{...source, sha256:"other"}),null);
    assert.equal(bikeEvidence(["bike","other",row[2]],source),null);
    assert.equal(bikeEvidence(["meter",row[1],row[2]],source),null);
  }
  assert.equal(at(14),null);
});

test("later project reports do not turn the original plans into surveyed lanes", () => {
  for (let id=566; id<=595; id++) {
    assert.equal(byId.get(id)[0],"plannedBike");
    assert.match(at(id).text,/Columbia to Quincy.*Nov 13, 2026/);
  }
  assert.match(at(118).text,/Columbia to Quincy/);
  assert.deepEqual(records.filter(r=>at(r[2])?.links.length===3).map(r=>r[2]),[576,581,582,583]);
  assert.match(at(581).text,/Ellery/);
  assert.match(at(583).text,/Antrim/);
  assert.match(at(516).text,/during construction/);
  assert.match(at(141).text,/Brookilne St.*Brookline Street/);
  assert.match(at(244).text,/Bow St.*DeWolfe/);
  assert.match(at(287).text,/Bow St.*Quincy/);
  assert.match(at(366).text,/Alewfie Brook Parkway Path.*Alewife Brook Parkway/);
  assert.match(at(327).text,/opening date need confirmation/);
  assert.match(at(534).text,/2027 for installation/);
  assert.match(at(542).text,/2027–28/);
  assert.match(at(597).text,/planning/);
  assert.match(at(620).text,/Kirkland between Oxford and Quincy/);
  assert.match(at(621).text,/Quincy between Cambridge and Kirkland/);
  assert.match(at(623).text,/northbound/);
  assert.match(at(636).text,/buffered south side/);
});
