// Local comparison viewer. Keep the tour and Walk generator unmodified.
import * as T from 'three'
import {OrbitControls} from 'three/addons/controls/OrbitControls.js'
import {HDRLoader} from 'three/addons/loaders/HDRLoader.js'
import {create} from './harvard.mjs'
import {contact} from './kiosk-contact.mjs'
import {finish} from './kiosk-materials.mjs'

const el = id => document.getElementById(id)
const views = [
  [[-6.6,1.67,16.1],[0,2.42,1.8],36],
  [[-2.35,1.58,9.12],[.33,2.15,2.78],45],
  [[-7.8,1.79,-6.4],[-11,6.5,-27],44],
  [[10,1.63,11.9],[1,2.06,.8],38]
]
async function start(){
  const renderer = new T.WebGLRenderer({antialias:true})
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = T.PCFSoftShadowMap
  document.body.prepend(renderer.domElement)
  const hdr = name => new HDRLoader().loadAsync('./harvard/'+name+'.hdr')
  const [original,study,sky,street] = await Promise.all([
    create(T,renderer),create(T,renderer),
    hdr('kloofendal_48d_partly_cloudy_puresky'),hdr('urban_street_01')
  ])
  for(const model of [original,study]) model.crowd.visible = false
  finish(study.scene,sky,street)
  const shaded = renderer.extensions.has('EXT_color_buffer_float') ? contact(renderer) : null
  const camera = original.camera
  const controls = new OrbitControls(camera,renderer.domElement)
  controls.maxPolarAngle = Math.PI*.51
  controls.minDistance = 2
  controls.maxDistance = 32
  controls.enablePan = false
  let enhanced = true, current = 0
  const buttons = [...document.querySelectorAll('nav button:not(#save)')]
  function draw(){
    renderer.toneMapping = enhanced ? T.ACESFilmicToneMapping : T.NoToneMapping
    renderer.toneMappingExposure = enhanced ? 1.13 : 1
    if(enhanced && shaded) shaded(study.scene,camera)
    else renderer.render(enhanced ? study.scene : original.scene,camera)
  }
  function select(i){
    current=i
    const [eye,aim,fov]=views[i]
    camera.position.fromArray(eye)
    controls.target.fromArray(aim)
    camera.fov=T.MathUtils.radToDeg(2*Math.atan(Math.tan(T.MathUtils.degToRad(fov/2))*Math.max(1,1.52/camera.aspect)))
    camera.updateProjectionMatrix()
    controls.update()
    buttons.forEach((b,j)=>b.setAttribute('aria-pressed',i===j))
    draw()
  }
  function compare(on){
    enhanced=on
    el('before').setAttribute('aria-pressed',!on)
    el('after').setAttribute('aria-pressed',on)
    draw()
  }
  function resize(){
    renderer.setPixelRatio(Math.min(devicePixelRatio,2,Math.sqrt(4600000/(innerWidth*innerHeight))))
    renderer.setSize(innerWidth,innerHeight)
    camera.aspect=innerWidth/innerHeight
    select(current)
  }
  buttons.forEach((b,i)=>b.onclick=()=>select(i))
  el('before').onclick=()=>compare(false)
  el('after').onclick=()=>compare(true)
  el('save').onclick=()=>{
    draw()
    const link=document.createElement('a')
    link.download=buttons[current].textContent+'-'+(enhanced?'study':'original')+'.png'
    renderer.domElement.toBlob(blob=>{
      link.href=URL.createObjectURL(blob)
      link.click()
      setTimeout(()=>URL.revokeObjectURL(link.href),30000)
    })
  }
  window.addEventListener('resize',resize)
  resize()
  compare(true)
  controls.addEventListener('change',draw)
  el('status').remove()
}
start().catch(err=>{el('status').textContent='Unable to load the study. '+err.message;console.error(err)})
