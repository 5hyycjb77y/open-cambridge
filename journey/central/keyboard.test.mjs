// OC210 keyboard bounds for the Central view controller. Dependency-free: Node EventTarget stands in for the canvas.
import test from 'node:test'
import assert from 'node:assert/strict'
import {createViewController} from './controller.mjs'
const options={segment:{a:{east:-4,north:-16.5},b:{east:6,north:-16.5}},startT:.4,era:'then'}
function setup(){
 const canvas=new EventTarget()
 canvas.tagName='CANVAS'
 canvas.getBoundingClientRect=()=>({height:800})
 canvas.style={}
 const c=createViewController(options)
 c.attach(canvas,canvas)
 const key=(type,code,extra={})=>{const e=new Event(type,{cancelable:true});Object.assign(e,{code,repeat:false,altKey:false,ctrlKey:false,metaKey:false},extra);canvas.dispatchEvent(e);return e}
 return {c,canvas,key}
}
test('Holding ArrowUp or ArrowDown stops at the 85 degree pitch limit',()=>{
 const {c,key}=setup()
 key('keydown','ArrowUp');for(let i=0;i<100;i++)c.update(.1)
 assert.equal(c.getPose().pitch,85)
 key('keyup','ArrowUp');key('keydown','ArrowDown');for(let i=0;i<100;i++)c.update(.1)
 assert.equal(c.getPose().pitch,-85)
})
test('Walking with D and A stays on the ten metre sidewalk segment',()=>{
 const {c,key}=setup()
 c.setPose({heading:0})
 key('keydown','KeyD');for(let i=0;i<200;i++)c.update(.1)
 assert.equal(c.getPose().east,6);assert.equal(c.getPose().t,1)
 key('keyup','KeyD');key('keydown','KeyA');for(let i=0;i<200;i++)c.update(.1)
 assert.equal(c.getPose().east,-4);assert.equal(c.getPose().t,0)
})
test('Turning with ArrowRight wraps heading into 0..360',()=>{
 const {c,key}=setup()
 key('keydown','ArrowRight');for(let i=0;i<70;i++)c.update(.1)
 const h=c.getPose().heading;assert.ok(h>=0&&h<360,String(h))
 assert.ok(Math.abs(h-60)<1e-6,String(h)) // 7 s at 60 deg/s = 420, wrapped to 60
})
test('Leaving the view clears held keys so movement does not continue',()=>{
 const {c,canvas,key}=setup()
 key('keydown','ArrowLeft')
 canvas.dispatchEvent(new Event('blur'))
 const h=c.getPose().heading;c.update(.1)
 assert.equal(c.getPose().heading,h)
})
test('Modifier shortcuts are ignored and letters act once per press',()=>{
 const {c,key}=setup()
 const start=c.getPose()
 key('keydown','ArrowRight',{ctrlKey:true});c.update(.1)
 assert.deepEqual(c.getPose(),start)
 const era=c.getEra();key('keydown','KeyT');assert.notEqual(c.getEra(),era)
 key('keydown','KeyT',{repeat:true});assert.notEqual(c.getEra(),era)
})
