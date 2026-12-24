import test from 'node:test'
import assert from 'node:assert/strict'
import {createViewController} from './controller.mjs'
const options={segment:{a:{east:-4,north:-16.5},b:{east:3.75,north:-16.5}},startT:4/7.75,era:'then'}
test('One full minute brings the eye back to each matching heading',()=>{
 for(const heading of [0,90,180,270]){
  const c=createViewController({...options,heading})
  const home=c.getPose()
  c.startCircle()
  for(let i=0;i<601;i++){
   c.update(.1)
   if(i===149)assert.ok(Math.abs(c.getPose().heading-(heading+90)%360)<.001)
  }
  assert.equal(c.isCircling(),false)
  assert.deepEqual(c.getPose(),home)
 }
})
test('Era and share preserve the eye, reset returns to the sidewalk',()=>{
 const c=createViewController(options),d=createViewController(options)
 c.setPose({east:3,north:-16.5,heading:235,pitch:10})
 const start=c.getPose()
 c.toggleEra()
 assert.deepEqual(c.getPose(),{...start,era:'now'})
 assert.ok(d.applyShareURL(c.toShareURL('https://example.org/')))
 assert.deepEqual(c.getPose(),d.getPose())
 c.setPose({t:8});assert.equal(c.getPose().east,3.75)
 c.reset();assert.equal(c.getPose().east,0)
})
test('Rejected empty share fields do not move the camera',()=>{
 const c=createViewController(options),initial=c.getPose()
 assert.equal(c.applyShareURL('https://example.org/#oc=,,,,now'),false)
 assert.deepEqual(c.getPose(),initial)
})
