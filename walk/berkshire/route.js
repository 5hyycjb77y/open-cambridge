// Local camera harness for the unmodified Walk street graph, in city survey feet.
// Use the building centre as the start, projected to Berkshire. The northbound
// approach meets node 111, then 113 and 112 on Cambridge Street.
window.recording=async()=>{
 const b=byRow.get(5429)
 const center=[(b.box[0]+b.box[2])/2,(b.box[1]+b.box[3])/2]
 const start=targetPos(...center,"Berkshire St")
 if(nav.sample(start).dy<0)start.dir*=-1
 const begin=nav.sample(start)
 const options=nav.junctions(start,{limit:12}).flat().filter(v=>v.name==='Cambridge St'&&nav.sample(v.pos).dx>0)
 const turn=options[0]
 const cg=nav.sample(turn.pos),rate=walkRate(state,0)
 const endOfStreet=nav.nearest(6374.3,-2100.7,{dx:1,dy:-.19})
 const cross=nav.sample(endOfStreet)
 const leg2=Math.hypot(cg.x-cross.x,cg.y-cross.y)
 const toChurch=turn.distance+leg2-17
 const total=toChurch/rate,rows=byRow.get(6492)
 if(!turn||rate!==40||begin.name!=='Berkshire St'||Math.hypot(cg.x-6024.5,cg.y+2040.9)>.5)throw Error('Street or speed changed')
 const run=d=>nav.sample(followTurn(nav,start,Math.max(0,d),turn).pos)
 const end=run(toChurch)
 const stats={center,start,begin,cg,cross,turnAt:turn.distance/rate,church:rows.box,rate,total,end,leg2}
 window.cameraFrame=(time,raw=false)=>{
  const d=Math.min(toChurch,Math.max(0,rate*time))
  const s=run(d)
  const a=run(Math.max(0,d-51)),e=run(Math.min(toChurch,d+51))
  const ease=u=>(1-Math.cos(Math.PI*Math.min(1,Math.max(0,u))))/2
  const rot=(x,y,k)=>x+Math.atan2(Math.sin(y-x),Math.cos(y-x))*k
  let yaw=ang(begin.dx,begin.dy)
  yaw=rot(yaw,ang(cg.dx,cg.dy),ease((d-turn.distance+59)/112))
  const face=ease((d-toChurch+148)/148)
  const view=ang(6414-s.x,-2248-s.y)
  yaw=rot(yaw,view,face)
  const tilt=.075+.02*Math.sin(d/124)+(.156-.075)*face
  cam.fov=59-12*face;cam.updateProjectionMatrix();cam.position.set(s.x,5.75,-s.y)
  cam.lookAt(s.x+Math.sin(yaw),5.75+Math.tan(tilt),-s.y-Math.cos(yaw))
  lighting.setFog(false,false);city.fog.density=.00225
  skybox.position.copy(cam.position)
  shadowAt(s.x,s.y);renderer.render(city,cam)
  return canvas.toDataURL('image/jpeg',raw?.985:.90).split(',')[1]
 }
 return stats
}
