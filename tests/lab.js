// node tests/lab.js
const assert = require('node:assert/strict')
require('../src/lab.js')
const { models, parameters, notes, natural, advance, fresh } = Lab
function near(x, y) {
  assert(Math.abs(x - y) < 1e-7 * Math.max(1, Math.abs(x), Math.abs(y)), x + ' vs ' + y)
}
assert.equal(notes.length, natural)
assert(natural >= 40 && models.length - natural >= 30)
const all = new Set()
function run(i, edit = {}, n = 30) {
  const s = fresh(i)
  Object.assign(s.v, edit)
  for (let t = 1; t <= n; t++) advance(s)
  return s
}
for (const [i, m] of models.entries()) {
  assert(!all.has(m.title))
  all.add(m.title)
  assert(m.title.split('|').length === 2 && m.f && m.unit && m.dt && m.keys.length >= 2)
  let a = run(i)
  assert.deepEqual(a, run(i))
  assert(a.history.every((r) => r.every(Number.isFinite)))
  const keys = []
  for (const k of m.keys) {
    const p = parameters[k]
    assert(p && p.lo <= a.v[k] && a.v[k] <= p.hi && p.label.includes('|') && p.unit)
    for (const x of [p.lo, p.hi]) {
      // At default rainfall infiltration is capacity-limited, so isolate evaporation
      // by comparing two runs with identical rainfall at the infiltration threshold.
      const settings = i === 12 && k === 'ev' ? { rain: 10 } : {}
      const b = run(i, { ...settings, [k]: x })
      assert(b.history.every((r) => r.every(Number.isFinite)))
      const reference = Object.keys(settings).length ? run(i, settings) : a
      if (b.history.some((r, t) => Math.abs(reference.history[t][1] - r[1]) > 1e-8)) keys.push(k)
    }
  }
  assert.equal(new Set(keys).size, m.keys.length, 'Ineffective controls for ' + i)
  // Verify deterministic reconstruction after a JSON round trip.
  Lab.restore(a)
  assert.deepEqual(Lab.save().history, a.history)
  const otherSeed = { ...a, seed: 31415192 }
  Lab.restore(otherSeed)
  assert.deepEqual(
    Lab.save().history.map((r) => r[1]),
    a.history.map((r) => r[1]),
  )
  Lab.restore({ ...a, error: 0 })
  Lab.save().history.forEach((r) => near(r[2], r[1]))
}
const last = (i, v) => run(i, v).history.at(-1)[1]
for (const rain of [0, 0.01, 1, 30, 120])
  for (const cap of [0, 12, 50])
    for (const ev of [0, 0.5, 1]) {
      const v = { rain, cap, ev }
      near(
        [11, 12, 13].reduce((z, i) => z + last(i, v), 0),
        rain * 30,
      )
    }
near(last(14, { width: 12, depth: 2, speed: 1.2 }), 28.8)
near(last(10, { area: 2, rain: 10 }), 600000)
near(last(23, { inc: 45 }), -last(23, { inc: -45 }))
near(last(37, { co2: 280 }), 0)
near(last(0, { plate: 1, az: 0 }), 30)
near(last(25, { flux: 1000, shore: 500, depth: 1 }), 60)
near(last(43, { annual: 2500 }), 56)
for (const policy of ['lo', 'hi', 'val', 'growth', 'collapse']) {
  let s = fresh(natural)
  if (policy === 'growth') Object.assign(s.v, { birth: 50, aging: 0, death: 0, mob: 15 })
  else if (policy === 'collapse') Object.assign(s.v, { birth: 0, death: 50, mob: 15, supply: 0, tax: 0 })
  else for (const k in s.v) s.v[k] = parameters[k][policy]
  for (let t = 0; t < 365; t++) {
    const old = s.pair
    advance(s)
    near(s.pair[0].flow + s.pair[1].flow, 0)
    for (const [j, r] of s.pair.entries()) {
      assert(Object.values(r).every(Number.isFinite))
      near(r.kids + r.workers + r.old, r.P)
      near(r.P, old[j].P + r.born - r.died + r.flow)
      assert(
        r.P > 0 && r.ore >= 0 && r.ore <= old[j].ore && r.farmland >= 0 && r.forest <= 20 && r.coal >= 0,
      )
      near(r.coal + r.fossil, old[j].coal)
      near(r.gap + r.fossil + r.green, old[j].P * (j ? 5 : s.v.demand))
    }
  }
}
console.log(
  'Lab passed:',
  natural,
  'physical models and',
  models.length - natural,
  'human experiments, endpoints, deterministic replay, 45 water balances and five 365-year runs',
)
