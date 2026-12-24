// Interpretive additions in the historical scene only. Preserve the digital
// atlas and its baseline model, including the original illustration of the tram.
const c=Math.cos(.68),s=Math.sin(.68)
function isFord(x,y,z){
  return Math.abs(c*x+s*z-5)<1.85 && Math.abs(c*z-s*x-5.5)<.98 && y<1.7 && y>=-.105
}

export function prepareStreet(T,group,boxes,glow){
  // Extract exactly one centre per pair of crossed lamp boxes, and remove
  // the box-built automobile before the shared world turns boxes into meshes.
  const bulbs=[]
  let write=0
  for(const item of boxes){
    const [x,y,z,w,,,color]=item
    if(isFord(x,y,z))continue
    if(color===0xf1eee4){
      if(w>item[5])bulbs.push([x,y,z,w*.5])
      continue
    }
    boxes[write++]=item
  }
  boxes.length=write
  const globe=new T.InstancedMesh(new T.SphereGeometry(1,18,12),
    new T.MeshBasicMaterial({color:new T.Color(3.45,2.08,.94)}),bulbs.length)
  const light=new T.InstancedMesh(new T.PlaneGeometry(),
    new T.MeshBasicMaterial({map:glow,transparent:true,blending:T.AdditiveBlending,depthWrite:false,
      color:new T.Color(.95,.88,.81)}),bulbs.length)
  const matrix=new T.Matrix4()
  bulbs.forEach(([x,y,z,r],i)=>{
    globe.setMatrixAt(i,matrix.makeScale(r,r,r).setPosition(x,y,z))
    light.setMatrixAt(i,matrix.makeScale(r*12,r*12,1).setPosition(x,y,z+r))
  })
  globe.name='Five-globe street standards'
  light.name='Amber halos'
  group.add(globe,light)
  // Remove the parked car's five old contact marks. The replacement car owns
  // its contact patches so they follow the vehicle switch, even with no sun.
  for(const mesh of group.children){
    if(!mesh.isInstancedMesh)continue
    const a=mesh.geometry.getAttribute('instanceOpacity')
    if(!a)continue
    for(let j=0;j<mesh.count;j++){
      mesh.getMatrixAt(j,matrix)
      const e=matrix.elements
      if(isFord(e[12],e[13],e[14]))a.setX(j,0)
    }
    a.needsUpdate=true
  }
}

// Side street extension of the existing walkway and a granite return curb.
// Its edge lines up with the shopfront at X=-7.1 and the paved Mass Ave corner.
export function returnWalk(T,local){
  const slab=new T.Mesh(new T.BoxGeometry(2.48,.113,24.02),
    new T.MeshStandardMaterial({color:0xaea38f,roughness:.7}))
  slab.position.set(-5.91,-.055,-24.69)
  slab.receiveShadow=true
  local.add(slab)
  const curb=new T.Mesh(new T.BoxGeometry(.19,.123,24.02),
    new T.MeshStandardMaterial({color:0x887e73,roughness:.55}))
  curb.position.set(-4.72,-.05,-24.69)
  curb.receiveShadow=true
  local.add(curb)
  // At the street openings the road sits 11 cm below the regular pavement.
  // Carry the plinth and pole foot down so neither floats over its reflection.
  for(const z of [-1,1]){
    const plinth=new T.Mesh(new T.BoxGeometry(.634,.133,.634),curb.material)
    plinth.position.set(-1,-.056,z*11.3)
    const pole=new T.Mesh(new T.BoxGeometry(.293,.118,.293),
      new T.MeshStandardMaterial({color:0x483426,roughness:.8}))
    pole.position.set(-6,-.056,z*10.8)
    local.add(plinth,pole)
  }
}
