import test from "node:test";
import assert from "node:assert/strict";
import * as T from "three";
import { hacks, linkedHack } from "./dome-stories.mjs";
import { galleryView, mountGallery } from "./dome-gallery.mjs";
import { mountCruiser } from "./dome-hack.mjs";

test("every indexed story links to its own archive and has a stable share link", () => {
  assert.equal(hacks.length, 40);
  assert.equal(new Set(hacks.map((h) => h.id)).size, hacks.length);
  let year = 0;
  for (const h of hacks) {
    assert.ok(h.story.length > 50 && h.title.length > 2, h.id);
    assert.match(h.source, /^https:\/\/hacks\.mit\.edu\/Hacks\/by_year\/\d{4}\/\w+\/$/);
    assert.match(h.date, /\d{4}$/);
    assert.ok(+h.date.slice(-4) >= year);
    year = +h.date.slice(-4);
    for (const camera of ["wide", "court", "cruiser"])
      assert.equal(linkedHack("#dome~roof~" + camera + "~hack=" + h.id), h);
  }
  for (const hash of ["#dome~roof", "#dome~roof~cruiser", "#dome~roof~hack=constructor", "#dome~roof~hack=unknown"])
    assert.equal(linkedHack(hash), undefined);
});

test("each choice adds finite geometry on the seated crown and releases it when replaced", () => {
  const court = new T.Mesh(new T.BoxGeometry(14, 20, 14));
  court.geometry.translate(0, 174, 0);
  court.geometry.computeBoundingBox();
  for (const { id } of hacks) {
    const model = id === "cruiser" ? mountCruiser(court) : mountGallery(court, id);
    assert.equal(model.group.position.y, 184, id);
    assert.equal(court.children.length, 1, id);
    let meshes = 0,
      disposed = 0;
    model.group.traverse((o) => {
      if (!o.isMesh) return;
      meshes++;
      assert.ok(o.geometry.attributes.position.array.every(Number.isFinite), id);
      o.geometry.addEventListener("dispose", () => disposed++);
    });
    assert.ok(meshes > 0 && meshes < 32, id + " meshes " + meshes);
    const camera = galleryView(id);
    for (const v of Object.values(camera)) assert.ok(Number.isFinite(v), id);
    assert.ok(camera.range >= 14 && camera.range < 610, id);
    model.animate?.(12);
    const bounds = new T.Box3().setFromObject(model.group);
    assert.ok(!bounds.isEmpty() && bounds.min.y > 0 && bounds.max.y < 230, id);
    if (id === "cruiser") model.group.removeFromParent();
    else {
      model.dispose();
      assert.equal(disposed, meshes, id);
    }
    assert.equal(court.children.length, 0, id);
  }
});
