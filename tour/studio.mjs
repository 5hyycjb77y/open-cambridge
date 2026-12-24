// Compact instanced stage kit for the three speculative cameras.
// Coordinates are metres. Groups can move independently after flush().
export function studio(T,parent) {
 const cube=new T.BoxGeometry(),rod=new T.CylinderGeometry(1,1,1,12),ball=new T.SphereGeometry(1,12,10)
 const temp=new T.Object3D(),up=new T.Vector3(0,1,0),batches=new Map()
 const material=new T.MeshStandardMaterial({roughness:.68})
 const metal=new T.MeshStandardMaterial({roughness:.29,metalness:.59})
 const bright=new T.MeshBasicMaterial({toneMapped:false})
 const white=new T.Color(0xffffff)
 function push(geometry,mat,color){
  if(!batches.has(geometry))batches.set(geometry,new Map())
  const set=batches.get(geometry)
  if(!set.has(mat))set.set(mat,[])
  temp.updateMatrix()
  set.get(mat).push([temp.matrix.clone(),color?.isColor?color:new T.Color(color)])
 }
 function box(x,y,z,w,h,d,c,mat=material,yaw=0,roll=0){
  temp.position.set(x,y,z);temp.scale.set(w,h,d);temp.rotation.set(0,yaw,roll)
  push(cube,mat,c)
 }
 function orb(x,y,z,w,h,d,c,mat=material){
  temp.position.set(x,y,z);temp.scale.set(w,h,d);temp.rotation.set(0,0,0);push(ball,mat,c)
 }
 function pipe(a,b,r,c,mat=metal){
  const from=new T.Vector3(...a),to=new T.Vector3(...b)
  temp.position.lerpVectors(from,to,.5);temp.scale.set(r,from.distanceTo(to),r)
  temp.quaternion.setFromUnitVectors(up,to.sub(from).normalize());push(rod,mat,c)
 }
 function flush(shadows=true){
  for(const [geometry,set] of batches)for(const [mat,list] of set){
   const m=new T.InstancedMesh(geometry,mat,list.length)
   list.forEach(([matrix,c],i)=>{m.setMatrixAt(i,matrix);m.setColorAt(i,c||white)})
   m.receiveShadow=true;m.castShadow=shadows&&mat!==bright&&!mat.transparent
   parent.add(m)
  }
  batches.clear()
 }
 function paint(w,h,fn){
  const cv=document.createElement('canvas');cv.width=w;cv.height=h
  fn(cv.getContext('2d'),w,h)
  const t=new T.CanvasTexture(cv);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8
  return t
 }
 function panel(map,x,y,z,w,h,a=0,intensity=1){
  const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map,color:new T.Color().setScalar(intensity)}))
  m.position.set(x,y,z);m.rotation.y=a;parent.add(m);return m
 }
 function sign(text,bg,fg,face='600 85px Helvetica',strip){
  return paint(1024,160,c=>{
   c.fillStyle=bg;c.fillRect(0,0,1024,160)
   if(strip){c.fillStyle=strip;c.fillRect(0,0,1024,21)}
   c.fillStyle=fg;c.font=face;c.textAlign='center';c.textBaseline='middle'
   c.fillText(text,512,strip?95:85,966)
  })
 }
 const halo=paint(128,128,c=>{
  const g=c.createRadialGradient(64,64,0,64,64,64)
  for(const [r,v] of [[0,1],[.1,.56],[.25,.21],[.5,.063],[1,0]])g.addColorStop(r,'rgba(255,255,255,'+v+')')
  c.fillStyle=g;c.fillRect(0,0,128,128)
 })
 function glow(x,y,z,size,color=0xffab52,strength=.66){
  const m=new T.Sprite(new T.SpriteMaterial({map:halo,color,opacity:strength,depthWrite:false,blending:T.AdditiveBlending}))
  m.position.set(x,y,z);m.scale.set(size,size,1);parent.add(m)
 }
 return {box,pipe,orb,flush,metal,material,bright,paint,panel,sign,glow}
}
