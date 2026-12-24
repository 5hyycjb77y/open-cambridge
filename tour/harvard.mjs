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
  scene.fog=new T.FogExp2(0xf5b587,.0115);
  const light=new T.DirectionalLight(0xffcc91,2.92);
  light.position.set(-23,14,19);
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
  function part(g,x,y,z,w,h,d,c,mat=solid,q=null) {
    let by=group.get(g);
    if(!by) group.set(g,by=new Map());
    let batch=by.get(mat);
    if(!batch) by.set(mat,batch=[]);
    obj.position.set(x,y,z); obj.scale.set(w,h,d);
    if(q?.isQuaternion)obj.quaternion.copy(q);
    else obj.rotation.set(...(q || [0,0,0]));
    obj.updateMatrix();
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
  part(sheet,0,0,0,41,41,1,0xffffff,pavers,[-PI/2,0,0])
  box(0,-.10,-8,115,.16,82,0x615854)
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
  for(const z of [-4.9,5.6,9.3,13.5]){
    for(let x=-18;x<18;x+=1.22)box(x,.003,z,1.215,.008,.22,pick([0xaa9780,0xb3a590,0xb2a08b]));
  }
  for(let i=0;i<220;i++)box(-10.9+.10*i,.004,5.85,.078,.01,.102,0x4b4038);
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
  const heading=textMaterial('CAMBRIDGE   •   KiOSK',null,'#fff4dc','bold 77px Arial')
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
  shadow(0,0,23,12);
  // Eight masonry piers, limestone imposts and stacked brick bands.
  for(const x of [-7.2,-2.12,2.12,7.2])for(const z of [-2.82,2.82]){
    box(x,1.57,z,.455,3.14,.455,0xa8997f);
    box(x,.21,z,.50,.42,.50,0x746f64);
    for(let j=0;j<6;j++){
      const y=.42+j*.43;
      box(x,y+.077,z,.479,.154,.479,ivory);
      for(let k=0;k<4;k++){
        const shift=k%2?.035:-.035;
        for(let s of [-1,1])box(x+s*.117+shift*.5,y+.192+k*.068,z,.224-s*shift,.059,.469,pick([0x6d3020,0x873829,0x7c3424,0x5b2d25]));
      }
    }
    for(let i=0;i<3;i++)box(x,3.01+i*.061,z,.54+i*.065,.069,.54+i*.065,ivory);
    shadow(x,z,1.25,1.25);
  }
  for(const s of [-1,1]){
    for(const side of [-1,1]){
      const x=s*4.66,z=side*2.82;
      box(x,.475,z,4.64,.95,.30,0x766053);
      face(x,.50,z+.163*side,4.62,.91,brickM,side>0?0:PI);
      box(x,1,z,4.7,.131,.40,ivory);
      face(x,2.08,z+.072*side,4.68,2,glass,side>0?0:PI);
      for(let i=0;i<=8;i++)box(x-2.30+i*.575,2.08,z,.04,2.05,.16,dark);
      for(const y of [1.07,2.65,3.08])box(x,y,z,4.7,.06,.16,dark);
      box(s*5.19,3.17,side*3.99,6.72,.13,.20,dark);
    }
    face(s*7.358,.5,0,5.3,.91,brickM,s*PI/2)
    for(const y of [.48,1,2.67,3.06])box(s*7.2,y,0,.3,y===.48?.94:.11,5.3,y===.48?0x764232:y===1?ivory:dark);
    for(let z=-2.5;z<=2.51;z+=.625)box(s*7.2,2.04,z,.14,2,.045,dark);
    face(s*7.23,2.07,0,5.3,2.05,glass,PI/2*s);
    // Glazed doors leave a view through the restored public space.
    for(const x of [-1.85,-.91,.91,1.85]){
      box(x,1.54,s*2.85,.09,3.08,.12,dark);
      if(Math.abs(x)<1)box(x*.88,1.14,s*2.97,.036,.67,.06,brass);
    }
    for(const x of [-1.38,1.38])face(x,1.53,s*2.85,.89,2.96,glass,s>0?0:PI);
    box(0,2.77,s*2.85,3.85,.12,.13,dark);
    box(0,.035,s*2.85,3.84,.07,.26,0x86776b);
    for(const x of [-6.3,-3.3,3.3,6.3])disk(x,3.06,s*3.48,.16);
  }
  // Vaulted canopy. Copper sheets run over the main roof and cross vault.
  function arch(cross) {
    const span=cross?2.06:4.15, y0=cross?3.27:3.26, rise=cross?1.20:.63;
    const L=cross?8.46:17.02;
    const n=36;
    const points=[];
    for(let i=0;i<=n;i++){
      const u=i/n*2-1;
      points.push([span*u,y0+rise*(1-u*u)]);
    }
    const local=(x,y,z)=>cross?[x,y,z]:[z,y,x];
    for(let i=0;i<n;i++){
      const [a,b]=points[i],[x,y]=points[i+1],w=Math.hypot(x-a,y-b);
      const rot=cross?[0,0,Math.atan2(y-b,x-a)]:[-Math.atan2(y-b,x-a),0,0];
      const pos=local((a+x)/2,(b+y)/2,0);
      box(...pos,cross?w+.008:L,.102,cross?L:w+.008,0x353234,solid,rot);
      box(pos[0],pos[1]-.062,pos[2],cross?w:L,.027,cross?L:w,0xf4dcac,solid,rot);
      for(const s of [-1,1]){
        for(let j=0;j<3;j++)line(local(a,b-j*.07,s*(L/2+.022*j)),local(x,y-j*.07,s*(L/2+.022*j)),j===1?.064:.034,j===1?iron:0x524941);
        if(cross)part(sphere,a,b-.152,s*4.315,.02,.02,.024,brass);
      }
      if(!cross){
        for(let q=-8;q<=8;q+=.80)line([q,b+.052,a],[q,y+.052,x],.018,0x665f51);
      }
    }
  }
  arch(false);arch(true);
  for(const z of [-4.18,4.18]){
    for(const s of [-1,1])for(let j=0;j<3;j++)box(5.27*s,3.27-j*.075,z,6.49,.072,.085+j*.025,j===1?0x716457:dark);
    for(let x=-8.4;x<8.5;x+=.105)if(Math.abs(x)>2.02)box(x,3.10,z*1.014,.056,.054,.072,iron);
  }
  // Two-line arched metal station fascia with illuminated enamel lettering.
  const sign=canvas(1536,512,(c,w,h)=>{
    c.beginPath(); c.moveTo(0,512); c.quadraticCurveTo(768,-488,1536,512);c.closePath();
    const g=c.createLinearGradient(0,0,w,h);
    g.addColorStop(0,'#160f0d');g.addColorStop(.38,'#3d4140');g.addColorStop(.54,'#201e1e');g.addColorStop(1,'#131319');
    c.fillStyle=g;c.fill();
    c.textBaseline='middle';c.textAlign='center'; c.font='900 145px Arial';
    function letter(a,x,y,r) {
      c.save();c.translate(x,y);c.rotate(r);c.scale(.74,1);c.shadowColor='#ff372f';c.shadowBlur=22;
      c.lineWidth=11;c.strokeStyle='#b12428';c.strokeText(a,0,0);c.fillStyle='#fff3db';c.fillText(a,0,0);c.restore();
    }
    [...'HARVARD'].forEach((a,i)=>letter(a,768+(i-3)*135,148+15*(i-3)**2,(i-3)*.16));
    [...'SQUARE'].forEach((a,i)=>letter(a,768+(i-2.5)*119,377,0));
  });
  const signMat=new T.MeshBasicMaterial({map:sign,alphaTest:.4});
  face(0,3.70,4.30,4.09,1.20,signMat);
  box(0,3.12,4.231,4.19,.086,.17,iron);
  // Information counter, guides and hand-drawn event posters.
  for(let side of [-1,1]){
    const x=side*4.91;
    box(x,.57,.62,3.8,1.14,.78,0xb68a59);
    for(let j=0;j<3;j++){
      box(x,.22+.35*j,1.04,3.8,.06,.42,0xedcf95);
      for(let i=0;i<21;i++){
        const h=.14+rand()*.13;
        box(x-1.72+i*.17,.258+.35*j+h/2,1.14,.154,h,.126,pick([0x8d3326,0xa28360,0x38666c,0xd1bb9b,0x262833]));
      }
    }
    box(x,1.18,.70,4.1,.13,1.13,0xf6d8aa);
    for(let j=-1;j<=1;j++){
      disk(x+j,2.58,1,.27);
      line([x+j,2.59,1],[x+j,3.62,1],.016,dark);
    }
    for(const q of [side*3.5,side*5.72]){
      const art=canvas(210,290,(c,w,h)=>{
        c.fillStyle='#eedcb2';c.fillRect(0,0,w,h);c.fillStyle='#213b3d';c.font='bold 29px Georgia';c.fillText('Cambridge',22,38);
        c.fillStyle=pick(['#922319','#123652','#02564d']);c.fillRect(17,55,176,196);
        c.fillStyle='#eb9d49';c.beginPath();c.arc(108,132,56,0,TAU);c.fill();
        for(let j=0;j<14;j++){c.fillStyle=pick(['#15292f','#b05231','#efdcaa']);c.fillRect(17+j*12.4,140+rand()*62,12,68);}
        c.fillStyle='#132b2c';c.font='bold 11px Arial';c.fillText('M A S S A C H U S E T T S',22,277);
      });
      face(q,2.04,2.53,.61,.88,new T.MeshBasicMaterial({map:art}));
      box(q,2.04,2.48,.66,.94,.05,brass);
      line([q,2.55,2.49],[q,3.24,2.49],.01,dark);
    }
  }
  // Timber ceiling, projecting eave joists and exposed iron ribs.
  const timber=new T.MeshStandardMaterial({roughness:.77,emissive:0x452610,emissiveIntensity:.42})
  for(let i=0;i<90;i++){
    const z=(i-44.5)*8.2/90, y=3.26+.63*(1-z*z/(4.15*4.15))
    box(0,y-.094,z,16.98,.031,.089,pick([0xf3c793,0xf4d6a9,0xf7d0a1]),timber,[Math.atan(.073*z),0,0])
  }
  for(const x of [-8.43,-7.2,-5.8,-4.6,-3.3,-2.12,2.12,3.3,4.6,5.8,7.2,8.43]){
    for(let i=0;i<21;i++){
      const a=(i/21-.5)*8.26,b=a+8.26/21
      const under=z=>3.087+.63*(1-z*z/(4.15*4.15))
      line([x,under(a),a],[x,under(b),b],.069,iron)
    }
    for(const s of [-1,1]){
      box(x,3.035,s*2.9,.095,.245,.11,iron)
      box(x,3.03,s*3.37,.115,.084,1.24,iron)
    }
  }
  for(const z of [-3.95,-2.85,2.85,3.95]){
    box(0,3.033,z,16.88,.131,.092,iron)
    box(0,2.969,z,16.88,.025,.125,0x584e43)
  }
  // Brass hardware and two doors standing open to the plaza.
  for(const s of [-1,1]){
    for(const z of [2.88,3.72])box(s*.937,1.385,z,.072,2.77,.066,dark)
    for(const y of [.068,2.71])box(s*.937,y,3.3,.079,.086,.87,dark)
    face(s*.937,1.39,3.3,.82,2.66,glass,-s*PI/2)
    for(const y of [.76,1.44])line([s*.935,y,3.56],[s*.837,y,3.56],.013,brass)
    line([s*.837,.7,3.56],[s*.837,1.5,3.56],.019,brass)
    box(s*2.1,1.135,3.069,.37,.198,.059,0x272728)
    part(cylinder,s*2.1,1.135,3.115,.074,.041,.074,0xb9ac95,solid,[PI/2,0,0])
    part(cylinder,s*2.1,1.135,3.143,.043,.017,.043,0x527497,solid,[PI/2,0,0])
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
  const xSign=-1.74,zSign=4.08
  for(const sy of [-1,1]){
    for(const sx of [-1,1])box(xSign+sx*.342,.548,zSign+sy*.18,.044,1.158,.055,0x262823,solid,[sy*-.284,0,0])
    box(xSign,.592,zSign+sy*.172,.67,.961,.05,0x453b31,solid,[-sy*.284,0,0])
  }
  part(sheet,xSign,.599,zSign+.206,.592,.847,1,0xffffff,new T.MeshBasicMaterial({map:info}),[-.284,0,0])
  shadow(xSign,zSign,1.2,1.35)
  face(0,2.78,2.931,1.64,.149,heading)
  const flyer=new T.MeshBasicMaterial({map:info})
  for(const side of [-1,1]){
    const x=side*3.08,z=2.245
    for(let i=0;i<7;i++){
      box(x+(i-3)*.096,1.67,z,.01,1.785,.012,ivory)
      box(x,.972+.226*i,z,.588,.012,.012,ivory)
    }
    for(let j=0;j<3;j++)for(let k=-1;k<=1;k++){
      const X=x+k*.175,y=1.29+j*.37
      box(X,y,z+.05,.159,.233,.074,pick([0xeeac62,0x789387,0xb78151]))
      face(X,y,z+.09,.154,.214,flyer,0,pick([0xffdeb8,0xc3e6e8,0xfff8ed]))
      box(X,y-.062,z+.099,.174,.012,.01,ivory)
    }
    for(const i of [3.92,5.67,6.36]){
      const p=side*i
      part(cylinder,p,1.369,1.086,.125,.211,.125,0xa94f33)
      for(let i=0;i<28;i++){
        const az=rand()*TAU
        part(sphere,p+.14*Math.sin(az),1.54+rand()*.14,1.086+.14*Math.cos(az),.045,.124,.017,
          pick([0x315431,0x8c953d,0x345230]),solid,[rand()*1.2,az,.2])
      }
    }
    box(side*4.68,1.429,1.02,.419,.275,.067,0x282a2a)
    box(side*4.68,1.309,1.017,.053,.199,.053,iron)
    box(side*4.68,1.251,1.033,.25,.019,.168,iron)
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
    for(let k=0;k<3;k++)aura(s*(3.91+k),2.48,1,1.25)
    for(const x of [3.3,6.3])aura(s*x,2.974,3.49,1.35)
    const lamp=new T.PointLight(0xffb768,7,5.75)
    lamp.position.set(s*4.49,2.44,1.45);scene.add(lamp)
  }
  // Across the plaza the bank's stone pediment, clock and roof lettering
  // establish the viewpoint. The block beyond is a massing study.
  // Lit bookcases behind shop glass. The upper shadows and warm pools sit
  // behind real projecting jambs, so sight lines change across the orbit.
  const displays=Array.from({length:5},(_,index)=>{
    const map=canvas(512,512,(c,w,h)=>{
      c.fillStyle=index%2?'#291d1c':'#273130'
      c.fillRect(0,0,w,h)
      for(let i=0;i<3;i++){
        const x=i*166+13
        c.fillStyle='#513329';c.fillRect(x,46,154,411)
        for(let j=0;j<6;j++){
          const y=104+65*j
          for(let u=x+6;u<x+142;u+=8+rand()*6){
            const height=28+25*rand(),b=5+6*rand()
            c.fillStyle=pick(['#65534a','#e29766','#e6c993','#5a7974','#413837','#8a3531','#c4b182'])
            c.fillRect(u,y-height,b,height)
            c.fillStyle='#faedca6a';c.fillRect(u+1,y-height+5,b-1,3)
          }
          c.fillStyle='#916743';c.fillRect(x,y,154,7)
          c.fillStyle='#261d19';c.fillRect(x,y+7,155,8)
        }
        const a=c.createRadialGradient(x+80,60,1,x+80,60,165)
        a.addColorStop(0,'#fffac4df');a.addColorStop(.43,'#ffad5260');a.addColorStop(1,'#ffaf5d00')
        c.fillStyle=a;c.fillRect(x-79,0,312,225)
        c.fillStyle='#ffefad';c.fillRect(x+49,33,65,7)
      }
      c.fillStyle='#2a2224';c.fillRect(0,445,512,67)
      c.fillStyle='#0f1a20';c.fillRect(0,0,512,15)
    })
    return new T.MeshBasicMaterial({map,color:index%2?0xd7ccb9:0xb5a88f})
  })
  const lobby=new T.MeshBasicMaterial({map:canvas(384,350,c=>{
    const panel=c.createLinearGradient(0,0,0,350)
    panel.addColorStop(0,'#342d2a');panel.addColorStop(.33,'#a07e55')
    panel.addColorStop(.72,'#5f4238');panel.addColorStop(1,'#1a2023')
    c.fillStyle=panel;c.fillRect(0,0,384,350)
    for(let i=0;i<3;i++){
      c.fillStyle='#ffdeb2';c.fillRect(29+119*i,43,74,6)
      c.fillStyle='#332b21';c.fillRect(58+119*i,117,36,104)
      c.fillStyle='#e8c69f';c.fillRect(61+119*i,120,30,97)
      c.fillStyle='#34545b';c.fillRect(62+119*i,164,28,49)
    }
    c.fillStyle='#281d1b';c.fillRect(0,233,384,73)
    c.fillStyle='#d5ba91';c.fillRect(0,225,384,8)
  })})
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
  function frontage(x,z,w,floors,colour,name,bank=false){
    const h=4.75+3.45*floors;
    const wall=wallFinish(w,h);
    box(x,h/2,z-7,w,h,14,0x896d58);
    face(x,h/2,z+.01,w,h,wall,0,colour);
    for(const [y,d] of [[.42,.75],[4.05,.23],[4.32,.10],[h-.93,.25],[h-.67,.11],[h-.37,.29]]){
      box(x,y,z+.08,w+.07,d,.46,ivory);
      box(x,y-d/2-.07,z+.10,w,.11,.18,0x4f3c32);
    }
    const n=Math.max(3,Math.round(w/3.48));
    for(let j=0;j<=n;j++){
      const u=x-w/2+w*j/n;
      if(bank||j===0||j===n){
        box(u,h/2,z+.145,.37,h,.3,ivory);
        for(let y=.35;y<h-1;y+=.52)box(u,y,z+.301,.41,.024,.027,0x84755e);
      }
      if(j===n)continue;
      const cx=u+w/n*.5;
      for(let row=0;row<floors;row++){
        const y=6.08+3.45*row;
        box(cx,y,z+.077,1.98,2.47,.11,0x412b21);
        const tint=pick([0x526269,0x243034,0x445658,0x26383c,0x39454c,0xdba967]);
        box(cx,y,z+.143,1.75,2.18,.04,tint);
        face(cx,y,z+.172,1.72,2.16,pick(bays))
        face(cx,y,z+.18,1.72,2.16,glass);
        for(const i of [-1,1]){
          box(cx+i*.91,y,z+.23,.105,2.31,.17,ivory);
          box(cx,y+i*1.19,z+.23,2.13,.145,.37,ivory);
        }
        for(let i=-2;i<=2;i++)box(cx+i*.295,y,z+.214,i===0?.055:.023,2.18,.033,ivory);
        for(let i=-1;i<=1;i++)box(cx,y+i*.55,z+.218,1.8,i===0?.085:.033,.05,ivory);
        box(cx,y+1.24,z+.356,.213,.25,.173,ivory);
      }
      box(cx,1.81,z+.15,w/n-.26,3.6,.13,0x2a2422);
      face(cx,1.56,z+.263,w/n-.38,2.49,bank?lobby:pick(displays))
      for(const f of [-.44,-.16,.16,.44])box(cx+w/n*f,1.56,z+.358,.076,2.55,.127,0x211e1a)
      face(cx,1.56,z+.41,w/n-.37,2.49,glass);
    }
    const col=pick([0x4f1e1b,0x182b2b,0x1d2c33]);
    box(x,3.24,z+.53,w-.18,.79,.31,col);
    face(x,3.24,z+.698,Math.min(w-1,10),.72,textMaterial(name,null,'#faf1d2','bold 106px Georgia'));
    if(bank){
      for(let s of [-1,1]){
        line([x+s*5,h-.46,z+.31],[x,h+1.45,z+.31],.19,ivory);
        line([x+s*5,h-.23,z+.31],[x,h+1.72,z+.31],.08,ivory);
        for(let k=0;k<27;k++)box(x+s*(k+.5)*.18,h-1,z+.04,.183,4.51-.13*k,.26,0x834130);
      }
      part(ring,x,h-.14,z+.46,.61,.61,.61,ivory);
      for(let i=-3;i<=3;i++)box(x+i*3,h+1.47,z-.24,.068,3.76,.07,iron);
      for(const y of [1.93,3.15])box(x,h+y,z-.24,21,.07,.07,iron);
      face(x,h+2.6,z,21.7,2.49,textMaterial('CAMBRIDGE  SAVINGS  BANK',null,'#bf2c2a','bold 98px Arial'));
      face(x,h+4.06,z-.03,3.25,1.17,textMaterial('5:40','#191819','#ffaf44','bold 122px monospace',390));
      line([x,h,z-.33],[x,h+7.25,z-.33],.051,ivory);
    }
  }
  frontage(3,-22,24,3,0xffebe8,'CAMBRIDGE SAVINGS BANK',true);
  frontage(-17,-22.2,16,4,0xcebbb0,'BOOKSELLERS');
  frontage(-35,-18,17,5,0xf6ddce,'PAPER GOODS');
  frontage(22,-21,14,2,0xfffaec,'PATISSERIE');
  frontage(38,-21.1,18,4,0xffdebf,'COFFEE');
  frontage(56,-20.5,18,3,0xbda491,'BAKERY')
  // Close the side street around the plaza at the start of the orbit.
  for(let i=0;i<7;i++){
    const z=-19+i*6,h=11+(i%4)*2.6
    box(30,h/2,z,14,h,6,0x885043)
    face(22.987,h/2,z,6,h,wallFinish(6,h),-PI/2)
    for(let j=0;j<2;j++){
      const v=z+1.5*(j*2-1)
      box(22.914,1.87,v,.19,3.38,2.78,0x221e1d)
      face(22.807,1.69,v,2.65,2.94,pick(displays),-PI/2)
      face(22.717,1.69,v,2.65,2.94,glass,-PI/2)
      for(const u of [-.54,.53])box(22.748,1.69,v+u,.115,3,.055,dark)
      box(22.732,3.523,v,.45,.57,3.01,0x253536)
      for(let y=5.59;y<h-1;y+=3.18){
        box(22.891,y,v,.26,2.42,1.83,ivory)
        box(22.741,y,v,.093,2.16,1.54,0x263036)
        face(22.689,y,v,1.53,2.11,pick(bays),-PI/2)
        box(22.647,y,v,.049,.09,1.59,ivory)
        box(22.683,y,v,.042,2.21,.086,ivory)
      }
    }
    for(const y of [4.12,h-.38,h-.18])box(22.823,y,z,.55,.165,6.04,ivory)
  }
  // Station furnishings, traditional fluted poles, globes and benches.
  for(const [x,z] of [[-9.8,4.7],[9.5,4.45],[-12,-7],[14,-7]]){
    shadow(x,z,1.44,1.44);
    for(const [r,y,h] of [[.22,.18,.34],[.16,.5,.52],[.20,.87,.18],[.09,2.53,3.35],[.16,4.17,.17],[.23,4.27,.09]])
      part(cylinder,x,y,z,r,h,r,0x1c2a28);
    part(sphere,x,4.62,z,.23,.36,.23,0xffebbb,glow);
    aura(x,4.69,z+.215,1.85)
    part(cylinder,x,4.96,z,.106,.078,.106,0x1c2a28);
  }
  for(const [x,z] of [[-6.14,5.3],[6.05,5.3],[-12,2],[12,2]]){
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
  // A small sewn flag with an anchored hoist above the bank roof.
  const flagMap=canvas(380,200,c=>{
    for(let i=0;i<13;i++){
      c.fillStyle=i%2?'#fff5dc':'#a2272d';c.fillRect(0,i*200/13,380,16)
    }
    c.fillStyle='#253450';c.fillRect(0,0,152,108)
    c.fillStyle='#fff5dc'
    for(let j=0;j<9;j++)for(let i=0;i<(j%2?5:6);i++){
      c.beginPath();c.arc(12+i*25+(j%2)*12.5,10+j*11,2.25,0,TAU);c.fill()
    }
  })
  const cloth=new T.PlaneGeometry(2.66,1.4,28,9)
  const flag=new T.Mesh(cloth,new T.MeshBasicMaterial({map:flagMap,side:T.DoubleSide}))
  flag.position.set(3,21.39,-22.33)
  scene.add(flag)
  function wind(t){
    const p=cloth.attributes.position, uv=cloth.attributes.uv
    for(let i=0;i<p.count;i++){
      const u=uv.getX(i),v=uv.getY(i)
      const phase=u*9+v*1.16-t*16
      p.setXYZ(i,2.47*u,(v-.5)*1.4-u*.38+u*.11*Math.sin(phase),.31*u*Math.sin(phase)+.06*u*Math.sin(phase*2))
    }
    p.needsUpdate=true
  }
  const grove=new T.Group()
  scene.add(grove)
  await canopies(T,grove,[[-12.4,8.55,2.68],[10.8,8.7,3.27],[-12,0,3.26],[12.5,0,3.3],[-9,-8,3.7],[10,-8,3.46],[-18,-11,4.26],[17,-11,3.95],[19,-2,4.09],[18,8,4.64]])
  for(const branch of grove.children){
    if(branch.name.includes('leaf sprays')){
      const colour=branch.geometry.attributes.color
      for(let i=0;i<colour.count;i++){
        const green=colour.getY(i)
        colour.setXYZ(i,green*1.58,.64*green,.25*colour.getZ(i))
      }
    }
  }
  for(let i=0;i<740;i++){
    const x=(rand()-.5)*28, z=3.6+rand()*13;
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
    wind(t)
    walk(t)
    const a=-.555+t*.766,r=18.8-8.15*t;
    camera.position.set(Math.sin(a)*r,1.31+.6*t,Math.cos(a)*r+1.35);
    camera.lookAt(.15,4.15-1.14*t,2.31);
  }
  frame(0);
  return {scene,camera,frame,crowd};
}
