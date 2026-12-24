import * as T from '../viewer/node_modules/three/build/three.module.js'
import {routes,routeFor} from './routes.mjs'
import {create as then} from './then.mjs'
import {create as now} from './now.mjs'
import {create as harvard} from './harvard.mjs'
import {create as empty} from './empty.mjs'
import {create as study} from './study.mjs'
import {create as tunnel} from './tunnel.mjs'
import {create as stata} from './stata.mjs'
import {create as hampshire} from './hampshire.mjs'
import {create as deck} from './deck.mjs'
import {create as station} from './station.mjs'
import {lens} from './lens.mjs'
import {presets,layers,firstTier,sizeFor,sampler} from './quality.mjs'

const el=id=>document.getElementById(id)
const view=el('scene'),status=el('status'),play=el('play'),timeline=el('time'),counter=el('counter')
const quality=el('quality'),people=el('people'),cars=el('cars')
const capturing=new URLSearchParams(location.search).has('capture')
const route=routeFor(new URLSearchParams(location.search).get('scene'))
const create={then,now,harvard,empty,tunnel,stata,study,hampshire,deck,station}[route.id]
const lengthMs=route.seconds*1000
timeline.max=lengthMs
const onFoot={now:'central',then:'then',harvard:'harvard',empty:'harvard',tunnel:'harvard',stata:'mit',study:'mit',hampshire:'hampshire',deck:'alewife',station:'alewife'}
el('onFoot').hash='place='+onFoot[route.id]
if(route.id==='empty')people.parentNode.hidden=true
const key='oc.central.display.v2'
const heading=route.title+' · '+route.description
document.title=heading+' · Open Cambridge'
el('title').textContent=route.title
el('caption').textContent=route.description
view.setAttribute('aria-label',heading)
status.textContent='Loading '+route.title+'…'
el('poster').alt=heading
const poster=route.id==='now'?'poster':'poster-'+route.id
el('poster').src=globalThis.OC_ASSETS?.[poster]||'./'+poster+'.jpg'
const link=(a,id)=>{a.href='?scene='+id}
for (const {id,label,title,description} of routes){
 const a=document.createElement('a')
 a.textContent=label;a.title=title+' · '+description;link(a,id)
 a.setAttribute('aria-label',title+' · '+label)
 if(id===route.id)a.setAttribute('aria-current','page')
 el('chapters').append(a)
}
const next=routes[(routes.indexOf(route)+1)%routes.length]
const action=el('next')
link(action,next.id)
action.textContent=({then:'See today',now:'Harvard Square',harvard:'Under Eliot Street',empty:'See the concept',tunnel:'MIT Stata Center',stata:'Student view',study:'Hampshire Street',hampshire:'Alewife rail cap',deck:'Add a station',station:'Central in 1916'})[route.id]+' →'
if(!route.traffic)cars.parentNode.hidden=true
else el('traffic').textContent=route.traffic
if(globalThis.OC_ASSETS)T.DefaultLoadingManager.setURLModifier(url=>{
 if(url.startsWith('data:')||url.startsWith('blob:'))return url
 return globalThis.OC_ASSETS[url.split('/').pop().replace(/\.(jpg|webp)$/,'')]||url
})
let prefs={}
try{if(!capturing)prefs=JSON.parse(localStorage.getItem(key)||'{}')||{}}catch{}
function save(){try{if(!capturing)localStorage.setItem(key,JSON.stringify(prefs))}catch{}}
function failed(err){
 console.error(err)
 view.hidden=true;el('poster').hidden=false;el('controls').hidden=true
 status.textContent='The 3D view could not start. Showing a still from this route.'
 status.hidden=false
}
async function start(){
 const r=new T.WebGLRenderer({canvas:view,antialias:true,preserveDrawingBuffer:capturing,powerPreference:'high-performance'})
 r.shadowMap.enabled=true;r.shadowMap.type=T.PCFSoftShadowMap;r.outputColorSpace=T.SRGBColorSpace
 r.toneMapping=T.ACESFilmicToneMapping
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
  timeline.value=Math.round(time*lengthMs)
  counter.textContent=(time*route.seconds).toFixed(1)+' / '+route.seconds.toFixed(1)+' s'
 }
 function fit(){
  const w=Math.max(1,view.clientWidth),h=Math.max(1,view.clientHeight)
  const [x,y]=capturing?[w,h]:sizeFor(w,h,tier,devicePixelRatio||1)
  if(view.width!==x||view.height!==y)r.setSize(x,y,false)
  camera.aspect=w/h
  const rw=capturing?1920:Math.min(presets[tier].reflection,Math.max(640,x))
  if(surface)surface.visible=!!rw&&r.extensions.has('EXT_color_buffer_float')
  if(surface)surface.getRenderTarget().setSize(rw||16,Math.round((rw||16)*.66))
  render(time)
 }
 async function apply(){
   const seq=++revision
   const active=layers(tier,prefs.people,prefs.cars)
   people.checked=active.people;cars.checked=active.cars
   crowd.visible=active.people;if(vehicles)vehicles.visible=active.cars
   quality.options[0].textContent=quality.value==='auto'?'Auto · '+presets[tier].label:'Auto'
   try{await populate?.(active.people,active.cars)}
   catch(err){
    if(seq!==revision)return
    if(vehicles)vehicles.visible=cars.checked=false
    el('notice').textContent='Street activity could not load. Refresh to retry.'
    console.warn(err)
   }
   if(seq===revision)fit()
 }
 function tick(t){
   if(!running)return
   const delta=last?Math.max(0,t-last):0;last=t
   render(time+delta/lengthMs)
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
 timeline.oninput=()=>{render(+timeline.value/lengthMs);stop()}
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
 window.viewer={render,canvas:view,get settings(){return {tier,people:crowd.visible,cars:!!vehicles?.visible,wet:!!surface?.visible}}}
 status.hidden=true;el('controls').disabled=false
 if(!capturing&&!matchMedia('(prefers-reduced-motion: reduce)').matches)toggle()
}
start().catch(failed)
