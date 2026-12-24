// Illustrative four-car MBTA commuter consist for the Alewife concept.
// Proportions and fittings are drawn by eye from the public CTC-5 photographs:
// https://commons.wikimedia.org/wiki/File:MBTA_Rotem_cab_car_at_CRMF_January_2013.JPG
// https://commons.wikimedia.org/wiki/File:MBTA_1800_at_North_Station_(1),_April_2013.jpg
// https://commons.wikimedia.org/wiki/File:MBTA_Rotem_CTC-5_cab_car_at_North_Station_November_2026.jpg
// Original geometry and procedural textures only. Dimensions below are in metres.
import {studio} from '../studio.mjs'

export function train(T,vehicles){
  const consist=new T.Group()
  consist.name='Commuter rail • control coach and three trailers'
  vehicles.add(consist)
  const {box,pipe,orb,paint,panel,sign,glow,flush,bright,metal}=studio(T,consist)
  const pi=Math.PI, front=pi/2
  const pitch=25.9,length=25.27, nose=-.485
  const violet=0x982c77, gold=0xffba37, steel=0xd8d9d7, nickel=0xadaead
  const rubber=0x131419, frame=0x38383b, chassis=0x312c2a
  const enamel=new T.MeshStandardMaterial({roughness:.31,metalness:.19})
  const chrome=new T.MeshStandardMaterial({roughness:.23,metalness:.79})
  let state=57783
  const random=()=>((state=Math.imul(1664525,state)+1013904223>>>0)/4294967296)

  // Brushed steel has fine horizontal scratches and occasional dark rain runs.
  const mill=paint(1024,512,(c,w,h)=>{
    c.fillStyle='#e2e4e4';c.fillRect(0,0,w,h)
    for(let k=0;k<5400;k++){
      c.fillStyle=random()>.46?'#f4f5fb21':'#2e25160e'
      c.fillRect(random()*1200-200,h*random(),random()*340,.72)
    }
    for(let k=0;k<390;k++){
      c.fillStyle='#36251209'
      c.fillRect(w*random(),h*random(),random()*4,16+random()*135)
    }
    for(let x=0;x<w;x+=128){
      c.fillStyle='#43434650';c.fillRect(x,0,1,h)
      c.fillStyle='#fcfeffae';c.fillRect(x+1,0,1,h)
      for(let i=0;i<h;i+=13){
        c.fillStyle='#27282c6e';c.fillRect(x+4,i,1.6,1.7)
        c.fillStyle='#f6f7fbd9';c.fillRect(x+4,i+1.7,1.6,1)
      }
    }
  })
  mill.wrapS=mill.wrapT=T.RepeatWrapping
  const skin=new T.MeshStandardMaterial({map:mill,roughness:.34,metalness:.65})
  // The sun and sky come from the scene. A separate reflection probe adds
  // tree silhouettes and the shaded platform to the polished side glazing.
  const skyline=paint(1024,512,(c,w,h)=>{
    const sky=c.createLinearGradient(0,60,0,380)
    for(const [stop,tone] of [[0,'#698abc'],[.42,'#ecc2a2'],[.6,'#ffdaaf'],[.61,'#443f39'],[1,'#26292e']])sky.addColorStop(stop,tone)
    c.fillStyle=sky;c.fillRect(0,0,w,h)
    for(let i=0;i<400;i++){
      const x=random()*1024,y=231-19*Math.sin(x*.044)+random()*23
      c.fillStyle=random()>.22?'#252e2b':'#4b5233'
      c.beginPath();c.arc(x,y,4+random()*19,0,2*pi);c.fill()
    }
    c.fillStyle='#242633';c.fillRect(115,187,323,27);c.fillRect(608,176,266,33)
    for(let i=0;i<12;i++){
      const x=37+83*i
      c.fillStyle='#1e2024';c.fillRect(x,191,6,102)
      c.fillStyle='#e5bf89';c.fillRect(x-9,224,22,3)
    }
    c.fillStyle='#c09056';c.fillRect(0,276,w,4)
  })
  skyline.mapping=T.EquirectangularReflectionMapping
  const cabin=(variant)=>{
    const inside=paint(384,256,(c,w,h)=>{
      const shade=c.createLinearGradient(0,0,0,h)
      shade.addColorStop(0,'#14161b');shade.addColorStop(.58,'#495465');shade.addColorStop(1,'#13151c')
      c.fillStyle=shade;c.fillRect(0,0,w,h)
      c.fillStyle='#29303b'
      c.fillRect(12,42,360,147)
      c.fillStyle='#768994'
      for(let k=0;k<3;k++)c.fillRect(24+121*k,51,98,118)
      for(let k=0;k<4;k++){
        const x=19+k*98
        if((k+variant)%3===0){
          c.fillStyle='#272127'
          c.beginPath();c.ellipse(x+55,124,20,29,0,0,2*pi);c.fill()
          c.beginPath();c.ellipse(x+55,177,43,34,0,0,2*pi);c.fill()
        }
        c.fillStyle='#15181f';c.beginPath();c.roundRect(x-20,147+11*(k%2),82,115,19);c.fill()
        c.fillStyle='#39363c';c.fillRect(x-6,151+11*(k%2),51,6)
      }
    })
    inside.offset.set(.5,.5)
    return new T.MeshPhysicalMaterial({color:0x122130,roughness:.141,metalness:.42,clearcoat:.67,
      clearcoatRoughness:.09,envMap:skyline,envMapIntensity:.74,emissive:0xffffff,emissiveMap:inside,emissiveIntensity:.38})
  }
  const cabins=[cabin(0),cabin(1),cabin(2)]
  const glazing=new T.MeshPhysicalMaterial({color:0x11202b,roughness:.11,metalness:.38,clearcoat:.77,
    clearcoatRoughness:.075,envMap:skyline,envMapIntensity:.87})
  const seal=new T.MeshStandardMaterial({roughness:.52})

  // Round-shouldered full-width roof over a shallow curved crown. Its actual
  // profile is carried through the end cap and the longitudinal standing seams.
  const section=new T.Shape()
  section.moveTo(-1.50,4.075)
  section.bezierCurveTo(-1.5,4.77,-1.16,4.902,0,4.902)
  section.bezierCurveTo(1.16,4.902,1.5,4.77,1.5,4.075)
  section.closePath()
  const roof=new T.ExtrudeGeometry(section,{depth:length-.078,curveSegments:20,bevelEnabled:true,bevelThickness:.039,bevelSize:.022,bevelSegments:4})
  roof.rotateY(front)
  const roofFinish=new T.MeshStandardMaterial({color:0xa9b0b4,metalness:.66,roughness:.38})

  // Rounded seals and reflective glass sheets are batched across all cars.
  const batches=new Map(), transform=new T.Object3D()
  const rounded=new Map()
  function pane(x,y,z,w,h,r,colour,mat,yaw=0){
    const key=r.toFixed(2)+'/'+(h/w).toFixed(1)
    if(!rounded.has(key)){
      const s=new T.Shape(),a=.5,b=.5,rw=Math.min(.495,r/w),rh=Math.min(.495,r/h)
      s.moveTo(-a+rw,-b)
      s.lineTo(a-rw,-b);s.quadraticCurveTo(a,-b,a,-b+rh)
      s.lineTo(a,b-rh);s.quadraticCurveTo(a,b,a-rw,b)
      s.lineTo(-a+rw,b);s.quadraticCurveTo(-a,b,-a,b-rh)
      s.lineTo(-a,-b+rh);s.quadraticCurveTo(-a,-b,-a+rw,-b)
      rounded.set(key,new T.ShapeGeometry(s,5))
    }
    const geometry=rounded.get(key)
    if(!batches.has(geometry))batches.set(geometry,new Map())
    const m=batches.get(geometry)
    if(!m.has(mat))m.set(mat,[])
    transform.position.set(x,y,z);transform.scale.set(w,h,1);transform.rotation.set(0,yaw,0);transform.updateMatrix()
    m.get(mat).push([transform.matrix.clone(),new T.Color(colour)])
  }
  // Windows use separate layers for the brushed surround, black gasket,
  // tinted glass and recessed warm light reflected near the top edge.
  function windowAt(x,y,z,w,h,yaw,lit=false){
    const dx=Math.sin(yaw),dz=Math.cos(yaw)
    const layer=(t,W,H,c,m)=>pane(x+t*dx,y,z+t*dz,W,H,.12,c,m,yaw)
    layer(0,w+.094,h+.09,0xc4c5c3,chrome)
    layer(.009,w+.046,h+.047,rubber,seal)
    layer(.016,w,h,0xffffff,w>1?cabins[Math.floor(3*random())]:glazing)
    if(lit){
      const cx=x+.02*dx,cz=z+.02*dz
      box(cx,y+h*.373,cz,w*.73,.019,.004,0xf1b973,bright,yaw)
      box(cx,y+h*.304,cz,w*.68,.018,.005,0x644d3c,bright,yaw)
    }
  }
  const roundel=paint(256,256,c=>{
    c.fillStyle='#191820';c.beginPath();c.arc(128,128,126,0,2*pi);c.fill()
    c.fillStyle='#fdfbf2';c.beginPath();c.arc(128,128,112,0,2*pi);c.fill()
    c.fillStyle='#141419';c.fillRect(49,57,158,37);c.fillRect(108,93,40,107)
  })
  const access=paint(128,128,c=>{
    c.fillStyle='#f2ede3';c.fillRect(0,0,128,128);c.fillStyle='#245798';c.fillRect(4,4,120,120)
    c.strokeStyle=c.fillStyle='#fff';c.lineWidth=9
    c.beginPath();c.arc(48,77,29,.62,4.33);c.stroke()
    c.beginPath();c.arc(45,23,11,0,2*pi);c.fill()
    c.beginPath();c.moveTo(47,37);c.lineTo(54,67);c.lineTo(80,67);c.lineTo(95,97);c.lineTo(109,91);c.stroke()
    c.fillRect(45,44,32,8)
  })
  const destination=paint(768,126,c=>{
    c.fillStyle='#171515';c.fillRect(0,0,768,126)
    c.textAlign='center';c.textBaseline='middle';c.fillStyle='#ffb143'
    c.font='bold 77px Helvetica';c.fillText('FITCHBURG LINE',384,66,704)
    c.fillStyle='#20120d99'
    for(let i=0;i<768;i+=6)c.fillRect(i,0,1.5,126)
    for(let i=0;i<126;i+=6)c.fillRect(0,i,768,1.5)
  })

  // Smooth running surfaces on the two axles of each truck. A small steel
  // rim catches light as seen from the platform. The rail datum is y=0.
  const tire=new T.CylinderGeometry(.431,.431,.148,40).rotateX(front)
  const runningGear=new T.InstancedMesh(tire,new T.MeshStandardMaterial({color:0x48464a,roughness:.4,metalness:.63}),32)
  runningGear.castShadow=runningGear.receiveShadow=true
  let axleIndex=0
  consist.add(runningGear)
  function truck(x){
    box(x,.78,0,3.16,.29,1.82,chassis,metal)
    for(const e of [-1,1]){
      const cx=x+e*1.085
      pipe([cx,.431,-.977],[cx,.431,.977],.095,chassis)
      for(const s of [-1,1]){
        // 862 mm tread diameter, centred on the 1.435 m gauge.
        const axle=(z1,z2,r,c)=>pipe([cx,.431,z1*s],[cx,.431,z2*s],r,c)
        runningGear.setMatrixAt(axleIndex++,new T.Matrix4().makeTranslation(cx,.431,.719*s))
        axle(.782,.802,.399,0x716a62)
        axle(.799,.811,.338,0x323131)
        axle(.812,.877,.192,0x16171a)
        box(cx,.463,s*.961,.42,.35,.249,0x292727,metal)
        axle(1.067,1.117,.147,0x5d574e)
        axle(1.105,1.132,.094,0x363332)
      }
    }
    for(const s of [-1,1]){
      box(x,.686,s*1.005,2.78,.181,.228,0x39363a,metal)
      box(x,.346,s*1.035,1.23,.134,.184,0x484343,metal)
      for(const e of [-1,1]){
        pipe([x+.46*e,.37,s*1.011],[x+1.064*e,.641,s*1.011],.083,0x343334)
        for(let j=0;j<5;j++)pipe([x+.31*e,.408+j*.052,s*1.046],[x+.31*e,.432+j*.052,s*1.046],.114,0x5c544e)
      }
    }
  }

  for(let car=0;car<4;car++){
    const end=nose-car*pitch, centre=end-length/2
    const id=['1827','839','843','857'][car]
    const cap=new T.Mesh(roof,roofFinish)
    cap.position.x=end-length+.039
    cap.castShadow=cap.receiveShadow=true;consist.add(cap)
    box(centre,2.576,0,length,3.07,3.008,0xffffff,skin)
    box(centre,1.032,0,length,.164,2.985,0x868688,metal)
    box(centre,.853,0,length-.57,.241,2.456,0x242425,metal)
    box(centre,.721,0,15.72,.622,2.898,0xc2c5c4,skin)
    box(centre,.41,0,15.64,.089,2.718,0x69696c,metal)
    // Roof seams follow the same cubic as the rolled ends.
    for(const s of [-1,1])for(let k=1;k<=14;k++){
      const t=k/15,u=1-t
      const z=1.5*u*u*u+4.5*u*u*t+3*1.16*u*t*t
      const y=4.075*u*u*u+3*4.77*u*u*t+3*4.902*u*t*t+4.902*t*t*t
      pipe([end-.12,y+.02,z*s],[end-length+.12,y+.02,z*s],.015,0xc0c4c5)
    }
    for(const e of [-1,1])truck(centre+e*9.18)
    for(const side of [-1,1]){
      const yaw=side>0?0:pi
      const skinBox=(x,y,w,h,z,d,col,mat)=>box(x,y,side*z,w,h,d,col,mat)
      function stripe(x,y,w){
        skinBox(x,y,w,1.027,1.509,.016,violet,enamel)
        for(const s of [-1,1])skinBox(x,y+s*.537,w,.047,1.51,.017,gold,enamel)
      }
      stripe(centre,2.537,16.04)
      // Eight lower and nine upper paired-window bays, with single-level end vestibules.
      for(let row=0;row<2;row++){
        for(let i=0;i<8+row;i++){
          const cx=centre+(i-(7+row)*.5)*1.68
          windowAt(cx,row?3.687:1.417,side*1.518,1.378,.768,yaw,random()<.47)
        }
      }
      for(const e of [-1,1]){
        stripe(centre+e*(length+16.04)/4,2.402,(length-16.04)/2)
        const x=centre+e*(length/2-1.026)
        skinBox(x,2.315,1.426,2.504,1.521,.012,frame,metal)
        skinBox(x,2.315,1.296,2.391,1.529,.012,0xd1d0ce,skin)
        skinBox(x,2.402,1.276,1.027,1.537,.007,violet,enamel)
        for(const s of [-1,1]){
          skinBox(x,2.402+s*.537,1.276,.047,1.538,.008,gold,enamel)
          windowAt(x+s*.317,2.664,side*1.544,.391,.743,yaw)
          skinBox(x+s*.586,1.65,.027,.759,1.547,.029,nickel,chrome)
          for(const y of [1.282,2.024])skinBox(x+s*.586,y,.054,.051,1.553,.051,frame)
        }
        skinBox(x,2.305,.033,2.38,1.545,.022,rubber)
        skinBox(x,1.109,1.408,.04,1.532,.05,0xebae48)
        skinBox(x,.976,1.453,.054,1.507,.084,frame)
        for(let j=0;j<3;j++)skinBox(x,.68+j*.106,1.23,.064,1.432,.16,0x777776,metal)
        const cab=car===0&&e===1
        for(let j=0;j<2;j++){
          const u=x-e*(1.619+1.477*j)
          windowAt(u,2.416,side*1.521,1.165,.734,yaw,!cab&&j===1)
        }
        const badge=panel(access,x-e*.813,2.293,side*1.533,.168,.168,yaw)
        badge.name='Accessible vestibule'
        if(side===1||cab){
          const idMap=sign(id,'#15161b','#fffbe1','bold 119px Helvetica',null)
          const plate=panel(idMap,x+.03,3.876,side*1.535,.512,.194,yaw)
          plate.material.map.repeat.x=.45;plate.material.map.offset.x=.275
        }
        if(e===1){
          skinBox(x-3.192,3.303,1.479,.303,1.528,.03,frame,metal)
          panel(destination,x-3.192,3.303,side*1.55,1.372,.233,yaw)
        }
        // Fluted metal below the end vestibules and at the eaves.
        for(let j=0;j<8;j++)skinBox(x-e*2.805,1.19+j*.082,3.878,.026,1.513,.023,steel,chrome)
      }
      const logo=panel(roundel,centre,2.537,side*1.526,.486,.486,yaw)
      logo.material.alphaTest=.35
      for(let j=0;j<5;j++)skinBox(centre,.481+.087*j,15.48,.034,1.45,.018,nickel,chrome)
      for(const y of [.989,1.942,3.134,4.182])skinBox(centre,y,15.98,.028,1.518,.016,steel,chrome)
      for(let j=0;j<14;j++)skinBox(centre-6.598+j*1.003,.793,.107,.057,1.467,.014,0xeec97a)
    }
    if(car<3){
      const gap=end-length-.315
      box(gap,2.456,0,.673,2.683,1.307,rubber)
      for(let i=0;i<7;i++)box(gap-.271+i*.09,2.456,0,.047,2.747,1.394,0x38393d)
      box(gap,.889,0,.755,.231,.334,chassis,metal)
      for(const s of [-1,1])pipe([gap-.355,1.377,s*1.086],[gap+.355,1.377,s*1.086],.028,nickel)
    }
  }

  // Control cab. A full-height rubber gangway projects in front of the
  // inset train door, with independently framed windscreens on either side.
  const face=(y,z,w,h,x,d,c,m)=>box(x,y,z,d,h,w,c,m)
  const bolt=(x,y,z,r=.012)=>orb(x,y,z,r,r,r,0x9ea2a2,chrome)
  const bezel=(x,y,z,r,depth,c,m)=>pipe([x,y,z],[x+depth,y,z],r,c,m)
  const headlight=new T.Color(4.9,3.64,1.92)
  function lamp(x,y,z,r,on){
    bezel(x,y,z,1.48*r,.055,0x403d39,chrome)
    bezel(x+.052,y,z,1.326*r,.021,0xf6f6ef,chrome)
    bezel(x+.07,y,z,1.17*r,.015,0x171719)
    bezel(x+.084,y,z,r,.016,on?headlight:0x73181a,on?bright:enamel)
    orb(x+.096,y,z,.021,r*.84,r*.84,on?headlight:0xa23739,on?bright:enamel)
    if(on)glow(x+.144,y,z,1.13,0xffd593,.72)
  }
  face(2.402,0,2.998,1.027,nose+.004,.012,violet,enamel)
  for(const e of [-1,1])face(2.402+e*.537,0,2.995,.047,nose+.005,.014,gold,enamel)
  pane(nose+.018,2.463,0,1.192,2.721,.146,rubber,seal,front)
  face(2.437,0,1.042,2.481,nose+.025,.013,0xd9d5d1,skin)
  face(2.446,0,.851,2.411,nose+.042,.021,0xbdb8ae,metal)
  face(2.389,0,.848,1.007,nose+.057,.013,violet,enamel)
  face(1.866,0,.848,.047,nose+.059,.014,gold,enamel)
  windowAt(nose+.077,2.791,0,.622,.741,front,true)
  face(2.277,-.334,.114,.052,nose+.08,.047,nickel,chrome)
  face(1.273,0,1.265,.111,nose+.204,.349,0x6d6860,metal)
  face(1.205,0,1.298,.089,nose+.203,.376,0x292724)
  for(const s of [-1,1]){
    const z=s*.591
    // Heavy folded rubber surround and a polished leading edge.
    face(2.457,z,.13,2.547,nose+.201,.318,rubber)
    face(2.457,z,.124,2.547,nose+.363,.041,0x383637,metal)
    face(2.457,z+s*.05,.021,2.545,nose+.385,.014,0x9c9384,chrome)
    for(let j=0;j<6;j++)bolt(nose+.39,1.338+j*.459,z,.011)
    pipe([nose+.158,1.574,s*.513],[nose+.158,3.036,s*.513],.015,nickel,chrome)
    for(const y of [1.574,3.036])pipe([nose+.074,y,s*.506],[nose+.158,y,s*.513],.017,nickel)
    windowAt(nose+.022,2.78,s*1.031,.546,.753,front)
    // Parked windscreen-wiper linkage and pivot.
    const linkage=(y0,z0,y1,z1,r)=>pipe([nose+.081,y0,s*z0],[nose+.081,y1,s*z1],r,0x17171a)
    linkage(3.294,1.061,2.796,1.205,.015)
    linkage(3.294,1.094,2.796,1.238,.009)
    linkage(3.086,1.162,2.472,1.259,.018)
    face(3.316,s*1.076,.137,.055,nose+.055,.081,rubber)
    bolt(nose+.11,3.316,s*1.076,.022)
    // Upper corner marker shields.
    face(3.806,s*1.084,.797,.824,nose+.034,.065,0xc3c4c4,skin)
    face(3.994,s*1.302,.334,.448,nose+.085,.049,nickel,metal)
    pipe([nose+.104,3.788,s*1.141],[nose+.104,3.476,s*1.443],.031,steel,chrome)
    lamp(nose+.116,4.016,s*1.268,.095,false)
    for(const sy of [-1,1])for(const sz of [-1,1]){
      bolt(nose+.069,3.806+.368*sy,s*(1.084+sz*.348))
    }
    lamp(nose+.096,3.994,s*.125,.081,true)
    // Steady ditch lights, collision posts and grab irons.
    lamp(nose+.048,1.611,s*1.045,.111,true)
    face(1.106,s*1.068,.827,.143,nose+.084,.154,nickel,metal)
    face(1.517,s*1.433,.087,1.061,nose+.161,.083,nickel,chrome)
    for(const y of [1.08,1.289,1.795]){
      face(y,s*1.067,.708,.047,nose+.052,.113,0x716d66,metal)
      bolt(nose+.109,y,s*1.322)
    }
    face(1.001,s*1.179,.464,.181,nose+.154,.152,0x18191b)
    face(1.096,s*1.175,.501,.021,nose+.21,.056,steel,chrome)
    for(const dy of [0,.322]){
      pipe([nose-.06,1.647+dy,s*1.507],[nose-.06,1.647+dy,s*1.547],.016,nickel)
    }
    pipe([nose-.06,1.647,s*1.547],[nose-.06,1.969,s*1.547],.017,steel)
    // Roof horns face along the track.
    bezel(nose+.006,4.385,s*.921,.076,.143,0x383534)
    bezel(nose+.146,4.385,s*.921,.112,.067,0x2a292b)
    bezel(nose+.211,4.385,s*.921,.091,.009,0x111214)
    // The pilot ties into the end sill through two dark longitudinal braces.
    face(.739,.693*s,.93,.59,nose-.061,.224,0x1d1d20,metal)
    face(.697,.985*s,.197,.563,nose+.017,.203,chassis,metal)
    face(.745,.31*s,.192,.477,nose+.122,.218,0x252326,metal)
    for(let i=0;i<3;i++)face(.708+i*.061,.839*s,.411,.033,nose+.077,.09,0x39332e,metal)
    pipe([nose+.16,.426,s*.994],[nose+.115,.916,s*.904],.063,0x292829)
    for(let i=0;i<5;i++)bolt(nose+.241,.277,s*(.105+i*.21),.022)
    // Under-cab air hoses, fittings and pilot.
    const route=new T.CatmullRomCurve3([
      new T.Vector3(nose+.015,.947,.688*s),
      new T.Vector3(nose+.194,.616,.449*s),
      new T.Vector3(nose+.256,.565,.376*s),
      new T.Vector3(nose+.295,.73,.306*s)
    ])
    const hose=new T.Mesh(new T.TubeGeometry(route,16,.027,7,false),new T.MeshStandardMaterial({color:rubber}))
    consist.add(hose)
    face(.967,.683*s,.13,.091,nose+.058,.107,s>0?0x14517b:0x9c3220,enamel)
    box(nose+.101,.349,.602*s,.176,.447,1.235,0x39393a,metal,-s*.081)
    box(nose+.181,.163,.602*s,.108,.063,1.248,0x636564,metal,-s*.081)
  }
  face(3.725,0,1.254,.153,nose+.217,.331,rubber)
  face(3.728,0,1.237,.121,nose+.379,.04,0x383535,metal)
  face(3.986,0,.554,.312,nose+.035,.071,steel,metal)
  face(4.231,0,2.706,.05,nose+.034,.085,frame,metal)
  for(let j=0;j<5;j++)face(4.305+.041*j,0,.813,.023,nose+.016,.055,0x414145,metal)
  for(const s of [-1,1]){
    face(4.346,.691*s,.042,.254,nose+.021,.053,0x5e5d59,metal)
    for(let i=0;i<4;i++)bolt(nose+.095,4.179,s*(1.305-i*.12),.014)
  }
  face(.841,0,.425,.202,nose+.151,.424,0x29282a,metal)
  face(.856,-.058,.35,.255,-.089,.178,0x473630,metal)
  face(.853,.078,.126,.266,-.036,.07,0x655144,metal)
  const fleet=paint(512,174,c=>{
    c.clearRect(0,0,512,174);c.fillStyle='#151619';c.font='900 163px Helvetica'
    c.textAlign='center';c.textBaseline='middle';c.fillText('1827',256,94)
  })
  panel(fleet,nose+.073,1.387,1.054,.435,.131,front).material.alphaTest=.38
  for(const [geometry,materials] of batches)for(const [material,items] of materials){
    const m=new T.InstancedMesh(geometry,material,items.length)
    items.forEach(([matrix,colour],i)=>{m.setMatrixAt(i,matrix);m.setColorAt(i,colour)})
    m.receiveShadow=true
    consist.add(m)
  }
  flush()
  return consist
}
