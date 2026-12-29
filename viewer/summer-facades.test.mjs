import test from "node:test";
import assert from "node:assert/strict";
import * as T from "three";

// Import exactly as the opt-in viewer would, without touching other test files.
globalThis.location = {search: "?summer=1"};
const {publishSummerFacades} = await import("./summer-facades.mjs");
const {summerUniforms: u, updateCrowns, weatheringTile} = await import("./summer-coating.mjs");
const {reflectSky} = await import("./window-sky.js");
const {shadeArchitecture} = await import("./architecture.js");
const {districtWall} = await import("./district-wall.mjs");
const {avenueGlass} = await import("./avenue-glass.mjs");
delete globalThis.location;

const field = {texture: new T.Texture(), center: new T.Vector2(-9100, 1000), span: 1600};
const tree = [-91000, -10000, 15];

test("summer crown field uses survey tenths, north-up, and no stale trees", () => {
  const north=[tree[0], tree[1]+1000, 12];
  const texture=updateCrowns(null, [tree,north], field);
  const data=texture.image.data;
  assert.ok(data[256*512+256]>0);
  assert.ok(data[224*512+256]>0);
  assert.equal(data[288*512+256],0);
  const before=data.slice();
  assert.equal(updateCrowns(texture, [north,tree], field),texture);
  assert.deepEqual(before,data);
  updateCrowns(texture, [], field);
  assert.ok(data.every(v=>v===0));
  texture.dispose();
});

test("weathering repeats deterministically with filtered distance levels", () => {
  const a=weatheringTile(),b=weatheringTile();
  assert.deepEqual(a.image.data,b.image.data);
  assert.equal(a.wrapS,T.RepeatWrapping);
  assert.ok(a.generateMipmaps);
  a.dispose();
  b.dispose();
});

function compile(material) {
  const shader={...T.ShaderLib.lambert, uniforms:{}};
  material.onBeforeCompile(shader);
  for (const source of [shader.vertexShader,shader.fragmentShader]) {
    assert.equal(source.match(/{/g).length,source.match(/}/g).length);
    assert.doesNotMatch(source,/undefined|\[object/);
  }
  return shader;
}

test("opt-in glazing shares the active block, including west of Harvard Square", t=>{
  globalThis.innerWidth=1280;
  t.after(()=>{delete globalThis.innerWidth;publishSummerFacades(false)});
  const glass=new T.MeshLambertMaterial();
  reflectSky(glass,{});
  const pane=compile(glass), distant=compile(shadeArchitecture(new T.MeshLambertMaterial(),"facade"));
  assert.match(pane.vertexShader,/vGlassLevel = .*wallBase/);
  assert.ok(glass.userData.architecture);
  assert.match(distant.fragmentShader,/summerWear\(outgoingLight/);
  for (const shader of [distant,pane]) {
    assert.equal(shader.uniforms.summerRoof,u.summerRoof);
    assert.match(shader.fragmentShader,/summerPane\(inside/);
    assert.equal(shader.fragmentShader.match(/uniform sampler2D summerGrain;/g).length,1);
    assert.equal(shader.fragmentShader.match(/vec3 summerPane\(/g).length,1);
  }
  publishSummerFacades(true,field,[],field.center.x,-field.center.y,[tree]);
  assert.equal(pane.uniforms.summerRoof.value,field.texture);
  assert.ok(u.summerTrees.value.image.data.some(x=>x>0));
  const wall=compile(districtWall(field,false));
  assert.match(wall.fragmentShader,/surveyFt.y-districtBase/);
  const shop=avenueGlass(T,{},field,false,true);
  assert.match(shop.fragmentShader,/summerAvenue\(view/);
  assert.equal(shop.uniforms.summerTrees,u.summerTrees);
  shop.dispose();
  const ground=compile(shadeArchitecture(new T.MeshLambertMaterial(),"ground"));
  assert.doesNotMatch(ground.fragmentShader,/summerWear/);
  publishSummerFacades(false);
  assert.equal(u.summerRoof.value,null);
  assert.equal(u.summerPlan.value.z,0);
});

test("summer caps and grooved sills fit the stock box with bounded face counts",async()=>{
  const {windowProfile}=await import("./residential-windows.mjs");
  for (const [name,triangles] of [["cap",30],["sill",34]]) {
    const g=windowProfile(name);
    assert.equal(g.index.count/3,triangles);
    g.computeBoundingBox();
    assert.deepEqual(g.boundingBox.min.toArray(),[-.5,-.5,-.5]);
    assert.deepEqual(g.boundingBox.max.toArray(),[.5,.5,.5]);
    const {normal}=g.attributes;
    for (let i=0;i<normal.count;i++)assert.ok(Math.abs(new T.Vector3().fromBufferAttribute(normal,i).length()-1)<1e-5);
    g.dispose();
  }
});

test("clapboard lighting follows the active painted courses without moving windows",async()=>{
  const {setWallFinish}=await import("./oc-materials.js");
  function mock(side) {
    const pixels=()=>({data:new Uint8ClampedArray(side*side*4)});
    const image={width:side,height:side,getContext:()=>({getImageData:pixels,createImageData:pixels,putImageData(){}})};
    return {mat:shadeArchitecture(new T.MeshLambertMaterial({map:new T.CanvasTexture(image)}))};
  }
  const mats={boards:mock(512),brick:mock(576)};
  const boards=compile(mats.boards.mat),brick=compile(mats.brick.mat);
  assert.match(boards.fragmentShader,/normal = normalize\(normal\+upLap/);
  for (const [enabled,courses] of [[false,16],[true,24],[false,16]]) {
    setWallFinish(mats,enabled);
    assert.equal(boards.uniforms.summerCourses.value,courses);
    assert.equal(brick.uniforms.summerCourses.value,0);
  }
});

test("mouldings share the existing porch mesh and leave the stair open",async t=>{
  t.mock.method(T.TextureLoader.prototype,"load",()=>new T.Texture());
  const {addEntry}=await import("./entry.js");
  const {finish}=await import("./frontage.js");
  const trim=finish(shadeArchitecture(new T.MeshLambertMaterial()));
  const shader = compile(trim);
  assert.match(shader.fragmentShader,/trimHalf-abs/);
  assert.equal(shader.uniforms.trimPaintScan.value.colorSpace, T.SRGBColorSpace);
  const group=new T.Group();
  const site={X:0,Y:0,u:1,v:0,top:9,width:4.1,l:-4,r:4,landing:4,roof:4.24,
    count:2,run:1,depth:6,base:1.5,leaves:1,bays:[],offset:0,half:2,posts:true};
  for (const row of [2,3]) {
    const mesh=addEntry({row,b:[0,0,"BLDG",[],row,[]],group,site});
    assert.equal(group.children.length,1);
    assert.ok(mesh.userData.rows.every(key=>key===row));
    assert.ok(mesh.geometry.attributes.position.array.every(Number.isFinite));
    const hits=new T.Raycaster(new T.Vector3(7,4,0),new T.Vector3(-1,0,0),0,6).intersectObject(mesh);
    assert.equal(hits.length,0);
    mesh.geometry.dispose();
    group.remove(mesh);
  }
});
