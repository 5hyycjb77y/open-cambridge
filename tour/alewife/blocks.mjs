import sites from './context.json'

// A photographic material for the wall and an illustrated window grid, fitted
// to the individual sides of the municipal footprints. The roof is a flat cap.
export function blocks(T,scene,kit,brick){
 const {box,paint}=kit
 const facades=[['#966451','#d5c2aa'],['#b1a797','#6f6867'],['#cfb49b','#383e46'],['#8d7369','#b99275']].map(([base,trim],index)=>{
  let seed=6402+index
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223)>>>0)/4294967296
  const map=paint(1024,1024,(c,w,h)=>{
   c.fillStyle=base;c.fillRect(0,0,w,h)
   for(let x=0;x<w;x+=256)for(let y=0;y<h;y+=256){
    c.globalAlpha=index%2?.08:.47;c.drawImage(brick.image,x,y,256,256);c.globalAlpha=1
    c.fillStyle=trim;c.fillRect(x,y,256,14);c.fillRect(x,y+243,256,13)
    c.fillStyle='#09040966';c.fillRect(x,y+14,256,6)
    const margin=index===1?7:index===2?18:31,inner=256-margin*2
    c.fillStyle='#221e1b';c.fillRect(x+margin-6,y+38,inner+12,183)
    const g=c.createLinearGradient(0,y+42,0,y+212)
    if(rand()<.26){g.addColorStop(0,'#cc7538');g.addColorStop(.44,'#ffd287');g.addColorStop(1,'#78543d')}
    else {g.addColorStop(0,'#6b869b');g.addColorStop(1,'#1b2434')}
    c.fillStyle=g;c.fillRect(x+margin,y+42,inner,173)
    c.fillStyle='#a09990aa';c.fillRect(x+margin,y+42,inner,rand()*87)
    c.fillStyle=trim;c.fillRect(x+margin-8,y+219,inner+16,7)
    for(let j=1;j<3;j++)c.fillRect(x+margin+inner*j/3-3,y+42,5,173)
    c.fillRect(x+margin,y+88,inner,5)
   }
  })
  map.wrapS=map.wrapT=T.RepeatWrapping
  return new T.MeshStandardMaterial({map,roughness:.58,side:T.DoubleSide,emissive:0xffe1b3,emissiveMap:map,emissiveIntensity:.18})
 })
 const roof=new T.MeshStandardMaterial({color:0x615757,side:T.DoubleSide})
 for(const [id,h,ring] of sites){
  const pp=[],uv=[],idx=[],points=ring.map(([x,z])=>new T.Vector2(x,z))
  for(let i=0;i<ring.length;i++){
   const [x,z]=ring[i],[u,v]=ring[(i+1)%ring.length],len=Math.hypot(x-u,z-v)
   if(len<.03)continue
   const n=pp.length/3,b=Math.round(len/3.46)/4,f=Math.max(.25,Math.round(h/3.35)/4)
   pp.push(x,-.42,z,u,-.42,v,u,h,v,x,h,z);uv.push(0,0,b,0,b,f,0,f)
   idx.push(n,n+1,n+2,n,n+2,n+3)
   if(len>4)box((x+u)*.5,h+.03,(z+v)*.5,len+.2,.42,.45,0x72695e,undefined,Math.atan2(z-v,u-x))
  }
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(pp,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals()
  const wall=new T.Mesh(g,facades[id%4]);wall.receiveShadow=wall.castShadow=true;scene.add(wall)
  const top=new T.Mesh(new T.ShapeGeometry(new T.Shape(points)),roof)
  top.rotation.x=Math.PI/2;top.position.y=h;top.castShadow=true;scene.add(top)
 }
}
