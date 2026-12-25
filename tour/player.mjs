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
const capturing=new URLSearchParams(location.search).has('capture')
const route=routeFor(new URLSearchParams(location.search).get('scene'))
const create={then,now,harvard,empty,tunnel,stata,study,hampshire,deck,station}[route.id]
const lengthMs=route.seconds*1000
timeline.max=lengthMs
// Each clip has one destination in the walk. The two underground views
// open at street level in Harvard Square.
const clips={
 now:['Central Square today','central','Explore Central Square at your own pace.'],
 then:['Central Square in 1916','then','Take a walk through Central Square in 1916.'],
 harvard:['Harvard Square','harvard','Start your own walk beside the kiosk.'],
 empty:['The tunnel under Eliot Street','harvard','Step outside and explore Harvard Square.'],
 tunnel:['A gallery under Eliot Street','harvard','Step outside and explore Harvard Square.'],
 stata:['MIT’s Stata Center','mit','Explore the courtyard at your own pace.'],
 study:['A student at MIT','mit','Walk through the Stata Center courtyard.'],
 hampshire:['Hampshire Street','hampshire','Follow the bike lane past the shops.'],
 deck:['A park over the tracks at Alewife','deck','Walk across the proposed park.'],
 station:['A commuter rail stop at Alewife','station','Explore the proposed station on foot.']
}
const [heading,place,invitation]=clips[route.id]
el('onFoot').hash='place='+place
el('invitation').textContent='Watch a few highlights, then '+invitation[0].toLowerCase()+invitation.slice(1)
document.title=heading+' · Open Cambridge'
el('title').textContent=heading
view.setAttribute('aria-label',heading)
status.textContent='Loading '+heading+'…'
el('poster').alt=heading
const poster=route.id==='now'?'poster':'poster-'+route.id
el('poster').src=globalThis.OC_ASSETS?.[poster]||'./'+poster+'.jpg'
const picker=el('clips')
for(const id of Object.keys(clips)){
 const option=new Option(clips[id][0],id)
 option.disabled=id===route.id
 picker.add(option)
}
picker.onchange=()=>{
 const url=new URL(location.href)
 url.searchParams.set('scene',picker.value)
 picker.value=''
 location.assign(url)
}
if(globalThis.OC_ASSETS)T.DefaultLoadingManager.setURLModifier(url=>{
 if(url.startsWith('data:')||url.startsWith('blob:'))return url
 return globalThis.OC_ASSETS[url.split('/').pop().replace(/\.(jpg|webp)$/,'')]||url
})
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
 let tier=capturing?2:initial(),sample=sampler()
 let yaw=0,pitch=0,time=0,running=false,last=0,drag=null,dist=1,raf=0,revision=0
 function render(t){
  time=T.MathUtils.clamp(t,0,1);frame(time)
  camera.rotateY(yaw);camera.rotateX(pitch);camera.zoom=dist;camera.updateProjectionMatrix()
  draw(presets[tier].post)
  timeline.value=Math.round(time*lengthMs)
  timeline.setAttribute('aria-valuetext',Math.floor(time*route.seconds)+' of '+route.seconds+' seconds')
  counter.textContent='0:0'+Math.floor(time*route.seconds)+' / 0:0'+route.seconds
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
   const active=layers(tier)
   crowd.visible=active.people;if(vehicles)vehicles.visible=active.cars
   try{await populate?.(active.people,active.cars)}
   catch(err){
    if(seq!==revision)return
    if(vehicles)vehicles.visible=false
    el('notice').textContent='Street activity could not load. Refresh to retry.'
    console.warn(err)
   }
   if(seq===revision)fit()
 }
 function tick(t){
   if(!running)return
   const delta=last?Math.max(0,t-last):0;last=t
   render(time+delta/lengthMs)
   if(delta&&!capturing){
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
 function reset(){yaw=pitch=0;dist=1;render(0);stop()}
 await apply()
 play.onclick=toggle
 timeline.oninput=()=>{render(+timeline.value/lengthMs);stop()}
 el('reset').onclick=reset
 view.onpointerdown=e=>{view.setPointerCapture(e.pointerId);drag=[e.clientX,e.clientY,yaw,pitch]}
 view.onpointermove=e=>{
  if(!drag)return
  if(Math.hypot(e.clientX-drag[0],e.clientY-drag[1])<5&&!drag.moved)return
  drag.moved=true
  yaw=drag[2]+(e.clientX-drag[0])*.0028/dist
  pitch=T.MathUtils.clamp(drag[3]+(e.clientY-drag[1])*.0028/dist,-.54,1.32)
  render(time)
 }
 view.onpointerup=e=>{if(drag&&!drag.moved&&e.button===0)toggle();drag=null}
 view.onpointercancel=view.onlostpointercapture=()=>{drag=null}
 view.addEventListener('wheel',e=>{if(!e.ctrlKey)return;e.preventDefault();dist=T.MathUtils.clamp(dist*Math.exp(-.001*e.deltaY),.8,2.3);render(time)},{passive:false})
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
