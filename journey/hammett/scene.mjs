// 264 Main Street. North elevation faces +Z, east faces -X. World units are metres.
// Seeded illustration only. No shape, coordinate, or elevation here enters the survey layers.
import * as T from '../../viewer/node_modules/three/build/three.module.js';
import { OrbitControls } from '../../viewer/node_modules/three/examples/jsm/controls/OrbitControls.js';
const byId=id=>document.getElementById(id);
const canvas = byId('view'), evidence=byId('evidence');
byId('about').onclick=()=>evidence.showModal();
byId('dismiss').onclick=()=>evidence.close();
const notice=byId('notice');
if(!canvas.getContext('webgl2',{antialias:true,alpha:false})){
  notice.textContent='The 3D view needs WebGL 2. Use Street scenes to see the reconstruction, or Sources to open the original drawing.';
}else{ build(); }
function build(){
const renderer=new T.WebGLRenderer({canvas,antialias:true});
renderer.setPixelRatio(Math.min(devicePixelRatio,1.65));
renderer.shadowMap.enabled=true;
renderer.shadowMap.type=T.PCFSoftShadowMap;
const scene=new T.Scene(),cam=new T.PerspectiveCamera(36,1,.3,600);
scene.fog=new T.FogExp2(0xffe4c3,0.0038);
const orbit=new OrbitControls(cam,canvas);
orbit.enablePan=false;
orbit.minAzimuthAngle=-1.56; orbit.maxAzimuthAngle=.105;
orbit.minPolarAngle=1.03; orbit.maxPolarAngle=1.67;
orbit.zoomSpeed=.8; orbit.rotateSpeed=.55;
const sun=new T.DirectionalLight(0xffe6bd,3.27);
sun.position.set(42,38,38);
sun.castShadow=true;
Object.assign(sun.shadow.camera,{near:.5,far:135,top:35,bottom:-31,left:-37,right:37});
sun.shadow.mapSize.set(2048,2048);sun.shadow.bias=-.00014;sun.shadow.normalBias=.018;
scene.add(sun,new T.HemisphereLight(0xd2eaff,0xf5c5a4,1.65));
const sky=new T.Mesh(new T.SphereGeometry(360,36,24),new T.ShaderMaterial({
 side:T.BackSide,depthWrite:false,vertexShader:`
 varying vec3 world;
 void main(){world=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}
 `,fragmentShader:`
 varying vec3 world;
 float h(vec2 p){return fract(sin(dot(p,vec2(11.7,31.1)))*941.7132);}
 float value(vec2 p){
   vec2 a=floor(p),b=fract(p); b=b*b*(3.-2.*b);
   return mix(mix(h(a),h(a+vec2(1,0)),b.x),mix(h(a+vec2(0,1)),h(a+vec2(1)),b.x),b.y);
 }
 void main(){
  vec3 n=normalize(world-cameraPosition);
  float y=max(0.,n.y);
  vec3 color=mix(vec3(1,.865,.685),vec3(.15,.415,.69),1.-exp(-4.9*y));
  vec2 p=n.xz*1.64/(.04+y);
  float a=.56*value(p)+.25*value(p*2.4)+.125*value(p*5.)+.065*value(p*11.);
  color=mix(color,vec3(1,.965,.91),.56*smoothstep(.42,.74,a));
  gl_FragColor=vec4(color,1.);
  #include <colorspace_fragment>
 }`}));
scene.add(sky);
let seed=264;
function rand(){ seed=(Math.imul(seed,1664525)+1013904223)>>>0; return seed/4294967296; }
function texture(w,h,paint,noise=0){
 const cv=document.createElement('canvas');cv.width=w;cv.height=h;
 const ctx=cv.getContext('2d');paint(ctx,w,h);
 if(noise){
  const pixels=ctx.getImageData(0,0,w,h),a=pixels.data;
  for(let i=0;i<a.length;i+=4){let r=noise*(rand()-.5);for(let k=0;k<3;k++)a[i+k]+=r;}
  ctx.putImageData(pixels,0,0);
 }
 const map=new T.CanvasTexture(cv);
 map.wrapS=map.wrapT=T.RepeatWrapping;
 map.colorSpace=T.SRGBColorSpace;
 map.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy());
 return map;
}
function courses(nx,ny,base,variation,gap,mortar){
 return texture(1024,1024,(c,w,h)=>{
   c.fillStyle=mortar;c.fillRect(0,0,w,h);
   for(let j=0;j<ny;j++) for(let i=-1;i<nx;i++){
     let v=(rand()-.5)*variation,x=(i+(j%2)/2)*w/nx,y=j*h/ny;
     c.fillStyle='rgb('+base.map(u=>Math.round(u+v)).join(',')+')';
     c.fillRect(x,y,w/nx-gap,h/ny-gap);
     c.fillStyle='#28161435';c.fillRect(x,y,w/nx-gap,1.2);
     c.fillStyle='#fff1c822';c.fillRect(x,y+h/ny-gap-1,w/nx-gap,1);
   }
 },19);
}
const brick=courses(20,56,[158,84,58],36,1.8,'#c19a7b');
const road=courses(20,36,[134,126,115],30,1.5,'#51483f');
const pavement=courses(5,5,[188,175,155],12,1.8,'#857567');
const pane=texture(256,384,(c,w,h)=>{
 const grd=c.createLinearGradient(0,0,0,h);
 ['#75898f','#657b84','#324d5a','#27383b'].forEach((v,i)=>grd.addColorStop(i/3,v));
 c.fillStyle=grd;c.fillRect(0,0,w,h);
 for(let i=0;i<30;i++){
   let ht=rand()*h*.32+.12*h;
   c.fillStyle='#1f272935';c.fillRect(i*w/25,h-ht,w/24,ht);
 }
 for(let i=0;i<4;i++)for(let j=0;j<4;j++){
  c.fillStyle=rand()>.5?'rgba(255,241,202,'+rand()*.11+')':'rgba(0,0,0,'+rand()*.13+')';
  c.fillRect(i*w/4,j*h/4,w/4,h/4);
 }
 c.fillStyle='#161c253f';c.fillRect(0,0,w,18);c.fillRect(0,0,9,h);
},8);
const mats={
 plain:new T.MeshStandardMaterial({roughness:.84}),
 brick:new T.MeshStandardMaterial({map:brick,roughness:.93}),
 road:new T.MeshStandardMaterial({map:road,roughness:.98}),
 path:new T.MeshStandardMaterial({map:pavement,vertexColors:true}),
 glass:new T.MeshStandardMaterial({map:pane,roughness:.24,metalness:.06}),
};
const block=new T.BoxGeometry(), corner=new T.Object3D(), groups=new Map();
const rotY=new T.Quaternion(),Y=new T.Vector3(0,1,0);
let side=false;
function box(x,y,z,w,h,d,color,mat='plain',roll=0){
 if(!(w>0&&h>0&&d>0&&[x,y,z].every(Number.isFinite)))throw Error('Invalid shape');
 const key=mat==='brick'||mat==='road'||mat==='path'?[mat,w,h,d].join(':'):mat;
 if(!groups.has(key)){
   const g=block.clone(), uv=g.attributes.uv;
   if(key!==mat){
     const s=mat==='path'?5:4;
     for(let i=0;i<uv.count;i++){
       const face=Math.floor(i/8);
       uv.setXY(i,uv.getX(i)*(face===0?d:w)/s,uv.getY(i)*(face===1?d:h)/s);
     }
   }
   groups.set(key,{geometry:g,material:mats[mat],boxes:[]});
 }
 corner.position.set(x,y,z);corner.rotation.set(0,0,roll);
 if(side){
   rotY.setFromAxisAngle(Y,-Math.PI/2);
   corner.quaternion.premultiply(rotY);corner.position.applyQuaternion(rotY);
 }
 corner.scale.set(w,h,d);corner.updateMatrix();
 groups.get(key).boxes.push([corner.matrix.clone(),new T.Color(color)]);
}
const stone='#c2b9a4',brickColor='#ffffff',iron='#373a35',dark='#252624',rust='#974c33';
function masonry(x,y,w,h,z=15.85,d=.3,tint=brickColor){box(x,y,z,w,h,d,tint,'brick');}
function arch(x,top,w,depth){
 const n=21,run=w/n;
 for(let i=0;i<n;i++){
   const u=(i+.5-n/2)/(n/2);
   box(x+u*w/2,top+.109-.125*u*u,depth,run*.978,.258,.16,
     [rust,'#b36b4e','#995236','#a45d43'][i%4],'plain',-.14*u);
 }
}
function windowBay(x,bottom,height){
 const m=bottom+height/2,top=bottom+height;
 box(x,m,15.749,2.99,height,.045,dark);
 const paint=['#464f45','#4a5043','#535442','#41483f'][Math.floor(rand()*4)];
 for(const sign of [-1,1]){
   const mid=x+sign*.724;
   box(mid,m,15.786,1.377,height-.084,.034,rand()>.16?'#e5e5df':'#b9b1a2','glass');
   for(let j=-1;j<=1;j++)box(mid+j*.344,m,15.82,.023,height-.047,.035,paint);
   for(let j=-1;j<=1;j++)box(mid,m+j*(height-.08)/4,15.824,1.387,j===0?.067:.026,.041,paint);
   box(mid+sign*.68,m,15.847,.078,height,.095,paint);
 }
 box(x,m,15.847,.116,height,.108,paint);
 for(const yy of [bottom,top])box(x,yy,15.851,2.94,.105,.115,paint);
 box(x,bottom-.074,15.923,3.15,.164,.474,stone);
 box(x,top-.048,15.932,2.964,.137,.159,'#693a2d');
 arch(x,top,3.045,15.955);
}
function entrance(x){
 const trim='#b6a087';
 for(const s of [-1,1]){
   const mid=x+s*.582;
   box(mid,1.51,15.796,1.143,3.02,.12,'#4e3123');
   box(mid,1.867,15.87,.95,1.77,.045,'#313e40','glass');
   for(let j=-1;j<=1;j++)box(mid+j*.236,1.867,15.907,.036,1.8,.057,'#664933');
   for(let j=-1;j<=1;j++)box(mid,1.867+j*.435,15.907,.97,.044,.057,'#664933');
   box(mid,.495,15.867,.81,.614,.066,'#60402b');
   box(x+s*.103,1.1,15.962,.035,.317,.11,'#b69348');
   box(x+s*1.289,1.88,15.95,.235,3.74,.404,trim);
   box(x+s*1.286,.326,15.989,.324,.66,.47,stone);
 }
 box(x,3.354,15.82,2.32,.742,.073,'#5c7175','glass');
 for(let i=-3;i<=3;i++)box(x+i*.292,3.35,15.888,.04,.745,.085,iron);
 box(x,3.79,16.01,2.98,.226,.508,trim);
 box(x,4.289,15.99,2.86,.831,.291,'#bfae93');
 box(x,4.29,16.148,2.51,.53,.035,'#a99076');
 box(x,4.782,16.018,3.25,.188,.529,stone);
 box(x,4.926,16.024,3.477,.11,.632,trim);
 box(x,.09,16.028,2.54,.18,.49,stone);
}
function loading(x){
 box(x,2.2,15.713,3.166,4.44,.208,'#41362e');
 for(let i=0;i<16;i++)box(x-1.426+i*.19,2.23,15.844,.183,4.43,.072,i%2?'#554c39':'#5e503c');
 for(let i=0;i<3;i++)box(x,1.31+i*1.484,15.923,3.08,.109,.1,'#302d26');
 box(x,.57,16.55,3.935,1.14,1.819,'#9b8a72');
 box(x,1.141,16.626,3.93,.134,1.85,'#625344');
 arch(x,4.53,3.165,15.954);
}
function elevation(){
 for(let i=0;i<8;i++){
   const x=-14+4*i,door=i===2,dock=side&&i<2;
   for(const s of [-1,1]){
     masonry(x+1.74*s,7.44,.52,14.88,15.724,.592);
     box(x+1.74*s,.33,15.906,.52,.66,.35,'#a5947a');
   }
   if(dock)loading(x);else if(door)entrance(x);else{
     box(x,.59,15.776,2.966,1.178,.108,dark);
     for(const q of [-1,1])box(x+q*.716,.664,15.816,1.32,.771,.068,'#8c8984','glass');
     for(let j=-3;j<=3;j++)box(x+j*.353,.631,15.864,.054,.894,.069,iron);
     box(x,.131,15.876,2.96,.262,.262,'#a79482');
     masonry(x,1.708,2.96,1.212);
   }
   for(let j=0;j<3;j++){
     let bottom=2.331+j*4.277;
     if(j===0&&(door||dock)){
       masonry(x,dock?5.531:5.677,2.96,dock?1.962:1.67);
     }else{
       windowBay(x,bottom,2.864);
       masonry(x,bottom+3.547,2.96,1.358);
     }
   }
   if(door){
     masonry(x,15.236,4,.814,15.886,.38);
     for(let k=-1;k<=1;k++)box(x+k*1.02,15.202,16.084,.62,.34,.038,'#975237');
     for(const s of [-1,1])masonry(x+s*1.79,14.495,.384,2.2,16.09,.279);
     box(x,15.679,15.996,4.31,.17,.648,stone);
   }else box(x,14.971,15.871,4,.194,.527,'#ac9681');
 }
}
box(0,7.02,0,31.36,14.04,31.36,'#ad7860','brick');
for(side of [false,true])elevation();
side=false;
box(0,14.12,0,31.4,.18,31.4,'#564e48');
box(15.8,7.43,0,.4,14.86,31.98,brickColor,'brick');
box(0,7.43,-15.8,31.65,14.86,.4,brickColor,'brick');
box(15.8,14.96,0,.52,.2,31.98,stone);box(0,14.96,-15.8,31.65,.2,.52,stone);
// The street is an interpretation used to read the scale of the two elevations.
box(0,-.25,0,340,.195,340,'#dcd8d0','road');
box(0,-.071,0,38,.142,38,'#ffffff','path');
for(side of [false,true]){
 for(let j=0;j<19;j++)box(-18+2*j,-.104,19,1.992,.218,.248,stone);
}
side=false;
for(const z of [22.6,24.035,25.94,27.375]){
 box(0,-.152,z,130,.024,.156,'#564d44');
 box(0,-.134,z,130,.025,.07,'#a49c8d');
}
for(let i=0;i<3;i++){
 const x=-16.73,z=-14.44+i*.974,h=1.203;
 box(x,h+.397,z,.752,.794,.89,'#b17b49');
 for(let j=0;j<4;j++)box(x-.388,h+.105+j*.194,z,.022,.181,.855,j%2?'#976941':'#b7864d');
 for(const q of [-1,1]){
   box(x-.405,h+.399,z+q*.381,.065,.798,.069,'#c79e68');
   box(x,h+.396,z+q*.452,.81,.085,.037,'#8e603c');
 }
}
function lamp(x,z){
 const metal='#474139';
 for(const [h,r,b] of [[.19,.221,0],[.73,.141,.19],[.14,.16,.92],[3.18,.065,1.06],[.16,.104,4.24],[.19,.152,4.4]]){
  const p=new T.Mesh(new T.CylinderGeometry(r*.94,r,h,12),new T.MeshStandardMaterial({color:metal}));
  p.position.set(x,b+h/2,z);p.castShadow=true;scene.add(p);
 }
 const globe=new T.Mesh(new T.SphereGeometry(.256,16,12),new T.MeshStandardMaterial({color:0xfff1cb,emissive:0x42392a}));
 globe.position.set(x,4.812,z);scene.add(globe);
}
lamp(10.48,18.37);lamp(-18.42,-7.9);

// Desaturated workshop silhouettes provide depth. They do not identify specific neighbours.
const distant=['#a58c7d','#a38c7c','#958375','#8d7060'];
for(side of [false,true]){
 for(let i=0;i<9;i++){
   const x=-80+i*20,levels=2+Math.floor(rand()*3),h=levels*3.87;
   box(x,h/2,-91,19.7,h,22,distant[i%4]);
   box(x,h,-91,20,.38,22.35,'#8b7d6e');
   for(let j=0;j<8;j++)for(let k=0;k<levels;k++){
     const u=x-8.4+j*2.4,y=k*3.87+2;
     box(u,y,-79.95,1.56,2.3,.14,'#6f7072');
     box(u,y-1.19,-79.899,1.79,.144,.245,'#aa9782');
     box(u,y,-79.85,.1,2.34,.057,'#907e6d');
   }
 }
}
side=false;
for(const [x,z,h] of [[42,-32,22],[47,-32,21],[-8,-76,24],[68,21,24]]){
 const chim=new T.Mesh(new T.CylinderGeometry(.793,1.23,h,22),new T.MeshStandardMaterial({color:'#9d6652'}));
 chim.position.set(x,h/2,z); scene.add(chim);
 const cap=new T.Mesh(new T.CylinderGeometry(.905,.88,.6,22),new T.MeshStandardMaterial({color:'#814b3b'}));
 cap.position.set(x,h-.3,z);scene.add(cap);
}
// A suggested period delivery van. The drawing supplies scale, not the particular make or paint.
const green='#244839', gold='#d4ac61', black='#24211c';
const vx=3.78,vz=20.49;
function van(x,y,z,w,h,d,col,roll=0){box(vx+x,y-.145,vz+z,w,h,d,col,'plain',roll);}
function round(x,y,z,r,d,col){
 const obj=new T.Mesh(new T.CylinderGeometry(r,r,d,20),new T.MeshStandardMaterial({color:col}));
 obj.position.set(vx+x,y-.145,vz+z);obj.rotation.x=Math.PI/2;obj.castShadow=true;obj.receiveShadow=true;scene.add(obj);
}
for(const z of [-.811,.811]){
 for(const x of [-1.383,1.399]){
   const tire=new T.Mesh(new T.TorusGeometry(.362,.069,8,32),new T.MeshStandardMaterial({color:black}));
   tire.position.set(vx+x,.294,vz+z);tire.castShadow=true;scene.add(tire);
   round(x,.439,z,.116,.181,'#634224');
   round(x,.439,z+Math.sign(z)*.095,.075,.034,gold);
   for(let i=0;i<7;i++)van(x,.439,z,.676,.034,.044,'#a3753e',i*Math.PI/7);
   van(x,.951,z,.676,.049,.276,black);
   for(const a of [-1,1])van(x+a*.491,.81,z,.446,.052,.272,black,-a*.73);
 }
 van(-.003,.395,z,1.68,.056,.273,black);
}
van(.06,.591,0,3.82,.211,1.409,black);
van(.98,1.517,0,2.07,1.675,1.414,green);
van(.98,2.374,0,2.151,.081,1.524,black);
for(const z of [-.721,.721]){
 van(.98,1.599,z,1.82,1.174,.05,'#39604e');
 for(let i=0;i<2;i++){
   van(.98,1.071+i*1.06,z*1.037,1.737,.018,.012,gold);
   van(.134+i*1.689,1.601,z*1.037,.018,1.056,.012,gold);
 }
}
van(-.472,1.076,0,.83,.838,1.39,green);
van(-.472,1.804,0,.784,.656,1.309,'#496065');
van(-.476,2.146,0,1.019,.082,1.54,black);
for(const z of [-.676,.676])for(const x of [-.866,-.078])van(x,1.802,z,.062,.712,.077,black);
van(-1.416,.975,0,1.047,.548,1.019,green);
van(-1.956,.945,0,.041,.692,1.063,gold);
van(-1.981,.953,0,.034,.607,.969,black);
for(let i=0;i<16;i++)van(-2.001,.958,-.444+.059*i,.014,.57,.008,'#7c6646');
for(const z of [-.671,.671]){
 van(-1.902,1.125,z,.19,.204,.182,gold);
 van(-2.012,1.125,z,.013,.172,.134,'#fff2c8');
}
for(const {geometry,material,boxes} of groups.values()){
 const mesh=new T.InstancedMesh(geometry,material,boxes.length);
 boxes.forEach(([matrix,color],i)=>{mesh.setMatrixAt(i,matrix);mesh.setColorAt(i,color)});
 mesh.castShadow=true;mesh.receiveShadow=true;scene.add(mesh);
}
renderer.shadowMap.autoUpdate=false;
renderer.shadowMap.needsUpdate=true;
let current='corner',busy=false;
function draw(){renderer.render(scene,cam);notice.hidden=true;}
function setPreset(name){
 const aspect=cam.aspect;
 const studying=name==='detail';
 document.body.classList.toggle('close',studying);
 orbit.minAzimuthAngle=studying?-.74:-1.56;
 orbit.maxAzimuthAngle=studying?.59:0;
 orbit.minPolarAngle=studying?1.35:1.03;
 const distance=Math.max(52,Math.min(85,50/aspect));
 const [az,ty,field]={
   corner:[-.58,9.35,38],
   main:[-.039,9.7,36],
   side:[-1.52,9.7,36], detail:[-.36,4.79,42]
 }[name];
 const gap=studying?(aspect<.8?9:7):(name==='corner'?1.14:1)*distance;
 const floor=1.72;
 cam.fov=field;
 if(aspect<.68)cam.fov+=Math.min(34,76*(.68-aspect));
 cam.updateProjectionMatrix();
 orbit.minDistance=studying?3.6:26;orbit.maxDistance=studying?18:Math.max(86,gap+5);
 orbit.maxPolarAngle=Math.PI/2+Math.asin((ty-floor)/gap);
 orbit.target.set(studying?-10:0,ty,studying?16.03:name==='side'?0:1.8);
 cam.position.set(orbit.target.x+gap*Math.sin(az),floor,orbit.target.z+gap*Math.cos(az));
 orbit.update();draw();
 current=name;
 for(const b of document.querySelectorAll('[data-view]'))b.setAttribute('aria-pressed',String(b.dataset.view===name));
}
function resize(){
 const w=canvas.clientWidth,h=canvas.clientHeight;
 renderer.setSize(w,h,false);cam.aspect=w/h;
 cam.updateProjectionMatrix();
 if(current)setPreset(current);else draw();
}
for(const b of document.querySelectorAll('[data-view]'))b.onclick=()=>setPreset(b.dataset.view);
function free(){
 current=null;
 document.querySelectorAll('[data-view]').forEach(b=>b.setAttribute('aria-pressed','false'));
}
orbit.addEventListener('start',free);
orbit.addEventListener('change',()=>{
 if(busy)return;busy=true;
 requestAnimationFrame(()=>{busy=false;
   if(cam.position.y<1.3){cam.position.y=1.3;orbit.update();}
   draw();
 });
});
canvas.addEventListener('keydown',e=>{
 if(!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','+','=','-','0'].includes(e.key))return;
 e.preventDefault();
 if(e.key==='0'){setPreset('corner');return;}
 const p=new T.Spherical().setFromVector3(cam.position.clone().sub(orbit.target));
 if(e.key==='ArrowLeft')p.theta-=.12;
 if(e.key==='ArrowRight')p.theta+=.12;
 if(e.key==='ArrowUp')p.phi-=.1;
 if(e.key==='ArrowDown')p.phi+=.1;
 if(e.key==='+'||e.key==='=')p.radius*=.88;
 if(e.key==='-')p.radius/=.88;
 cam.position.setFromSpherical(p).add(orbit.target);free();orbit.update();draw();
});
window.addEventListener('resize',resize);
resize();
}
