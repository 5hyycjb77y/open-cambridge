import {surfaces} from './photos.mjs'
import {heads} from './intersection.mjs'
// Camera-study layer. Signs and architectural rhythm from exterior photographs.
// The rooms, interiors, furniture, light, and activity are illustrative.
export function shopfront(T,scene,photos) {
 let seed=710353
 const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
 function artwork(w,h,draw) {
  const cv=document.createElement('canvas');cv.width=w;cv.height=h
  const c=cv.getContext('2d')
  const rect=(x,y,w,h,color)=>{c.fillStyle=color;c.fillRect(x,y,w,h)}
  function grad(x,y,width,height,...colors) {
   const f=c.createLinearGradient(x,y,x,y+height)
   colors.forEach((color,i)=>f.addColorStop(i/(colors.length-1),color))
   rect(x,y,width,height,f)
  }
  function glow(x,y,r,color) {
   const f=c.createRadialGradient(x,y,0,x,y,r)
   f.addColorStop(0,color);f.addColorStop(1,'rgba(255,156,70,0)')
   rect(x-r,y-r,r*2,r*2,f)
  }
  draw(c,rect,grad,glow)
  const t=new T.CanvasTexture(cv)
  t.colorSpace=T.SRGBColorSpace;t.anisotropy=8
  return t
 }
 const unit=new T.PlaneGeometry()
 const sheet=(parent,x,y,z,w,h,map,material)=>{
   const plane=new T.Mesh(unit,material||new T.MeshBasicMaterial({map}))
   plane.position.set(x,y,z);plane.scale.set(w,h,1);parent.add(plane);return plane
 }
 function local(parent,x,y,z,a){
   const frame=new T.Group();frame.position.set(x,y,z);frame.rotation.y=a;parent.add(frame);return frame
 }
 const glass=new T.MeshStandardMaterial({roughness:.15,metalness:.62,color:0x4e72a0,transparent:true,opacity:.37,depthWrite:false,envMapIntensity:2.2})
 const warm=new T.MeshBasicMaterial({color:new T.Color(4,2.8,1.35)})
 const halo=artwork(128,128,(_,r,g,h)=>{h(64,64,62,'#ffd191')})
 const glare=new T.SpriteMaterial({map:halo,blending:T.AdditiveBlending,transparent:true,depthWrite:false,opacity:.68})
 function bloom(parent,x,y,z,size){
  const a=new T.Sprite(glare);a.scale.set(size,size,1);a.position.set(x,y,z);parent.add(a)
 }
 function light(parent,x,y,z,intensity,dist,col=0xffa95a){
  const l=new T.PointLight(col,intensity,dist,1.75);l.position.set(x,y,z);parent.add(l)
 }
 function lettering(words,bg,ink,font='Georgia',caps=false){
  return artwork(1536,192,(c,r,g,h)=>{
   g(0,0,1536,192,bg,bg,bg,'#17100f')
   r(0,2,1536,4,'#ffffff40');r(0,176,1536,2,'#00000099')
   c.textAlign='center';c.textBaseline='middle';c.fillStyle=ink
   c.font='bold '+(caps?102:138)+'px '+font
   c.shadowColor=ink;c.shadowBlur=5
   c.fillText(words,768,96,1420)
  })
 }
 function interior(variant){
  const coffee=variant==='coffee',florist=variant==='florist',office=typeof variant==='number',lit=!office||variant%4===0,middle=office&&variant%3===0
  let width=office?640:1536,H=512
  return artwork(width,H,(c,r,g,h)=>{
   c.save();c.scale(width/1024,1)
   const tone=lit?(office?'#c38b58':coffee?'#ab5e32':'#bc865b'):middle?'#435162':'#222b3e'
   g(0,0,1024,512,lit?'#725339':'#344155',tone,lit?'#ebce9b':'#546074','#26222a')
   g(0,112,1024,264,lit?'#634537':'#19263a',tone,lit?'#dbad70':'#575769')
   for(let n=0;n<11;n++)r(n*102,115,2,255,'#201f2655')
   // Ceiling, downlights and shelving seen through the glazing
   for(let n=0;n<3;n++) {
     const yy=16+n*34
     for(let i=0;i<5;i++){
       const u=14+i*222+18*n
       if(lit) {h(u+60,yy+4,91,'#ffd88980');r(u,yy,124-n*15,6,office?'#fffbe6':'#fff3c3')}
       else if(rand()>.74)r(u,yy,124-n*15,5,'#8b9aab')
     }
   }
   for(let n=0;n<6;n++){
    const u=n*190-40+rand()*75
    if((office&&rand()<.23) || coffee||florist) {
     r(u,145,122,184,lit?'#3a261c':'#141d2b')
     for(let k=0;k<4;k++){
      const y=174+41*k
      for(let j=0;j<10;j++) {
       const size=8+rand()*22
       r(u+5+j*11,y-size,5+5*rand(),size,lit?['#94735a','#dea65b','#4c3926','#ffe6b1','#a54e31'][Math.floor(5*rand())]:'#384754')
      }
      if(lit)r(u,y,120,2,'#ffcc7e')
     }
    } else {
     g(u,138,117,194,'#181f2a',lit?'#835238':'#293441')
     r(u+12,147,3,184,'#e7dabc40')
    }
   }
   if(coffee){
    r(195,125,631,98,'#1f2423')
    for(let x=207;x<815;x+=123){
     r(x,133,73,4,'#efcc99')
     for(let n=0;n<10;n++)r(x,144+7*n,54+rand()*54,1.9,'#e4dcc19f')
    }
   }
   for(let i=0;i<6;i++){
    const x=25+rand()*940,y=225+rand()*77
    r(x,y+32,15,60,'#282324');r(x-24,y,63,49,'#241f20')
    r(x-19,y+4,53,32,lit?'#94aeb3':'#344553')
   }
   if(coffee||florist){
    for(let i=0;i<5;i++){
      const u=65+208*i
      r(u,0,3,132,'#251b16')
      h(u,136,69,'#ffb757c9');h(u,136,31,'#ffe7b5')
      r(u-16,128,32,10,'#fff7c1')
      c.fillStyle='#271b19';c.beginPath();c.moveTo(u-26,129);c.lineTo(u+26,129);c.lineTo(u+10,101);c.lineTo(u-10,101);c.fill()
    }
   }
   g(0,338,1024,83,lit?'#f6c385':'#353747',lit?'#724125':'#1e2835','#231d1a')
   r(0,334,1024,8,'#261c19')
   if(lit)r(0,346,1024,3,'#ffce7c')
   for(let x=0;x<1024;x+=18)r(x,355,3,65,'#170c0944')
   for(let i=0;i<(florist?15:4);i++) {
    const x=rand()*1024,y=florist?380+rand()*120:366+rand()*40
    r(x-20,y-77,40,77,lit?'#55402c':'#18202c')
    for(let k=0;k<46;k++){
     c.fillStyle=florist&&k%3===0?['#ffca4b','#d95547','#ffb8c2','#fef0c5'][i%4]:lit?['#33391e','#5f6824','#847431'][k%3]:'#1c2930'
     c.beginPath();c.ellipse(x+(rand()-.5)*116,y-70-rand()*126,4+rand()*7,7+rand()*16,rand()*4,0,Math.PI*2);c.fill()
    }
   }
   if(office&&rand()>.31){
    const end=42+Math.floor(rand()*267)
    g(0,0,1024,end,'#272c33',lit?'#d9b888':'#475260')
    for(let i=0;i<end;i+=6)r(0,i,1024,1.4,'#13151f66')
   }
   g(0,0,1024,512,'#0d121970','#03030300','#03030300','#09101f85')
   for(let i=0;i<34;i++){r(i,0,1,512,'rgba(9,11,20,'+(.65-.018*i)+')');r(1023-i,0,1,512,'rgba(9,11,20,'+(.65-.018*i)+')')}
   c.restore()
  })
 }
 const offices=Array.from({length:15},(_,i)=>interior(i))
 const shops=['lobby','bank','cafe','coffee','florist'].map(interior)
 const bank=photos.leader
 const {front,patch}=surfaces(T,photos,{local,sheet,light,glass,artwork,shops,lettering,bloom})
 function tower(g,B,width,height,angle,cx,cy,cz){
   const near=cz>-29,fg=local(g,cx,cy,cz,angle)
   const N=3,step=width/N,fh=height/13,edge=0xe9e3de,frame=0x484440
   const main=angle<0
   const box=(x,y,z,w,h,d,col)=>B(x,y,z,w,h,d,col)
   const pane=(x,y,z,w,h,map)=>{
    sheet(fg,x,y,z,w,h,map)
    sheet(fg,x,y,z+.051,w,h,null,glass)
   }
   for(let j=0;j<N;j++){
    const x=(j-1)*step,w=step-.66
    const corner=near&&j===(main?2:0),entry=main&&j===1
    const cols=5
    if(near) {
      pane(x,1.87,.083,w,3.64,shops[corner?1:0])
      if(corner)for(let i=-1;i<=1;i++){
        const strip=patch(fg,'lobby',x+i*w/3,1.52,.135,w/3,2.7,null,.91,.81)
        if(i===0)strip.scale.x*=-1
        strip.material.side=T.DoubleSide
      }
      pane(x,6.15,.083,w,2.73,offices[1+j+(main?0:4)])
      for(let k=1;k<cols;k++)box(x+w*(k/cols-.5),3.75,.19,.065,7.5,.11,frame)
      box(x,2.55,.19,w,.062,.11,frame)
      for(const side of [-1,1])box(x+side*(w/2-.04),3.72,.2,.092,7.38,.16,frame)
      box(x,.18,.22,w,.26,.19,0x403934)
      if(corner||entry) {
        const name=corner?bank:lettering('675','#232627','#f4d190')
        box(x,3.32,.46,w+.02,.92,.68,corner?0xe3d9c4:0x2c2925)
        sheet(fg,x,3.32,.85,w,.91,name)
        sheet(fg,x,2.855,.59,w-.04,.047,null,warm)
        for(let i=-1;i<=1;i++)box(x+i,1.3,.37,.089,2.55,.085,0x353335)
        for(let side of [-1,1]){
          box(x+side*.113,1.12,.477,.032,.66,.038,0xd8c5a0)
          const ad=artwork(224,288,(c,r,gr)=>{
            gr(0,0,224,288,'#c0e2e3','#6697bd','#617177')
            r(0,175,224,145,'#f5eee0');r(16,193,191,10,'#a12740')
            for(let l=0;l<4;l++)r(16,217+l*11,184-rand()*32,4,'#464651')
          })
          sheet(fg,x+side*2.17,1.38,.34,.73,1.03,ad)
        }
        if(corner)light(fg,x,2.45,1.18,13,7)
      }
      for(let l=-1;l<=1;l++) {
       sheet(fg,x+l*2.6,3.68,.615,.42,.065,null,warm)
       bloom(fg,x+l*2.6,3.68,.63,1.7)
      }
    }
    for(let f=2;f<13;f++) {
      const mid=(f+.5)*fh
      const n=6,bay=w/n
      if(near) {
       // Six panes per structural bay in both exposures. Keep real mullion relief.
       const strip=(f+2*j)%4
       const sample=main&&((f+j)%4===0)
       if(sample)patch(fg,'mass',x,mid,.12,w,fh,[5+118*j,4+((f+3)%8)*55,110,54],.62)
       else patch(fg,'tower',x,mid,.12,w,fh,[6+j*277,strip*114+2,258,112],main?.49:.41)
       for(let k=0;k<n;k++){
        const u=x+bay*(k-2.5)
        if(rand()<.18){
          const off=sheet(fg,u,mid+.19,.14,bay-.15,3.04,offices[4*(k%3)])
          off.material.transparent=true;off.material.opacity=.76;off.material.depthWrite=false
        }
       }
       sheet(fg,x,mid+.17,.173,w,3.1,null,glass)
      }
      for(let k=1;k<n;k++){
       const u=x+bay*(k-2.5)
       box(u,mid,.22,.1,3.36,.27,0x484243)
       box(u,mid,.41,.152,fh,.34,edge)
      }
      box(x,mid-fh/2,.25,step,.215,.5,edge)
      box(x,mid-1.46,.3,step,.14,.43,edge)
    }
   }
   for(let j=0;j<=N;j++){
    const x=(j-1.5)*step
    box(x,height/2,.24,.67,height,.64,edge)
    for(let k of [-1,1])box(x+.297*k,height/2,.57,.035,height,.037,0xb5afa2)
   }
   for(const [base,top] of [[3.77,4.88],[7.55,8.67],[height-.44,height]]){
     box(0,(base+top)/2,.28,width,top-base,.53,edge)
     box(0,base+.05,.554,width,.052,.08,0xb3aba3)
     for(let i=0;i<18;i++)box((i-9)*width/18,(base+top)/2,.55,.018,top-base,.012,0x918f87)
   }
 }
 function retail(g,boxes) {
  let i=0
  for(let [x,y,z,w,h,d,col,a] of boxes.slice()) {
    const radius=Math.hypot(x,z)
    if(radius>90)continue
    if(col===0xfff0cf){
     const frame=local(g,x,y,z,a)
     sheet(frame,0,0,.16,.47,.10,null,warm)
     bloom(frame,0,-.1,0,3.1)
     if(radius<18)light(g,x,y-.25,z,9,11,0xffcc90)
    }
    if([0x496370,0x40565b,0x587684].includes(col)){
      const frame=local(g,x,y,z,a)
      sheet(frame,0,0,d/2+.007,w,h,offices[i++%15])
      if(radius<37)sheet(frame,0,0,d/2+.02,w,h,null,glass)
    }
   }
 }
  function junction(g,boxes){
  const black=0x242324,steel=0x999a96
  const tube=new T.CylinderGeometry(1,1,1,16)
  const darkMetal=new T.MeshStandardMaterial({color:0x3c3934,metalness:.72,roughness:.39})
  const alloy=new T.MeshStandardMaterial({color:0xaaa59b,metalness:.62,roughness:.38})
  function rod(frame,a,b,r,mat=darkMetal){
    const v=new T.Vector3(...a),w=new T.Vector3(...b),d=w.clone().sub(v)
    const item=new T.Mesh(tube,mat);item.position.lerpVectors(v,w,.5)
    item.scale.set(r,d.length(),r);item.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),d.normalize());frame.add(item)
  }
  const circle=new T.CircleGeometry(1,28)
  const green=new T.MeshBasicMaterial({color:new T.Color(.19,2.65,1.25)}),red=new T.MeshBasicMaterial({color:new T.Color(3,.046,.017)})
  const visor=new T.CylinderGeometry(.16,.16,.22,20,1,true,Math.PI*.55,Math.PI*.90).rotateX(Math.PI/2)
  const signal=(x,z,angle,name,lit,extent)=>{
    const f=local(g,x,0,z,angle),c=Math.cos(angle),s=Math.sin(angle)
    const box=(u,y,d,w,h,l,col)=>boxes.push([x+c*u+s*d,y,z-s*u+c*d,w,h,l,col,angle])
    rod(f,[0,0,0],[0,6.67,0],.097,alloy);rod(f,[0,0,0],[0,.72,0],.16,alloy)
    rod(f,[0,6.27,0],[extent,6.03,0],.066,alloy)
    rod(f,[0,6.57,0],[extent*.94,6.05,0],.021,alloy)
    for(const t of [.24,.47,.7])rod(f,[extent*t,6.55-.5*t,0],[extent*t,6.27-.24*t,0],.021,alloy)
    for(const u of [extent*.96,.1*Math.sign(extent)]) {
      const y=u===extent*.96?5.25:3.46
      box(u,y,.18,.49,1.36,.255,black)
      for(let k=0;k<3;k++) {
       const v=y+.411*(1-k),hot=lit?k===2:k===0
       const b=new T.Mesh(circle,hot?(lit?green:red):darkMetal);b.scale.setScalar(.158);b.position.set(u,v,.318);f.add(b)
       const a=new T.Mesh(visor,darkMetal);a.position.set(u,v,.432);f.add(a)
       if(hot){
        const mat=glare.clone();mat.color.set(lit?0x3affbf:0xff2b16);mat.opacity=.69
        const l=new T.Sprite(mat);l.scale.setScalar(1.11);l.position.set(u,v,.398);f.add(l)
       }
      }
    }
    const label=artwork(960,160,(c,r)=>{
     r(0,0,960,160,'#ececdb');r(6,6,948,148,'#07634d')
     c.font='bold 94px Arial';c.fillStyle='#fdffef';c.textAlign='center';c.fillText(name,480,115,895)
    })
    const sx=1.82*Math.sign(extent)
    box(sx,5.78,0,2.86,.53,.08,steel)
    sheet(f,sx,5.78,.05,2.86,.52,label)
    const crossing=artwork(160,160,(c,r)=>{
     r(0,0,160,160,'#15171a');c.shadowColor='#ff6932';c.shadowBlur=10
     r(48,69,70,52,'#ff6429');r(59,113,49,22,'#ff6429')
     for(let j=0;j<4;j++){const y=[34,21,26,44][j];r(49+j*19,y,13,81-y,'#ff6932')}
     r(32,63,15,34,'#ff6429')
    })
    box(0,2.26,.155,.48,.52,.23,black);sheet(f,0,2.26,.274,.44,.46,crossing)
  }
  for(const h of heads)signal(h.x,h.z,h.bearing,h.label,h.green,h.reach)
  const tMark=artwork(400,400,(c,r)=>{
    c.fillStyle='#fffdf4';c.beginPath();c.arc(200,200,184,0,7);c.fill()
    c.lineWidth=24;c.strokeStyle='#151414';c.stroke()
    r(75,95,250,54,'#151414');r(171,135,58,183,'#151414')
  })
  const tStation=local(g,-9.9,0,-17.89,-.68)
  rod(tStation,[0,0,0],[0,4.1,0],.075)
  const logo=sheet(tStation,0,4.16,.1,1.18,1.18,tMark)
  logo.material.alphaTest=.48
  const rail=lettering('Central','#b21e28','#fff','Arial')
  sheet(tStation,0,3.34,.102,1.54,.37,rail)
  for(let i=0;i<2;i++){
   const z=i*.83
   rod(tStation,[-.1,.94,z],[3.04,.94,z],.047,alloy)
   for(let j=0;j<=12;j++)rod(tStation,[j*.25,0,z],[j*.25,.97,z],.027,alloy)
  }
  // Mapped stair opening opposite the florist, independent of the station behind the tower.
  const stair=local(g,18.867,0,.945,-Math.atan2(2.56,3.383))
  const railMetal=new T.MeshStandardMaterial({roughness:.52,metalness:.46,color:0x485756})
  const stairPanel=new T.MeshBasicMaterial({color:0x12161c})
  sheet(stair,2.127,.011,.955,4.31,1.92,null,stairPanel).rotation.x=-Math.PI/2
  for(const d of [.022,1.874]){
   for(let l of [.17,1.05])rod(stair,[0,l,d],[4.23,l,d],.046,railMetal)
   for(let i=0;i<27;i++)rod(stair,[i*.162,.03,d],[i*.162,1.06,d],i%13?.019:.048,railMetal)
   rod(stair,[3.98,0,d],[3.98,1.965,d],.055,alloy)
  }
  for(const l of [.17,1.05])rod(stair,[0,l,0],[0,l,1.87],.046,railMetal)
  for(let i=1;i<12;i++)rod(stair,[0,0,i*.156],[0,1.066,i*.156],.022,railMetal)
  const stationName=artwork(840,260,(c,r)=>{
    r(0,0,840,260,'#e8e5d4');r(0,0,840,143,'#bd2119')
    c.fillStyle='white';c.font='bold 122px Arial';c.textAlign='center';c.fillText('CENTRAL',420,114)
    c.fillStyle='#a41c15';c.font='bold 64px Arial';c.fillText('RED LINE',420,228)
  })
  for(let dir of [-1,1]){
    const sign=sheet(stair,3.98+dir*.06,1.68,.95,1.83,.546,stationName)
    sign.rotation.y=dir*Math.PI*.5
  }
  // Softly lit silhouettes continue the street past the edge of the block model.
  for(let i=0;i<48;i++){
    const x=-152+rand()*87,z=-148+rand()*34,h=4+rand()*9
    boxes.push([x,h*.5,z,7+rand()*11,h,8,0x6b6467,-.68])
  }
  // Public cycle racks and two locked bikes, illustrative and clear of curb cuts.
  const hoop=new T.TorusGeometry(.34,.023,8,38)
  const hubs=new T.TorusGeometry(.311,.009,6,38)
  const rim=new T.MeshStandardMaterial({color:0xadaba5,roughness:.29,metalness:.73})
  for(const [x,z,a,col] of [[-5.7,-13.9,-.68,0xa94124],[-8,-15.5,-.71,0x416b79]]){
    const bike=local(g,x,0,z,a)
    const enamel=new T.MeshStandardMaterial({color:col,roughness:.29,metalness:.49})
    const spoke=artwork(256,256,c=>{
     c.lineWidth=1;c.strokeStyle='rgba(146,144,137,.86)'
     for(let i=0;i<17;i++) {const dx=127*Math.sin(i*Math.PI/17),dy=127*Math.cos(i*Math.PI/17);c.beginPath();c.moveTo(128+dx,128+dy);c.lineTo(128-dx,128-dy);c.stroke()}
    })
    for(const u of [-.54,.54]){
     for(const [geom,mat] of [[hoop,darkMetal],[hubs,rim]]){
      const circle=new T.Mesh(geom,mat);circle.position.set(u,.37,0);bike.add(circle)
     }
     const wheel=sheet(bike,u,.37,0,.625,.625,spoke)
     wheel.material.transparent=true;wheel.material.depthWrite=false;wheel.material.side=T.DoubleSide
    }
    const ends=[[-.54,.37,0],[-.067,.29,0],[-.19,.91,0],[.275,.91,0],[.54,.37,0],[.356,.77,0]]
    for(const [k,l] of [[0,1],[1,2],[2,0],[2,3],[3,5],[5,1],[5,4]])rod(bike,ends[k],ends[l],.022,enamel)
    rod(bike,ends[2],[-.218,1.056,0],.018,alloy)
    rod(bike,[-.344,1.061,0],[-.13,1.061,0],.041)
    rod(bike,ends[3],[.27,1.14,0],.018,alloy)
    rod(bike,[.27,1.14,-.247],[.27,1.14,.247],.019)
    rod(bike,[-.075,.29,.075],[-.075,.29,-.075],.081,alloy)
    for(const side of [-1,1])rod(bike,[side*.24,0,-.11],[side*.24,.72,-.11],.032,alloy)
    rod(bike,[-.24,.72,-.11],[.24,.72,-.11],.032,alloy)
  }
  // Scattered early fall leaves are fixed in street space on both passes.
  const litter=new T.InstancedMesh(new T.CircleGeometry(1,6),new T.MeshLambertMaterial({side:T.DoubleSide}),430)
  const leaf=new T.Object3D()
  for(let i=0;i<litter.count;i++){
   const x=rand()*44-23,z=(i%2===0?1:-1)*(7.35-rand()**3*6.8)
   leaf.position.set(.778*x-.629*z,-.089,.629*x+.778*z)
   leaf.rotation.set(-Math.PI*.5+.07*rand(),0,rand()*6.28);leaf.scale.set(.023+rand()*.031,.012+rand()*.018,1)
   leaf.updateMatrix();litter.setMatrixAt(i,leaf.matrix)
   litter.setColorAt(i,new T.Color([0x83511f,0xbba44d,0x8f692a,0x8f6038,0x613422,0x664a22][i%6]))
  }
  g.add(litter)
  const f=local(g,14.3,.02,-5.47,-.67)
  const menu=artwork(512,768,(c,r,gr)=>{
    gr(0,0,512,768,'#a86a43','#63321a')
    r(24,24,464,718,'#182524');c.textAlign='center';c.fillStyle='#fff8d8'
    c.font='italic 74px Georgia';c.fillText('Cold Brew',256,145)
    c.lineWidth=9;c.strokeStyle='#fff4d8';c.strokeRect(147,289,214,191)
    c.beginPath();c.arc(364,375,58,-1.59,1.58);c.stroke()
    r(138,512,241,8,'#f3dfb5');c.font='bold 40px Georgia';c.fillText('ICED COFFEE',256,655)
    for(let k=0;k<3;k++)r(191+k*54,205,8,40,'#fff4d8')
  })
  const board=sheet(f,0,.57,.21,.66,.97,menu);board.rotation.x=-.21
  for(let side of [-1,1])for(let d of [-1,1])rod(f,[side*.318,0,d*.29],[side*.318,1.08,.11],.027)
 }

 function decorate(g,boxes){retail(g,boxes);junction(g,boxes)}
 decorate.front=front
 decorate.tower=tower
 return decorate
}
