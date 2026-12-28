'use strict'
// Test fixtures only. No placement or expected simulation result is packaged with the interface.
const assert = require('node:assert/strict')
require('../src/engine.js')
require('../src/study-engine.js')
const SE = globalThis.StudyEngine
const place = (id, x, y, scale = 3) => ({ id, i: x + y * 64, scale })
const near = (a, b) => assert.ok(Math.abs(a - b) < 1e-6, a + ' vs ' + b)
for (const c of SE.cases) {
  const id = c.id
  const base = SE.run(id, [], true)
  assert.ok(!base.won && base.cost === 0)
  assert.equal(base.summary.displaced, 0)
  assert.equal(base.series.length, c.days)
  assert.equal(base.initial.cell, 100)
  assert.ok(base.slope.every((x) => x >= 0 && x < 90))
  for (const f of [place('no-such-type', 0, 0), place(c.allowed[0], 0, 0, 4), place(c.allowed[0], 0, 64)]) {
    assert.throws(() => SE.run(id, [f]))
  }
  const f = { id: c.allowed[0], i: 0, scale: 1 }
  while(f.i < 4096 && SE.check(id,[f])) f.i++
  assert(f.i < 4096)
  assert.throws(() => SE.run(id, [f, f]))
  assert.throws(() =>
    SE.run(
      id,
      Array.from({ length: 20 }, (_, i) => ({ ...f, i })),
    ),
  )
  for (const plan of [[],[f]]) {
    const r = SE.run(id, plan, true),
      s = r.summary
    assert.ok(!SE.check(id, plan))
    assert.deepEqual(r.initial, base.initial)
    assert.deepEqual(r.baselineFrames, base.frames)
    assert.deepEqual(r.baselineSeries, base.series)
    assert.deepEqual(r.plan, plan)
    assert.equal(
      r.cost,
      plan.reduce((sum, v) => sum + globalThis.Engine.types.find((t) => t.id === v.id).cost * v.scale, 0),
    )
    assert.ok(r.cost <= c.budget)
    assert.ok(r.maxResidual < 1e-4)
    assert.equal(r.frames.length, c.days)
    for (let day = 0; day < c.days; day++) {
      assert.equal(r.series[day].temp, c.temp[day])
      assert.equal(r.series[day].rain, c.rain[day])
      assert.equal(r.series[day].day, day + 1)
      assert.ok(r.frames[day].risk.every((v) => v >= 0 && v <= 1))
      assert.ok(r.frames[day].intensity.every(Number.isFinite))
    }
    let net = 0,
      additional = 0,
      affected = 0,
      zone = 0,
      zoneExposed = 0,
      zoneCount = 0,
      unstable = 0
    for (let i = 0; i < 4096; i++) {
      const peak = Math.max(...r.frames.map((v) => v.risk[i]))
      const physical = (id === 'slide' ? Math.min : Math.max)(...r.frames.map((v) => v.intensity[i]))
      assert.equal(peak, r.risk[i])
      assert.equal(physical, r.intensity[i])
      const p = base.initial.pop[i],
        inc = Math.max(0, peak - base.risk[i])
      assert.equal(r.offsite[i], inc)
      if (r.zone[i]) {
        zone += physical
        zoneExposed += peak * p
        zoneCount++
      }
      if (physical < 1) unstable++
      if (peak >= 0.5) affected += p
      net += p * peak
      additional += p * inc
    }
    near(net, s.exposed)
    near((net * 100) / s.population, s.risk)
    near(zoneExposed, s.zoneExposed)
    near(s.zonePopulation + s.otherPopulation, s.population)
    near(s.zoneDisplaced + s.otherDisplaced, s.displaced)
    near(additional, s.displaced)
    near(affected, s.affected)
    if (id === 'flood') near(zone / zoneCount, s.secondary)
    if (id === 'slide') assert.equal(unstable, s.secondary)
    if (id === 'heat') assert.equal(r.series[c.days - 1].secondary, s.secondary)
    if (plan.length) assert.equal(r.won, Object.keys(c.goals).every(k=>s[k]<=c.goals[k]))
    const replay = SE.run(id, JSON.parse(JSON.stringify(plan)))
    assert.deepEqual(replay.summary, s)
    assert.deepEqual(replay.risk, r.risk)
    assert.deepEqual(replay.intensity, r.intensity)
  }
  assert.deepEqual(SE.run(id, [], true), base)
}
console.log('Study: baseline, one legal site, paired accounting and replay passed')
