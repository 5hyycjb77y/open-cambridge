// Rectified details by mterwiesch, CC BY 4.0. Original images, edits and
// limitations are documented in walk/summer-photos/weld/README.md.
import * as T from "three";
import { photoTexture } from "./summer-photos.mjs";

// Pixels measured from top left in the local detail sheet.
const patches = {
  relief: [4,4,496,380], pediment: [4,394,552,280],
  masonry: [510,6,384,156], key: [904,6,112,184],
  panels: [509,202,506,109], frame: [568,341,122,419],
  entry: [704,342,168,139], capital: [890,502,128,195],
  fanlight: [702,503,176,75],
};

const batches = new WeakMap();
const frames = new WeakMap();

// Keep the existing district measurements authoritative. Each feature asks
// for its own detail in the same local frame used to draw its solid backing.
export function photoDetails(f, group, texture = photoTexture) {
  if (f.row !== 5365 || f.base || !f.fine) return;
  frames.set(f,{group,texture});
}

function create(group, texture) {
  const material = new T.MeshLambertMaterial({map:texture("weld/details.webp"),alphaTest:.5});
  material.userData.sharedMap = true;
  const mesh = new T.Mesh(new T.BufferGeometry(),material);
  mesh.receiveShadow = true;
  mesh.name = "District Weld relief and masonry";
  group.add(mesh);
  const batch = {mesh,positions:[],uv:[],index:[]};
  batches.set(group,batch);
  return batch;
}

export function photoPen(f) {
  const entry = frames.get(f);
  if (!entry) return;
  frames.delete(f);
  const {group,texture} = entry;
  let batch;
  function face(name,x,y,z,w,h,top=w) {
    const [left,up,width,height] = patches[name];
    batch ??= batches.get(group) ?? create(group,texture);
    const {positions,uv,index} = batch;
    const i = positions.length / 3;
    for (const [side,t] of [[-1,0],[1,0],[1,1],[-1,1]]) {
      const a = x + side*(t?top:w)*.5;
      positions.push(f.X+f.u*a+f.v*z,y+t*h,-f.Y-f.v*a+f.u*z);
      uv.push((left+(side<0?1:width-1))/1024,1-(up+(t?1:height-1))/768);
    }
    index.push(i,i+1,i+2,i,i+2,i+3);
  }
  function finish() {
    if (!batch) return;
    const {mesh,positions,uv,index} = batch;
    // All frames are submitted before the renderer receives this block.
    mesh.geometry.setAttribute("position",new T.Float32BufferAttribute(positions,3));
    mesh.geometry.setAttribute("uv",new T.Float32BufferAttribute(uv,2));
    mesh.geometry.setIndex(index);
    // Three reuses the first wall's normal buffer even as later walls
    // add vertices. Rebuild it at the new size before the first draw.
    mesh.geometry.deleteAttribute("normal");
    mesh.geometry.computeVertexNormals();
    // One row per triangle for terrain seating and parcel selection.
    mesh.userData.rows = new Uint32Array(index.length/3).fill(f.row);
  }
  return {face,finish};
}
