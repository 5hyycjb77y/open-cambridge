import * as T from 'three'
import {FullScreenQuad} from 'three/addons/postprocessing/Pass.js'

// Reconstruct camera-space positions from the existing depth buffer.
// Reject distant samples so fences don't darken the buildings behind them.
export function contact(renderer){
  const target=new T.WebGLRenderTarget(1,1,{
    type:T.HalfFloatType,depthTexture:new T.DepthTexture(1,1),samples:4
  })
  const uniforms={
    photo:{value:target.texture},depthMap:{value:target.depthTexture},
    pixel:{value:new T.Vector2()},scale:{value:new T.Vector2()},
    clipPlanes:{value:new T.Vector2()}
  }
  const pass=new FullScreenQuad(new T.ShaderMaterial({
    uniforms,depthTest:false,depthWrite:false,
    vertexShader:`varying vec2 at;
      void main(){at=uv;gl_Position=vec4(position.xy,0.,1.);}`,
    fragmentShader:`varying vec2 at;
      uniform sampler2D photo;
      uniform highp sampler2D depthMap;
      uniform vec2 pixel,scale,clipPlanes;
      vec3 point(vec2 uv){
        float z=texture2D(depthMap,uv).r;
        float d=clipPlanes.x*clipPlanes.y/mix(clipPlanes.y,clipPlanes.x,z);
        return vec3((uv*2.-1.)*scale,-1.)*d;
      }
      vec3 slope(vec3 p,vec2 delta){
        vec3 a=point(at+delta)-p,b=p-point(at-delta);
        return abs(a.z)<abs(b.z)?a:b;
      }
      void main(){
        vec3 p=point(at);
        vec3 normal=normalize(cross(slope(p,vec2(pixel.x,0.)),slope(p,vec2(0.,pixel.y))));
        float occ=0.;
        float angle=6.283*fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));
        vec2 spin=vec2(cos(angle),sin(angle));
        if(p.z> -74.){
          for(int i=0;i<24;i++){
            float f=(float(i)+.7)/24.;
            vec2 offset=spin*(.013+.84*f*f)/(-2.*p.z*scale);
            vec3 v=point(at+offset)-p;
            float len=max(.0001,length(v));
            occ+=max(0.,dot(normal,v)/len-.11)*(1.-smoothstep(.12,1.1,len));
            spin=mat2(-.73737,.67549,-.67549,-.73737)*spin;
          }
        }
        vec3 c=texture2D(photo,at).rgb*exp(-.128*occ);
        gl_FragColor=vec4(c,1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`
  }))
  const size=new T.Vector2()
  return (scene,camera)=>{
    renderer.getDrawingBufferSize(size)
    target.setSize(size.x,size.y)
    uniforms.pixel.value.set(1/size.x,1/size.y)
    uniforms.scale.value.set(1/camera.projectionMatrix.elements[0],1/camera.projectionMatrix.elements[5])
    uniforms.clipPlanes.value.set(camera.near,camera.far)
    renderer.setRenderTarget(target)
    renderer.render(scene,camera)
    renderer.setRenderTarget(null)
    pass.render(renderer)
  }
}
