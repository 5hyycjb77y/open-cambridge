import * as T from 'three'
import {fields} from './fields.mjs'

const lookup=`
uniform highp sampler3D field;
uniform vec3 dims, lowerBound;
uniform float spacing, bounced;
vec4 lobe(vec3 uv,float axis,float sense){
  uv.z=(uv.z+axis+step(sense,-.0001))/6.;
  vec4 v=texture(field,uv);
  return vec4(v.rgb*v.rgb,v.a);
}
`
const apply=`
#include <lights_fragment_end>
vec3 nw=inverseTransformDirection(normal,viewMatrix);
vec3 pointW=cameraPosition-(vec4(vViewPosition,0.)*viewMatrix).xyz;
vec3 cell=(pointW-lowerBound)/spacing+nw*.55;
vec3 edge=min(cell,dims-1.-cell);
float fade=smoothstep(-1.,1.25,min(edge.x,min(edge.y,edge.z)));
vec3 uvw=(clamp(cell,vec3(0),dims-1.)+.5)/dims;
vec3 w=nw*nw;
vec4 li=w.x*lobe(uvw,0.,nw.x)+w.y*lobe(uvw,2.,nw.y)+w.z*lobe(uvw,4.,nw.z);
// The ground provides no sky. Keep a small diffuse floor for untraced higher orders.
float access=clamp(li.a/max(.22,.5+.5*nw.y),0.,1.);
reflectedLight.indirectDiffuse*=mix(1.,.21+.79*access,fade);
reflectedLight.indirectDiffuse+=fade*bounced*li.rgb*diffuseColor.rgb*vec3(1.,.776,.565)*(1.-metalnessFactor);
`
export async function readField(name){
  const {dims,origin,step}=fields[name]
  const response=await fetch(new URL(name+'.bin',import.meta.url))
  const bytes=new Uint8Array(await response.arrayBuffer())
  const [x,y,z]=dims
  if(!response.ok||bytes.length!==x*y*z*24)throw Error('Lighting data missing or incomplete')
  const tex=new T.Data3DTexture(bytes,x,y,z*6)
  tex.magFilter=tex.minFilter=T.LinearFilter
  tex.needsUpdate=true
  const bounced={value:1}
  return {bounced,install(scene){
    const done=new Set()
    scene.traverseVisible(o=>{
      const m=o.material
      if(!m?.isMeshStandardMaterial||done.has(m))return
      done.add(m)
      const previous=m.onBeforeCompile,key=m.customProgramCacheKey()
      m.customProgramCacheKey=()=>key+'|six-lobes'
      m.onBeforeCompile=function(shader,r){
        previous.call(this,shader,r)
        Object.assign(shader.uniforms,{field:{value:tex},dims:{value:dims},lowerBound:{value:origin},spacing:{value:step},bounced})
        shader.fragmentShader=lookup+shader.fragmentShader.replace('#include <lights_fragment_end>',apply)
      }
    })
  }}
}
