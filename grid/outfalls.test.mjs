import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {gunzipSync} from "node:zlib";
import {outfallEvidence} from "./outfalls.mjs";
import {utilityLocation} from "./evidence.mjs";

const read = name => readFileSync(new URL(name,import.meta.url));
const pack = JSON.parse(gunzipSync(read("core.json.gz")));
const source = JSON.parse(read("index.json")).sources.wet_outfalls;

test("outfall notes require the same inventory, object ID and facility ID", () => {
  const matches = pack.rows.filter(r=>outfallEvidence(r,source));
  const result = id=>outfallEvidence(matches.find(r=>r[2]===id),source);
  assert.equal(matches.length,11);
  assert.match(result(55).text,/Temporarily closed/);
  assert.match(result(39).text,/Temporarily closed/);
  assert.match(result(63).text,/storm record/);
  assert.match(result(15897).text,/No activations/);
  assert.match(result(3484).text,/temporarily closed/);
  assert.match(result(136).text,/Oct 8/);
  assert.equal(outfallEvidence(matches[0],{}),null);
  assert.equal(outfallEvidence([...matches[0].slice(0,3),"New facility"],source),null);
  const active = pack.rows.filter(r=>r[0]==="outfall");
  assert.equal(active.length,341);
  assert.equal(active.filter(r=>r[3].startsWith("Combined sewer overflow · ")).length,12);
  assert.equal(active.filter(r=>r[3].startsWith("Combined sewer MWRA/private connection · ")).length,85);
});

test("Walk inspector links resolve to the exact utility in a containing cell", () => {
  const members = new Map(Object.entries(pack.cells).map(([k,ids])=>[k,new Set(ids)]));
  let total = 0;
  for (const [i,row] of pack.rows.entries()) {
    const where = utilityLocation(pack,row);
    if (!row[1].startsWith("wet_")) { assert.equal(where,null); continue; }
    const [k,tab,id] = where.split("~");
    assert.ok(members.get(k).has(i));
    assert.equal(tab,"mains");
    assert.equal(id,row[1]+"-"+row[2]);
    total++;
  }
  assert.equal(total,78981);
});
