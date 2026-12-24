// Estimate soft contact shadows from nearby surfaces in the visible depth
// buffer. Render just once per camera change. Keep the route diagram crisp.
import * as T from "three";
import { FullScreenQuad } from "three/addons/postprocessing/Pass.js";

export function shading(renderer, camera) {
  const size = new T.Vector2();
  let target;
  const uniforms = {
    invP: { value: camera.projectionMatrixInverse },
    pixel: { value: new T.Vector2() },
    depthMap: { value: null },
    colorMap: { value: null },
  };
  const quad = new FullScreenQuad(
    new T.ShaderMaterial({
      depthTest: false,
      depthWrite: false,
      uniforms,
      vertexShader: `
      varying vec2 tc;
      void main(){tc=uv;gl_Position=vec4(position.xy,0.,1.);}
    `,
      fragmentShader: `
      varying vec2 tc;
      uniform mat4 invP;
      uniform sampler2D depthMap, colorMap;
      uniform vec2 pixel;
      vec3 point(vec2 p) {
        vec4 s=invP*vec4(p*2.-1.,texture2D(depthMap,p).r*2.-1.,1.);
        return s.xyz/s.w;
      }
      vec3 nearer(vec3 a, vec3 b) {return abs(a.z)<abs(b.z)?a:b;}
      float contact(vec3 p){
        vec2 h=vec2(pixel.x,0.), v=vec2(0.,pixel.y);
        vec3 dx=nearer(point(tc+h)-p,p-point(tc-h));
        vec3 dy=nearer(point(tc+v)-p,p-point(tc-v));
        vec3 normal=normalize(cross(dx,dy));
        float radius=clamp(-p.z*.032,1.05,4.5);
        float scale=2.*invP[1][1]*pixel.y*abs(p.z);
        float reach=clamp(radius/scale,5.,65.);
        float angle=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.00584))))*6.283;
        vec2 dir=vec2(cos(angle),sin(angle));
        float occ=0.;
        for(int i=0;i<22;i++){
          float t=(float(i)+.5)/22.;
          vec2 uv=tc+round(dir*(1.5+t*t*reach))*pixel;
          vec3 q=point(uv)-p;
          float d=length(q);
          occ+=max(0.,(dot(normal,q)-.008)/max(.0001,d)-.085)*(1.-smoothstep(radius*.22,radius,d));
          dir=mat2(-.73737,-.67549,.67549,-.73737)*dir;
        }
        return 1.-min(.54,occ*.102);
      }
      void main(){
        vec3 rgb=texture2D(colorMap,tc).rgb;
        vec3 p=point(tc);
        if(p.z> -250.) rgb*=mix(contact(p),1.,smoothstep(152.,250.,-p.z));
        rgb=pow(max(rgb,vec3(0.)),vec3(1.055))*1.035;
        gl_FragColor=vec4(rgb,1.);
        #include <colorspace_fragment>
      }
    `,
    }),
  );
  return (scene) => {
    renderer.getDrawingBufferSize(size);
    // Avoid large multisampled targets on constrained devices and large displays.
    if (size.x * size.y > 3700000 || renderer.capabilities.maxSamples < 2) {
      if (target) {
        target.dispose();
        target = null;
      }
      renderer.render(scene, camera);
      return;
    }
    if (!target || target.width !== size.x || target.height !== size.y) {
      target?.dispose();
      const depthTexture = new T.DepthTexture(size.x, size.y, T.UnsignedIntType);
      target = new T.WebGLRenderTarget(size.x, size.y, {
        samples: Math.min(renderer.capabilities.maxSamples, 4),
        depthTexture,
        colorSpace: T.SRGBColorSpace,
      });
      uniforms.depthMap.value = depthTexture;
      uniforms.colorMap.value = target.texture;
      uniforms.pixel.value.set(1 / size.x, 1 / size.y);
    }
    renderer.setRenderTarget(target);
    renderer.render(scene, camera);
    renderer.setRenderTarget(null);
    quad.render(renderer);
  };
}
