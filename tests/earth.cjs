const assert = require('node:assert/strict')
global.window = global
global.document = { createElement: () => ({}) }
require('../src/earth-data.js')
require('../src/earth.js')
const R = 6371.0088
const near = (x, y) => assert(Math.abs(x - y) < 1e-7, [x, y])
near(Earth.metric([0, 0], [1, 0])[0], (R * Math.PI) / 180)
near(Earth.metric([179, 0], [-179, 0])[0], (2 * R * Math.PI) / 180)
near(Earth.metric([-2, -10], [-2, 5])[1], 0)
near(Earth.metric([0, 0], [1, 0])[1], 90)
near(
  Earth.area([
    [0, 0],
    [90, 0],
    [0, 90],
  ]),
  (Math.PI * R ** 2) / 2,
)
assert.equal(Earth.layers().length, 25)
assert.equal(EarthData.countries.length, 177)
assert.equal(EarthData.cities.length, 1251)
assert.deepEqual(EarthData.wb, {})
assert(!Earth.layers().some(k => /^w[0-9]+$/.test(k)))
Earth.restore({...Earth.save(),reference:0})
assert.equal(Earth.save().reference,-1)
console.log('Earth: spherical geometry, 25 published layer keys and offline gazetteer passed')
const initial = Earth.save()
Earth.restore({
  lat: 500,
  lon: -456,
  zoom: -1,
  projection: 2,
  region: {},
  controls: { grid: [false, 'bad'] },
})
assert.equal(Earth.info().lon, -180)
assert(Earth.info().lat < 86)
assert.equal(Earth.info().zoom, 0.55)
assert.equal(Earth.save().controls.grid[0], false)
Earth.restore(initial)
assert.deepEqual(Earth.save(), initial)
console.log('Earth: save / validation / restore passed')

assert.equal(EarthData.tiles.length, 72)
assert(EarthData.tiles.every((data) => data.startsWith('data:image/jpeg;base64,')))
assert.equal(Earth.tileStats().resident, 0)
console.log('Earth: 72 embedded high-detail JPEG tiles, initially uncached')
