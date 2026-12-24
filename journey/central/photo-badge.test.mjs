import test from 'node:test'
import assert from 'node:assert/strict'
import {photoFor,angleOff,badge,PHOTOS} from './photo-badge.mjs'
test('Photo choice uses the nearest subject and wraps headings',()=>{
 for(const [h,ref] of [[0,'8'],[90,'8'],[136,'8'],[137,'6'],[180,'6'],[270,'6'],[359.9,'8'],[360,'8'],[-90,'6'],[450,'8'],[540,'6']])
  assert.equal(photoFor(h).ref,ref,`heading ${h}`)
 assert.equal(photoFor(NaN).ref,'8')
 assert.equal(photoFor(Infinity).ref,'8')
})
test('Angle difference stays between 0 and 180 and handles wrap',()=>{
 assert.equal(angleOff(350,0),10)
 assert.equal(angleOff(10,350),20)
 assert.equal(angleOff(180,0),180)
 assert.equal(angleOff(-90,0),90)
 assert.equal(angleOff(720,0),0)
 assert.equal(angleOff(NaN,0),null)
 for(let h=-720;h<=720;h+=7.3){const d=angleOff(h,180);assert.ok(d>=0&&d<=180)}
})
test('Badge describes subject proximity without claiming a surveyed camera angle',()=>{
 assert.equal(badge(0).short,'ca. 1910 · NE · offset')
 assert.equal(badge(37).short,'ca. 1910 · NE · near')
 assert.equal(badge(229).short,'ca. 1910 · SW · near')
 for(let h=0;h<360;h+=.5){const b=badge(h);assert.ok(b.off<=99);assert.ok(b.short.length<=22)}
})
test('Accessible label states kind, date, direction and that bearings are approximate',()=>{
 const n=badge(0).label,s=badge(200).label
 assert.match(n,/postcard, about 1910, looking north from River Street/)
 assert.match(s,/photograph, about 1910, looking south/)
 for(const l of [n,s])assert.match(l,/approximate/)

 assert.equal(badge(0).href,PHOTOS[8].href)
 assert.equal(badge(180).href,PHOTOS[6].href)
})
