// Angle-dependent soft sky reflection for the transparent shop panes (Three r180 MeshLambertMaterial).
// One fragment patch, no extra draws, no textures. Works in view space, so instancing needs no vertex change.
// Blend (normal alpha blending): out = behind*(1-a0)*(1-k) + lit*a0*(1-k) + sky*k, k = min(kMax, F*strength).
export const GLASS_DEFAULTS = {f0: .04, strength: 1, kMax: .55, zenith: 0x6f9fd8, horizon: 0xc8d9e6, ground: 0x8f8a83}
export function schlick(cos, f0 = .04) { const m = 1 - Math.min(1, Math.max(0, cos)); return f0 + (1 - f0) * m ** 5 }
const smooth = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t) }
// Soft gradient matched to addSky: zenith above, pale horizon, muted street below. Colours as linear [r,g,b].
export function skyColor(y, {zenith, horizon, ground}) {
 const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t)
 return y >= 0 ? mix(horizon, zenith, smooth(0, .6, y)) : mix(horizon, ground, smooth(0, .35, -y))
}
export function glassBlend(a0, F, strength = 1, kMax = .55) {
 const k = Math.min(kMax, Math.max(0, F * strength)), alpha = a0 + k - a0 * k
 return {k, alpha, behind: (1 - a0) * (1 - k), lit: a0 * (1 - k), sky: k}
}
export const GLASS_FRAGMENT = `
{
 vec3 ocN = normalize( normal );
 vec3 ocV = normalize( vViewPosition );
 float ocCos = clamp( dot( ocN, ocV ), 0.0, 1.0 );
 float ocF = ocF0 + ( 1.0 - ocF0 ) * pow( 1.0 - ocCos, 5.0 );
 vec3 ocR = inverseTransformDirection( reflect( -ocV, ocN ), viewMatrix );
 vec3 ocSky = ocR.y >= 0.0 ? mix( ocHorizon, ocZenith, smoothstep( 0.0, 0.6, ocR.y ) )
                           : mix( ocHorizon, ocGround, smoothstep( 0.0, 0.35, -ocR.y ) );
 float ocK = min( ocKMax, ocF * ocStrength );
 float ocA0 = diffuseColor.a;
 float ocA = ocA0 + ocK - ocA0 * ocK;
 outgoingLight = ( outgoingLight * ocA0 * ( 1.0 - ocK ) + ocSky * ocK ) / max( ocA, 1e-4 );
 diffuseColor.a = ocA;
}
#include <opaque_fragment>`
export const GLASS_UNIFORMS_GLSL = 'uniform float ocF0, ocStrength, ocKMax;\nuniform vec3 ocZenith, ocHorizon, ocGround;\n'
export function patchFragment(src) {
 const hook = '#include <opaque_fragment>', at = src.indexOf(hook)
 if (at < 0 || src.indexOf(hook, at + 1) >= 0) throw new Error('glass: expected exactly one opaque_fragment include')
 if (!src.includes('#include <lights_lambert_pars_fragment>') || !src.includes('#include <normal_fragment_begin>')) throw new Error('glass: expected a MeshLambertMaterial fragment')
 return src.replace('#include <common>', '#include <common>\n' + GLASS_UNIFORMS_GLSL).replace(hook, GLASS_FRAGMENT)
}
// Patch an existing pane material in place. Keeps its opacity, depthWrite and instance colours.
export function skyReflect(T, material, options = {}) {
 const o = {...GLASS_DEFAULTS, ...options}
 const u = {ocF0: {value: o.f0}, ocStrength: {value: o.strength}, ocKMax: {value: o.kMax},
  ocZenith: {value: new T.Color(o.zenith)}, ocHorizon: {value: new T.Color(o.horizon)}, ocGround: {value: new T.Color(o.ground)}}
 material.userData.ocGlass = u
 material.onBeforeCompile = shader => { Object.assign(shader.uniforms, u); shader.fragmentShader = patchFragment(shader.fragmentShader) }
 material.customProgramCacheKey = () => 'oc-glass-1'
 return material
}
