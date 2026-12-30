import test from "node:test";
import assert from "node:assert/strict";
import * as T from "three";
import tracks from "../walk/streetside-life.json" with { type: "json" };
import { blinkAt, posePedestrian, poseWalker } from "./walker-gait.mjs";
import { streetFigure } from "./streetside-figure.mjs";
import { streetPose, streetsideLife } from "./streetside-life.mjs";
import { defaultLook } from "./walker.mjs";
import { dispose } from "./dispose.js";

test("Street walkers keep their planted foot at the same point in world space through changes of detail", () => {
  for (const role of ["walk", "jog"]) for (const seed of [0, 13, 30]) {
    const pair = [true, false].map(detail => streetFigure(role, seed + 97, detail));
    const feet = [], previous = [];
    let planted = 0, floating = 0;
    for (const [i, limb] of pair[0].rig.limbs.entries()) {
      const place = limb.foot;
      limb.foot = (x, y, f, a) => {
        feet[i] = { y, f, a };
        place(x, y, f, a);
      };
    }
    for (let j = 0; j < 270; j++) {
      const travel = j * .04;
      for (const figure of pair) posePedestrian(figure, seed, role === "jog", travel);
      assert.deepEqual(pair[0].contacts, pair[1].contacts);
      const low = f => f.y - .237 * Math.cos(f.a) + (f.a > 0 ? -.24 : .59) * Math.sin(f.a);
      const clearance = Math.min(...feet.map(low));
      assert(clearance > -1e-6);
      if (clearance > .03) floating++;
      for (let i = 0; i < 2; i++) {
        const foot = feet[i], flat = Math.abs(foot.a) < 1e-7;
        const world = travel + pair[0].scale * foot.f;
        if (flat && previous[i] != null) {
          assert(Math.abs(world - previous[i]) < .0001);
          planted++;
        }
        previous[i] = flat ? world : null;
      }
    }
    assert(planted > 20);
    assert.equal(floating > 0, role === "jog");
    pair.forEach(f => f.geometry.dispose());
  }
});

test("A route turns and pauses without advancing a hidden stride", () => {
  for (const role of ["walk", "jog"]) {
    const index = tracks.routes.findIndex(t => t[1] === role);
    let p = streetPose(index, 0), rests = 0, turns = 0;
    for (let j = 1; j <= 7200; j++) {
      const q = streetPose(index, j / 12), advanced = q.travel - p.travel;
      assert(advanced >= -1e-8 && advanced < .83);
      assert(advanced + 1e-7 >= Math.hypot(q.x - p.x, q.y - p.y));
      if (!p.effort && !q.effort) {
        assert(Math.abs(advanced) < 1e-7);
        rests++;
        if (Math.abs(q.glance) > .25) turns++;
      }
      p = q;
    }
    assert(rests && turns);
  }
});

test("A hand leaves the pocket to swing or brace for a jump, keeping the other hand free", () => {
  const f = streetFigure("walk", 0, true, false, { ...defaultLook, top: "tee", belt: true });
  const pose = (pocket, effort, air = 0) => {
    poseWalker(f.rig, { pocket, speed: effort * 4.6, effort, cycle: .14, air, time: .8 });
    assert(f.grip.every(Number.isFinite));
    return f.geometry.attributes.position.array.slice();
  };
  const idle = pose(true, 0);
  assert.notDeepEqual(idle, pose(false, 0));
  assert.deepEqual(pose(true, 1), pose(false, 1));
  assert.deepEqual(pose(true, 0, 1), pose(false, 0, 1));
  assert.deepEqual(pose(true, 0), idle);
  f.geometry.dispose();
});

test("Crowds keep every slot and stay in two draws on a busy sidewalk", () => {
  for (const role of ["walk", "jog", "bike", "watch"]) for (let i = 97; i < 128; i++) {
    const { geometry: g } = streetFigure(role, i, false);
    assert(g.attributes.position.count <= (role === "bike" ? 1230 : 512));
    assert(g.index.count < g.attributes.position.count * 6);
    g.dispose();
  }
  for (const mobile of [true, false]) {
    const scene = new T.Scene(), life = streetsideLife(scene, mobile);
    const cam = new T.PerspectiveCamera(65, 1, .1, 500);
    const daily = {
      nearby(x, y, range, clock, visit) {
        for (let i = 0; i < 20; i++)
          visit({ x: 0, y: 12 + 2 * i, yaw: 0, role: "walk", travel: i * .7, effort: 1, fade: 1, resident: {} }, i);
      },
    };
    life.update(cam, 0, { daily });
    assert.equal(life.residents.length, mobile ? 6 : 12);
    assert.equal(life.group.children.length, 2);
    const [mesh, shadows] = life.group.children;
    assert.equal(shadows.count, life.residents.length);
    const g = mesh.geometry;
    assert(g.drawRange.count <= g.index.count && g.attributes.position.array.every(Number.isFinite));
    dispose(life.group);
  }
});

test("Eyelids close briefly, reopen without drift and leave the cheeks and clothes alone", () => {
  const openTimes = [0, 2, 3, 5, 7.2, 10, 11, 13];
  assert(openTimes.every(t => blinkAt(t) === 0 && blinkAt(t + 13) === 0));
  assert.equal(blinkAt(2.326), 1);
  assert(blinkAt(2.29) > .25 && blinkAt(2.29) < .95);
  const f = streetFigure("walk", 0, true, false, defaultLook);
  const pose = (blink) => {
    poseWalker(f.rig, { speed: 0, cycle: 0, effort: 0, blink });
    return f.geometry.attributes.position.array.slice();
  };
  const open = pose(0), shut = pose(1);
  let n = 0;
  for (let i = 0; i < open.length; i += 3) {
    if (open[i+1] === shut[i+1] && open[i+2] === shut[i+2]) continue;
    assert.equal(open[i], shut[i]);
    assert(Math.abs(Math.abs(open[i] - .033) - .106) < .052);
    assert(open[i+1] > 5.02 && open[i+1] < 5.17);
    n++;
  }
  assert(n > 110);
  pose(.35);
  assert.deepEqual(pose(0), open);
  f.geometry.dispose();
});
