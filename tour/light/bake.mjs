import * as Three from '../../viewer/node_modules/three/build/three.module.js'
import {writeFileSync} from 'node:fs'
import {execFileSync} from 'node:child_process'
import {fields} from './fields.mjs'

// Only geometry and approximate diffuse albedo are needed offline.
const ctx=new Proxy({measureText:s=>({width:s.length*10})},{get:(o,k)=>o[k]??(()=>ctx)})
globalThis.document={createElement:()=>({getContext:()=>ctx})}
const T={...Three,TextureLoader:class{async loadAsync(path){
  const texture=new Three.Texture()
  texture.name=path
  return texture
}}}
const name=process.argv[2]
const {create}=await import(name==='harvard'?'../harvard.mjs':'./river.mjs')
const {scene,crowd}=await create(T,{shadowMap:{}},true)
if(crowd)crowd.visible=false
scene.updateMatrixWorld(true)
const output=[]
scene.traverseVisible(o=>{
  if(!o.isMesh||o.material.transparent||!o.material.color||o.userData.noBake||o.name.includes('leaf sprays'))return
  const {attributes:{position:p},index}=o.geometry
  const v=[0,1,2].map(()=>new T.Vector3()),e=new T.Vector3(),f=new T.Vector3()
  const world=new T.Matrix4(),c=new T.Color()
  for(let i=0;i<(o.isInstancedMesh?o.count:1);i++){
    if(o.isInstancedMesh)o.getMatrixAt(i,world)
    world.premultiply(o.matrixWorld)
    c.set(0xffffff)
    if(o.instanceColor)o.getColorAt(i,c)
    c.multiply(o.material.color)
    if(o.material.map?.name.includes('brick')) c.multiply(new T.Color(0xb3765a))
    if(o.material.userData.albedo)c.set(o.material.userData.albedo)
    for(let j=0;j<(index?.count??p.count);j+=3){
      for(let k=0;k<3;k++)v[k].fromBufferAttribute(p,index?index.getX(j+k):j+k).applyMatrix4(world)
      if(e.subVectors(v[1],v[0]).cross(f.subVectors(v[2],v[0])).lengthSq()<.00045)continue
      for(const a of v)output.push(a.x,a.y,a.z)
      output.push(c.r,c.g,c.b)
    }
  }
})
if(!output.every(Number.isFinite))throw Error('Invalid geometry')
const {dims,origin,step}=fields[name]
writeFileSync(process.argv[4],new Float32Array(output))
execFileSync(process.argv[3],[process.argv[4],'tour/light/'+name+'.bin',...dims,...origin,step],{stdio:'inherit'})
