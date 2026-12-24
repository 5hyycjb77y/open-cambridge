import {create as court} from './stata.mjs'
import {objects} from './study/objects.mjs'
import {student} from './study/student.mjs'
import {worktop} from './study/worktop.mjs'

// Same Stata courtyard and crowd as the existing walk. The visitor and the
// table occupy the edge of the level terrace, in the shell's local metres.
export const seat=[-22,5.686,-52.29]
export async function create(T,renderer){
  const world=await court(T,renderer)
  const {scene,camera,crowd}=world
  const k=objects(T)
  const study=k.group(crowd,seat[0],0,seat[2])
  study.name='Terrace study'
  worktop(k,study)
  const pose=student(k,study)
  const focus=k.V(seat[0],seat[1]+.846,seat[2]+.50)
  camera.near=.044
  camera.fov=47
  camera.updateProjectionMatrix()
  const smooth=v=>v*v*(3-2*v)
  const ease=x=>smooth(T.MathUtils.clamp(x,0,1))
  function frame(t){
    world.frame(t)
    pose(t)
    const u=ease(t),v=ease((t-.048)/.58)
    // Geometrically decaying speed makes the last metre gentle. Pitch eases
    // into the desktop while the student stays in the lower half of frame.
    const d=23*((Math.exp(-6.48*(t-.46*t*(1-t)**2))-Math.exp(-6.48))/(1-Math.exp(-6.48)))
    camera.position.set(seat[0]-.439-d*(.53+.085*u),seat[1]+1.484+d*.34,seat[2]-.21-d)
    camera.userData.focusDistance=camera.position.distanceTo(focus)
    camera.fov=47-10*ease((t-.51)/.49)
    camera.updateProjectionMatrix()
    camera.lookAt(seat[0]-.025+d*.655,seat[1]+.817+d*(.205+.38*(1-v)),seat[2]+.406+d*(.56+1.38*(1-v)))
  }
  frame(0)
  return {...world,frame}
}
