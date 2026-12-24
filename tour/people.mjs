// Original, illustrative pedestrian animation for Central Square. All lengths in metres.
// Coordinates below use the same Mass Ave frame as the cars. They are independent
// of the city data. No third party character meshes, animations or textures.
import {wardrobe,outfit} from './then/walk.mjs'
import { tailoring, portraitDetail } from './people/tailoring.mjs'
import { cast as centralCast } from './people/cast.mjs'

export async function people(T, container,{cast=centralCast,yaw=-.68,period=false}={}) {
  const tau = Math.PI * 2
  const street = new T.Group()
  street.name = 'Pedestrians'
  street.rotation.y = yaw
  container.add(street)
  const rigs = new T.Group(), batches = new Map(), actions = []
  // Each profile is an elliptic cross-section [height, half width, half depth, forward offset].
  function loft(rings, n=12) {
    const v=[], idx=[]
    for (const [y,w,d,z=0] of rings) {
      const start=v.length/3
      for (let i=0;i<n;i++) {
        const a=tau*i/n
        v.push(w*Math.sin(a),y,d*Math.cos(a)+z)
        if (start) {
          const j=start+i,k=start+(i+1)%n
          idx.push(j-n,k-n,j,j,k-n,k)
        }
      }
    }
    const geo=new T.BufferGeometry()
    geo.setAttribute('position',new T.Float32BufferAttribute(v,3))
    geo.setIndex(idx)
    geo.computeVertexNormals()
    return geo
  }
  const detail=tailoring(T,loft)
  const garments=period?wardrobe(loft):null
  const shadeColor=(color,a)=>new T.Color(color).multiplyScalar(a).getHex()
  const oval=new T.SphereGeometry(1,10,7)
  const head=loft([[-.114,.024,.025,.036],[-.098,.055,.071,.021],[-.052,.077,.093,.009],[.015,.082,.101],[.079,.076,.087],[.108,.056,.058],[.126,.001,.001]])
  const trunk=loft([[-.077,.002,.002],[-.073,.182,.138],[-.054,.189,.14],[.063,.177,.129],[.198,.163,.124],[.356,.186,.135,.012],[.456,.214,.129],[.522,.209,.108,-.01],[.562,.118,.081],[.59,.061,.065]])
  const thigh=loft([[-.475,.01,.01],[-.434,.063,.067],[-.374,.066,.072,.007],[-.28,.072,.08],[-.123,.092,.107],[0,.096,.11],[.055,.077,.084],[.082,.001,.001]],10)
  const shin=loft([[-.392,.001,.001],[-.39,.054,.062],[-.347,.051,.051],[-.307,.046,.05],[-.175,.063,.073,-.012],[-.096,.065,.072,-.012],[-.05,.059,.066],[.01,.065,.067],[.04,.001,.001]],10)
  const arm=loft([[-.343,.012,.012],[-.32,.051,.055],[-.254,.05,.056],[-.125,.06,.068],[.002,.065,.071],[.052,.045,.05],[.069,.001,.001]],10)
  const sleeve=loft([[-.273,.001,.001],[-.272,.039,.043],[-.231,.045,.051],[-.175,.049,.054],[-.074,.055,.061],[.016,.052,.056],[.041,.001,.001]],10)
  const cup=loft([[-.07,.001,.001],[-.069,.03,.03],[.068,.043,.043],[.069,.001,.001]])
  const cube=new T.BoxGeometry()
  const cloth=new T.MeshStandardMaterial({roughness:.83})
  const tailoredFabric=new T.MeshStandardMaterial({roughness:.79,vertexColors:true})
  // The film caches its directional shadow map. Project a soft moving foot shadow
  // onto the pavement independently, avoiding frozen silhouettes on the road.
  const mask=new Uint8Array(32*32*4)
  for(let i=0;i<1024;i++) {
    const r=Math.hypot((i%32-15.5)/16,((i>>5)-15.5)/16)
    mask.set([255,255,255,Math.round(180*Math.max(0,1-r*r)**2)],4*i)
  }
  const map=new T.DataTexture(mask,32,32)
  map.magFilter=T.LinearFilter;map.needsUpdate=true
  const shade=new T.MeshBasicMaterial({map,transparent:true,depthWrite:false,color:0x362e36})
  const ground=new T.PlaneGeometry().rotateX(-Math.PI/2)
  function joint(parent,x=0,y=0,z=0) {
    const o=new T.Object3D()
    o.position.set(x,y,z);parent.add(o)
    return o
  }
  function piece(parent,shape,col,x=0,y=0,z=0,w=1,h=1,d=1) {
    const o=joint(parent,x,y,z)
    o.scale.set(w,h,d)
    if(!batches.has(shape)) batches.set(shape,[])
    batches.get(shape).push([o,col])
    return o
  }
  const sneakers=[0xe7dec9,0x24232a,0x452d22,0xe3dad1,0x312f34]
  const skins=[0xb57650,0xe2ae87,0x754128,0xc48a60,0xe5b494,0x925434,0x542c20]
  const hairs=[0x241712,0x31201a,0x161213,0x9d6736,0xc1aaa0,0x35251e,0x17151a]
  const pants=[0x202a36,0x374961,0x373234,0x22222a,0x856c4c,0x203548,0x443c39]
  cast.forEach(([x,z,dx,dz,h,coat,style,yaw=0,level=0],i)=>{
    const root=joint(rigs,x,0,z)
    const distance=Math.hypot(dx,dz)
    root.rotation.y=distance?Math.atan2(dx,dz):yaw
    const scale=h/1.758
    root.scale.setScalar(scale)
    const pelvis=joint(root),torso=joint(pelvis),neck=joint(torso,0,.687,.028)
    const near=i<5
    const hair=near?[0x211514,0x693d29,0x3a251c,0x201418,0x413731][i]:hairs[(i*3)%7]
    const skin=near?[0x91553c,0xd09b73,0xb67c53,0xe1a67f,0x9a5436][i]:skins[(i*5)%7]
    const leg=period ? (i%2?0x352f2a:0x29282b) : near?[0x212b3d,0x393435,0x4e4339,0x1b2637,0x23262f][i]:pants[(i*4)%7]
    const width=[1,.88,1.1,.96,1.03,.91][i%6], slim=width<1
    const long=style.includes('l'),quilted=style.includes('p')
    const puff=quilted?1.055:1
    const shade=a=>shadeColor(coat,a)
    const bag=style.includes('b'), scarf=style.includes('s')
    const ball=(...a)=>piece(a[0],oval,...a.slice(1))
    ball(pelvis,leg,0,.022,0,.165*width,.114,.114)
    const top=long?detail.coat:near?(quilted?detail.parka:detail.jacket):trunk
    const jacket=piece(torso,top,coat,0,.004,0,width*puff,1,puff)
    ball(torso,skin,0,.573,.012,.054,.113,.057)
    ball(torso,coat,0,.54,-.048,.121,.064,.104)
    if(!period)piece(torso,cube,style.includes('l')?0x2b2824:0xb8ae9f,0,.28,.142*puff,.009,.483,.009)
    if(near){
      // Lapels, inset pockets, collar and conspicuous changes of value at seams.
      const wool=long?0x3b2922:quilted?0x172531:0x2a2c30
      ball(torso,wool,0,.523,.096,.078,.06,.041)
      for(const side of [-1,1]){
        ball(torso,shade(.73),side*.094,.439,.119,.031,.122,.014).rotation.z=-side*.37
        ball(torso,shade(1.27),side*.101,.502,.115,.034,.071,.019).rotation.z=-side*.31
        const pocket=piece(torso,cube,shade(.56),side*.141,.081,.091,.017,.135,.023)
        pocket.rotation.z=-side*.33
        pocket.rotation.y=side*.74
        if(long){
          for(let k=0;k<4;k++)ball(torso,0x3a2818,side*.043,.33-.083*k,.143,.009,.009,.006)
        }
      }
      if(long)ball(torso,shade(.62),0,.175,0,.155,.023,.134)
      if(i===3&&!period){
        const strap=piece(torso,cube,0x453027,.004,.262,.146,.029,.712,.018)
        strap.rotation.z=.485
        ball(torso,0x563021,.18,-.043,.028,.067,.123,.152)
        ball(torso,0x7e4730,.205,-.029,.027,.054,.08,.134)
        ball(torso,0xcb9c62,.263,-.033,.028,.007,.016,.023)
      }
    }
    if (scarf){
      const color=i%2?0xd3af7c:0x922c20
      if(near){
        for(let j=0;j<4;j++){
          const wrap=ball(torso,shadeColor(color,.76+j*.092),0,.526+.018*j,.021,.142,.033,.128)
          wrap.rotation.z=.136*Math.sin(j*1.34)
        }
      }
      ball(torso,color,0,.569,.011,.126,.066,.122)
      piece(torso,cube,color,.051,.424,.148*puff,.075,.245,.026).rotation.z=.1
    }
    if(bag){
      const col=i===0?0x242c2e:i%3?0x24303d:0x805035
      ball(torso,col,0,.291,-.177,.167,.235,.104)
      ball(torso,col,0,.193,-.244,.136,.112,.057)
      piece(torso,cube,0xa89672,0,.211,-.299,.053,.026,.004)
      for(const side of [-1,1]){
        ball(torso,col,side*.137,.509,-.016,.031,.064,.146)
        ball(torso,col,side*.146,.374,.103,.023,.177,.023).rotation.x=-.17
      }
    }
    piece(neck,near?detail.portrait:head,skin)
    if(near){
      portraitDetail({ball,neck,skin,hair,i,style,shade:shadeColor})
    }else{
      ball(neck,skin,0,-.021,.098,.015,.029,.019)
      ball(neck,hair,0,.076,-.017,.092,.069,.102)
      ball(neck,hair,0,.018,-.054,.089,.098,.057)
      if(style.includes('c')) {
        for(let k=0;k<9;k++)ball(neck,hair,.072*Math.sin(k*tau/9),.061+.018*Math.sin(k*7),.072*Math.cos(k*tau/9)-.016,.06,.091,.059)
      }
      if(style.includes('h')){
        ball(neck,coat,0,.081,-.002,.097,.092,.114)
        ball(neck,coat,0,.051,.007,.1,.032,.119)
      }
      if(style.includes('t')){
        ball(neck,hair,0,.014,-.139,.046,.061,.053)
        ball(neck,hair,0,-.052,-.168,.049,.107,.041).rotation.x=.28
      }
      for(const side of [-1,1]) {
        ball(neck,skin,side*.08,-.013,-.009,.016,.032,.018)
        ball(neck,0x301e1a,side*.034,.002,.092,.012,.005,.005)
        if(style.includes('l'))ball(neck,hair,side*.074,-.041,-.036,.031,.155,.073)
      }
    }
    const skirt=period?outfit({style,i,neck,torso,pelvis,ball,piece,joint,cube,garments,coat}):null
    const contact=piece(root,ground,0xffffff,0,.008,0,.94,1,1.27)
    const limbs=[-1,1].map(side=>{
      const hip=joint(pelvis,side*(distance ? .082 : .089)*width,0,0)
      hip.rotation.order='ZXY'
      const knee=joint(hip,0,-.423),ankle=joint(knee,0,-.423)
      ankle.rotation.order='XZY'
      piece(hip,near?detail.upper:thigh,leg,0,0,0,width,1,slim ? .91 : 1)
      piece(knee,near?detail.lower:shin,leg,0,0,0,width,1,width)
      piece(ankle,detail.boot,period?0x2c211b:near?[0x45312a,0x422721,0x38231a,0xe1d8c4,0x1e2023][i]:sneakers[i%5])
      piece(ankle,detail.sole,period?0x151419:slim&&i!==3?0x1b1716:0xbbb4a3)
      if(near){
        ankle.rotation.y=side*(distance ? .052 : .181)
        const lace=!period&&(i===0||i===3)?0xf4ede0:0x1c1816
        for(let k=0;k<4;k++){
          const l=piece(ankle,cube,lace,0,.013-.012*k,.067+.017*k,.067,.005,.008)
          l.rotation.y=k%2 ? .19 : -.19
        }
        ball(ankle,shadeColor(leg,.58),0,.044,-.009,.06,.024,.068)
      }
      const shoulder=joint(torso,side*.201*width*puff,.478,0)
      shoulder.rotation.z=side*(distance ? .098 : .135)
      const elbow=joint(shoulder,0,-.307)
      piece(shoulder,arm,coat,0,0,0,puff,1,puff)
      piece(elbow,near?detail.sleeve:sleeve,coat,0,0,0,puff,1,puff)
      if(near){
        ball(elbow,shade(.62),0,-.252,.002,.044,.017,.048)
        ball(elbow,skin,0,-.301,.007,.027,.06,.039)
        for(let k=0;k<4;k++){
          const finger=ball(elbow,skin,-side*.006,-.351+.005*Math.abs(k-2),-.021+k*.018,.011,.034,.011)
          finger.rotation.z=-side*.29
        }
        ball(elbow,skin,-side*.02,-.308,.043,.014,.036,.014).rotation.z=-side*.41
      }else{
        ball(elbow,skin,0,-.314,.007,.034,.077,.048)
        ball(elbow,skin,-side*.019,-.292,.045,.018,.04,.021)
      }
      const coffee=style.includes('m')&&side===(i%2?1:-1)
      if(coffee)shoulder.rotation.order='YXZ'
      let drink
      if(coffee) {
        drink=joint(elbow,-side*.046,-.326,.036)
        piece(drink,cup,0xfff4df)
        piece(drink,cup,0xab744a,0,-.008,0,1.056,.49,1.056)
        ball(drink,0x282022,0,.071,0,.049,.011,.049)
      }
      const footprint=piece(root,ground,0xffffff,0,.009,0,.335,1,.552)
      return {hip,knee,ankle,shoulder,elbow,side,drink,footprint}
    })
    const phase=(i*.61803)%1
    const cycles=distance/(scale*(1.205+.041*(i%4)))
    const stride=distance?distance/(scale*cycles):0
    actions.push(t=>{
      root.position.set(x+dx*t,level,z+dz*t)
      const u=phase+cycles*t, a=u*tau,b=t*7+phase*10
      const swing=Math.cos(a),walk=distance>0
      const lift=walk ? .053*Math.sin(a)**2 : .004*Math.sin(b)
      const answer=Math.exp(-((t-.61)**2)/.025)
      const nod=Math.exp(-((t-.34)**2)/.013)*Math.sin(t*34)
      pelvis.position.y=(walk ? .857 : .921)+lift
      pelvis.position.x=walk ? .024*Math.sin(a) : .043*Math.sin(b*.59)
      torso.rotation.y=walk ? -.112*swing : .085*Math.sin(b*.76)
      torso.rotation.x=walk ? .055+.012*Math.sin(2*a) : .026+.017*Math.cos(b)
      torso.rotation.z=walk ? .027*Math.sin(a) : -.036*Math.sin(b*.59)
      neck.rotation.y=.135*Math.sin(b*1.25)-torso.rotation.y
      neck.rotation.x=.045*Math.sin(b*1.96)+.018
      neck.rotation.z=-torso.rotation.z*.76
      if(i===2){
        torso.rotation.x+=.065*answer
        neck.rotation.x+=.094+.114*nod
        neck.rotation.y-=.076
      }else if(i===3){
        neck.rotation.x-=.148+.078*answer
        neck.rotation.z-=.077*Math.cos(b)
      }else if(i<2){
        neck.rotation.y+=(i===0?1:-1)*.42*answer
      }
      if(skirt){
        skirt.rotation.x=walk ? .044*Math.sin(a) : 0
        skirt.rotation.y=walk ? .088*Math.cos(a) : 0
      }
      if(long)jacket.rotation.y=.047*Math.sin(a+.4)
      contact.position.x=pelvis.position.x
      for(const {side,hip,knee,ankle,shoulder,elbow,drink,footprint} of limbs) {
        // Stance follows world distance exactly. The swing foot eases past the
        // planted foot, with the same horizontal velocity on either side of lift-off.
        const p=(u+(side>0 ? .5 : 0))%1
        const s=Math.max(0,2*p-1)
        const forward=walk?stride*(.25-p+s*s*(3-2*s)):side*(i%2 ? .079 : -.094)
        const up=.085+.104*Math.sin(s*Math.PI)*(walk?1:0)
        // Keep planted feet fixed as weight transfers laterally.
        const rise=pelvis.position.y-up
        const dy=Math.hypot(rise,pelvis.position.x)
        hip.rotation.z=Math.atan2(-pelvis.position.x,rise)
        ankle.rotation.z=-hip.rotation.z
        const bend=Math.acos(Math.min(1,Math.hypot(dy,forward)/.846))
        hip.rotation.x=-Math.atan2(forward,dy)-bend
        knee.rotation.x=2*bend
        ankle.rotation.x=-hip.rotation.x-knee.rotation.x+.25*Math.sin(tau*s)*(walk?1:0)
        footprint.position.x=hip.position.x
        footprint.position.z=forward+.045
        footprint.scale.x=.335+up-.085
        shoulder.rotation.x=walk?-side*.311*swing+.109:.085+.035*Math.sin(b+side)
        elbow.rotation.x=walk?-.293+.117*side*swing:
          side===1&&i%3===0&&!style.includes('m')?-1.105+.233*Math.sin(b*1.46):-.215
        if(drink){
          const raised=i===2
          shoulder.rotation.z=side*.094
          shoulder.rotation.y=-side*(raised ? .419 : .245)
          shoulder.rotation.x=-.087+.044*Math.sin(b*.88)-answer*.049
          elbow.rotation.x=(raised?-2.08:-1.33)+.103*Math.sin(b*1.27)+answer*(raised ? .22 : -.145)
          drink.rotation.x=-shoulder.rotation.x-elbow.rotation.x
          drink.rotation.z=-shoulder.rotation.z
        }else if(i===2&&!period){
          // Rest the free hand in a pocket.
          shoulder.rotation.z=side*.21
          shoulder.rotation.x=.32+.022*Math.sin(b)
          elbow.rotation.x=-1.046
          elbow.rotation.z=-side*.59
        }else if(i===3){
          const gesture=answer*(.75+.25*Math.cos(b*3.9))
          shoulder.rotation.x=.078-.41*gesture
          shoulder.rotation.z=side*(.154+.16*gesture)
          elbow.rotation.x=-.385-1.27*gesture
        }
      }
    })
  })
  const render=[]
  for (const [geo,parts] of batches) {
    const mesh=new T.InstancedMesh(geo,geo===ground?shade:geo.hasAttribute('color')?tailoredFabric:cloth,parts.length)
    if(geo===detail.boot)mesh.name='Shoes'
    mesh.frustumCulled=false
    mesh.receiveShadow=geo!==ground
    mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
    const color=new T.Color()
    parts.forEach(([,hex],i)=>mesh.setColorAt(i,color.setHex(hex)))
    street.add(mesh)
    render.push(()=>{
      for(let i=0;i<parts.length;i++)mesh.setMatrixAt(i,parts[i][0].matrixWorld)
      mesh.instanceMatrix.needsUpdate=true
    })
  }
  function frame(t){
    for(const action of actions)action(t)
    rigs.updateMatrixWorld()
    for(const f of render)f()
  }
  frame(0)
  return frame
}
