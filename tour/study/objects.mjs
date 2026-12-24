import {RoundedBoxGeometry} from '../../viewer/node_modules/three/examples/jsm/geometries/RoundedBoxGeometry.js'
import {mergeGeometries} from '../../viewer/node_modules/three/examples/jsm/utils/BufferGeometryUtils.js'

// Metres throughout. The student's forward direction is local +Z.
export function objects(T){
  let seed=4105
  const rand=()=> (seed=seed*16807%2147483647)/2147483647
  const V=(...a)=>new T.Vector3(...a)
  const mat=(color,roughness=.7,metalness=0,opt={})=>new T.MeshStandardMaterial({color,roughness,metalness,...opt})
  function paint(w,h,fn){
    const cv=document.createElement('canvas');cv.width=w;cv.height=h
    fn(cv.getContext('2d'),w,h)
    const map=new T.CanvasTexture(cv)
    map.anisotropy=8;map.colorSpace=T.SRGBColorSpace
    return map
  }
  function group(parent,x=0,y=0,z=0){
    const o=new T.Group()
    parent.add(o);o.position.set(x,y,z)
    return o
  }
  function place(parent,geo,m,x=0,y=0,z=0){
    const o=new T.Mesh(geo,m)
    parent.add(o);o.position.set(x,y,z)
    o.castShadow=o.receiveShadow=!m.transparent&&!m.isMeshBasicMaterial
    return o
  }
  function box(parent,m,x,y,z,w,h,d,r=0){
    return place(parent,r?new RoundedBoxGeometry(w,h,d,2,r):new T.BoxGeometry(w,h,d),m,x,y,z)
  }
  const sphere=new T.SphereGeometry(1,24,16)
  function ball(parent,m,x,y,z,w,h,d){
    const o=place(parent,sphere,m,x,y,z);o.scale.set(w,h,d);return o
  }
  function cylinder(parent,m,x,y,z,rt,rb,h){
    return place(parent,new T.CylinderGeometry(rt,rb,h,40),m,x,y,z)
  }
  function rod(parent,m,a,b,r,s=r){
    const v=V(...b).sub(V(...a))
    const o=place(parent,new T.CylinderGeometry(s,r,v.length(),14),m)
    o.position.lerpVectors(V(...a),V(...b),.5)
    o.quaternion.setFromUnitVectors(V(0,1,0),v.normalize())
    return o
  }
  function thread(parent,m,p,r,parts=5){
    const path=new T.CatmullRomCurve3(p.map(a=>V(...a)))
    return place(parent,new T.TubeGeometry(path,p.length*parts,r,6,false),m)
  }
  // Elliptical sections [elevation, half-width, half-depth, z, x].
  function loft(parent,m,sections,n=32){
    const v=[],uv=[],idx=[]
    for(const [j,[y,w,d,z=0,x=0]] of sections.entries()){
      const b=v.length/3
      for(let i=0;i<=n;i++){
        const a=i/n*Math.PI*2
        v.push(x+w*Math.sin(a),y,z+d*Math.cos(a))
        uv.push(i,j/(sections.length-1))
        if(j>0&&i<n){
          const k=b+i
          idx.push(k-n-1,k-n,k,k,k-n,k+1)
        }
      }
    }
    const g=new T.BufferGeometry()
    g.setAttribute('position',new T.Float32BufferAttribute(v,3))
    g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
    g.setIndex(idx);g.computeVertexNormals()
    return place(parent,g,m)
  }
  const contactMap=paint(128,128,c=>{
    const g=c.createRadialGradient(64,64,0,64,64,64)
    for(const [t,v] of [[0,.96],[.58,.76],[.82,.34],[1,0]])g.addColorStop(t,'rgba(31,16,8,'+v+')')
    c.fillStyle=g;c.fillRect(0,0,128,128)
  })
  function contact(parent,x,y,z,w,h,opacity){
    const m=new T.MeshBasicMaterial({map:contactMap,opacity,transparent:true,depthWrite:false})
    const p=place(parent,new T.PlaneGeometry(w,h),m,x,y,z)
    p.rotation.x=-Math.PI/2;return p
  }
  // Bake rigid parts per finish. Keep the neck, hands and pupils independently
  // posed and preserve UVs for the fabric, wood, keyboard and paper surfaces.
  function batch(parent){
    const groups=new Map()
    for(const o of parent.children){
      if(!o.isMesh||o.material.transparent)continue
      if(!groups.has(o.material))groups.set(o.material,[])
      groups.get(o.material).push(o)
    }
    for(const [m,objects] of groups){
      if(objects.length<2)continue
      const geos=objects.map(o=>{
        o.updateMatrix()
        const g=(o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone())
        return g.applyMatrix4(o.matrix)
      })
      const geometry=mergeGeometries(geos)
      if(geometry){
        for(const obj of objects)parent.remove(obj)
        place(parent,geometry,m)
      }
      geos.forEach(g=>g.dispose())
    }
  }
  return {T,V,group,place,mat,paint,box,ball,cylinder,rod,thread,loft,contact,batch,rand}
}
