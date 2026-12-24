// Original illustrated windows. Keep the warm dining room behind a second,
// reflective layer so the sky and amber lamps move independently of one another.
export function restaurant(T,texture,scene) {
  let seed=18
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
  const halo=texture(128,128,c=>{
    const f=c.createRadialGradient(64,64,1,64,64,64)
    f.addColorStop(0,'#fff9e7');f.addColorStop(.13,'#ffca8eaa')
    f.addColorStop(.55,'#ff982c21');f.addColorStop(1,'#ff8d0000')
    c.fillStyle=f;c.fillRect(0,0,128,128)
  })
  const flare=new T.SpriteMaterial({map:halo,transparent:true,blending:T.AdditiveBlending,depthWrite:false})
  function bulb(x,y,z,r) {
    const marker=new T.Sprite(flare)
    marker.position.set(x,y,z);marker.scale.set(r,r,1);scene.add(marker)
  }
  const panes=[0,1,2].map(variant=>{
    const map=texture(768,768,(c,w,h)=>{
      const rect=(x,y,w,h,color)=>{c.fillStyle=color;c.fillRect(x,y,w,h)}
      const g=c.createLinearGradient(0,0,0,h)
      g.addColorStop(0,'#2e211f');g.addColorStop(.2,'#845135');g.addColorStop(.46,'#704026')
      g.addColorStop(.72,'#482b25');g.addColorStop(1,'#0f161c')
      rect(0,0,w,h,g)
      for(let j=0;j<9;j++)rect(0,j*20,w,3,'#321e1333')
      for(let j=0;j<2;j++){
        const x=155+j*384
        rect(x,45,9,140,'#2d231d')
        rect(x-50,182,105,50,'#f3c078')
        rect(x-55,227,115,8,'#fff1a1')
        c.drawImage(halo.image,x-200,50,400,400)
      }
      for(let j=0;j<4;j++){
        const x=j*201-23
        rect(x,283,182,240,'#2f201b')
        for(let k=0;k<3;k++){
          const y=346+73*k
          for(let l=0;l<8;l++){
            const b=x+12+l*20,h=20+21*rand()
            const color=['#863418','#a5984c','#294236','#5e4024','#a57f58'][Math.floor(rand()*5)]
            rect(b,y-h,15,h,color);rect(b+5,y-h-13,5,16,color);rect(b,y-17,15,12,'#f3d1a8aa')
          }
          rect(x,y,182,8,'#92512c')
          rect(x,y+8,182,2,'#ffd384')
        }
      }
      for(let j=0;j<3;j++){
        const x=j*276+42*variant
        rect(x,536,225,17,'#cba583')
        rect(x,556,225,35,'#764a2a')
        rect(x+68,568,35,180,'#2c201e')
        rect(x+92,515,15,21,'#ffbd61')
        c.drawImage(halo.image,x+24,433,151,151)
        for(let k=0;k<3;k++)rect(x+126+k*25,518,18,17,'#e1caaa')
      }
      const d=c.getImageData(0,0,w,h)
      for(let i=0;i<d.data.length;i+=4){
        const f=(rand()-.5)*16
        for(let j=0;j<3;j++)d.data[i+j]+=f
      }
      c.putImageData(d,0,0)
    })
    return new T.MeshBasicMaterial({map})
  })
  const glazing=new T.MeshStandardMaterial({roughness:.12,metalness:.55,opacity:.26,transparent:true,
    color:0x526579,depthWrite:false,envMapIntensity:1.8})
  return {bulb,panes,glazing}
}
