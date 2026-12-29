import * as T from 'three'
import {OrbitControls} from 'three/addons/controls/OrbitControls.js'
import {HDRLoader} from 'three/addons/loaders/HDRLoader.js'
import {Water} from 'three/addons/objects/Water.js'
import {detail} from './light/detail.mjs'
import {capture,wetBrick} from './light/reflections.mjs'
import {finish} from './kiosk-materials.mjs'
import {contact} from './kiosk-contact.mjs'
import {readField} from './light/lighting.mjs'
import {surface} from './light/river.mjs'

const query=new URLSearchParams(location.search)
const river=query.get('place')==='river'
const views=river?[
  ['On the Charles',[-14,.9,34],[1,3.9,-1],34],
  ['Float',[-16,.6,9.1],[1,4.1,-2],47],
  ['Porch',[12,2.1,14],[3,4.1,-1],39],
  ['Downriver',[-16,.33,11.4],[30,1.35,25],36]
]:[
  ['Plaza',[-7.4,1.62,16.1],[0,2.34,1.7],36],
  ['Entrance',[-2.45,1.57,8.7],[.41,2.11,2.71],44],
  ['Corner',[9.6,1.6,11.2],[.9,2,.75],37],
  ['Yard',[-7.8,1.74,-6.4],[-11,6.5,-27],44]
]
const $=s=>document.querySelector(s)
async function charles(scene){
  const waterNormals=await new T.TextureLoader().loadAsync('./light/ripples.webp')
  waterNormals.wrapS=waterNormals.wrapT=T.RepeatWrapping
  const water=new Water(new T.PlaneGeometry(780,780),{
    textureWidth:1280,textureHeight:768,waterNormals,
    sunDirection:new T.Vector3(-21,14,15).normalize(),sunColor:0xffdec1,
    waterColor:0x15332e,distortionScale:3.1,fog:true
  })
  water.rotation.x=-Math.PI/2
  water.position.y=-4.5*.3048
  water.material.uniforms.size.value=4.6
  // Use a lower Fresnel floor for freshwater and preserve dark reflections.
  water.material.fragmentShader=water.material.fragmentShader
    .replace('float rf0 = 0.3;', 'float rf0 = 0.04;')
    .replace('vec3( 0.1 ) + reflectionSample * 0.9','vec3( 0.008 ) + reflectionSample * 0.96')
  scene.add(water)
  return water
}
async function square(scene){
  const asphalt=await surface(T,'asphalt_02',0xcccccc,1,.84)
  const road=new T.Mesh(new T.PlaneGeometry(160,135),asphalt)
  for(const t of [asphalt.map,asphalt.normalMap,asphalt.roughnessMap])t.repeat.set(44,38)
  road.rotation.x=-Math.PI/2
  road.position.set(0,-.119,-8)
  road.receiveShadow=true
  scene.add(road)
  // Replace the small rectangular fallen leaves with tapered, curled silhouettes.
  const leaves=new T.Shape()
  leaves.moveTo(-.52,0)
  leaves.bezierCurveTo(-.29,.52,.16,.42,.49,.05)
  leaves.bezierCurveTo(.14,-.24,-.28,-.52,-.52,0)
  const g=new T.ShapeGeometry(leaves,4)
  const mat=new T.MeshStandardMaterial({side:T.DoubleSide,roughness:.72})
  const items=[]
  scene.traverse(o=>{
    if(!o.isInstancedMesh||o.geometry.type!=='PlaneGeometry'||!o.material.isMeshStandardMaterial)return
    const matrix=new T.Matrix4(),c=new T.Color()
    for(let i=0;i<o.count;i++){
      o.getMatrixAt(i,matrix)
      if(Math.abs(matrix.elements[13]-.023)>.00001)continue
      o.getColorAt(i,c)
      items.push([matrix.clone(),c.clone()])
      o.setMatrixAt(i,new T.Matrix4().makeScale(0,0,0))
    }
  })
  const mesh=new T.InstancedMesh(g,mat,items.length)
  items.forEach(([m,c],i)=>{mesh.setMatrixAt(i,m);mesh.setColorAt(i,c)})
  mesh.receiveShadow=mesh.castShadow=true
  scene.add(mesh)
}
async function start(){
  const renderer=new T.WebGLRenderer({antialias:true})
  renderer.shadowMap.enabled=true
  renderer.shadowMap.type=T.PCFSoftShadowMap
  document.body.prepend(renderer.domElement)
  const hdr=name=>new HDRLoader().loadAsync('./harvard/'+name+'.hdr')
  const [{scene,camera,crowd},field,sky,street]=await Promise.all([
    (river?import('./light/river.mjs'):import('./harvard.mjs')).then(m=>m.create(T,renderer)),
    readField(river?'river':'harvard'),
    hdr('kloofendal_48d_partly_cloudy_puresky'),river?null:hdr('urban_street_01')
  ])
  if(crowd)crowd.visible=false
  if(!river)await square(scene)
  finish(scene,sky,street||sky)
  scene.environmentIntensity=.33
  scene.backgroundIntensity=1.21
  if(river){
    scene.fog.density=.0047
    const sun=scene.children.find(o=>o.isDirectionalLight)
    sun.position.multiplyScalar(2)
    Object.assign(sun.shadow.camera,{left:-41,right:41,top:32,bottom:-34,far:130})
    sun.shadow.camera.updateProjectionMatrix()
  }
  await detail(scene)
  field.install(scene)
  if(!river&&renderer.extensions.has('EXT_color_buffer_float')){
    capture(renderer,scene)
    wetBrick(scene)
  }
  const water=river?await charles(scene):null
  renderer.toneMapping=T.ACESFilmicToneMapping
  renderer.toneMappingExposure=1.09
  const shade=renderer.extensions.has('EXT_color_buffer_float')?contact(renderer):null
  const controls=new OrbitControls(camera,renderer.domElement)
  controls.minDistance=2
  controls.maxDistance=river?65:34
  controls.enablePan=false
  let i=Number(query.get('view'))||0
  if(!views[i])i=0
  const buttons=views.map(([label],k)=>{
    const b=document.createElement('button')
    b.textContent=label
    b.onclick=()=>select(k)
    $('nav').append(b)
    return b
  })
  function draw(){
    camera.position.y=Math.max(camera.position.y,river?-1.03:.25)
    camera.lookAt(controls.target)
    if(shade)shade(scene,camera)
    else renderer.render(scene,camera)
  }
  function select(k){
    i=k
    const [,eye,aim,fov]=views[i]
    camera.position.fromArray(eye)
    controls.target.fromArray(aim)
    controls.maxPolarAngle=Math.PI*.63
    camera.fov=T.MathUtils.radToDeg(2*Math.atan(Math.tan(T.MathUtils.degToRad(fov/2))*Math.max(1,Math.min(2.35,1.46/camera.aspect))))
    camera.updateProjectionMatrix()
    controls.update()
    buttons.forEach((b,j)=>b.setAttribute('aria-pressed',j===i))
    draw()
  }
  function resize(){
    renderer.setPixelRatio(Math.min(devicePixelRatio,2,Math.sqrt(3300000/(innerWidth*innerHeight))))
    renderer.setSize(innerWidth,innerHeight)
    camera.aspect=innerWidth/innerHeight
    select(i)
  }
  function compare(on){
    field.bounced.value=Number(on)
    $('#light').setAttribute('aria-pressed',on)
    $('#light span').textContent='Bounced light '+(on?'on':'off')
    draw()
  }
  $('header').children[Number(river)].setAttribute('aria-current','page')
  $('#light').onclick=()=>compare(!field.bounced.value)
  addEventListener('keydown',e=>{
    if(e.ctrlKey||e.metaKey||e.altKey||e.repeat)return
    if(e.key.toLowerCase()==='g')compare(!field.bounced.value)
    if(/^[1-4]$/.test(e.key))select(Number(e.key)-1)
  })
  addEventListener('resize',resize)
  resize()
  renderer.shadowMap.autoUpdate=false
  controls.addEventListener('change',draw)
  $('#status').remove()
  if(water&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
    let last=0
    function tick(now){
      if(now-last>55&&!document.hidden){
        last=now
        water.material.uniforms.time.value=now*.00036
        draw()
      }
      requestAnimationFrame(tick)
    }
    requestAnimationFrame(tick)
  }
}
start().catch(e=>{$('#status').textContent='Could not load scene. '+e.message;console.error(e)})
