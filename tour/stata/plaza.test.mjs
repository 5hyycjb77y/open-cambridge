import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from '../../viewer/node_modules/three/build/three.module.js'
import {createStata} from '../../viewer/campus/stata.mjs'
import {plazaCast,visitors} from './plaza.mjs'

test('the Stata camera crowd walks on the plaza and stays apart',async()=>{
  const model=createStata(),ray=new T.Raycaster()
  const hard=model.children.filter(m=>!['Tree crowns','Court plantings'].includes(m.material.name))
  for(const [i,[x,z,dx,dz]] of plazaCast.entries()){
    const n=Math.max(1,Math.ceil(2*Math.hypot(dx,dz)))
    for(let step=0;step<=n;step++){
      const t=step/n
      ray.set(new T.Vector3(x+t*dx,50,z+t*dz),new T.Vector3(0,-1,0))
      const hit=ray.intersectObjects(hard)[0]
      assert.equal(hit?.object.material.name,'Terrace pavers','path '+i)
      assert.ok(Math.abs(hit.point.y-5.686)<.002)
    }
    for(const [u,v,du,dv] of plazaCast.slice(0,i)){
      const t=T.MathUtils.clamp(((x-u)*(du-dx)+(z-v)*(dv-dz))/((du-dx)**2+(dv-dz)**2||1),0,1)
      assert.ok(Math.hypot(x-u+t*(dx-du),z-v+t*(dz-dv))>.91)
    }
  }
  const {crowd,walk}=await visitors(T,new T.Scene())
  const shoes=crowd.getObjectByName('Shoes')
  assert.equal(shoes.count,plazaCast.length*2)
  const start=shoes.instanceMatrix.array.slice()
  walk(.58)
  assert.notDeepEqual(shoes.instanceMatrix.array,start)
  walk(0)
  assert.deepEqual(shoes.instanceMatrix.array,start)
})
