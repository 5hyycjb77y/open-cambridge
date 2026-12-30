// Local companion estimates and rig placement. Only the visible animal
// gets a mesh. The parent actor supplies its real animated left hand.
import * as T from "three";
import { dogModel } from "./dog-model.mjs";

export const walkerShare = 4323 * 2 * 15 / (121203 * 24);
// Hash the stable route ID, never its render order. The four street
// silhouettes are weighted within that subset of active licenses.
export function dogFor(id, point) {
  if (point.role !== "walk" || (point.resident && point.resident.kind !== "visit")) return;
  if ((Math.imul(id,2654435761)>>>0) / 4294967296 >= walkerShare) return;
  const n = (Math.imul(id + 31,1597334677)>>>0) / 4294967296 * 628;
  return n < 212 ? "lab" : n < 404 ? "golden" : n < 566 ? "doodle" : "corgi";
}

const {sin,cos,hypot,min,max} = Math;
// Keep the dog to the left, shortening the lead beside a wall or tree.
// If even a short lead would enter a wall, let the dog walk in single file.
export function companionAt(point, reach, first = false) {
  const {x,y,yaw} = point;
  const u=cos(yaw),v=sin(yaw);
  for (const [side,front] of [first ? [-1.66,5.35] : [-2.4,.84],[-1.51,2.44],[-.72,3.3],[.35,3.4]]) {
    const dx=side*u-front*v, dy=side*v+front*u;
    if (point.avoid && hypot(x+dx-point.avoid.x,y+dy-point.avoid.y)<1.8) continue;
    if (!reach || reach(x,y,dx*1.2,dy*1.2) >= .85) return [x+dx,y+dy];
  }
  return null;
}

function fur() {
  const coat = new T.MeshStandardMaterial({ vertexColors:true, roughness:.88 });
  coat.onBeforeCompile = shader => {
    shader.vertexShader = "attribute vec3 coatAt; varying vec3 furAt;\n"+shader.vertexShader.replace(
      "#include <begin_vertex>","#include <begin_vertex>\n furAt=coatAt;");
    shader.fragmentShader = "varying vec3 furAt;\n"+shader.fragmentShader.replace("#include <color_fragment>", `
      #include <color_fragment>
      {
        vec3 q=furAt*vec3(138.,170.,57.);
        q.y+=q.z*.42;
        float layer=1.-smoothstep(.65,1.7,length(fwidth(q)));
        vec3 hash=fract(floor(q)*.1031);
        hash+=dot(hash,hash.yzx+33.33);
        diffuseColor.rgb*=1.+.72*layer*(fract((hash.x+hash.y)*hash.z)-.5);
      }
    `);
  };
  return coat;
}

const up = new T.Vector3(0,1,0);
function leash(parent,limit) {
  // Connect each pair of points with an overlapping, round webbing
  // segment. More slack when the dog comes close to the handler.
  const sections=9, material=new T.MeshLambertMaterial({color:0x64291b});
  const mesh=new T.InstancedMesh(new T.CylinderGeometry(.018,.018,1,6),material,limit*sections);
  mesh.frustumCulled=false;
  mesh.name="Leashes";
  mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);
  parent.add(mesh);
  const a=new T.Vector3(), b=new T.Vector3(), delta=new T.Vector3(), mid=new T.Vector3();
  const matrix=new T.Matrix4(), rotation=new T.Quaternion(), scale=new T.Vector3();
  function add(grip,collar) {
    a.copy(grip);
    const sag=min(.62,max(.015,(5-grip.distanceTo(collar))*.37));
    for (let i=1;i<=sections;i++) {
      const u=i/sections;
      b.lerpVectors(grip,collar,u);
      b.y-=4*u*(1-u)*sag;
      const length=delta.subVectors(b,a).length();
      if (length>1e-6) {
        rotation.setFromUnitVectors(up,delta.normalize());
        matrix.compose(mid.lerpVectors(a,b,.5),rotation,scale.set(1,length+.013,1));
        mesh.setMatrixAt(mesh.count++,matrix);
      }
      a.copy(b);
    }
  }
  return {mesh,add};
}

export function dogs(scene,mobile) {
  const limit=mobile ? 3 : 6, group=new T.Group();
  group.name="Walking dogs";
  scene.add(group);
  const lead=leash(group,limit), coat=fur(), instances=[];
  const grip=new T.Vector3(), collar=new T.Vector3();
  const contact=new T.MeshBasicMaterial({color:0x24190d,transparent:true,opacity:.47,depthWrite:false});
  contact.onBeforeCompile = shader => {
    shader.vertexShader = "varying vec2 atFoot;\n"+shader.vertexShader.replace(
      "#include <begin_vertex>","#include <begin_vertex>\n atFoot=2.*uv-1.;");
    shader.fragmentShader = "varying vec2 atFoot;\n"+shader.fragmentShader.replace(
      "#include <color_fragment>","#include <color_fragment>\n diffuseColor.a*=1.-smoothstep(.03,1.,length(atFoot));");
  };
  const shadows=new T.InstancedMesh(new T.PlaneGeometry(1,1).rotateX(-Math.PI/2),contact,limit);
  shadows.frustumCulled=false;
  shadows.name="Dog contact";
  shadows.instanceMatrix.setUsage(T.DynamicDrawUsage);
  group.add(shadows);
  const shadow=new T.Matrix4(), scale=new T.Vector3();
  let used=0;
  function begin(){
    used=lead.mesh.count=shadows.count=0;
    for (const {mesh} of instances) mesh.visible=false;
  }
  function add(point, id, breed, env, first=false) {
    if (!breed || breed==="none" || used>=limit || point.fade<.35) return;
    const where=companionAt(point,env.reach,first);
    if (!where) return;
    const [x,y]=where;
    const h=env.height(x,y)+point.h;
    if (Math.abs(h-point.ground-point.h)>1.3) return;
    const close=id===-1 || hypot(x-env.cam.position.x,y+env.cam.position.z)<(mobile?32:67);
    const key=breed+close;
    // Reuse each rig across frames, even if distance ordering changes.
    let i=instances.findIndex((entry,j)=>j>=used && entry.id===id && entry.key===key);
    if (i<0) i=instances.findIndex((entry,j)=>j>=used && entry.key===key);
    if (i<0) {
      const rig=dogModel(breed,close);
      rig.geometry.setAttribute("coatAt",rig.geometry.attributes.position.clone());
      const mesh=new T.Mesh(rig.geometry,coat);
      mesh.receiveShadow=true;
      mesh.name="Dog · "+breed;
      group.add(mesh);
      i=instances.push({mesh,rig,key})-1;
    }
    [instances[used],instances[i]]=[instances[i],instances[used]];
    const actor=instances[used++], {mesh,rig}=actor;
    const delta=hypot(x-actor.x,y-actor.y);
    if (actor.id!==id || !Number.isFinite(delta) || delta>6) actor.travel=0;
    else actor.travel+=delta/rig.scale;
    actor.id=id;
    actor.x=x;
    actor.y=y;
    mesh.visible=true;
    mesh.position.set(x,h+.009,-y);
    mesh.rotation.y=point.yaw;
    mesh.scale.setScalar(rig.scale);
    rig.pose(actor.travel,point.effort,env.time);
    mesh.updateMatrix();
    collar.fromArray(rig.collar).applyMatrix4(mesh.matrix);
    grip.fromArray(point.grip);
    lead.add(grip,collar);
    shadow.makeRotationY(point.yaw).scale(scale.set(1.75*rig.scale,1,3.51*rig.scale)).setPosition(x,h+.022,-y);
    shadows.setMatrixAt(shadows.count++,shadow);
  }
  function finish() {
    group.visible=used>0;
    if (used) lead.mesh.instanceMatrix.needsUpdate=shadows.instanceMatrix.needsUpdate=true;
    // Keep a few spare rigs between views without growing a cache per ID.
    while (instances.length>limit+3) {
      const {mesh}=instances.pop();
      group.remove(mesh);
      mesh.geometry.dispose();
    }
  }
  return {group,begin,add,finish};
}
