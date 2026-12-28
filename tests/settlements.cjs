'use strict'
// Counterfactual at two otherwise identical settlements. Locations are 3 km apart.
const assert = require('node:assert/strict')
require('../src/engine.js')
const E = globalThis.Engine
const west = 32 * 64 + 17, east = west + 30
const base = E.create(0, 2050)
Object.assign(base,{rain: 0, temp: 20, growth: 0, goalKey: 'traffic', budget: 20000, free: false})
for (const [name, value] of Object.entries({
  z: 80, veg: .5, soil: 140, water: 0, sediment: 0, pop: 0, pollution: 0, income: 24
})) base[name].fill(value)
base.pop[west] = base.pop[east] = 200
E.rebuild(base)
function run(id, site) {
  const s = structuredClone(base)
  if (id) assert.equal(E.place(s,id,site),'')
  const rows = {}
  const read = i => Object.fromEntries(
    ['income','pop','pollution','access','stress','soil'].map(k=>[k,s[k][i]])
  )
  for (let d=1;d<=180;d++) {
    // Check the initial wet soil through day 12 and the later depletion.
    const before = s.pop[west]+s.pop[east]
    E.step(s)
    assert.ok(Math.abs(s.balance)<1e-4)
    if (d<=12) assert.ok(Math.abs(s.ledger.consumed-.12*before)<1e-8)
    if ([2,12,60,180].includes(d)) rows[d] = {
      west: read(west),east: read(east), spent:s.spent, consumed:s.ledger.consumed
    }
  }
  return rows
}
const control=run('',west), results={control}
for (const id of ['factory','rail']) {
  const a=run(id,west), b=run(id,east)
  results[id]=a
  results[id+'East']=b
  for (const day of [2,12,60,180]) {
    assert.deepEqual(a[day].west,b[day].east)
    assert.deepEqual(a[day].east,b[day].west)
    assert.deepEqual(a[day].east,control[day].east)
    assert.equal(a[day].spent,b[day].spent)
  }
  assert.deepEqual(a[2].west,control[2].west)
  assert.ok(a[12].west.income>control[12].west.income)
  assert.ok(a[12].west.pop>control[12].west.pop)
  assert.ok(a[12].consumed>control[12].consumed)
  assert.ok(a[12].west.soil<control[12].west.soil)
  assert.equal(a[180].consumed,0)
}
assert.ok(results.rail[180].west.access>control[180].west.access)
assert.ok(results.rail[180].west.stress<control[180].west.stress)
assert.ok(results.factory[180].west.pollution>control[180].west.pollution)
if (process.argv.includes('--audit')) require('fs').writeFileSync(
  __dirname+'/../docs/settlements.json',JSON.stringify(results,null,2)+'\n')
console.log('Matched settlements, both sitings, 180 days: income, residents, water use, soil, pollution and transport checked.')
