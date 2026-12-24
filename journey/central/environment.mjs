// trees(T, group, points, options?) - modern urban street trees for three.js (drop-in replacement).
// T: the THREE namespace. points: [[x, z, crownRadius], ...] in metres. Y up, ground y = 0.
// Trunk bases stay exactly on (x, 0, z) and contact shadows are unchanged from the previous
// version. Adds irregular forked branching, leaf masses on the branch tips, sunlit crown rims
// and darker undersides. Still 3 meshes = 3 draw calls. options.lite lowers detail for phones.
function trees(T, group, points, options) {
  var o = Object.assign({ sun: [0.45, 1.0, 0.3], seed: 1, leaf: 0x4f7a3a, bark: 0x5a4a3c, shadowOpacity: 0.45, lite: false, debug: false }, options || {});
  var sun = new T.Vector3(o.sun[0], o.sun[1], o.sun[2]).normalize();
  var leafBase = new T.Color(o.leaf), barkBase = new T.Color(o.bark);
  var SIDES = o.lite ? 5 : 6, DETAIL = o.lite ? 1 : 2;

  function rng(a) { var s = a >>> 0; return function () { s = (s + 0x6d2b79f5) >>> 0; var t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  function hash3(x, y, z) { var h = Math.sin(x * 12.9898 + y * 78.233 + z * 37.719) * 43758.5453; return h - Math.floor(h); }

  var tp = [], tn = [], tc = [], cp = [], cn = [], cc = [], sp = [], su = [];
  var m = new T.Matrix4(), q = new T.Quaternion(), v = new T.Vector3(), nrm = new T.Vector3();
  var up = new T.Vector3(0, 1, 0), one = new T.Vector3(1, 1, 1);
  var debugLimbs = o.debug ? [] : null;

  function pushGeom(geo, mat, P, N, C, colorFn) {
    var g = geo.index ? geo.toNonIndexed() : geo;
    g.applyMatrix4(mat); g.computeVertexNormals();
    var pa = g.attributes.position, na = g.attributes.normal, col = new T.Color();
    for (var i = 0; i < pa.count; i++) {
      v.fromBufferAttribute(pa, i); nrm.fromBufferAttribute(na, i);
      P.push(v.x, v.y, v.z); N.push(nrm.x, nrm.y, nrm.z);
      colorFn(v, nrm, col, i); C.push(col.r, col.g, col.b);
    }
    if (g !== geo) g.dispose(); geo.dispose();
  }

  function limb(a, b, r0, r1, colorFn, tree, parent) {
    var dir = b.clone().sub(a), len = dir.length();
    var geo = new T.CylinderGeometry(r1, r0, len, SIDES, 1, true);
    q.setFromUnitVectors(up, dir.normalize());
    m.compose(a.clone().add(b).multiplyScalar(0.5), q, one);
    pushGeom(geo, m, tp, tn, tc, colorFn);
    if (debugLimbs) debugLimbs.push({ tree: tree, a: a.clone(), b: b.clone(), r0: r0, r1: r1, parent: parent });
    return debugLimbs ? debugLimbs.length - 1 : -1;
  }
  // a limb with one bend: returns the end point; children start on its second segment
  function bent(a, dirAz, dirEl, len, r0, r1, rnd, colorFn, tree, parent) {
    var mid = new T.Vector3(Math.cos(dirAz) * Math.cos(dirEl), Math.sin(dirEl), Math.sin(dirAz) * Math.cos(dirEl)).multiplyScalar(len * 0.5).add(a);
    var az2 = dirAz + (rnd() - 0.5) * 0.9, el2 = Math.min(1.35, dirEl + (rnd() - 0.3) * 0.5);
    var end = new T.Vector3(Math.cos(az2) * Math.cos(el2), Math.sin(el2), Math.sin(az2) * Math.cos(el2)).multiplyScalar(len * 0.5).add(mid);
    var rm = (r0 + r1) / 2;
    var id1 = limb(a, mid, r0, rm, colorFn, tree, parent);
    var id2 = limb(mid, end, rm, r1, colorFn, tree, id1);
    return { mid: mid, end: end, id: id2, rm: rm };
  }

  for (var i = 0; i < points.length; i++) {
    var px = +points[i][0], pz = +points[i][1], R = Math.max(0.5, +points[i][2] || 2);
    var r = rng((o.seed * 2654435761) ^ Math.imul(i + 1, 40503) ^ Math.floor(px * 73 + pz * 151));
    var trunkH = 1.8 + R * (0.55 + r() * 0.3);
    var trunkR = 0.08 + R * 0.035;
    var lean = r() * Math.PI * 2, leanAmt = R * (0.06 + r() * 0.12);
    var top = new T.Vector3(px + Math.cos(lean) * leanAmt, trunkH, pz + Math.sin(lean) * leanAmt);
    var bark = barkBase.clone().offsetHSL(0, 0, (r() - 0.5) * 0.06);
    var barkFn = (function (bc) { return function (p, n, c) { var s = 0.62 + 0.38 * Math.max(n.dot(sun), 0) - 0.1 * Math.max(-n.y, 0); c.copy(bc).multiplyScalar(s); }; })(bark);
    var tilt = Math.atan2(leanAmt, trunkH);
    var trunkId = limb(new T.Vector3(px, trunkR * Math.sin(tilt), pz), top, trunkR, trunkR * 0.8, barkFn, i, -1);

    // irregular forks: 2-4 scaffold limbs leave the upper trunk at uneven heights and angles,
    // each with 1-2 bent secondary branches; leaf masses sit on the branch tips
    var leaf = leafBase.clone().offsetHSL((r() - 0.5) * 0.04, (r() - 0.5) * 0.1, (r() - 0.5) * 0.06);
    var cx = top.x, cy = trunkH + R * 0.62, cz = top.z;
    var tips = [];
    var scaffolds = 2 + Math.floor(r() * (o.lite ? 2 : 3));
    var az0 = r() * Math.PI * 2;
    for (var s = 0; s < scaffolds; s++) {
      var t = 0.78 + r() * 0.22;                                // start on the trunk's upper fifth
      var start = new T.Vector3(px, 0, pz).lerp(top, t);
      var az = az0 + (s / scaffolds) * Math.PI * 2 + (r() - 0.5) * 1.1;
      var sc = bent(start, az, 0.55 + r() * 0.5, R * (0.45 + r() * 0.3), trunkR * (0.5 + r() * 0.15), trunkR * 0.3, r, barkFn, i, trunkId);
      tips.push([sc.end, 0.42 + r() * 0.12, DETAIL]);
      var subs = 1 + (o.lite ? 0 : Math.floor(r() * 2));
      for (var u = 0; u < subs; u++) {
        var st = sc.mid.clone().lerp(sc.end, 0.3 + r() * 0.5);  // on the scaffold's second segment
        var sb = bent(st, az + (r() < 0.5 ? -1 : 1) * (0.5 + r() * 0.6), 0.35 + r() * 0.6, R * (0.3 + r() * 0.25), trunkR * 0.26, trunkR * 0.12, r, barkFn, i, sc.id);
        tips.push([sb.end, 0.32 + r() * 0.12, Math.max(1, DETAIL - 1)]);   // smaller masses, coarser mesh
      }
    }
    cy = 0; for (var k0 = 0; k0 < tips.length; k0++) cy += tips[k0][0].y; cy = cy / tips.length + R * 0.1;
    cx = 0; cz = 0; for (var k1 = 0; k1 < tips.length; k1++) { cx += tips[k1][0].x; cz += tips[k1][0].z; } cx /= tips.length; cz /= tips.length;
    // one crown cap mass over the centre so the top is closed
    tips.push([new T.Vector3(cx, cy + R * 0.32, cz), 0.5, DETAIL]);

    for (var k = 0; k < tips.length; k++) {
      var tip = tips[k][0], br = R * tips[k][1], sy = 0.68 + r() * 0.2;
      var geo = new T.IcosahedronGeometry(1, tips[k][2]);
      var pa = geo.attributes.position, j0 = 1000 * i + 17 * k;
      for (var j = 0; j < pa.count; j++) {
        v.fromBufferAttribute(pa, j);
        var d = 0.8 + 0.4 * hash3(Math.round(v.x * 50) + j0, Math.round(v.y * 50), Math.round(v.z * 50));
        pa.setXYZ(j, v.x * d, v.y * d * sy, v.z * d);
      }
      m.compose(tip.clone().add(new T.Vector3(0, br * 0.25, 0)), q.setFromAxisAngle(up, r() * Math.PI), new T.Vector3(br, br, br));
      (function (CX, CY, CZ, RR, LC) {
        pushGeom(geo, m, cp, cn, cc, function (p, n, c) {
          var dx = p.x - CX, dy = (p.y - CY) * 1.25, dz = p.z - CZ;
          var rl = Math.sqrt(dx * dx + dy * dy + dz * dz) || 1;
          var rim = Math.max(0, Math.min(1, (rl / RR - 0.35) / 0.75));       // 0 core .. 1 outer shell
          var lx = 0.6 * dx / rl + 0.4 * n.x, ly = 0.6 * dy / rl + 0.4 * n.y, lz = 0.6 * dz / rl + 0.4 * n.z;
          var ll = Math.sqrt(lx * lx + ly * ly + lz * lz) || 1;
          var lit = Math.max((lx * sun.x + ly * sun.y + lz * sun.z) / ll, 0);
          var below = Math.max(0, Math.min(1, -(p.y - CY) / (RR * 0.8)));    // 0 at crown middle .. 1 at its base
          var under = Math.max(0, -ly / ll) * (0.5 + 0.5 * below);            // downward-facing, low surfaces
          var sh = (0.4 + 0.34 * rim + 0.5 * lit * rim) * (1 - 0.45 * under);
          c.copy(LC).multiplyScalar(sh);
          c.offsetHSL(0.02 * lit * rim, 0, 0.03 * lit * rim * rim);          // warm, light sun rim
        });
      })(cx, cy, cz, R, leaf);
    }
    // contact shadow quad, unchanged from the previous version
    var sr = R * 1.15, sx = px - sun.x / sun.y * 0.25 * R, sz = pz - sun.z / sun.y * 0.25 * R;
    var y0 = 0.012;
    sp.push(sx - sr, y0, sz - sr, sx - sr, y0, sz + sr, sx + sr, y0, sz + sr, sx - sr, y0, sz - sr, sx + sr, y0, sz + sr, sx + sr, y0, sz - sr);
    su.push(0, 0, 0, 1, 1, 1, 0, 0, 1, 1, 1, 0);
  }

  function mesh(P, N, C, mat) {
    var g = new T.BufferGeometry();
    g.setAttribute('position', new T.Float32BufferAttribute(P, 3));
    if (N) g.setAttribute('normal', new T.Float32BufferAttribute(N, 3));
    if (C) g.setAttribute('color', new T.Float32BufferAttribute(C, 3));
    g.computeBoundingSphere();
    var me = new T.Mesh(g, mat); group.add(me); return me;
  }
  var trunks = mesh(tp, tn, tc, new T.MeshLambertMaterial({ vertexColors: true }));
  var crowns = mesh(cp, cn, cc, new T.MeshLambertMaterial({ vertexColors: true, flatShading: true }));
  trunks.castShadow = crowns.castShadow = true;

  var S = 64, data = new Uint8Array(S * S * 4);
  for (var y = 0; y < S; y++) for (var x = 0; x < S; x++) {
    var dd = Math.hypot((x + 0.5) / S - 0.5, (y + 0.5) / S - 0.5) * 2, a = Math.max(0, 1 - dd); a = a * a * (3 - 2 * a);
    var idx = (y * S + x) * 4; data[idx] = data[idx + 1] = data[idx + 2] = 0; data[idx + 3] = Math.round(a * 255);
  }
  var tex = new T.DataTexture(data, S, S, T.RGBAFormat); tex.needsUpdate = true;
  var sg = new T.BufferGeometry();
  sg.setAttribute('position', new T.Float32BufferAttribute(sp, 3));
  sg.setAttribute('uv', new T.Float32BufferAttribute(su, 2));
  sg.computeBoundingSphere();
  var shadows = new T.Mesh(sg, new T.MeshBasicMaterial({ map: tex, transparent: true, opacity: o.shadowOpacity, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1 }));
  shadows.renderOrder = -1; group.add(shadows);

  return {
    trunks: trunks, crowns: crowns, shadows: shadows, count: points.length, drawCalls: 3, limbs: debugLimbs,
    dispose: function () {
      [trunks, crowns, shadows].forEach(function (x) { group.remove(x); x.geometry.dispose(); x.material.dispose(); });
      tex.dispose();
    }
  };
}

function addSky(T, scene, opts) {
  // Daylight sky dome, radius 300 m, Y up. One mesh, one draw call, no textures.
  // opts: { lite: bool (mobile), seed: number, camera: Camera (dome follows it) }
  opts = opts || {};
  var lite = !!opts.lite;
  var uniforms = {
    uSun:  { value: new T.Vector3(-44, 58, 36).normalize() },
    uHigh: { value: new T.Color(0x6f9fd8) },
    uMid:  { value: new T.Color(0xb9d2ea) },
    uFog:  { value: new T.Color(0xf8e7cd) },
    uSeed: { value: typeof opts.seed === 'number' ? opts.seed : 7.0 }
  };
  var vert = [
    'varying vec3 vDir;',
    'void main(){',
    '  vDir = position;',
    '  vec4 p = projectionMatrix * modelViewMatrix * vec4(position, 1.0);',
    '  gl_Position = p.xyww;',
    '}'].join('\n');
  var frag = [
    lite ? '#define OC_LITE 1' : '',
    'uniform vec3 uSun; uniform vec3 uHigh; uniform vec3 uMid; uniform vec3 uFog; uniform float uSeed;',
    'varying vec3 vDir;',
    'float h12(vec2 p){vec3 q=fract(vec3(p.xyx)*0.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}',
    'float vn(vec2 p){vec2 i=floor(p);vec2 f=fract(p);vec2 u=f*f*(3.0-2.0*f);',
    ' return mix(mix(h12(i),h12(i+vec2(1.0,0.0)),u.x),mix(h12(i+vec2(0.0,1.0)),h12(i+vec2(1.0,1.0)),u.x),u.y);}',
    'float fbm(vec2 p){float v=0.5*vn(p);p=mat2(1.6,1.2,-1.2,1.6)*p;v+=0.25*vn(p);',
    '#ifndef OC_LITE',
    ' p=mat2(1.6,1.2,-1.2,1.6)*p;v+=0.125*vn(p);p=mat2(1.6,1.2,-1.2,1.6)*p;v+=0.0625*vn(p);return v/0.9375;',
    '#else',
    ' return v/0.75;',
    '#endif',
    '}',
    'void main(){',
    '  vec3 d=normalize(vDir); vec3 s=normalize(uSun); float h=d.y; float mu=max(dot(d,s),0.0);',
    '  vec3 sky=mix(uMid,uHigh,pow(clamp(h,0.0,1.0),0.6));',
    '  sky+=vec3(1.0,0.93,0.82)*(pow(mu,6.0)*0.18+pow(mu,48.0)*0.35);',
    '  vec2 uv=d.xz/(max(h,0.0)+0.15)+vec2(uSeed*3.17,uSeed*1.91);',
    '  float up=smoothstep(0.03,0.22,h);',
    '  float cu=fbm(uv*0.55);',
    '  float cov=smoothstep(0.43,0.66,cu);',
    '  float wi=fbm(uv*vec2(0.9,2.6)+vec2(11.0,-4.0));',
    '  float wsp=smoothstep(0.50,0.72,wi)*0.45;',
    '#ifndef OC_LITE',
    '  float sh=fbm(uv*0.55+s.xz*0.18);',
    '  float lit=clamp(0.62+(cu-sh)*3.0,0.35,1.0);',
    '#else',
    '  float lit=0.8;',
    '#endif',
    '  vec3 cloudCol=mix(vec3(0.70,0.73,0.78),vec3(1.0,0.97,0.92),lit)+vec3(1.0,0.9,0.75)*pow(mu,5.0)*0.25*(1.0-cov);',
    '  float c=clamp(cov+wsp*(1.0-cov),0.0,1.0)*up;',
    '  vec3 col=mix(sky,cloudCol,c*0.92);',
    '  float hz=1.0-smoothstep(0.0,0.28,h);',
    '  col=mix(col,uFog,hz*hz*(3.0-2.0*hz));',
    '  gl_FragColor=vec4(col,1.0);',
    '  #include <tonemapping_fragment>',
    '  #include <colorspace_fragment>',
    '}'].join('\n');
  var mat = new T.ShaderMaterial({ uniforms: uniforms, vertexShader: vert, fragmentShader: frag,
    side: T.BackSide, depthWrite: false, fog: false });
  var geo = new T.SphereGeometry(300, lite ? 24 : 32, lite ? 12 : 16);
  var mesh = new T.Mesh(geo, mat);
  mesh.name = 'ocSky'; mesh.frustumCulled = false; mesh.renderOrder = -1000;
  if (opts.camera) { var cam = opts.camera; mesh.onBeforeRender = function () { mesh.position.copy(cam.position); }; }
  scene.add(mesh);
  if (scene.fog && scene.fog.color) scene.fog.color.copy(uniforms.uFog.value);
  return mesh;
}

export {trees,addSky}
