// Open touring car in the 1916 scene. The wheelbase, track and tyre diameters
// follow journey/central/motorcar.mjs. Panel profiles and fittings are estimates.
// The car faces +X in the local Mass Ave frame. All dimensions are in metres.
import {contact} from '../../journey/central/contact.mjs'
import {mergeGeometries} from '../../viewer/node_modules/three/examples/jsm/utils/BufferGeometryUtils.js'
import {RoundedBoxGeometry} from '../../viewer/node_modules/three/examples/jsm/geometries/RoundedBoxGeometry.js'

export function touring(T,vehicles){
  const street=new T.Group(),body=new T.Group()
  street.rotation.y=-.68
  body.name='1916 touring car'
  body.position.set(5,-.109,5.5)
  vehicles.add(street)
  const patches=[[5,-.11,5.5,4.57,2.11,0,.75]]
  for(const x of [1.278,-1.262])for(const z of [-.711,.711])
    patches.push([5+x,-.11,5.5+z,.62,.34,0,.94])
  contact(T,street,patches,{renderOrder:1})
  street.add(body)
  const v=(...xyz)=>new T.Vector3(...xyz)
  const steel=(color,metalness,roughness)=>new T.MeshStandardMaterial({color,metalness,roughness,side:T.DoubleSide})
  const enamel=new T.MeshPhysicalMaterial({color:0x151b20,metalness:.39,roughness:.22,
    clearcoat:.94,clearcoatRoughness:.16,side:T.DoubleSide,envMapIntensity:1.48})
  const chassis=steel(0x232325,.59,.43)
  const brass=steel(0xe4aa4a,.74,.21)
  const rolled=steel(0x797574,.8,.31)
  const leather=steel(0x381e18,.06,.49)
  const hood=steel(0x282128,.03,.72)
  const ash=steel(0x492c1e,.11,.43)
  const black=steel(0x0a0b0e,.04,.73)
  const tyre=steel(0x8d8374,.02,.76)
  const glass=new T.MeshPhysicalMaterial({color:0xbcddef,roughness:.08,metalness:.26,
    transparent:true,opacity:.26,depthWrite:false,side:T.DoubleSide,envMapIntensity:2.7})
  const lamp=new T.MeshBasicMaterial({color:new T.Color(4,2.84,.93)})
  const rear=new T.MeshBasicMaterial({color:0xc92a14})
  const byMaterial=new Map()
  function add(mat,g,x=0,y=0,z=0){
    if(g.index)g=g.toNonIndexed()
    g.deleteAttribute('uv')
    g.translate(x,y,z)
    if(!byMaterial.has(mat))byMaterial.set(mat,[])
    byMaterial.get(mat).push(g)
  }
  function block(m,x,y,z,w,h,d,r=0,tip=0){
    const g=r?new RoundedBoxGeometry(w,h,d,2,r):new T.BoxGeometry(w,h,d)
    add(m,g.rotateZ(tip),x,y,z)
  }
  function rod(m,a,b,r,end=r,n=10){
    const dir=v().subVectors(b,a)
    const g=new T.CylinderGeometry(end,r,dir.length(),n)
    g.applyQuaternion(new T.Quaternion().setFromUnitVectors(v(0,1,0),dir.normalize()))
    add(m,g,...a.clone().lerp(b,.5).toArray())
  }
  function tube(m,pts,r,n=16){
    const curve=new T.CatmullRomCurve3(pts.map(p=>v(...p)))
    add(m,new T.TubeGeometry(curve,n,r,7,false))
  }
  function ring(m,x,y,z,r,t,normal=[0,0,1],n=48){
    const g=new T.TorusGeometry(r,t,10,n)
    g.applyQuaternion(new T.Quaternion().setFromUnitVectors(v(0,0,1),v(...normal).normalize()))
    add(m,g,x,y,z)
  }
  function mudguard(x,z,front){
    const s=front?1:-1, outer=Math.sign(z)
    const path=[[x-s*.529,.452],[x-s*.413,.595],[x-s*.336,.695]]
    for(let j=0;j<=21;j++){
      const a=2.32-(2.32-(front ? .17 : .04))*j/21
      path.push([x+s*.448*Math.cos(a),.381+.448*Math.sin(a)])
    }
    const points=[],indices=[]
    for(let i=0;i<path.length;i++){
      const [u,y]=path[i],k=points.length/3
      for(const [offset,drop] of [[-.1,-.028],[-.096,-.004],[0,0],[.096,-.004],[.1,-.031]])
        points.push(u,y+drop,z+outer*offset)
      if(i>0)for(let j=k;j<k+4;j++)indices.push(j-5,j-4,j,j,j-4,j+1)
    }
    const g=new T.BufferGeometry()
    g.setAttribute('position',new T.Float32BufferAttribute(points,3))
    g.setIndex(indices)
    g.computeVertexNormals()
    add(enamel,g)
    tube(enamel,path.map(([u,y])=>[u,y-.022,z+outer*.101]),.009,38)
  }
  for(const axle of [1.278,-1.262]){
    rod(chassis,v(axle,.381,-.704),v(axle,.381,.704),.032)
    for(const side of [-1,1]){
      const z=side*.711,front=axle>0, t=front ? .0381 : .04445
      const center=v(axle,.381,z)
      const zw=d=>center.clone().add(v(0,0,d*side))
      ring(tyre,axle,.381,z,.381-t,t,[0,0,1],64)
      ring(rolled,axle,.381,z,.297,.012)
      ring(ash,axle,.381,z,.283,.018)
      ring(black,axle,.381,z+side*t*.63,.311,.006)
      for(let i=0;i<12;i++){
        const a=i*Math.PI/6, d=v(Math.cos(a),Math.sin(a),0)
        rod(ash,center.clone().addScaledVector(d,.042),center.clone().addScaledVector(d,.286),.024,.013)
        if(i%2===0){
          const offset=d.clone().multiplyScalar(.057)
          rod(brass,zw(.042).add(offset),zw(.057).add(offset),.008)
        }
      }
      rod(chassis,zw(-.061),zw(.051),.078,.072,24)
      rod(brass,zw(.052),zw(.083),.046,.034,18)
      mudguard(axle,z,front)
    }
  }
  // Pressed side panels, cowl, dashboard and seats.
  block(chassis,-.06,.485,0,2.98,.1,.79,.023)
  block(enamel,-.333,.593,0,2.01,.18,1.014,.076)
  block(enamel,-1.256,.844,0,.174,.552,1.04,.079)
  block(enamel,.606,.826,0,.289,.59,1.034,.069)
  block(ash,.458,.898,0,.043,.374,.888,.02)
  for(const side of [-1,1]){
    block(chassis,.008,.43,side*.705,1.658,.037,.25,.015)
    block(enamel,.008,.495,side*.563,1.64,.121,.169,.021)
    for(let k=0;k<5;k++)block(black,0,.452,side*(.635+.037*k),1.492,.009,.018)
    block(enamel,-.336,.842,side*.491,1.9,.537,.076,.037)
    block(leather,-.331,1.108,side*.498,1.913,.053,.079,.023)
    for(const [start,end] of [[-1.02,-.43],[-.14,.404]]){
      const z=side*.532
      tube(black,[[start,1.087,z],[start+.013,.785,z],[start+.066,.608,z],
        [end-.084,.602,z],[end-.016,.69,z],[end,1.086,z]],.007)
      rod(rolled,v(end-.17,1.027,z+side*.018),v(end-.064,1.027,z+side*.018),.012)
    }
    for(const k of [-.414,.435])block(brass,k,.885,side*.529,.014,.051,.011)
    // The hood folds behind the back bench.
    rod(enamel,v(-1.151,1.028,side*.532),v(-1.465,1.309,side*.532),.016)
    rod(enamel,v(-1.375,1.188,side*.526),v(-1.482,1.33,side*.526),.012)
  }
  for(const x of [-.82,.05]){
    block(leather,x,.718,0,.441,.177,.88,.072)
    block(leather,x-.248,1.004,0,.127,.473,.906,.059,.139)
    for(let k=0;k<9;k++)block(leather,x-.194,1.027,-.39+.0975*k,.057,.385,.101,.027,.139)
    rod(leather,v(x-.279,1.217,-.426),v(x-.279,1.217,.426),.05,.05,18)
  }
  for(let i=0;i<4;i++){
    const y=1.19+i*.042
    block(hood,-1.408-.009*i,y,0,.252,.072,1.038,.033)
  }
  for(const side of [-1,1])block(leather,-1.41,1.266,side*.344,.293,.196,.034,.017)
  // Two glass windscreen panes and their brass hardware.
  for(const side of [-1,1]){
    rod(enamel,v(.626,1.06,side*.483),v(.626,1.724,side*.483),.018)
    rod(brass,v(.607,1.404,side*.482),v(.655,1.404,side*.482),.026)
    rod(chassis,v(.66,1.14,side*.454),v(.66,1.38,side*.454),.009)
  }
  for(const y of [1.114,1.408,1.705])block(enamel,.629,y,0,.031,.021,.963)
  for(const y of [1.257,1.56])add(glass,new T.PlaneGeometry(.93,.276).rotateY(Math.PI*.5),.627,y,0)
  rod(rolled,v(.52,.744,-.253),v(.238,1.197,-.253),.021)
  ring(ash,.238,1.197,-.253,.18,.012,[-.52,.85,0])
  for(const dir of [v(.85,.52,0),v(0,0,1)]){
    const c=v(.238,1.197,-.253)
    rod(chassis,c.clone().addScaledVector(dir,.179),c.clone().addScaledVector(dir,-.179),.008)
  }
  // Louvered engine covers and radiator. Only the lip, tank and fittings are brass.
  block(enamel,1.067,.82,0,.824,.456,.622,.078)
  rod(enamel,v(.716,1.048,0),v(1.451,1.048,0),.008)
  for(const side of [-1,1]){
    for(let i=0;i<10;i++){
      const x=.88+.043*i
      block(black,x,.806,side*.313,.021,.179,.012)
      rod(chassis,v(x+.01,.704,side*.326),v(x+.01,.907,side*.326),.007)
    }
  }
  block(brass,1.459,.821,0,.118,.55,.576,.05)
  block(black,1.519,.803,0,.039,.455,.492,.019)
  for(let i=-14;i<15;i++)block(chassis,1.54,.803,.016*i,.007,.416,.006)
  rod(brass,v(1.457,1.056,0),v(1.457,1.151,0),.036)
  rod(brass,v(1.457,1.137,0),v(1.457,1.163,0),.052)
  tube(rolled,[[1.481,.503,0],[1.579,.503,0],[1.601,.389,0],[1.684,.389,0]],.014)
  const flareMap=lampMap(T)
  function glow(x,y,z,size){
    const halo=new T.Sprite(new T.SpriteMaterial({map:flareMap,depthWrite:false,
      blending:T.AdditiveBlending,transparent:true,color:0xffbd6d}))
    halo.scale.setScalar(size)
    halo.position.set(x,y,z)
    body.add(halo)
  }
  for(const side of [-1,1]){
    const z=side*.407
    rod(chassis,v(1.55,.556,z),v(1.55,.966,z),.023)
    rod(enamel,v(1.449,.95,z),v(1.69,.95,z),.084,.122,28)
    ring(chassis,1.69,.95,z,.11,.015,[1,0,0])
    rod(lamp,v(1.695,.95,z),v(1.705,.95,z),.097,.099,28)
    glow(1.721,.95,z,1.13)
    rod(enamel,v(.736,.91,side*.52),v(.736,1.078,side*.52),.057,.065,16)
    rod(lamp,v(.784,.99,side*.52),v(.804,.99,side*.52),.043)
    glow(.818,.99,side*.52,.55)
  }
  rod(rear,v(-1.471,.889,-.541),v(-1.449,.889,-.541),.053)
  const pool=new T.PointLight(0xffb864,5.4,4.8,1.7)
  pool.position.set(2.28,.726,0)
  body.add(pool)
  for(const [mat,parts] of byMaterial){
    const mesh=new T.Mesh(mergeGeometries(parts),mat)
    mesh.receiveShadow=true
    body.add(mesh)
  }
}

function lampMap(T){
  const d=new Uint8Array(64*64*4)
  for(let i=0;i<4096;i++){
    const r=Math.hypot((i%64)-31.5,(i>>6)-31.5)/32
    d.set([255,255,255,Math.round(255*Math.max(0,1-r)**3)],4*i)
  }
  const tex=new T.DataTexture(d,64,64)
  tex.magFilter=T.LinearFilter;tex.needsUpdate=true
  return tex
}
