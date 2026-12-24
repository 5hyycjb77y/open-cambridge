import test from "node:test";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import * as T from "three";
import { streetSkyGLSL } from "./street-sky.js";
import { createLighting } from "./lighting.js";

const sha = s => createHash("sha256").update(s).digest("hex");
const between = (s, a, b) => s.slice(s.indexOf(a), s.indexOf(b, s.indexOf(a)));

test("Window reflections keep the original sky functions byte for byte", () => {
  assert.equal(sha(between(streetSkyGLSL, "vec3 streetSky(", "// Mobile fallback")),
    "d5ad237968e6b9d1ecb116b7dc4ba75178d24fa2e61744734ce7bd9ccfd43184");
  assert.equal(sha(between(streetSkyGLSL, "vec3 streetSkyLite(", "// Dome-only")),
    "02742f9167299fffc23fc74557b7ebecf93ed8458f26437f4862b72e0c817603");
  const win = readFileSync(new URL("./window-sky.js", import.meta.url), "utf8");
  assert.ok(win.includes('"oc-window-sky-v1"') && !win.includes("streetSkyDepth"));
});

test("GLSL is declared before use and braces balance", () => {
  const g = streetSkyGLSL;
  assert.equal((g.match(/{/g) || []).length, (g.match(/}/g) || []).length);
  for (const [fn, user] of [["float oc_cloudDensity(", "oc_cloudDensity(uv)"], ["vec3 streetSkyLite(", "lite?streetSkyLite("]])
    assert.ok(g.indexOf(fn) >= 0 && g.indexOf(fn) < g.indexOf(user), fn);
});

function setup() {
  const sun = new T.DirectionalLight(), fill = new T.HemisphereLight(), dome = new T.Mesh(), fog = new T.FogExp2();
  return { sun, fill, dome, fog, lighting: createLighting(sun, fill, dome, fog, new T.Color(0xcfe6ee)) };
}

test("Mist is a dome uniform only: fog, sun and fill match the presets", () => {
  for (const [name, mist] of [["springAfterRain", 0.8], ["blueHourEmber", 0.55], ["morning", 0], ["golden", 0], ["rain", 0]]) {
    const { sun, fill, fog, dome, lighting } = setup();
    for (const compact of [false, true]) {
      lighting.set(name, false, compact);
      assert.equal(dome.material.uniforms.mist.value, mist);
      assert.equal(dome.material.uniforms.lite.value, compact);
    }
    const before = [fog.color.getHex(), sun.color.getHex(), fill.color.getHex(), fill.groundColor.getHex()];
    dome.material.uniforms.mist.value = 1;
    assert.deepEqual([fog.color.getHex(), sun.color.getHex(), fill.color.getHex(), fill.groundColor.getHex()], before);
  }
  const { dome, lighting } = setup();
  const daylight = dome.material;
  lighting.set("springAfterRain", true);
  assert.equal(dome.material, daylight);
  assert.equal(dome.visible, false);
});

// Float64 port of the GLSL in street-sky.js, used to check the look numerically.
const fr = x => x - Math.floor(x), cl = (x, a, b) => Math.min(Math.max(x, a), b);
const ss = (a, b, x) => { const t = cl((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const mx = (a, b, t) => a + (b - a) * t, mv = (a, b, t) => a.map((v, i) => mx(v, b[i], t));
const nz = v => { const l = Math.hypot(...v); return v.map(x => x / l); };
const lum = c => 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
function hash(x, y) { let q = [fr(x * .1031), fr(y * .1031), fr(x * .1031)];
  const d = q[0] * (q[1] + 33.33) + q[1] * (q[2] + 33.33) + q[2] * (q[0] + 33.33); q = q.map(v => v + d); return fr((q[0] + q[1]) * q[2]); }
function noise(x, y) { const ix = Math.floor(x), iy = Math.floor(y), fx = x - ix, fy = y - iy, ux = fx * fx * (3 - 2 * fx), uy = fy * fy * (3 - 2 * fy);
  return mx(mx(hash(ix, iy), hash(ix + 1, iy), ux), mx(hash(ix, iy + 1), hash(ix + 1, iy + 1), ux), uy); }
const dens = (u, v) => noise(u * 1.3, v * 1.3) * .55 + noise(u * 2.9 + 17, v * 2.9 + 3) * .3 + noise(u * 6.1 - 5, v * 6.1 + 11) * .15;
const uvOf = d => { const k = Math.max(d[1], 0) + .18; return [cl(d[0] / k, -40, 40), cl(d[2] / k, -40, 40)]; };
function streetSky(d, s, hi, lo) {
  d = nz(d); s = nz(s); const h = d[1], g = Math.max(d[0] * s[0] + d[1] * s[1] + d[2] * s[2], 0), up = cl(s[1], 0, 1);
  let c = mv(lo, hi, cl(h, 0, 1) ** .45); c = mv(c, lo.map(x => x * .55), 1 - ss(-.25, 0, h));
  const hz = Math.exp(-Math.abs(h) * 9), L = lum(lo); c = mv(c, lo.map(x => mx(x, L, .35) * 1.08), hz * .55);
  c = c.map((v, i) => v + lo[i] * (g ** 8 * .35 + g ** 64 * .8) * (.4 + .6 * up));
  const [u, v] = uvOf(d), n = dens(u, v), c1 = ss(.52, .78, n), c2 = ss(.6, .85, noise(u * .6 + 41, v * .6 - 9)) * .5;
  const cov = cl(c1 + c2 * (1 - c1), 0, 1) * ss(.02, .12, h) * (1 - hz * .6), lm = Math.max(...lo);
  const lit = lo.map(x => mx(x, lm, .6) * 1.05 * (.75 + .25 * up) + x * g ** 4 * .32), sh = lo.map((x, i) => mx(x, hi[i], .3) * .7);
  return mv(c, mv(sh, lit, ss(.55, .85, n)), cov * .85).map(x => Math.max(x, 0));
}
function streetSkyLite(d, s, hi, lo) {
  d = nz(d); s = nz(s); const h = d[1], g = Math.max(d[0] * s[0] + d[1] * s[1] + d[2] * s[2], 0), up = cl(s[1], 0, 1);
  let c = mv(lo, hi, Math.sqrt(cl(h, 0, 1))); c = mv(c, lo.map(x => x * .55), 1 - ss(-.25, 0, h));
  c = mv(c, lo.map(x => x * 1.05), Math.exp(-Math.abs(h) * 9) * .5); c = c.map((v, i) => v + lo[i] * g ** 8 * .35 * (.4 + .6 * up));
  const k = Math.max(h, 0) + .18, cov = ss(.55, .8, noise(cl(d[0] / k, -12, 12) * 1.1, cl(d[2] / k, -12, 12) * 1.1)) * ss(.02, .12, h) * .6;
  return mv(c, [1, 1, 1], cov).map(x => Math.max(x, 0));
}
function depth(d, s, hi, lo, halo, mist, lite) {
  let c = lite ? streetSkyLite(d, s, hi, lo) : streetSky(d, s, hi, lo); d = nz(d); s = nz(s);
  const h = d[1], g = Math.max(d[0] * s[0] + d[1] * s[1] + d[2] * s[2], 0);
  if (!lite) { const [u, v] = uvOf(d), n = dens(u, v), l = Math.max(Math.hypot(s[0], s[2]), 1e-3);
    const shade = cl((dens(u + s[0] / l * .22, v + s[2] / l * .22) - n) * 4, -1, 1);
    const cov = ss(.52, .78, n) * ss(.02, .12, h) * (1 - Math.exp(-Math.abs(h) * 9) * .6);
    c = c.map(x => x * (1 - cov * (.1 * ss(.55, .9, n) + .14 * Math.max(shade, 0))));
    c = c.map((x, i) => x + lo[i] * cov * .18 * Math.max(-shade, 0) * (.5 + .5 * g)); }
  const lobe = g ** mx(48, 10, mist) * .3 + g ** 3 * .1;
  return c.map((x, i) => Math.max(x + halo[i] * mist * lobe * mx(.2, 1, ss(0, .1, h)), 0));
}
const lin = h => [16, 8, 0].map(k => { const c = ((h >> k) & 255) / 255; return c <= .04045 ? c / 12.92 : ((c + .055) / 1.055) ** 2.4; });
const P = { spring: [[205, 150, 90], 0x9dbfe3, 0xeef0ea, 0xfff2da, .8], blue: [[-330, 36, 55], 0x1e3465, 0xc68c74, 0xffbd88, .55] };
function grid(step = 3) { const out = []; for (let e = -10; e <= 88; e += step) for (let a = 0; a < 360; a += step) {
  const E = e * Math.PI / 180, A = a * Math.PI / 180; out.push([Math.cos(E) * Math.sin(A), Math.sin(E), Math.cos(E) * Math.cos(A)]); } return out; }

test("With mist 0 the mobile (lite) path matches the original exactly", () => {
  for (const [s, hi, lo, halo] of Object.values(P)) {
    const H = lin(hi), Lo = lin(lo), Ha = lin(halo);
    for (const d of grid(6)) {
      const a = streetSkyLite(d, s, H, Lo), b = depth(d, s, H, Lo, Ha, 0, true);
      for (let i = 0; i < 3; i++) assert.ok(Math.abs(a[i] - b[i]) < 1e-12);
    }
  }
});

test("Cloud depth stays subtle: darkening at most 24%, no change below the horizon", () => {
  for (const [s, hi, lo, halo] of Object.values(P)) {
    const H = lin(hi), Lo = lin(lo), Ha = lin(halo); let worst = 1, clear = 0;
    for (const d of grid(3)) { const a = lum(streetSky(d, s, H, Lo)), b = lum(depth(d, s, H, Lo, Ha, 0, false));
      if (a > 0) worst = Math.min(worst, b / a); if (d[1] < 0) clear = Math.max(clear, Math.abs(b - a)); }
    assert.ok(worst >= 0.76, `darkest ratio ${worst}`); assert.equal(clear, 0);
  }
});

test("Mist halo brightens around the sun and barely touches the horizon behind buildings", () => {
  for (const [s, hi, lo, halo, mist] of Object.values(P)) {
    const H = lin(hi), Lo = lin(lo), Ha = lin(halo), sun = nz(s);
    const at = (d, m) => lum(depth(d, s, H, Lo, Ha, m, false));
    assert.ok(at(sun, mist) - at(sun, 0) > 0.05);
    const near = nz(sun.map((v, i) => v + [0.12, 0, -0.12][i]));
    assert.ok(at(near, mist) > at(near, 0));
    let horizon = 0;
    for (let a = 0; a < 360; a += 2) { const A = a * Math.PI / 180, d = [Math.sin(A), 0.02, Math.cos(A)];
      const base = at(d, 0); horizon = Math.max(horizon, (at(d, mist) - base) / base); }
    assert.ok(horizon <= 0.10, `horizon lift ${horizon}`);
  }
});
