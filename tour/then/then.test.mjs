import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from '../../viewer/node_modules/three/build/three.module.js'
import {car} from '../../journey/central/motorcar.mjs'
import {period} from '../../journey/central/period.mjs'
import {contact} from '../../journey/central/contact.mjs'
import {prepareStreet} from './street.mjs'
import {touring} from './touring.mjs'
import {people} from '../people.mjs'
import {oldSquare} from './walk.mjs'

test('replace the baseline touring car and paired globe boxes, preserving the tram',()=>{
  const boxes=[],group=new T.Group()
  period((...item)=>boxes.push(item),()=>{})
  const copies=boxes.filter(b=>b[6]===0xf1eee4).length
  const count=boxes.length
  const origin=new T.Vector3(5,0,5.5).applyAxisAngle(new T.Vector3(0,1,0),-.68)
  const {mesh}=contact(T,group,[[origin.x,-.11,origin.z,4.5,2,-.68,.65],[-12,-.11,-1.8,14,3,-.68,.83]])
  prepareStreet(T,group,boxes,new T.Texture())
  assert.equal(count-boxes.length,car(()=>{}).boxes+copies)
  assert.equal(group.getObjectByName('Five-globe street standards').count,copies/2)
  const opacity=mesh.geometry.getAttribute('instanceOpacity')
  assert.equal(opacity.getX(0),0)
  assert.ok(opacity.getX(1)>0)
})

test('the parked vehicle group owns the lamps, all contact marks and transparent windscreen',()=>{
  const group=new T.Group()
  touring(T,group)
  const body=group.getObjectByName('1916 touring car')
  assert.ok(body.children.some(o=>o.isPointLight))
  assert.equal(body.children.filter(o=>o.isSprite).length,4)
  assert.ok(body.children.some(o=>o.isMesh&&o.material.transparent&&!o.material.depthWrite))
  assert.equal(body.parent.children.find(o=>o.isInstancedMesh).count,5)
  group.visible=false
  let visible=0
  group.traverseVisible(()=>visible++)
  assert.equal(visible,0)
})

test('period walkers avoid each other and the lamp and utility poles',async()=>{
  const group=new T.Group()
  const frame=await people(T,group,{cast:oldSquare,period:true})
  const shoes=group.getObjectByName('Shoes')
  const saved=shoes.instanceMatrix.array.slice()
  for(let j=0;j<=180;j++){
    const t=j/180
    frame(t)
    assert.ok(shoes.instanceMatrix.array.every(Number.isFinite))
    for(const [i,[x,z,dx,dz]] of oldSquare.entries()){
      const u=x+t*dx,v=z+t*dz
      for(const [a,b,da,db] of oldSquare.slice(0,i))
        assert.ok(Math.hypot(u-a-t*da,v-b-t*db)>.9)
      for(let k=-4;k<=4;k++){
        const a=17+k*23
        assert.ok(Math.hypot(u-a,Math.abs(v)-10.8)>.51)
        assert.ok(Math.hypot(u-a-5,Math.abs(v)-11.3)>.62)
      }
    }
  }
  frame(0)
  assert.deepEqual(shoes.instanceMatrix.array,saved)
})
