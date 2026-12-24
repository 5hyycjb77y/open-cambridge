import {heads} from '../intersection.mjs'
import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import * as T from '../../viewer/node_modules/three/build/three.module.js'
import {people} from '../people.mjs'
import {cast} from './cast.mjs'

const data=JSON.parse(readFileSync(new URL('../../journey/central/modern.json',import.meta.url),'utf8'))
// Additional signal poles, railings and menu board in shopfront.mjs.
const obstacles=[...data.lights,...data.trees,...heads.map(h=>[h.x,h.z]),[14.3,-5.47]]
for(const z of [0,.83]){
  for(let i=0;i<=12;i++){
    const pt=new T.Vector3(i*.25,0,z).applyAxisAngle(new T.Vector3(0,1,0),-.68)
    obstacles.push([pt.x-9.9,pt.z-17.89])
  }
}

function inside(x,z,polygon){
  let hit=false
  for(const ring of polygon){
    let [u,v]=ring.at(-1)
    for(const [a,b] of ring){
      if((v>z)!==(b>z)&&x<(u-a)*(z-b)/(v-b)+a) hit=!hit
      u=a;v=b
    }
  }
  return hit
}

test('six-second sidewalk routes stay clear and repeat after seeking',async()=>{
  const scene=new T.Group()
  const animate=await people(T,scene)
  const street=scene.children[0]
  street.updateMatrixWorld()
  const feet=street.children.find(m=>m.name==='Shoes')
  assert.equal(feet.count,cast.length*2)
  const initial=street.children.map(m=>m.instanceMatrix.array.slice())
  const pos=new T.Vector3(),matrix=new T.Matrix4(),standing=new Map()
  for(let frame=0;frame<=180;frame++){
    const t=frame/180
    animate(t)
    for(let i=0;i<feet.count;i++){
      feet.getMatrixAt(i,matrix)
      pos.set(0,-.084,.06).applyMatrix4(matrix).applyMatrix4(street.matrixWorld)
      const {x,y,z}=pos
      const [, ,dx,dz]=cast[i>>1]
      if(!dx&&!dz){
        if(!standing.has(i))standing.set(i,pos.clone())
        assert.ok(standing.get(i).distanceTo(pos)<.003,'standing foot drift')
      }
      assert.ok(y>-.015&&y<.24)
      assert.ok(data.walks.some(p=>inside(x,z,p)), 'shoe '+i+' left the sidewalk at frame '+frame)
      assert.ok(!data.buildings.some(b=>inside(x,z,b[4])))
      for(const [u,v] of obstacles) assert.ok(Math.hypot(x-u,z-v)>.5)
    }
    cast.forEach(([x,z,dx,dz],i)=>{
      for(let j=0;j<i;j++){
        const [u,v,du,dv]=cast[j]
        assert.ok(Math.hypot(x-u+(dx-du)*t,z-v+(dz-dv)*t)>.9)
      }
    })
  }
  animate(0)
  street.children.forEach((mesh,i)=>{
    assert.ok(mesh.instanceMatrix.array.every(Number.isFinite))
    assert.deepEqual(mesh.instanceMatrix.array,initial[i])
  })
})
