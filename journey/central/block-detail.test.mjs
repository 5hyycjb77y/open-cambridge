import test from 'node:test'
import assert from 'node:assert/strict'
import {roofs,chimneyTop,chimneyBoxes,CHIMNEY_OVERHANG,CHIMNEY_TOP_ABOVE_SHAFT} from './block-detail.mjs'

const EPS=1e-9,POT=0x8a5a40,MORTAR=0x9c958a
const record=fn=>{const out=[];fn((x,y,z,w,h,d,c,yaw=0)=>out.push({x,y,z,w,h,d,c,yaw}));return out}

test('chimneyTop stays inside its plan plus overhang and below its stated top',()=>{
 for(const pots of [1,2])for(const w of [.6,.75,.9])for(const d of [.9,1.15,1.4])for(const h of [1.3,1.8,2.3]){
  const boxes=record(b=>chimneyTop(b,3,-2,w,d,h,pots,0x8a4a36,0xb8b0a0))
  assert.equal(boxes.length,chimneyBoxes(pots))
  for(const q of boxes){
   assert.ok(q.x-q.w/2>=3-w/2-CHIMNEY_OVERHANG-EPS&&q.x+q.w/2<=3+w/2+CHIMNEY_OVERHANG+EPS)
   assert.ok(q.z-q.d/2>=-2-d/2-CHIMNEY_OVERHANG-EPS&&q.z+q.d/2<=-2+d/2+CHIMNEY_OVERHANG+EPS)
   assert.ok(q.y-q.h/2>=-EPS&&q.y+q.h/2<=h+CHIMNEY_TOP_ABOVE_SHAFT+EPS)
  }
  assert.equal(Math.max(...boxes.map(q=>q.y+q.h/2)).toFixed(9),(h+CHIMNEY_TOP_ABOVE_SHAFT).toFixed(9))
  const pads=boxes.filter(q=>q.c===MORTAR)
  assert.equal(pads.length,pots)
  if(pots===2)assert.ok(Math.abs(pads[0].z-pads[1].z)>=pads[0].d-EPS,'pads do not overlap')
 }
})

test('Pot count is clamped to one or two',()=>{
 assert.equal(record(b=>chimneyTop(b,0,0,.6,.9,1.3,0,1,2)).length,chimneyBoxes(1))
 assert.equal(record(b=>chimneyTop(b,0,0,.6,.9,1.3,5,1,2)).length,chimneyBoxes(2))
})

test('roofs stays inside the footprint and under 100 boxes, with complete chimneys',()=>{
 let chimneys=0
 for(const [W,D] of [[15,15],[17,18],[22,27],[27,22],[30,30]])for(let seed=0;seed<300;seed++){
  const boxes=record(b=>roofs(b,W,D,seed))
  assert.deepEqual(boxes,record(b=>roofs(b,W,D,seed)))
  assert.ok(boxes.length<100,`${W}x${D} seed ${seed}: ${boxes.length}`)
  for(const q of boxes){
   const r=q.yaw?Math.hypot(q.w,q.d)/2:0,hx=q.yaw?r:q.w/2,hz=q.yaw?r:q.d/2
   assert.ok(q.x-hx>=-W/2-EPS&&q.x+hx<=W/2+EPS&&q.z-hz>=-D/2-EPS&&q.z+hz<=D/2+EPS,`${W}x${D} seed ${seed}`)
  }
  const pads=boxes.filter(q=>q.c===MORTAR),pots=boxes.filter(q=>q.c===POT)
  assert.equal(pots.length,2*pads.length)
  // USDA Farmers' Bulletin 1230: tops at least 3 ft above a flat roof. SPAB: height at most 4.5 x shortest side.
  for(const pad of pads){
   const shaft=boxes.find(q=>q.x===pad.x&&Math.abs(q.z-pad.z)<=.2+EPS&&Math.abs(q.y-q.h/2)<EPS&&q.h>=1)
   assert.ok(shaft,'shaft found')
   assert.ok(shaft.h>=.9144,'top at least 3 ft above the deck')
   assert.ok(shaft.h<=4.5*Math.min(shaft.w,shaft.d)+EPS,'stack height within 4.5 x least width')
   chimneys++
  }
 }
 assert.ok(chimneys>0)
})
