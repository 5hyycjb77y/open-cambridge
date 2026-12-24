// Project a little cool daylight through the grilles. Layered slices make
// the shafts visible from either end of the gallery without a volume pass.
export function daylight(T,scene,random){
 const beams=[],alpha=[],colors=[],dust=[]
 function vertex(x,y,z,a){
  beams.push(x,y,z);alpha.push(a)
  colors.push(.45,.69,1)
 }
 function quad(a,b,c,d){
  for(const p of [a,b,c,a,c,d])vertex(...p)
 }
 for(const [z,k] of [[9.5,1],[-6.25,.76],[-22,.35]]){
  for(let j=-9;j<=8;j++){
   const line=z+.13*j+.065
   for(let i=0;i<17;i++){
    const t=i/17,u=(i+1)/17
    function p(x,t){
     const intensity=k*(1-t*.84)*(.7+.25*Math.cos(j*3.49))
     const edge=1-Math.abs(x)**3
     return [3.19+x*(.845+t*.33)-2.9*t,6.59-6.58*t,line-t*2.14,intensity*edge*.022]
    }
    for(let s=-1;s<.999;s+=.125)quad(p(s,t),p(s+.125,t),p(s+.125,u),p(s,u))
   }
   const w=1.2
   function end(x,d){
    return [.29+x*w,.011,line-2.14+d,k*(1-Math.abs(x)**2)*.18]
   }
   for(let s=-1;s<.999;s+=.25)quad(end(s,-.036),end(s+.25,-.036),end(s+.25,.036),end(s,.036))
  }
  for(let i=0;i<242;i++){
   const t=random()
   dust.push(3.19-2.9*t+1.9*(random()-.5),6.55-6.5*t,z-2.14*t+2.3*(random()-.5))
  }
 }
 const geometry=new T.BufferGeometry()
 geometry.setAttribute('position',new T.Float32BufferAttribute(beams,3))
 geometry.setAttribute('color',new T.Float32BufferAttribute(colors,3))
 geometry.setAttribute('alpha',new T.Float32BufferAttribute(alpha,1))
 const blend={transparent:true,blending:T.AdditiveBlending,depthWrite:false}
 const material=new T.ShaderMaterial({...blend,side:T.DoubleSide,vertexColors:true,forceSinglePass:true,
  vertexShader:`attribute float alpha; varying vec4 tint;
   void main(){
     vec4 nearView=modelViewMatrix*vec4(position,1.);
     tint=vec4(color,alpha*smoothstep(.8,6.,-nearView.z));
     gl_Position=projectionMatrix*nearView;
   }`,
  fragmentShader:`varying vec4 tint;
   void main(){gl_FragColor=tint;
    #include <colorspace_fragment>
   }`})
 const shafts=new T.Mesh(geometry,material)
 shafts.renderOrder=2;scene.add(shafts)
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(dust,3))
 const points=new T.Points(g,new T.PointsMaterial({...blend,size:.007,opacity:.19,color:0xb7d6f3}))
 points.renderOrder=3;scene.add(points)
 return t=>{points.position.set(.22*t,.19*t,.08*t)}
}
