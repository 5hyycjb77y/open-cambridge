// The finish shared by the Memorial Drive paths and the gravel beside other
// buildings. It holds no path data, so an inland block can use it alone.
import * as T from "three";
import { lawnShader } from "./memorial-lawn.mjs";
import { pavingGLSL, pavingGrain } from "./paving-grain.mjs";
import { stoneGLSL } from "./paving-stone.mjs";

export function surface(grain) {
  const material = new T.MeshLambertMaterial({ vertexColors: true, side: T.DoubleSide });
  material.onBeforeCompile = (shader) => {
    shader.uniforms.pvBed = { value: pavingGrain() };
    shader.uniforms.pathNoise = { value: grain };
    shader.vertexShader =
      "varying vec4 pathInfo;\n" +
      shader.vertexShader
        .replace("#include <begin_vertex>", "#include <begin_vertex>\npathInfo=vec4(position.xz,uv);")
        .replace(
          "#include <project_vertex>",
          `
        #include <project_vertex>
        // Bias only the gravel by a few depth units over the source layer.
        if (uv.x == 2.) gl_Position.z -= .00000048 * gl_Position.w;
      `,
        );
    shader.fragmentShader =
      pavingGLSL +
      stoneGLSL +
      lawnShader(shader) +
      "uniform sampler2D pathNoise; varying vec4 pathInfo;\n" +
      shader.fragmentShader.replace(
        "#include <color_fragment>",
        `
      #include <color_fragment>
      vec2 p=pathInfo.xy;
      float side=abs(pathInfo.z);
      float d=pathInfo.w;
      float nearDetail=1.-smoothstep(85.,320.,length(vViewPosition));
      vec3 grain=texture2D(pathNoise,p*.054).rgb-.5;
      vec3 pebbles=texture2D(pathNoise,p*.006).rgb-.5;
      vec3 fade=texture2D(pathNoise,p*.00023).rgb-.5;
      vec4 stone=texture2D(pvBed,p*.092);
      vec4 bed=texture2D(pvBed,p*.0176);
      float pixel=length(fwidth(p));
      if(side<1.5){
        // Ground-in grit and twin subdued, polished lines on the two-way
        // path. The older western material has a wider eroded shoulder.
        float old=smoothstep(17390.,17510.,d);
        float margin=side+.11*(bed.b-.5)+.04*grain.y;
        float dust=smoothstep(.79-old*.14,1.025,margin);
        float abrasion=smoothstep(.93-old*.02,.99,margin+.067*(stone.g-.5));
        float track=1.-smoothstep(.0,.217,abs(side-.44-.034*fade.r));
        float finishTone=1.+.84*(stone.r-.47)+.18*grain.r+.31*(bed.b-.5)+.39*fade.r;
        vec3 tar=diffuseColor.rgb*finishTone*(1.-track*(.058+.073*bed.b));
        float mend=smoothstep(.25,.76,bed.a+grain.y*.1);
        tar*=1.-mend*(.27+.36*old)*nearDetail;
        tar+=dust*vec3(.041,.027,.014)*(.71+old);
        vec3 sand=vec3(.27,.175,.092)*(.66+.55*stone.r+.48*pebbles.b);
        tar=mix(tar,sand,abrasion*(.42+.31*old));
        diffuseColor.rgb=pvDebris(tar,p,dust,pixel);
        // Hairline fissures and worn edges along the older western pavement.
        if(old>.01){
          float seamStrength=texture2D(pathNoise,vec2((floor(d*.057)+.5)/512.,.23)).x;
          float slip=d*.057+pathInfo.z*(seamStrength-.44)*.18+fade.b*.036+pebbles.y*.006;
          float aa=.001+min(.012,.35*fwidth(slip));
          float crack=1.-smoothstep(.0005,aa,abs(fract(slip)-.5));
          diffuseColor.rgb*=1.-crack*old*nearDetail*.55*smoothstep(.64,.8,seamStrength);
        }
      }else if(side<2.5){
        // Compacted gravel, with tufts showing through the worn outer inches.
        float fringe=.17+.18*pebbles.g+.11*grain.g+.29*fade.r+.21*(bed.b-.5);
        vec3 blades=turf(p,vec3(.17,.24,.09));
        float wear=1.-smoothstep(fringe,fringe+.53,d);
        vec3 sand=diffuseColor.rgb*vec3(.86,.84,.81);
        sand*=1.+grain.r*.43+pebbles.b*.53+fade.r*.42+.89*(stone.r-.48)+.32*(bed.b-.5);
        vec3 dirt=mix(vec3(.11,.085,.039),sand,.28+.43*stone.g);
        vec3 worn=pvDebris(mix(sand,dirt,wear),p,wear,pixel);
        diffuseColor.rgb=mix(blades,worn,smoothstep(fringe-.08,fringe+.11,d));
      }else if(side<3.5){
        float c=cos(d),s=sin(d);
        diffuseColor.rgb=pvConcrete(p,mat2(c,-s,s,c)*vec2(p.x,-p.y)/5.);
      }else if(side>4.5){
        float edge=side-5.;
        float wear=.48+pebbles.g*.12+fade.r*.84+grain.g*.16;
        if(edge>wear)discard;
        diffuseColor.rgb*=1.+grain.r*.85+pebbles.b*.34+fade.b*.4;
        diffuseColor.rgb*=1.-.42*smoothstep(wear-.08,wear,edge);
      }else if(diffuseColor.r>.72){
        // White and yellow markings. The same batch carries the darker
        // shoulder, railing and parapet, which keep their own finishes.
        diffuseColor.rgb=pvPaint(diffuseColor.rgb,p);
      }else{
        vec2 face=vec2(d,(vViewPosition*mat3(viewMatrix)).y-cameraPosition.y);
        float patina=texture2D(pvBed,face*.071).r;
        diffuseColor.rgb*=1.+.36*(patina-.47)+.16*pebbles.b;
      }
      `,
      );
  };
  return material;
}
