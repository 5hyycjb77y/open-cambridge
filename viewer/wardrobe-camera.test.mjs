import test from "node:test";
import assert from "node:assert/strict";
import * as T from "three";
import { streetFigure } from "./streetside-figure.mjs";
import { defaultLook } from "./walker.mjs";
import { poseWalker } from "./walker-gait.mjs";
import { frameWardrobe, wardrobeGaze } from "./wardrobe-camera.mjs";

test("Face, hair and shoes stay between the wardrobe, header and controls", () => {
  const p = new T.Vector3(), floor = 16;
  for (const look of [{ ...defaultLook, body: "man", build: "broad", hair: "curly" }, { ...defaultLook, body: "woman", hair: "bun" }, { ...defaultLook, hat: "cap" }]) {
    const { rig, geometry, scale } = streetFigure("walk", 0, true, false, look);
    for (const [width, height, right] of [[1280, 720, 320], [390, 844, 0], [844, 390, 310], [360, 640, 0]]) {
      const panel = right ? { width: right - 10, right, top: 92 } : { width: width - 20, top: height * .58 - 84 };
      const cam = new T.PerspectiveCamera(width < 640 ? 73 : 66, width / height, .12, 2000);
      for (const portrait of [false, true]) for (const yaw of [Math.PI + .45, 0, -Math.PI / 2]) {
        const range = 8.5;
        poseWalker(rig, { speed: 0, cycle: 0, effort: 0, head: wardrobeGaze(0, yaw) });
        cam.position.set(-Math.sin(yaw) * range, floor + 1.4, Math.cos(yaw) * range);
        frameWardrobe(cam, { width, height, panel, floor, scale, yaw, range, pitch: 0, portrait });
        cam.updateMatrixWorld();
        const points = geometry.attributes.position;
        let top = Infinity, bottom = 0, left = Infinity, edge = 0;
        for (let i = 0; i < points.count; i++) {
          p.fromBufferAttribute(points, i);
          if (portrait && p.y < 4.5) continue;
          p.multiplyScalar(scale);
          p.y += floor;
          p.project(cam);
          const x = (.5 + .5 * p.x) * width, y = (.5 - .5 * p.y) * height;
          top = Math.min(top, y);
          bottom = Math.max(bottom, y);
          left = Math.min(left, x);
          edge = Math.max(edge, x);
        }
        assert(left > right && edge < width);
        assert(top > (width > 1050 ? 70 : 100), `${width}x${height}: hair at ${top}`);
        assert(bottom < (right ? height - 72 : panel.top), `${width}x${height}: bottom at ${bottom}`);
        assert(bottom - top > (right ? height - 218 : panel.top - 114) * (portrait ? .45 : .75), JSON.stringify({portrait,look:look.hair,width,height,top,bottom}));
      }
    }
    geometry.dispose();
  }
});

test("The wardrobe glance follows the camera from the front and releases at a profile", () => {
  for (const heading of [0, 1, -1, Math.PI]) {
    assert(wardrobeGaze(heading, heading + Math.PI + .45) < -.2);
    assert(wardrobeGaze(heading, heading + Math.PI - .45) > .2);
    for (const side of [0, Math.PI * .5, -Math.PI * .5, Math.PI])
      assert(Math.abs(wardrobeGaze(heading, heading + side)) < .0001);
  }
});
