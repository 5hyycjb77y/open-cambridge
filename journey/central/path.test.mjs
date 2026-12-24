// OC203 camera path clearance in both eras. Run: node --test path.test.mjs
// Rebuilds each era's solids as view.mjs does (no Three.js) and samples the shared walk segment every centimetre.
import test from 'node:test'
import assert from 'node:assert/strict'
import {fileURLToPath} from 'node:url'
import {pathToFileURL} from 'node:url'
import {readFileSync} from 'node:fs'
const dir=fileURLToPath(new URL('.',import.meta.url))
const imp=f=>import(pathToFileURL(dir+'/'+f).href)
const {period}=await imp('period.mjs')
const {frontage,facesWalk}=await imp('frontage.mjs')
const {retail}=await imp('retail.mjs')
const {bands,curtain,dowseNow}=await imp('walls.mjs')
const solids=JSON.parse(readFileSync(dir+'/solids.json'))
const data=JSON.parse(readFileSync(dir+'/modern.json'))

// ---- scene collection, mirroring view.mjs build() ----
function collect(era){
 const boxes=[],grounds=[],meshes=[],prisms=[],cyls=[]
 const box=(x,y,z,w,h,d,color,yaw=0)=>boxes.push([x,y,z,w,h,d,color,yaw])
 const ground=(rings,y,color)=>grounds.push({rings,y,color})
 if(era==='then')period(box,ground)
 else{
  for(const [x,z,d] of data.trees){const R=Math.max(.5,.3048*Math.min(17.5,Math.max(7.4,5+.53*(d||14))));cyls.push({x,z,r:.08+R*.035,lean:R*.18,h:1.8+R*.85})}
  for(const p of data.walks)ground(p,0,'walk')
  for(const [id,row,h,k,rings] of data.buildings){
   const solid=solids[row],fallbackHeight=({17034:13,16877:11.5})[row]||h||9,r=rings[0]
   let faces
   if(solid){meshes.push({row,v:solid.vertices,i:solid.indices});faces=bands(solid.vertices,solid.indices)}
   else{prisms.push({row,rings,h:fallbackHeight})
    const winding=Math.sign(r.reduce((a,[x,z],j)=>a+x*r[(j+1)%r.length][1]-z*r[(j+1)%r.length][0],0))
    faces=r.map((v,i)=>{const w=r[(i+1)%r.length];return winding>0?[...w,...v,0,fallbackHeight]:[...v,...w,0,fallbackHeight]})}
   for(const [i,face] of faces.entries()){
    const [x,z,u,v,base,top]=face,dx=u-x,dz=v-z,len=Math.hypot(dx,dz),n=Math.floor(len/2.8),yaw=Math.atan2(-dz,dx),height=top-base
    if(height<2.75||len<2.8)continue
    const faceBox=(a,b,d,w,h,l,color,q=0)=>box((x+u)/2+Math.cos(yaw)*a+Math.sin(yaw)*(d+.04),base+b,(z+v)/2-Math.sin(yaw)*a+Math.cos(yaw)*(d+.04),w,h,l,color,yaw+q)
    if(row===14508&&height>8){curtain(faceBox,len,height,row+i);continue}
    if(row===16877&&len>17&&Math.abs(dx)>Math.abs(dz)&&z+v>-5){dowseNow(faceBox,len,height);continue}
    box(x+dx/2,top-.23,z+dz/2,len,.4,.42,0,yaw)
    const floors=Math.max(1,Math.round(height/3.65))
    const store=base<.3&&len>=5&&height>=6&&Math.hypot((x+u)/2,(z+v)/2-16)<53&&['584-4','596-1','592-8','608-2'].includes(id)
    const front=!store&&base<.3&&len>=4&&height>=4.5&&Math.hypot((x+u)/2,(z+v)/2-16)<53&&facesWalk(x,z,u,v,data.walks)
    if(front)frontage(faceBox,len,height,row+i)
    if(store){const bays=Math.ceil(len/9),c=Math.cos(yaw),s=Math.sin(yaw)
     for(let k=0;k<bays;k++){const t=(k+.5)/bays;retail((a,b,d,w,h,l,color,q=0)=>box(x+t*dx+c*a+s*(d+.45),b,z+t*dz-s*a+c*(d+.45),w,h,l,color,yaw+q),len/bays,row+i+k)}}
    for(let j=0;j<n;j++)for(let f=store||front?1:0;f<floors;f++){const a=(j+.5)/n,bb=x+dx*a,cc=z+dz*a,y=base+(f+.53)*height/floors,w=len/n*.68
     box(bb,y,cc,w,2.2,.14,0,yaw);box(bb,y,cc,w-.16,2,.18,0,yaw);box(bb,y,cc,.07,2,.23,0,yaw)}
   }
  }
  for(const [x,z] of data.lights){box(x,3,z,.14,6,.14,0);box(x,6,z,.55,.35,.55,0)}
 }
 return {boxes,grounds,meshes,prisms,cyls}
}

// ---- distances (metres; negative = inside) ----
function boxDist(p,[x,y,z,w,h,d,,yaw]){
 const c=Math.cos(yaw),s=Math.sin(yaw),px=p[0]-x,pz=p[2]-z
 // inverse of three.js rotation.y: local x = c*px - s*pz, local z = s*px + c*pz
 const lx=c*px-s*pz,lz=s*px+c*pz,ly=p[1]-y
 const q=[Math.abs(lx)-w/2,Math.abs(ly)-h/2,Math.abs(lz)-d/2]
 const out=Math.hypot(...q.map(v=>Math.max(v,0))),inn=Math.min(Math.max(...q),0)
 return out+inn
}
function segDist2(px,pz,ax,az,bx,bz){const dx=bx-ax,dz=bz-az,L=dx*dx+dz*dz,t=L?Math.max(0,Math.min(1,((px-ax)*dx+(pz-az)*dz)/L)):0;return Math.hypot(px-ax-t*dx,pz-az-t*dz)}
function inRing(x,z,r){let n=false;for(let i=0,j=r.length-1;i<r.length;j=i++){const [a,b]=r[i],[c,d]=r[j];if((b>z)!==(d>z)&&x<(c-a)*(z-b)/(d-b)+a)n=!n}return n}
function inPoly(x,z,rings){return inRing(x,z,rings[0])&&!rings.slice(1).some(h=>inRing(x,z,h))}
function edgeDist(x,z,rings){let m=Infinity;for(const r of rings)for(let i=0;i<r.length;i++){const [a,b]=r[i],[c,d]=r[(i+1)%r.length];m=Math.min(m,segDist2(x,z,a,b,c,d))}return m}
function prismDist(p,{rings,h}){
 const inside2=inPoly(p[0],p[2],rings),e=edgeDist(p[0],p[2],rings),dy=p[1]<0?-p[1]:p[1]>h?p[1]-h:0
 if(inside2&&dy===0)return -Math.min(e,p[1],h-p[1])
 return inside2?dy:Math.hypot(e,dy)
}
function triDist(p,a,b,c){ // closest point on triangle (Ericson)
 const sub=(u,v)=>[u[0]-v[0],u[1]-v[1],u[2]-v[2]],dot=(u,v)=>u[0]*v[0]+u[1]*v[1]+u[2]*v[2]
 const ab=sub(b,a),ac=sub(c,a),ap=sub(p,a),d1=dot(ab,ap),d2=dot(ac,ap)
 const at=q=>Math.hypot(...sub(p,q)),lerp=(u,v,t)=>[u[0]+t*(v[0]-u[0]),u[1]+t*(v[1]-u[1]),u[2]+t*(v[2]-u[2])]
 if(d1<=0&&d2<=0)return at(a)
 const bp=sub(p,b),d3=dot(ab,bp),d4=dot(ac,bp);if(d3>=0&&d4<=d3)return at(b)
 const vc=d1*d4-d3*d2;if(vc<=0&&d1>=0&&d3<=0)return at(lerp(a,b,d1/(d1-d3)))
 const cp=sub(p,c),d5=dot(ab,cp),d6=dot(ac,cp);if(d6>=0&&d5<=d6)return at(c)
 const vb=d5*d2-d1*d6;if(vb<=0&&d2>=0&&d6<=0)return at(lerp(a,c,d2/(d2-d6)))
 const va=d3*d6-d5*d4;if(va<=0&&d4-d3>=0&&d5-d6>=0)return at(lerp(b,c,(d4-d3)/((d4-d3)+(d5-d6))))
 const den=1/(va+vb+vc),v=vb*den,w=vc*den;return at([a[0]+ab[0]*v+ac[0]*w,a[1]+ab[1]*v+ac[1]*w,a[2]+ab[2]*v+ac[2]*w])
}
function meshDist(p,{v,i}){
 let m=Infinity,hits=0
 for(let k=0;k<i.length;k+=3){
  const A=[v[i[k]*3],v[i[k]*3+1],v[i[k]*3+2]],B=[v[i[k+1]*3],v[i[k+1]*3+1],v[i[k+1]*3+2]],C=[v[i[k+2]*3],v[i[k+2]*3+1],v[i[k+2]*3+2]]
  m=Math.min(m,triDist(p,A,B,C))
  // parity along +x ray (y,z) with slight jitter to avoid edges
  const py=p[1]+1e-4,pz=p[2]+2e-4
  const e1=[B[1]-A[1],B[2]-A[2]],e2=[C[1]-A[1],C[2]-A[2]],det=e1[0]*e2[1]-e1[1]*e2[0]
  if(Math.abs(det)<1e-12)continue
  const q=[py-A[1],pz-A[2]],u=(q[0]*e2[1]-q[1]*e2[0])/det,w=(e1[0]*q[1]-e1[1]*q[0])/det
  if(u<0||w<0||u+w>1)continue
  const hx=A[0]+u*(B[0]-A[0])+w*(C[0]-A[0]);if(hx>p[0])hits++
 }
 return hits%2?-m:m
}
function cylDist(p,{x,z,r,lean,h}){ // conservative: trunk widened by full lean at top
 if(p[1]>h)return Infinity
 const rr=r+lean*Math.max(0,p[1])/h;return Math.hypot(p[0]-x,p[2]-z)-rr
}

// ---- sweep ----
const NEAR=.075,FOV=62,ASPECT_MAX=2.4
const nearCorner=Math.hypot(NEAR,NEAR*Math.tan(FOV/2*Math.PI/180),NEAR*Math.tan(FOV/2*Math.PI/180)*ASPECT_MAX)
const BODY=.25,STEP=.01
const src=readFileSync(dir+'/view.mjs','utf8')
const m=src.match(/segment:\{a:\{east:(-?[\d.]+),north:(-?[\d.]+)\},b:\{east:(-?[\d.]+),north:(-?[\d.]+)\}\}/)
const SEG=[+m[1],+m[3]]
function sweep(era,scene){
 const near=(x,z)=>Math.hypot(x,z-16.5)<25
 const boxes=scene.boxes.filter(b=>near(b[0],b[2])&&b[1]+b[4]/2>=.1) // ignore surface slabs below 10 cm
 const meshes=scene.meshes.filter(m=>{for(let k=0;k<m.v.length;k+=3)if(near(m.v[k],m.v[k+2]))return true;return false})
 const prisms=scene.prisms.filter(p=>p.rings[0].some(([x,z])=>near(x,z)))
 const cyls=scene.cyls.filter(c=>near(c.x,c.z))
 const dist=p=>{let m=Infinity,src=null
  for(const b of boxes){const d=boxDist(p,b);if(d<m){m=d;src='box '+b.slice(0,6).map(v=>+v.toFixed(2)).join(',')+' yaw '+(+b[7].toFixed(3))}}
  for(const q of meshes){const d=meshDist(p,q);if(d<m){m=d;src='city mesh row '+q.row}}
  for(const q of prisms){const d=prismDist(p,q);if(d<m){m=d;src='extrusion row '+q.row}}
  for(const q of cyls){const d=cylDist(p,q);if(d<m){m=d;src='tree trunk at '+q.x+','+q.z}}
  return {d:m,src}}
 const walks=scene.grounds.filter(g=>era==='now'?g.color==='walk':g.color===0xb6ab98).map(g=>g.rings)
 const c=Math.cos(-.68),s=Math.sin(-.68)
 // period frame inverse: at(world,0,0,-.68) maps local (u,w) to world (c*u+s*w, -s*u+c*w)
 const toLocal=(x,z)=>[c*x-s*z,s*x+c*z]
 const onWalkThen=(x,z)=>{const [u,w]=toLocal(x,z);const box=w>=10.2&&w<=20&&u>=-33&&u<=36&&!(u>-9&&u<9&&false);return box||walks.some(r=>inPoly(x,z,r))}
 const onWalk=era==='now'?(x,z)=>walks.some(r=>inPoly(x,z,r)):onWalkThen
 const rows=[];let minEye={d:Infinity},minBody={d:Infinity},eyeInside=0,clip=0,bodyHit=0,offWalk=0,firstOff=null,lastOff=null
 const N=Math.round((SEG[1]-SEG[0])/STEP);let minEdge={m:Infinity}
 for(let k=0;k<=N;k++){
  const x=SEG[0]+k*STEP,z=16.5
  const edge=era==='now'?Math.min(...walks.filter(r=>inPoly(x,z,r)).map(r=>edgeDist(x,z,r)),Infinity):(()=>{const [u,w]=toLocal(x,z);return w>=10.2&&w<=20?Math.min(w-10.2,20-w):-Math.min(Math.abs(w-10.2),Math.abs(w-20))})()
  if(edge<minEdge.m)minEdge={m:edge,x}
  const e=dist([x,1.65,z]);if(e.d<minEye.d)minEye={...e,x}
  if(e.d<0)eyeInside++;if(e.d<nearCorner)clip++
  let b={d:Infinity};for(let y=.1;y<=1.9001;y+=.05){const r=dist([x,y,z]);if(r.d<b.d)b={...r,y}}
  if(b.d<minBody.d)minBody={...b,x}
  if(b.d<BODY)bodyHit++
  const ow=!onWalk(x,z);if(ow){offWalk++;if(firstOff===null)firstOff=x;lastOff=x}
  if(k%100===0)rows.push({east:+x.toFixed(2),eye_clearance_m:+e.d.toFixed(3),body_clearance_m:+b.d.toFixed(3),on_sidewalk:!ow,local:era==='then'?toLocal(x,z).map(v=>+v.toFixed(2)):undefined})
 }
 return {era,segment_east:SEG,min_sidewalk_edge_margin:{metres:+minEdge.m.toFixed(3),east:+minEdge.x.toFixed(2)},samples:N+1,step_m:STEP,objects_tested:{boxes:boxes.length,city_meshes:meshes.length,extrusions:prisms.length,tree_trunks:cyls.length},
  near_plane_corner_m:+nearCorner.toFixed(4),body_radius_m:BODY,
  eye_inside_count:eyeInside,eye_within_near_corner_count:clip,body_within_radius_count:bodyHit,off_sidewalk_count:offWalk,
  off_sidewalk_east_range:firstOff===null?null:[+firstOff.toFixed(2),+lastOff.toFixed(2)],
  min_eye:{clearance_m:+minEye.d.toFixed(3),east:+minEye.x.toFixed(2),nearest:minEye.src},
  min_body:{clearance_m:+minBody.d.toFixed(3),east:+minBody.x.toFixed(2),height_m:+minBody.y.toFixed(2),nearest:minBody.src},
  profile_every_1m:rows}
}
test('The walk segment is a straight east-west line at the eye row',()=>{
 assert.equal(+m[2],-16.5);assert.equal(+m[4],-16.5)
})
for(const era of ['then','now'])test(`The ${era} path stays on the sidewalk and clears every solid`,()=>{
 const r=sweep(era,collect(era))
 assert.equal(r.eye_inside_count,0,'eye inside a solid')
 assert.equal(r.eye_within_near_corner_count,0,'near plane would clip')
 assert.equal(r.off_sidewalk_count,0,`off the sidewalk between east ${r.off_sidewalk_east_range}`)
 assert.ok(r.min_sidewalk_edge_margin.metres>=BODY,`sidewalk edge margin ${r.min_sidewalk_edge_margin.metres} m`)
 assert.equal(r.body_within_radius_count,0,`within ${BODY} m of ${r.min_body.nearest} at east ${r.min_body.east}`)
})
