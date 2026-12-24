import {sidewalk} from './sidewalk.mjs'
import {retail} from './retail.mjs'
import {pavement} from './paving.mjs'
import {trees,addSky} from './environment.mjs'
import * as T from '../../viewer/node_modules/three/build/three.module.js'
import data from './modern.json'
import {createViewController} from './controller.mjs'
import {period} from './period.mjs'
const el=id=>document.getElementById(id),canvas=document.querySelector('canvas')
const renderer=new T.WebGLRenderer({canvas,antialias:true})
renderer.setPixelRatio(Math.min(devicePixelRatio,1.65))
const scene=new T.Scene(),camera=new T.PerspectiveCamera(62,1,.075,400)
scene.background=new T.Color(0xb6d6e7)
scene.fog=new T.FogExp2(0xf8e7cd,.009)
scene.add(new T.HemisphereLight(0xfffaff,0xd6c4bb,1.7))
const sun=new T.DirectionalLight(0xffe4bc,2.3)
sun.position.set(-44,58,36)
sun.castShadow=true
Object.assign(sun.shadow.camera,{left:-58,right:58,top:58,bottom:-58,near:1,far:170})
sun.shadow.mapSize.set(2048,2048)
sun.shadow.normalBias=.035
scene.add(sun)
addSky(T,scene,{lite:innerWidth<700})
renderer.shadowMap.enabled=true
renderer.shadowMap.type=T.PCFSoftShadowMap
renderer.shadowMap.autoUpdate=false
const material=new T.MeshLambertMaterial(),unit=new T.BoxGeometry(),worlds={}
function build(era){
 const g=worlds[era]=new T.Group(),boxes=[]
 scene.add(g)
 const box=(x,y,z,w,h,d,color,yaw=0)=>boxes.push([x,y,z,w,h,d,color,yaw])
 const concrete=era==='now'?sidewalk(T,{size:256,anisotropy:4}):null
 if(concrete)concrete.repeat.set(.5,.5)
 const ground=(rings,y,color,map=null)=>{
  const path=r=>r.map(([x,z])=>new T.Vector2(x,-z))
  const shape=new T.Shape(path(rings[0]))
  for(const hole of rings.slice(1))shape.holes.push(new T.Path(path(hole)))
  const mesh=new T.Mesh(new T.ShapeGeometry(shape),new T.MeshLambertMaterial({color,map}))
  mesh.rotation.x=-Math.PI/2;mesh.position.y=y;mesh.receiveShadow=true;g.add(mesh)
 }
 const street=new T.Mesh(unit,pavement(T,era,{size:512}))
 street.scale.set(400,.2,400);street.position.y=-.21;street.receiveShadow=true;g.add(street)
 if(era==='then')period(box,ground)
 else{
  // DBH in inches, estimated crown radius converted from feet to metres.
  trees(T,g,data.trees.map(([x,z,d])=>[x,z,.3048*Math.min(17.5,Math.max(7.4,5+.53*(d||14)))]),{sun:[-44,58,36]})
  for(const p of data.walks)ground(p,0,0xfff6ec,concrete)
  for(const p of data.markings)ground(p,-.097,0xf1e9d5)
  for(const [id,row,h,k,rings] of data.buildings){
   const height=h||9, shape=new T.Shape(rings[0].map(([x,z])=>new T.Vector2(x,-z)))
   for(const hole of rings.slice(1))shape.holes.push(new T.Path(hole.map(([x,z])=>new T.Vector2(x,-z))))
   const mesh=new T.Mesh(new T.ExtrudeGeometry(shape,{depth:height,bevelEnabled:false}),new T.MeshLambertMaterial({color:[0xaf725d,0xb59479,0xc7c2ae,0x957060][row%4]}))
   mesh.rotation.x=-Math.PI/2;mesh.castShadow=mesh.receiveShadow=true;g.add(mesh)
   const r=rings[0]
   const winding=Math.sign(r.reduce((area,[x,z],j)=>area+x*r[(j+1)%r.length][1]-z*r[(j+1)%r.length][0],0))
   for(let i=0;i<r.length;i++){
    const [x,z]=r[i],[u,v]=r[(i+1)%r.length],dx=u-x,dz=v-z,len=Math.hypot(dx,dz),n=Math.floor(len/2.8),yaw=Math.atan2(-dz,dx)
    if(len<2.8)continue
    box(x+dx/2,height-.23,z+dz/2,len,.4,.42,0xe0d4be,yaw)
    const floors=Math.max(1,Math.round(height/3.65))
    const store=len>=5&&height>=6&&Math.hypot((x+u)/2,(z+v)/2-16)<53&&['584-4','596-1','592-8','608-2'].includes(id)
    if(store){
     const bays=Math.ceil(len/9),angle=yaw+(winding>0?Math.PI:0),c=Math.cos(angle),s=Math.sin(angle)
     for(let k=0;k<bays;k++){
      const t=(k+.5)/bays
      retail((a,b,d,w,h,l,color,q=0)=>box(x+t*dx+c*a+s*(d+.45),b,z+t*dz-s*a+c*(d+.45),w,h,l,color,angle+q),len/bays,row+i+k)
     }
    }
    for(let j=0;j<n;j++)for(let f=store?1:0;f<floors;f++){
     const a=(j+.5)/n,b=x+dx*a,c=z+dz*a,y=(f+.53)*height/floors,w=len/n*.68
     box(b,y,c,w,2.2,.14,0xebe4d6,yaw)
     box(b,y,c,w-.16,2,.18,[0x496370,0x40565b,0x587684][(j+f+row)%3],yaw)
     box(b,y,c,.07,2,.23,0xb0abab,yaw)
    }
   }
  }
  for(const [x,z] of data.lights){box(x,3,z,.14,6,.14,0x434745);box(x,6,z,.55,.35,.55,0xfff0cf)}
 }
 const panes=boxes.filter(b=>b[6]===0x9fb8c0)
 for(const group of [boxes.filter(b=>b[6]!==0x9fb8c0),panes]){
 if(!group.length)continue
 const glass=group===panes
 const batch=new T.InstancedMesh(unit,glass?new T.MeshLambertMaterial({transparent:true,opacity:.32,depthWrite:false}):material,group.length),o=new T.Object3D()
 group.forEach(([x,y,z,w,h,d,color,yaw],i)=>{
  o.position.set(x,y,z);o.rotation.y=yaw;o.scale.set(w,h,d);o.updateMatrix()
  batch.setMatrixAt(i,o.matrix);batch.setColorAt(i,new T.Color(color))
 })
 batch.castShadow=!glass;batch.receiveShadow=true;g.add(batch)
 }
}
build('now');build('then')
const ctrl=createViewController({era:'then',startT:.4,segment:{a:{east:-4,north:-16.5},b:{east:6,north:-16.5}}})
ctrl.attach(canvas,window)
let dirty=true,current
function refresh(){
 const p=ctrl.getPose()
 if(current!==p.era){
  current=p.era
  for(const key in worlds){worlds[key].visible=key===current;el(key).setAttribute('aria-pressed',key===current)}
  renderer.shadowMap.needsUpdate=true
 }
 const south=p.heading>90&&p.heading<270
 const ref=south?'6':'8'
 if(el('photo').dataset.ref!==ref){
  el('photo').dataset.ref=ref
  el('photo').href='https://historycambridge.org/Central-Square/Central%20Square%20'+ref+'.html'
  el('photo').title=south?'Historical photograph facing south':'Circa 1910 postcard facing north'
 }
 el('bearing').textContent=Math.round(p.heading)%360+'° · '+p.east.toFixed(1)+' m'
 el('turn').textContent=ctrl.isCircling()?'Stop':'360°'
 dirty=true
}
ctrl.onChange(refresh)
for(const k in worlds)el(k).onclick=()=>ctrl.setEra(k)
el('reset').onclick=()=>{const era=ctrl.getEra();ctrl.reset();ctrl.setEra(era)}
el('tower').onclick=()=>{ctrl.stopCircle();ctrl.setPose({t:0,era:'then',heading:243,pitch:44})}
el('turn').onclick=()=>ctrl.isCircling()?ctrl.stopCircle():ctrl.startCircle()
for(const [id,step] of [['left',-.1],['right',.1]])el(id).onclick=()=>ctrl.setPose({t:ctrl.getPose().t+step})
el('clean').onclick=()=>el('clean').textContent=document.body.classList.toggle('clean')?'Show':'Hide'
el('share').onclick=async()=>{const url=ctrl.toShareURL(location.href);history.replaceState(null,'',url);try{await navigator.clipboard.writeText(url);el('share').textContent='Copied'}catch{prompt('Copy link',url)}setTimeout(()=>el('share').textContent='Share',2000)}
function resize(){renderer.setSize(innerWidth,innerHeight,false);camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();dirty=true}
addEventListener('resize',resize);resize();ctrl.applyShareURL(location.href);refresh()
let prev=0
renderer.setAnimationLoop(t=>{ctrl.update((t-prev)/1000);prev=t;if(dirty){ctrl.applyToCamera(camera);renderer.render(scene,camera);dirty=false}})
