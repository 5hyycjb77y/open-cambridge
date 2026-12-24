import {loadPhotos} from './photos.mjs'
import {shopfront} from './shopfront.mjs'
import {canopies} from './canopies.mjs'
import {people} from './people.mjs'
import {makeWorld} from '../journey/central/world.mjs'
import {details,weather} from './evening.mjs'
import {oldSquare} from './then/walk.mjs'
import {touring} from './then/touring.mjs'
import {traffic} from './traffic.mjs'
export async function central(T,renderer,historic){
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(48,16/9,.075,420)
 renderer.shadowMap.autoUpdate=false;renderer.shadowMap.needsUpdate=true
 renderer.toneMapping=T.NoToneMapping
 const sun=new T.DirectionalLight(historic?0xffa360:0xffbb74,historic?2.1:3.28)
 const sky=new T.HemisphereLight(historic?0xa7bcff:0x96bffd,historic?0x996677:0xbea282,historic?1.13:1.18)
 scene.add(sky,sun);sun.position.set(-68,25,16)
 sun.castShadow=true
 Object.assign(sun.shadow.camera,{left:-46,right:46,top:55,bottom:-38,near:1,far:195})
 sun.shadow.mapSize.setScalar(innerWidth<700?1024:2048)
 sun.shadow.normalBias=.028;sun.shadow.bias=-.00015
 scene.fog=new T.FogExp2(historic?0xe39e8c:0xd89f78,historic?.011:.0104)
 const env=await new T.TextureLoader().loadAsync(globalThis.OC_ASSETS?.sky || './stata/sky.jpg')
 env.mapping=T.EquirectangularReflectionMapping;env.colorSpace=T.SRGBColorSpace
 scene.environment=env;scene.environmentIntensity=1.85
 if(historic)scene.environmentRotation.y=2.69
 if(!historic){
   scene.background=env;scene.backgroundRotation.y=2.75;scene.environmentRotation.y=2.75
   scene.backgroundIntensity=1.35
 }
 const maps=historic?null:await loadPhotos(T)
 const styling=historic?null:shopfront(T,scene,maps)
 let surface
 const decorate=(g,boxes,street)=>{
   surface=weather(scene,street,!historic)
   if(historic){details(g,boxes);street.material.color.set(0x8f8a9c)}
   else{
    styling(g,boxes)
   }
 }
 if(styling) {decorate.tower=styling.tower;decorate.front=styling.front;decorate.trees=canopies}
 makeWorld(scene,historic?'then':'now',decorate)
 const crowd=new T.Group(),vehicles=new T.Group()
 scene.add(crowd,vehicles)
 let walk,drive,walking,driving
 async function populate(wantPeople,wantCars){
   if(historic){
     if(wantPeople&&!walking)walking=people(T,crowd,{cast:oldSquare,period:true}).then(fn=>{walk=fn})
     if(wantCars&&!driving){
       touring(T,vehicles)
       driving=true
     }
     if(wantPeople)await walking
     return
   }
   if(wantPeople&&!walking)walking=people(T,crowd).then(fn=>{walk=fn})
   if(wantCars&&!driving)driving=traffic(T,vehicles).then(fn=>{drive=fn})
   await Promise.all([wantPeople&&walking,wantCars&&driving])
 }
 function frame(t){
   if(vehicles.visible)drive?.(t)
   if(crowd.visible)walk?.(t)
   const x=historic?-3.85+6.6*t:6.85+7.92*t
   const y=historic?1.35+.68*t:1.63+1.06*t
   camera.position.set(x,y,historic?18.15-1.64*t:18-2.55*t)
   camera.lookAt(historic?-3.9:2.5+t*3.36+t*t*9.4,historic?3.7+.63*t:4.2+.46*t,-14.6)
 }
 frame(0)
 return {scene,camera,frame,crowd,vehicles,surface,populate}
}
