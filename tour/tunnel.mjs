import {studio} from './studio.mjs'
import {people} from './people.mjs'
import {Reflector} from '../viewer/node_modules/three/examples/jsm/objects/Reflector.js'

// An original reuse concept inspired by the publicly described Eliot Street
// tunnel. The 105 × 11.5 m hall is a spatial study, not a surveyed section.
export async function create(T,renderer){
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(61,16/9,.055,130)
 scene.fog=new T.FogExp2(0x473545,.021);scene.background=new T.Color(0x171227)
 renderer.toneMapping=T.NoToneMapping
 const {box,pipe,orb,flush,metal,bright,paint,panel,sign,glow}=studio(T,scene)
 const [brick,normal,archive,sky]=await Promise.all(['./stata/brick-diff.jpg','./stata/brick-nor_gl.jpg','../journey/harvard-archive.jpg','./stata/sky.jpg'].map(a=>new T.TextureLoader().loadAsync(a)))
 brick.colorSpace=archive.colorSpace=sky.colorSpace=T.SRGBColorSpace
 for(const t of [brick,normal]){t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=8}
 sky.mapping=T.EquirectangularReflectionMapping;scene.environment=sky;scene.environmentIntensity=.39
 scene.add(new T.HemisphereLight(0xffd4ce,0xffc399,.56))
 const gold=0xb7854d,iron=0x26252a,cream=new T.Color(3.2,1.65,.61),cyan=new T.Color(.42,1.96,2.75)
 const vault=new T.MeshStandardMaterial({map:brick,normalMap:normal,normalScale:new T.Vector2(.86,.86),roughness:.84,side:T.DoubleSide,vertexColors:true})
 const curve=a=>[5.75*Math.cos(a),2.45+4.25*Math.sin(a)]
 const section=[[5.75,0],...Array.from({length:65},(_,i)=>curve(Math.PI*i/64)),[-5.75,0]]
 const p=[],uv=[],colors=[],tri=[]
 let s=0
 for(let i=0;i<section.length;i++){
  const [x,y]=section[i]
  if(i)s+=Math.hypot(x-section[i-1][0],y-section[i-1][1])
  for(let j=0;j<=420;j++){
   const z=30-j/4,n=p.length/3
   p.push(x,y,z);uv.push(z/2.65,s/2.65)
   const fall=Math.exp(-((z/5.25-Math.round(z/5.25))**2)*46)
   const v=.51+fall*(3.6-.36*y)
   colors.push(v*1.36,v*.89,v*.7)
   if(j&&i)tri.push(n-422,n-1,n,n-422,n,n-421)
  }
 }
 const g=new T.BufferGeometry()
 for(const [k,d,n] of [['position',p,3],['uv',uv,2],['color',colors,3]])g.setAttribute(k,new T.Float32BufferAttribute(d,n))
 g.setIndex(tri);g.computeVertexNormals();scene.add(new T.Mesh(g,vault))
 for(let j=-13;j<=5;j++){
  const z=5.25*j
  for(let i=1;i<section.length;i++){
   const q=(k,d)=>[section[k][0]*.975,section[k][1]*.978,z+d]
   pipe(q(i-1,0),q(i,0),.095,iron)
   pipe(q(i-1,.086),q(i,.086),.026,gold)
   if(i>1&&i<66)pipe(q(i-1,.121),q(i,.121),.013,cream,bright)
  }
  for(const a of [-1,1]){
   box(a*5.53,1.22,z,.32,2.44,.38,iron)
   for(const y of [.17,2.33,2.46])box(a*5.52,y,z,.44,.108,.56,gold,metal)
   box(a*5.315,1.57,z,.14,1.32,.17,cream,bright)
   glow(a*5.17,1.57,z,2.3,0xff9543,.6)
   for(const h of [.88,1.04,2.06,2.23])box(a*5.29,h,z,.23,.042,.223,iron,metal)
  }
 }
 // Cool reflected skylight above the warm brick ribs and the performance platform.
 for(const [x,y,z,c,l,d] of [[-2,3,4,0xff993e,42,10],[2,3,-4,0xffc178,67,11],[0,4,-10,0x4bc6ff,133,12],[-3,2,-16,0xff782c,132,11],[0,3,-25,0xef62ba,210,15],[0,4,-33,0x65cfff,242,14]]){
  const light=new T.PointLight(c,l,d,1.64);light.position.set(x,y,z);scene.add(light)
 }
 // The hanging installation follows two intersecting waves above head height.
 for(let j=0;j<142;j++){
  const z=16-j*.343
  for(let i=0;i<17;i++){
   const x=(i-8)*.234+.83*Math.sin(.33*z)
   const y=4.53+.64*Math.sin(.47*z+i*.27)+.47*Math.sin(.72*x-.226*z)
   const h=.21+.14*Math.cos(.65*z+i*.36)
   pipe([x,y,z],[x,y+h,z],.022,i%6<3?cyan:cream,bright)
   if(j%3===0&&i%2===0)pipe([x,y+h,z],[x,2.45+4.25*Math.sqrt(1-(x/5.75)**2),z],.004,iron)
  }
 }
 box(0,-.09,-22.5,11.6,.18,105,0x514248)
 for(let j=-50;j<=20;j++)box(0,.001,j*1.5,11.4,.002,.011,0x171722)
 for(let i=-4;i<=4;i++)box(i*1.22,.002,-22.5,.012,.003,105,i===2||i===-2?gold:0x25202a,metal)
 const surface=new Reflector(new T.PlaneGeometry(11.45,105),{textureWidth:960,textureHeight:540,multisample:0})
 surface.position.set(0,.006,-22.5);surface.rotation.x=-Math.PI/2
 surface.material.transparent=true;surface.material.depthWrite=false
 surface.material.fragmentShader=surface.material.fragmentShader.replace(/void main\(\)\s*\{[\s\S]*/, `void main(){
  vec2 q=vUv.xy/vUv.w;
  vec3 c=vec3(0.);
  for(int i=-8;i<=8;i++){float k=float(i);c+=texture2D(tDiffuse,q+vec2(sin(k*43.)*.0018,k*.0024)).rgb/17.;}
  gl_FragColor=vec4(c*vec3(.95,.9,.84),.31);
  #include <colorspace_fragment>
 }`)
 scene.add(surface)
 const exhibits=[archive,paint(800,500,(c,w,h)=>{
  c.fillStyle='#081f30';c.fillRect(0,0,w,h)
  for(let i=0;i<76;i++){
   c.strokeStyle=i<42?'#57cabf':'#edd39f';c.lineWidth=2;c.beginPath()
   for(let x=0;x<=w;x+=4)c.lineTo(x,245+135*Math.sin(x*.007+i*.045)+67*Math.cos(x*.012+i*.053))
   c.stroke()
  }
 }),paint(800,500,c=>{
  c.fillStyle='#dfb387';c.fillRect(0,0,800,500)
  for(let i=0;i<8;i++){
   c.fillStyle=['#ae441f','#142b31','#f9eecc','#35284d'][i%4];c.beginPath()
   c.arc(273+i*36,250,246-i*25,0,Math.PI*2);c.fill()
  }
 })]
 // A changing series of original screen prints, one per gallery bay.
 for(let i=0;i<12;i++)exhibits.push(paint(800,500,c=>{
  const hues=['#172436','#137979','#d35435','#f3cb84','#275983','#49193c']
  c.fillStyle=hues[i%6];c.fillRect(0,0,800,500)
  for(let j=0;j<6;j++){
   c.fillStyle=hues[(2*i+j*5)%6]
   c.beginPath();c.arc(280+210*Math.cos(i+j*3.3),135+j*47,90+30*Math.sin(j*i),0,Math.PI*2);c.fill()
  }
  for(let j=0;j<41;j++){
   c.strokeStyle='#ffedbd';c.lineWidth=2.5;c.beginPath()
   for(let x=0;x<810;x+=6)c.lineTo(x,185+96*Math.sin(x*.011+i*3+j*.032)+j*5.3)
   c.stroke()
  }
 }))
 for(const side of [-1,1]){
  const X=side*5.51
  box(X,.16,-20,.32,.32,91,iron)
  box(side*5.33,.21,-20,.035,.026,91,cream,bright)
  for(let j=-6;j<=3;j++){
   const z=j*5.25+2.625
   box(X,1.65,z,.2,2.16,3.66,iron)
   box(X-side*.104,1.65,z,.026,2.05,3.55,gold,metal)
   panel(exhibits[(15-j+(side===1?9:0))%15],side*5.38,1.65,z,3.46,1.98,-side*Math.PI/2,1.17)
   if((j+side)%3===0)continue
   const x=side*3.94
   for(let k=0;k<6;k++)box(x+(k-2.5)*.096,.47,z,.083,.089,2.45,0xad6039)
   for(const b of [-.89,.89])box(x,.215,z+b,.48,.43,.085,iron,metal)
   box(x,.41,z,.32,.035,2.27,cream,bright)
  }
 }
 for(let i=0;i<3;i++)box(0,.092+i*.18,-32-i*.28,8.6,.18,4.7,0x653524)
 for(let i=-29;i<=29;i++){
  const x=i*.166,h=2.6+Math.sin(i*.65)*.85+.74*Math.cos(i*.45)
  box(x,.63+h/2,-33,.063,h,.085,i%3===1?cream:cyan,bright)
 }
 const title=sign('E L I O T    •    H A L L','#131d26','#ffe3b9','76px Georgia')
 panel(title,0,3.24,-30.36,6.87,1.04,0,1.62)
 // Existing street photograph, mounted inside an imagined public exhibition.
 const legend=sign('HARVARD  SQUARE     /     1912','#151a22','#ffe5c3','68px Georgia')
 panel(legend,-5.366,.505,2.625,2.25,.28,Math.PI/2)
 flush(false)
 const crowd=new T.Group();scene.add(crowd)
 const cast=[
  [-1.36,2.6,.11,-6.6,1.79,0xc27939,'bs'],[-2.17,2.37,.13,-6.6,1.7,0x557683,'lt'],
  [1.53,-7.42,.05,6.72,1.83,0x394966,'pc'],[2.33,-7.37,.02,6.77,1.71,0xe7cbb6,'lt'],
  [4.72,2.4,0,0,1.73,0x456c59,'lt',1.6],[-3,-5.8,0,0,1.88,0x704d49,'c',.64],
  [-2.67,-4.92,0,0,1.65,0x9b384b,'ps',-2.77],[4.71,-2.4,0,0,1.79,0x9c4833,'l',1.5],
  [.19,-15.32,.18,6.58,1.89,0x536075,'b'],[2.23,-11.8,.4,-7,1.66,0xf49340,'l'],
  [-1.7,-15.5,-.15,-7.1,1.75,0x97343a,'b']]
 for(let j=0;j<26;j++)cast.push([(j%7-3)*.94+.21*Math.sin(j),-19.5-Math.floor(j/7)*2.16+.43*Math.cos(j*37),0,0,1.72+.11*Math.sin(j*7),[0x963e42,0x354565,0xc3b58f,0x29595a][j%4],['','c','ls','p'][j%4],Math.PI+.32*Math.cos(j)])
 const animate=await people(T,crowd,{cast,yaw:0})
 function frame(t){
  if(crowd.visible)animate(t)
  camera.position.set(.6-1.03*t,1.64+.34*Math.sin(t*2.5),9.95-12.3*t)
  camera.lookAt(-.62+.93*t,2.82+.12*t,-5.3-11*t)
 }
 frame(0);return {scene,camera,frame,crowd,surface}
}
