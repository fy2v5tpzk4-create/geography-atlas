const assert = require('node:assert/strict')
require('../src/learn.js')

const { questions: q, tasks, check, terms, models } = Learn
assert.equal(q.length, 210)
assert.equal(new Set(q.map((x) => x.id)).size, 210)
assert.equal(terms.length, 60)
for (const t of terms) for (const pair of t) assert(pair.length === 2 && pair.every(Boolean))
for (let lang of [0, 1]) {
  const prompts = q.map((a) =>
    a.choices ? terms[a.term][a.mode][lang] : [models[a.model][1].split('|')[lang], a.a, a.b].join(' '),
  )
  assert.equal(new Set(prompts).size, 210)
}
for (const a of q) {
  assert(check(a, String(a.key)))
  for (const b of [null, '', '  ', 'NaN', 'Infinity', String(a.key + 0.01), String(a.key + 1)])
    assert(!check(a, b))
  if (a.choices) {
    assert.equal(a.choices.length, 4)
    assert.equal(new Set(a.choices).size, 4)
    assert.equal(a.choices[a.key], a.term)
    for (let i = 0; i < 4; i++) assert.equal(check(a, i), i === a.key)
  } else assert(Number.isFinite(a.key))
}
assert.equal(tasks.length, 30)
assert.equal(new Set(tasks.map((x) => x.prompt)).size, 30)
for(const task of tasks) {
  assert(!Object.hasOwn(task.q,'key'))
  assert.equal(task.prompt.split('|').length, 2)
}
assert.equal(new Set(q.map((a) => a.topic)).size, 12)
assert.equal(new Set(tasks.map((a) => a.topic)).size, 12)
Learn.restore({ answers: { q1: 2 }, text: { t2: 'reasoning' }, wrong: ['q1'] })
const a = Learn.save()
assert.equal(a.text.t2, 'reasoning')
a.wrong.length = 0
assert.equal(Learn.save().wrong.length, 1)
console.log('Learn: 210 practice questions, 30 open tasks, 60 terms and persistence passed')
