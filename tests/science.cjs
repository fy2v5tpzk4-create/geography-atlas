// Standalone cross-checks of the teaching approximations. No observed data or fitted answers.
const assert = require('node:assert/strict')
require('../src/lab.js')
const { fresh, models, natural, advance, parameters } = Lab
const { PI, abs, exp, max, min } = Math
const seen = new Set()
let comparisons = 0
function near(got, expected, note, tolerance = 1e-10) {
  comparisons++
  assert(Number.isFinite(got) && Number.isFinite(expected) &&
    abs(got - expected) <= tolerance * max(1, abs(expected)), note + ': ' + got + ' vs ' + expected)
}
function run(id, inputs, t = 1) {
  const s = fresh(id - 1)
  Object.assign(s.v, inputs)
  for (let i = 0; i < t; i++) advance(s)
  return s
}
function check(id, inputs, t, answer, tolerance) {
  const s = run(id, inputs, t)
  near(s.history[t - 1][1], answer, id + ' ' + models[id - 1].title, tolerance)
  seen.add(id)
}
// All IDs below are the one-based catalogue numbers displayed by the app.
check(1, { plate: 40, az: 60 }, 10, 200)
check(2, { plate: 40, az: 0, erode: 2 }, 100, 0)
check(3, { plate: 25, lock: 80 }, 100, 2)
check(4, { ash: PI, radius: 10 }, 1, 10)
check(5, { rock: 40, rate: 5 }, 20, 40 - 40 / Math.E)
check(6, { temp: 30, wet: 365 }, 5, 1)
check(7, { rain: 20, slope: 30, cover: 50 }, 4, 5)
check(8, { flux: 2000, area: 2 }, 1, 1)
check(9, { slope: 35, phi: 35, pore: 0 }, 1, 1)
check(10, { flux: 200, loss: 1000, area: 4 }, 5, -1)
check(11, { rain: 1, area: 1 }, 1, 1000)
check(12, {}, 10, 177)
check(13, {}, 10, 100)
check(14, {}, 10, 3)
check(15, { width: 5, depth: 2, speed: 3 }, 1, 30)
check(16, { rain: 20, cap: 10, area: 2 }, 2, 40000)
check(17, { rain: 20, cap: 10, area: 2, storage: 12 }, 2, 16000)
check(18, { rain: 30, cap: 10, yield: 20 }, 2, 0.1)
check(19, { depth: 2, grad: 1 }, 1, 19.62)
check(20, { width: 5, depth: 2, speed: 3, sed: 0.05 }, 1, 1.5)
check(21, { settle: 1, depth: 0.6 }, 10, 100 - 100 / Math.E)
// Approximate 0.49 kW/m coefficient vs SI deep-water wave energy times group speed.
check(22, { wave: 2, period: 8 }, 1, (1025 * 9.81 * 4 / 16) * (9.81 * 8 / (4 * PI)) / 1000, 0.002)
check(23, { tide: 4, phase: -360 / 12.42 }, 1, 2)
check(24, { wave: 1, inc: -45 }, 2, -20)
check(25, { wave: 2, strength: 2 }, 10, 2)
check(26, { flux: 500, shore: 500, depth: 2 }, 2, 1)
check(27, { rise: 5, subs: -5 }, 100, 0)
check(28, { wave: 2, strength: 1 }, 10, 0)
check(29, { lat: 0, alb: 50 }, 80, 680.5)
check(29, { lat: -90, alb: 0 }, 172, 0)
check(30, { z: 2000, temp: 20 }, 1, 7)
check(31, { z: Math.log(2) * 287 * 273.15 / 9.81, temp: 0 }, 1, 506.5)
check(32, { dp: 12, span: 1000 }, 1, 0.001)
check(33, { z: 1000, dew: 4 }, 1, 500)
check(34, { lat: -30, speed: 2 }, 1, -0.00014584)
check(35, { temp: 20, SST: 25 }, 7, 7)
check(36, { SST: 28.5, lat: 30, shear: 0 }, 1, 1)
check(37, { Q: 400, depth: 6 }, 6, 400 * 43200 / PI * (2e-6 - 1 / 25080000))
check(37, { Q: 400, depth: 6 }, 360, 0)
check(38, { co2: 560, ecs: 3 }, 30, 3 - 3 / Math.E)
check(39, { ice: 100, slope: 30 }, 1, 900 * 9.81 * 100 * 0.5 / 1000, 0.0002)
check(40, { snow: 900, melt: 1100 }, 5, -1000)
check(41, { slide: 5, ice: 100 }, 2, 1)
check(42, { temp: 5, amp: 10 }, 7, 0)
check(42, { temp: 4, amp: 10 }, 7, 7)
check(43, { annual: 400, pet: 1000 }, 1, 40)
check(44, { cover: 100, graze: 10, annual: 0 }, 10, 100 / Math.E)
check(45, { temp: 20, cover: 0 }, 50, 100 / Math.E)
check(46, { cover: 0, annual: 500, pet: 500 }, 10, 100 - 100 / Math.E)
check(47, { plate: 40, az: 0 }, 2, 40)
check(48, { plate: 40, az: 30 }, 2, 40)
check(49, { z: 3000, dew: 4, vapor: 50, eff: 50 }, 2, 50 - 50 / Math.E)
check(50, { dp: 0 }, 1, 0)
check(51, { slide: 40, slope: 5, ice: 200 }, 10, 800)

// Independent numerical integration. 4th order Runge–Kutta with a fixed 10 s step.
for (const [dp, span, drag] of [[8,650,4], [30,100,12], [30,100,0.25], [0.2,2000,12]]) {
  const f = u => (100 * dp) / (1.2 * 1000 * span) - u / (3600 * drag) - 0.002 * u * u / 500
  let y = 0
  for (let i = 0; i < 360; i++) {
    const a = f(y), b = f(y + 5*a), c = f(y + 5*b), d = f(y + 10*c)
    y += 10 * (a + 2*b + 2*c + d) / 6
  }
  check(50, { dp, span, drag }, 1, y, 1e-8)
}
const extreme = run(50, { dp: 30, span: 100, drag: 12 }, 365)
assert(extreme.history.every((r,i,h) => r[1] >= (h[i-1]?.[1] || 0) && r[1] < 80))
const diurnal = run(37, { Q: 400, depth: 6 }, 365)
diurnal.history.forEach(([t,y]) => {
  assert(abs(y) < 11)
  if (t > 12) near(y, -diurnal.history[t-13][1], 'opposite half cycle')
})

// Independent simplified year. No A births, deaths, transfers, visitors, harvesting,
// farming, migration or industry. Sufficient water, energy, service and zero tax.
// Remaining 3900 jobs come entirely from the prior fiscal receipts of 156 million.
const scenario = { birth:0, death:0, transfer:0, mob:0, visitor:0, park:30, plant:0,
  skill:0, mine:0, farm:0, house:0, trans:0, supply:20000, use:20, renew:80, demand:1,
  wage:10000, tax:0, trade:0 }
// Separate B ledger for the same no-transfer year. All capacities below are
// evaluated in the unsaturated branch, with 88.4 million opening revenue.
const waterB = 6500000 / 9112420
const visitsB = 123500 * exp(-0.12)
const industryB = 10080 * 21467.6 / 40000
const cropB = 5712.42 * 4 * waterB
const jobsB = 3740 + visitsB / 40 + 1060.8 + industryB + 0.32 * cropB
const outputB = jobsB * 24000 * (0.6 + 0.4 * waterB) + visitsB * 300 +
  120 * cropB + 3000 * industryB + 1350000
const B = {
  P: 34680 - 45220 * (0.008 + 0.006 * (1 - waterB) + 0.004 * (1 - 0.832)),
  Y: outputB / 42500,
  industry: industryB,
}
const expected = [
  0, 0, 0, 12.26, 0, 600, 6000000/(60000+B.P), 0,
  650/20000 + 1 + 54126/60000 - 0.108, 37.79, 18.042, 5874,
  24000/31020, 100, 0.25*650*60000/54126, 650/B.Y,
  0, 0, 3900, 0, 390000/37800, 650, abs(650-B.Y), -B.industry,
  0, -24000, 14.168, 760, 60000, 0, 0, 0, 183060, 10.8, 97, 0,
]
expected.forEach((x,i) => check(52 + i, scenario, 1, x))
assert.equal(seen.size, models.length)
assert.equal(natural, 51)

// Every physical formula at every corner of its principal input domain. Check day one and
// the last allowed step without assuming the extremes are valid real locations.
let corners = 0
for (let i = 0; i < natural; i++) {
  const m = models[i]
  for (let mask = 0; mask < (1 << m.keys.length); mask++) {
    const args = m.keys.map((k,j) => parameters[k][mask & (1 << j) ? 'hi' : 'lo'])
    for (const t of [1,365]) {
      const y = m.calc(...args, t)
      assert(Number.isFinite(y), 'physical model '+(i+1))
      if (m.unit === '%') assert(y >= 0 && y <= 100)
      if (m.dt === 'snapshot') near(y, m.calc(...args, 1), 'snapshot')
    }
    corners++
  }
}
// Long horizon ledger. District B follows its own defaults. Include combinations
// beyond raising or lowering all controls together.
const defaults = fresh(natural).v
let years = 0
for (let j = 0; j < 32; j++) {
  const s = fresh(natural)
  Object.assign(s.v, {
    birth: j&1 ? 50 : 0, death: j&2 ? 50 : 0, mob: 15,
    tax: j&4 ? 50 : 0, supply: j&8 ? 0 : 20000, renew: j&16 ? 80 : 0,
    transfer:35, house:60, trans:40, demand:12, visitor:400, mine:100, logging:4,
  })
  for (let t = 1; t <= 365; t++) {
    const prev = s.pair
    advance(s)
    const [a,b] = s.pair
    near(a.flow + b.flow, 0, 'migration')
    for (const [k,r] of s.pair.entries()) {
      const v = k ? defaults : s.v, old = prev[k]
      assert(Object.values(r).every(Number.isFinite))
      assert(r.P>0 && r.kids>=0 && r.workers>=0 && r.old>=0)
      assert(r.heritage>=0 && r.heritage<=100 && r.service>=0 && r.service<=1)
      assert(r.ore>=0 && r.ore<=old.ore && r.coal>=0)
      assert(r.forest>=0 && r.forest<=20 && r.farmland>=0 && r.urban<=25)
      near(r.kids+r.workers+r.old, r.P, 'age groups')
      near(r.P, old.P + r.born - r.died + r.flow, 'population')
      near(r.farmland+r.urban+r.forest+v.park+v.plant, 100, 'land')
      near(r.coal+r.fossil, old.coal, 'fuel')
      near(r.green+r.fossil+r.gap, old.P*v.demand, 'energy')
      const need = r.farmland*1e5 + old.P*v.use
      near(min(need,v.supply*1000)+r.short, need, 'water')
      if (!v.supply) near(r.crop, 0, 'no irrigation')
    }
    years++
  }
  advance(s)
  assert.equal(s.history.length,365)
}

// No spurious sample dispersion from floating-point cancellation. Recompute
// pinned baselines after migration rather than trusting obsolete derived values.
for (const [i] of models.entries()) {
  const c = fresh(i)
  c.samples = 100
  c.error = 0
  advance(c)
  assert.equal(c.history[0][2], c.history[0][1])
  assert.equal(c.history[0][3], 0)
  c.samples = 1
  advance(c)
  assert.equal(c.history[1][3], null)
}
const oldRun = run(37, { Q: 200 }, 24)
oldRun.base = {v: {...oldRun.v,Q: 400}, history: Array(24).fill([0,1e6])}
Lab.restore(oldRun)
near(Lab.save().base.history[23][1],0,'replayed old daily energy balance')
console.log('Science checks passed:', seen.size, 'catalogue IDs,', corners, 'physical corners,',
  years, 'annual district pairs,', comparisons, 'numerical comparisons.')
