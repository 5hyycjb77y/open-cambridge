import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { streetlamp, lampYaw, placeLamps, LAMP } from './streetlamp.mjs'
const data = JSON.parse(readFileSync(new URL('./modern.json', import.meta.url)))
const collect = f => { const out = []; f((...a) => out.push(a)); return out }
const corners = ([x, y, z, w, h, d]) => [x - w / 2, x + w / 2, y - h / 2, y + h / 2, z - d / 2, z + d / 2]
for (const lite of [false, true]) test(`local lamp stays inside its envelope (lite=${lite})`, () => {
  const parts = collect(b => streetlamp(b, { lite })), e = LAMP.envelope
  assert.ok(parts.length >= 6)
  for (const p of parts) {
    assert.ok(p.slice(0, 6).every(Number.isFinite) && p[3] > 0 && p[4] > 0 && p[5] > 0)
    const [x0, x1, y0, y1, z0, z1] = corners(p)
    assert.ok(x0 >= e.xMin - 1e-9 && x1 <= e.xMax + 1e-9, `x ${x0}..${x1}`)
    assert.ok(y0 >= e.yMin - 1e-9 && y1 <= e.yMax + 1e-9, `y ${y0}..${y1}`)
    assert.ok(z0 >= -e.zHalf && z1 <= e.zHalf)
  }
  const lens = parts.find(p => p[6] === 0xfff0cf)
  assert.ok(Math.abs(lens[1] - lens[4] / 2 - LAMP.mount) < 0.02, 'lens underside at mount height')
})
test('full detail has more parts than lite and returns its count', () => {
  const a = collect(b => streetlamp(b)), b = collect(b => streetlamp(b, { lite: true }))
  assert.ok(a.length > b.length)
  assert.equal(streetlamp(() => {}), a.length)
})
test('yaw points the arm at the nearest marking vertex', () => {
  const m = [[[[10, 0], [50, 50]]]]
  for (const [px, pz] of [[10, 0], [0, 10], [-10, 0], [0, -10]]) {
    const yaw = lampYaw(0, 0, [[[[px, pz]]]])
    assert.ok(Math.abs(Math.cos(yaw) * 10 - px) < 1e-9 && Math.abs(-Math.sin(yaw) * 10 - pz) < 1e-9)
  }
  assert.equal(lampYaw(0, 0, m), lampYaw(0, 0, m))
  assert.equal(lampYaw(0, 0, [[[[100, 0]]]]), 0, 'out of reach falls back to +X')
})
test('every data.lights point gets a lamp whose parts stay near the point and above ground', () => {
  assert.equal(data.lights.length, 52)
  const parts = []
  const count = placeLamps((...a) => parts.push(a), data.lights, data.markings)
  assert.equal(count, parts.length)
  assert.equal(parts.length, 52 * collect(b => streetlamp(b)).length)
  const per = parts.length / 52
  data.lights.forEach(([x, z], i) => {
    for (const p of parts.slice(i * per, (i + 1) * per)) {
      assert.ok(Math.hypot(p[0] - x, p[2] - z) <= LAMP.envelope.xMax + 0.01)
      assert.ok(p[1] - p[4] / 2 >= -1e-9 && p[1] + p[4] / 2 <= LAMP.envelope.yMax + 1e-9)
    }
  })
  const reached = data.lights.filter(([x, z]) => data.markings.some(p => p.some(r => r.some(([u, v]) => Math.hypot(u - x, v - z) < 30)))).length
  console.log(`lamps with a marking vertex within 30 m: ${reached} of 52`)
})
test('non-finite points are skipped', () => {
  let n = 0
  assert.equal(placeLamps(() => n++, [[NaN, 1], [0, 0]], []), n)
  assert.equal(n, collect(b => streetlamp(b)).length)
})
