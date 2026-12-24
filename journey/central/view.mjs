import {shareLink,withoutPose,deliverLink,announce,MESSAGES} from './share.mjs'
import curbData from './curbs.json'
import {curbFaces} from './curb.mjs'
import {contact} from './contact.mjs'
import {skyReflect} from './glass.mjs'
import {frontage,facesWalk} from './frontage.mjs'
import {drawSplit,splitPixelRatio} from './split.mjs'
import {brick,granite} from './masonry.mjs'
import {slate,TILE_METRES} from './slate.mjs'
import {CHURCH_ROOF} from './landmarks.mjs'
import solids from './solids.json'
import {bands,curtain,dowseNow} from './walls.mjs'
import {sidewalk} from './sidewalk.mjs'
import {retail} from './retail.mjs'
import {placeLamps} from './streetlamp.mjs'
import {pavement} from './paving.mjs'
import {weatherAsphalt,paintMap,deviceTier} from './weathering.mjs'
import {trees,addSky} from './environment.mjs'
import * as T from '../../viewer/node_modules/three/build/three.module.js'
import data from './modern.json'
import {createViewController} from './controller.mjs'
import {period} from './period.mjs'
import {badge} from './photo-badge.mjs'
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
const tier=deviceTier()
function build(era){
 const g=worlds[era]=new T.Group(),boxes=[]
 scene.add(g)
 const box=(x,y,z,w,h,d,color,yaw=0)=>boxes.push([x,y,z,w,h,d,color,yaw])
 const concrete=era==='now'?sidewalk(T,{size:256,anisotropy:4}):null
 if(concrete)concrete.repeat.set(.5,.5)
 const surfaces=new Map()
 const ground=(rings,y,color,map=null)=>{
  const path=r=>r.map(([x,z])=>new T.Vector2(x,-z))
  const shape=new T.Shape(path(rings[0]))
  for(const hole of rings.slice(1))shape.holes.push(new T.Path(path(hole)))
  const key=[y,color,map?.uuid].join(':')
  if(!surfaces.has(key))surfaces.set(key,{shapes:[],color,y,map})
  surfaces.get(key).shapes.push(shape)
 }
 const street=new T.Mesh(unit,pavement(T,era,{size:512}))
 street.scale.set(400,.2,400);street.position.y=-.21;street.receiveShadow=true;g.add(street)
 if(era==='now')weatherAsphalt(T,street.material,{tier})
 if(era==='then'){
  period(box,ground)
  // Match the Mass Ave frame and placements in period.mjs.
  const patches=[],c=Math.cos(-.68),s=Math.sin(-.68)
  const shadow=(x,z,w,d,alpha)=>patches.push([c*x+s*z,-.11,-s*x+c*z,w,d,-.68,alpha])
  shadow(5,5.5,5,2.55,.63)
  for(const x of [1.278,-1.262])for(const z of [-.711,.711])shadow(5+x,5.5+z,.78,.42,.8)
  shadow(-12,-1.8,16,3.6,.58)
  shadow(14,-6,4.5,2.65,.58)
  shadow(11,-6,3.1,1.5,.35)
  contact(T,g,patches,{mobile:innerWidth<700})
 }
 else{
  // DBH in inches, estimated crown radius converted from feet to metres.
  trees(T,g,data.trees.map(([x,z,d])=>[x,z,.3048*Math.min(17.5,Math.max(7.4,5+.53*(d||14)))]),{sun:[-44,58,36],lite:innerWidth<700})
  for(const p of data.walks)ground(p,0,0xfff6ec,concrete)
  curbFaces(box,curbData)
  const paint=paintMap(T,{tier})
  for(const p of data.markings)ground(p,-.097,0xf1e9d5,paint)
  for(const [id,row,h,k,rings] of data.buildings){
   const solid=solids[row]
   // Separate illustrative massing for the three-storey bank and frame building.
   // The source footprints share unusually tall maximums with neighboring roofs.
   const fallbackHeight=({17034:13,16877:11.5})[row]||h||9
   const r=rings[0]
   let geometry,faces
   if(solid){
    const {vertices,indices}=solid
    const indexed=new T.BufferGeometry()
    indexed.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
    indexed.setIndex(indices)
    geometry=indexed.toNonIndexed()
    geometry.computeVertexNormals()
    faces=bands(vertices,indices)
   }else{
    const shape=new T.Shape(r.map(([x,z])=>new T.Vector2(x,-z)))
    for(const hole of rings.slice(1))shape.holes.push(new T.Path(hole.map(([x,z])=>new T.Vector2(x,-z))))
    geometry=new T.ExtrudeGeometry(shape,{depth:fallbackHeight,bevelEnabled:false}).rotateX(-Math.PI/2)
    const winding=Math.sign(r.reduce((area,[x,z],j)=>area+x*r[(j+1)%r.length][1]-z*r[(j+1)%r.length][0],0))
    faces=r.map((v,i)=>{const w=r[(i+1)%r.length];return winding>0?[...w,...v,0,fallbackHeight]:[...v,...w,0,fallbackHeight]})
   }
   const color=({14508:0x586168,17034:0xccc4ae,16877:0xc7bca8})[row]||[0xaf725d,0xb59479,0xc7c2ae,0x957060][row%4]
   const mesh=new T.Mesh(geometry,new T.MeshLambertMaterial({color,side:T.DoubleSide}))
   mesh.castShadow=mesh.receiveShadow=true;g.add(mesh)
   for(const [i,face] of faces.entries()){
    const [x,z,u,v,base,top]=face,dx=u-x,dz=v-z,len=Math.hypot(dx,dz),n=Math.floor(len/2.8),yaw=Math.atan2(-dz,dx),height=top-base
    if(height<2.75||len<2.8)continue
    const faceBox=(a,b,d,w,h,l,color,q=0)=>box((x+u)/2+Math.cos(yaw)*a+Math.sin(yaw)*(d+.04),base+b,(z+v)/2-Math.sin(yaw)*a+Math.cos(yaw)*(d+.04),w,h,l,color,yaw+q)
    if(row===14508&&height>8){curtain(faceBox,len,height,row+i);continue}
    if(row===16877&&len>17&&Math.abs(dx)>Math.abs(dz)&&z+v>-5){dowseNow(faceBox,len,height);continue}
    box(x+dx/2,top-.23,z+dz/2,len,.4,.42,0xe0d4be,yaw)
    const floors=Math.max(1,Math.round(height/3.65))
    const store=base<.3&&len>=5&&height>=6&&Math.hypot((x+u)/2,(z+v)/2-16)<53&&['584-4','596-1','592-8','608-2'].includes(id)
    const front=!store&&base<.3&&len>=4&&height>=4.5&&Math.hypot((x+u)/2,(z+v)/2-16)<53&&facesWalk(x,z,u,v,data.walks)
    if(front)frontage(faceBox,len,height,row+i)
    if(store){
     const bays=Math.ceil(len/9),angle=yaw,c=Math.cos(angle),s=Math.sin(angle)
     for(let k=0;k<bays;k++){
      const t=(k+.5)/bays
      retail((a,b,d,w,h,l,color,q=0)=>box(x+t*dx+c*a+s*(d+.45),b,z+t*dz-s*a+c*(d+.45),w,h,l,color,angle+q),len/bays,row+i+k)
     }
    }
    for(let j=0;j<n;j++)for(let f=store||front?1:0;f<floors;f++){
     const a=(j+.5)/n,b=x+dx*a,c=z+dz*a,y=base+(f+.53)*height/floors,w=len/n*.68
     box(b,y,c,w,2.2,.14,0xebe4d6,yaw)
     box(b,y,c,w-.16,2,.18,[0x496370,0x40565b,0x587684][(j+f+row)%3],yaw)
     box(b,y,c,.07,2,.23,0xb0abab,yaw)
    }
   }
  }
  // OC199: illustrative LED cobrahead lamps at the City streetlight points (see streetlamp.mjs).
  placeLamps(box,data.lights,data.markings,{lite:innerWidth<700})
 }
 // One indexed geometry per surface style instead of one draw per marking.
 for(const {shapes,color,y,map} of surfaces.values()){
  const mesh=new T.Mesh(new T.ShapeGeometry(shapes),new T.MeshLambertMaterial({color,map}))
  mesh.rotation.x=-Math.PI/2;mesh.position.y=y;mesh.receiveShadow=true;g.add(mesh)
 }
 const panes=[],walls=[],curbs=[],slates=[],other=[]
 const roofKeys=new Set([CHURCH_ROOF.grey,CHURCH_ROOF.red])
 const masonry=new Set([0x8b3a2b,0x8a3b2a,0x74301f,'#9a5a3c','#8e4b34',0x904f3b,0xab7050,0xbf9d75,0x985744])
 for(const item of boxes){
  const key=item[6]
  if(key===0x9fb8c0)panes.push(item)
  else if(era==='then'&&masonry.has(key)&&item[4]>1)walls.push(item)
  else if(era==='then'&&key===0x999083)curbs.push(item)
  else if(era==='then'&&roofKeys.has(key))slates.push(item)
  else other.push(item)
 }
 for(const group of [other,panes,walls,curbs,slates]){
 if(!group.length)continue
 const glass=group===panes
 let finish=glass?skyReflect(T,new T.MeshLambertMaterial({transparent:true,opacity:.32,depthWrite:false})):material
 if(group===walls){
  finish=new T.MeshLambertMaterial({map:brick(T,{size:576})})
  finish.onBeforeCompile=shader=>{
   shader.vertexShader=shader.vertexShader.replace('#include <uv_vertex>',`
    #include <uv_vertex>
    vec3 sideLength=vec3(length(instanceMatrix[0].xyz),length(instanceMatrix[1].xyz),length(instanceMatrix[2].xyz));
    vec2 metres=abs(normal.y)>.5 ? sideLength.xz : vec2(abs(normal.x)>.5 ? sideLength.z : sideLength.x,sideLength.y);
    vMapUv=uv*metres/3.2;
   `)
  }
 }else if(group===slates){
  // OC201: 2.0 x 2.2 m slate tile in world metres; phones get the 80 px tile.
  finish=new T.MeshLambertMaterial({map:slate(T,{size:tier==='phone'?80:160,anisotropy:4})})
  finish.onBeforeCompile=shader=>{
   shader.vertexShader=shader.vertexShader.replace('#include <uv_vertex>',`
    #include <uv_vertex>
    vec3 sideLength=vec3(length(instanceMatrix[0].xyz),length(instanceMatrix[1].xyz),length(instanceMatrix[2].xyz));
    vec2 metres=abs(normal.y)>.5 ? sideLength.xz : vec2(abs(normal.x)>.5 ? sideLength.z : sideLength.x,sideLength.y);
    vMapUv=uv*metres/vec2(${TILE_METRES.u.toFixed(4)},${TILE_METRES.v.toFixed(4)});
   `)
  }
  finish.customProgramCacheKey=()=>'oc201-slate'
 }else if(group===curbs){
  const map=granite(T,{width:256,anisotropy:4})
  map.repeat.x=3.32
  finish=new T.MeshLambertMaterial({map})
 }
 const batch=new T.InstancedMesh(unit,finish,group.length),o=new T.Object3D()
 group.forEach(([x,y,z,w,h,d,color,yaw],i)=>{
  o.position.set(x,y,z);o.rotation.y=yaw;o.scale.set(w,h,d);o.updateMatrix()
  batch.setMatrixAt(i,o.matrix);batch.setColorAt(i,new T.Color(color))
 })
 batch.castShadow=!glass;batch.receiveShadow=true;g.add(batch)
 }
}
build('now');build('then')
const ctrl=createViewController({era:'then',startT:4/7.75,segment:{a:{east:-4,north:-16.5},b:{east:3.75,north:-16.5}}})
canvas.addEventListener('pointerdown',()=>canvas.focus({preventScroll:true}))
ctrl.attach(canvas,canvas)
let dirty=true,current,comparing=false
for(const k in worlds){
 const fog=scene.fog.clone()
 fog.density=k==='then'?.0065:.009
 worlds[k].userData.fog=fog
}
function setSplit(on){
 comparing=on
 // Turning the split off also clears it from the address, so a reload does not bring it back.
 if(!on&&new URL(location.href).searchParams.has('split')){const u=new URL(location.href);u.searchParams.delete('split');history.replaceState(null,'',u)}
 el('divide').hidden=!on
 el('split').setAttribute('aria-pressed',on)
 current=null
 resize()
 refresh()
}
el('slide').oninput=()=>{
 el('divide').style.setProperty('--cut',el('slide').value+'%')
 dirty=true
}
el('slide').oninput()
el('slide').onkeydown=e=>e.stopPropagation()
el('split').onclick=()=>setSplit(!comparing)
function refresh(){
 const p=ctrl.getPose()
 if(current!==p.era){
  current=p.era
  scene.fog.density=current==="then"?.0065:.009
  for(const key in worlds){worlds[key].visible=key===current;el(key).setAttribute('aria-pressed',!comparing&&key===current)}
  renderer.shadowMap.needsUpdate=true
 }
 // OC194: the link names the photo's date and direction and how far the view is turned from it.
 const b=badge(p.heading)
 if(el('photo').dataset.ref!==b.ref)el('photo').dataset.ref=b.ref,el('photo').href=b.href
 if(el('angle').textContent!==b.short)el('angle').textContent=b.short,el('photo').setAttribute('aria-label',b.label),el('photo').title=b.label
 el('bearing').textContent=Math.round(p.heading)%360+'° · '+p.east.toFixed(1)+' m'
 el('turn').textContent=ctrl.isCircling()?'Stop':'360°'
 dirty=true
}
ctrl.onChange(refresh)
// T switches era like the era buttons do, so it also leaves the split. Same guards as the controller.
canvas.addEventListener('keydown',e=>{if(comparing&&e.code==='KeyT'&&!e.repeat&&!e.altKey&&!e.ctrlKey&&!e.metaKey&&!e.target.closest?.('input,textarea,select,[contenteditable]'))setSplit(false)})
for(const k in worlds)el(k).onclick=()=>{if(comparing)setSplit(false);ctrl.setEra(k)}
el('reset').onclick=()=>{const era=ctrl.getEra();ctrl.reset();ctrl.setEra(era)}
el('tower').onclick=()=>{if(comparing)setSplit(false);ctrl.stopCircle();ctrl.setPose({t:0,era:'then',heading:229,pitch:15})}
el('turn').onclick=()=>ctrl.isCircling()?ctrl.stopCircle():ctrl.startCircle()
for(const [id,step] of [['left',-1],['right',1]])el(id).onclick=()=>{
 const p=ctrl.getPose()
 const side=p.heading>90&&p.heading<270?-1:1
 ctrl.stopCircle()
 ctrl.setPose({t:p.t+step*side/ctrl.segmentLength})
}
el('clean').onclick=()=>{
 const clean=document.body.classList.toggle('clean')
 el('clean').textContent=clean?'Show':'Hide'
 el('clean').setAttribute('aria-pressed',clean)
}
const currentLink=()=>shareLink(location.href,{comparing,split:el('slide').value,toShareURL:ctrl.toShareURL})
let noticeTimer
function notice(key){
 clearTimeout(noticeTimer)
 announce(el('status'),MESSAGES[key])
 noticeTimer=setTimeout(()=>announce(el('status'),''),2400)
}
ctrl.onChange((pose,reason)=>{
 if(reason!=='reset')return
 queueMicrotask(()=>{
  const url=currentLink()
  history.replaceState(null,'',ctrl.getEra()==='then'?withoutPose(url):url)
  notice('reset')
 })
})
el('share').onclick=async()=>{
 const url=currentLink()
 history.replaceState(null,'',url)
 const result=await deliverLink(url,{nav:navigator,coarse:matchMedia('(pointer: coarse)').matches})
 if(result==='manual')prompt('Copy link',url)
 notice(result)
}
function resize(){renderer.setPixelRatio(splitPixelRatio(devicePixelRatio,Math.min(innerWidth,innerHeight),comparing));renderer.setSize(innerWidth,innerHeight,false);camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();dirty=true}
addEventListener('resize',resize);resize();ctrl.applyShareURL(location.href);refresh()
addEventListener('hashchange',()=>{ctrl.stopCircle();ctrl.applyShareURL(location.href)})
const cut=new URL(location.href).searchParams.get('split')
if(cut){el('slide').value=cut;el('slide').oninput();setSplit(true)}
let prev=0
renderer.setAnimationLoop(t=>{ctrl.update((t-prev)/1000);prev=t;if(dirty){ctrl.applyToCamera(camera);if(comparing)drawSplit(renderer,scene,camera,worlds,el("slide").value/100);else renderer.render(scene,camera);dirty=false}})
