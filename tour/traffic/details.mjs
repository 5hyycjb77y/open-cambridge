// Local livery, crew and reflections. CC0 head from walk/PORTRAITS.md.
import {tourHead} from '../../viewer/portrait.mjs'
import {RoundedBoxGeometry} from '../../viewer/node_modules/three/examples/jsm/geometries/RoundedBoxGeometry.js'

// A streetscape light probe. This is a deliberately simplified reflection of
// lit shop windows, the tower grid, warmer masonry and the open sky over Mass Ave.
// Its light and reflections require no extra per-frame camera passes.
export function probe(T){
  const cv=document.createElement('canvas')
  cv.width=1024
  cv.height=512
  const c=cv.getContext('2d')
  const ramp=c.createLinearGradient(0,0,0,512)
  for(const [at,hue] of [[0,'#77abe9'],[.39,'#e4ebfa'],[.49,'#ffe2b1'],[.5,'#746b68'],[.59,'#292e3b'],[1,'#454343']])ramp.addColorStop(at,hue)
  c.fillStyle=ramp
  c.fillRect(0,0,1024,512)
  for(const [x,w,h,n,col] of [
    [20,80,71,6,'#745648'],[100,90,43,5,'#be9380'],[191,48,35,3,'#4a4d4f'],
    [293,125,108,10,'#ab9c90'],[418,77,73,6,'#73675c'],[521,77,49,5,'#836753'],
    [622,168,124,12,'#ada092'],[790,56,63,4,'#716d63'],[899,108,62,9,'#8c6762']
  ]){
    c.fillStyle=col
    c.fillRect(x,257-h,w,h)
    const d=w/n
    for(let i=0;i<n;i++){
      c.fillStyle='#181f26'
      c.fillRect(x+i*d,256-h,d*.2,h)
      for(let j=0;j<h-18;j+=13){
        c.fillStyle=(i*17+j*5)%9<1?'#ffd790':'#343746'
        c.fillRect(x+(i+.28)*d,260-h+j,.61*d,9)
      }
      c.fillStyle=i%4===0?'#ffce83':'#202938'
      c.fillRect(x+(i+.25)*d,245,.67*d,10)
    }
    c.fillStyle='#ffdab5'
    c.fillRect(x,243,w,1)
    c.fillStyle='#222327'
    c.fillRect(x,258,w,2)
  }
  const env=new T.CanvasTexture(cv)
  env.mapping=T.EquirectangularReflectionMapping
  env.colorSpace=T.SRGBColorSpace
  return env
}

export function driver(T,type,index){
  const head=new T.SphereGeometry(1,12,8)
  const cloth=new T.MeshStandardMaterial({roughness:.84})
  const poses=[]
  const skin=[0xa0694b,0x603827,0xca916e,0x814625][index%4]
  const coat=[0x173044,0x47372f,0x273631,0x252a2c][index%4]
  const hair=[0x30211e,0x100f12,0x47352b][index%3]
  const pose=(c,x,y,z,w,h,d,rx=0,ry=0,rz=0)=>{
    const m=new T.Object3D()
    m.position.set(x,y,z)
    m.rotation.set(rx,ry,rz)
    m.scale.set(w,h,d)
    m.updateMatrix()
    poses.push([m.matrix,new T.Color(c)])
  }
  pose(coat,0,.9,.315,.214,.283,.137,.13)
  pose(skin,0,1.144,.277,.053,.086,.053)
  const face=new T.Mesh(tourHead(T,index),new T.MeshStandardMaterial({color:skin,vertexColors:true,roughness:.78}))
  face.rotation.y=Math.PI
  face.position.set(0,1.23,.238)
  pose(hair,0,1.288,.257,.089,.073,.103,-.19)
  pose(hair,0,1.247,.31,.076,.091,.052)
  for(const side of [-1,1]){
    pose(0x1a1413,.031*side,1.229,.151,.012,.005,.006)
    pose(coat,.183*side,.969,.235,.067,.144,.067,.74)
    pose(coat,.176*side,.911,.086,.047,.128,.044,-1.14)
    pose(skin,.162*side,.964,-.015,.032,.047,.043)
  }
  pose(0x171a1e,0,.963,.171,.022,.245,.016,0,0,.77)
  const occupant=new T.InstancedMesh(head,cloth,poses.length)
  poses.forEach(([matrix,color],i)=>{occupant.setMatrixAt(i,matrix);occupant.setColorAt(i,color)})
  occupant.position.set(-.38,type===1?.15:0,0)
  occupant.add(face)
  return occupant
}

// Beveled sill below each pair of doors.
export function sill(T,body){
  const geo=new RoundedBoxGeometry(.046,.078,1.94,2,.021)
  const mat=new T.MeshStandardMaterial({color:0x29333c,metalness:.72,roughness:.26})
  for(const side of [-1,1]){
    const trim=new T.Mesh(geo,mat)
    trim.position.set(.831*side,.224,-.03)
    body.add(trim)
  }
}

// Cylindrical tread and ring-shaped sidewalls rotate with the wheel geometry.
// The same texture supplies both rubber colour and shallow bump detail.
export function tread(T){
  const cv=document.createElement('canvas')
  cv.width=1024
  cv.height=256
  const c=cv.getContext('2d')
  c.fillStyle='#24262b'
  c.fillRect(0,0,1024,256)
  for(const y of [12,18,48,55,68,93,127,160,187,201,208,238,244]){
    c.fillStyle='#333438'
    c.fillRect(0,y,1024,1)
    c.fillStyle='#0a0a0c'
    c.fillRect(0,y+1,1024,y>64&&y<188?5:2)
  }
  c.strokeStyle='#101013'
  c.lineWidth=3
  for(let i=0;i<1040;i+=16){
    c.beginPath()
    c.moveTo(i,61)
    c.lineTo(i+13,115)
    c.lineTo(i+6,145)
    c.lineTo(i+18,193)
    c.stroke()
  }
  c.font='bold 19px sans-serif'
  c.fillStyle='#3f4044'
  for(let x=35;x<1024;x+=512){
    for(const y of [42,232]){
      c.fillText('ALL SEASON',x,y)
      c.fillText('RADIAL   235',x+263,y)
    }
  }
  const map=new T.CanvasTexture(cv)
  map.wrapS=T.RepeatWrapping
  map.anisotropy=4
  map.colorSpace=T.SRGBColorSpace
  return new T.MeshStandardMaterial({map,bumpMap:map,bumpScale:.0045,roughness:.78})
}

export function tireUV(T,mesh,radius){
  const geo=mesh.geometry
  if(geo.attributes.uv)return
  const pos=geo.attributes.position
  const uv=new T.BufferAttribute(new Float32Array(pos.count*2),2)
  const point=new T.Vector3()
  mesh.updateWorldMatrix(true,false)
  let pivot=mesh.parent
  while(pivot&&!pivot.name.includes('wheel'))pivot=pivot.parent
  if(!pivot)return
  const transform=pivot.matrixWorld.clone().invert().multiply(mesh.matrixWorld)
  for(let i=0;i<pos.count;i++){
    point.fromBufferAttribute(pos,i).applyMatrix4(transform)
    const {x,y,z}=point
    const r=Math.hypot(y,z)/radius
    const v=.5+.24*x/.112+Math.sign(x)*Math.max(0,.965-r)*.68
    uv.setXY(i,Math.atan2(y,z)/(2*Math.PI)+.5,v)
  }
  geo.setAttribute('uv',uv)
}

// Small front-end fittings, sized against the individual bumper surfaces.
// A shared beveled primitive keeps the louvres and trim to three draw calls.
export function fascia(T,body,fastback,env){
  const graphite=new T.MeshStandardMaterial({color:0x101519,metalness:.3,roughness:.35,envMap:env})
  const chrome=new T.MeshStandardMaterial({color:0xb4bcc4,metalness:.85,roughness:.2,envMap:env,envMapIntensity:2.1})
  const running=new T.MeshBasicMaterial({color:0xc4e5ff})
  const batches=new Map()
  function panel(mat,x,y,z,w,h,d,angle=0,tilt=0){
    const o=new T.Object3D()
    o.scale.set(w,h,d)
    o.rotation.set(0,angle,tilt)
    o.position.set(x,y,z)
    o.updateMatrix()
    if(!batches.has(mat))batches.set(mat,[])
    batches.get(mat).push(o.matrix)
  }
  for(const s of [-1,1]){
    // Bumper corner recesses, vertical blades and LEDs.
    const x=fastback?.628:.682
    const y=fastback?.405:.479
    const width=fastback?.235:.14
    const angle=-s*(fastback?.105:.155)
    panel(graphite,x*s,y,-2.088,width,.172,.05,angle)
    panel(chrome,x*s,y-.067,-2.113,width-.015,.009,.013,angle)
    panel(running,x*s,y+.043,-2.115,width-.041,.018,.014,angle)
    for(let i=0;i<3;i++){
      panel(graphite,x*s,y-.043+.018*i,-2.116,width-.038,.008,.013,angle)
    }
    // A narrow DRL split from the main reflector.
    panel(graphite,.545*s,.688,-2.084,.239,.036,.025,-s*.146,s*.04)
    panel(running,.545*s,.688,-2.095,.208,.012,.014,-s*.146,s*.04)
    if(fastback){
      panel(graphite,.36*s,.314,-2.113,.333,.093,.037,-s*.07)
      panel(chrome,.36*s,.318,-2.134,.29,.008,.008,-s*.07)
    }
  }
  if(fastback){
    for(let i=0;i<5;i++){
      panel(chrome,0,.458+.034*i,-2.109,.783,.008,.013)
    }
    panel(chrome,0,.627,-2.121,.718,.012,.009)
  }
  const shape=new RoundedBoxGeometry(1,1,1,1,.159)
  for(const [mat,transforms] of batches){
    const batch=new T.InstancedMesh(shape,mat,transforms.length)
    transforms.forEach((m,i)=>batch.setMatrixAt(i,m))
    batch.receiveShadow=true
    body.add(batch)
  }
}
