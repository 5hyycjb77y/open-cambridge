// contact(T, group, patches, options?) - group contact shadows as ONE InstancedMesh.
// patches: [[x, y, z, width, depth, yaw, opacity], ...] in metres, Y up; y is the ground height
// under the patch, yaw is radians about +Y (Three.js rotation.y), opacity 0..1.
// One draw call, transparent, depthWrite off, smooth radial falloff generated in code.
// Shadows share one tint, so normal alpha blending is order independent between them:
// no per-frame sorting is needed. No imports (T is the THREE namespace).
export function contact(T, group, patches, options) {
  var o = Object.assign({ tint: 0x10141a, lift: 0.012, mobile: false, maxInstances: 0, limitOverlap: true, fog: true, renderOrder: -1 }, options || {});
  var texSize = o.mobile ? 32 : 64;
  var cap = o.maxInstances > 0 ? o.maxInstances : (o.mobile ? 128 : 1024);

  // smooth radial alpha: 1 at the centre to 0 at the edge (smoothstep), power-of-two with mipmaps
  var data = new Uint8Array(texSize * texSize * 4);
  for (var j = 0; j < texSize; j++) for (var i = 0; i < texSize; i++) {
    var dx = (i + 0.5) / texSize * 2 - 1, dz = (j + 0.5) / texSize * 2 - 1;
    var t = Math.max(0, 1 - Math.sqrt(dx * dx + dz * dz)), a = t * t * (3 - 2 * t);
    var k = (j * texSize + i) * 4; data[k] = data[k + 1] = data[k + 2] = 255; data[k + 3] = Math.round(a * 255);
  }
  var tex = new T.DataTexture(data, texSize, texSize, T.RGBAFormat);
  tex.generateMipmaps = true; tex.minFilter = T.LinearMipmapLinearFilter; tex.magFilter = T.LinearFilter;
  tex.needsUpdate = true;

  var geo = new T.PlaneGeometry(1, 1);
  geo.rotateX(-Math.PI / 2);                       // lie flat, facing +Y
  var mat = new T.MeshBasicMaterial({ color: o.tint, map: tex, transparent: true, depthWrite: false, depthTest: true, fog: o.fog,
    polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1 });
  mat.onBeforeCompile = function (sh) {
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', '#include <common>\nattribute float instanceOpacity;\nvarying float vShadowOpacity;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvShadowOpacity = instanceOpacity;');
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', '#include <common>\nvarying float vShadowOpacity;')
      .replace('#include <alphamap_fragment>', '#include <alphamap_fragment>\ndiffuseColor.a *= vShadowOpacity;');
  };
  mat.customProgramCacheKey = function () { return 'contactShadow/v1'; };

  var mesh = null, opacity = null, m4 = new T.Matrix4(), q = new T.Quaternion(), pos = new T.Vector3(), scl = new T.Vector3(), up = new T.Vector3(0, 1, 0);

  function valid(p) { return p && p.length >= 7 && p.slice(0, 7).every(function (v) { return Number.isFinite(+v); }) && +p[3] > 0 && +p[4] > 0 && +p[6] > 0.004; }

  // Overlap control: patches that overlap darken multiplicatively. With limitOverlap, each
  // patch's opacity is scaled so a cluster of n overlapping patches reaches about the darkness
  // of its strongest member instead of n times it. O(n^2) once per set(), fine for a few hundred.
  function overlapScale(list) {
    var f = list.map(function () { return 1; });
    if (!o.limitOverlap) return f;
    for (var a = 0; a < list.length; a++) {
      var A = list[a], ra = 0.5 * Math.max(A[3], A[4]), share = 0;
      for (var b = 0; b < list.length; b++) {
        if (a === b) continue;
        var B = list[b], rb = 0.5 * Math.max(B[3], B[4]);
        var d = Math.hypot(A[0] - B[0], A[2] - B[2]);
        if (d < ra + rb && Math.abs(A[1] - B[1]) < 0.5) share += 1 - d / (ra + rb);   // 1 = coincident, 0 = touching
      }
      f[a] = 1 / (1 + share);
    }
    return f;
  }

  function build(n) {
    if (mesh) { group.remove(mesh); mesh.dispose(); }
    var capacity = Math.max(1, n);
    mesh = new T.InstancedMesh(geo, mat, capacity);
    opacity = new T.InstancedBufferAttribute(new Float32Array(capacity), 1);
    opacity.setUsage(T.DynamicDrawUsage); mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);
    geo.setAttribute('instanceOpacity', opacity);
    mesh.renderOrder = o.renderOrder; mesh.castShadow = false; mesh.receiveShadow = false;
    group.add(mesh);
  }

  function set(list) {
    var rows = (list || []).filter(valid).map(function (p) { return p.slice(0, 7).map(Number); });
    if (rows.length > cap) {                       // keep the most visible: opacity x area
      rows.sort(function (a, b) { return b[6] * b[3] * b[4] - a[6] * a[3] * a[4]; });
      rows.length = cap;
    }
    if (!mesh || rows.length > mesh.instanceMatrix.count) build(rows.length);
    var f = overlapScale(rows);
    for (var i = 0; i < rows.length; i++) {
      var p = rows[i];
      pos.set(p[0], p[1] + o.lift, p[2]); q.setFromAxisAngle(up, p[5]); scl.set(p[3], 1, p[4]);
      mesh.setMatrixAt(i, m4.compose(pos, q, scl));
      opacity.setX(i, Math.min(1, Math.max(0, p[6])) * f[i]);
    }
    mesh.count = rows.length;
    mesh.instanceMatrix.needsUpdate = true; opacity.needsUpdate = true;
    mesh.visible = rows.length > 0;
    if (mesh.computeBoundingSphere) mesh.computeBoundingSphere();
    return rows.length;
  }

  set(patches);
  return {
    get mesh() { return mesh; }, texture: tex, material: mat,
    set: set,
    dispose: function () { if (mesh) { group.remove(mesh); mesh.dispose(); } geo.dispose(); mat.dispose(); tex.dispose(); mesh = null; }
  };
}
