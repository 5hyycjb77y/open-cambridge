// A seasonal illustration. Observation frequencies are a proxy for
// visibility, never a census or live positions. See walk/WILDLIFE.md.
import * as T from "three";
import { animal } from "./wildlife-models.mjs";
import { marks } from "./walk-crews.mjs";
import { LOOK_HOURS } from "../river/conditions.mjs";

// iNaturalist monthly research-grade observations, 2020 through 2025.
const counts = {
  west: [1,5,5,12,11,7,5,7,7,4,6,3],
  harvard: [25,28,43,55,36,28,23,24,50,78,52,36],
  goose: [45,81,157,230,252,107,61,101,183,126,48,34],
  heron: [33,22,54,72,55,68,58,50,46,50,40,11],
  hawk: [86,65,74,88,69,29,26,33,56,98,121,79],
  rabbit: [19,21,63,153,232,195,170,99,89,50,18,19],
  rat: [9,4,8,9,7,10,7,7,11,19,11,9],
};
const { PI, sin, cos, hypot } = Math;
const local = new Intl.DateTimeFormat("en-US", { timeZone:"America/New_York", month:"numeric", hour:"numeric", hourCycle:"h23", minute:"numeric" });
export function animalClock(light, instant) {
  if (instant != null) {
    const p = Object.fromEntries(local.formatToParts(instant).map(({ type, value }) => [type, +value]));
    return { month:p.month, hour:p.hour+p.minute/60 };
  }
  return { month:light === "autumn" ? 10 : light === "springAfterRain" ? 4 : 7, hour:LOOK_HOURS[light] ?? 13 };
}

// Camera targets and habitat patches, in Walk feet. Put ground animals
// on mapped grass or paving and swimmers off the bank. No nesting sites.
export const sites = [
  ["harvard", -1645,-1230], ["west",-7177,1255],
  ["goose",-2375,-3161], ["heron",3600,-8410],
  ["rabbit",-1110,-1250], ["rat",-1914,-1488], ["hawk",-8180,-2460],
  ["goose",-4001,-1771], ["goose",-1120,-7050], ["goose",3490,-8520], ["goose",7100,-6860],
  ["heron",-5310,-1424], ["heron",-7081,-4400], ["heron",-3362,-2564],
  ["rabbit",-3542,-2163], ["rabbit",-2819,-1050], ["rabbit",-2050,-3020],
  ["rabbit",-8750,6550], ["rabbit",-7868,705], ["rabbit",7030,-5806], ["rabbit",3308,-8517],
  ["rat",-2431,-1385], ["rat",-1457,-1852], ["rat",2072,-4696], ["rat",2479,-4962],
  ["rat",3287,-1548], ["rat",-1953,3608], ["rat",-4636,2077], ["rat",7078,-5671],
  ["hawk",4010,1930], ["hawk",-1990,-2730], ["hawk",6690,-7070],
].map(([key,x,y],id) => ({ key,x,y,id, kind:key==="harvard"||key==="west" ? "turkey" : key }));

export function population({key, id}, {month, hour}) {
  const frequency = counts[key], visibility = Math.sqrt(frequency[month-1] / Math.max(...frequency));
  const winter = month <= 2 || month === 12;
  const light = hour >= (winter ? 7 : 5.5) && hour < (winter ? 16.5 : 19.5);
  const twilight = hour < 9 || hour >= (winter ? 15.5 : 17);
  // Smooth observer effort bias, then cap each illustrative group. Keep
  // independent patches from all becoming active in the same month.
  const rank = ((id * 137 + month * 31) % 211) / 211;
  switch (key) {
    case "harvard": return light ? Math.round(6 * visibility) : 0;
    case "west": return light ? Math.round(4 * visibility) : 0;
    case "goose": return Math.round(visibility * (light ? 8 : 3));
    case "hawk": return light && (id === 6 || rank < visibility * .69) ? 1 : 0;
    case "heron": return light && (id === 3 || rank < visibility * .64) ? 1 : 0;
    case "rabbit": return id === 4 || rank < visibility * (twilight ? .91 : .34) ? 1 : 0;
    case "rat": return (!light || hour >= 18) && (id === 5 || rank < visibility * .7) ? 1 : 0;
  }
}

// Walk from the Views menu with the existing camera and lighting controls.
export const wildlifeStops = [
  ["harvard","Wild turkeys · Harvard Yard",-1645,-1241,-.36],
  ["west","Wild turkeys · Huron Avenue",-7177,1243,-.32],
  ["goose","Canada geese · the Charles",-2375,-3129,-.37],
  ["heron","Great blue heron · the basin",3596,-8395,-.6],
  ["rabbit","Cottontail · Harvard Yard",-1114,-1256,-.59],
  ["rat","Brown rat · Harvard Square at dusk",-1915,-1493,-.73],
].map(([id,name,x,y,tilt]) => {
  const target = sites.find(s => s.key === id);
  return {id,name,x,y,tilt,yaw:Math.atan2(target.x-x,target.y-y),focus:[target.x,target.y]};
});

// A local-space grain stays on the coat in motion. Scene lighting, fog
// and received shadows remain shared with the neighboring street props.
function coat(fur) {
  const m = new T.MeshStandardMaterial({ vertexColors:true, roughness:fur ? .93 : .71 });
  m.customProgramCacheKey = () => fur ? "fur-v1" : "feathers-v1";
  m.onBeforeCompile = shader => {
    shader.vertexShader = "varying vec3 animalPoint;\n" + shader.vertexShader.replace("#include <begin_vertex>",
      "#include <begin_vertex>\n animalPoint=position;");
    shader.fragmentShader = "varying vec3 animalPoint;\n" + shader.fragmentShader.replace("#include <color_fragment>", `
      #include <color_fragment>
      {
      vec3 p=animalPoint*vec3(${fur ? "55.,185.,163." : "41.,94.,85."});
      p.x+=p.y*.31;
      float blend=1.-smoothstep(.4,1.55,length(fwidth(p)));
      vec3 n=fract(floor(p)*.1031);
      n+=dot(n,n.yzx+33.33);
      float grit=fract((n.x+n.y)*n.z);
      diffuseColor.rgb*=1.+(grit-.5)*.68*blend;
      }
    `);
  };
  return m;
}

function track({ x, y, kind, id }, i, t) {
  const phase = id*5.73 + i*2.4;
  let angle = phase, lift=0, stride=0;
  if (kind === "hawk") {
    const a = phase + .204*t;
    x += 127*cos(a);
    y += 127*sin(a);
    angle = a + PI/2;
    lift = 275 + 26*sin(.1*t+phase);
  } else if (kind === "goose") {
    const a = t*.125 + id;
    x += 10*cos(a) + i*3.5-11;
    y += 8*sin(a) + 3*sin(phase);
    angle = Math.atan2(8*cos(a),-10*sin(a));
    lift = .047*sin(2*t+phase);
  } else if (kind === "turkey") {
    const a = t*.34 + phase;
    x += 4.6*cos(phase)+1.8*cos(a);
    y += 3.9*sin(phase)+1.8*sin(a);
    angle = a+PI/2;
    stride = sin(t*4.9+phase);
  } else if (kind === "rabbit" || kind === "rat") {
    const bunny = kind === "rabbit", period = bunny ? 5.7 : 3.2;
    const u = (t/period + phase) % 2;
    const move = Math.min(1,(u%1)*(bunny ? 6 : 3));
    const run = (u<1 ? -1 : 1) * cos(move*PI);
    x += run*(bunny ? 1.8 : 1.5);
    y += .45*sin(run*PI);
    angle = PI * Math.min(1, Math.max(0, ((u+.06)%2-.92)*6.25), Math.max(0,(2-(u+.06)%2)*6.25));
    lift = bunny ? .29 * Math.abs(sin(move*2*PI)) : .016*sin(move*8*PI);
  }
  return {x,y,angle,lift,stride,phase};
}

// Reuse the same small pools everywhere, with no network or per-block
// geometry work. Near rigs share one instance batch per joint. A distant
// flock uses one mesh for the entire species.
export function wildlife(city, mobile) {
  const group = new T.Group(), pools = new Map(), limit = mobile ? 14 : 32;
  group.name = "Illustrated Cambridge wildlife";
  city.add(group);
  const water = marks(limit);
  water.name = "Waterfowl ripples";
  group.add(water);
  // Soft contact patches follow the ground without forcing a shadow-map
  // update whenever a leg lifts. Keep this batch off the water.
  const shade = new T.MeshBasicMaterial({ color:0x221c16, transparent:true, opacity:.49, depthWrite:false });
  shade.onBeforeCompile = shader => {
    shader.vertexShader = "varying vec2 patchUV;\n" + shader.vertexShader.replace("#include <begin_vertex>",
      "#include <begin_vertex>\n patchUV=uv*2.-1.;");
    shader.fragmentShader = "varying vec2 patchUV;\n" + shader.fragmentShader.replace("#include <color_fragment>",
      "#include <color_fragment>\n diffuseColor.a*=1.-smoothstep(.09,1.,length(patchUV));");
  };
  const patches = new T.InstancedMesh(new T.PlaneGeometry(1,1).rotateX(-PI/2),shade,limit);
  patches.name = "Wildlife contact shadows";
  patches.instanceMatrix.setUsage(T.DynamicDrawUsage);
  patches.frustumCulled=false;
  group.add(patches);
  const plumage = coat(false), fur = coat(true);
  const root = new T.Matrix4(), turn = new T.Matrix4(), result = new T.Matrix4();
  const tint = new T.Color(), pivot = new T.Vector3();
  function pool(kind, close) {
    const key = kind + close;
    if (!pools.has(key)) {
      const material = kind === "rat" || kind === "rabbit" ? fur : plumage;
      const parts = animal(kind,close).map(part => {
        const mesh = new T.InstancedMesh(part.geometry, material, limit);
        mesh.name = kind+" · "+part.joint;
        mesh.receiveShadow = true;
        mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);
        mesh.count=0;
        mesh.frustumCulled=false;
        group.add(mesh);
        return { ...part, mesh };
      });
      pools.set(key,parts);
    }
    return pools.get(key);
  }
  function update(cam,t,terrain,clock,river) {
    group.visible = true;
    for (const parts of pools.values()) for (const {mesh} of parts) mesh.count = 0;
    let total = 0, details = 0;
    patches.count = water.count = 0;
    const nearby = [];
    for (const site of sites) {
      const wet = site.kind === "goose" || site.kind === "heron";
      if (wet && !river) continue;
      const d = hypot(cam.position.x-site.x,cam.position.z+site.y,cam.position.y-(site.kind === "hawk" ? 275 : 0));
      const range = site.kind === "hawk" ? 1000 : wet ? 420 : site.kind==="rat" ? 100 : 240;
      if (d < range * (mobile ? .73 : 1)) nearby.push({ site,d,wet });
    }
    nearby.sort((a,b)=>a.d-b.d);
    for (const {site,d,wet} of nearby) {
      const count = population(site,clock), kind=site.kind;
      for (let i=0;i<count && total<limit;i++) {
        const at = track(site,i,t), {x,y,angle,lift,stride,phase} = at;
        const h = wet ? (terrain.waterAt?.(x,y) ?? 0) - 4.5 :
          terrain.elevationAt(x,y) + (kind==="rat" ? .39 : .31);
        const size = .95+.07*sin(phase);
        const close = d < (mobile ? 55 : 100) && details < (mobile ? 5 : 10);
        if (close) details++;
        root.makeRotationY(angle).scale(pivot.setScalar(size)).setPosition(x,h+lift,-y);
        tint.setScalar(.96+.12*cos(phase));
        for (const {mesh,joint,pivot:p} of pool(kind,close)) {
          result.copy(root);
          if (joint !== "body") {
            if (joint === "wing") turn.makeRotationX(Math.sign(p.z)*sin(t*5)*.25);
            else turn.makeRotationZ(joint === "leg" ? Math.sign(p.z)*stride*.29 :
              -.11+.09*sin(t*1.7+phase)-(kind==="turkey" ? .82*Math.pow(Math.max(0,sin(.78*t+phase)),6) : 0));
            turn.setPosition(pivot.copy(p).applyMatrix4(turn).negate().add(p));
            result.multiply(turn);
          }
          mesh.setColorAt(mesh.count,tint);
          mesh.setMatrixAt(mesh.count++,result);
        }
        if (wet) {
          const floating = kind==="goose";
          result.makeRotationY(angle+PI/2).scale(pivot.set(floating ? 2 : 1.2,1,floating ? 5 : 1.2));
          result.setPosition(x-(floating ? 2*cos(angle) : 0),h+.045,-y+(floating ? 2*sin(angle) : 0));
          water.setMatrixAt(water.count,result);
          water.geometry.attributes.mark.setXYZ(water.count++,floating ? 0 : 1,.6,phase);
        }
        if (!wet && kind !== "hawk" && close) {
          const width = kind === "turkey" ? 2.7 : kind === "rabbit" ? 1.65 : 1;
          result.makeRotationY(angle).scale(pivot.set(width,1,width*.52));
          result.setPosition(x,h+.021,-y);
          patches.setMatrixAt(patches.count++,result);
        }
        total++;
      }
    }
    for (const parts of pools.values()) for (const {mesh} of parts) {
      mesh.visible = !!mesh.count;
      if (mesh.count) mesh.instanceMatrix.needsUpdate = mesh.instanceColor.needsUpdate = true;
    }
    patches.visible = !!patches.count;
    if (patches.count) patches.instanceMatrix.needsUpdate = true;
    water.visible = !!water.count;
    if (water.count) water.instanceMatrix.needsUpdate = water.geometry.attributes.mark.needsUpdate = true;
    return total;
  }
  return { group,update };
}

// Both menu selections and direct links enter through the same location
// handler. Only a visit to an aquatic species should change the river layer.
export function enterHabitat(id, state, url) {
  const stop = wildlifeStops.find(s => s.id === id);
  if (!stop) return;
  if (id === "goose" || id === "heron") {
    state.memorial = true;
    url.searchParams.delete("memorial");
  }
  return stop;
}
