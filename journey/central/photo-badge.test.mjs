import test from 'node:test'
import assert from 'node:assert/strict'
import {photoFor,angleOff,badge,PHOTOS} from './photo-badge.mjs'
test('Photo choice keeps the existing 90/270 boundaries and wraps headings',()=>{
 for(const [h,ref] of [[0,'8'],[90,'8'],[90.0001,'6'],[180,'6'],[269.9999,'6'],[270,'8'],[359.9,'8'],[360,'8'],[-90,'8'],[-91,'6'],[450,'8'],[540,'6'],[-180,'6']])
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
test('Badge text is compact, rounded and bounded',()=>{
 assert.equal(badge(0).short,'ca. 1910 · N · similar')
 assert.equal(badge(180).short,'ca. 1910 · S · similar')
 assert.equal(badge(37).short,'ca. 1910 · N · 35° off')
 assert.equal(badge(90).short,'ca. 1910 · N · 90° off')
 assert.equal(badge(91).short,'ca. 1910 · S · 90° off')
 assert.equal(badge(229).short,'ca. 1910 · S · 50° off')
 assert.equal(badge(NaN).short,'ca. 1910 · N')
 for(let h=0;h<360;h+=0.5){const b=badge(h);assert.ok(b.off>=0&&b.off<=90,`h=${h} off=${b.off}`);assert.ok(b.short.length<=22,b.short)}
})
test('Accessible label states kind, date, direction and that bearings are approximate',()=>{
 const n=badge(0).label,s=badge(200).label
 assert.match(n,/postcard, about 1910, looking north from River Street/)
 assert.match(s,/photograph, about 1910, looking south/)
 for(const l of [n,s])assert.match(l,/approximate/)
 assert.match(badge(37).label,/about 35 degrees/)
 assert.equal(badge(0).href,PHOTOS[8].href)
 assert.equal(badge(180).href,PHOTOS[6].href)
})
