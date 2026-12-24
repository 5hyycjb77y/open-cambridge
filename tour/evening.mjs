import {prepareStreet,returnWalk} from './then/street.mjs'
import * as T from '../viewer/node_modules/three/build/three.module.js'
import {Reflector} from '../viewer/node_modules/three/examples/jsm/objects/Reflector.js'
const noise=`
float hash(vec2 p){vec3 a=fract(p.xyx*.1031);a+=dot(a,a.yzx+33.33);return fract((a.x+a.y)*a.z);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);}
float fb(vec2 p){return .52*n(p)+.26*n(p*2.1)+.13*n(p*4.3)+.065*n(p*9.4)+.032*n(p*19.);}
`
export function weather(scene,road,modern=false){
 const sky=new T.Mesh(new T.SphereGeometry(315,48,32),new T.ShaderMaterial({side:T.BackSide,depthWrite:false,
 vertexShader:`varying vec3 ray;void main(){ray=position-cameraPosition;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
 fragmentShader:`varying vec3 ray;${noise}
 void main(){vec3 d=normalize(ray);float h=max(.0,d.y);
 float l=distance(d,normalize(vec3(-.69,.23,-1.)));
 vec3 c=mix(vec3(1.3,.43,.19),vec3(.21,.22,.42),smoothstep(.03,.46,h));
 c=mix(c,vec3(.018,.062,.19),smoothstep(.31,.84,h));
 vec2 p=d.xz/(h+.09)*vec2(1.8,4.);
 float v=fb(p+fb(p*.65)*1.2);
 float a=smoothstep(.395,.68,v)*smoothstep(.05,.28,h);
 c=mix(c,mix(vec3(.87,.34,.26),vec3(.048,.061,.15),smoothstep(.36,.76,v+.19*h)),a);
 c+=vec3(1.,.49,.15)*exp(-l*4.)*1.55;
 gl_FragColor=vec4(c,1.);
 #include <colorspace_fragment>
 }`}))
 if(modern){
  sky.material.fragmentShader=sky.material.fragmentShader.replace('-.69,.23,-1.', '-1.01,.085,-.81')
   .replace('1.3,.43,.19','1.03,.42,.22').replace('.21,.22,.42','.072,.154,.315')
   .replace('.87,.34,.26','.76,.31,.19').replace('1.55;', '1.82;')
 }
 if(!modern){
   sky.material.fragmentShader=sky.material.fragmentShader.replace('-.69,.23,-1.', '-.73,.155,-1.')
     .replace('1.3,.43,.19','1.75,.61,.216')
     .replace('.21,.22,.42','.165,.198,.39')
     .replace('gl_FragColor=vec4(c,1.);',`
       c+=vec3(1.,.43,.125)*.57*exp(-l*7.);
       c+=vec3(2.4,1.18,.34)*(1.-smoothstep(.015,.018,l));
       gl_FragColor=vec4(c,1.);`)
 }
 scene.add(sky)
 const size=innerWidth<700?512:(innerWidth>1900?1920:1248)
 const wet=new Reflector(new T.PlaneGeometry(360,360),{textureWidth:size,textureHeight:Math.floor(size*.66),multisample:0})
 wet.rotation.x=-Math.PI/2;wet.position.y=-.108
 const m=wet.material;m.transparent=true;m.depthWrite=false;m.uniforms.stone={value:road.material.map}
 m.vertexShader=m.vertexShader.replace('void main()', 'varying vec2 pos;void main()').replace('vUv =','pos=position.xy;vUv =')
 m.fragmentShader=`varying vec2 pos; varying vec4 vUv;uniform sampler2D tDiffuse,stone;${noise}
 void main(){
 vec2 st=pos*.25;float j=texture2D(stone,st).r;
 float pool=smoothstep(.27,.72,fb(pos*.53));
 vec2 uv=vUv.xy/vUv.w;
 vec2 r=vec2(n(pos*vec2(6.,23.)),n(pos*vec2(19.,37.)))-.5;
 uv+=(r*vec2(.009,.043)+vec2(.013,.085)*(j-.24))*(1.26-pool);
 vec3 c=vec3(0.);
 for(int i=-3;i<=3;i++){c+=texture2D(tDiffuse,uv+float(i)*vec2(.0006,.0035)*(1.3-pool)).rgb/7.;}
 gl_FragColor=vec4(c*vec3(.78,.9,1.),${modern?'(.18+.47*pool)':'(.19+.58*pool)*smoothstep(.04,.23,j)'});
 #include <colorspace_fragment>
 }`
 scene.add(wet)
 return wet
}
function texture(w,h,paint){
 const cv=document.createElement('canvas');cv.width=w;cv.height=h;paint(cv.getContext('2d'),w,h)
 const t=new T.CanvasTexture(cv);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return t
}
export function details(g,boxes){
 const glow=texture(128,128,c=>{let a=c.createRadialGradient(64,64,0,64,64,64);for(const [t,v] of [[0,1],[.09,.61],[.24,.22],[.5,.055],[1,0]])a.addColorStop(t,'rgba(255,180,83,'+v+')');c.fillStyle=a;c.fillRect(0,0,128,128)})
 prepareStreet(T,g,boxes,glow)
 const halo=new T.SpriteMaterial({map:glow,transparent:true,depthWrite:false,blending:T.AdditiveBlending})
 const bulb=new T.SphereGeometry(1,16,12),light=new T.MeshBasicMaterial({color:new T.Color(5,2.6,.83)})
 function lamp(parent,x,y,z,r,s){
 let b=new T.Mesh(bulb,light);b.scale.setScalar(r);b.position.set(x,y,z);parent.add(b)
 let a=new T.Sprite(halo);a.scale.set(s,s,1);a.position.copy(b.position);parent.add(a)
 }
 const local=new T.Group();local.rotation.y=-.68;g.add(local)
 returnWalk(T,local)
 const quad=new T.PlaneGeometry()
 function panel(parent,x,y,z,w,h,map,angle=0){
 let mesh=new T.Mesh(quad,new T.MeshBasicMaterial({map}));mesh.scale.set(w,h,1);mesh.position.set(x,y,z);mesh.rotation.y=angle;parent.add(mesh);return mesh
 }
 function sign(name){return texture(1024,128,c=>{
 c.fillStyle='#10312f';c.fillRect(0,0,1024,128);c.strokeStyle='#dca861';c.lineWidth=4;c.strokeRect(6,5,1012,118)
 c.textAlign='center';c.fillStyle='#ffdd9b';c.font='bold 77px Georgia';c.fillText(name,512,90,950)
 })}
 const panes=Array.from({length:8},(_,i)=>texture(192,256,c=>{
 let a=c.createLinearGradient(0,0,0,256);let lit=i<4
 a.addColorStop(0,lit?'#a54621':'#495470');a.addColorStop(.6,lit?['#ffe599','#fea345','#ffce7b','#db824c'][i]:'#27354d');a.addColorStop(1,lit?'#85351b':'#14172a');c.fillStyle=a;c.fillRect(0,0,192,256)
 c.fillStyle='#100e2080';c.fillRect(0,0,192,12+i*13)
 for(let j=0;j<28;j++){c.fillStyle='rgba(52,21,16,'+(.07+.06*Math.cos(j))+')';c.fillRect(j*7,0,4,256)}
 c.fillStyle='#211b22';for(let x of [0,93,184])c.fillRect(x,0,8,256);for(let y of [0,113,249])c.fillRect(0,y,192,8)
 }))
 const shops=Array.from({length:4},(_,variant)=>texture(640,384,c=>{
 c.fillStyle='#e29a4f';c.fillRect(0,0,640,384)
 for(let j=0;j<5;j++){let x=128*j;c.fillStyle='#72351a';c.fillRect(x,96,128,288)
 for(let k=0;k<4;k++){let y=155+k*65;for(let i=0;i<10;i++){let h=15+(i*23+k*9+j*3+variant*13)%31;c.fillStyle=['#cf7632','#ffcc73','#463229','#876529'][(i+j*k)%4];c.fillRect(x+i*12,y-h,10,h)}c.fillStyle='#311d19';c.fillRect(x,y,128,8)}
 let a=c.createRadialGradient(x+64,68,1,x+64,68,105);a.addColorStop(0,'#fffed0');a.addColorStop(1,'#ff9d2d00');c.fillStyle=a;c.fillRect(x-30,0,188,194)
 c.fillStyle='#142321';c.fillRect(x,0,10,384);c.fillRect(x+61,0,5,61);c.fillRect(x+39,54,50,9)}
 c.fillRect(0,87,640,10);c.fillRect(0,333,640,51)
 let dx=[254,0,510,126][variant]
 c.fillStyle='#1c2523';c.fillRect(dx,84,133,300)
 c.fillStyle='#ba894c';c.fillRect(dx+11,99,110,259)
 c.fillStyle='#282127';c.fillRect(dx+15,103,102,251)
 c.fillStyle='#bd6737';c.fillRect(dx+23,114,86,145)
 c.fillStyle='#ffe294';c.fillRect(dx+90,270,15,7)
 c.fillStyle=['#e5480812','#3a082445','#001a3266','#90370925'][variant];c.fillRect(0,0,640,384)
 }))
 for(let side=0;side<2;side++){
 const face=new T.Group();local.add(face);face.position.set(-7.1,0,-12.7);face.rotation.y=side?Math.PI/2:0
 const span=side?23.8:28.6,n=side?4:5
 for(let i=0;i<n;i++){
 let x=(side?1:-1)*(i+.5)*span/n,w=span/n-.55
 panel(face,x,1.85,.115,w,2.94,shops[(i+side*2)%4])
 panel(face,x,3.77,.25,w,.69,sign(['APOTHECARY','BOOKS  &  PRINTS','HARDWARE','MILLINERY','TEAS  &  COFFEE'][i+side]))
 const awning=texture(512,128,c=>{for(let k=0;k<21;k++){c.fillStyle=k%2?'#efbc7e':i%2?'#163436':'#8e3121';c.fillRect(25*k,0,25,128)}})
 panel(face,x,3.12,.66,w,1.17,awning).rotation.x=-1.17
 panel(face,x,2.81,1.19,w,.21,awning)
 }
 }
 let index=0
 for(let b of boxes){
 let [x,y,z,w,h,d,col,rot]=b
 if(col===0x1e2a33||col==='#2b3440'||(col===0x334550&&Math.hypot(x,z)<58)){
 let a=rot+(w<d?Math.PI/2:0),off=Math.min(w,d)/2+.018
 panel(g,x+Math.sin(a)*off,y,z+Math.cos(a)*off,Math.max(w,d),h,panes[(index++*37+Math.floor(y*3))%8],a)
 }
 }
 function pool(x,y,z,power,r){const f=new T.PointLight(0xffab57,power,r,1.7);f.position.set(x,y,z);local.add(f)}
 pool(-1,3.26,11.3,29,10);pool(-5.08,1.57,-1.8,6,6)
 pool(-9,2.2,-11.3,15,8)
 for(let i=0;i<9;i++)lamp(local,-16.65+i*1.16,3.06,-.65,.076,.92)
 lamp(local,-5.64,1.39,-1.8,.18,2.6)
 panel(local,-5.63,2.94,-1.8,2.16,.32,sign('CENTRAL SQ.'),Math.PI/2)
}
