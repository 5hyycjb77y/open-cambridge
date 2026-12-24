import * as T from '../viewer/node_modules/three/build/three.module.js'
import {create} from './now.mjs'
import {lens} from './lens.mjs'
import {presets,layers,firstTier,sizeFor,sampler} from './quality.mjs'

const el=id=>document.getElementById(id)
const view=el('scene'),status=el('status'),play=el('play'),timeline=el('time'),counter=el('counter')
const quality=el('quality'),people=el('people'),cars=el('cars')
const capturing=new URLSearchParams(location.search).has('capture')
const key='oc.central.display.v2'
let prefs={}
try{if(!capturing)prefs=JSON.parse(localStorage.getItem(key)||'{}')||{}}catch{}
function save(){try{if(!capturing)localStorage.setItem(key,JSON.stringify(prefs))}catch{}}
function failed(err){
 console.error(err)
 view.hidden=true;el('poster').hidden=false;el('controls').hidden=true
 status.textContent='Interactive 3D needs WebGL 2. Showing a still from this camera route.'
 status.hidden=false
}
async function start(){
 const r=new T.WebGLRenderer({canvas:view,antialias:true,preserveDrawingBuffer:capturing,powerPreference:'high-performance'})
 r.shadowMap.enabled=true;r.shadowMap.type=T.PCFSoftShadowMap;r.outputColorSpace=T.SRGBColorSpace
 const {scene,camera,frame,crowd,vehicles,surface,populate}=await create(T,r)
 const draw=lens(T,r,scene,camera)
 const initial=()=>firstTier(navigator.deviceMemory||8,navigator.hardwareConcurrency||6,r.extensions.has('EXT_color_buffer_float'))
 quality.value=capturing?'2':['0','1','2'].includes(prefs.quality)?prefs.quality:'auto'
 let tier=quality.value==='auto'?initial():Number(quality.value),sample=sampler()
 let yaw=0,pitch=0,time=0,running=false,last=0,drag=null,dist=1,raf=0,revision=0
 function render(t){
  time=T.MathUtils.clamp(t,0,1);frame(time)
  camera.rotateY(yaw);camera.rotateX(pitch);camera.zoom=dist;camera.updateProjectionMatrix()
  draw(presets[tier].post)
  timeline.value=Math.round(time*6000)
  counter.textContent=(time*6).toFixed(1)+' / 6.0 s'
 }
 function fit(){
  const w=Math.max(1,view.clientWidth),h=Math.max(1,view.clientHeight)
  const [x,y]=capturing?[w,h]:sizeFor(w,h,tier,devicePixelRatio||1)
  if(view.width!==x||view.height!==y)r.setSize(x,y,false)
  camera.aspect=w/h
  const rw=capturing?1920:Math.min(presets[tier].reflection,Math.max(640,x))
  surface.visible=!!rw&&r.extensions.has('EXT_color_buffer_float')
  surface.getRenderTarget().setSize(rw||16,Math.round((rw||16)*.66))
  render(time)
 }
 async function apply(){
   const seq=++revision
   const active=layers(tier,prefs.people,prefs.cars)
   people.checked=active.people;cars.checked=active.cars
   crowd.visible=active.people;vehicles.visible=active.cars
   quality.options[0].textContent=quality.value==='auto'?'Auto · '+presets[tier].label:'Auto'
   try{await populate(active.people,active.cars)}
   catch(err){
    if(seq!==revision)return
    vehicles.visible=cars.checked=false
    el('notice').textContent='Cars could not load. Refresh to retry.'
    console.warn(err)
   }
   if(seq===revision)fit()
 }
 function tick(t){
   if(!running)return
   const delta=last?Math.max(0,t-last):0;last=t
   render(time+delta/6000)
   if(delta&&quality.value==='auto'){
     const next=sample(tier,delta)
     if(next!==tier){tier=next;apply()}
   }
   if(time>=1)stop();else raf=requestAnimationFrame(tick)
 }
 function stop(){
  running=false;cancelAnimationFrame(raf);play.textContent=time>=1?'Replay':'Play';last=0
 }
 function toggle(){
  if(running)return stop()
  if(time>=1)time=0
  running=true;play.textContent='Pause';raf=requestAnimationFrame(tick)
 }
 function reset(){yaw=pitch=0;dist=1;render(time)}
 await apply()
 quality.onchange=()=>{
  prefs.quality=quality.value;tier=quality.value==='auto'?initial():Number(quality.value)
  sample=sampler();save();apply()
 }
 for(const layer of [people,cars])layer.onchange=()=>{
  prefs[layer.id]=layer.checked;save();apply()
 }
 el('defaults').onclick=()=>{
  prefs={};quality.value='auto';tier=initial();sample=sampler();save();apply()
 }
 play.onclick=toggle
 timeline.oninput=()=>{render(+timeline.value/6000);stop()}
 el('reset').onclick=reset
 view.onpointerdown=e=>{view.setPointerCapture(e.pointerId);drag=[e.clientX,e.clientY,yaw,pitch]}
 view.onpointermove=e=>{
  if(!drag)return
  yaw=drag[2]+(e.clientX-drag[0])*.0028/dist
  pitch=T.MathUtils.clamp(drag[3]+(e.clientY-drag[1])*.0028/dist,-.54,1.32)
  render(time)
 }
 view.onpointerup=view.onpointercancel=view.onlostpointercapture=()=>{drag=null}
 view.addEventListener('wheel',e=>{e.preventDefault();dist=T.MathUtils.clamp(dist*Math.exp(-.001*e.deltaY),.8,2.3);render(time)},{passive:false})
 window.onkeydown=e=>{
  if(e.code==='Space'&&!['INPUT','BUTTON','SELECT','SUMMARY'].includes(e.target.tagName)){e.preventDefault();toggle()}
  if(e.key==='Escape')reset()
 }
 document.onvisibilitychange=()=>{if(document.hidden)stop()}
 window.onresize=fit
 view.addEventListener('webglcontextlost',()=>{stop();failed(new Error('WebGL context lost'))})
 window.viewer={render,canvas:view,get settings(){return {tier,people:crowd.visible,cars:vehicles.visible,wet:surface.visible}}}
 status.hidden=true;el('controls').disabled=false
 if(!capturing&&!matchMedia('(prefers-reduced-motion: reduce)').matches)toggle()
}
start().catch(failed)
