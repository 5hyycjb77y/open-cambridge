// Two commuters. Crank travel follows road distance and determines the
// pedal and shoe positions. Solve both knees in the plane of the bicycle.
import {tailoring,portraitDetail} from '../people/tailoring.mjs'

export function riders(T,group,contact) {
  const pi=Math.PI,tau=2*pi,v=(...a)=>new T.Vector3(...a)
  const rigs=new T.Group(), parts=new Map(), updates=[]
  function loft(rings,n=12){
    const pos=[],ix=[]
    for(const [y,w,d,z=0] of rings){
      const start=pos.length/3
      for(let j=0;j<n;j++){
        pos.push(w*Math.sin(tau*j/n),y,z+d*Math.cos(tau*j/n))
        const a=start+j,b=start+(j+1)%n
        if(start)ix.push(a-n,b-n,a,a,b-n,b)
      }
    }
    const g=new T.BufferGeometry()
    g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
    g.setIndex(ix);g.computeVertexNormals()
    return g
  }
  const cloth=tailoring(T,loft)
  const oval=new T.SphereGeometry(1,16,12),cylinder=new T.CylinderGeometry(1,1,1,12)
  const ring=(r,t)=>new T.TorusGeometry(r,t,8,64).rotateY(pi/2)
  const tire=ring(.337,.021),rim=ring(.309,.008),reflector=ring(.324,.003)
  const gear=ring(.084,.008),square=new T.BoxGeometry(),plane=new T.PlaneGeometry()
  const up=v(0,1,0), black=0x171b20,gray=0x777b80,cream=0xf2eada
  const matte=new T.MeshStandardMaterial({roughness:.74})
  const fabric=new T.MeshStandardMaterial({vertexColors:true,roughness:.83})
  const metal=new T.MeshStandardMaterial({roughness:.25,metalness:.56})
  const lit=new T.MeshBasicMaterial()
  function joint(p,x=0,y=0,z=0){
    const o=new T.Object3D()
    o.position.set(x,y,z);p.add(o)
    return o
  }
  function piece(p,geo,color,x=0,y=0,z=0,w=1,h=1,d=1,mat=geo.hasAttribute('color')?fabric:matte){
    const o=joint(p,x,y,z)
    o.scale.set(w,h,d)
    const key=geo.id+'-'+mat.id
    if(!parts.has(key))parts.set(key,{geo,mat,items:[]})
    parts.get(key).items.push([o,color])
    return o
  }
  function bar(p,c,r,a,b,m=metal){
    const d=v(...b).sub(v(...a)),mid=v(...a).addScaledVector(d,.5)
    const part=piece(p,cylinder,c,mid.x,mid.y,mid.z,r,d.length(),r,m)
    part.quaternion.setFromUnitVectors(up,d.normalize())
    return part
  }
  const ball=(p,...a)=>piece(p,oval,...a)
  const box=(p,...a)=>piece(p,square,...a)
  function commuter(x,start,distance,paint,coat,helmet,i) {
    const root=joint(rigs), bike=joint(root)
    root.rotation.y=distance<0?pi:0
    const skin=i?0x9f6745:0xc08056,hair=i?0x211813:0x4f3023,jeans=i?0x352b2c:0x232e43
    const wheels=[]
    for(const z of [-.53,.53]){
      const wheel=joint(bike,0,.358,z)
      wheels.push(wheel)
      piece(wheel,tire,black)
      piece(wheel,rim,0xc9cbc8,0,0,0,1,1,1,metal)
      piece(wheel,reflector,0xb5aea1)
      bar(wheel,gray,.025,[-.084,0,0],[.084,0,0])
      for(let j=0;j<24;j++){
        const a=j*tau/24
        bar(wheel,0x888982,.0018,[j%2?.034:-.034,0,0],[0,.309*Math.sin(a),.309*Math.cos(a)])
      }
      for(const y of [-.245,.245])box(wheel,0xffaa3e,0,y,0,.01,.024,.072)
      piece(bike,plane,0xffffff,0,.016,z,.37,.59,1,contact).rotation.x=-pi/2
    }
    piece(bike,plane,0xffffff,0,.015,0,1.12,2.83,1,contact).rotation.x=-pi/2
    const crank=joint(bike,0,.302,-.046)
    piece(crank,gear,gray,-.075)
    for(const side of [-1,1]){
      const sx=side*.061
      bar(bike,paint,.015,[sx,.358,-.53],[sx,.302,-.046])
      bar(bike,paint,.014,[sx,.358,-.53],[0,.81,-.188])
      bar(bike,paint,.018,[sx,.358,.53],[0,.839,.368])
      bar(bike,black,.005,[-.075,.358+side*.038,-.53],[-.075,.302+side*.083,-.046])
      bar(bike,gray,.011,[0,1.028,.414],[side*.24,1.069,.411])
      bar(bike,black,.019,[side*.18,1.069,.411],[side*.31,1.069,.411])
      bar(crank,0xb8b7ad,.013,[side*.075,0,0],[side*.075,side*.167,0])
      bar(crank,gray,.01,[side*.075,side*.167,0],[side*.145,side*.167,0])
      // Rear carrier braces and pannier supports
      bar(bike,gray,.007,[sx,.36,-.53],[sx,.752,-.644])
      bar(bike,gray,.007,[sx,.36,-.53],[sx,.752,-.433])
    }
    box(bike,black,0,.757,-.533,.154,.021,.414)
    box(bike,0xff220d,0,.736,-.75,.091,.042,.024,lit)
    bar(bike,gray,.016,[0,.765,-.18],[0,.93,-.225])
    bar(bike,paint,.027,[0,.302,-.046],[0,.849,-.199])
    bar(bike,paint,.032,[0,.302,-.046],[0,.79,.389])
    bar(bike,paint,.024,[0,.807,-.188],[0,.862,.364])
    bar(bike,paint,.027,[0,.753,.396],[0,.931,.344])
    bar(bike,black,.018,[0,.908,.353],[0,1.027,.325])
    bar(bike,black,.016,[0,1.027,.325],[0,1.03,.422])
    ball(bike,black,0,.931,-.208,.094,.038,.151)
    // Commuter in a lightly tailored jacket, with a vented helmet and pack.
    const upper=joint(bike,0,1.028,-.202)
    upper.rotation.x=.51
    ball(upper,jeans,0,-.004,0,.163,.106,.127)
    piece(upper,cloth.jacket,coat,0,.023,0,.93,.94,1)
    box(upper,0x36332e,0,.275,.135,.012,.461,.012)
    ball(upper,skin,0,.575,.011,.064,.096,.064)
    const neck=joint(upper,0,.659,.026)
    neck.rotation.x=-.448
    piece(neck,cloth.portrait,skin)
    portraitDetail({ball,neck,skin,hair,i,style:'',shade:(c,f)=>new T.Color(c).multiplyScalar(f).getHex()})
    ball(neck,hair,0,.018,-.05,.091,.109,.082)
    ball(neck,black,0,.071,-.011,.111,.079,.148)
    ball(neck,helmet,0,.084,-.015,.114,.082,.148)
    ball(neck,helmet,0,.047,.112,.103,.012,.058)
    for(const s of [-1,1]){
      bar(neck,black,.005,[s*.09,.042,-.055],[s*.052,-.079,.035],matte)
      bar(neck,black,.005,[s*.085,.041,.066],[s*.052,-.079,.035],matte)
      for(const y of [.038,.073])ball(neck,black,y*s,.167-y*.39,-.018,.011,.013,.073)
      bar(bike,coat,.066,[s*.182,1.45,.031],[s*.238,1.212,.176],matte)
      ball(bike,coat,s*.182,1.45,.031,.07,.079,.071)
      const fore=piece(bike,cloth.sleeve,coat,s*.238,1.212,.176)
      fore.rotation.x=-1.05
      ball(bike,skin,s*.244,1.077,.411,.046,.049,.056)
      bar(upper,black,.017,[s*.142,.531,-.053],[s*.154,.244,.029],matte)
    }
    if(!i){
      const pack=0x193842
      ball(upper,pack,0,.302,-.172,.162,.241,.105)
      ball(upper,0x28505d,0,.234,-.226,.141,.142,.073)
      for(const s of [-1,1])bar(upper,0x111f28,.01,[s*.092,.468,-.229],[s*.103,.112,-.236],matte)
      box(upper,cream,0,.22,-.295,.148,.019,.006)
      box(upper,0x643b1f,0,.387,-.268,.045,.045,.006).rotation.z=.785
    }
    const legs=[]
    for(const s of [-1,1]){
      const x=s*.107
      const thigh=piece(bike,cloth.upper,jeans,x,1.028,-.202)
      const shin=piece(bike,cloth.lower,jeans,x)
      const boot=joint(bike,x)
      piece(boot,cloth.boot,0x392720)
      piece(boot,cloth.sole,cream)
      box(boot,black,0,-.097,.074,.108,.018,.092)
      legs.push(a=>{
        const y=.302+s*.167*Math.cos(a)+.097,z=-.046+s*.167*Math.sin(a)-.074
        const drop=1.028-y, forward=z+.202, d=Math.hypot(drop,forward)
        const hip=Math.atan2(forward,drop)+Math.acos((d*d+.43**2-.40**2)/(2*d*.43))
        const ky=1.028-.43*Math.cos(hip),kz=-.202+.43*Math.sin(hip)
        thigh.rotation.x=-hip
        shin.position.set(x,ky,kz);shin.rotation.x=-Math.atan2(z-kz,ky-y)
        boot.position.set(x,y,z)
      })
    }
    updates.push(t=>{
      const distanceTravelled=distance*t
      const a=Math.abs(distanceTravelled)*tau/4.08+i
      root.position.set(x+.075*Math.sin(a*.45),0,start+distanceTravelled)
      bike.rotation.z=.021*Math.sin(a)
      neck.rotation.y=.063*Math.sin(a*.5)
      crank.rotation.x=a
      for(const wheel of wheels)wheel.rotation.x=Math.abs(distanceTravelled)/.358
      for(const leg of legs)leg(a)
    })
  }
  commuter(5.93,6.05,-21.9,0x54b4be,0xb94721,0xf6ead6,0)
  commuter(-5.91,-23.1,25,0xc64826,0x2d5773,0xe5b958,1)
  const render=[]
  for(const {geo,mat,items} of parts.values()){
    const batch=new T.InstancedMesh(geo,mat,items.length)
    batch.frustumCulled=false;batch.receiveShadow=mat!==contact
    batch.instanceMatrix.setUsage(T.DynamicDrawUsage)
    items.forEach(([,color],i)=>batch.setColorAt(i,new T.Color(color)))
    group.add(batch)
    render.push(()=>{
      items.forEach(([part],i)=>batch.setMatrixAt(i,part.matrixWorld))
      batch.instanceMatrix.needsUpdate=true
    })
  }
  return t=>{
    for(const update of updates)update(t)
    rigs.updateMatrixWorld()
    for(const draw of render)draw()
  }
}
