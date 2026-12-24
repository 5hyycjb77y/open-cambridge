import test from 'node:test'
import assert from 'node:assert/strict'
import {slatePixels,slateLayout,TILE_METRES,EXPOSURE_M,SLATE_WIDTH_M,COURSES,COLUMNS,MIN_SIZE,MAX_SIZE} from './slate.mjs'
import {church,CHURCH_ROOF} from './landmarks.mjs'

test('Slate geometry follows the Preservation Brief 29 exposure rule',()=>{
 assert.ok(Math.abs(EXPOSURE_M-(20-3)/2*.0254)<1e-12)
 assert.ok(Math.abs(TILE_METRES.u-COLUMNS*SLATE_WIDTH_M)<1e-12)
 assert.ok(Math.abs(TILE_METRES.v-COURSES*EXPOSURE_M)<1e-12)
})

test('Size bounds are enforced',()=>{
 for(const bad of [0,40,79,81,100,120,330,400,640,128.5])assert.throws(()=>slateLayout(bad),RangeError,String(bad))
 for(const ok of [MIN_SIZE,160,240,MAX_SIZE])assert.equal(slateLayout(ok).size,ok)
})

test('Pixels are deterministic, opaque and within tone bounds',()=>{
 for(const size of [80,160,240,320]){
  const a=slatePixels({size,seed:7}),b=slatePixels({size,seed:7}),c=slatePixels({size,seed:8})
  assert.equal(a.data.length,size*size*4)
  assert.deepEqual(a.data,b.data)
  assert.notDeepEqual(a.data,c.data)
  let lo=255,hi=0
  for(let i=0;i<a.data.length;i+=4){
   assert.equal(a.data[i+3],255)
   assert.ok(a.data[i]===a.data[i+1]&&a.data[i]===a.data[i+2])
   lo=Math.min(lo,a.data[i]);hi=Math.max(hi,a.data[i])
  }
  assert.ok(lo>=150&&hi<=255,`range ${lo}-${hi}`)
  // Joints are at least one pixel, so smaller tiles are darker on average.
  assert.ok(a.mean>.78&&a.mean<.92,`mean ${a.mean}`)
 }
})

test('Layout repeats across tile edges in U and V with staggered joints',()=>{
 for(const size of [80,160,320]){
  const L=slateLayout(size)
  for(let y=0;y<size;y++){
   assert.deepEqual(L.slateOf(size,y),L.slateOf(0,y))
   assert.deepEqual(L.slateOf(-1,y),L.slateOf(size-1,y))
  }
  for(let x=0;x<size;x++)assert.deepEqual(L.slateOf(x,size),L.slateOf(x,0))
  // Each course has COLUMNS vertical joints, and adjacent courses never share a joint column.
  const jointCols=c=>{const y=size-1-(c*L.rowPx+L.rowPx/2|0),out=[];for(let x=0;x<size;x++)if(L.slateOf(x,y).fx===0)out.push(x);return out}
  for(let c=0;c<COURSES;c++){
   const a=jointCols(c),b=jointCols((c+1)%COURSES)
   assert.equal(a.length,COLUMNS)
   assert.equal(a.filter(x=>b.includes(x)).length,0)
  }
 }
})

test('Church roof boxes stay inside the footprint and only cover the nave, ell and porticos',()=>{
 const boxes=[]
 const info=church((x,y,z,w,h,d,c,yaw)=>boxes.push({x,y,z,w,h,d,c,yaw}))
 assert.equal(info.boxes,boxes.length)
 const roof=boxes.filter(b=>b.c===CHURCH_ROOF.grey||b.c===CHURCH_ROOF.red)
 assert.equal(roof.length,12+10+5+2)
 assert.equal(roof.filter(b=>b.c===CHURCH_ROOF.red).length,3+2)
 const f=info.footprint
 for(const b of boxes){
  const r=b.yaw?Math.hypot(b.w,b.d)/2:0,hx=b.yaw?r:b.w/2,hz=b.yaw?r:b.d/2
  assert.ok(b.x-hx>=f.xMin-1e-9&&b.x+hx<=f.xMax+1e-9,`x ${b.x}`)
  assert.ok(b.z-hz>=f.zMin-1e-9&&b.z+hz<=f.zMax+1e-9,`z ${b.z}`)
  assert.ok(b.y-b.h/2>=-1e-9&&b.y+b.h/2<=info.height+1e-9,`y ${b.y}`)
 }
 for(const b of roof){
  assert.equal(b.yaw,0)
  assert.ok(b.y+b.h/2<=12+10+1e-9,'roof steps stay below the nave ridge')
 }
 // Nothing above the clock stage (spire) uses the textured keys.
 assert.equal(roof.filter(b=>b.y>37.5).length,0)
})
