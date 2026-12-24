import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
import {heads} from './intersection.mjs'
const {paths}=JSON.parse(gunzipSync(readFileSync(new URL('../walk/streets.json.gz',import.meta.url))))
test('Each blade follows its namesake centerline and the moving traffic has green',()=>{
 const rays={}
 for(const [name,p,,from] of paths)if(from===782){
   rays[name.toUpperCase()]=[p[2]-p[0],p[1]-p[3]]
 }
 assert.equal(heads.length,2)
 assert.equal(heads.filter(h=>h.green).length,1)
 for(const {x,z,bearing:a,label,green,reach} of heads){
  const [u,v]=rays[label]
  const along=(u*Math.cos(a)-v*Math.sin(a))/Math.hypot(u,v)
  assert.ok(Math.abs(along)>.999)
  const [dx,dz]=rays['MASSACHUSETTS AVE']
  const facingMass=-(dx*Math.sin(a)+dz*Math.cos(a))/Math.hypot(dx,dz)
  if(green)assert.ok(facingMass>.999)
  else assert.ok(Math.abs(facingMass)<.015)
  assert.ok(Math.hypot(x+reach*Math.cos(a),z-reach*Math.sin(a))<Math.hypot(x,z))
 }
})
