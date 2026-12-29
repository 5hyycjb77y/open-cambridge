// Run from the repository root with Node 24. Reuse the checked-in Walk mesh and studies.
import {readFileSync,writeFileSync} from 'node:fs'
import {readCity} from '../../viewer/context.js'
import {dimensions,wallPlanes} from '../../viewer/building-geometry.mjs'
import {ensureTiles,shellInputs} from '../../viewer/houses.js'
import {districtFrames} from '../../viewer/district-frames.mjs'
import {openPorch} from '../../viewer/districts.mjs'
import {buildingSite,createTerrain} from '../../viewer/terrain.js'
import {toStudy} from '../../viewer/riverside-landing.mjs'
import {studies,draw,grove} from '../../viewer/district-riverside.mjs'
const read=p=>readFileSync(p.split('?')[0])
globalThis.fetch=async path=>new Response(read(path))
const {B,streets,water}=await readCity()
const b=B.find(r=>r[4]===3751 && r[0]===studies[3751].id)
await ensureTiles(...b.box.slice(0,2))
const terrain=createTerrain(JSON.parse(read('data/terrain.json')),water)
const {base}=buildingSite(b,terrain,streets)
const {model}=shellInputs([b],1e5,1e5).houses[0]
const cap=[]
const {faces}=wallPlanes(model,dimensions(model),null,null,null,pts=>cap.push([pts]))
const frames=districtFrames(b,faces,studies[3751],streets)
const opened=new Map(), ops=[]
for(const {f,tris} of frames){
  const world=(x,z)=>[f.X+x*f.u+z*f.v,f.Y+x*f.v-z*f.u]
  Object.assign(f,{dist:35,mobile:false,fine:true,rise:(x,z=0)=>terrain.elevationAt(...world(x,z))-base})
  const [x,z]=toStudy(...world(0,0)),[a,c]=toStudy(...world(1,0))
  const commands=[]
  const p=Object.fromEntries(['box','column','glass','form','object','sign','apron','gravel'].map(k=>[k,(...args)=>commands.push([k,...args])]))
  draw(f,p,studies[3751])
  ops.push([x,f.base,z,Math.atan2(z-c,a-x),commands])
  if(f.omit||f.recess)for(const tri of tris)opened.set(tri,f)
}
openPorch(faces,opened)
const walls=faces.concat(cap).map(([pts])=>pts.map(([x,y,h])=>{const [u,v]=toStudy(x,y);return [u,h,v]}))
const trees=grove.map(([x,y,d])=>[...toStudy(x,y),d])
writeFileSync('tour/light/survey.json',JSON.stringify({base,wallCount:faces.length,walls,ops,trees},(k,v)=>typeof v==='number'?+v.toFixed(5):v)+'\n')
console.log(base,ops.length,walls.length,ops.map(a=>a.at(-1).length))
