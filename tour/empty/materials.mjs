import { Reflector } from '../../viewer/node_modules/three/examples/jsm/objects/Reflector.js'

// Locally drawn aggregates, silt, irregular form-board seams and seepage.
// The fixed noise seed keeps the texture still when camera time changes.
export function concrete(T,paint,random) {
 const N=1024
 const raw=paint(N,N,(c,w,h)=>{
  c.fillStyle='#898886';c.fillRect(0,0,w,h)
  for(let size=4;size<=N;size*=2){
   const layer=document.createElement('canvas')
   layer.width=layer.height=size
   const ctx=layer.getContext('2d'),data=ctx.createImageData(size,size)
   for(let i=0;i<data.data.length;i+=4){
    const p=255*random()
    data.data[i]=p;data.data[i+1]=p;data.data[i+2]=p;data.data[i+3]=255
   }
   ctx.putImageData(data,0,0)
   c.globalAlpha=size===N?.27:.19
   c.drawImage(layer,0,0,w,h)
  }
  c.globalAlpha=1
  for(let i=0;i<4700;i++){
   c.fillStyle=i%4?'#33271562':'#f6f2e270'
   c.beginPath();c.ellipse(w*random(),h*random(),random()*2,random()*1.5,random(),0,6.29);c.fill()
  }
  // Partial construction joints interrupted by fine shrinkage cracks.
  for(let i=0;i<32;i++){
   let x=random()*N,y=random()*N
   c.beginPath();c.moveTo(x,y)
   for(let j=0;j<22;j++){
    x+=3+random()*2;y+=random()*10-4;c.lineTo(x,y)
   }
   c.strokeStyle='#100e0e72';c.lineWidth=.6+random()*.9;c.stroke()
  }
 })
 const wall=paint(N,N,(c,w,h)=>{
  c.drawImage(raw.image,0,0)
  for(let k=0;k<23;k++){
   const y=k*h/23
   c.fillStyle='rgba(49,34,26,'+random()*.16+')';c.fillRect(0,y,w,h/23)
   c.fillStyle='#261c134f';c.fillRect(0,y,w,1.7)
   c.fillStyle='#e5d6b377';c.fillRect(0,y+2,w,1)
  }
  for(let i=0;i<150;i++){
   const x=48+random()*(w-96),y=170*random(),r=4+random()*60
   const fill=c.createLinearGradient(x,0,x+r,0)
   fill.addColorStop(0,'#452a1200');fill.addColorStop(.5,'#58270830');fill.addColorStop(1,'#35150000')
   c.fillStyle=fill;c.fillRect(x,y-170,r,130+random()*660)
  }
  // Rust blooms with thin drips beneath the cable brackets.
  for(let i=0;i<6;i++){
   const x=96+random()*(w-192),y=150+random()*89
   for(let j=0;j<37;j++){
    const sx=x+random()*66,sy=y+random()*38,len=(.4+random())*190
    const stain=c.createLinearGradient(0,sy,0,sy+len)
    stain.addColorStop(0,'#562d0c44');stain.addColorStop(1,'#693e1100')
    c.fillStyle=stain;c.fillRect(sx,sy,.6+random()*7,len)
   }
  }
  for(const y of [0,410,720]){
   for(let i=0;i<5;i++){
    const x=w*(i+.19)/5
    c.fillStyle='#16131277';c.beginPath();c.arc(x,y+100,3.9,0,6.29);c.fill()
    c.fillStyle='#b4a689a6';c.beginPath();c.arc(x,y+101,1.9,0,6.29);c.fill()
   }
  }
  const moisture=c.createLinearGradient(0,0,0,h)
  moisture.addColorStop(0,'#12100e9d');moisture.addColorStop(.18,'#261d1100')
  moisture.addColorStop(.75,'#261d1100');moisture.addColorStop(1,'#251d0ac2')
  c.fillStyle=moisture;c.fillRect(0,0,w,h)
 })
 for(const map of [raw,wall]){
  map.wrapS=map.wrapT=T.RepeatWrapping;map.anisotropy=8
 }
 function finish(map,color,d){
  return new T.MeshStandardMaterial({color,map,bumpMap:map,bumpScale:d,roughness:.94,side:T.DoubleSide})
 }
 return {wall:finish(wall,0xd9cdb3,.027),floor:finish(raw,0xc2b59c,.024),raw}
}

// Water catches a few highlights on otherwise matte concrete. The player
// disables this optional extra draw when the graphics tier steps down.
export function damp(T,scene,noise,depth,z){
 const surface=new Reflector(new T.PlaneGeometry(11.42,depth),{textureWidth:980,textureHeight:540,multisample:0})
 surface.rotation.x=-Math.PI/2;surface.position.set(0,.004,z)
 const m=surface.material
 m.transparent=true;m.depthWrite=false;m.uniforms.aggregate={value:noise}
 m.vertexShader=m.vertexShader.replace('void main()', 'varying vec2 local; void main()').replace('vUv =','local=position.xy;vUv =')
 m.fragmentShader=`varying vec4 vUv; varying vec2 local; uniform sampler2D aggregate,tDiffuse;
 void main(){
  float s=texture2D(aggregate,local*vec2(.1,.055)).r;
  float f=texture2D(aggregate,local*vec2(.22,.51)).r;
  vec2 uv=vUv.xy/vUv.w;
  uv+=(vec2(s,f)-.196)*vec2(.029,.14);
  vec3 color=vec3(0.);
  for(int i=-4;i<=4;i++){
   color+=texture2D(tDiffuse,uv+vec2(sin(float(i)),float(i))*.003).rgb/9.;
  }
  float puddle=smoothstep(.168,.31,s*.85+f*.15);
  gl_FragColor=vec4(color*.94,.05+.49*puddle);
  #include <colorspace_fragment>
 }`
 scene.add(surface)
 return surface
}
