// Batch by material and location. Share the Walk lighting, room
// shader, terrain seating and picking. Lanterns add no point lights.
import * as T from "three";
import { finish } from "../frontage.js";
import { instanceRooms, HOME, NO_ROOM } from "../rooms.js";
import { art } from "../architecture.js";
import { trimCells, trimShapes } from "../trim-cells.mjs";

// Opal porch glass picks up the same evening cue as the rooms.
const opal = new T.MeshBasicMaterial({toneMapped:false});
opal.userData.shared = true;
opal.onBeforeCompile = shader => {
  shader.uniforms.porchGlow = art.glow;
  shader.fragmentShader = "uniform float porchGlow;\n"+shader.fragmentShader.replace(
    "#include <color_fragment>", "#include <color_fragment>\ndiffuseColor.rgb *= mix(0.50, 1.45, porchGlow);");
};

const colors = new Map();
const sky = new T.Color(0xeaf1f2);
function color(c) {
  if (!colors.has(c)) colors.set(c, new T.Color(c));
  return colors.get(c);
}

export function houseBatch(cellSize) {
  const trim = [], panes = [], lamps = [], footings = [];
  function at(row, { X, Y, u, v }) {
    // Width, height and thickness. The base height is measured at the
    // centre so raked rails still meet both end posts.
    function box(x, y, z, w, h, d, paint, slope = 0, pitch = 0, normal = false) {
      trim.push([row, X - v*x + u*z, Y + u*x + v*z, y + h*.5, u, v, w, h, d, paint, slope, pitch, normal]);
    }
    function glass(x, y, z, w, h, paint, room, pane) {
      panes.push([row, X - v*x + u*z, Y + u*x + v*z, y + h*.5, u, v, w, h, 1, paint, 0, 0, room, pane]);
    }
    function lamp(x,y,z,w,h,d) {
      lamps.push([row, X - v*x + u*z, Y + u*x + v*z, y + h*.5, u, v, w, h, d, 0xffdda0, 0, 0]);
    }
    // The existing brick batch owns the footing on all faces. That batch
    // also tells terrain.js which finish continues down a sloping lot.
    function footing(x, w, top) {
      footings.push([row, X-v*x+u*.04, Y+u*x+v*.04, top/2, u,v,w,top,.13,"#d0b6ab"]);
    }
    function masonry(x,y,z,w,h,d,paint) {
      footings.push([row, X-v*x+u*z,Y+u*x+v*z,y+h*.5,u,v,w,h,d,paint]);
    }
    function disk(x,y,z,w,h,paint) {
      box(x,y,z,w,h,.05,paint);
      trim.at(-1).round=true;
    }
    function oval(x,y,z,w,h,frame,paint,room,pane) {
      // An oval door light has a projecting moulding and a smaller
      // glass disc, both in the same coordinates as rectangular sash.
      disk(x,y-.097,z-.024,w+.194,h+.194,frame);
      glass(x,y,z,w,h,paint,room,pane);
      panes.at(-1).round=true;
    }
    function shaft(x,y,z,w,h,paint,invert=false) {
      box(x,y,z,w,h,w,paint);
      trim.at(-1).shaft=true;
      if (invert) trim.at(-1).turn=Math.PI;
    }
    function radial(x,y,z,w,h,d,angle,paint) {
      box(x,y-h/2,z,w,h,d,paint);
      trim.at(-1).turn=angle;
    }
    function halfStep(x,y,z,w,h,d,paint) {
      box(x,y,z,w,h,2*d,paint);
      trim.at(-1).step=true;
    }
    return { box, glass, lamp, footing, masonry, disk, oval, shaft, radial, halfStep };
  }

  function entry(row, site) {
    const { glass, lamp } = at(row,site);
    const room = [7.6,Math.max(8.72,site.top-site.base+.32),17.3+(row%997)*1.71,HOME];
    function pane(x, width, low, high, z, exterior = false) {
      glass(x, low, z, width, high-low, 0x374754, exterior ? [0,0,0,NO_ROOM] : room,
        [x,(low+high)*.5-site.base,width,high-low]);
    }
    return { pane, lamp };
  }

  function* flush(group, mats) {
    const shape = trimShapes();
    for (const all of [trim, panes, lamps]) {
      if (!all.length) continue;
      const shaped=all.some(item=>item.round || item.shaft || item.step);
      if (!shaped) yield* render(all,all===panes,all===lamps);
      else {
        yield* render(all.filter(e=>!e.round && !e.shaft && !e.step),all===panes,false);
        yield* render(all.filter(e=>e.round),all===panes,false,"round");
        if (all===trim) yield* render(all.filter(e=>e.shaft),false,false,"shaft");
        if (all===trim) yield* render(all.filter(e=>e.step),false,false,"step");
      }
    }
    function* render(items,glazing,light,kind) {
      if (!items.length) return;
      // Walk may have thousands of boards and railings spread across
      // both sides of a street. Only split large batches of boxes. The
      // glass, lights and occasional curved parts stay in single draws.
      if (cellSize && !glazing && !light && !kind && items.length >= 800) {
        const cells = trimCells(cellSize);
        for (const item of items) cells.at(item[1], item[2]).push(item);
        for (const cell of cells.lists()) yield* mount(cell, false, false);
      } else yield* mount(items, glazing, light, kind);
    }
    function* mount(items,glazing,light,kind) {
      yield;
      const geometry=kind==="round" ? new T.CircleGeometry(.5,32) :
        kind==="shaft" ? new T.CylinderGeometry(.433,.5,1,12) :
        kind==="step" ? new T.CylinderGeometry(.5,.5,1,28,1,false,-Math.PI/2,Math.PI) :
        glazing ? new T.PlaneGeometry() : shape("box", () => new T.BoxGeometry());
      const mesh = new T.InstancedMesh(geometry,
        light ? opal : finish(glazing ? mats.glass.mat : mats.solid.mat), items.length);
      const rows = mesh.userData.instances = new Uint32Array(items.length);
      const matrix = new T.Matrix4(), tint = new T.Color();
      for (let i = 0; i < items.length; i++) {
        if (i && i % 768 === 0) yield;
        const [row, x, y, h, u, v, w, height, d, c, slope, pitch] = items[i];
        // A thin sloped panel needs a plane normal for direct light. A
        // raked railing, in contrast, needs upright ends at the posts.
        const along = items[i][12] === true ? height : 0;
        if (items[i].turn) {
          // Rotate the brick in the wall plane. Both ends of a radial
          // joint follow the arch, unlike a vertically sheared railing.
          const a=items[i].turn, c=Math.cos(a), s=Math.sin(a);
          matrix.set(-v*w*c, v*s*height, u*d, x,
            w*s, c*height, 0, h,
            -u*w*c, u*s*height, -v*d, -y, 0,0,0,1);
        } else matrix.set(-v*w, (v*slope-u*pitch)*along, u*d, x,
          slope*w, height, pitch*d, h,
          -u*w, (u*slope+v*pitch)*along, -v*d, -y, 0, 0, 0, 1);
        mesh.setMatrixAt(i, matrix);
        mesh.setColorAt(i, glazing ? tint.copy(color(c)).lerp(sky, .67) : color(c));
        rows[i] = row;
      }
      if (glazing) {
        const { room, pane } = instanceRooms(items.map(p => p[12]), items.map(p => p[13]));
        mesh.geometry.setAttribute("room", room);
        mesh.geometry.setAttribute("pane", pane);
      } else {
        mesh.userData.seatTrim = true;
      }
      mesh.name = glazing ? "Glazing" : light ? "Porch lanterns" : "House carpentry";
      mesh.castShadow = !glazing && !light;
      mesh.receiveShadow = true;
      // In Walk, terrain seating supplies the final bounds.
      if (!cellSize) mesh.computeBoundingSphere();
      group.add(mesh);
    }
  }
  return { trim, panes, lamps, footings, at, entry, flush };
}
