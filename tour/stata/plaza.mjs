import {canopies} from '../canopies.mjs'
import {people} from '../people.mjs'

// Centres and radii of planting beds from viewer/campus/stata.mjs, in metres.
const beds=[
  [-31,-32.98,1.17],[-39.1,-29.2,1.13],[-49.4,-27.1,1.32],
  [-56.15,-22.2,1.03],[6.5,-39.7,1.46],[-5.8,-40.4,2.42],[-21.2,-40.7,2.29]
]
const levels=[[5.686,beds],[8.5,[[18.2,-27.9,1.54]]],
  [13.08,[[-5.2,3.21,1.19],[-4.5,-4.4,1.32],[-17.3,-6.4,1.08]]]]
export async function plant(T,model){
  // Branches and window recesses share one batch. Suppress only the old
  // narrow limbs with vertices inside the original crown volumes.
  const reveals=model.children.find(o=>o.material.name==='Window reveals')
  const pos=reveals.geometry.getAttribute('position'),kept=[]
  const trunks=levels.flatMap(([y,rows])=>rows.map(([x,z,r])=>[x,y,z,r]))
  for(let i=0;i<pos.count;i+=3){
    const nearTree=trunks.some(([x,y,z,r])=>{
      for(let j=i;j<i+3;j++){
        if(pos.getY(j)<y-.04||pos.getY(j)>y+r*3.25||
          Math.hypot(pos.getX(j)-x,pos.getZ(j)-z)>r*.75)return false
      }
      return true
    })
    if(!nearTree)kept.push(i,i+1,i+2)
  }
  reveals.geometry.setIndex(kept)
  for(const [height,trees] of levels){
    const grove=new T.Group()
    grove.position.y=height+.59
    await canopies(T,grove,trees.map(([x,z,r])=>[x,z,1.34*r]))
    grove.children.forEach((m,i)=>{
      m.name=['Stata branches','Stata foliage','Root contact'][i]
      if(i===1){
        m.material.color.setRGB(1.31,.90,.72)
        m.material.alphaTest=.315
        m.material.emissive.setHex(0x191604)
      }
    })
    model.add(grove)
  }
}
// Six-second trajectories on the level paved terrace. Keep the entry clear.
export const plazaCast=[
  [-15.6,-48.35,6.94,0,1.78,0x36516c,'bc'],
  [-16.2,-47.32,6.94,0,1.66,0xb54928,'lt'],
  [-19.27,-45.76,0,0,1.84,0x2c414f,'psm',.96],
  [-18.26,-45.12,0,0,1.68,0xdfbe92,'tm',-2.13],
  [-.13,-44.17,-7.42,0,1.67,0x97412e,'bh'],
  [-11.5,-50.41,-7.48,0,1.77,0x5d775e,'bp'],
  [-15.56,-37.78,0,6.67,1.64,0x34485d,'bl'],
  [-14.54,-38.06,0,6.67,1.83,0xc69354,'c'],
  [-25.56,-40.5,0,6.48,1.71,0xe1ccaf,'b'],
  [-8.3,-35.26,0,0,1.68,0x733229,'t',1.36],
  [-7.15,-35.18,0,0,1.74,0x485948,'bs',-1.66],
  [2.55,-39.34,0,-7.68,1.68,0xc6b29a,'s']
]
export async function visitors(T,scene){
  const crowd=new T.Group()
  crowd.position.y=5.686
  scene.add(crowd)
  const walk=await people(T,crowd,{cast:plazaCast,yaw:0})
  return {crowd,walk}
}

// Low warm path lamps on the planting beds. Their pools of light are baked
// into a shared falloff texture, keeping the real-time light count constant.
export function lamps(T,scene){
  const sites=[]
  for(const [x,z,r] of beds){
    for(const side of [-1,1]) sites.push([x+side*r*.66,z-r*.69])
  }
  const cylinder=new T.CylinderGeometry(.067,.081,.49,16)
  const light=new T.CylinderGeometry(.058,.059,.102,16)
  const warm=new T.MeshBasicMaterial({color:new T.Color(4.6,2.18,.49)})
  const bronze=new T.MeshStandardMaterial({color:0x2f2923,roughness:.44,metalness:.64})
  const n=sites.length
  const stem=new T.InstancedMesh(cylinder,bronze,n)
  const lamp=new T.InstancedMesh(light,warm,n)
  const cover=new T.InstancedMesh(cylinder,bronze,n)
  const falloff=new Uint8Array(64*64*4)
  for(let i=0;i<64*64;i++){
    const d=Math.hypot((i%64)-31.5,(i>>6)-31.5)/32
    falloff.set([255,255,255,Math.round(255*Math.max(0,1-d)**3)],i*4)
  }
  const map=new T.DataTexture(falloff,64,64)
  map.magFilter=T.LinearFilter;map.needsUpdate=true
  const glow=new T.MeshBasicMaterial({map,color:0xffa043,transparent:true,depthWrite:false,blending:T.AdditiveBlending})
  const halo=new T.InstancedMesh(new T.PlaneGeometry(1.68,1.68),glow,n)
  const pool=new T.InstancedMesh(new T.PlaneGeometry(5,5).rotateX(-Math.PI/2),glow,n)
  const m=new T.Matrix4()
  for(const [i,[x,z]] of sites.entries()){
    stem.setMatrixAt(i,m.makeTranslation(x,6.49,z))
    lamp.setMatrixAt(i,m.makeTranslation(x,6.784,z))
    cover.setMatrixAt(i,m.makeScale(1,.097,1).setPosition(x,6.855,z))
    halo.setMatrixAt(i,m.makeRotationY(Math.PI).setPosition(x,6.784,z-.077))
    pool.setMatrixAt(i,m.makeTranslation(x,5.699,z+.32))
  }
  scene.add(stem,lamp,cover,halo,pool)
}

// Illustrated entry details fitted to the model's glazed curtain-wall bays.
// Each pair of doors occupies two central bays of the original grid.
export function entries(T,scene){
  const bars=[],fittings=[]
  const box=(a,b,n)=>{
    const [x,z]=a,dx=b[0]-x,dz=b[1]-z,len=Math.hypot(dx,dz)
    const w=len/n, angle=Math.atan2(-dz,dx)
    const at=(arr,u,y,v,width,height,depth)=>{
      const m=new T.Matrix4().makeRotationY(angle)
      m.scale(new T.Vector3(width,height,depth))
      m.setPosition(x+dx*.5+(dx*u-dz*v)/len,5.72+y,z+dz*.5+(dz*u+dx*v)/len)
      arr.push(m)
    }
    for(const side of [-1,1]){
      at(bars,side*w,1.32,-.083,.103,2.65,.124)
      at(bars,side*.053,1.31,-.095,.062,2.64,.083)
      at(bars,side*.154,1.14,-.198,.033,.81,.038)
      for(const h of [.83,1.44])at(bars,side*.154,h,-.13,.03,.032,.16)
      at(bars,side*w*.5,.123,-.061,w-.063,.21,.052)
      at(bars,side*w*.5,1.1,-.061,w-.063,.044,.043)
      at(fittings,side*w*.43,2.62,-.38,.69*w,.048,.16)
    }
    at(bars,0,2.705,-.31,w*2+.4,.144,.66)
    at(fittings,0,2.69,-.65,w*2+.3,.034,.026)
    at(bars,0,.037,-.16,w*2+.22,.064,.33)
  }
  box([-11.95,-29.03],[-3.1,-32.89],6)
  box([-30.6,-26.05],[-22.1,-24.05],6)
  const unit=new T.BoxGeometry()
  for(const [parts,mat] of [
    [bars,new T.MeshStandardMaterial({color:0xa9a9a4,metalness:.67,roughness:.26})],
    [fittings,new T.MeshBasicMaterial({color:new T.Color(3.34,1.64,.6)})]
  ]){
    const obj=new T.InstancedMesh(unit,mat,parts.length)
    parts.forEach((m,i)=>obj.setMatrixAt(i,m))
    obj.receiveShadow=true
    scene.add(obj)
  }
}
