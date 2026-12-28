'use strict'
const assert = require('node:assert/strict')
require('../src/engine.js')
const E = globalThis.Engine
const clone = (s) => JSON.parse(JSON.stringify(s))
const sum = (a) => a.reduce((x, y) => x + y, 0)
const tolerance = (x, y, epsilon = 1e-4) => assert.ok(Math.abs(x - y) < epsilon, x + ' vs ' + y)
const advance = (s, t) => {
  while (t-- > 0) E.step(s)
  return s
}
const stock = (s) => sum(s.z) * 10000 + sum(s.sediment) * 10
let maxResidual = 0
function audit(s) {
  const err = Math.abs(s.balance)
  maxResidual = Math.max(err, maxResidual)
  assert.ok(err < 1e-4)
  const l = s.ledger
  tolerance(l.initial + l.rain, l.evaporation + l.consumed + l.drain + l.out + l.final)
  for (const k of [
    'z',
    'veg',
    'water',
    'soil',
    'pop',
    'risk',
    'income',
    'pollution',
    'erosion',
    'flow',
    'sediment',
    'stress',
    'access',
  ]) {
    assert.equal(s[k].length, 4096)
    assert.ok(
      s[k].every((x) => Number.isFinite(x) && (k === 'z' || x >= 0)),
      k,
    )
  }
  assert.ok(s.veg.every((x) => x <= 1) && s.risk.every((x) => x <= 1) && s.stress.every((x) => x <= 1))
  assert.ok(s.soil.every((x) => x <= 140))
}
for (const [index] of E.regions.entries()) {
  const s = E.create(index, 2050),
    t = E.create(index, 2050)
  assert.deepEqual(s, t)
  assert.notDeepEqual(s.z, E.create(index, 2051).z)
  const initial = E.stats(s)
  for (let d = 0; d < 8; d++) {
    const volume = stock(s)
    E.step(s)
    E.step(t)
    tolerance(volume, stock(s) + s.sedimentOut, 0.0005)
    audit(s)
  }
  assert.deepEqual(s, t)
  assert.notEqual(initial.population, E.stats(s).population)
  assert.notEqual(initial.income, E.stats(s).income)
  assert.deepEqual(advance(clone(s), 2), advance(t, 2))
}
const climate = E.create(0)
for (let d = 0; d < 730; d++) {
  climate.rain = d % 365 < 60 ? 250 : 0
  climate.temp = d % 365 < 60 ? -10 : 50
  E.step(climate)
  if (d % 10 === 0) audit(climate)
}
audit(climate)
// A site and a same-day no-build twin for every facility. Compare arrays, not treasury or score.
assert.equal(new Set(E.types.map((t) => t.id)).size, E.types.length)
assert.ok(E.types.length >= 60)
for (const t of E.types) {
  const s = E.create(t.site === 1 ? 7 : 0)
  s.temp = 36
  s.rain = 60
  const i = s.z.findIndex((_, i) => !E.check(s, t.id, i))
  assert.ok(i >= 0, t.id)
  const second = clone(s)
  const j = second.z.findLastIndex((_, k) => !E.check(second, t.id, k))
  assert.ok(j !== i && j >= 0)
  assert.equal(E.place(second, t.id, j), '')
  advance(second, t.days)
  const twin = clone(s),
    initial = s.budget
  assert.equal(E.place(s, t.id, i), '')
  assert.equal(s.budget, initial - t.cost)
  assert.ok(E.place(s, t.id, i))
  advance(s, t.days - 1)
  assert.ok(!s.facilities[0].active)
  E.step(s)
  advance(twin, t.days)
  assert.ok(s.facilities[0].active)
  assert.equal(s.budget, initial - t.cost - t.maintenance)
  audit(s)
  const keys = [
    'water',
    'soil',
    'flow',
    'veg',
    'risk',
    'pop',
    'pollution',
    'access',
    'income',
    'erosion',
    'sediment',
  ]
  const changed = keys.filter((k) => s[k].some((x, h) => Math.abs(twin[k][h] - x) > 1e-9))
  assert.ok(changed.length, t.id)
  const spatial = changed.filter((k) => s[k].some((v, h) => Math.abs(second[k][h] - v) > 1e-9))
  assert.ok(spatial.length, 'location-insensitive ' + t.id)
  assert.equal(second.spent, s.spent)
  if (t.id === 'monitor') {
    assert.equal(s.facilities[0].reading.day, s.day)
    assert.equal(s.facilities[0].reading.flow, s.flow[i])
  }
  assert.equal(E.remove(s, i), '')
  assert.equal(s.facilities.length, 0)
}
const cost = E.create()
cost.budget = 0
assert.ok(E.place(cost, 'road', 0))
assert.equal(E.check(cost, 'groyne', 0).includes('site'), true)
cost.free = true
assert.equal(E.place(cost, 'road', 0), '')
assert.equal(E.move(cost, 0, 4080), '')
assert.equal(cost.facilities[0].i, 4080)
assert.equal(E.place(cost, '__proto__', 3).length > 0, true)
// Only the first road lies within the sampled cell's footprint. Linking on its far side adds reach.
const road = E.create(4)
road.free = true
const source = 64 * 32 + 32
E.place(road, 'road', source)
const far = clone(road)
E.place(road, 'road', source + 1)
E.place(far, 'road', source + 2)
assert.ok(road.access[source - 5] > far.access[source - 5])
// A sloping synthetic flume. Interception should lower downstream runoff and sediment delivery.
const slope = E.create()
slope.free = true
slope.rain = 0
for (let i = 0; i < 4096; i++) {
  slope.z[i] = 64 - (i >> 6)
  slope.water[i] = 0
  slope.sediment[i] = 0
}
const head = 64 * 25 + 30
slope.water[head] = 800
slope.sediment[head] = 5
const dam = clone(slope),
  apart = clone(slope)
apart.water[head + 15] = 5
slope.water[head + 15] = 5
dam.water[head + 15] = 5
assert.equal(E.place(dam, 'dam', head), '')
assert.equal(E.place(apart, 'dam', head + 15), '')
E.step(slope)
E.step(dam)
E.step(apart)
assert.ok(dam.water[head] > slope.water[head])
assert.ok(dam.flow[head + 64] < apart.flow[head + 64])
assert.ok(dam.sediment[head + 64] < apart.sediment[head + 64])
assert.equal(slope.flow[head + 64], apart.flow[head + 64])
audit(dam)
// Wave shelter and downdrift sediment starvation.
const beach = E.create()
beach.free = true
beach.z = beach.z.map((_, i) => (i % 64 < 30 ? -1 : 2))
const wall = clone(beach)
assert.equal(E.place(wall, 'groyne', head), '')
E.step(wall)
E.step(beach)
assert.ok(wall.erosion[head] < beach.erosion[head])
assert.ok(wall.erosion[head + 384] > beach.erosion[head + 384])
// Distinct valid strategies in one scenario
for (const id of ['shelter', 'levee']) {
  const s = E.start(0)
  for (let k = 0; k < 8; k++) assert.equal(E.place(s, id, E.advice(s).i), '')
  advance(s, 4)
  assert.equal(E.score(s).won, true)
  const values = E.score(s, [0, 0, 1, 0, 0])
  tolerance(values.total, values.equity)
}
// Reconstruct a feasible portfolio from spatial state, then play through each objective.
assert.ok(E.challenges.length >= 100)
assert.equal(new Set(E.challenges.map((c) => c.zh)).size, E.challenges.length)
for (const [j, c] of E.challenges.entries()) {
  const s = E.start(j),
    baseline = E.start(j)
  assert.equal(E.score(s).won, false)
  assert.ok(
    c.briefZh &&
      c.briefEn &&
      c.limit > 0 &&
      c.goal < 100 &&
      c.target > 0 &&
      c.budget > 0 &&
      c.allowed.length > 0,
  )
  assert.ok(c.allowed.every((id) => E.types.some((t) => t.id === id)))
  const advice = E.advice(s)
  assert.deepEqual(s, baseline)
  if (advice) assert.equal(E.check(s, advice.id, advice.i), '')
  E.step(s)
  assert(!E.score(s).won)
  audit(s)
}
console.log(
  'Engine OK | ' +
    E.regions.length +
    ' regions | ' +
    E.types.length +
    ' functional facilities | ' +
    E.challenges.length +
    ' no-build challenges | water max sampled residual ' +
    maxResidual +
    ' m³ | 730-day stress run',
)
