// Hampshire Street, looking down the Norfolk–Elm block toward Kendall.
// Grid origin 765000 E, 2960400 N (EPSG:2249 ft), +z roughly NW along the street.
// Street furniture and massing sampled from walk/streets.json.gz and walk/sites.dat.
// Placement and materials interpreted for this shot. Direction of parking and the
// curbside lanes follow Cambridge's Hampshire Street Safety Improvement Project.
import {canopies} from './canopies.mjs';
import {traffic} from './traffic.mjs';
import {people} from './people.mjs';
import {restaurant} from './hampshire/restaurant.mjs';
import {riders} from './hampshire/riders.mjs';

export async function create(T, renderer) {
  const scene = new T.Scene(), camera = new T.PerspectiveCamera(49,16/9,.08,340);
  renderer.shadowMap.autoUpdate=false;renderer.shadowMap.needsUpdate=true;
  renderer.toneMapping=T.NoToneMapping;
  const crowd=new T.Group(),vehicles=new T.Group();
  crowd.position.y=.14;
  scene.add(crowd,vehicles);
  const pi=Math.PI, V=(...a)=>new T.Vector3(...a);
  let seed=764;
  const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  const pick=a=>a[Math.floor(a.length*rnd())];
  const sun=new T.DirectionalLight(0xffc98a,3.1);
  sun.target.position.set(0,0,-14);
  sun.position.set(-18,22,-55);
  sun.castShadow=true;
  Object.assign(sun.shadow.camera,{left:-35,right:35,top:26,bottom:-26,near:1,far:90});
  sun.shadow.mapSize.set(2048,2048);
  sun.shadow.bias=-.0002;sun.shadow.normalBias=.025;
  sun.shadow.camera.updateProjectionMatrix();
  scene.add(sun,sun.target,new T.HemisphereLight(0xadcafa,0xb39880,1.26));
  scene.fog=new T.FogExp2(0xdfbf9b,.0109);
  scene.background=new T.Color(0xacc9db);

  function texture(w,h,draw) {
    const c=document.createElement('canvas'); c.width=w;c.height=h;
    draw(c.getContext('2d'),w,h);
    const map=new T.CanvasTexture(c);
    map.colorSpace=T.SRGBColorSpace;
    map.wrapS=map.wrapT=T.RepeatWrapping;map.anisotropy=4;
    return map;
  }
  function grain(ctx,w,h,s) {
    const d=ctx.getImageData(0,0,w,h);
    for(let i=0;i<d.data.length;i+=4){
      const f=(rnd()+rnd()+rnd()-1.5)*s;
      for(let j=0;j<3;j++) d.data[i+j]+=f;
    }
    ctx.putImageData(d,0,0);
  }
  const basic=c=>new T.MeshBasicMaterial(c), standard=c=>new T.MeshStandardMaterial({roughness:.88,...c});
  const matte=standard({}), metal=standard({roughness:.44,metalness:.16}), glow=basic({}), cube=new T.BoxGeometry(),
    tube=new T.CylinderGeometry(1,1,1,9), plane=new T.PlaneGeometry(), ball=new T.SphereGeometry(1,10,7);
  const batches=new Map(), helper=new T.Object3D(),up=V(0,1,0);
  let layer=scene;
  function add(g,m,c,x,y,z,w,h,d,rx=0,ry=0,rz=0) {
    const key=layer.id+'-'+g.id+'-'+m.id;
    if(!batches.has(key)) batches.set(key,{g,m,layer,rows:[]});
    helper.position.set(x,y,z);helper.scale.set(w,h,d);
    if(rx.isQuaternion) helper.quaternion.copy(rx);else helper.rotation.set(rx,ry,rz,'YXZ');
    helper.updateMatrix();
    batches.get(key).rows.push([helper.matrix.clone(),new T.Color(c)]);
  }
  function box(c,x,y,z,w,h,d,m=matte,ry=0,rx=0,rz=0){add(cube,m,c,x,y,z,w,h,d,rx,ry,rz)}
  function rod(c,r,a,b,m=matte,g=tube){
    const d=V(...b).sub(V(...a)),mid=V(...a).addScaledVector(d,.5);
    add(g,m,c,mid.x,mid.y,mid.z,r,d.length(),r,new T.Quaternion().setFromUnitVectors(up,d.normalize()));
  }
  function noise(w,h,amount){
    const map=texture(w,h,(c,w,h)=>{
      c.fillStyle='#cccac7';c.fillRect(0,0,w,h);
      for(let i=0;i<900;i++){
        c.fillStyle=rnd()<.5?'#27190908':'#ffffff0a';
        c.beginPath();c.arc(rnd()*w,rnd()*h,rnd()*44,0,2*pi);c.fill();
      }
      if(w>512){
        // Asphalt repairs, tyre wear and the buildup of dust outside vehicle paths.
        for(let m of [169,248,385,478,591,687,833]){
          const f=c.createLinearGradient(m-45,0,m+45,0);
          f.addColorStop(0,'#20171200');f.addColorStop(.5,'#19171d17');f.addColorStop(1,'#11141a00');
          c.fillStyle=f;c.fillRect(m-45,0,90,h);
        }
        for(let i=0;i<54;i++){
          const m=(i*78.4+23)%w,n=i*179.13%h;
          c.beginPath();c.moveTo(m,n);
          for(let j=0;j<11;j++)c.lineTo(m+Math.sin(i*199+j*3)*3+j*2,n+j*3+Math.cos(j/3)*11);
          c.lineWidth=1.3;c.strokeStyle='#29292544';c.stroke();
        }
      }
      grain(c,w,h,amount);
    });
    return standard({map,bumpMap:map,bumpScale:.024});
  }
  const road=noise(1024,1024,70), sidewalk=noise(256,256,25);
  road.roughness=.67;road.bumpScale=.045;
  const brick=texture(512,512,(c,w,h)=>{
    c.fillStyle='#dbc5ab';c.fillRect(0,0,w,h);
    for(let i=0;i<60;i++)for(let j=-1;j<19;j++){
      c.fillStyle=pick(['#b77153','#9c5641','#ae715a','#8d564b','#af6856']);
      c.fillRect((j+i%2/2)*w/18,i*h/60,w/18-1.5,h/60-1);
    }
    grain(c,w,h,25);
  });
  brick.repeat.set(2.7,2.1);
  const masonry=standard({map:brick,bumpMap:brick,bumpScale:.05});
  const stripe=texture(256,1024,(c,w,h)=>{
    for(let i=0;i<64;i++){
      const y=i*16,g=c.createLinearGradient(0,y,0,y+16);
      g.addColorStop(0,'#918a7f');g.addColorStop(.23,'#dbd9d0');g.addColorStop(.9,'#f6f3e8');g.addColorStop(1,'#948f80');
      c.fillStyle=g;c.fillRect(0,y,w,16);
    }
    grain(c,w,h,9);
  });
  const siding=standard({map:stripe,bumpMap:stripe,bumpScale:.035});
  const glassMap=texture(256,512,(c,w,h)=>{
    const g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,'#aac5d7');g.addColorStop(.35,'#465a67');g.addColorStop(1,'#15262c');
    c.fillStyle=g;c.fillRect(0,0,w,h);
    for(let i=0;i<1100;i++){
      c.fillStyle=pick(['#14242733','#29393055','#415f3d77']);
      c.fillRect(rnd()*w,120+rnd()*h,10+rnd()*17,5+rnd()*9);
    }
    c.fillStyle='#fdf6dc33';c.fillRect(20,0,22,h);c.fillRect(47,0,6,h);
  });
  const glass=basic({map:glassMap});
  const ao=basic({map:texture(128,128,c=>{
    const g=c.createRadialGradient(64,64,2,64,64,64);
    g.addColorStop(0,'#180f09a8');g.addColorStop(.53,'#1f1a1238');g.addColorStop(1,'#1f1a1200');
    c.fillStyle=g;c.fillRect(0,0,128,128)
  }),transparent:true,depthWrite:false});
  const shadow=(x,y,z,w,d)=>add(plane,ao,0xffffff,x,y,z,w,d,1,-pi/2);
  const pole=0x434742, white=0xf2edda,trim=0xeae0ca, dark=0x283333;
  // Asphalt panels with a weathered parking strip and darkened edges.
  for(let z=30;z>-163;z-=10){
    add(plane,road,0x61636a,0,0,z,13.6,10,1,-pi/2);
    for(let s of [-1,1]){
      shadow(s*6.8,.012,z,1.2,20);
      for(let j=0;j<5;j++) {
        box(0xa29e93,s*6.9,.04,z+4-j*2,.24,.21,1.985,sidewalk);
        box(pick([0xe2d9c9,0xd4cfc4,0xd9cfbb]),s*8.43,.06,z+4-j*2,2.86,.16,1.982,sidewalk);
      }
    }
  }
  box(0x625e51,0,-.15,-63,120,.25,205);
  for(let s of [-1,1]){
    box(0xe2a643,-1.08+s*.081,.004,-50,.09,.008,165);
    for(let x of [4.07,5.06])box(white,x*s,.004,-50,.108,.009,165);
    for(let z=29;z>-120;z-=2.8) {
      if(z< -39&&z> -56)continue;
      box(white,s*4.565,.007,z,.17,.01,1.37,matte,-pi/4);
    }
    for(let z=27;z>-85;z-=4.75){
      if(z< -38&&z> -57)continue;
      const x=s*4.57;
      shadow(x,.018,z,.62,.73);
      add(tube,matte,0x343a3a,x,.029,z,.138,.05,.138);
      add(tube,matte,0xfbf8f2,x,.475,z,.052,.865,.052);
      for(let y of [.58,.71,.84])add(tube,metal,0xa8b8b9,x,y,z,.053,.066,.053);
      add(ball,matte,white,x,.909,z,.052,.025,.052);
    }
  }
  const bike=texture(512,1024,c=>{
    c.lineWidth=17;c.lineCap='round';c.lineJoin='round';c.strokeStyle='white';c.fillStyle='white';
    function line(...a){c.beginPath();c.moveTo(a[0],a[1]);for(let i=2;i<a.length;i+=2)c.lineTo(a[i],a[i+1]);c.stroke()}
    function ring(x,y,r){c.beginPath();c.arc(x,y,r,0,2*pi);c.stroke()}
    for(const x of [125,387])ring(x,805,86);
    line(125,805,263,805,347,659,198,659,125,805);
    line(263,805,180,594,143,594,203,594);
    line(387,805,323,607,386,607);ring(263,805,16);line(263,805,286,841,309,841);
    c.beginPath();c.moveTo(256,75);for(const p of [[385,242],[285,186],[285,480],[226,480],[226,186],[126,242]])c.lineTo(...p);c.fill();
  });
  const symbol=standard({map:bike,alphaTest:.42});
  for(let s of [-1,1]){
    for(let z of [12,-8,-30,-66,-86]){
      add(plane,symbol,0xfffefa,s*5.92,.019,z,1.25,2.94,1,-pi/2,s>0?0:pi);
    }
    for(let z=-38;z>-54;z-=3)box(0x268a64,s*5.93,.004,z,1.62,.012,1.88);
  }
  for(let x=-6.3;x<6.5;x+=1.03)box(white,x,.004,-35.4,.47,.009,2.7);
  for(let z of [8,-12,-21,-33]){
    box(0xf3f2de,3.05,.003,z,1.95,.009,.095);
  }
  const ride=riders(T,vehicles,ao);
  const driveTask=traffic(T,vehicles,{name:'Hampshire Street traffic',yaw:pi/2,height:.005,entries:[
    // In this frame positions run towards Kendall along -Z. Zero travel denotes a parked car.
    [2,0x763022,-4,2.96,0],[1,0x214047,17.4,2.96,0],[0,0x9d9e94,24.3,2.96,0],
    [2,0x20323d,43,-2.56,-34],[1,0x644035,69,-2.56,-32],
    [0,0x7f8d9f,-12,.43,33],[2,0x7e2522,9,.43,34]
  ]});
  const walkTask=people(T,crowd,{yaw:0,cast:[
    [8.43,-1.27,0,-7.65,1.77,0xb86e38,'bc'],
    [9.26,-1.2,0,-7.65,1.65,0xcbb183,'lt'],
    [8.44,-19.76,0,0,1.81,0x234468,'bm',.22],
    [8.57,-18.55,0,0,1.66,0x926554,'tm',3.24],
    [8.49,-29.85,0,6.31,1.78,0x365b46,'c'],
    [8.15,-33.28,0,6.6,1.64,0xb8b1a0,'l'],
    [-8.64,-23.6,0,7.19,1.83,0x654f35,'b'],
    [-9.52,-24.02,0,7.19,1.62,0x963932,'t'],
    [-8.66,-12.11,0,7.11,1.64,0x3a5965,'b'],
    [-11,-32,0,0,1.84,0x393744,'c',1.55],
    [-9.9,-31.7,0,0,1.61,0xdeb141,'bm',-1.8],
    [8.36,-62.11,0,6.17,1.73,0x3a5965,'b']
  ]});

  function sign(text,bg,fg,x,y,z,w,h,angle) {
    const map=texture(1024,192,(c,W,H)=>{
      c.fillStyle=bg;c.fillRect(0,0,W,H);c.fillStyle=fg;c.textBaseline='middle';c.textAlign='center';
      c.font='bold 113px Georgia';c.fillText(text,512,99,945);c.strokeStyle=fg;c.lineWidth=3;c.strokeRect(10,10,W-20,H-20);
    });
    add(plane,standard({map}),0xffffff,x,y,z,w,h,1,0,angle);
  }
  const {bulb,panes,glazing}=restaurant(T,texture,scene);
  function flowerbox(x,z,w) {
    box(0x392e26,x,.433,z,.41,.575,w,matte);
    box(0x664430,x,.69,z,.468,.09,w+.034,matte);
    shadow(x,.167,z,1.28,w*1.45);
    for(let i=0;i<w*98;i++) {
      const leaf=pick([0x587633,0x738642,0x829459,0x374725,0x445b30]);
      const dz=(rnd()-.5)*w,h=.754+rnd()*.28;
      add(ball,matte,leaf,x+(rnd()-.5)*.398,h,z+dz,.039,.077,.046,rnd()*pi,rnd()*pi,rnd()*pi);
      if(i%6===0)add(ball,matte,pick([0xffe9c6,0xffb5a1,0xc65f47]),x+(rnd()-.5)*.32,h+.074,z+dz,.029,.033,.038);
    }
  }
  function house(s,X,Z,W,H,style,c,shop){
    const x=s*X, fl=Math.round(H/3.4), D=12;
    const wall=style==='brick'?masonry:siding;
    const mod=(inset,y,dz,depth,height,w,col,m=matte,rx=0,rz=0)=>box(col,x-s*inset,y,Z+dz,depth,height,w,m,0,rx,rz);
    mod(-D/2,H/2,0,D,H,W,c,wall);
    mod(-D/2,.26,0,D+.08,.52,W+.08,0x7c7770);
    if(H>5&&style!=='brick'){
      for(const e of [-1,1]){
        mod(-D/2,H+1,e*W/4,D+.85,.17,Math.hypot(W/2,2)+.42,0x535051,matte,e*Math.atan(4/W));
        mod(.4,H+.99,e*W/4,.13,.19,Math.hypot(W/2,2)+.48,trim,matte,e*Math.atan(4/W));
      }
      for(let i=0;i<17;i++)mod(-D/2,H+i*.117,0,D,.122,W*(17-i)/17,c);
      mod(.08,H+.48,0,.19,.76,1.4,0x676962);
      for(let j=0;j<5;j++)mod(.2,H+.19+.14*j,0,.065,.04,1.43,trim);
    }
    mod(-D/2,H,0,D+.53,.27,W+.5,trim);
    mod(.12,H-.28,0,.2,.14,W+.34,0x696356);
    mod(.02,H-.41,0,.11,.11,W+.14,trim);
    mod(-4,H+.85,-W*.27,1.08,2.92,.87,0x8f5437);
    mod(-4,H+2.32,-W*.27,1.18,.15,.97,0x6f5643);
    for(let k of [-1,1]) {
      mod(.066,H/2,k*(W/2-.09),.19,H,.2,trim);
      mod(.19,H/2,k*(W/2-.16),.078,H,.075,0x85837e);
    }
    const n=Math.max(3,Math.round(W/2.4));
    const window=(d,y,z,w,h)=>{
      mod(d,y,z,.16,h+.24,w+.24,trim);
      mod(d+.102,y,z,.072,h+.059,w+.066,0x2a2a29);
      mod(d+.14,y,z,.052,h,w,pick([0xffefde,0xd9e1d8,0xaabbae,0xfffcee,0xa6b8c7]),glass);
      mod(d+.18,y,z,.05,.057,w+.1,white);
      mod(d+.18,y,z,.04,h,.037,white);
      mod(d+.088,y-h/2-.139,z,.34,.12,w+.42,trim);
      mod(d+.095,y+h/2+.13,z,.29,.112,w+.4,trim);
      if(rnd()<.41)mod(d+.17,y+h*.427,z,.032,h*.146,w,0xc8b796);
    };
    for(let j=shop?1:0;j<fl;j++){
      const y=.27+H/fl*(j+.5);
      for(let i=0;i<n;i++){
        const z=((i+.5)/n-.5)*W;
        if(j===0&&i===0){
          mod(.05,1.56,z,.23,2.7,1.45,trim);
          mod(.18,1.48,z,.11,2.42,1.14,pick([0x5c2720,0x577478,0x666141]));
          mod(.248,1.98,z,.055,.91,.89,dark,glass);
          for(let k=0;k<3;k++)mod(.55-.15*k,.12+k*.125,z,.99,.17,1.75,0x9e9786);
          mod(.62,2.95,z,1.6,.165,2.04,trim);
          for(let e of [-1,1])mod(1.26,1.6,z+e*.8,.118,2.85,.118,white);
        }else window(0,y,z,1.08,1.65);
      }
      for(let i=0;i<4;i++) {
        const offset=-2-i*2.57;
        mod(offset,y,W/2+.08,1.28,1.9,.17,trim);
        mod(offset,y,W/2+.186,1.1,1.69,.09,0xd5dad3,glass);
        mod(offset,y,W/2+.24,1.14,.049,.054,trim);
      }
    }
    if(shop){
      const f=shop==='OLEANA'?0xc06839:0x375446;
      mod(.1,1.77,0,.31,3.5,W,f);
      for(let i=0;i<n;i++){
        const z=((i+.5)/n-.5)*W,w=W/n-.27;
        mod(.26,1.54,z,.115,2.36,w,0x312a24);
        add(plane,panes[i%3],0xffffff,x-s*.325,1.54,Z+z,w-.1,2.26,1,0,-s*pi/2);
        add(plane,glazing,0xffffff,x-s*.338,1.54,Z+z,w-.1,2.26,1,0,-s*pi/2);
        mod(.373,2.14,z,.08,.063,w,0x302929);
        for(const e of [-1,1])mod(.371,1.5,z+.197*w*e,.08,2.34,.042,0x302929);
        mod(.34,.396,z,.22,.087,w+.09,0x925033);
        for(const e of [-1,1]){
          const dz=Z+z+e*.46;
          add(ball,glow,0xffefc8,x-.434*s,2.34,dz,.044,.061,.044);
          rod(0x342c2a,.007,[x-.434*s,2.34,dz],[x-.434*s,2.72,dz]);
          bulb(x-.454*s,2.34,dz,.591);
        }
        if(i%2===0)flowerbox(x-s*.655,Z+z,w-.15);
      }
      mod(.49,3.44,0,.66,.12,W+.12,0x633427);
      mod(.49,3.397,0,.67,.037,W+.14,0xe6c49a);
      for(let j=0;j<W/.21;j++)mod(.258,3.068,j*.21-W/2,.022,.566,.012,0x8b4026);
      sign(shop,'#843e27','#fff0cd',x-.31*s,3.06,Z+2,4.46,.545,-s*pi/2);
      if(s>0){
        rod(0x302721,.033,[x,3.6,Z+5.3],[x-1.88,3.6,Z+5.3],metal);
        for(const u of [.62,1.66])rod(0x302721,.015,[x-u,3.6,Z+5.3],[x-u,3.16,Z+5.3]);
        box(0x472822,x-1.14,2.97,Z+5.3,1.42,.49,.108);
        sign('Oleana','#773220','#ffdb9b',x-1.14,2.97,Z+5.36,1.384,.444,0);
        for(const dz of [-5,1.4,5]){
          const a=new T.PointLight(0xffac5a,3.25,4.3,1.75);
          a.position.set(x-1.02,2.61,Z+dz);scene.add(a);
          bulb(x-.81,3.12,Z+dz,.92);
        }
      }
    }
  }
  house(1,9.97,13.6,16.8,13,'wood',0xabc2c7);
  house(1,10.82,-2.4,13.6,9.47,'wood',0xdecbb3);
  house(1,9.65,-23,16.1,10.6,'wood',0x9a8974,'OLEANA');
  house(1,9.05,-37.5,11.6,8.48,'brick',0xfff5e2);
  house(-1,10.4,-.7,12.8,4.57,'brick',0xe8e5df,'HAMPSHIRE');
  house(-1,9.9,-12.4,10.22,7.5,'wood',0xf1ede2);
  for(let i=0;i<8;i++)for(let s of [-1,1]){
    house(s,10+rnd()*2,-65-12.9*i,11.8,8+4*rnd(),rnd()<.4?'brick':'wood',pick([0xfbdfb6,0x93a7ac,0xded2bf,0xc8cfba]));
  }
  // Iron railings on the residential frontage and small planted strips.
  for(const [x,z,len] of [[9.93,-.63,10.5],[10.2,10,6],[-9.42,-10,4.28]]){
    for(let i=0;i<len;i+=.15)rod(0x212932,.014,[x,.14,z+i-len*.5],[x,1.18,z+i-len*.5],metal);
    for(const y of [.33,1.07])box(0x222b30,x,y,z,.042,.036,len,metal);
    for(let i=-len/2+1;i<len/2;i+=2.51)flowerbox(x+Math.sign(x)*.34,z+i,1.93);
  }
  for(let i=0;i<695;i++){
    const x=(rnd()<.5?-1:1)*(6.74-.8*rnd()**3),z=19-rnd()*66;
    add(plane,matte,pick([0xb18e38,0xa0672f,0xbfa255,0x92754b,0x887744]),x,.008,z,.034+rnd()*.045,.025+rnd()*.032,1,-pi/2,rnd()*pi);
  }
  // The first row of tree positions follows the near municipal inventory.
  // Infill around the plaza and the distant skyline is illustrative.
  const trees=[];
  function tree(x,z,r) {
    if(Math.abs(x)<9)box(0x544239,x,.15,z,1.09,.02,1.79);
    shadow(x,.168,z,2.36,3.04);
    trees.push([x,z,r]);
  }
  for(let [x,z,r] of [[7.6,17.3,3.62],[-7.3,17,2.63],[7.5,2.1,4.15],[-7.4,.8,4.25],[-7.4,-5.7,3.88],[7.5,-6.9,2.66],[7.4,-16.7,4.52],[-7.4,-19.2,2.25],[-7.4,-29.1,4.38],[7.3,-34.8,4.14],[7.9,-66.7,3.17],[7.4,-75.1,3],[-7.5,-79,3.54]])tree(x,z,r);
  for(let i=0;i<8;i++)tree((i%2?1:-1)*8,-87-i*6,4.5);
  // Elm and Hampshire Plaza, across from the restaurant.
  const orange=0xeb5a21;
  box(0xc1b59f,-19,.04,-31,18,.2,26,sidewalk);
  for(let [x,z,r] of [[-11,-21,4.7],[-17,-31,5.5],[-12,-37,5.8],[-23,-22,4.7],[-18,-44,4.8],[-21,-55,5],[15,-52,4.2],[8,-57,3.6],[13,-13,3.43]])tree(x,z,r);
  for(const z of [-21,-28,-39]){
    for(let i=0;i<32;i++)rod(orange,.019,[-10.3,.14,z-i*.135],[-10.3,1.08,z-i*.135],metal);
    box(orange,-10.3,1.09,z-2.1,.069,.065,4.35,metal);
    box(orange,-10.3,.27,z-2.1,.06,.047,4.35,metal);
  }
  for(const [x,z] of [[-12,-26],[-14,-33],[-18,-23],[-13,-39],[-20,-42]]){
    add(tube,metal,orange,x,.89,z,.48,.058,.48);
    rod(pole,.072,[x,.14,z],[x,.89,z]);
    for(const s of [-1,1]){
      box(orange,x,.58,z+s*.79,.51,.07,.42,metal);
      for(let i=-1;i<=1;i++)box(orange,x,.72+i*.13+.22,z+s,.49,.086,.046,metal);
      for(let i of [-1,1])rod(orange,.026,[x+.21*i,.14,z+s*.89],[x+.21*i,1.09,z+s]);
    }
  }
  for(let i=0;i<6;i++)house(-1,28+2*rnd(),-10-i*12.6,11.8,9+rnd()*3,'wood',pick([0xc6a385,0x9ea798,0xd1c9ab]));
  // Additional urban massing breaks up the distant skyline beyond the study block.
  for(let i=0;i<42;i++){
    const x=i*4.3-89, h=5+rnd()*11;
    box(pick([0xab9b89,0xcdb191,0xc4c4c2]),x,h/2,-173-rnd()*32,10+rnd()*13,h,13);
    if(i%2===0)tree(x,-151-rnd()*7,4.29+rnd()*3);
  }
  await canopies(T,scene,trees);
  // Lampposts, street plaque and overhead service lines.
  for(let [x,z] of [[7.3,11.1],[-7.3,-25.3],[7.4,-58.1]]){
    const s=Math.sign(x);
    rod(pole,.111,[x,0,z],[x,8.3,z],metal);
    rod(pole,.054,[x,7.6,z],[x-s*1.27,8.28,z],metal);
    rod(pole,.048,[x,8.3,z],[x-s*2.13,8.3,z],metal);
    add(ball,metal,pole,x-2.18*s,8.29,z,.52,.12,.23);
    add(ball,glow,0xf3e6c3,x-2.18*s,8.24,z,.41,.09,.18);
  }
  for(let z of [12,-18,-49,-80]){
    rod(0x694f35,.146,[-7.69,0,z],[-7.69,10.4,z]);
    box(0x644d34,-7.69,9.72,z,2.54,.14,.14);
    for(let dx of [-1,0,1])for(let j=0;j<12;j++){
      const pt=i=>[-7.69+dx,9.93-.94*Math.sin(i*pi/12),z-i*31/12];
      rod(0x3e3b35,.012,pt(j),pt(j+1));
    }
  }
  rod(pole,.04,[7.23,.15,-13.55],[7.23,3.19,-13.55],metal);
  sign('KENDALL SQ  ↑','#18433a','#fffdf0',7.16,2.94,-13.44,1.75,.31,-.21);
  // Drain grates and painted curb returns.
  for(const z of [8,-11,-32]){
    box(0x454444,6.51,.006,z,.454,.012,.763,metal);
    for(let j=-6;j<=6;j++)box(0x141719,6.51,.014,z+j*.052,.36,.009,.032);
  }
  // Low canopy and distant roofs beyond the end of the camera study.
  for(let i=0;i<22;i++){
    const x=-45+i*4.2,z=-139-8*rnd();
    box(0xab9681,x,5,z,5,10,6);
    for(let j=0;j<7;j++)box(0x362c25,x,1.45+j*1.29,z+3.06,4.2,.6,.15);
  }
  // Lock-up bikes along the sidewalk, with separated spoked wheels.
  layer=vehicles;
  const tire=new T.TorusGeometry(.338,.023,6,36);
  for(let [x,z,paint] of [[7.63,-4.1,0x89322a],[7.48,-10.9,0xe3a43b],[7.7,-27,0x1d5358],[-7.6,-10,0xf1c36a]]){
    const p=(a,b)=>[x,.15+b,z+a];
    shadow(x,.168,z,.84,2.14);
    for(let a of [-.54,.54]){
      add(tire,metal,0x222321,x,.511,z+a,1,1,1,0,pi/2);
      for(let i=0;i<16;i++)rod(0x8c8c82,.003,p(a,.36),p(a+.33*Math.cos(i*pi/8),.36+.33*Math.sin(i*pi/8)),metal);
    }
    for(const [a,b,c,d] of [[-.54,.36,0,.31],[0,.31,.43,.91],[.43,.91,-.17,.91],[-.17,.91,-.54,.36],[0,.31,-.19,1.04],[.54,.36,.4,1.04]]){
      rod(paint,.024,p(a,b),p(c,d),metal);
    }
    rod(dark,.019,[x-.24,1.2,z+.4],[x+.24,1.2,z+.4],metal);
    add(ball,metal,dark,x,1.19,z-.19,.103,.045,.155);
    rod(pole,.036,[x+.17,.14,z],[x+.17,.94,z],metal);
    box(pole,x+.17,.94,z,.06,.06,.66,metal);
  }
  for(const {g,m,rows,layer} of batches.values()) {
    const inst=new T.InstancedMesh(g,m,rows.length);
    rows.forEach(([matrix,col],i)=>{inst.setMatrixAt(i,matrix);inst.setColorAt(i,col)});
    inst.castShadow=layer===scene&&m!==ao&&m!==road&&m!==symbol&&m!==glass&&m!==glazing;
    inst.receiveShadow=true;layer.add(inst);
  }
  const [drive,walk,sky]=await Promise.all([driveTask,walkTask,new T.TextureLoader().loadAsync(globalThis.OC_ASSETS?.sky || './stata/sky.jpg')]);
  sky.mapping=T.EquirectangularReflectionMapping;
  sky.colorSpace=T.SRGBColorSpace;
  scene.background=sky;scene.environment=sky;scene.environmentIntensity=.94;
  scene.backgroundIntensity=1.31;
  scene.backgroundRotation.y=2.85;scene.environmentRotation.y=2.85;
  function frame(t){
    const z=13.75-23*t;
    const x=2.32+2.14*Math.sin(t*pi/2);
    const y=4.86-3.31*(.5-.5*Math.cos(t*pi));
    camera.position.set(x,y,z);
    camera.lookAt(4.52+1.52*t,1.16+.62*t,z-12.6);
    if(vehicles.visible){drive(t);ride(t)}
    if(crowd.visible)walk(t);
    camera.updateMatrixWorld();
  }
  frame(0);
  return {scene,camera,frame,crowd,vehicles};
}
