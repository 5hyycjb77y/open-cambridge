// Seeded clumps of grasses and coneflowers, drawn once and instanced.
export function meadow(T,scene,paint,rnd) {
 const sprays=Array.from({length:4},(_,i)=>paint(256,256,c=>{
  c.lineCap='round'
  for(let j=0;j<130;j++){
   const h=58+rnd()*129,w=52+rnd()*152,x=128+(rnd()-.5)*w,b=x+72*(rnd()-.5)
   c.strokeStyle=['#2a4a20','#31561d','#708135','#768d20','#93ab3a','#afaf43'][Math.floor(rnd()*6)]
   c.lineWidth=1.3+4*rnd();c.beginPath();c.moveTo(x,256);c.quadraticCurveTo(x,239-h*.76,b,256-h);c.stroke()
   for(let l=1;l<=4;l++){
    const v=l/5,t=256-h*v,a=(1-v)*x+v*b
    c.fillStyle=c.strokeStyle;c.beginPath();c.ellipse(a,t,4,16,(l%2?-1:1)*.83,0,Math.PI*2);c.fill()
   }
  }
  for(let j=0;j<21;j++){
   const x=39+rnd()*178,y=18+rnd()*136
   c.strokeStyle='#6b8437';c.lineWidth=2;c.beginPath();c.moveTo(x,y);c.lineTo(x-9,252);c.stroke()
   c.fillStyle=['#eeb32f','#eee8a2','#d65f31','#b69ede'][i]
   for(let k=0;k<7;k++){
    const a=2*Math.PI*k/7;c.beginPath();c.ellipse(x+Math.cos(a)*6,y+Math.sin(a)*4,6,2.64,a,0,2*Math.PI);c.fill()
   }
   c.fillStyle='#5f3415';c.beginPath();c.arc(x,y-1,3,0,Math.PI*2);c.fill()
  }
 }))
 const groups=sprays.map(map=>{
  const obj=new T.InstancedMesh(new T.PlaneGeometry(),new T.MeshStandardMaterial({map,side:T.DoubleSide,alphaTest:.42,roughness:1}),3900)
  obj.count=0;obj.receiveShadow=true;obj.castShadow=true;scene.add(obj);return obj
 })
 const o=new T.Object3D()
 return (x,y,z,w,h,index)=>{
  const g=groups[index]
  for(let k=0;k<3;k++){
   o.position.set(x,y+h/2,z);o.scale.set(w,h,1);o.rotation.set(0,k*Math.PI/3+Math.sin(x)+z,.088*Math.cos(z))
   o.updateMatrix();g.setMatrixAt(g.count++,o.matrix)
  }
 }
}
