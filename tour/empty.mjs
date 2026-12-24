import { daylight } from './empty/daylight.mjs'
import { studio } from './studio.mjs'
import { concrete,damp } from './empty/materials.mjs'

// Illustration of the disused hall beneath Eliot Street, after public 2025
// reporting. Wall apertures, details and lights are staged for this view.
// No direct public access or precise site coordinates are represented here.
export async function create(T,renderer){
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(61,16/9,.055,130),crowd=new T.Group()
 renderer.toneMapping=T.NoToneMapping
 scene.fog=new T.FogExp2(0x24232a,.0135);scene.background=new T.Color(0x100e12)
 const {box,pipe,orb,flush,metal,bright,glow,paint}=studio(T,scene)
 let seed=7363
 const random=()=>((seed=Math.imul(1664525,seed)+1013904223)>>>0)/4294967296
 const {wall,floor,raw}=concrete(T,paint,random)
 const start=30,end=-61,depth=start-end,Z=(start+end)/2
 const warm=new T.Color(5.5,3.26,1.28),cold=new T.Color(2.7,3.95,6.2),iron=0x554b3f,black=0x211e21
 function light(x,y,z,c,power,distance){
  const m=new T.PointLight(c,power,distance,1.83);m.position.set(x,y,z);scene.add(m)
 }
 scene.add(new T.HemisphereLight(0xcbdbff,0xd7bea2,.47))
 // Draw continuous surface strips. World-space UVs remain fixed across
 // the side recesses, so adjacent sections of formwork line up.
 const points=[],uv=[],index=[]
 function strip(a,b,from,to,v,w){
  const j=points.length/3
  for(const [xy,z,k] of [[a,from,v],[b,from,w],[b,to,w],[a,to,v]]){
   points.push(...xy,z);uv.push(z/6.3,k/4.5)
  }
  index.push(j,j+1,j+2,j,j+2,j+3)
 }
 const pi=Math.PI
 const corner=(a,s)=>[s*(4.05+1.7*Math.cos(a)),4.52+2.18*Math.sin(a)]
 const opening=Array.from({length:16},(_,j)=>20-5.25*j)
 for(const side of [-1,1]){
  for(let i=0;i<24;i++){
   const t=i*pi/48
   strip(corner(t,side),corner(t+pi/48,side),start,end,4.5+2*t,4.5+2*(t+pi/48))
  }
  if(side<0)strip([-5.75,0],[-5.75,4.52],start,end,0,4.5)
  else{
   let from=start
   for(const z of opening){
    const x=5.75,span=.72
    strip([x,0],[x,4.52],from,z+span,0,4.5)
    for(let j=0;j<16;j++){
     const offset=span*(1-j/8),h=2.22+.21*Math.sqrt(1-(1-j/8)**2)
     strip([x,h],[x,4.52],z+offset,z+offset-span/8,h,4.5)
    }
    for(const d of [-1,1])box(6.04,1.12,z+d*.79,.61,2.24,.12,0x111113)
    box(6.07,2.445,z,.6,.08,1.57,0x252427)
    box(6.38,1.26,z,.08,2.52,1.81,0x030305,bright)
    box(5.99,.057,z,.87,.114,1.46,0x828083)
    from=z-span
   }
   strip([5.75,0],[5.75,4.52],from,end,0,4.5)
  }
 }
 strip([-4.05,6.7],[4.05,6.7],start,end,0,8.1)
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(points,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 g.setIndex(index);g.computeVertexNormals()
 scene.add(new T.Mesh(g,wall))
 const ground=new T.PlaneGeometry(11.5,depth),st=ground.attributes.uv
 for(let i=0;i<st.count;i++)st.setXY(i,st.getX(i)*2,st.getY(i)*16)
 const base=new T.Mesh(ground,floor)
 base.rotation.x=-pi/2;base.position.set(0,0,Z);scene.add(base)
 const surface=damp(T,scene,raw,depth,Z)
 for(const z of [start,end])box(0,3.35,z,11.55,6.7,.28,0xaaa9a5,wall)
 // The actual interior has rounded shoulders on a mostly flat soffit.
 for(let j=-11;j<=5;j++){
  const z=j*5.25
  for(const side of [-1,1]){
   const q=a=>[...corner(a,side),z]
   for(let i=0;i<16;i++)pipe(q(i*pi/32),q((i+1)*pi/32),j%3?.019:.068,0x776b59,floor)
   box(side*5.737,2.25,z,.044,4.5,.05,0x564f43)
   box(side*5.58,.104,z,.32,.208,5.23,0x91866f,floor)
   box(side*5.58,.212,z,.323,.023,5.23,0x48423e)
  }
  box(0,6.678,z,8.1,.067,.052,0x665d50)
  box(0,.001,z,11.48,.002,.018,0x28211d)
 }
 // Utility lines, socket joints and hangers. Keep the floor open.
 for(const x of [-2.76,-2.61,1.84]){
  pipe([x,6.51,start],[x,6.51,end],.036,iron)
  for(let i=-11;i<=5;i++){
   const z=i*5.25+.43
   box(x,6.58,z,.13,.18,.063,0x50463e)
   pipe([x,6.51,z],[x,6.51,z+.17],.052,0x6f6350)
  }
 }
 for(const side of [-1,1]){
  const x=side*5.55
  for(let k=0;k<(side<0?3:1);k++){
   const h=3.52+k*.18
   pipe([x,h,start],[x,h,end],.058,iron)
   for(let j=-11;j<=5;j++){
    const z=j*5.25
    pipe([x,h,z],[x,h,z+.12],.083,0x625447)
    if(!k)box(x,3.44,z,.36,.073,.092,0x373135)
   }
  }
  for(let j=-10;j<=4;j++){
   const z=j*5.25,lo=.09+.34*random()
   const cable=t=>[side*5.46,3.41-Math.sin(t*pi)*lo,z+5.25*t]
   for(let k=0;k<10;k++)pipe(cable(k/10),cable((k+1)/10),.017,black)
  }
 }
 for(let i=0;i<1080;i++){
  const x=(random()<.5?1:-1)*(5.41-4.5*random()**5),z=random()*78-52,r=.012+.043*random()
  orb(x,.008,z,r,r*.44,r*1.22,[0x514a43,0xb8a88c,0x746a5d][i%3])
 }
 for(const x of [-3.9,3.94])box(x,.002,Z,.038,.004,depth,0x332d29)
 // A cross-wall and iron pipes frame one end of the room.
 const back=-29
 box(0,3.3,back,11.5,6.6,.26,0xe0d8cd,wall)
 for(const x of [-3.54,-1.93]){
  box(x,1.47,back+.16,1.34,2.94,.26,iron)
  box(x,1.39,back+.31,1.22,2.78,.056,0x1d2125)
  box(x+.44,1.29,back+.36,.19,.063,.086,0xb89b6a)
 }
 for(let i=0;i<2;i++){
  const x=1.46+.73*i
  if(!i)pipe([x,3.79,back+1.01],[5.72,3.79,back+1.01],.267,0x9a5130)
  pipe([x,3.79,back+.18],[x,3.79,back+1.55],.323,0x9b3e25)
  pipe([x,3.79,back+1.46],[x,3.79,back+1.58],.379,0xcc5028)
  pipe([x,3.79,back+1.57],[x,3.79,back+1.59],.275,0x6a281b)
 }
 for(const z of [15.1,-.4,-16.1,-27.3]){
  const x=-5.24
  box(x,3.1,z,.39,.24,1.31,0x423932,metal)
  box(x+.136,3.021,z,.186,.154,1.22,warm,bright)
  for(let i=-4;i<=4;i++)box(x+.232,3.022,z+i*.139,.014,.177,.019,black)
  glow(x+.28,3.004,z,3.72,0xffbd62,1.07)
  glow(x+.3,3.004,z,.88,0xffdd85,1.2)
  light(x+.39,2.85,z,0xffb571,z===-.4?82:54,13)
 }
 light(-1,4.51,back+3.2,0xffd78e,175,11)
 for(const z of [9.5,-6.25,-22]){
  light(4.41,2.24,z,0x96c9ff,69,11.8)
  light(2.54,5.29,z,0xadcafe,44,10)
  box(3.19,6.684,z,1.71,.073,2.41,cold,bright)
  for(let i=-9;i<=9;i++)box(3.19,6.62,z+i*.13,1.86,.11,.082,iron)
 }
 const motes=daylight(T,scene,random)
 flush(false)
 function frame(t){
  motes(t)
  const k=1-t
  camera.position.set(.6+1.59*k,1.64+.28*k,9.95+9.96*k)
  camera.lookAt(-.62-1.1*k,2.82-.78*k,-5.3+10.65*k)
 }
 frame(0)
 return {scene,camera,frame,crowd,surface}
}
