// The photo patches have their own notices in photos/README.md.
// All coordinates below are texture pixels, separate from the city's survey.
export async function loadPhotos(T) {
 const all=['tower','mass','savings','leader','lobby','coffee','flowers','cup','dowse','eastern']
 const loader=new T.TextureLoader(),maps={}
 await Promise.all(all.map(async key=>{
   const t=await loader.loadAsync(globalThis.OC_ASSETS?.[key] || './photos/'+key+'.webp')
   t.colorSpace=T.SRGBColorSpace;t.anisotropy=8
   maps[key]=t
 }))
 return maps
}
export function surfaces(T,photos,{local,sheet,light,glass,artwork,shops,lettering,bloom}){
 function patch(frame,name,x,y,z,w,h,uv,boost=1,opacity=1){
   const map=photos[name],m=new T.MeshBasicMaterial({map,transparent:opacity<1,opacity,depthWrite:opacity===1})
   m.color.setScalar(boost)
   const face=sheet(frame,x,y,z,w,h,null,m)
   if(uv){
     const [s,t,a,b]=uv
     face.geometry=face.geometry.clone()
     const coords=face.geometry.attributes.uv
     for(let i=0;i<coords.count;i++){
       coords.setXY(i,(s+coords.getX(i)*a)/map.image.width,1-(t+(1-coords.getY(i))*b)/map.image.height)
     }
   }
   return face
 }
 function bank(f,B,W,H){
   const pale=0xd6cfc2
   B(0,H/2,.09,W,H,.18,pale)
   // Retain the entablature and capitals, omitting the photographed traffic and lower trees.
   patch(f,'savings',0,H*.753,.234,W,H*.487,[1,11,925,245],.35)
   B(0,H-.08,.165,W+.18,.18,.42,pale)
   B(0,H*.866,.165,W+.13,.135,.49,0xb1aa9e)
   for(const u of [73,174,294,421,552,682,862]){
     const x=(u/928-.5)*W
     patch(f,'savings',x,H*.395,.234,1.7,1.77,[49,151,50,80],.66)
     if(u===421)patch(f,'lobby',x,1.77,.233,2.41,3.56,null,.76)
     else patch(f,'savings',x,1.65,.243,1.72,2.98,[48,148,53,80],.81)
     B(x,H*.315,.2,1.91,.105,.29,pale)
     B(x,.15,.22,2,.28,.31,0x877e70)
   }
   const shaft=new T.CylinderGeometry(.53,.61,H*.652,32)
   const stone=new T.MeshStandardMaterial({color:0xd8d5cf,roughness:.85})
   for(const u of [248,371,505,626]){
     const x=(u/928-.5)*W
     const pier=new T.Mesh(shaft,stone)
     pier.position.set(x,H*.35,.28);pier.castShadow=pier.receiveShadow=true;f.add(pier)
     B(x,H*.665,.28,1.33,.27,1.17,pale);B(x,.27,.31,1.4,.53,1.18,pale)
     patch(f,'savings',x,H*.677,.89,1.43,.92,[207,140,83,49],.59)
   }
 }
 function dowse(f,B,W,H){
   const end=-W/2,split=end+W*.576,width=split-end,x=(end+split)/2
   const upper=H-4.24,frame=0x282722,trim=0xd8cbb8
   // The 2026 storefront photo resolves five double-hung upper bays.
   // Use an unobstructed matching bay where a signal cuts across the fourth.
   for(let k=0;k<5;k++){
     const center=x+(k-2)*width/5
     const src=[109,292,467,644,828][k]
     patch(f,'dowse',center,4.24+upper/2,.108,width/5+.008,upper,[src-85,0,170,548],2.25)
     if(k===3)patch(f,'dowse',center,4.24+.22*upper,.115,width/5+.004,.44*upper,[382,306,170,241],2.18)
     for(const [level,h,offset] of [[.20,2.23,.05],[.79,1.74,-.015]]){
       const y=4.24+level*upper
       sheet(f,center,y,.135,1.05,h,null,glass)
       for(const side of [-1,1])B(center+.63*side,y,.135,.113,h+.3,.158,trim)
       B(center,y-h/2-.072,.15,1.48,.13,.22,trim)
       B(center,y+h/2+.066,.156,1.47,.14,.22,trim)
       B(center,y+offset,.145,1.22,.057,.12,trim)
     }
   }
   B(x,H-.04,.14,width+.13,.25,.51,trim)
   B(x,H-.24,.135,width+.12,.119,.42,0x957d69)
   B(x,4.31,.17,width,.24,.6,trim)
   for(const side of [-1,1])B(x+side*(width/2-.06),4.24+upper/2,.11,.17,upper,.22,trim)
   const otherW=W-width,other=split+otherW/2
   B(other,H/2,.12,otherW,H,.29,0xa3543a)
   for(let i=0;i<6;i++){
    const u=split+(i+.5)*otherW/6
    patch(f,'dowse',u,7.33,.315,1.16,3.8,[240,323,97,218],1.53)
    for(let side of [-1,1])B(u+side*.602,7.34,.33,.09,3.85,.14,trim)
    for(let side of [-1,1])B(u,7.34+side*1.97,.35,1.47,.21,.23,trim)
   }
   for(let i=0;i<25;i++)B(split+(i+.5)*otherW/25,H-.62,.37,.137,.31,.29,trim)
   B(other,H-.36,.25,otherW,.22,.5,trim)
   const spans=[end,end+width*.55,split,W/2]
   const names=[null,lettering('CENTRAL SQUARE FLORIST','#20231e','#ffe6a4','Georgia',true),photos.eastern]
   for(let j=0;j<3;j++){
    const c=(spans[j]+spans[j+1])/2,b=spans[j+1]-spans[j]
    B(c,2.21,.042,b,4.4,.31,0x9c846a)
    B(c,.263,.315,b,.49,.28,frame)
    const sw=[.84,.94,.7][j]*b
    B(c,3.65,.344,sw,.68,.205,frame)
    if(j===0){
      // The lettering sits towards the corner of its longer black sign board.
      const mark=artwork(1200,144,(ctx,r)=>{
        r(0,0,1200,144,'#201d19')
        ctx.font='900 124px Arial';ctx.textAlign='center';ctx.shadowColor='#ffb46c';ctx.shadowBlur=10
        ctx.fillStyle='#ffdea1';ctx.fillText('DUNKIN’',359,118,655)
      })
      sheet(f,c,3.65,.51,sw-.05,.594,mark)
    }else sheet(f,c,3.65,.51,sw-.05,.594,names[j])
    for(let k=0;k<3;k++){
      const a=c+sw*(k-1)*.32
      const curve=new T.CubicBezierCurve3(new T.Vector3(a,4.19,.28),new T.Vector3(a,4.2,.49),new T.Vector3(a,4.73,.69),new T.Vector3(a,4.1,.83))
      const stem=new T.Mesh(new T.TubeGeometry(curve,12,.026,6,false),new T.MeshStandardMaterial({color:frame}))
      f.add(stem)
      const shade=new T.Mesh(new T.CylinderGeometry(.061,.157,.146,20),stem.material)
      shade.position.set(a,4.06,.83);f.add(shade)
      bloom(f,a,3.94,.88,.45)
    }
    const panes=[4,3,5][j],bw=(b-.39)/panes
    for(let k=0;k<panes;k++){
     const u=c+bw*(k-(panes-1)/2)
     const room=sheet(f,u,1.79,.28,bw,2.64,shops[[3,4,0][j]])
     room.material.color.setScalar(1.84)
     const q=room.geometry=room.geometry.clone()
     const coord=q.attributes.uv
     for(let ix=0;ix<4;ix++)coord.setX(ix,(k+coord.getX(ix))/panes)
     if(!j&&k===0)patch(f,'cup',u,1.91,.338,1.41,1.53,null,1.04)
     else patch(f,j===1?'flowers':'coffee',u,1.79,.34,bw,2.64,null,j===1?1.56:1.25,k===1?.32:.53)
     sheet(f,u,1.79,.39,bw,2.64,null,glass)
     B(u,2.61,.4,bw,.064,.135,frame)
     for(let side of [-1,1])B(u+side*bw/2,1.79,.401,.071,2.7,.163,frame)
     if(k===1){
      B(u,.26,.389,bw-.09,.5,.163,0x343631)
      B(u+.37,1.31,.539,.032,.72,.057,0xc6bfa8)
     }
    }
    for(let a of [-1,1])B(c+a*(b*.5-.075),2.16,.29,.183,4.3,.42,trim)
    B(c,3.195,.35,b,.116,.57,trim)
    if(j<2)light(f,c,3.91,1.023,3,5,0xffc279)
   }
 }
 return {patch,front(row,g,B,W,H,a,x,y,z){
    const f=local(g,x,y,z,a)
    if(row===17034)bank(f,B,W,H)
    else dowse(f,B,W,H)
 }}
}
