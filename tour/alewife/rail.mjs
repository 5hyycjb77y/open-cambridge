import {studio} from '../studio.mjs'
import {canopies} from '../canopies.mjs'
import {train} from './train.mjs'
import {blocks} from './blocks.mjs'
import {park} from './park.mjs'
import {platforms} from './platforms.mjs'

export async function alewife(T,renderer,stop){
 const camera=new T.PerspectiveCamera(stop?54:50,16/9,.09,550)
 const scene=new T.Scene(),vehicles=new T.Group(),crowd=new T.Group()
 scene.add(vehicles,crowd)
 renderer.toneMapping=T.NoToneMapping
 renderer.shadowMap.autoUpdate=false;renderer.shadowMap.needsUpdate=true
 const kit=studio(T,scene),{box,metal,paint,flush}=kit
 const [sky,brick]=await Promise.all(['sky','brick-diff'].map(a=>new T.TextureLoader().loadAsync('./stata/'+a+'.jpg')))
 sky.mapping=T.EquirectangularReflectionMapping;sky.colorSpace=brick.colorSpace=T.SRGBColorSpace
 scene.background=scene.environment=sky
 scene.environmentRotation.y=scene.backgroundRotation.y=1.33
 scene.backgroundIntensity=1.55;scene.environmentIntensity=.87
 scene.fog=new T.FogExp2(0xf0bd88,.0073)
 const sun=new T.DirectionalLight(0xffcd8a,3.63)
 scene.add(sun,sun.target,new T.HemisphereLight(0xd1daff,0xdaad88,1.28))
 const cx=stop?39:10
 sun.position.set(cx+52,42,-27);sun.target.position.set(cx,0,0);sun.castShadow=true
 const span=stop?43:64
 Object.assign(sun.shadow.camera,{left:-span,right:span,top:span,bottom:-span,near:.7,far:180})
 sun.shadow.mapSize.setScalar(innerWidth<700?1024:2048);sun.shadow.normalBias=.037;sun.shadow.bias=-.0002
 blocks(T,scene,kit,brick)
 box(0,-.63,0,760,.5,620,0x888263)
 let state=61
 const noise=()=>((state=Math.imul(state,1664525)+1013904223)>>>0)/4294967296
 const stone=paint(512,512,c=>{
  c.fillStyle='#504a46';c.fillRect(0,0,512,512)
  for(let i=0;i<25000;i++){
   const x=512*noise(),y=512*noise(),r=2+noise()*5,tone=39+noise()*124
   c.fillStyle='rgb('+tone+','+(tone*.92)+','+(tone*.82)+')'
   c.beginPath();c.moveTo(x,y);c.lineTo(x+r,y+1.5);c.lineTo(x-r*.7,y+r);c.closePath();c.fill()
  }
 })
 stone.wrapS=stone.wrapT=T.RepeatWrapping;stone.repeat.set(136,3)
 box(0,-.328,0,450,.185,9.7,0xffffff,new T.MeshStandardMaterial({map:stone}))
 const turf=paint(512,512,c=>{
  c.fillStyle='#657a35';c.fillRect(0,0,512,512)
  for(let i=0;i<90000;i++){
   c.fillStyle=i%2?'#c5c36957':'#20260a4d'
   c.fillRect(noise()*512,noise()*512,1.7,noise()*6)
  }
 })
 turf.wrapS=turf.wrapT=T.RepeatWrapping;turf.repeat.set(11,3)
 const field=new T.MeshStandardMaterial({map:turf})
 const trees=[]
 for(const a of [-1,1]){
  for(let i=-21;i<16;i++){
   const x=i*7.75
   if(Math.abs(x)>28)trees.push([x,a*(a===1&&x>53?10.92:13.37+.72*Math.cos(i*7)),2.64+noise()*1.33])
   if(Math.abs(x)>13&&Math.abs(x)<53)trees.push([x+2,a*(23+noise()*3),3.55+noise()*2.07])
  }
  for(let i=-220;i<=256;i++){
   box(i*.64,-.17,a*2.22,.236,.15,2.71,noise()>.51?0x4a3630:0x382d2a)
   if(i>-50&&i<144)for(const b of [-1,1])box(i*.64,-.088,a*2.22+b*.752,.285,.06,.34,0x635141,metal)
  }
  for(const b of [-1,1]){
   const z=a*2.22+b*.752
   box(0,-.065,z,420,.11,.062,0x9a6141,metal)
   box(0,-.012,z,420,.024,.073,0xc6cac4,metal)
  }
  box(0,-.39,a*17.4,97,.07,24.8,0xffffff,field)
  box(0,-.363,a*37,11.3,.077,19,0xc6b69e)
  box(0,-.362,a*28,252,.069,4.3,0xb9a38e)
  for(const end of [-1,1]){
   const z=a*(stop?10.1:5.07)
   box(end*92,.51,z,126,.046,.06,0x354345,metal)
   box(end*92,1.12,z,126,.066,.06,0x354345,metal)
   for(let i=29;i<155;i++)box(end*i,.44,z,.062,1.64,.062,0x354345,metal)
  }
 }
 const landscape=new T.Group();landscape.position.y=-.36;scene.add(landscape)
 await canopies(T,landscape,trees)
 const garden=await park(T,scene,crowd,kit)
 const commuters=stop?await platforms(T,crowd,kit):null
 flush()
 train(T,vehicles)
 // Cache only stationary shadows. Grounding under the moving consist travels with it.
 vehicles.traverse(m=>{m.castShadow=false})
 const shade=new T.Mesh(new T.PlaneGeometry(103,3.56),new T.MeshBasicMaterial({transparent:true,opacity:.49,depthWrite:false,color:0x151125}))
 shade.rotation.x=-Math.PI/2;shade.position.set(-52,-.048,.12);vehicles.add(shade)
 function frame(t){
  if(crowd.visible){garden(t);commuters?.(t)}
  vehicles.position.set(stop?29+26*t-9*t*t:26+53*t,0,2.22)
  if(stop){
   camera.position.set(68-14.1*t,3.35-.39*t,6.68-.9*t)
   camera.lookAt(35+9.8*t,3.28,1.27-.49*t)
  }else{
   camera.position.set(75-42*t,15.95+5*Math.sin(2.93*t),-17.2+22*t)
   camera.lookAt(14-9*t,5.94+3.37*t,0)
  }
 }
 frame(0)
 return {scene,camera,crowd,vehicles,frame}
}
