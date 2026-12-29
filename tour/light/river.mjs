import survey from './survey.json' with {type:'json'}
import {canopies} from '../canopies.mjs'

export async function surface(T,name,tint,repeat=1,strength=.8){
  const maps=await Promise.all(['diff','nor_gl','rough'].map(async s=>{
    const t=await new T.TextureLoader().loadAsync('./light/'+name+'_'+s+'.webp')
    t.wrapS=t.wrapT=T.RepeatWrapping
    t.repeat.set(repeat,repeat)
    t.anisotropy=8
    if(s==='diff')t.colorSpace=T.SRGBColorSpace
    return t
  }))
  const [map,normalMap,roughnessMap]=maps
  return new T.MeshStandardMaterial({map,normalMap,roughnessMap,color:tint,side:T.DoubleSide,
    normalScale:new T.Vector2(strength,strength)})
}

export async function create(T,renderer,offline=false){
  const {walls,wallCount,trees,ops,base}=survey
  const scene=new T.Scene(),camera=new T.PerspectiveCamera(40,1,.095,440)
  const sun=new T.DirectionalLight(0xffe4c6,3.1)
  sun.castShadow=true
  scene.add(sun,new T.HemisphereLight(0xabcaff,0xc2b99e,.42))
  const ft=.3048,house=new T.Group()
  house.scale.setScalar(ft)
  house.position.set(-26*ft,base*ft,0)
  scene.add(house)
  const V=(...a)=>new T.Vector3(...a)
  const [siding,roof,deck,soil]=await Promise.all([
    surface(T,'grey_roof_01',0xe0eaff,1,.64),surface(T,'grey_roof_01',0xafa697),
    surface(T,'weathered_planks',0xfff4e2),surface(T,'rocky_trail_02',0xb4b591)
  ])
  siding.color.multiplyScalar(3.4)
  siding.userData.albedo=0xa7b5c4
  roof.userData.albedo=0x695c50
  deck.color.multiplyScalar(3.3)
  deck.userData.albedo=0xa8a49b
  soil.userData.albedo=0x795c45
  const enamel=new T.MeshStandardMaterial({roughness:.58,side:T.DoubleSide})
  const glass=new T.MeshStandardMaterial({color:0x32434c,metalness:.73,roughness:.087,envMapIntensity:1.55})
  const polygons=new Map()
  function poly(points,m,color=0xffffff,tile=18){
    if(!polygons.has(m))polygons.set(m,{pos:[],uv:[],col:[]})
    const {pos,uv,col}=polygons.get(m),c=new T.Color(color)
    const [a,b,d]=points,n=b.clone().sub(a).cross(d.clone().sub(a)).normalize()
    const flat=Math.abs(n.y)>.43
    for(let i=2;i<points.length;i++)for(const p of [a,points[i-1],points[i]]){
      pos.push(p.x,p.y,p.z)
      uv.push((flat||Math.abs(n.z)>Math.abs(n.x)?p.x:p.z)/tile,(flat?-p.z:p.y)/tile)
      col.push(c.r,c.g,c.b)
    }
  }
  walls.forEach((pts,i)=>poly(pts.map(p=>V(...p)),i<wallCount?siding:roof,0xffffff,i<wallCount?12:23))
  const unit=new T.BoxGeometry(),pole=new T.CylinderGeometry(.5,.5,1,16),pane=new T.PlaneGeometry()
  const batches=new Map(),obj=new T.Object3D(),frame=new T.Matrix4()
  function part(geo,m,x,y,z,w,h,d,color,tilt=0,turn=0){
    obj.position.set(x,y+h/2,z)
    obj.rotation.set(0,turn,tilt)
    obj.scale.set(w,h,d)
    obj.updateMatrix()
    if(!batches.has(geo))batches.set(geo,new Map())
    const by=batches.get(geo)
    if(!by.has(m))by.set(m,[])
    by.get(m).push([obj.matrix.clone().premultiply(frame),new T.Color(color)])
  }
  function box(x,y,z,w,h,d,color,tilt,turn){
    if(w===182&&d===12){
      // Feet to UVs. Longitudinal joints are continuous across dock sections.
      const g=new T.BoxGeometry()
      const {position:p,uv}=g.attributes
      for(let i=0;i<p.count;i++)uv.setXY(i,p.getZ(i)*d/6.56,p.getX(i)*w/6.56+p.getY(i)*h/6.56)
      part(g,deck,x,y,z,w,h,d,0xffffff)
    }else part(unit,enamel,x,y,z,w,h,d,color,tilt,turn)
  }
  const commands={
    box,
    column:(x,y,z,d,h,c)=>part(pole,enamel,x,y,z,d,h,d,c),
    glass:(x,y,z,w,h,kind,seed,turn)=>part(pane,glass,x,y,z,w,h,1,0xffffff,0,turn),
    form:(pts,z,c)=>poly(pts.map(([x,y,u])=>V(x,y,u??z).applyMatrix4(frame)),enamel,c),
    sign(x,y,z,w,h,label,unused,color,turn,flip,roll){
      const canvas=document.createElement('canvas')
      canvas.height=128
      canvas.width=Math.ceil(128*w/h)
      const ctx=canvas.getContext('2d')
      ctx.font='bold 140px Georgia'
      ctx.fillStyle='white'
      ctx.textAlign='center'
      ctx.fillText(label,canvas.width/2,113,canvas.width)
      const m=new T.MeshStandardMaterial({map:new T.CanvasTexture(canvas),alphaTest:.45})
      part(pane,m,x,y,z,w,h,1,color,roll,turn)
    }
  }
  commands.object=commands.form
  for(const [X,Y,Z,yaw,list] of ops){
    frame.makeRotationY(yaw).setPosition(X,Y,Z)
    for(const [type,...args] of list)commands[type]?.(...args)
  }
  frame.identity()
  // Continue the shell below street grade down to the bank.
  box(26,-base-.6,-42,51.9,base+.6,62,0x605850)
  box(62,-base-.6,-47,19.6,base+.6,72,0x70655a)
  const edge=(z,h)=>[V(-730,h,z),V(730,h,z)]
  const levels=[[-660,0],[-65,0],[-2,-base],[5,-base-.2],[13,-base-5.8]]
  for(let j=1;j<levels.length;j++){
    poly([...edge(...levels[j-1]),...edge(...levels[j]).reverse()].reverse(),soil,0xffffff,7)
  }
  // Generalized far edge of the municipal water layer, in metres.
  for(let i=0;i<far.length-1;i++){
    const [x,z]=far[i],[u,v]=far[i+1]
    poly([[x,z],[u,v],[u,v+60],[x,z+60]].map(([a,b])=>V(a/ft+26,-base,b/ft)),enamel,0x504f38)
    poly([[x,z,0],[u,v,0],[u,v,-6],[x,z,-6]].map(([a,b,h])=>V(a/ft+26,h-base,b/ft)),enamel,0x4c4938)
  }
  for(const [m,{pos,uv,col}] of polygons){
    const g=new T.BufferGeometry()
    g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
    g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
    g.setAttribute('color',new T.Float32BufferAttribute(col,3))
    g.computeVertexNormals()
    const mat=m.clone()
    mat.vertexColors=true
    const mesh=new T.Mesh(g,mat)
    mesh.castShadow=mesh.receiveShadow=true
    house.add(mesh)
  }
  for(const [g,by] of batches)for(const [m,items] of by){
    const inst=new T.InstancedMesh(g,m,items.length)
    items.forEach(([matrix,c],i)=>{inst.setMatrixAt(i,matrix);inst.setColorAt(i,c)})
    inst.castShadow=inst.receiveShadow=true
    house.add(inst)
  }
  if(!offline)await shoreline(T,scene,trees)
  return {scene,camera}
}

const far=[[-285,156],[-143,123],[-120,116],[-75,119],[0,130],[90,138],[180,141],[231,135],[289,118],[397,53]]
async function shoreline(T,scene,trees){
  let seed=913
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
  const grove=new T.Group()
  scene.add(grove)
  const points=trees.map(([x,z,d])=>[(x-26)*.3048,z*.3048,2+d*.163])
  for(let i=-19;i<20;i++){
    const x=i*6+rand()*4
    if(x<-18||x>23)points.push([x,-1-rand()*12,4+rand()*5])
    points.push([x,-33-rand()*17,5+rand()*6])
  }
  for(let i=1;i<far.length;i++){
    const [x,z]=far[i-1],[u,v]=far[i]
    for(let a=x;a<u;a+=7.7)points.push([a,z+(a-x)*(v-z)/(u-x)+rand()*8,6+rand()*7])
  }
  for(let i=-26;i<27;i++){
    const x=i*5+rand()*4
    if(x<-17||x>18)points.push([x,-4-rand()*4,1.5+rand()*2.1])
  }
  await canopies(T,grove,points)
  // Dense understory in the gaps between trunks. Reuse the cutout twig atlas.
  const sprays=grove.children.find(o=>o.name.includes('leaf sprays'))
  const leaves=new T.InstancedMesh(new T.PlaneGeometry(),new T.MeshLambertMaterial({
    map:sprays.material.map,alphaTest:.42,side:T.DoubleSide,emissive:0x0b1004
  }),18500)
  const twig=new T.Object3D()
  for(let j=0;j<leaves.count;j++){
    const farSide=j<6000
    const f=j%380,x=(f*17%379-189)*(farSide?1.51:.53)
    const scale=farSide?4:1
    let z=farSide?134+Math.sin(x*.014)*10:-4
    if(!farSide&&Math.abs(x)<21)z=-34
    const size=.9+rand()*1.16
    const h=(.5+Math.sin(f*17)*.31+rand()*1.85)*scale
    twig.position.set(x+rand()*scale*2,h+(z===-34?1.3:0),z-rand()*scale*3)
    twig.rotation.set(.58-rand()*1.1,rand()*Math.PI*2,rand()*6.28)
    twig.scale.setScalar(scale*size)
    twig.updateMatrix()
    leaves.setMatrixAt(j,twig.matrix)
    leaves.setColorAt(j,new T.Color(rand()<.27?0x9b892d:0x677337).multiplyScalar(.39+rand()*.64))
  }
  leaves.receiveShadow=leaves.castShadow=true
  scene.add(leaves)
  const stone=new T.InstancedMesh(new T.IcosahedronGeometry(1,1),new T.MeshStandardMaterial({roughness:.94,flatShading:true}),5400)
  const dummy=new T.Object3D()
  for(let i=0;i<stone.count;i++){
    const x=(rand()-.5)*127,z=1.45+rand()*2.48
    dummy.position.set(x,-.05-(z-1.5)*.705,z)
    dummy.rotation.set(rand(),rand()*6,rand())
    const r=.047+rand()**2*.23
    dummy.scale.set(r*1.5,r*.7,r)
    dummy.updateMatrix()
    stone.setMatrixAt(i,dummy.matrix)
    stone.setColorAt(i,new T.Color(0x8b8274).multiplyScalar(.19+rand()*.76))
  }
  stone.castShadow=stone.receiveShadow=true
  scene.add(stone)
  const verts=[],colors=[]
  for(let i=0;i<27000;i++){
    const x=(rand()-.5)*120,z=rand()*2.5
    if(x>-14&&x<19)continue
    const y=-.04-Math.max(0,z-1.48)*.72
    const h=.05+rand()**2*.63,w=.009+rand()*.018
    verts.push(x-w,y,z,x+w,y,z,x+h*(rand()-.35),y+h,z+rand()*.16)
    const tint=rand()*.8+.2
    colors.push(.031,.035,.008,.031,.035,.008,.34*tint,.38*tint,.068*tint)
  }
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(verts,3))
  g.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  g.computeVertexNormals()
  const reeds=new T.Mesh(g,new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}))
  reeds.receiveShadow=true
  scene.add(reeds)
}
