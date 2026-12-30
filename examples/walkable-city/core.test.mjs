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
