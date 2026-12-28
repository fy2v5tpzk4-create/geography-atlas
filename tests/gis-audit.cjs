// Analytic fixtures. No Engine import, generated expected map, network, or external data.
const assert = require('node:assert/strict')
require('../src/field.js')
const G = Field.api
let checks = 0
function near(x, expected, tolerance = 1e-9) {
  assert(Number.isFinite(x) && Math.abs(x - expected) <= tolerance, x + ' versus ' + expected)
  checks++
}
function state(n = 8) {
  const fill = (v) => Array(n * n).fill(v)
  return {
    n,
    cell: 100,
    z: fill(20),
    veg: fill(0),
    water: fill(0),
    pop: fill(1),
    risk: fill(0.125),
    rain: 30,
    day: 4,
  }
}

// Exchange CRS is a local convention. Test against analytic degrees, not a real world location.
const corner = G.lonlat([64, 64], 100)
near(corner[0], 110 + 12800 / (111195 * Math.sqrt(3)), 1e-12)
near(corner[1], 30 - 6400 / 111195, 1e-12)
let maxMetres = 0
for (let i = 0; i < 65; i++)
  for (let j = 0; j < 65; j++) {
    const [x, y] = G.grid(G.lonlat([i, j], 100), 100)
    assert.deepEqual([x, y], [i, j])
    if (i === 64 || j === 64) continue
    const center = G.grid(G.lonlat([i + 0.5, j + 0.5], 100), 100)
    assert.equal(G.idx(center, 64), j * 64 + i)
    const err = Math.hypot(center[0] - i - 0.5, center[1] - j - 0.5) * 100
    maxMetres = Math.max(err, maxMetres)
  }
near(maxMetres, 0, 1e-8)
for (const width of [320, 511.5, 750, 1000]) {
  const sc = G.scale(64, 100, width)
  near(sc.metresPerPixel * width, 6400)
  near(sc.kmPixels * sc.metresPerPixel, 1000)
}
near(G.scale(64, 100, 1000).kmPixels, 156.25)
near(
  G.length([
    [0, 0],
    [3, 4],
  ]) * 100,
  500,
)
for (const [dx, dy, az] of [
  [0, -1, 0],
  [1, 1, 135],
  [-1, 0, 270],
  [-1, -1, 315],
])
  near(G.bearing(dx, dy), az)
assert(Number.isNaN(G.bearing(0, 0)))
const rect = [
  [0, 0],
  [4, 0],
  [4, 3],
  [0, 3],
]
near((G.area(rect) * 100 * 100) / 10000, 12)
near(G.area([...rect].reverse()), 12)
near(
  G.area([
    [0, 0],
    [3, 0],
    [0, 4],
  ]),
  6,
)
near(
  G.bufferDist(
    [1, 3],
    [
      [0, 0],
      [4, 0],
    ],
  ),
  3,
)
near(
  G.bufferDist(
    [7, 4],
    [
      [0, 0],
      [4, 0],
    ],
  ),
  5,
)
const world = G.geo([{ type: 'Polygon', p: rect, props: { id: 1 } }], 100)
const ring = world.features[0].geometry.coordinates[0]
assert.deepEqual(ring[0], ring.at(-1))
let sign = 0
for (let i = 1; i < ring.length; i++) sign += ring[i - 1][0] * ring[i][1] - ring[i][0] * ring[i - 1][1]
assert(sign > 0, 'RFC 7946 exterior ring must be counterclockwise')
near(G.area(G.fromGeo(world, state())[0].p), 12)
assert.throws(() =>
  G.fromGeo(
    {
      type: 'FeatureCollection',
      features: [{ geometry: { type: 'Point', coordinates: ['110', '30'] } }],
    },
    state(),
  ),
)

// Rising 3 m east and 4 m south per 100 m. The downslope vector points north-west.
const s = state()
s.z = s.z.map((_, i) => 20 + 3 * (i % 8) + 4 * Math.floor(i / 8))
s.water.fill(125)
const L = G.raster(s, [0.5, 0.5])
for (const i of L.A) {
  near(L.slope[i], 2.862405226111748)
  near(L.aspect[i], 323.13010235415595)
  near(L.velocity[i], (0.25 * Math.sqrt(0.05)) / 0.035)
  near(L.erosion[i], 10)
  near(L.infil[i], 100 / 6)
  near(L.risk[i], 12.5)
  near(L.trips[i], 2)
}
assert.equal(G.basin(L, 0).size, 64)
assert.equal(L.flow[9], 0)
const selected = L.A.filter((i) => G.inside(G.point(i, 8), rect))
assert.equal(selected.length, 12)
const zone = G.zone(selected, L.water, 'water', 100)
near(zone.hectares, 12)
near(zone.mean, 125)
near(zone.total, 15000)
near(G.zone(selected, L.pop, 'pop', 100).total, 12)
assert(Number.isNaN(G.zone(selected, L.risk, 'risk', 100).total))
assert.equal(G.quadrat([0, 0], 8, 100, 100).ids.length, 4)
assert.equal(G.quadrat([4, 4], 8, 100, 100).ids.length, 9)
near(G.average([359, 1, NaN], 'aspect'), 0)
assert(Number.isNaN(G.average([90, 270], 'aspect')))
const sample = [
  { p: [0, 0], aspect: 350, z: 10 },
  { p: [3, 0], aspect: 10, z: 40 },
]
near(G.interpolate([1, 0], sample, 'z'), 16)
near(G.interpolate([1.5, 0], sample, 'aspect'), 0)
assert(Number.isNaN(G.interpolate([1, 0], [], 'z')))

// Folded transect, length 700 m, endpoint displacement only 500 m.
const path = [
  [0.5, 0.5],
  [3.5, 0.5],
  [3.5, 4.5],
]
const stations = G.transect(path, 8, 100)
assert.equal(stations.length, 8)
for (let i = 0; i < 8; i++) {
  near(stations[i].metres, 100 * i)
  assert.deepEqual(stations[i].p, [0.5 + Math.min(i, 3), 0.5 + Math.max(0, i - 3)])
}
const profile = G.profile(path, s)
assert.equal(profile.length, 22)
for (let i = 0; i < 8; i++) {
  near(profile[3 * i].metres, 100 * i)
  near(profile[3 * i].z, 20 + 3 * Math.min(i, 3) + 4 * Math.max(0, i - 3))
}
assert.deepEqual(
  G.profile(
    [
      [0.5, 0.5],
      [0.5, 0.5],
    ],
    s,
  ),
  [],
)

// Walking grid permits cardinal and diagonal moves. Test the octile optimum.
const plain = state()
let routes = G.paths(G.raster(plain, [0, 0]), 8, 0)
near(routes.cost[35], 1.2 * (3 * Math.SQRT2 + 1))
near(G.length(routes.to(35)), 3 * Math.SQRT2 + 1)
plain.z = plain.z.map((v, i) => (i % 8 === 2 ? -2 : v))
routes = G.paths(G.raster(plain, [0, 0]), 8, 0)
assert.equal(routes.cost[35], Infinity)
assert.deepEqual(routes.to(35), [])
assert.deepEqual(G.paths(G.raster(plain, [0, 0]), 8, 2).to(1), [])

const fit = G.stats([0, 1, 2], [5, 3, 1])
near(fit.r, -1)
near(fit.m, -2)
near(fit.b, 5)
near(fit.my, 3)
near(fit.sd, 2)
const [row] = G.readCSV(
  G.csv([
    {
      distanceBasis: 'chainage',
      dist: 700,
      water: 125,
      aspect: NaN,
      unit: 'water',
      errorUnit: 'mm',
      error: 1,
    },
  ]),
)
assert.equal(row.aspect, '')
assert.equal(row.distanceBasis, 'chainage')
assert.equal(row.errorUnit, 'mm')
assert.equal(row.dist, '700')
console.log(
  'GIS analytic checks passed:',
  checks,
  'numeric comparisons plus geometry/IO assertions. Maximum cell-centre round-trip error (m):',
  maxMetres,
)
