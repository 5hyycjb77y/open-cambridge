const assert = require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const crypto=require('node:crypto');
const rootEnv=process.env.MUTINY_ROOT;
if(!rootEnv) throw Error('Set MUTINY_ROOT to pinned Mutiny checkout');
const root=path.resolve(rootEnv);
const sha=x=>crypto.createHash('sha256').update(x).digest('hex');
// Validate exact relevant native sources before imports; not a signed runtime or dependency attestation.
const sourceManifest=fs.readFileSync(path.join(__dirname,'MUTINY-SOURCE.sha256'));
assert.equal(sha(sourceManifest),'0264721d119c9a458a7be7aa68a25ddaa578b228a6f4286947bf2226cf1ffcae');
for(const line of sourceManifest.toString('utf8').trim().split('\n')){const [hash,rel]=line.split('  ');assert.equal(sha(fs.readFileSync(path.join(root,rel))),hash,'Mutiny source mismatch: '+rel);}
const {solveVehicleSweptPath}=require(path.join(root,'packages/bim-pack-civil/src/swept-path.ts'));
const {evaluateSweptPathTerrain}=require(path.join(root,'packages/bim-pack-civil/src/swept-path-terrain.ts'));
const {CIVIL_PACK}=require(path.join(root,'packages/bim-pack-civil/src/pack.ts'));
const {PackSet,withPackSet}=require(path.join(root,'packages/bim-pack/src/index.ts'));
const bytes=fs.readFileSync(path.join(__dirname,'..','berkshire','7_3.json'));
const tile=JSON.parse(bytes);
const dataSha=sha(bytes);
const indexBytes=fs.readFileSync(path.join(__dirname,'..','berkshire','index.json'));
const index=JSON.parse(indexBytes);
assert.equal(dataSha,'630d77842d9e75dca25c65fe2d1e9f880e762d90eff224508e8d2fdb6f8b7540');
assert.equal(sha(indexBytes),'3a2d7903c3d1d3d9c0a55bb41f0553544f93eaf5ccdf1b9bd65cd9e2cce0fd1b');
assert.equal(index.tiles.find(t=>t.tile.join(',')===tile.tile.join(',')).json.sha256,dataSha);
const point=([e,s])=>({x:e*1000,y:-s*1000}); // tile-local mm east/north, no physical Z
assert.equal(tile.crs,'EPSG:2249');
assert.equal(tile.ground,'level, no measured elevation');
const elements={};
for(const b of tile.buildings){
 assert.equal(b.parts.length,1);assert.equal(b.parts[0].length,1);
 const id='cambridge-footprint-'+b.source_row;
 assert(!elements[id]);
 // Derived analysis-only planar proxy; not a modeled foundation or source of GFA.
 elements[id]={kind:'slab',id,version:0,authoredRev:{},outline:b.parts[0][0].map(point),partition:{level:'analysis-plane',discipline:'architectural',zone:'Z1'}};
}
const vehicle={id:'synthetic-cart',name:'Synthetic inspection cart',widthFt:1000/304.8,wheelbaseFt:2000/304.8,frontOverhangFt:500/304.8,rearOverhangFt:500/304.8,maxSteerAngleDeg:30};
const limits={surfaceId:'explicit-control',maxGradePct:10,maxCrossSlopePct:3,groundClearanceMm:200};
const set=PackSet.create([CIVIL_PACK]);
const footprintRows=Object.keys(elements).map(x=>Number(x.slice('cambridge-footprint-'.length))).sort((a,b)=>a-b);
// Exact rational rectangle clipping of source decimal coordinates on a
// micrometre lattice. Unlike float shoelace at large plan coordinates, a truly
// tiny positive intersection remains positive. No area threshold.
const gcd=(a,b)=>{a=a<0n?-a:a;b=b<0n?-b:b;while(b){[a,b]=[b,a%b]}return a||1n};
function rat(n,d=1n){if(d===0n)throw Error('zero denominator');if(d<0n){n=-n;d=-d;}const g=gcd(n,d);return [n/g,d/g]}
const add=(a,b)=>rat(a[0]*b[1]+b[0]*a[1],a[1]*b[1]);
const sub=(a,b)=>rat(a[0]*b[1]-b[0]*a[1],a[1]*b[1]);
const mul=(a,b)=>rat(a[0]*b[0],a[1]*b[1]);
const div=(a,b)=>rat(a[0]*b[1],a[1]*b[0]);
function micro(n){ // Only pinned source decimals (<=5 places) and validated route decimals (<=6).
 const t=String(n).includes('e')?n.toFixed(6):String(n),m=/^(-?)(\d+)(?:\.(\d{1,6}))?$/.exec(t);
 if(!m)throw Error('not a supported exact micrometre coordinate: '+t);
 return BigInt(m[1]+'1')*(BigInt(m[2])*1000000n+BigInt((m[3]??'').padEnd(6,'0')));
}
const asRationalPoint=([e,s])=>[rat(micro(e)),rat(-micro(s))];
function clip(poly,axis,sign,bound){
 const q=[];if(!poly.length)return q;
 const f=p=>mul(rat(BigInt(sign)),sub(p[axis],bound));
 for(let i=0;i<poly.length;i++){
  const a=poly[i],b=poly[(i+1)%poly.length],fa=f(a),fb=f(b);
  if(fa[0]>=0n)q.push(a);
  if((fa[0]>=0n)!=(fb[0]>=0n)){const t=div(fa,sub(fa,fb));q.push(a.map((v,j)=>add(v,mul(sub(b[j],v),t))));}
 }
 return q;
}
const area=p=>{
 const twice=p.reduce((a,v,i)=>{const n=p[(i+1)%p.length];return add(a,sub(mul(v[0],n[1]),mul(v[1],n[0])))},rat(0n));
 return rat(twice[0]<0n?-twice[0]:twice[0],twice[1]*2000000n); // mm²
};
function exactIntersections(south){
 const y=-micro(south);
 const cuts=[[0,1,rat(83500000n)],[0,-1,rat(104500000n)],[1,1,rat(y-500000n)],[1,-1,rat(y+500000n)]];
 return tile.buildings.flatMap(b=>{
  let p=b.parts[0][0].map(asRationalPoint);
  for(const [axis,sign,bound] of cuts)p=clip(p,axis,sign,bound);
  const a=area(p);
  return a[0]>0n?[{id:'cambridge-footprint-'+b.source_row,intersectionMm2:Number(a[0])/Number(a[1])}]:[];
 });
}
function run(label,start,end,south){
 const line=[point([start,south]),point([end,south])];
 const [a,b]=line,rect={xmin:a.x-2500,xmax:b.x+500,ymin:a.y-500,ymax:a.y+500};
 const independent=exactIntersections(south);
 const plan=solveVehicleSweptPath(line,vehicle,{model:{elements},clearanceBufferFt:0,stepMm:300});
 const actual=plan.conflicts.map(c=>c.obstacleId).sort();
 const agrees=JSON.stringify(actual)===JSON.stringify(independent.map(c=>c.id).sort());
 assert(Math.abs(Math.min(...plan.poses.flatMap(p=>p.tractorCorners.map(v=>v.x)))-rect.xmin)<1e-6);
 assert(Math.abs(Math.max(...plan.poses.flatMap(p=>p.tractorCorners.map(v=>v.x)))-rect.xmax)<1e-6);
 const terrain=withPackSet(set,()=>evaluateSweptPathTerrain(plan,elements,limits));
 assert.equal(terrain.status,'NOT_EVALUATED');
 return {label,line,rect,plan:{nativePass:plan.pass,stationCount:plan.poses.length,conflicts:plan.conflicts,steerSaturated:plan.steerSaturated},independent,terrain:{status:terrain.status,peakGradePct:terrain.peakGradePct,reason:terrain.conflicts[0]?.kind},overall:!agrees?'PLAN_ORACLE_DISAGREEMENT':actual.length?'PLAN_CONFLICT_TERRAIN_NOT_EVALUATED':'NOT_EVALUATED'};
}

const southText=process.argv[2]??"47.2";
if(process.argv.length>3||southText.length>24||!/^[-+]?(?:\d+(?:\.\d{0,6})?|\.\d{1,6})$/.test(southText))throw new Error("Use a finite decimal south coordinate in metres.");
const south=Number(southText);
if(!Number.isFinite(south)||Math.abs(south)>10000)throw new Error("South coordinate outside allowed input range.");
const line=[point([86,south]),point([104,south])];
const rect={xmin:83500,xmax:104500,ymin:line[0].y-500,ymax:line[0].y+500};
// Nominal cell is +/- half 256 m around tile-local origin. At an edge,
// missing neighboring centroid-owned geometry could matter. Even interior
// coverage is "selected 128 rows only"; no universal clearance.
const half=index.cell_size_m*500;
assert.equal(half,128000);
const inside=rect.xmin>-half&&rect.xmax<half&&rect.ymin>-half&&rect.ymax<half;
const base={schema:"cambridge-mutiny-rerun/2",source:{commit:"7ff3d5c29a4c5c631052b34a9d89adfedd5b3f28",tile:tile.tile,dataSha,indexSha:sha(indexBytes),sourceRows:footprintRows,unknownHeightRows:tile.buildings.filter(b=>b.height_m===null).map(b=>b.source_row).sort((a,b)=>a-b),tileOriginFt:tile.origin_ft,tileOffsetM:tile.offset_m},mutinyCommit:"702b1396f7872d344e6f062bf861fd12c7ef4f55",frame:"tile-local east/north mm",assumption:{southM:south,vehicle,planOptions:{clearanceBufferFt:0,stepMm:300},terrainOptions:limits},proxySha256:sha(JSON.stringify(elements)),line,rect,coverage:{nominalCell:{halfExtentMm:half,strictInterior:inside},rowScope:"centroid-owned rows of selected tile only",neighborCoverage:"NOT_EVALUATED",observedTileOverhangMm:Number(tile.buildings.reduce((m,b)=>b.parts[0][0].flat().reduce((n,v)=>{const a=micro(Math.abs(v))-128000000n;return a>n?a:n},m),0n))/1000,minimumNominalEdgeDistanceMm:Math.min(rect.xmin+half,half-rect.xmax,rect.ymin+half,half-rect.ymax)}};
if(!inside){
 console.log(JSON.stringify({...base,nativeInvoked:false,reason:"Outside or touching nominal cell; neighboring mapped context required",plan:null,independent:[],terrain:{status:"NOT_EVALUATED"},overall:"NOT_PROVEN"},null,2));
} else {
 const result=run("interactive-south-shift",86,104,south);
 console.log(JSON.stringify({...base,nativeInvoked:true,plan:result.plan,independent:result.independent,terrain:result.terrain,overall:result.overall},null,2));
}
