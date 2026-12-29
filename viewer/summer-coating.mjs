// One noise tile and one small moving canopy texture for all building materials.
// World coordinates are survey feet, y up, z south. No changes to parcel meshes.
import { DataTexture, LinearFilter, LinearMipmapLinearFilter, RepeatWrapping, RedFormat, Vector3 } from "three";
import { boardCourses } from "./oc-materials.js";
import { summerPreview } from "./summer-preview.mjs";

export const summerUniforms = {
  summerPlan: { value: /* @__PURE__ */ new Vector3() },
  summerRoof: { value: null },
  summerTrees: { value: null },
  summerGrain: { value: null },
  summerPhone: { value: false },
};

function singleChannel(data, size) {
  const texture = new DataTexture(data, size, size, RedFormat);
  texture.minFilter = texture.magFilter = LinearFilter;
  texture.needsUpdate = true;
  return texture;
}

export function weatheringTile() {
  const bytes = new Uint8Array(256 * 256);
  let s = 98432;
  for (let i=0; i<bytes.length; i++) {
    s = (Math.imul(1664525, s) + 1013904223) >>> 0;
    bytes[i] = s >>> 24;
  }
  const tile = singleChannel(bytes, 256);
  tile.wrapS = tile.wrapT = RepeatWrapping;
  tile.generateMipmaps = true;
  tile.minFilter = LinearMipmapLinearFilter;
  return tile;
}

// Trunk centres are tenths of a foot. Pack crown elevations in the range
// 0–85 ft, snapping to the roof field and taking the tallest overlapping crown.
export function updateCrowns(texture, trees, field) {
  const n = 512, scale = n / field.span;
  texture ??= singleChannel(new Uint8Array(n*n), n);
  const data = texture.image.data;
  data.fill(0);
  for (const [east, north, diameter] of trees) {
    const x = (east * .1 - field.center.x) * scale + n/2;
    const z = (-north * .1 - field.center.y) * scale + n/2;
    const size = Math.sqrt(Math.min(52, Math.max(1, diameter || 5)));
    const r = scale * (2 + 2.65 * size);
    if (x+r<0 || x-r>=n || z+r<0 || z-r>=n) continue;
    const top = 3 * (7 + 9.2 * size);
    for (let j=Math.max(0,Math.floor(z-r)); j<=Math.min(n-1,z+r); j++) {
      for (let i=Math.max(0,Math.floor(x-r)); i<=Math.min(n-1,x+r); i++) {
        const d = ((i+.5-x)**2 + (j+.5-z)**2) / (r*r);
        if (d < 1) data[j*n+i] = Math.max(data[j*n+i], Math.round(top*(1-.33*d*d)));
      }
    }
  }
  texture.needsUpdate = true;
  return texture;
}

const shared = `
  uniform sampler2D summerGrain;
  uniform vec3 summerPlan;
  uniform bool summerPhone;
  float summerAmount(){ return summerPlan.z>0. ? 1. : 0.; }
`;

// Modulate existing wall photos, tile artwork and trim without creating a new
// texture per building. Rain gathers below projecting trim, splash darkens
// porous surfaces just above grade. The fine scales fade via the mip chain.
const surface = `
  vec3 summerWear(vec3 color,vec3 p,vec3 n,float height,float eave,vec3 direct){
    float distFt = length(p-cameraPosition);
    float fade = summerAmount()*(1.-smoothstep(175.,480.,distFt));
    vec2 axis = vec2(n.z,-n.x) / max(length(n.xz),.001);
    vec2 st = abs(n.y)>.72 ? p.xz : vec2(dot(p.xz,axis),p.y);
    float rain = texture2D(summerGrain,st*vec2(.013,.00055)).r;
    float broad = texture2D(summerGrain,st*.00048).r;
    float grit = texture2D(summerGrain,st*.148).r-.5;
    float fleck = texture2D(summerGrain,st*.034+rain*.0005).r-.5;
    float splash = 1.-smoothstep(-.5,2.8,height+1.26*broad+.42*rain);
    float runoff = eave>0. ? 1.-smoothstep(0.,4.5,abs(eave-height)) : 0.;
    float wet = (.3 + .7*rain) * (.21*splash + .12*runoff);
    float rough = .46*grit+.21*fleck+.13*(broad-.5)+.085*(rain-.5);
    vec3 tint = vec3(1.)+vec3(.034,.007,-.032)*(broad-.5);
    vec3 eye = normalize(cameraPosition-p);
    float graze = 1.-abs(dot(n,eye));
    float sheen = .035*graze*graze*max(.0,.69+fleck);
    return mix(color, color*tint*max(.42,1.+rough-wet)+sheen*sqrt(max(vec3(.0),direct)),fade);
  }
`;

export function summerWalls(shader, height = "vHeight", eave = "vWall.x") {
  if (!summerPreview) return;
  const {summerPlan,summerGrain,summerPhone} = summerUniforms;
  Object.assign(shader.uniforms,{summerPlan,summerGrain,summerPhone});
  shader.fragmentShader = shared + surface + shader.fragmentShader.replace("#include <opaque_fragment>", `
    vec3 surveyFt = cameraPosition-vViewPosition*mat3(viewMatrix);
    outgoingLight = summerWear(outgoingLight,surveyFt,normal*mat3(viewMatrix),${height},${eave},reflectedLight.directDiffuse);
    #include <opaque_fragment>`);
}

const foliage = `
  uniform sampler2D summerTrees;
  float summerLeaf(vec3 q,vec2 at) {
    float top = textureLod(summerTrees,at,0.).r*85.;
    return smoothstep(6.,11.,q.y)*smoothstep(-1.,3.,top-q.y);
  }
  void summerCrown(vec3 q,vec2 at,vec3 n,float day,inout vec3 outside,inout float cover) {
    float leaf = summerLeaf(q,at);
    if(leaf>.01) {
      vec2 st=vec2(dot(q.xz,vec2(n.z,-n.x)),q.y);
      float a=textureLod(summerGrain,st*.0017,0.).r;
      float b=textureLod(summerGrain,st*.015,0.).r;
      float c=textureLod(summerGrain,st*.041,0.).r;
      float shade = (.22+.96*a)*(.52+.74*b)*(.68+.6*c);
      float density=leaf*smoothstep(.11,.48,.38*a+.41*b+.21*c);
      vec3 flora=vec3(.118,.163,.069)*shade*day;
      outside=mix(outside,flora,(1.-cover)*density);
      cover+=density*(1.-cover);
    }
  }
`;

// Apply the same crown envelope to the district shader's own reflected block.
// Restrict the foliage lookup to the first 66 feet from each shopfront.
export const summerStreet = () => shared+foliage+`
  vec3 summerAvenue(vec3 view,vec3 p,vec3 ray,vec3 n,float day,float pixel) {
    if(summerPlan.z<=0. || ray.y>.87 || pixel>.19 || day<.08)return view;
    float cover = 0.;
    float d=5.;
    for(int i=0;i<6;i++) {
      vec3 q = p+ray*d;
      vec2 at=(q.xz-summerPlan.xy)*summerPlan.z+.5;
      if(q.y<5. || any(greaterThan(abs(at-.5),vec2(.497))))break;
      if(textureLod(roof,at,0.).r*400.>q.y+1.) break;
      summerCrown(q,at,n,day,view,cover);
      if(cover>.95 || (summerPhone && i==3))break;
      d=d*1.46+2.;
    }
    return view;
  }
`;

// Generic panes and painted distance windows share the same city reflection.
// Trace a short ray in the roof field. The first occupied cell supplies a
// silhouette. Window rhythm, reflected colours and leaf patterns are synthetic.
const glass = () => `
  uniform sampler2D summerRoof;
  ${foliage}
  vec3 summerView(vec3 p,vec3 n,vec3 dir,vec3 sky,vec3 sun,float day,float pixel){
    vec3 outside = mix(vec3(.094,.089,.078)*day,sky,smoothstep(-.04,.12,dir.y));
    if(dir.y>.91 || pixel>.34) return outside;
    vec3 start = p+n*(summerPhone?5.:3.5);
    float d = 5., prev = 0., cover = 0.;
    for(int i=0;i<9;i++) {
      vec3 q = start+d*dir;
      vec2 at = (q.xz-summerPlan.xy)*summerPlan.z+.5;
      if(q.y<.2 || any(greaterThan(abs(at-.5),vec2(.497)))) break;
      if(i<6 && q.y<75.) {
        summerCrown(q,at,n,day,outside,cover);
        if(cover>.95) return outside;
      }
      float height = textureLod(summerRoof,at,0.).r*400.;
      if(height>q.y+.9) {
        for(int j=0;j<3;j++) {
          float mid=(d+prev)*.5;
          vec3 checkAt=start+dir*mid;
          vec2 uv=(checkAt.xz-summerPlan.xy)*summerPlan.z+.5;
          if(textureLod(summerRoof,uv,0.).r*400.>checkAt.y+.9)d=mid;
          else prev=mid;
        }
        q=start+dir*d;
        vec2 bay=vec2(dot(q.xz,vec2(n.z,-n.x))/7.8,q.y/11.4);
        vec2 f=abs(fract(bay)-.5);
        float pane=1.-smoothstep(.24,.33,max(f.x,f.y));
        pane=mix(pane,.35,smoothstep(.045,.23,pixel));
        float seed=textureLod(summerGrain,(floor(bay)+.5)/256.,0.).r;
        vec3 wall=mix(vec3(.365,.187,.121),vec3(.41,.415,.44),smoothstep(46.,125.,height));
        vec3 block=mix(wall,vec3(.126,.208,.321)*(.28+.94*seed),pane);
        block*=day*(.43+.74*max(.0,dot(-dir,sun)))*(.58+.42*smoothstep(.0,26.,q.y));
        return mix(outside,block,(1.-cover)*(1.-smoothstep(128.,320.,d)));
      }
      prev=d;
      d=d*1.44+2.;
      if(summerPhone && i>=5) break;
    }
    return outside;
  }
  vec3 summerPane(vec3 interior,vec3 original,vec3 n,vec3 eye,vec3 p,
                  vec2 at,vec4 pane,vec4 room,vec3 sun,vec3 high,vec3 low,float day,float pixel){
    float amount=summerAmount()*smoothstep(.06,.6,day);
    if(amount<=0.)return original;
    vec2 f=(at-pane.xy)/max(vec2(.05),pane.zw);
    vec2 border=(.5-abs(f))*pane.zw;
    float edge=min(border.x,border.y);
    float seed=fract(room.z*1.735);
    vec3 tangent=vec3(n.z,0.,-n.x);
    vec3 face=normalize(n+.007*(f.x*tangent+vec3(0.,f.y+seed-.5,0.)));
    vec3 ray=reflect(-eye,face);
    vec3 sky=streetSkyLite(ray,sun,high,low);
    vec3 view=summerView(p,n,ray,sky,sun,day,pixel);
    float incidence=clamp(dot(eye,face),0.,1.);
    float office=step(1.5,room.w);
    float shop=step(.5,room.w)-office;
    float fresnel=mix(.135+.17*office-.036*shop+.04*seed,.89,pow(1.-incidence,4.));
    vec3 coated=mix(interior*vec3(.86,.96,.94),view*vec3(.76,.88,.94),fresnel);
    float dust=textureLod(summerGrain,vec2(at.x*.038,at.y*.003)+seed,0.).r;
    float seal=1.-smoothstep(.009,.036+pixel,edge);
    float reveal=1.-smoothstep(.008,.162+pixel,edge);
    coated*=1.-(.48*seal+.2*reveal)*(1.-smoothstep(.032,.14,pixel));
    coated+=vec3(.019,.018,.014)*day*dust*reveal;
    return mix(original,coated,amount);
  }
`;

// Architecture already supplies the noise tile and bounds. Standalone panes
// need them too. Uniform references stay stable across local block changes.
export function summerGlazing(shader, facade) {
  if (!summerPreview) return;
  Object.assign(shader.uniforms,summerUniforms);
  const lead=facade?"":shared;
  shader.fragmentShader=lead+shader.fragmentShader.replace("void main() {",glass()+"\nvoid main() {");
}

// A lap has an outward slope and a short underside. Canvas row zero lies
// at the top of the wall. The dark lip starts each painted course. Tilt
// only the exposed boards, keeping glass and projected trim independent.
export function summerClapboards(shader, map) {
  if (!summerPreview || !map) return;
  shader.uniforms.summerCourses = boardCourses(map);
  shader.fragmentShader = "uniform float summerCourses;\n" +
    shader.fragmentShader.replace("#include <normal_fragment_maps>", `
      #include <normal_fragment_maps>
      #ifdef USE_MAP
        if (summerCourses > 0. && ocOn > .5) {
          float lap = (1.-vMapUv.y)*summerCourses;
          float edge = fract(lap);
          float widthLap = fwidth(lap);
          float lip = 1.-smoothstep(.026,.112+widthLap,edge);
          float detailLap = (1.-smoothstep(.12,.53,widthLap))*smoothstep(.78,.99,diffuseColor.a);
          vec3 upLap = mat3(viewMatrix)*vec3(0.,1.,0.);
          normal = normalize(normal+upLap*(.085-.78*lip)*detailLap);
          diffuseColor.rgb *= 1.-.14*lip*detailLap;
        }
      #endif`);
}
