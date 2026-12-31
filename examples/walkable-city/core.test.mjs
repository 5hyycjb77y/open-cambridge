import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {coverage,evaluate} from './core.mjs';
const r=(x0,y0,x1,y1)=>[[x0,y0],[x1,y0],[x1,y1],[x0,y1]];
const f=(id,rings,kind='surface')=>({id,rings,kind});
const sum=(p,s)=>p.filter(x=>x.state===s).reduce((n,x)=>n+x.metres,0);
const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-7,`${a} != ${b}`);
test('continuous, gap and absent data never equate with access',()=>{
 for(const [feats,expected] of [
  [[f('a',[r(0,-1,10,1)])],10],
  [[f('a',[r(0,-1,4,1)]),f('b',[r(6,-1,10,1)])],8],
  [[],0],
 ]){
  const x=coverage([0,0],[10,0],feats);near(sum(x,'mapped'),expected);near(sum(x,'unknown'),10-expected);
 }
});
test('hole and tree well carve actual missing intervals',()=>{
 const p=coverage([0,0],[10,0],[f('side',[r(0,-1,10,1),r(3,-.5,4,.5)]),f('tree',[r(6,-.5,7,.5)],'exclusion')]);
 near(sum(p,'mapped'),8);near(sum(p,'unknown'),2);
 assert(p.some(x=>x.excluded.includes('tree')&&x.state==='unknown'));
});
test('a thin gap missed by sampled points remains unknown',()=>{
 const p=coverage([0,0],[10,0],[f('a',[r(0,-1,4.999,1)]),f('b',[r(5.001,-1,10,1)])]);
 near(sum(p,'unknown'),.002);
});
test('a tangent or boundary-only path is not positive evidence',()=>{
 near(sum(coverage([0,0],[10,0],[f('a',[r(2,0,8,2)])]),'mapped'),0);
 near(sum(coverage([0,0],[10,0],[f('b',[[[4,0],[2,2],[6,2]]])]),'mapped'),0);
});
test('overlapping evidence counts length only once and retains both IDs',()=>{
 const x=coverage([0,0],[10,0],[f('a',[r(0,-1,7,1)]),f('b',[r(3,-1,10,1)])]);
 near(sum(x,'mapped'),10);assert(x.some(x=>x.supports.join(',')==='a,b'));
});
test('reversal, translation and order do not change totals',()=>{
 const fs=[f('a',[r(0,-1,4,1)]),f('b',[r(6,-1,10,1)])];
 const a=coverage([0,0],[10,0],fs);
 near(sum(a,'mapped'),sum(coverage([10,0],[0,0],fs.toReversed()),'mapped'));
 const translated=fs.map(f=>({...f,rings:f.rings.map(r=>r.map(([x,y])=>[x+1e5,y-1e5]))}));
 near(sum(a,'mapped'),sum(coverage([1e5,-1e5],[1e5+10,-1e5],translated),'mapped'));
});
test('malformed geometry and unknown modes refuse',()=>{
 assert.throws(()=>coverage([0,0],[0,0],[]));
 assert.throws(()=>coverage([NaN,0],[10,0],[]));
 assert.throws(()=>coverage([0,0],[10,0],[f('x',[[[0,0],[1,0]]])]));
 assert.throws(()=>coverage([0,0],[10,0],[f('a',[r(0,-1,4,1)]),f('a',[r(5,-1,10,1)])]));
});
test('300 independent rectangle-union interval controls',()=>{
 let seed=13;const rand=()=>((seed=seed*16807%2147483647)/2147483647);
 for(let k=0;k<300;k++){
  const spans=Array.from({length:1+Math.floor(rand()*15)},()=>{let a=rand()*10,b=rand()*10;return [Math.min(a,b),Math.max(a,b)]}).sort((a,b)=>a[0]-b[0]);
  let expected=0,hi=0;for(const [a,b] of spans){expected+=Math.max(0,b-Math.max(a,hi));hi=Math.max(hi,b)}
  const fs=spans.map(([a,b],i)=>f(String(i),[r(a,-1,b,1)]));near(sum(coverage([0,0],[10,0],fs),'mapped'),expected);
 }
});
test('May & Lawn actual record and hypothetical scenarios remain separate',()=>{
 const d=JSON.parse(readFileSync(new URL('./crossing.json',import.meta.url)));
 const orig=JSON.stringify(d);
 const a=evaluate(d),b=evaluate(d,'hypothetical-verified'),c=evaluate(d,'hypothetical-closure');
 for(const x of [a,b,c]){near(Object.values(x.totals).reduce((u,v)=>u+v),11.563451063157935);assert.equal(x.currentAccess,'not-assessed');}
 near(a.totals.mapped,3);near(a.totals.unknown,d.crossing.pavedSpanM);near(b.totals.hypothetical,d.crossing.pavedSpanM);near(c.totals.blocked,d.crossing.pavedSpanM);
 assert.deepEqual(a.pieces.filter(p=>p.kind==='crossing')[0].supports,['24527','24528','24529','24530','24531','24532']);
 assert.deepEqual(a.pieces.find(p=>p.kind==='crossing').ramps.map(r=>[r.id,r.end]),[['ramp:4068','west'],['ramp:4069','east']]);
 for(const x of [b,c]){const p=x.pieces.find(p=>p.kind==='crossing');assert.deepEqual(p.supports,[]);assert.deepEqual(p.ramps,[]);}
 assert.equal(JSON.stringify(d),orig);assert.throws(()=>evaluate(d,'claim accessible'));assert.throws(()=>evaluate({...d,ramps:undefined}));
 assert.throws(()=>evaluate({...d,units:'feet'}));
});
test('both approaches end inside mapped sidewalk, so line length adds no gap',()=>{
 const d=JSON.parse(readFileSync(new URL('./crossing.json',import.meta.url)));
 const approaches=evaluate(d).pieces.filter(p=>p.kind==='approach');
 assert.deepEqual(approaches.map(p=>[p.state,p.supports]),[['mapped',['sidewalk:599']],['mapped',['sidewalk:4043']]]);
 for(const p of approaches)near(p.metres,1.5);
});

import {contractNote,inventoryRows,rawDimension} from './ramp-inventory.mjs';
test('nearby raw inventory receipts cannot upgrade the line access result',()=>{
 const d=JSON.parse(readFileSync(new URL('./crossing.json',import.meta.url)));
 const v=JSON.parse(readFileSync(new URL('./ramp-inventory.json',import.meta.url)));
 const rows=inventoryRows(d,v);
 assert.deepEqual(rows.map(r=>[r.id,r.end,r.distanceM,r.raw.DATE,r.raw.SLOPE_COMP,r.raw.CONDITION]),
  [['ramp:4068','west',2.6,'20171109','YES','E'],['ramp:4069','east',1.83,'20171109','YES','E']]);
 for(const r of rows)for(const k of ['SW_WIDTH','TOTAL_RAMP','OPENING_WI','LIP'])assert.equal(rawDimension(r.raw[k]),'Unknown');
 for(const mode of ['record','hypothetical-verified','hypothetical-closure']){
  const a=evaluate(d,mode),b=evaluate({...d,inventory:v},mode);
  assert.deepEqual(a,b);assert.equal(b.currentAccess,'not-assessed');
 }
 assert.equal(rawDimension('3.2'),'3.2 (raw; unit undocumented)');
 for(const raw of ['', ' ', '0.0', '-1','NaN','Infinity',null])assert.equal(rawDimension(raw),'Unknown');
});
test('moved, missing, duplicated, changed source and malformed inventory cannot attach',()=>{
 const d=JSON.parse(readFileSync(new URL('./crossing.json',import.meta.url)));
 const v=JSON.parse(readFileSync(new URL('./ramp-inventory.json',import.meta.url)));
 for(const edit of [
  x=>x.archiveSha256='other',x=>x.sourceCommit='other',x=>x.originUSSurveyFt[0]++,
  x=>x.records.pop(),x=>x.records[1]=x.records[0],x=>x.records[0].pilotPointM[0]++,
  x=>x.records[0].pointDifferenceM=1,x=>x.records[0].distanceM=0,
  x=>x.records[0].raw.DATE=20171109,x=>x.records[0].end='east'
 ]){
  const bad=structuredClone(v);edit(bad);assert.deepEqual(inventoryRows(d,bad),[]);
 }
 const moved=structuredClone(d);moved.ramps.find(r=>r.id==='ramp:4068').point[0]++;
 assert.deepEqual(inventoryRows(moved,v),[]);
});
test('the contract note states the City counts, and says nothing when they do not hold',()=>{
 const v=JSON.parse(readFileSync(new URL('./ramp-inventory.json',import.meta.url)));
 assert.equal(contractNote(v),'The City lists 26 ramps under “Ch 90 Contract 21”. All of them say SLOPE_COMP YES, CONDITION E and PUDDLING NO, and 24 have no sizes at all. That makes the YES weak evidence about this corner.');
 for(const edit of [x=>delete x.sameContract,x=>x.sameContract.records=-1,x=>x.sameContract.sameAnswers=27,x=>x.sameContract.contract='other',x=>x.records[1].raw.CONDITION='P']){
  const bad=structuredClone(v);edit(bad);assert.equal(contractNote(bad),null);
 }
});
test('contract inference refuses impossible selected counts and unsupported weakening claims',()=>{
 const v=JSON.parse(readFileSync(new URL('./ramp-inventory.json',import.meta.url)));
 for(const edit of [
  x=>Object.assign(x.sameContract,{records:0,sameAnswers:0,withAnyDimension:0}),
  x=>x.sameContract.sameAnswers=1,
  x=>Object.assign(x.sameContract,{records:2,sameAnswers:2,withAnyDimension:0}),
  x=>x.sameContract.sameAnswers=25,
  x=>x.sameContract.withAnyDimension=25,
  x=>{x.records[0].raw.SW_WIDTH='2';x.sameContract.withAnyDimension=0},
  x=>x.records.forEach(r=>r.raw.SLOPE_COMP='NO'),
  x=>Object.assign(x.sameContract,{records:Number.MAX_SAFE_INTEGER+1,sameAnswers:Number.MAX_SAFE_INTEGER+1}),
  x=>Object.assign(x.sameContract,{records:4607,sameAnswers:4607}),
  x=>x.sourceRowCount=1,
  x=>{x.sameContract.contract='';x.records.forEach(r=>r.raw.CONTRACT='')}
 ]){
  const bad=structuredClone(v);edit(bad);assert.equal(contractNote(bad),null);
 }
});

test('blank field review handoff keeps identities and all observations unknown',()=>{
 const pilot=JSON.parse(readFileSync(new URL('./crossing.json',import.meta.url)));
 const template=JSON.parse(readFileSync(new URL('./ramp-field-record-template.json',import.meta.url)));
 assert.equal(template.schema,'cambridge-ramp-field-record-template/1');
 assert.equal(template.sourceCommit,pilot.sourceCommit);
 assert.equal(template.snapshot,pilot.snapshot);
 assert.deepEqual(template.originUSSurveyFt,pilot.originUSSurveyFt);
 assert.deepEqual(template.records.map(({id,end,mappedPointM})=>({id,end,point:mappedPointM})),
   pilot.ramps.filter(r=>r.end).map(({id,end,point})=>({id,end,point})));
 for(const row of template.records)for(const field of ['observationDate','publicEvidenceUrl','locationBasis','runningSlopePercent','crossSlopePercent','clearWidthMm','lipMm','conditionNote'])assert.strictEqual(row[field],null);
 const html=readFileSync(new URL('./index.html',import.meta.url),'utf8');
 assert.match(html,/id="project-history"[^>]*aria-labelledby="project-history-title"/);
 assert.match(html,/href="\.\/ramp-field-record-template\.json" download/);
 assert.match(html,/No historical plan is treated as a current observation/);
 const view=readFileSync(new URL('./view.mjs',import.meta.url),'utf8');
 assert.ok(!view.includes('ramp-field-record-template')&&!view.includes('project-history'));
});
