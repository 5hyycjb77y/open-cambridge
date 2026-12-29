// Walk's illustrated distant ground. Keep the original swatches as land
// cover and the original mesh, UVs, lighting, fog and picking behaviour.
import * as T from "three";
import { aerialTurf, lawnShader } from "./memorial-lawn.mjs";
import { pavingGrain } from "./paving-grain.mjs";

// Read the same paving aggregate at two broader scales so aprons and
// driveways still show wear once street-scale cracks fall below a pixel.
export const aerialAsphalt = `
  vec3 overheadPaving(vec2 p, vec2 dx, vec2 dy) {
    vec4 bed = textureGrad(pvBed,p/369.,dx/369.,dy/369.);
    mat2 axis = mat2(.88,-.475,.475,.88);
    vec4 wear = textureGrad(pvBed,axis*p/125. + .039*bed.bg,axis*dx/125.,axis*dy/125.);
    float age = smoothstep(.22,.81,bed.b*.62+wear.b*.38);
    float grain = 1.+.43*(bed.r-.46)+.34*(wear.r-.46)+.15*(wear.b-.5);
    vec3 binder = mix(vec3(.076,.086,.099),vec3(.201,.19,.168),age);
    return binder*grain;
  }
`;

// Boston and the adjoining towns store roof rings in half feet, with
// treetops and box edges in feet. Project soft contact onto a single
// channel under the existing map. Work in slices once per loaded town.
// Smear samples along the walls, leaving the centre of courtyards clear.
export function* contactSteps({ box, buildings, trees }, compact) {
  const [west,south,east,north] = box, step = compact ? 24 : 14;
  const width = Math.ceil((east-west)/step), height = Math.ceil((north-south)/step);
  const bytes = new Uint8Array(width*height);
  const kx = width/(east-west), ky = height/(north-south);
  function stamp(x,y,r,strength) {
    const lo = Math.max(0,Math.ceil(x-r)), hi = Math.min(width-1,Math.floor(x+r));
    const top = Math.min(height-1,Math.floor(y+r)), inv = 1/(r*r);
    for (let j=Math.max(0,Math.ceil(y-r)); j<=top; j++) {
      const row = j*width, across = 1-(j-y)*(j-y)*inv;
      for (let i=lo; i<=hi; i++) {
        const weight = across-(i-x)*(i-x)*inv;
        if (weight>0) bytes[row+i] = Math.max(bytes[row+i],strength*weight*weight);
      }
    }
  }
  let work = 0;
  for (const [,levels] of buildings) {
    for (const ring of levels[0][1]) {
      let x = (ring.at(-2)*.5-west)*kx-.5, y = (ring.at(-1)*.5-south)*ky-.5;
      for (let i=0; i<ring.length; i+=2) {
        const a = (ring[i]*.5-west)*kx-.5, b = (ring[i+1]*.5-south)*ky-.5;
        const count = Math.ceil(1.5*Math.hypot(a-x,b-y));
        for (let j=0; j<count; j++) stamp(x+(a-x)*j/count,y+(b-y)*j/count,1.32,245);
        x = a; y = b;
        work += count;
      }
    }
    if (work>4096) { work=0; yield; }
  }
  for (let i=0; i<trees.length; i+=3) {
    if (i%1500===0) yield;
    const radius = Math.min(27,6+.27*trees[i+2]);
    stamp((trees[i]-west)*kx-.5,(trees[i+1]-south)*ky-.5,1+radius/step,210);
  }
  const map = new T.DataTexture(bytes,width,height,T.RedFormat);
  map.generateMipmaps = true;
  map.minFilter = T.LinearMipmapLinearFilter;
  map.magFilter = T.LinearFilter;
  map.needsUpdate = true;
  return map;
}

// Cambridge's drone sheets and the four surrounding ground images have
// the same blue for open water. The latter also have an unclassified
// tan/olive base between roads. Give it a subdued mix of worn ground
// and growth, without treating it as a record of paving or vegetation.
export function aerialFinish(shader, contact = null) {
  shader.uniforms.pvBed = { value: pavingGrain() };
  if (contact) shader.uniforms.townContact = { value: contact };
  shader.fragmentShader = lawnShader(shader) + aerialTurf +
    "uniform sampler2D pvBed;\n" + aerialAsphalt +
    (contact ? "uniform sampler2D townContact;\n" : "") +
    shader.fragmentShader.replace("#include <color_fragment>", `
      #include <color_fragment>
      vec3 cover = diffuseColor.rgb;
      vec2 survey = (cameraPosition - vViewPosition * mat3(viewMatrix)).xz;
      float water = smoothstep(.012,.056,min(cover.b-cover.g,cover.g-cover.r));
      float lawn = smoothstep(.013,.052,cover.g-max(cover.r,cover.b));
      float underTree = 1.-smoothstep(.179,.233,cover.g);
      vec3 grass = aerialTurf(survey)*(1.-.27*underTree);
      vec3 asphalt = overheadPaving(survey,dFdx(survey),dFdy(survey));
      float path = smoothstep(.23,.34,cover.g);
      vec3 land = mix(asphalt,cover*(.75+1.5*asphalt.g),path);
      ${contact ? `
        vec4 soil = texture2D(turfTile,survey/913.);
        float growth = smoothstep(.22,.75,soil.g*.62+soil.b*.38);
        vec3 yard = mix(asphalt*vec3(1.33,1.26,1.1),grass,.18+.76*growth);
        float bare = smoothstep(.213,.29,cover.g)*smoothstep(.008,.031,cover.g-cover.b);
        land = mix(land,yard,bare);
        float shade = texture2D(townContact,vMapUv).r;
      ` : `
        float shade = 1.-smoothstep(.056,.163,cover.g);
      `}
      land = mix(land,grass,lawn*.93);
      diffuseColor.rgb = mix(land*(1.-.62*shade),cover,water);
    `);
}
