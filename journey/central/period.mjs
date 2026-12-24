import {streetTrack} from './track.mjs'
import {car} from './motorcar.mjs'
import {tramDetail} from './tram-detail.mjs'
import {side,roofs} from './block-detail.mjs'
import {holmes,church,theater,ymca} from './landmarks.mjs'
import {wagon} from './wagon.mjs'
// Interpretive street scene. Rotated local X follows Mass Ave toward Boston.
// Relative placements and architectural detail are estimates, never GIS inputs.
import {dowse,grant,tram,shop,furniture,pole} from './props.mjs'
function at(box,x,z,a,y=0){
 const c=Math.cos(a),s=Math.sin(a)
 return (u,v,w,b,h,d,color,r=0)=>box(x+c*u+s*w,y+v,z-s*u+c*w,b,h,d,color,r+a)
}
// Fit axis-aligned local boxes to the atlas frontage and depth estimates.
function fit(model,box,x,z,yaw,sx,sz){
 const emit=at(box,x,z,yaw)
 model((a,b,c,w,h,d,color,angle=0)=>emit(a*sx,b,c*sz,w*sx,h,d*sz,color,angle))
}
export function period(world,ground){
 const box=at(world,0,0,-.68)
 dowse(at(box,13.4,-19.9,0))
 car(at(box,5,5.5,Math.PI/2,-.1))
 fit(grant,box,-21.4,-24.6,0,28.6/18,23.8/14)
 wagon(at(box,13,-6,-Math.PI/2,-.11))
 const tramBox=at(box,-12,-1.8,Math.PI/2,-.08)
 tram(tramBox)
 tramDetail(tramBox)
 for(const z of [-1.8,1.8]){
  for(const shift of [-.72,.72]){
   box(0,-.099,z+shift,230,.024,.13,0x403d38)
   box(0,-.082,z+shift,230,.014,.065,0xcac7ba)
  }
  box(0,5.6,z,212,.025,.026,0x423a31)
 }
 streetTrack(box)
 for(let i=-4;i<=4;i++){
  const x=i*23+17
  box(x,5.67,0,.026,.026,23,0x4e483a)
  for(const side of [-1,1]){
   pole(box,x,side*10.8,0)
   furniture(box,x+5,side*11.3,0)
  }
 }
 function frontage(base,start,end,seed){
  for(let x=start;x<end;x+=12){
   const a=at(base,x+6,0,0),k=Math.abs(seed++),h=10+3*(k%4)
   a(0,1.9,-8,11.98,3.8,12,0x634236)
   a(0,(h+3.8)/2,-7,11.98,h-3.8,14,[0x904f3b,0xab7050,0xbf9d75,0x985744][k%4])
   a(0,h,0,12,.48,.72,0x695247)
   a(0,h-.54,0,12,.22,.43,0xe6cb9d)
   for(let j=-5;j<=5;j+=.5)a(j,h-.33,.23,.16,.26,.24,0xb29067)
   for(let y=5.27;y<h-1;y+=3)for(let j=-4.5;j<5;j+=2.25){
    a(j,y,.025,1.35,2.12,.14,0xe3c8a5)
    a(j,y,.12,1.13,1.93,.09,0x334550)
    a(j,y,.18,.06,1.92,.07,0xa39a82)
    a(j,y,.18,1.13,.065,.07,0xe4dbbf)
    a(j,y-1.1,.15,1.55,.14,.39,0xbca28a)
   }
   for(const j of [-3,3])shop(at(a,j,.01,.02,0),5.94,k+j+10)
   a(3,h+1,-4,1.2,2,.86,0x8a4e39)
   if(x===start)side(at(a,-6.20,-7,-Math.PI/2),14,h,k)
   if(x+12>=end-.01)side(at(a,6.20,-7,Math.PI/2),14,h,k+37)
  }
 }
 // Local X runs along Mass Ave. Z points toward the southern side of the square.
 frontage(at(box,0,-13,0),-107.7,-35.7,1)
 frontage(at(box,0,-13.9,0),19.4,103.4,5)
 frontage(at(box,-7,-36.5,Math.PI/2),0,84,3)
 frontage(at(box,7.4,-25.9,-Math.PI/2),-84,0,5)
 fit(holmes,box,45.1,28.4,Math.PI,.76,1.08)
 frontage(at(box,0,18.7,Math.PI),-114.2,-54.2,2)
 // Illustrative details only. Keep roof props inside the host footprints.
 roofs(at(box,45.1,28.4,Math.PI,12.2),17,18,11)
 roofs(at(box,-21.4,-24.6,0,16.1),27,22,24)
 fit(ymca,box,-25.7,32.8,Math.PI,15/18,1)
 frontage(at(box,0,20.8,Math.PI),33.2,117.2,3)
 // Place the steeple across the square, behind the River and Magazine junction.
 church(at(box,-29,123,Math.PI))
 fit(theater,box,-68,129,2.51,1.04,1.88)
 frontage(at(box,10,44,-Math.PI/2),0,72,1)
 // The wedge of shops between Massachusetts Avenue and Magazine Street.
 frontage(at(box,35.8,18.9,-2.36),0,24,2)
 const slab=points=>ground([points.map(([x,z])=>[.77757*x-.62879*z,.62879*x+.77757*z])],.001,0xb6ab98)
 slab([[6,10.2],[36,10.2],[36,19],[10,45],[4,40]])
 slab([[-33,10.2],[-11,10.2],[-11,44],[-33,45]])
 for(let i=0;i<48;i++){
  const angle=i*Math.PI/24,h=10+(i*17)%19
  box(Math.sin(angle)*182,h/2,Math.cos(angle)*182,26,h,12,0x937d69,angle)
 }
 for(const side of [-1,1])for(let i=-27;i<27;i++){
  const x=4*i+2
  if(side<0?Math.abs(x)<9:x<36&&x>-33)continue
  box(x,-.058,side*(side>0?15.1:11.9),3.984,.116,side>0?9.8:3.4,0xb6ab98)
  box(x,-.045,side*10.19,3.98,.128,.27,0x999083)
 }
}
