import test from "node:test";
import assert from "node:assert/strict";
import * as T from "three";
import { trimCells, trimShapes, boundTrim } from "./trim-cells.mjs";

test("trim cells keep negative coordinates and cell boundaries distinct", () => {
  const split = trimCells(10);
  for (const [x,y] of [[-10,-1],[-.01,-.01],[0,-.01],[0,0],[10,0],[0,10]]) split.at(x,y).push(x);
  assert.deepEqual([...split.lists()], [[-10, -.01],[0],[0],[10],[0]]);
  const single = trimCells();
  assert.equal(single.at(-20, 10), single.at(20, -10));
});

test("a seated trim cell contains every transformed vertex, including pitch, shear and off-center profiles", () => {
  const geometry = new T.BoxGeometry().translate(0, .25, -.15);
  const mesh = new T.InstancedMesh(geometry, new T.MeshBasicMaterial(), 5);
  const transforms = [
    new T.Matrix4().makeRotationY(.45).scale(new T.Vector3(123, .01, .3)).setPosition(8383, 5, -1626),
    new T.Matrix4().makeRotationX(2.75).scale(new T.Vector3(-1, 3, .2)).setPosition(8385, 22, -1658),
    new T.Matrix4().makeShear(.2, 4, .5, 7, .25, 1).setPosition(8397, 16, -1610),
    new T.Matrix4().makeScale(0, 0, 0).setPosition(8400, 13, -1611),
    new T.Matrix4().makeScale(4, 10, 21).setPosition(8421, 26, -1652),
  ];
  transforms.forEach((m,i) => mesh.setMatrixAt(i,m));
  const matrix = new T.Matrix4(), p = new T.Vector3(), positions = geometry.attributes.position;
  mesh.computeBoundingSphere();
  const oldRadius = mesh.boundingSphere.radius;
  const verify = () => {
    const sphere = boundTrim(mesh);
    assert.equal(mesh.boundingSphere, sphere);
    for (let i=0; i<mesh.count; i++) {
      mesh.getMatrixAt(i, matrix);
      for (let j=0; j<positions.count; j++)
        assert.ok(sphere.containsPoint(p.fromBufferAttribute(positions,j).applyMatrix4(matrix)));
    }
  };
  verify();
  assert.ok(mesh.boundingSphere.radius < oldRadius);
  mesh.setMatrixAt(0, transforms[0].setPosition(-11000, -12, 5000));
  verify();
  mesh.count = 0;
  assert.ok(boundTrim(mesh).isEmpty());
  mesh.dispose();
  geometry.dispose();
  mesh.material.dispose();
});

test("trim shares only the immutable buffers of one shape in one block", () => {
  const shape = trimShapes(), box = () => new T.BoxGeometry();
  const a = shape("box", box), b = shape("box", box);
  a.setAttribute("wallBase", new T.InstancedBufferAttribute(new Float32Array([4,5]), 1));
  const c = shape("box", box), other = shape("profile", box), fresh = trimShapes()("box", box);
  for (const mesh of [b, c]) {
    assert.notEqual(mesh, a);
    assert.equal(mesh.index, a.index);
    assert.equal(mesh.attributes.position, a.attributes.position);
    assert.equal(mesh.getAttribute("wallBase"), undefined);
  }
  for (const mesh of [other, fresh]) {
    assert.notEqual(mesh.index, a.index);
    assert.notEqual(mesh.attributes.position, a.attributes.position);
  }
  for (const mesh of [a,b,c,other,fresh]) mesh.dispose();
});
