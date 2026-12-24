import {holmes,church,theater} from './landmarks.mjs'
import {wagon} from './wagon.mjs'
// Interpretive street scene. Rotated local X follows Mass Ave toward Boston.
// Relative placements and architectural detail are estimates, never GIS inputs.
import {dowse,car,grant,tram,shop,furniture,pole} from './props.mjs'
function at(box,x,z,a,y=0){
 const c=Math.cos(a),s=Math.sin(a)
 return (u,v,w,b,h,d,color,r=0)=>box(x+c*u+s*w,y+v,z-s*u+c*w,b,h,d,color,r+a)
}
export function period(world){
 const box=at(world,0,0,-.68)
 dowse(at(box,15,-19,0))
 car(at(box,5,5.5,Math.PI/2,-.1))
 grant(at(box,-18,-20,0))
 wagon(at(box,13,-6,-Math.PI/2,-.11))
 tram(at(box,-12,-1.8,Math.PI/2,-.08))
 for(const z of [-1.8,1.8]){
  for(const shift of [-.72,.72]){
   box(0,-.099,z+shift,230,.024,.13,0x403d38)
   box(0,-.082,z+shift,230,.014,.065,0xcac7ba)
  }
  box(0,5.6,z,212,.025,.026,0x423a31)
 }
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
  }
 }
 frontage(at(box,0,-13,0),-111,-27,1)
 frontage(at(box,0,-13,0),21,105,5)
 holmes(at(box,19,29,Math.PI))
 frontage(at(box,0,20,Math.PI),-103,-31,2)
 frontage(at(box,0,17,Math.PI),55,115,3)
 frontage(at(box,-9,-27,Math.PI/2),0,84,3)
 frontage(at(box,9,-27,-Math.PI/2),-84,0,5)
 // Distant illustrative blocks frame the southern approaches.
 church(at(box,-19,62,Math.PI))
 theater(at(box,-40,35,Math.PI-.5))
 frontage(at(box,7,38,-Math.PI/2),0,60,1)
 frontage(at(box,-55,31,Math.PI/2),-60,0,3)
 for(let i=0;i<48;i++){
  const angle=i*Math.PI/24,h=10+(i*17)%19
  box(Math.sin(angle)*132,h/2,Math.cos(angle)*132,19,h,12,0x937d69,angle)
 }
 for(const side of [-1,1])for(let i=-27;i<27;i++){
  const x=4*i+2
  if(side<0?Math.abs(x)<9:x<6&&x>-54)continue
  box(x,-.058,side*(side>0?15.1:11.9),3.984,.116,side>0?9.8:3.4,0xb6ab98)
  box(x,-.045,side*10.19,3.98,.128,.27,0x999083)
 }
}
