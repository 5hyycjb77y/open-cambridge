// Horizontal line-coverage evidence only; never infer accessible travel or dimensions.
const EPS = 1e-8;
const sub=(a,b)=>[a[0]-b[0],a[1]-b[1]];
const cross=(a,b)=>a[0]*b[1]-a[1]*b[0];
const dot=(a,b)=>a[0]*b[0]+a[1]*b[1];
const len=a=>Math.hypot(...a);
const lerp=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t];
const clamp=t=>Math.max(0,Math.min(1,t));
const point=p=>Array.isArray(p)&&p.length===2&&p.every(Number.isFinite);
function edges(ring) { return ring.map((p,i)=>[p,ring[(i+1)%ring.length]]).filter(([a,b])=>len(sub(a,b))>EPS); }
// Boundary is not interior evidence. The tolerance is numerical, not mapping accuracy.
function onSegment(p,a,b){
 const d=sub(b,a),q=sub(p,a),l=len(d);
 return l>EPS&&Math.abs(cross(d,q))/l<=EPS&&dot(q,d)>=-EPS*l&&dot(q,d)<=l*l+EPS*l;
}
function relation(p,rings) {
 let inside=false;
 for (const ring of rings) for(const [a,b] of edges(ring)){
  if(onSegment(p,a,b))return 'boundary';
  if((a[1]>p[1])!==(b[1]>p[1])&&p[0]<(b[0]-a[0])*(p[1]-a[1])/(b[1]-a[1])+a[0])inside=!inside;
 }
 return inside?'inside':'outside';
}
function cuts(a,b,c,d) {
 const r=sub(b,a),s=sub(d,c),q=sub(c,a),den=cross(r,s),lr=len(r),ls=len(s);
 if (!lr||!ls) return [];
 if(Math.abs(den)>EPS*lr*ls){
  const t=cross(q,s)/den,u=cross(q,r)/den;
  return t>=-EPS/lr&&t<=1+EPS/lr&&u>=-EPS/ls&&u<=1+EPS/ls?[clamp(t)]:[];
 }
 // Collinear overlap: split at both ends so boundary intervals get Unknown.
 if(Math.abs(cross(q,r))/lr>EPS)return [];
 return [dot(q,r)/dot(r,r),dot(sub(d,a),r)/dot(r,r)].filter(t=>t>=-EPS/lr&&t<=1+EPS/lr).map(clamp);
}
export function coverage(a,b,features){
 if(!point(a)||!point(b)||len(sub(b,a))<=EPS)throw Error("Invalid or zero-length segment");
 if(!Array.isArray(features)||features.some(f=>typeof f.id!=='string'||!['surface','exclusion'].includes(f.kind)||!Array.isArray(f.rings)||!f.rings.length||f.rings.some(r=>!Array.isArray(r)||r.length<3||!r.every(point))))throw Error("Malformed feature");
 if(new Set(features.map(f=>f.id)).size!==features.length)throw Error("Duplicate feature IDs");
 const length=len(sub(b,a)),ts=[0,1];
 for(const f of features)for(const ring of f.rings)for(const [c,d] of edges(ring))ts.push(...cuts(a,b,c,d));
 ts.sort((a,b)=>a-b);
 const unique=ts.filter((t,i)=>!i||(t-ts[i-1])*length>EPS);
 if(unique.at(-1)!==1)unique[unique.length-1]=1;
 const result=[];
 for(let i=1;i<unique.length;i++){
  const from=unique[i-1],to=unique[i],p=lerp(a,b,(from+to)/2);
  const on=features.map(f=>({f,rel:relation(p,f.rings)})).filter(x=>x.rel!=='outside');
  const supports=on.filter(x=>x.f.kind==='surface'&&x.rel==='inside').map(x=>x.f.id).sort();
  const excluded=on.filter(x=>x.f.kind==='exclusion').map(x=>x.f.id).sort();
  const boundary=on.filter(x=>x.rel==='boundary').map(x=>x.f.id).sort();
  const state=supports.length&&!excluded.length?'mapped':'unknown';
  result.push({from,to,metres:(to-from)*length,start:lerp(a,b,from),end:lerp(a,b,to),state,supports,excluded,boundary});
 }
 return result;
}
export function evaluate(pilot,mode='record'){
 if(!['record','hypothetical-verified','hypothetical-closure'].includes(mode))throw Error('Unknown scenario');
 if(pilot.schema!=='cambridge-walk-evidence/1'||pilot.units!=='m'||!Array.isArray(pilot.route)||pilot.route.length!==4||!pilot.route.every(point))throw Error('Invalid pilot');
 if(!Array.isArray(pilot.ramps)||pilot.ramps.some(r=>typeof r.id!=='string'||!point(r.point)))throw Error('Invalid ramps');
 const features=pilot.surfaceFeatures.map(f=>({...f,kind:f.type==='TREE-WELL'?'exclusion':f.type==='SW-CONCRETE'||f.type==='SW-BRICK'||f.id.startsWith('footpath:')?'surface':'exclusion'}));
 const pieces=[];
 for(let i=0;i<3;i++){
  if(i===1){
   const a=pilot.route[i],b=pilot.route[i+1],metres=len(sub(b,a));
   // Paint and ramp points show a crossing is on record, not its slope, width or condition.
   // Hypothetical modes cite no City record: their state is invented.
   const real=mode==='record';
   pieces.push({start:a,end:b,metres,state:mode==='hypothetical-closure'?'blocked':mode==='hypothetical-verified'?'hypothetical':'unknown',supports:real?pilot.crossing.markingRecordIds.map(String):[],ramps:real?pilot.ramps.filter(r=>r.end):[],excluded:[],boundary:[],kind:'crossing'});
  }else for(const p of coverage(pilot.route[i],pilot.route[i+1],features))pieces.push({...p,kind:'approach'});
 }
 const totals={mapped:0,unknown:0,blocked:0,hypothetical:0};
 for(const p of pieces)totals[p.state]+=p.metres;
 return {mode,pieces,totals,currentAccess:'not-assessed',engineering:'horizontal line only',sourceCommit:pilot.sourceCommit};
}
