const assert = require('node:assert/strict')
require('../src/engine.js')
require('../src/field.js')
const {
  missions,
  tools,
  vars,
  raster,
  basin,
  paths,
  sampling,
  rng,
  stats,
  point,
  idx,
  lonlat,
  grid,
  bufferDist,
  area,
  length,
  bearing,
  inside,
  geo,
  fromGeo,
  csv,
  readCSV,
  interpolate,
} = Field.api
const near = (a, b) => assert.ok(Math.abs(a - b) < 1e-8, a + ' != ' + b)
const square = [
  [0, 0],
  [3, 0],
  [3, 3],
  [0, 3],
]
near(area(square), 9)
near(length(square), 9)
near(bufferDist([2, 2], square), 1)
assert(inside([1, 1], square))
assert(!inside([-1, 0], square))
near(bearing(0, -1), 0)
near(bearing(1, 0), 90)
near(bearing(-1, 0), 270)
for (let i = 0; i < 4096; i++) {
  const p = point(i, 64)
  assert.equal(idx(p, 64), i)
  grid(lonlat(p, 100), 100).forEach((v, k) => near(v, p[k]))
}
const s = Engine.create()
const f = [{ type: 'Polygon', p: square, props: { name: '海岸' } }]
const [g] = fromGeo(geo(f, 100), s)
assert.equal(g.props.name, f[0].props.name)
near(area(g.p), 9)
assert.throws(() => fromGeo(geo(f, 4000), s))
const note = '你好,"quote"\nX'
assert.equal(readCSV(csv([{ note }]))[0].note, note)
assert.throws(() => readCSV('"abc'))
near(
  interpolate(
    [0, 1],
    [
      { p: [0, 0], v: 5 },
      { p: [0, 2], v: 10 },
    ],
    'v',
  ),
  7.5,
)
near(
  interpolate(
    [0, 0],
    [
      { p: [0, 0], v: 5 },
      { p: [0, 0], v: 11 },
    ],
    'v',
  ),
  8,
)
let { sd, m, b, r } = stats([1, 2, 3], [7, 9, 11])
near(sd, 2)
near(m, 2)
near(b, 5)
near(r, 1)
assert(Number.isNaN(stats([1], [1]).r))
s.water.fill(0)
s.z.fill(0)
let L = raster(s, [0, 0])
assert(Number.isNaN(L.aspect[1]))
near(L.slope[2], 0)
near(paths(L, 64, 0).cost[65], Math.sqrt(2) * 1.2)
s.z = L.A.map((i) => 100 * (63 - (i % 64)))
L = raster(s, [0, 0])
near(L.slope[0], 45)
near(L.aspect[63], 90)
assert.equal(basin(L, 63).size, 64)
assert.equal(basin(L, 0).size, 1)
for (let mode of [0, 1, 2]) {
  const sample = () => sampling(L.A, 17, mode, rng(42), L, 'z')
  assert.deepEqual(sample(), sample())
  assert.equal(new Set(sample()).size, 17)
}
assert.equal(new Set(missions.map((m) => m[0])).size, 20)
assert.equal(new Set(tools.map((m) => m[0])).size, 32)
for (let ix = 0; ix < Engine.regions.length; ix++) {
  let state = Engine.create(ix, 137)
  Engine.step(state)
  let layer = raster(state, [0, 0])
  for (let [zh, en, a, c, x, y] of missions) {
    assert(zh && en && a && c)
    for (let k of [x, y]) {
      assert(vars[k])
      if (k === 'minutes') {
        assert(layer[k].every((v, i) => (state.z[i] < 0 ? v === Infinity : Number.isFinite(v))))
      } else assert(layer[k].every(Number.isFinite))
    }
  }
  for (let i of layer.A) assert(layer.flow[i] === i || layer.z[layer.flow[i]] < layer.z[i])
}
console.log(
  'GIS analytics, exchange, 20 mission variable pairs across ' +
    Engine.regions.length +
    ' regions and 32 unique tool entries passed',
)
