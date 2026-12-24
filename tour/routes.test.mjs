import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync,statSync} from 'node:fs'
import {routes,routeFor} from './routes.mjs'

const file=path=>new URL(path,import.meta.url)
test('the ten cameras keep their URLs, fallbacks and evidence labels',()=>{
 const player=readFileSync(file('./player.mjs'),'utf8')
 assert.deepEqual(routes.map(r=>r.id),['then','now','harvard','empty','tunnel','stata','study','hampshire','deck','station'])
 for(const route of routes){
  const {id}=route
  assert.equal(routeFor(id),route)
  assert.ok(player.includes("from './"+id+".mjs'"))
  assert.ok(statSync(file('./'+id+'.mjs')).size>50)
  const poster=readFileSync(file(id==='now'?'poster.jpg':'poster-'+id+'.jpg'))
  assert.equal(poster.readUInt16BE(0),0xffd8)
  assert.equal(route.description.startsWith('Concept'),['tunnel','deck','station'].includes(id))
 }
 for(const name of ['__proto__',null,''])assert.equal(routeFor(name).id,'now')
 assert.equal(readFileSync(file('index.html'),'utf8'),readFileSync(file('template.html'),'utf8'))
 assert.ok(statSync(file('watch.mp4')).size>0)
})
