import { Matrix4, Vector3, ShaderChunk } from "three";

// Keep a full stride of overlap. Even a walker at the edge of the current
// block should still see projecting windows and entrances across the street.
export const stride = 155;
export const walkDetail = {
  overlap: stride,
  windowBlend: true,
  trimCell: 135,
  facadeCell: 205,
  entry: stride + 294,
  windows: stride + 290,
  // Keep openings, shutters and gable windows together. Mouldings can
  // step down independently without changing the shape of an opening.
  residential: stride + 270,
  shop: stride + 180,
  trim: stride + 180,
  // The large-building and decorative passes have their own distance
  // checks. Include overlap there, too, so a new anchor cannot replace
  // a storefront or switch the sash at the curb.
  apartments: stride + 290,
  commercial: stride + 290,
  finish: stride + 180,
  // Extend the far edge for a few already cached, painted silhouettes.
  // inBlock still controls which meshes are loaded and drawn.
  district: 1000 + stride + 55,
  avenue: stride + 655,
  skyline: stride + 2200,
};
export const avenueRange = 545;

// Separate the camera's atmosphere from the anchor used to load geometry.
// Finish the blend before an approaching or receding corridor can unload.
export function corridorWeight(distance) {
  const t = Math.min(1, Math.max(0, (distance - 90) / 210));
  return 1 - t * t * (3 - 2 * t);
}
export function streetDensity(base, distance, spring) {
  const corridor = spring ? .00094 : .00056;
  const neighborhood = Math.min(base, .0026);
  return corridor + (neighborhood - corridor) * (1 - corridorWeight(distance));
}

// Quantize the shadow camera in world space. A block swap at a stationary
// eye should not also move the sun's depth map by half a block.
export function shadowTile(x, y) {
  return [Math.round(x / 112) * 112, Math.round(y / 112) * 112];
}

// Moving the directional light by a fraction of a shadow texel resamples
// every leaf and window edge. Align the map in the light's own axes after
// the ground elevation has been applied. Move the target by the same amount
// to keep the sunlight direction and shadow coverage unchanged.
export function snapShadow(sun) {
  const { position, target, shadow: { camera, mapSize } } = sun;
  // A close sun clips the tops of tall buildings and can expose a bright
  // strip across the street as the map scrolls. Back up along the ray.
  position.sub(target.position).setLength(660).add(target.position);
  const axes = new Matrix4().lookAt(position, target.position, camera.up);
  const axis = new Vector3();
  const texels = [(camera.right - camera.left) / mapSize.x, (camera.top - camera.bottom) / mapSize.y];
  for (const [i, step] of texels.entries()) {
    axis.setFromMatrixColumn(axes, i);
    const offset = position.dot(axis);
    const shift = Math.round(offset / step) * step - offset;
    position.addScaledVector(axis, shift);
    target.position.addScaledVector(axis, shift);
  }
}

// The orthographic shadow camera has a hard edge. Ease out the distant
// street shadow before that edge can cross the view on a camera update.
// Keep the roof view, utility layers and other Three viewers independent.
export const shadowFade = { value: true };
const softened = new WeakSet();
const shadowGLSL = "uniform bool walkShadows;\n" + ShaderChunk.shadowmap_pars_fragment.replace(
  "shadowCoord.xyz /= shadowCoord.w;", `
  if (walkShadows) {
    float ft = length(vViewPosition);
    if (ft > 150.) return 1.;
    shadowIntensity *= 1.-smoothstep(80.,150.,ft);
  }
  shadowCoord.xyz /= shadowCoord.w;`);
export function streetShadows(group) {
  group.traverse(mesh => {
    const mat = mesh.material;
    if (!mesh.receiveShadow || !mat || softened.has(mat) ||
        !(mat.isMeshLambertMaterial || mat.isMeshStandardMaterial || mat.isMeshPhongMaterial)) return;
    softened.add(mat);
    const previous = mat.onBeforeCompile, key = mat.customProgramCacheKey();
    mat.customProgramCacheKey = () => key + "-street-shadow";
    mat.onBeforeCompile = (shader, renderer) => {
      previous.call(mat, shader, renderer);
      shader.uniforms.walkShadows = shadowFade;
      shader.fragmentShader = shader.fragmentShader.replace("#include <shadowmap_pars_fragment>", shadowGLSL);
    };
  });
}

// The active block covers a full stride plus overlap. A distant transit
// report can land well outside it. Hold the last frame while assembling
// that destination, but do not restart the job for every small GPS change.
export function outsideOverlap([x, y], center, reach = 2 * stride) {
  return Math.hypot(x - center[0], y - center[1]) > reach;
}
// A sprinting bike or a drone outruns a block while it builds. Finish that one
// and then catch up. Starting again each time would never publish any.
export const ridingReach = 8 * stride;
// Aim the next block where they will be when it is ready, within the detail
// that the current one already shows.
export function aimAhead([x, y], [vx, vy], seconds) {
  const pace = Math.hypot(vx, vy), lead = Math.min(2 * stride, pace * seconds);
  return pace ? [x + vx / pace * lead, y + vy / pace * lead] : [x, y];
}
export function needsBlock(point, anchor, pending, reach) {
  if (pending) return outsideOverlap(point, pending, reach);
  return Math.hypot(point[0] - anchor[0], point[1] - anchor[1]) >= stride;
}

// How far the simple city reaches from the street, in feet, and the haze that goes with it.
// Night, rain and live weather keep their own haze. Low sun keeps a little more of it.
export const farReach = (phone) => phone ? 3000 : 6500;
const CLEAR = { day: 1, springAfterRain: 1, autumn: 1, morning: 1.35, golden: 1.35 };
export function farDensity(base, light, phone, open = 1) {
  if (!CLEAR[light]) return base;
  // Keep the full reach along the river and main corridors. On side
  // streets soften the handoff from survey models to simple shells,
  // still letting more light through than the old .0026 neighborhood fog.
  const street = Math.min(base, .0021);
  const horizon = Math.min(base, (phone ? .0006 : .00036) * CLEAR[light]);
  return horizon + (street - horizon) * (1 - open);
}
