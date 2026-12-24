import test from 'node:test'
import assert from 'node:assert/strict'
import {firstTier,layers,sizeFor,sampler} from './quality.mjs'
test('conservative starts and pixel budgets for constrained devices',()=>{
 assert.equal(firstTier(8,8,true),2)
 assert.equal(firstTier(4,8,true),1)
 assert.equal(firstTier(8,8,false),1)
 assert.equal(firstTier(2,2,true),0)
 assert.deepEqual(sizeFor(1920,1080,0,2),[1080,608])
 assert.deepEqual(sizeFor(1200,600,2,2),[2400,1200])
})
test('automatic tiers retain explicit overrides',()=>{
 assert.deepEqual(layers(0),{people:false,cars:false})
 assert.deepEqual(layers(0,true,false),{people:true,cars:false})
 assert.deepEqual(layers(2,false,true),{people:false,cars:true})
 assert.deepEqual(layers(2),{people:true,cars:true})
})
test('auto ignores spikes, reduces load, avoids oscillation and upgrades spare capacity',()=>{
 const step=sampler();let level=2
 for(let i=0;i<30;i++)level=step(level,i%4?16:125)
 assert.equal(level,2)
 for(let i=0;i<23;i++)level=step(level,66)
 assert.equal(level,1)
 for(let i=0;i<105;i++)level=step(level,16)
 assert.equal(level,1)
 const fresh=sampler()
 for(let i=0;i<70;i++)level=fresh(level,16)
 assert.equal(level,2)
})
test('a persistently slow display can enter Light',()=>{
 let step=sampler(),tier=2
 for(let i=0;i<60;i++)tier=step(tier,67)
 assert.equal(tier,0)
})
