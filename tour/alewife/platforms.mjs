import {people} from '../people.mjs'

// An imagined through stop. Keep the commuter line distinct from the Red Line.
export async function platforms(T,crowd,kit){
 const {box,pipe,glow,sign,panel,paint,metal,bright}=kit
 const iron=0x203535,oak=0xb26a36,cream=new T.Color(3.3,2.2,1.26),height=1.24
 const name=paint(768,194,c=>{
  c.fillStyle='#201e26';c.fillRect(0,0,768,194)
  c.fillStyle='#a63387';c.fillRect(0,0,768,24)
  c.fillStyle='white';c.font='bold 119px Helvetica';c.textAlign='center';c.fillText('Alewife',384,151)
 })
 const transfers=sign('↑  Park   /   Quad   /   Triangle','#231e25','#fffbf7','bold 69px Helvetica','#9d3680')
 const board=paint(1024,263,c=>{
  c.fillStyle='#18141e';c.fillRect(0,0,1024,263)
  c.fillStyle='#a83085';c.fillRect(0,0,1024,24)
  c.fillStyle='#ffffff';c.font='bold 62px Helvetica';c.fillText('Fitchburg Line',38,103)
  c.font='bold 68px Menlo';c.fillStyle='#ffc366';c.fillText('NORTH STATION',38,213)
  c.font='bold 51px Menlo';c.fillText('ARR',887,210)
 })
 const pavement=paint(512,512,c=>{
  c.fillStyle='#ad9e90';c.fillRect(0,0,512,512)
  for(let i=0;i<19000;i++){
   c.fillStyle=i%2?'#ebe2d723':'#473d352f'
   c.fillRect((i*167.35)%512,(i*i*1.926)%512,2,2)
  }
 })
 pavement.wrapS=pavement.wrapT=T.RepeatWrapping;pavement.repeat.set(62,2)
 const paver=new T.MeshStandardMaterial({map:pavement})
 const tactile=paint(512,512,c=>{
  c.fillStyle='#e5a42f';c.fillRect(0,0,512,512)
  for(let i=0;i<16;i++)for(let j=0;j<16;j++){
   const x=i*32+16,y=j*32+16
   for(const [a,d] of [['#ae651f',3],['#ffce4b',0]]){
    c.beginPath();c.fillStyle=a;c.arc(x+d,y+d,7,0,Math.PI*2);c.fill()
   }
  }
 })
 tactile.wrapS=tactile.wrapT=T.RepeatWrapping;tactile.repeat.set(265,1)
 const edge=new T.MeshStandardMaterial({map:tactile})
 for(const a of [-1,1]){
  box(20,.37,a*6.885,190,1.69,6.05,0x847c76)
  box(20,1.205,a*6.885,190,.07,6.05,0xffffff,paver)
  box(20,1.245,a*4.18,190,.027,.65,0xffffff,edge)
  box(20,1.245,a*4.62,190,.018,.115,0xedebe4)
  for(let i=-37;i<=57;i++)box(i*2,1.243,a*7.26,.016,.009,5.26,0x69584a)
  for(let i=-74;i<115;i+=6)box(i,.56,a*3.882,.1,1.1,.11,iron)
  for(const x of [-41,52,97]){
   const w=x===52?48:26
   box(x,5.39,a*7.19,w,.28,5.34,iron,metal)
   for(let k=0;k<28;k++)box(x,5.215,a*(4.75+k*.18),w,.101,.133,k%3?oak:0x93522b)
   for(const d of [-1,1])box(x,5.131,a*(7.03+1.76*d),w,.044,.08,cream,bright)
   box(x,5.37,a*4.5,w,.17,.075,0xa13282)
   for(let b=0;b<w-2;b+=8){
    const n=x-w/2+3.6+b,z=a*8.14
    box(n,3.22,z,.249,3.92,.26,iron,metal)
    box(n,1.47,z,.37,.49,.37,0x534d49)
    box(n,5.063,a*7.12,.18,.17,5.31,iron,metal)
    for(const d of [-1,1])pipe([n,3.53,z],[n,5.03,z+d*(d===a?1.56:3.04)],.077,iron)
    for(let k=0;k<7;k++)box(n,1.74,a*(8.34+k*.093),2.95,.079,.084,oak)
    for(let k=0;k<5;k++)box(n,1.89+k*.102,a*(8.97+k*.021),2.95,.086,.08,oak)
    for(const d of [-1,1])box(n+1.08*d,1.51,a*8.7,.095,.52,.44,iron)
   }
  }
  // Along-platform nameboards, illuminated down the line and facing trains.
  for(const x of [-50,-16,12,33,57,87,108]){
   const z=a*9.64
   for(const d of [-1,1])box(x+d*1.51,2.51,z,.094,2.67,.112,iron,metal)
   box(x,3.49,z,3.6,.886,.16,0x241724)
   panel(name,x,3.49,z-a*.093,3.52,.815,a===1?Math.PI:0,1.5)
  }
  for(const x of [31.6,47.6,63.6]){
   const z=a*6.76,isBoard=x===31.6&&a===1
   for(const d of [-1,1])box(x,4.93,z+1.19*d,.056,.56,.054,iron,metal)
   box(x,4.32,z,.229,.923,3.15,iron,metal)
   panel(isBoard?board:name,x+.128,4.32,z,3.08,.87,Math.PI/2,1.41)
  }
  // A lift behind the platform connects to the public deck.
  box(24,4.04,a*12.6,3.57,8.29,3.57,0x2b4c58,metal)
  for(let j=0;j<10;j++)box(24,j*.78+.55,a*12.6,3.68,.032,3.68,0xc4c1b7,metal)
  box(24,9.85,a*12.6,3.18,3.1,3.2,0x385968,metal)
  box(24,11.52,a*12.6,4.1,.26,4,iron,metal)
  box(24,9.58,a*10.97,1.8,2.48,.056,0x94a6aa,metal)
  box(24,1.14,a*10.44,4,.2,2.3,0xb3a397)
  box(24,2.51,a*10.77,1.8,2.48,.056,0x94a6aa,metal)
  panel(transfers,27.79,5.7,a*7,5.41,.89,Math.PI/2,1.36)
  box(27.64,5.7,a*7,.25,.94,5.6,iron)
  for(const d of [-1,1])box(27.61,6.48,a*7+2.29*d,.078,.98,.078,iron)
  for(const x of [-71,-27,6,23,80,113]){
   const z=a*9.63
   pipe([x,1.2,z],[x,6.4,z],.074,iron)
   pipe([x,6.4,z],[x,6.4,z-a*1.47],.067,iron)
   box(x,6.29,z-a*1.32,.48,.12,.82,cream,bright);glow(x,6.19,z-a*1.32,2.1)
  }
 }
 const group=new T.Group();group.position.y=height;crowd.add(group)
 const cast=[
  [51.08,5.22,0,0,1.76,0x26596c,'bp',-1.93],[48.69,5.48,0,0,1.68,0xd56228,'lt',-2.08],
  [53.52,7.2,-6.76,0,1.84,0x804336,'b'],[58.97,7.2,-7.18,0,1.63,0xceb597,'lt'],
  [42.15,5.6,0,0,1.79,0x3b4558,'c',-1.92],[43.2,5.76,0,0,1.7,0x9e3a35,'m',-1.67],
  [36.72,7,6.22,0,1.81,0xd3ad98,'b'],[33.49,5.19,0,0,1.75,0x364057,'bh',-2.97],
  [39.22,5.41,0,0,1.8,0xb26748,'pc',-2.15],[32.4,7.13,-7,0,1.68,0xc49c67,'l'],
  [30,5.46,0,0,1.65,0x476d4f,'b',-2.4]]
 for(let i=0;i<16;i++)cast.push([22+i*3.1,-5.5-(i%3)*.74,i%3===2?-6.7:0,0,1.72+.08*Math.sin(i*5),[0x944526,0xb78242,0x385778,0x5a362f][i%4],['bl','c','p','m'][i%4],-.3-.15*(i%3)])
 return people(T,group,{cast,yaw:0})
}
