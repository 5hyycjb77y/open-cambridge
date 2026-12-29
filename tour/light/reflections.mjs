import * as T from 'three'
import {Reflector} from 'three/addons/objects/Reflector.js'

// One local reflection capture, shared by the front windows. Reproject each
// reflected ray onto the block perimeter to approximate parallax near the glass.
export function capture(renderer,scene){
  const target=new T.WebGLCubeRenderTarget(768,{type:T.HalfFloatType,generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter})
  const probe=new T.CubeCamera(.1,160,target)
  probe.position.set(.22,1.74,3.64)
  const panes=[]
  scene.traverse(o=>{if(o.material?.uniforms?.street)panes.push(o)})
  for(const o of panes)o.visible=false
  probe.update(renderer,scene)
  for(const o of panes){
    o.visible=true
    const mat=o.material
    mat.uniforms.block={value:target.texture}
    mat.fragmentShader=mat.fragmentShader.replace('uniform sampler2D street;', 'uniform samplerCube block;')
      .replace(/vec2 uv=vec2[^;]+;[^;]+;/,`
        vec3 a=(vec3(-18.,-.12,-19.)-vSite)/r;
        vec3 b=(vec3(18.,16.,22.)-vSite)/r;
        vec3 t=max(a,b);
        vec3 hit=vSite+r*min(t.x,min(t.y,t.z));
        vec3 outside=textureCube(block,hit-vec3(.22,1.74,3.64)).rgb;
      `).replace('outside*2.25','outside*1.45').replace('.31+fresnel*.69','.24+fresnel*.76')
  }
}

// A thin, irregular water film. Break up reflections with the same brick
// normals and UVs as the paving. Dry regions remain completely transparent.
export function wetBrick(scene){
  const floor=scene.children.find(o=>o.geometry?.type==='ShapeGeometry'&&o.material.normalMap)
  const mirror=new Reflector(floor.geometry,{textureWidth:1280,textureHeight:768,multisample:0,clipBias:.001})
  mirror.rotation.copy(floor.rotation)
  mirror.position.y=.003
  const m=mirror.material
  m.transparent=true
  m.depthWrite=false
  const n=floor.material.normalMap
  n.updateMatrix()
  m.uniforms.brick={value:n}
  m.uniforms.pattern={value:n.matrix}
  m.vertexShader='varying vec3 site; varying vec2 tileUV; uniform mat3 pattern;\n'+m.vertexShader.replace('vUv = textureMatrix',`
    site=(modelMatrix*vec4(position,1.)).xyz;
    tileUV=(pattern*vec3(uv,1.)).xy;
    vUv = textureMatrix`)
  m.fragmentShader=`
    varying vec3 site;
    varying vec2 tileUV;
    varying vec4 vUv;
    uniform sampler2D tDiffuse,brick;
    float hash(vec2 p){return fract(52.982*fract(dot(p,vec2(.06711056,.00583715))));}
    float noise(vec2 p){
      vec2 i=floor(p),f=fract(p);
      f=f*f*(3.-2.*f);
      return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);
    }
    void main(){
      vec2 p=site.xz*vec2(.58,1.2);
      float depth=noise(p)+.4*noise(2.6*p)+.16*noise(7.2*p)+.05*noise(32.*p);
      float water=smoothstep(.82,1.11,depth)*smoothstep(3.,5.3,abs(site.z));
      if(water<.01)discard;
      vec2 tilt=texture2D(brick,tileUV).rg*2.-1.;
      vec2 coord=vUv.xy/vUv.w+tilt*.037;
      vec3 r=texture2D(tDiffuse,coord).rgb;
      float angle=1.-max(0.,normalize(cameraPosition-site).y);
      float f=.075+.63*pow(angle,4.);
      gl_FragColor=vec4(r*.87,water*f*(1.-.65*length(tilt)));
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`
  scene.add(mirror)
}
