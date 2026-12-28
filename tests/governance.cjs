'use strict'
require('../src/engine.js')
const E = globalThis.Engine,
  assert = require('node:assert/strict'),
  clone = structuredClone
const advance = (s, n = 1) => {
  while (n--) E.step(s)
  return s
}
const eq = (a, b, e = 1e-6) => assert(Math.abs(a - b) < e, [a, b])
const ok = (s, id, i, k) => assert.equal(E.place(s, id, i, k), '')
const centre = 32 * 64 + 32
const table = {}
const flat = () => {
  const s = E.create(0, 460)
  s.rain = 0
  s.z.fill(10)
  s.water.fill(0)
  s.pop.fill(0)
  s.veg.fill(0.5)
  s.soil.fill(80)
  s.income.fill(24)
  s.sediment.fill(0)
  s.pollution.fill(0)
  E.rebuild(s)
  return s
}
// Water demand in m3. 100 people x 120 L/day = 12 m3.
const stock = flat()
stock.pop[centre] = 100
E.step(stock)
eq(stock.ledger.consumed, 12)
const site = flat()
site.z[centre + 1] = 25
assert.equal(E.check(site, 'basin', centre), '')
site.z[centre + 1] += 1e-5
assert.match(E.check(site, 'basin', centre), /site/)
site.z[centre] = -1
assert.match(E.check(site, 'road', centre), /site/)
site.z[centre] = 10
site.z[centre + 1] = 10
site.water[centre] = 4.999
assert.match(E.check(site, 'dam', centre), /site/)
site.water[centre] = 5
assert.equal(E.check(site, 'dam', centre), '')
site.z[centre + 4] = -1
assert.equal(E.check(site, 'wall', centre), '')
assert.match(E.check(site, 'wall', centre - 1), /site/)
ok(site, 'road', centre)
advance(site)
const saved = clone(site)
assert(E.refit(site, centre, 4))
assert(E.move(site, centre, centre + 4))
assert.deepEqual(site, saved)
assert.equal(E.refit(site, centre, 3), '')
assert.equal(site.facilities[0].remaining, 3)
assert.equal(saved.budget - site.budget, 900)
advance(site, 2)
assert(!site.facilities[0].active)
E.step(site)
assert(site.facilities[0].active)
site.z[centre] = -1
E.rebuild(site)
assert(!site.facilities[0].active)
const old = site.budget
E.step(site)
assert.equal(site.budget, old)
site.z[centre] = 10
E.step(site)
assert(site.facilities[0].active)
// Budget exhaustion stops services, a subsequent deposit pays the next operating day.
const cash = flat()
cash.budget = 301
ok(cash, 'road', centre)
advance(cash)
const high = cash.access[centre]
assert(cash.facilities[0].active)
assert.equal(cash.budget, 0)
advance(cash)
assert(!cash.facilities[0].active)
assert(cash.access[centre] < high)
cash.budget += 1
advance(cash)
eq(cash.access[centre], high, 1e-4)
const plain = flat()
plain.pop[centre] = 800
plain.pop[centre + 23] = 800
plain.income[centre] = 9
plain.income[centre + 23] = 49
plain.goalKey = 'service'
const pair = [centre, centre + 23].map((i) => {
  const s = clone(plain)
  ok(s, 'clinic', i)
  advance(s, 12)
  const score = E.score(s)
  eq(E.score(s, [0, 0, 1, 0, 0]).total, score.equity)
  return {
    equity: score.equity,
    spent: s.spent,
    lowAccess: s.access[centre],
    income: s.income[centre],
    people: s.pop[centre],
  }
})
assert(
  pair[0].equity > pair[1].equity &&
    pair[0].lowAccess > pair[1].lowAccess &&
    pair[0].people > pair[1].people,
)
eq(pair[0].spent, pair[1].spent)
table.clinicAtLowerThenHigherIncome = pair
const energy = [
  ['gas', centre],
  ['wind', centre],
  ['gas', centre + 20],
].map(([id, i]) => {
  let s = clone(plain)
  s.goalKey = 'energy'
  ok(s, id, i)
  advance(s, 35)
  return {
    id,
    i,
    pollution: s.pollution[centre],
    pressure: s.pressure,
    environment: E.score(s).environment,
  }
})
assert(energy[0].pollution > energy[1].pollution && energy[0].environment < energy[1].environment)
assert(energy[0].pressure < energy[2].pressure)
table.energy = energy
const sustainable = [320, 500].map((budget) => {
  let s = clone(plain)
  s.budget = budget
  ok(s, 'road', centre)
  advance(s, 10)
  let score = E.score(s)
  advance(s, 80)
  return { initial: budget, day10: score.sustain, active90: s.facilities[0].active, budget90: s.budget }
})
assert(
  sustainable[1].day10 > sustainable[0].day10 && sustainable[1].active90 && !sustainable[0].active90,
)
table.upkeep = sustainable
const flume = flat()
for (let i = 0; i < 4096; i++) flume.z[i] = 70 - (i >> 6)
flume.water[centre] = 800
flume.water[centre + 15] = 5
flume.sediment[centre] = 5
const downstream = [-1, centre, centre + 15].map((i) => {
  const s = clone(flume)
  s.free = true
  if (i >= 0) ok(s, 'dam', i)
  const initial = s.z.reduce((a, b) => a + b) * 1e4 + 50
  E.step(s)
  eq(s.balance, 0, 0.0001)
  eq(
    initial,
    s.z.reduce((a, b) => a + b) * 1e4 + 10 * s.sediment.reduce((a, b) => a + b) + s.sedimentOut,
    0.001,
  )
  return {
    i,
    retained_mm: s.water[centre],
    throughput_mm: s.flow[centre + 64],
    sediment_mm: s.sediment[centre + 64],
  }
})
assert(
  downstream[1].throughput_mm < downstream[2].throughput_mm &&
    downstream[1].sediment_mm < downstream[0].sediment_mm,
)
eq(downstream[0].throughput_mm, downstream[2].throughput_mm)
table.dam = downstream
const beach = flat()
beach.wave = 5
beach.z = beach.z.map((_, k) => (k % 64 < 32 ? -2 : 4))
const wall = clone(beach)
ok(wall, 'groyne', centre)
advance(wall, 10)
advance(beach, 10)
table.erosion_mm = [centre, centre + 384].map((i) => [beach.erosion[i], wall.erosion[i]])
assert(
  wall.erosion[centre] < beach.erosion[centre] &&
    wall.erosion[centre + 384] > beach.erosion[centre + 384],
)
const scenario = E.start(0)
const control = clone(scenario)
const advise = E.advice(scenario)
assert.deepEqual(scenario, control)
ok(scenario, advise.id, advise.i)
advance(scenario, 5)
advance(control, 5)
const a = E.impact(scenario)
assert.deepEqual(a.map, control.stress)
eq(a.reference, control.pressure)
const change=clone(control)
const ids=control.pop.map((p,i)=>i).filter(i=>control.pop[i]>0&&control.stress[i]<.85)
change.stress[ids[0]]+=0.009
change.stress[ids[1]]+=0.011
const flagged=E.impact(change)
assert.equal(flagged.worst.i,ids[1])
eq(flagged.zones.reduce((sum,x)=>sum+x.worse,0),control.pop[ids[1]])
eq(flagged.zones.reduce((sum,x)=>sum+x.extra,0),.009*control.pop[ids[0]]+.011*control.pop[ids[1]])
eq(a.zones[0].pop + a.zones[1].pop, E.stats(control).population, 0.001)
const rewind = clone(scenario)
advance(scenario, 10)
E.score(scenario)
assert.deepEqual(E.impact(rewind), a)
advance(scenario, 30)
assert(!E.score(scenario).won && E.impact(scenario) === null)
const stress = clone(control)
stress.pressure *= 1.1
eq(E.score(stress).pressure, 110)
assert.equal(E.score(stress).effect, 0)
table.replay = { day: a.day, reference: a.reference, groups: a.zones }
console.log(
  'Siting, refit, construction, upkeep, water demand, exposure, spillovers, environment, equity, expiry and rewind passed',
)
if (process.argv.includes('--audit'))
  require('node:fs').writeFileSync(
    __dirname + '/../docs/governance-results.json',
    JSON.stringify(table, null, 2) + '\n',
  )
