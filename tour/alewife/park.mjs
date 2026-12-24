import {meadow} from './meadow.mjs'
import {canopies} from '../canopies.mjs'
import {people} from '../people.mjs'

// Planted public crossing above both tracks. Structural layout and all
// circulation shown here are illustrative and have no engineering status.
export async function park(T,scene,crowd,kit){
 const {box,pipe,orb,glow,panel,sign,bright,metal}=kit
 const jade=0x234546,bronze=0xa87136,oak=0xb07448,light=new T.Color(3,1.85,.76)
 const glass=new T.MeshStandardMaterial({color:0x8ac6d8,transparent:true,opacity:.32,depthWrite:false,roughness:.07,metalness:.75})
 const Y=8.3
 box(0,7.68,0,55,1.18,32,0xb6a799)
 for(let x=-26;x<=26;x+=2){
  box(x,6.87,0,.55,.69,31.75,0x776e69)
  for(const a of [-1,1])box(x,6.62,5.54*a,.055,.066,1.51,light,bright)
 }
 for(const a of [-1,1]){
  for(let x=-24;x<=24;x+=8){
   box(x,3.45,11.34*a,1.36,7.55,1.52,0xaf9e8d)
   for(const d of [-1,1])pipe([x,3.2,11.34*a],[x,6.74,11.34*a+d*2.7],.32,jade)
  }
  for(const z of [-15.83,15.83])box(0,7.92,z,55.45,1.04,.39,jade,metal)
  const x=a*27.5
  box(x,7.49,0,.45,1.67,32.4,jade,metal)
  box(x+a*.24,7.05,0,.054,.053,32.1,light,bright)
  box(x+a*.24,8.25,0,.07,.105,32.1,bronze,metal)
  for(let i=-102;i<=102;i++)box(x+a*.252,7.74,i*.154,.04,.88,.036,bronze,metal)
  for(let i=-16;i<=16;i++)box(x,8.98,i,.065,1.43,.073,jade,metal)
  for(let i=0;i<8;i++)box(x,8.44+i*.148,0,.023,.018,32,0x5d6763,metal)
  box(x,9.73,0,.178,.125,32,oak)
  box(x,9.65,0,.055,.036,32,light,bright)
  for(const s of [-1,1]){
   for(let i=4;i<=27;i++)box(a*i,8.97,s*15.9,.056,1.3,.07,jade,metal)
   box(a*15.75,9.63,s*15.9,23.65,.12,.15,oak)
   box(a*15.75,8.99,s*15.9,23.65,1.2,.032,0xe3faff,glass)
  }
  // Broad stepped approaches with lit nosings and a glazed lift.
  for(let i=0;i<48;i++){
   const y=Y-(i+1)*(Y+.32)/48
   for(const dx of [-3.45,3.45])box(dx,y+.58,a*(16.14+i*.29),.09,1.37,.084,jade,metal)
   box(0,y-.09,a*(16.14+i*.29),6.88,.22,.3,0xceba9b)
   box(0,y-.048,a*(16.289+i*.29),6.89,.027,.021,light,bright)
  }
  for(const dx of [-3.45,3.45])pipe([dx,Y+1.13,a*16],[dx,.84,a*30],.063,bronze)
  const z=a*14.4
  box(7.3,5.4,z,3.13,11.57,3.21,0xc2f8ff,glass)
  for(const d of [-1,1])for(const f of [-1,1])box(7.3+d*1.52,5.38,z+f*1.54,.18,11.65,.18,jade,metal)
  for(let j=0;j<8;j++)box(7.3,j*1.55,z,3.25,.12,3.31,jade,metal)
  box(7.3,11.22,z,3.86,.34,3.87,jade);box(7.3,11,z,3.72,.051,3.66,light,bright)
  box(7.3,9.4,z-a*1.6,1.72,2.21,.086,0x6a7e80,metal)
  box(7.3,9.4,z-a*1.66,.03,2.21,.086,0x302720)
 }
 const name=sign('Q U A D    +    T R I A N G L E','#163134','#ffedb6','66px Helvetica')
 panel(name,27.834,7.73,0,10.7,1.01,Math.PI/2,1.52)
 // Main path and cross path. Interspersed oak seating, meadow and planting.
 box(0,Y-.014,0,54.8,.066,31.65,0xe7cda4)
 for(let j=-109;j<=109;j++)box(j*.25,Y+.021,0,.009,.005,31.61,0x856950)
 for(let i=-7;i<=7;i++)box(0,Y+.022,i*2,54.79,.005,.012,0x765747)
 for(const s of [-1,1]){
  box(0,Y+.027,s*2.48,54.76,.019,.14,bronze,metal)
  box(s*3.105,Y+.026,0,.16,.013,31.6,bronze,metal)
 }
 const locations=[]
 let seed=327747
 const rnd=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
 const grass=meadow(T,scene,kit.paint,rnd)
 for(const side of [-1,1])for(const s of [-1,1]){
  const z=7.74*s
  for(const x of [10*side,20.25*side]){
   box(x,Y+.237,z,8.64,.46,7.96,0xa66237)
   box(x,Y+.46,z,8.38,.118,7.73,0x657036)
   for(let i=0;i<228;i++){
    const a=x+7.62*(rnd()-.5),b=z+7.2*(rnd()-.5)
    const w=.69+rnd()*.69,h=.48+.56*rnd()
    grass(a,Y+.49,b,w,h,(Math.round(Math.sin(a*.9)+Math.sin(b*.54)+3))%4)
   }
   locations.push([x+side*.7,z+.57,3.44+rnd()])
   if(x<0||z<0)locations.push([x-side*2.42,z-1.68,2.28])
   for(let i=0;i<6;i++)box(x,Y+.47,z-s*(4+i*.092),6.09,.082,.081,oak)
   for(const k of [-2,2])box(x+k,Y+.228,z-s*4.2,.135,.45,.51,jade)
   box(x,Y+.367,z-s*4.05,6.07,.038,.072,light,bright)
  }
  for(const xx of [4.8,15.1,25.44]){
   const x=xx*side,b=s*3.37
   pipe([x,Y,b],[x,11.78,b],.064,jade)
   orb(x,11.67,b,.18,.36,.18,light,bright)
   orb(x,12,b,.33,.093,.33,jade)
   glow(x,11.67,b,1.8)
  }
 }
 const canopy=new T.Group();canopy.position.y=Y+.4;scene.add(canopy)
 await canopies(T,canopy,locations)
 const walkers=new T.Group();walkers.position.y=Y+.03;crowd.add(walkers)
 const cast=[
  [17,1.34,6.7,0,1.82,0x29426b,'b'],[17.4,.38,6.7,0,1.67,0xe06424,'lt'],
  [25.94,-2.28,0,0,1.74,0xbc4326,'ls',1.75],[26.51,-3,0,0,1.81,0x285957,'p',1.66],
  [21,-1.37,-6.4,0,1.66,0xeedeb4,'c'],[11,-1.38,-6.4,0,1.78,0xb5655b,'b'],
  [-1.37,-10.5,0,7.6,1.76,0x385999,'bt'],[-.47,-10.53,0,7.6,1.62,0x9c3e31,'lh'],
  [1.72,-2.5,0,-7.6,1.65,0xd5c596,'p'],[1.24,12.8,0,-7.2,1.75,0x385b56,'bl'],
  [2.16,12.6,0,-7.2,1.8,0x913142,'bh'],[-12.9,1.65,7.5,0,1.88,0xc38639,'s'],
  [-12.77,.77,7.5,0,1.61,0x426453,'l'],[-5.6,-1.4,-7.65,0,1.83,0x513744,'p'],
  [25.91,11.3,0,-6.2,1.74,0x335782,'b'],[26.38,13,0,0,1.64,0xad474c,'t',1.1],
  [25.64,-12.55,0,6.62,1.82,0xd68c4d,'h'],[-21.56,-.4,6.85,0,1.77,0x8d6b57,'b']]
 return people(T,walkers,{cast,yaw:0})
}
