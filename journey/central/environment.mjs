// trees(T, group, points, options?) - modern urban street trees for three.js.
// T: the THREE namespace. points: [[x, z, crownRadius], ...] in metres. Y up, ground y = 0.
// All trees are merged into 3 meshes (trunks, crowns, contact shadows) = 3 draw calls.
// No imports, no external assets. Checked against three.js r188.
function trees(T, group, points, options) {
  var o = Object.assign({ sun: [0.45, 1.0, 0.3], seed: 1, leaf: 0x4f7a3a, bark: 0x5a4a3c, shadowOpacity: 0.45 }, options || {});
  var sun = new T.Vector3(o.sun[0], o.sun[1], o.sun[2]).normalize();
  var leafBase = new T.Color(o.leaf), barkBase = new T.Color(o.bark);

  function rng(a) { var s = a >>> 0; return function () { s = (s + 0x6d2b79f5) >>> 0; var t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  function hash3(x, y, z) { var h = Math.sin(x * 12.9898 + y * 78.233 + z * 37.719) * 43758.5453; return h - Math.floor(h); }

  var tp = [], tn = [], tc = [], cp = [], cn = [], cc = [], sp = [], su = [];
  var m = new T.Matrix4(), q = new T.Quaternion(), v = new T.Vector3(), nrm = new T.Vector3(), nm = new T.Matrix3();
  var up = new T.Vector3(0, 1, 0);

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

  function limb(x0, y0, z0, x1, y1, z1, r0, r1, colorFn) {
    var a = new T.Vector3(x0, y0, z0), b = new T.Vector3(x1, y1, z1), dir = b.clone().sub(a), len = dir.length();
    var geo = new T.CylinderGeometry(r1, r0, len, 6, 1, true);
    q.setFromUnitVectors(up, dir.normalize());
    m.compose(a.clone().add(b).multiplyScalar(0.5), q, new T.Vector3(1, 1, 1));
    pushGeom(geo, m, tp, tn, tc, colorFn);
  }

  for (var i = 0; i < points.length; i++) {
    var px = +points[i][0], pz = +points[i][1], R = Math.max(0.5, +points[i][2] || 2);
    var r = rng((o.seed * 2654435761) ^ Math.imul(i + 1, 40503) ^ Math.floor(px * 73 + pz * 151));
    var trunkH = 1.8 + R * (0.55 + r() * 0.3);           // clear stem under the crown
    var trunkR = 0.08 + R * 0.035;
    var lean = r() * Math.PI * 2, leanAmt = R * (0.06 + r() * 0.12);
    var topX = px + Math.cos(lean) * leanAmt, topZ = pz + Math.sin(lean) * leanAmt;
    var bark = barkBase.clone().offsetHSL(0, 0, (r() - 0.5) * 0.06);
    var barkFn = function (bc) { return function (p, n, c) { var s = 0.75 + 0.25 * Math.max(n.dot(sun), 0); c.copy(bc).multiplyScalar(s); }; }(bark);
    var tilt = Math.atan2(leanAmt, trunkH);              // lift the base so the tilted ring does not sink below y = 0
    limb(px, trunkR * Math.sin(tilt), pz, topX, trunkH, topZ, trunkR, trunkR * 0.8, barkFn);

    // crown centre is offset asymmetrically from the trunk top
    var cx = topX + (r() - 0.5) * R * 0.35, cz = topZ + (r() - 0.5) * R * 0.35, cy = trunkH + R * (0.55 + r() * 0.2);
    var leaf = leafBase.clone().offsetHSL((r() - 0.5) * 0.04, (r() - 0.5) * 0.1, (r() - 0.5) * 0.06);
    var blobs = 4 + Math.floor(r() * 3);                 // 4-6 layered leaf masses
    for (var k = 0; k < blobs; k++) {
      var ang = r() * Math.PI * 2, tier = k / (blobs - 1);  // lower tiers wider, upper tiers smaller
      var off = R * (0.2 + r() * 0.35) * (1 - 0.4 * tier);
      var bx = cx + Math.cos(ang) * off, bz = cz + Math.sin(ang) * off;
      var by = cy + (tier - 0.45) * R * 0.7 + (r() - 0.5) * 0.3;
      var br = R * (0.48 + r() * 0.2) * (1 - 0.3 * tier);
      var sy = 0.7 + r() * 0.2;
      // branch from trunk top toward each lower blob
      if (k < 3) limb(topX, trunkH * (0.85 + 0.1 * k), topZ, bx * 0.7 + topX * 0.3, by - br * 0.3, bz * 0.7 + topZ * 0.3, trunkR * 0.55, trunkR * 0.25, barkFn);
      var geo = new T.IcosahedronGeometry(1, 2);
      var pa = geo.attributes.position, j0 = 1000 * i + 17 * k;
      for (var j = 0; j < pa.count; j++) {         // leafy lumps: displace along normal
        v.fromBufferAttribute(pa, j);
        var d = 0.82 + 0.36 * hash3(Math.round(v.x * 50) + j0, Math.round(v.y * 50), Math.round(v.z * 50));
        pa.setXYZ(j, v.x * d, v.y * d * sy, v.z * d);
      }
      m.compose(new T.Vector3(bx, by, bz), q.setFromAxisAngle(up, r() * Math.PI), new T.Vector3(br, br, br));
      (function (CX, CY, CZ, RR, LC) {
        pushGeom(geo, m, cp, cn, cc, function (p, n, c) {
          // dark centre: shade by distance from the whole crown centre; light sun-facing edges
          var dx = p.x - CX, dy = (p.y - CY) * 1.3, dz = p.z - CZ;
          var rad = Math.min(Math.sqrt(dx * dx + dy * dy + dz * dz) / RR, 1.2);
          var outward = Math.max(0, Math.min(1, (rad - 0.35) / 0.75));
          var rl = Math.sqrt(dx * dx + dy * dy + dz * dz) || 1;   // blend radial direction with facet normal
          var lx = 0.65 * dx / rl + 0.35 * n.x, ly = 0.65 * dy / rl + 0.35 * n.y, lz = 0.65 * dz / rl + 0.35 * n.z;
          var ll = Math.sqrt(lx * lx + ly * ly + lz * lz) || 1;
          var lit = Math.max((lx * sun.x + ly * sun.y + lz * sun.z) / ll, 0);
          var s = 0.42 + 0.38 * outward + 0.45 * lit * outward;
          c.copy(LC).multiplyScalar(s);
          c.offsetHSL(0.015 * lit * outward, 0, 0);   // slightly warmer, lighter sun edge
        });
      })(cx, cy, cz, R, leaf);
    }
    // contact shadow quad, nudged away from the sun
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

  // radial gradient texture for contact shadows, generated in code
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
    trunks: trunks, crowns: crowns, shadows: shadows, count: points.length, drawCalls: 3,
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
