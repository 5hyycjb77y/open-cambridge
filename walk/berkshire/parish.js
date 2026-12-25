// Row 6492, Cambridge municipal G-3 model. Preserve the roof and bell tower vertices.
// Local illustration only. Ribbing, glazing, planting, paving and roof cross approximate.
window.parish=(T,group,{vertices:v,index,floor})=>{
 const geo=new T.BufferGeometry(),xyz=[],cols=[],uv=[]
 const texture=document.createElement('canvas');texture.width=texture.height=256
 const c=texture.getContext('2d')
 c.fillStyle='#ffffff';c.fillRect(0,0,256,256)
 for(let n=0;n<256;n+=64){c.fillStyle='#acb0b3';c.fillRect(n,0,3,256);c.fillStyle='#d1d3d6';c.fillRect(n+3,0,4,256)}
 const tx=new T.CanvasTexture(texture);tx.wrapS=tx.wrapT=T.RepeatWrapping;tx.anisotropy=8;tx.colorSpace=T.SRGBColorSpace
 const mat=new T.MeshStandardMaterial({map:tx,vertexColors:true,side:T.DoubleSide,roughness:.68})
 const coord=j=>[v[j*3],v[j*3+2]-floor,-v[j*3+1]]
 for(let i=0;i<index.length;i+=3){
  const abc=Array.from(index.slice(i,i+3),coord)
  const n=new T.Triangle(...abc.map(p=>new T.Vector3(...p))).getNormal(new T.Vector3())
  const bottom=Math.min(...abc.map(p=>p[1])),top=Math.max(...abc.map(p=>p[1]))
  const tint=new T.Color(top>55?0xbbbcc1:Math.abs(n.y)>.17?0xa4aaa9:bottom<2?0xada99d:0xced0cb)
  for(const [x,y,z] of abc){
   xyz.push(x,y,z);cols.push(...tint.toArray());uv.push(((Math.abs(n.z)>.55||Math.abs(n.y)>.2)?x*.981+z*.191:z*.981-x*.191)/9.5,y*.13)
  }
 }
 geo.setAttribute('position',new T.Float32BufferAttribute(xyz,3));geo.setAttribute('color',new T.Float32BufferAttribute(cols,3));geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 geo.computeVertexNormals()
 const church=new T.Mesh(geo,mat);church.castShadow=church.receiveShadow=true;group.add(church)
 const materials=new Map(),cube=new T.BoxGeometry()
 function box(x,y,z,w,h,d,color,r=0){
  if(!materials.has(color))materials.set(color,new T.MeshStandardMaterial({color,roughness:.85}))
  const m=new T.Mesh(cube,materials.get(color));m.scale.set(w,h,d);m.position.set(x,y,z);m.rotation.y=-r;m.castShadow=m.receiveShadow=true;group.add(m)
 }
 const cream=0xe6e2d6,silver=0xc2c9c9,metal=0x47555d,glass=0x253740
 function face(x,z,r){
  return (u,y,a,w,h,d,k)=>box(x+u*Math.cos(r)+a*Math.sin(r),y,z+u*Math.sin(r)-a*Math.cos(r),w,h,d,k,r)
 }
 const front=face(6389.1,2216.7,.1934),side=face(6360,2303.8,-1.381),entry=face(6374.9,2226.1,-.585)
 for(const f of [front,side]){
  f(39,5.65,.3,77,10.8,1,0x78786e)
  f(39,12,.65,78,6.25,1.55,silver)
  f(39,9,.86,78,.5,1.6,metal)
  for(let i=0;i<77;i+=3.25)f(i,12,1.487,.105,6.1,.14,metal)
  for(let i=0;i<76;i+=10){
   f(i,4.9,.94,1.83,9.4,2.15,cream)
   f(i+4.9,5.4,1.01,7.9,6.6,.22,0x354550)
   for(const j of [3.3,6.5])f(i+j,5.4,1.2,.13,6.6,.22,silver)
  }
  f(43,1.68,5.4,65,3.1,4.8,0x3f6330)
  for(let i=11;i<=73;i+=3)f(i,3.05+Math.cos(i*.42)*.17,5.5,3.2,.64,4.6,0x5b7838)
 }
 entry(8.55,7.5,1.18,18,14.6,3.1,glass)
 entry(8.55,12.35,2.44,19,5.75,3.45,silver)
 entry(8.55,12.4,4.21,9.1,3.25,.5,0x843b31)
 for(let j=0;j<3;j++)entry(8.55,13.22-j*.74,4.49,6.2-j*.77,.3,.06,cream)
 for(const a of [0,17.1])entry(a,5,2.8,2.35,9.75,3.0,cream)
 for(const a of [3.1,6,8.6,11.2,14])entry(a,4.5,2.91,.17,8.65,.22,cream)
 box(6417.7,51.88,2273.8,.72,15,.67,silver)
 box(6417.7,54.8,2273.8,8.46,.8,.67,silver,.49)
 const corner=face(6452.3,2242.7,.69)
 corner(5.6,50,.45,6.1,45,.98,metal)
 for(const a of [1.8,9.4])corner(a,49,.59,.65,56,1.53,cream)
 const forecourt=face(6380,2210,.183)
 forecourt(43,.405,47,132,.12,79,0x74777a)
 forecourt(3,.42,40,14,.14,96,0xc4bfb0)
 for(let i=15;i<108;i+=9.2)forecourt(i,.5,17,.25,.05,17,0xece4cc)
}
