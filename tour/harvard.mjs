// Harvard Square, Cambridge MA. Architectural interpretation in metres.
// The Cambridge Historical Commission's L121 report, pp. 11–14, gives the
// cross-vault, pier banding and window rhythm. Contemporary exterior and
// interior reference: City of Cambridge, The Rebirth of the Harvard Square
// Kiosk, Fall/Winter 2025. Finishes, light and surroundings are illustrative.
// Local CC0 textures and the public references are listed in harvard/README.md.
import {canopies} from './canopies.mjs'
import {people} from './people.mjs'
import {cast} from './harvard/cast.mjs'
export async function create(T,renderer) {
  renderer.toneMapping=T.NoToneMapping
  renderer.shadowMap.autoUpdate=true
  renderer.shadowMap.needsUpdate=true
  const loader=new T.TextureLoader()
  async function surface(name){
    const tex=await loader.loadAsync(globalThis.OC_ASSETS?.[name] || './harvard/'+name+'.webp')
    tex.wrapS=tex.wrapT=T.RepeatWrapping
    tex.anisotropy=8
    if(name.endsWith('_diff'))tex.colorSpace=T.SRGBColorSpace
    return tex
  }
  const [paving,pavingNormal,brick,brickNormal]=await Promise.all([
    surface('herringbone_brick_03_diff'),surface('herringbone_brick_03_nor_gl'),
    surface('red_brick_diff'),surface('red_brick_nor_gl')
  ])
  const scene=new T.Scene(), camera=new T.PerspectiveCamera(44,16/9,.1,180);
  const PI=Math.PI, TAU=2*PI, V=(...v)=>new T.Vector3(...v);
  let seed=1430;
  function rand() { seed=(Math.imul(seed,1664525)+1013904223)>>>0; return seed/4294967296; }
  const pick=a=>a[Math.floor(rand()*a.length)];
  scene.background=new T.Color(0xa1ccea);
  scene.fog=new T.FogExp2(0xf2c197,.0083);
  const light=new T.DirectionalLight(0xffcc91,2.92);
  light.position.set(-12,16,26);
  light.castShadow=true; light.shadow.mapSize.set(2048,2048);
  Object.assign(light.shadow.camera,{left:-17,right:17,bottom:-14,top:14,near:1,far:69});
  light.shadow.normalBias=.018; light.shadow.bias=-.00025;
  light.shadow.camera.updateProjectionMatrix();
  scene.add(light,new T.HemisphereLight(0x99bcff,0xf4b88e,1.69));
  const sky=new T.Mesh(new T.SphereGeometry(93,48,22), new T.ShaderMaterial({
    side:T.BackSide, depthWrite:false,
    vertexShader:`varying vec3 ray;
    void main(){ray=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:`varying vec3 ray;
    void main(){vec3 d=normalize(ray);
    vec3 c=mix(vec3(1.36,.72,.43),vec3(.145,.33,.69),smoothstep(-.06,.63,d.y));
    c+=.33*pow(1.-abs(d.x+.35)*.52,8.);
    gl_FragColor=vec4(c,1.);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
    }`
  })); scene.add(sky);
  // A shared instanced mesh per primitive/material keeps the fine joinery cheap.
  const unit=new T.BoxGeometry(), sheet=new T.PlaneGeometry();
  const solid=new T.MeshStandardMaterial({roughness:.78});
  const glow=new T.MeshBasicMaterial();
  const dark=0x211f21, iron=0x393538, brass=0xb28445, ivory=0xe6d6bd;
  const group=new Map(), obj=new T.Object3D(), up=V(0,1,0);
  let spatial=null
  function part(g,x,y,z,w,h,d,c,mat=solid,q=null) {
    let by=group.get(g);
    if(!by) group.set(g,by=new Map());
    let batch=by.get(mat);
    if(!batch) by.set(mat,batch=[]);
    obj.position.set(x,y,z); obj.scale.set(w,h,d);
    if(q?.isQuaternion)obj.quaternion.copy(q);
    else obj.rotation.set(...(q || [0,0,0]));
    obj.updateMatrix();
    if(spatial)obj.matrix.premultiply(spatial);
    batch.push([obj.matrix.clone(),new T.Color(c)]);
  }
  const box=(...a)=>part(unit,...a);
  const face=(x,y,z,w,h,m,rot=0,c=0xffffff)=>part(sheet,x,y,z,w,h,1,c,m,[0,rot,0]);
  const cylinder=new T.CylinderGeometry(1,1,1,14), sphere=new T.SphereGeometry(1,14,9);
  function line(a,b,r,c,m=solid){
    const v=V(...b).sub(V(...a)),p=V(...a).addScaledVector(v,.5),h=v.length();
    part(cylinder,p.x,p.y,p.z,r,h,r,c,m,new T.Quaternion().setFromUnitVectors(up,v.normalize()));
  }
  const ring=new T.TorusGeometry(1,.062,7,32);
  function canvas(w,h,f){
    const a=document.createElement('canvas');a.width=w;a.height=h;
    f(a.getContext('2d'),w,h);
    const map=new T.CanvasTexture(a);map.colorSpace=T.SRGBColorSpace;
    map.anisotropy=4;return map;
  }
  for(const map of [paving,pavingNormal]){
    map.center.set(.5,.5);map.repeat.set(19.9,19.9);map.rotation=.32;
  }
  const pavers=new T.MeshStandardMaterial({map:paving,normalMap:pavingNormal,
    normalScale:new T.Vector2(.68,.68),roughness:.64})
  // The west curb and east edge of the plaza follow the municipal walk layer.
  // Keep the busy Mass Ave approaches visible around the island.
  box(0,-.202,-8,160,.16,135,0x454240)
  const square=[[-17.5,0],[-13.3,6.9],[-11.3,9],[-2.2,9.9],[3,10.3],[11,12],[25,15],[27,-22],[12.8,-23],[8.3,-19.4],[4.2,-14.4],[1.5,-11.6],[-3.4,-7],[-5,-6.2],[-8,-5.7],[-8.9,-5.4]]
  const pavingShape=new T.Shape(square.map(([x,z])=>new T.Vector2(x,-z)))
  const floor=new T.ShapeGeometry(pavingShape)
  for(let i=0;i<floor.attributes.uv.count;i++){
    const uv=floor.attributes.uv
    uv.setXY(i,uv.getX(i)/41,uv.getY(i)/41)
  }
  const pavement=new T.Mesh(floor,pavers)
  pavement.rotation.x=-PI/2;pavement.receiveShadow=true;scene.add(pavement)
  square.forEach(([x,z],i)=>{
    const [u,v]=square[(i+1)%square.length]
    box((x+u)/2,-.062,(z+v)/2,Math.hypot(x-u,z-v),.131,.246,0xaaa296,solid,[0,Math.atan2(z-v,u-x),0])
  })
  for(let i=0;i<21;i++)box(-2.05,-.111,10.6+i*.62,5.41,.008,.334,0xbeb9b2,solid,[0,-.081,0])
  for(let i=0;i<8;i++)box(i*5-18,-.111,16+i*.397,2.12,.012,.096,0xd8bb6e,solid,[0,-.08,0])
  function wallFinish(w,h,tone=0xffffff){
    const map=brick.clone(), normalMap=brickNormal.clone()
    for(const m of [map,normalMap]){
      m.repeat.set(w/1.4,h/1.4)
      m.needsUpdate=true
    }
    return new T.MeshStandardMaterial({map,normalMap,normalScale:new T.Vector2(.84,.84),color:tone})
  }
  const brickM=wallFinish(4.62,.91,0xe1dbd8)
  // Stone plaza bands, drainage strip and a few joints.
  for(const z of [-4.9,9.6]){
    for(let x=-18;x<18;x+=1.22)box(x,.003,z,1.215,.008,.22,pick([0xaa9780,0xb3a590,0xb2a08b]));
  }

  function textMaterial(str,bg,fg,font='bold 91px Georgia',w=1024) {
    const map=canvas(w,160,(ctx,w,h)=>{
      if(bg){ctx.fillStyle=bg;ctx.fillRect(0,0,w,h);}
      ctx.fillStyle=fg;ctx.textAlign='center';ctx.textBaseline='middle';ctx.font=font;
      ctx.fillText(str,w/2,h*.535,w*.93);
    });
    return new T.MeshBasicMaterial({map,alphaTest:.3,side:T.DoubleSide});
  }
  // Parallax from lights and silhouettes inside, camera-dependent outdoor reflections.
  const reflection=canvas(1536,512,(ctx,w,h)=>{
    const grad=ctx.createLinearGradient(0,0,0,h);
    grad.addColorStop(0,'#476881');grad.addColorStop(.58,'#e7eee6');grad.addColorStop(.83,'#927860');grad.addColorStop(1,'#5d4132');
    ctx.fillStyle=grad;ctx.fillRect(0,0,w,h);
    for(let x=0;x<w;x+=80){
      const y=180+rand()*115;
      ctx.fillStyle=pick(['#583934','#402d29','#5c5147','#76634c']);ctx.fillRect(x,y,80,360-y);
      for(let j=y+10;j<335;j+=27)for(let k=x+5;k<x+78;k+=19){
        ctx.fillStyle=rand()>.86?'#f5cf83':'#182025';ctx.fillRect(k,j,11,19);
      }
    }
    for(let i=0;i<4000;i++){
      ctx.fillStyle=pick(['#283421','#324425','#171f1d','#506139']);
      ctx.fillRect(Math.floor(rand()*6)*289+rand()*147,195+rand()*139,5,7);
    }
  });
  reflection.wrapS=T.RepeatWrapping
  const reflectedSky=reflection.clone()
  reflectedSky.mapping=T.EquirectangularReflectionMapping
  reflectedSky.needsUpdate=true
  scene.environment=reflectedSky
  scene.environmentIntensity=.59
  const glass=new T.ShaderMaterial({
    uniforms:{panorama:{value:reflection}},transparent:true,depthWrite:false,
    vertexShader:`varying vec3 d;varying vec3 n;
      void main(){vec4 p=modelMatrix*instanceMatrix*vec4(position,1.);
      n=normalize(mat3(modelMatrix*instanceMatrix)*normal); d=p.xyz-cameraPosition;
      gl_Position=projectionMatrix*viewMatrix*p;}`,
    fragmentShader:`varying vec3 d;varying vec3 n;uniform sampler2D panorama;
      void main(){vec3 v=normalize(d);vec3 r=reflect(v,n);
      float a=.38+.4*pow(1.-abs(dot(v,n)),1.24);
      vec3 c=texture2D(panorama,vec2(.5+atan(r.x,r.z)/6.283,.45+.58*r.y)).rgb;
      gl_FragColor=vec4(.64*c+vec3(.011,.021,.031),a);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
      }`
  });
  const lit=0xffdda1;

  function disk(x,y,z,r) {
    part(cylinder,x,y,z,r,.05,r,iron);
    part(cylinder,x,y-.033,z,r*.83,.02,r*.83,lit,glow);
    part(sphere,x,y-.05,z,.062,.07,.062,0xffefb5,glow);
  }
  // Recesses and contact shading under projecting eaves and masonry.
  const shadeMap=canvas(128,128,(ctx)=>{
    const g=ctx.createRadialGradient(64,64,1,64,64,64);
    g.addColorStop(0,'rgba(36,17,9,.6)');g.addColorStop(1,'rgba(36,17,9,0)');
    ctx.fillStyle=g;ctx.fillRect(0,0,128,128);
  });
  const shade=new T.MeshBasicMaterial({map:shadeMap,transparent:true,depthWrite:false});
  const shadow=(x,z,w,d)=>part(sheet,x,.015,z,w,d,1,0xeeeeee,shade,[-PI/2,0,0]);
  // West wall towards the Coop. Side bays differ by one leaf. The west
  // sashes extend to grade and fold clear for the public programme, while
  // the opposite elevation retains its masonry apron.
  const canopy=6.88,depth=4.57,wall=5.46,reveal=2.31,entry=.45
  const posts=[-wall,-.92,1.82,wall]
  shadow(0,0,17,10);
  for(const x of posts)for(const z of [-reveal,reveal]){
    box(x,1.401,z,.381,2.802,.381,0xb29c82)
    box(x,.252,z,.402,.504,.404,0x817a72)
    for(let j=0;j<5;j++){
      const y=.49+j*.446
      box(x,y+.100,z,.394,.20,.396,ivory)
      for(let k=0;k<3;k++){
        const shift=k%2?.082:-.034
        for(const s of [-1,1])
          box(x+s*.096+shift*.5,y+.245+k*.082,z,.184-s*shift,.072,.389,pick([0x5d2e25,0x813929,0x6a3221,0x573224]))
      }
    }
    for(let i=0;i<3;i++)box(x,2.711+i*.056,z,.427+i*.053,.059,.441+i*.053,ivory)
    shadow(x,z,1.36,1.36)
  }
  // Trim and hinges on the two leaves opening towards the plaza.
  for(const sign of [-1,1]){
    const x=entry+sign*1.12
    const z=sign*reveal
    for(const h of [.044,2.725])box(entry,h,z,2.34,.085,.091,iron)
    box(x,1.38,reveal,.083,2.71,.074,dark)
    box(x,1.38,-reveal,.071,2.71,.078,dark)
    for(let k=0;k<2;k++){
      const a=k?x:entry+sign*.031
      box(a,1.354,-reveal,.06,2.71,.085,dark)
    }
    face(entry+sign*.54,1.363,-reveal,1.061,2.57,glass,PI)
    // South leaf held open. North leaf shows the visitor-center insignia.
    if(sign>0){
      for(const u of [2.342,3.433])box(x,1.376,u,.08,2.735,.065,iron)
      for(const h of [.09,2.68])box(x,h,2.89,.065,h<1?.179:.103,1.108,iron)
      face(x,1.37,2.89,1.085,2.59,glass,-PI/2)
      line([x-.086,.65,3.30],[x-.086,1.47,3.30],.019,brass)
    }else{
      box(entry-.024,1.371,reveal,.069,2.72,.088,iron)
      face(entry-.56,1.38,reveal,1.082,2.636,glass)
      box(entry-.54,.103,reveal,1.071,.2,.094,iron)
      line([entry-.085,.69,2.41],[entry-.085,1.61,2.41],.014,brass)
      face(entry-.584,1.587,2.38,.60,.099,textMaterial('C A M B R I D G E',null,'#f3f3ed','bold 77px Arial'))
      face(entry-.584,1.444,2.38,.584,.182,textMaterial('KiOSK',null,'#fffaf1','bold 147px Arial',548))
    }
    box(x+sign*.249,1.094,2.547,.34,.191,.106,0x33302f)
    part(cylinder,x+sign*.249,1.094,2.607,.074,.044,.074,0xbdb9a8,solid,[PI/2,0,0])
    part(cylinder,x+sign*.249,1.094,2.635,.04,.015,.04,0x3e507a,solid,[PI/2,0,0])
  }
  for(const k of [0,2]){
    const x=(posts[k]+posts[k+1])/2,w=posts[k+1]-posts[k]-.38,n=k?4:5
    box(x,.619,-reveal,w,1.24,.331,0x845b4d)
    face(x,.61,-reveal-.176,w,1.22,brickM,PI)
    face(x,.61,-reveal+.176,w,1.22,brickM)
    box(x,1.26,-reveal,w,.121,.38,ivory)
    face(x,2.02,-reveal,w,1.40,glass,PI)
    for(let i=0;i<=n;i++)box(x-w/2+i*w/n,2.028,-reveal,.042,1.481,.102,dark)
    if(!k){
      for(let i=0;i<=n;i++)box(x-w/2+i*w/n,1.381,reveal,.081,2.766,.121,dark)
      for(const y of [.122,2.667])box(x,y,reveal,w,y<1?.248:.192,.121,dark)
      for(let i=0;i<n;i++){
        const a=x-w/2+(i+.5)*w/n
        face(a,1.4,reveal,w/n-.042,2.372,glass)
        for(const b of [-1,1])box(a+b*(w/n-.124)/2,1.412,reveal+.066,.021,2.38,.023,0x564b41)
        for(const b of [.29,1.19,2.47])box(a-w/n/2,b,reveal+.071,.03,.074,.029,brass)
      }
    }else{
      for(let i=0;i<n;i++){
        const a=wall-.25-i*.085
        box(a,1.374,reveal,.038,2.75,.82,dark)
        box(a,1.374,reveal+.42,.036,2.75,.055,0x544d43)
      }
    }
  }
  for(const s of [-1,1]){
    const x=s*wall
    box(x,.589,0,.276,1.179,4.28,0x89766b)
    face(x+s*.157,.578,0,4.26,1.16,brickM,s*PI/2)
    for(const y of [1.19,2.28,2.76])box(x,y,0,.186,.074,4.43,y<2?ivory:dark)
    for(let z=-2.16;z<2.2;z+=.54)box(x,2.055,z,.092,1.70,.036,dark)
    face(x+s*.016,2.02,0,4.301,1.674,glass,s*PI/2)
    face(x+s*.086,1.826,0,1.82,.552,textMaterial('KiOSK',null,'#f5edda','138px Arial',520),s*PI/2)
  }
  // Vaulted centre with a lighter soffit to either side. Eaves derive
  // from the municipal outline. Projecting steel ribs support the fascia.
  const timber=new T.MeshStandardMaterial({roughness:.77,emissive:0x442713,emissiveIntensity:.32})
  const crown=(z)=>3.58-.53*(z/depth)**2
  const high=(x)=>3.825-.786*((x-entry)/1.42)**2
  for(let i=0;i<54;i++){
    const a=-depth+2*depth*i/54,b=a+2*depth/54,t=crown(a),u=crown(b),v=Math.hypot(b-a,u-t)
    const tilt=[-Math.atan2(u-t,b-a),0,0]
    box(0,(t+u)/2,(a+b)/2,canopy*2,.083,v+.004,0x413c39,solid,tilt)
    box(0,(t+u)/2-.069,(a+b)/2,canopy*2,.041,v-.002,pick([0xd8c8b0,0xdeccb0,0xd9c8ad]),timber,tilt)
    for(const s of [-1,1]){
      for(let j=0;j<3;j++)line([s*(canopy+j*.022),t-.065*j,a],[s*(canopy+j*.022),u-.065*j,b],j===1?.046:.037,j===1?0x63574d:iron)
      for(const x of [-5.48,-4.15,-2.71,-.92,1.82,3.12,4.25,5.48])line([x,t-.157,a],[x,u-.157,b],.063,iron)
    }
  }
  for(let i=0;i<40;i++){
    const a=entry-1.425+2.85*i/40,b=a+2.85/40,t=high(a),u=high(b),v=Math.hypot(b-a,u-t)
    for(const s of [-1,1]){
      box((a+b)/2,(t+u)/2,s*3.619,v+.006,.066,2.312,0x363131,solid,[0,0,Math.atan2(u-t,b-a)])
      for(let j=0;j<3;j++)line([a,t-j*.044,s*(4.746+j*.018)],[b,u-j*.044,s*(4.746+j*.018)],j===1?.046:.021,iron)
      part(sphere,a,t-.131,s*4.81,.017,.017,.021,0x735846)
    }
  }
  for(const s of [-1,1]){
    for(const [x,w] of [[-3.90,5.93],[4.38,5.01]]){
      for(let j=0;j<3;j++)box(x,3.062-.072*j,s*(depth+j*.013),w,.073,.098,j===1?0x50443d:iron)
      for(let i=-w*.5+.045;i<w*.5;i+=.078)box(x+i,2.969,s*(depth+.071),.042,.04,.028,0x7d7166)
    }
    box(0,2.859,s*reveal,2*wall,.183,.147,iron)
    for(const x of posts){
      box(x,2.887,s*3.377,.178,.17,2.21,iron)
      box(x,2.769,s*3.377,.204,.047,2.21,iron)
      for(let k=0;k<10;k++)part(sphere,x+.094,2.84,s*(2.53+k*.196),.017,.017,.017,0x8b7967)
    }
    for(const x of [-6.12,-3.71,2.947,6.05]){
      const z=3.677*s
      part(cylinder,x,2.879,z,.092,.257,.092,iron)
      part(cylinder,x,2.79,z,.147,.033,.147,iron)
      part(cylinder,x,2.761,z,.195,.047,.195,0x31423d)
      disk(x,2.721,z,.217)
    }
  }
  // Two-line arched metal station fascia with illuminated enamel lettering.
  const sign=canvas(1536,512,(c,w,h)=>{
    c.beginPath(); c.moveTo(0,512); c.quadraticCurveTo(768,-488,1536,512);c.closePath();
    const g=c.createLinearGradient(0,0,w,h);
    g.addColorStop(0,'#160f0d');g.addColorStop(.38,'#3d4140');g.addColorStop(.54,'#201e1e');g.addColorStop(1,'#131319');
    c.fillStyle=g;c.fill();
    c.textBaseline='middle';c.textAlign='center'; c.font='900 145px Arial';
    function letter(a,x,y,r) {
      c.save();c.translate(x,y);c.rotate(r);c.scale(.74,1);c.shadowColor='#d96446';c.shadowBlur=13;
      c.lineWidth=11;c.strokeStyle='#ad5b46';c.strokeText(a,0,0);c.fillStyle='#fff3db';c.fillText(a,0,0);c.restore();
    }
    [...'HARVARD'].forEach((a,i)=>letter(a,768+(i-3)*135,148+15*(i-3)**2,(i-3)*.16));
    [...'SQUARE'].forEach((a,i)=>letter(a,768+(i-2.5)*119,377,0));
  });
  const signMat=new T.MeshBasicMaterial({map:sign,alphaTest:.4});
  face(entry,3.305,4.800,2.86,.831,signMat);
  box(entry,2.899,4.769,2.86,.061,.11,iron);
  // Information counter, guides and hand-drawn event posters.
  for(let side of [-1,1]){
    const x=side*3.50;
    box(x,.47,.51,2.51,.94,.78,0xb68a59);
    for(let j=0;j<3;j++){
      box(x,.18+.29*j,.92,2.5,.06,.42,0xedcf95);
      for(let i=0;i<14;i++){
        const h=.14+rand()*.13;
        box(x-1.1+i*.17,.208+.29*j+h/2,1.015,.154,h,.126,pick([0x8d3326,0xa28360,0x38666c,0xd1bb9b,0x262833]));
      }
    }
    box(x,.979,.55,2.75,.10,1.13,0xf6d8aa);
    for(let j=-1;j<=1;j++){
      disk(x+j,2.58,1,.27);
      line([x+j,2.59,1],[x+j,3.62,1],.016,dark);
    }
    for(const q of side<0?[-4.06,-2.72]:[]){
      const art=canvas(210,290,(c,w,h)=>{
        c.fillStyle='#eedcb2';c.fillRect(0,0,w,h);c.fillStyle='#213b3d';c.font='bold 29px Georgia';c.fillText('Cambridge',22,38);
        c.fillStyle=pick(['#922319','#123652','#02564d']);c.fillRect(17,55,176,196);
        c.fillStyle='#eb9d49';c.beginPath();c.arc(108,132,56,0,TAU);c.fill();
        for(let j=0;j<14;j++){c.fillStyle=pick(['#15292f','#b05231','#efdcaa']);c.fillRect(17+j*12.4,140+rand()*62,12,68);}
        c.fillStyle='#132b2c';c.font='bold 11px Arial';c.fillText('M A S S A C H U S E T T S',22,277);
      });
      face(q,2.04,2.09,.61,.88,new T.MeshBasicMaterial({map:art}));
      box(q,2.04,2.04,.66,.94,.05,brass);
      line([q,2.55,2.05],[q,3.24,2.05],.01,dark);
    }
  }
  // Modular visitor-center exhibit. Maintain a clear path through the middle.
  const info=canvas(448,612,(c,w,h)=>{
    c.fillStyle='#fff9e7';c.fillRect(0,0,w,h)
    c.fillStyle='#2a383a';c.textAlign='center';c.font='bold 42px Georgia';c.fillText('Welcome to',w*.5,66)
    c.font='bold 51px Georgia';c.fillText('Harvard Square',w*.5,124)
    c.fillStyle='#1d5550';c.fillRect(24,155,w-48,312)
    c.fillStyle='#7aae87'
    for(let i=0;i<110;i++)c.fillRect(25+rand()*362,156+rand()*292,rand()*35,rand()*18)
    c.lineWidth=6;c.strokeStyle='#ffe4bb'
    for(let j=0;j<2;j++)for(let i=0;i<6;i++){
      c.beginPath()
      c.moveTo(j?70+i*59:24,j?155:225+i*42)
      c.lineTo(200,335)
      c.lineTo(j?50+i*60:424,j?467:247+i*43);c.stroke()
    }
    c.beginPath();c.fillStyle='#ff7247';c.arc(200,335,16,0,TAU);c.fill()
    c.fillStyle='#283e3c';c.font='bold 27px Arial';c.fillText('MAPS   /   EVENTS   /   GUIDES',224,529)
    c.font='26px Georgia';c.fillText('Cambridge, Massachusetts',224,574)
  })
  const xSign=-.97,zSign=3.22
  for(const sy of [-1,1]){
    for(const sx of [-1,1])box(xSign+sx*.342,.548,zSign+sy*.18,.044,1.158,.055,0x262823,solid,[sy*-.284,0,0])
    box(xSign,.592,zSign+sy*.172,.67,.961,.05,0x453b31,solid,[-sy*.284,0,0])
  }
  part(sheet,xSign,.599,zSign+.206,.592,.847,1,0xffffff,new T.MeshBasicMaterial({map:info}),[-.284,0,0])
  shadow(xSign,zSign,1.2,1.35)

  // Visitor information rack and the freestanding blackboard at the open doors.
  const flyer=new T.MeshBasicMaterial({map:info})
  box(3.042,1.005,1.56,.086,1.88,.073,ivory)
  box(3.042,.038,1.56,.89,.073,.54,ivory)
  box(3.042,1.68,1.58,.89,1.23,.066,ivory)
  face(3.042,1.685,1.618,.823,1.158,flyer)
  for(const x of [-4.31,-3.54,-2.72,-1.89]){
    box(x,1.04,-.29,1.03,1.78,.069,0xdeceac)
    for(let j=0;j<4;j++){
      const y=.52+j*.357
      for(let i=0;i<3;i++)box(x+(i-1)*.24,y,-.228,.189,.247,.06,pick([0x943424,0x1d596d,0x575d55,0xf4c566]))
      box(x,y-.14,-.253,1.04,.039,.13,ivory)
    }
  }
  for(const side of [-1,1]){
    const x=side*2.89,z=1.901
    for(let i=0;side<0&&i<7;i++){
      box(x+(i-3)*.096,1.67,z,.01,1.785,.012,ivory)
      box(x,.972+.226*i,z,.588,.012,.012,ivory)
    }
    for(let j=0;side<0&&j<3;j++)for(let k=-1;k<=1;k++){
      const X=x+k*.175,y=1.29+j*.37
      box(X,y,z+.05,.159,.233,.074,pick([0xeeac62,0x789387,0xb78151]))
      face(X,y,z+.09,.154,.214,flyer,0,pick([0xffdeb8,0xc3e6e8,0xfff8ed]))
      box(X,y-.062,z+.099,.174,.012,.01,ivory)
    }
    for(const i of [3.12,4.17,4.53]){
      const p=side*i
      part(cylinder,p,1.133,.846,.125,.211,.125,0xa94f33)
      for(let i=0;i<28;i++){
        const az=rand()*TAU
        part(sphere,p+.14*Math.sin(az),1.266+rand()*.14,.846+.14*Math.cos(az),.045,.124,.017,
          pick([0x315431,0x8c953d,0x345230]),solid,[rand()*1.2,az,.2])
      }
    }
    box(side*3.65,1.193,.75,.419,.275,.067,0x282a2a)
    box(side*3.65,1.073,.75,.053,.199,.053,iron)
    box(side*3.65,1.019,.75,.25,.019,.168,iron)
  }
  // Warm pools under pendants, without adding lights for every fixture.
  const halo=canvas(128,128,c=>{
    const g=c.createRadialGradient(64,64,0,64,64,64)
    for(const [t,a] of [[0,.88],[.086,.47],[.31,.18],[.58,.06],[1,0]])g.addColorStop(t,'rgba(255,186,94,'+a+')')
    c.fillStyle=g;c.fillRect(0,0,128,128)
  })
  const haloMat=new T.SpriteMaterial({map:halo,transparent:true,blending:T.AdditiveBlending,depthWrite:false})
  function aura(x,y,z,w){
    const o=new T.Sprite(haloMat)
    o.scale.set(w,w,1);o.position.set(x,y,z);scene.add(o)
  }
  for(const s of [-1,1]){
    for(let k=0;k<3;k++)aura(s*(2.5+k),2.48,1,1.35)
    for(const x of [s<0?3.71:2.947,6.08])aura(s*x,2.66,3.68,1.18)
    const lamp=new T.PointLight(0xffb768,7,5.75)
    lamp.position.set(s*3.56,2.32,1.35);scene.add(lamp)
  }
  const bay=()=>{
    const map=canvas(256,384,(c,w,h)=>{
      const g=c.createLinearGradient(0,0,0,h)
      g.addColorStop(0,'#7e92a2');g.addColorStop(.65,'#32454e');g.addColorStop(1,'#152a2e')
      c.fillStyle=g;c.fillRect(0,0,w,h)
      const height=rand()*170+25
      for(let y=0;y<height;y+=8){
        c.fillStyle='#b9b8ad';c.fillRect(0,y,w,5)
        c.fillStyle='#8e877f';c.fillRect(0,y+5,w,3)
      }
      c.fillStyle='#18272c88'
      for(let i=0;i<15;i++)c.fillRect(i*20,245+rand()*48,20,130)
      const shade=c.createLinearGradient(0,0,44,14)
      shade.addColorStop(0,'#090909ad');shade.addColorStop(1,'#09090900')
      c.fillStyle=shade;c.fillRect(0,0,w,h)
    })
    return new T.MeshStandardMaterial({map,roughness:.43})
  }
  const bays=Array.from({length:6},bay)
  // Eastward over Massachusetts Avenue. The nearby Yard end bay is oblique
  // to the kiosk. Further south the tall gridded elevation is across Dunster.
  // Local metres converted from municipal building rows 7399, 7623 and 16975.
  function frameAt(x,z,yaw=0){
    spatial=new T.Matrix4().makeRotationY(yaw).setPosition(x,0,z)
  }
  function yardBlock(x,z,yaw,w,d,portico){
    frameAt(x,z,yaw)
    const span=w,h=14.5
    box(0,h/2,-d/2,w,h,d,0x754137)
    face(0,h/2,.025,w,h,wallFinish(w,h),0,0xe6d1bd)
    box(0,.45,.1,w,.91,.31,0x908374)
    for(const s of [-1,1]){
      face(s*(w/2+.017),h*.5,-d/2,d,h,wallFinish(d,h),s*PI/2,0xd8c0a5)
      for(let k=0;k<Math.floor(d/3.44);k++){
        const v=-(k+.56)*3.44,u=s*(w/2+.15)
        for(const y of [3.4,7.9,12.2]){
          box(u,y,v,.24,2.68,1.48,ivory)
          face(u+s*.14,y,v,1.23,2.43,pick(bays),s*PI/2)
          box(u+s*.15,y,v,.037,.053,1.28,ivory)
          box(u+s*.15,y,v,.04,2.45,.058,ivory)
        }
      }
    }
    for(const y of [1.35,13.88,14.08,14.46])box(0,y,.208,w+.53,.18,.55,ivory)
    const n=portico?5:10
    for(let i=0;i<n;i++){
      const u=w*((i+.5)/n-.5)
      for(const [y,height] of [[4,3.07],[8.19,4.02],[12.25,1.88]]){
        box(u,y,.111,1.8,height+.208,.194,0x492618)
        box(u,y,.203,1.6,height+.12,.141,ivory)
        face(u,y,.28,1.42,height,pick(bays))
        for(let j=-1;j<=1;j++)box(u+j*.36,y,.306,.039,height,.054,ivory)
        for(let j=-1;j<=1;j++)box(u,y+j*height/4,.31,1.46,.046,.052,ivory)
        box(u,y-height/2-.095,.28,1.85,.142,.344,ivory)
      }
    }
    if(portico){
      // The columned pediment faces the square along the oblique long wall.
      frameAt(-10.60,-29.49,.927)
      w=19.21
      box(0,7.22,-.29,w,14.44,.56,0x914e36)
      face(0,7.22,.004,w,14.44,wallFinish(w,14.44),0,0xe6c8a7)
      for(const h of [.35,.67,.92,1.27,13.72,13.94,14.3])
        box(0,h,.37,w+.54,.21,.79,ivory)
      for(let i=0;i<5;i++){
        const x=(i-2)*3.77
        for(const [y,h] of [[3.46,3.38],[8.05,3.05],[12.11,1.93]]){
          box(x,y,.12,1.99,h+.25,.19,ivory)
          face(x,y,.222,1.80,h,pick(bays))
          for(const q of [-1,0,1]){
            box(x+q*.45,y,.25,.044,h,.043,ivory)
            box(x,y+h*q/4,.25,1.81,.052,.045,ivory)
          }
          if(y===8.05){
            for(let k=0;k<=20;k++){
              const a=k*PI/20
              box(x+Math.cos(a)*.951,y+h/2+.922*Math.sin(a),.17,.18,.18,.194,ivory)
            }
          }
        }
      }
      for(let i=1;i<44;i++)box((i-22)*w/44,14.31,.51,.144,.18,.66,ivory)
      for(const q of [-1,1])box(q*9.92,7.35,.27,.72,14.27,.6,0x8c4936)

      for(let i=0;i<=n;i++){
        const u=(w-.3)*(i/n-.5)
        part(cylinder,u,7.65,.6,.36,12.59,.36,0xe1cdae)
        for(const y of [1.53,1.71,13.39,13.57,13.82])box(u,y,.603,.908,.16,.89,ivory)
        for(const s of [-1,1])part(ring,u+.28*s,13.21,.992,.169,.169,.185,ivory)
      }
      for(const s of [-1,1]){
        line([s*w*.518,14.44,.61],[0,17.72,.61],.21,ivory)
        line([s*w*.518,14.79,.59],[0,18,.59],.083,ivory)
      }
      for(let i=0;i<100;i++){
        const x=w*((i+.5)/100-.5),rise=3.21*(1-2*Math.abs(x)/w)
        box(x,14.37+rise/2,.25,w/100+.01,rise,.42,0x994d38)
      }
      for(let j=-11;j<=11;j++){
        const y=Math.sqrt(121-j*j)*.118
        box(j*.115,14.56+y/2,.474,.123,y+.012,.042,0x544739)
        box(j*.115,14.56+y,.509,.158,.124,.065,ivory)
      }
    }
    frameAt(x,z,yaw)
    for(let i=0;i<27;i++)box(0,h+3.08-i*.117,-d/2,span*.27+.027*span*i,.14,Math.max(d-9+i*.337,1),0x4c4844)
    for(const s of [-1,1])box(s*w*.298,16.21,-d*.33,1.26,5,1.11,0x794232)
    spatial=null
  }
  yardBlock(-29.3,-19.8,-.644,16.79,38,true)
  yardBlock(-69,-10,-.185,51,13,false)
  yardBlock(-7,-63,-.117,38,14,false)
  // Southern skyline. Its western face is perpendicular to the kiosk front.
  frameAt(36.3,-44.85,-PI/2)
  box(0,23.55,-9,28,47.1,18,0x707477)
  for(let y=3;y<47;y+=3.78){
    box(0,y,.13,28.3,.49,.54,0xd1cdbe)
    for(let i=0;i<17;i++){
      const x=i*1.62-13
      face(x,y+1.86,.1,1.59,3.23,pick(bays))
      box(x-.804,y+1.77,.24,.141,3.59,.49,0xd3d3ca)
    }
  }
  for(let y=3;y<47;y+=3.78){
    box(14.26,y,-9,.58,.49,18,0xd1cdbe)
    for(let i=0;i<11;i++){
      const b=-.78-1.63*i
      face(14.11,y+1.86,b,1.56,3.23,pick(bays),PI/2)
      box(14.26,y+1.77,b+.78,.49,3.59,.141,0xd3d3ca)
    }
  }
  spatial=null
  frameAt(0,0,-.79)
  box(0,-.042,-25,125,.28,16,0xb1a193)
  box(0,.43,-22.5,117,.76,.68,0x875644)
  box(0,.887,-22.5,117,.188,.78,0xceb597)
  for(let x=-48;x<46;x+=3.24){
    box(x,1.39,-22.51,.55,2.78,.53,0x713929)
    box(x,2.80,-22.51,.67,.16,.64,0xc2b09d)
    for(let k=1;k<=14;k++)box(x+k*.212,1.728,-22.51,.045,1.62,.045,0x191e1d)
    for(const y of [1.22,2.31])box(x+1.62,y,-22.509,3.24,.061,.055,0x223031)
  }
  spatial=null
  // Distant silhouettes leave the Harvard Yard and Smith Center sightlines clear.
  for(let j=0;j<16;j++){
    const a=j*PI/8,h=12+rand()*11
    box(Math.sin(a)*73,h/2,Math.cos(a)*73,31,h,19,pick([0x835347,0x744239,0x835144]),solid,[0,a,0])
    for(let k=0;k<4;k++)box(Math.sin(a)*73,k*3.1+1.98,Math.cos(a)*73,31.12,1.78,19.08,0x504b4b,solid,[0,a,0])
  }
  const grovePoints=[[-15,-18,5.61],[-21.7,-13.4,4.4],[-5.5,-27.46,4.82],[3.61,-35,6.82],[9,-42.7,8.4],[-26,-13,4.92],[-35,-8.7,6.1],[-17,-39,7.7],[-13,-47,6.43],[-1,-47,6.62],[25,-46,5.39],[-33,-6,5.4],[14.4,-38,5.1],[19,-46,4.8],[22,-18,4.72],[30,-15,4.64],[25,-12,3.85],[-30,6,4.25],[-18,-15,3.81],[-37,5,4.66],[9,-29,5.23]]
  // Station furnishings, traditional fluted poles, globes and benches.
  for(const [x,z] of [[-8.6,8.3],[11.4,11.4],[-15.7,-13.3],[11.1,-21.8]]){
    shadow(x,z,1.44,1.44);
    for(const [r,y,h] of [[.22,.18,.34],[.16,.5,.52],[.20,.87,.18],[.09,2.53,3.35],[.16,4.17,.17],[.23,4.27,.09]])
      part(cylinder,x,y,z,r,h,r,0x1c2a28);
    part(sphere,x,4.62,z,.23,.36,.23,0xffebbb,glow);
    aura(x,4.69,z+.215,1.85)
    part(cylinder,x,4.96,z,.106,.078,.106,0x1c2a28);
  }
  for(const [x,z] of [[-11.2,1.82],[11,1.53]]){
    for(let j=0;j<5;j++)box(x,.46,z+.077*j,2.45,.052,.068,0xa86a34);
    for(let j=0;j<4;j++)box(x,.58+.093*j,z-.07,2.45,.084,.042,0xac6e38);
    for(const i of [-.92,.92]){
      box(x+i,.43,z+.13,.09,.084,.57,iron);
      box(x+i,.47,z-.121,.083,.94,.083,iron);
      box(x+i,.23,z+.31,.083,.46,.083,iron);
    }
    shadow(x,z,3.47,1.12);
  }
  // Bicycle locked at a rail just past the west end. Both wheels sit on the
  // plaza, with the frame and fork meeting their axles at 34 cm.
  function bicycle(x,z,colour){
    const local=(dx,dy,dz=0)=>[x+dx,dy,z+dz]
    const rod=(a,b,r=.019,c=colour)=>line(local(...a),local(...b),r,c)
    const aft=[-.53,.342],front=[.53,.342],crank=[-.095,.304],seat=[-.23,.82],bar=[.395,.79]
    for(const cx of [-.53,.53]){
      part(ring,x+cx,.342,z,.322,.322,.322,0x171617)
      part(ring,x+cx,.342,z,.297,.297,.093,0xaca7a3)
      part(cylinder,x+cx,.342,z,.034,.132,.034,0x756e66,solid,[PI/2,0,0])
      for(let j=0;j<18;j++){
        const a=TAU*j/18
        rod([cx,.342,.045*(j%2?1:-1)],[cx+.299*Math.cos(a),.342+.299*Math.sin(a)],.0028,0xbeb8ad)
      }
      shadow(x+cx,z,.67,.27)
    }
    for(const [a,b] of [[aft,crank],[aft,seat],[crank,seat],[seat,bar],[bar,front],[bar,crank]])rod(a,b)
    rod(crank,[-.25,.942],.017,iron)
    rod(bar,[.344,1.01],.016,iron)
    rod([.344,1.01,-.31],[.344,1.01,.31],.019,iron)
    for(const side of [-1,1])rod([.344,1.01,.31*side],[.23,.94,.31*side],.022,dark)
    part(sphere,x-.24,.951,z,.14,.043,.082,dark)
    part(ring,x-.095,.304,z+.05,.099,.099,.11,iron)
    rod([-.095,.304,.063],[.015,.208,.063],.014,iron)
    box(x+.015,.208,z+.1,.072,.031,.141,dark)
    for(const u of [-.18,.18])rod([u,0,-.13],[u,.811,-.13],.033,iron)
    rod([-.18,.81,-.13],[.18,.81,-.13],.033,iron)
  }
  bicycle(-8.32,5.09,0x2d6774)
  bicycle(8.25,5.15,0x8e2623)
  const grove=new T.Group()
  scene.add(grove)
  await canopies(T,grove,grovePoints)
  for(const branch of grove.children){
    if(branch.name.includes('leaf sprays')){
      const colour=branch.geometry.attributes.color
      for(let i=0;i<colour.count;i++){
        const green=colour.getY(i)
        const autumn=branch.geometry.attributes.position.getX(i)<-11
        colour.setXYZ(i,green*(autumn?1.39:.62),green*(autumn?.62:.93),.48*colour.getZ(i))
      }
    }
  }
  for(let i=0;i<740;i++){
    const x=(rand()-.5)*23, z=3.6+rand()*5.56;
    part(sheet,x,.023,z,.028+rand()*.069,.03+rand()*.042,1,pick([0x823b24,0xc2862c,0xc59247]),solid,[-PI/2,0,rand()*PI]);
  }
  for(const [g,by] of group)for(const [m,batch] of by){
    const mesh=new T.InstancedMesh(g,m,batch.length);
    batch.forEach(([matrix,c],i)=>{mesh.setMatrixAt(i,matrix);mesh.setColorAt(i,c);});
    mesh.castShadow=!m.transparent && m!==pavers && m!==glow;
    mesh.receiveShadow=true;
    scene.add(mesh);
  }
  const crowd=new T.Group()
  scene.add(crowd)
  const walk=await people(T,crowd,{cast,yaw:0})
  crowd.traverse(o=>{if(o.isInstancedMesh&&!o.material.transparent)o.castShadow=true})
  function frame(t) {

    walk(t)
    const a=-.265+t*.61,r=16.72-4.53*t;
    camera.position.set(Math.sin(a)*r,1.57+.25*t,Math.cos(a)*r+.33);
    camera.lookAt(.24,3.10-.66*t,1.75);
  }
  frame(0);
  return {scene,camera,frame,crowd};
}
