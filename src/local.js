const Local = (() => {
  let checkpoint = null,
    terrain,
    undoStack = [],
    redo = [],
    log = [],
    runs = [],
    history = [],
    base = null,
    layer = 'base',
    tool = 'inspect',
    picked = 2080,
    batch = [],
    origin = -1,
    scale = 1,
    type = 'dam',
    radius = 2,
    weights = [4, 2, 1, 1, 2],
    flat = false
  const challenge = () => Engine.challenges[s.challenge],
    types = () => Engine.types.filter((t) => !challenge() || challenge().allowed.includes(t.id)),
    def = (id) => Engine.types.find((t) => t.id === id),
    coord = (i) => `[${i % 64}, ${i >> 6}]`
  const loc = (o, k) => o[k + T('Zh', 'En')]
  const label = () =>
    T(
      ['治理效果', '成本控制', '社会公平', '环境影响', '长期可持续'],
      ['Effect', 'Economy', 'Equity', 'Environment', 'Sustainability'],
    )
  const fields = ['effect', 'cost', 'equity', 'environment', 'sustain']
  const save = () => ({ checkpoint, log, runs, history, weights, base, layer, picked, flat })
  function restore(p) {
    if (!p) return
    if (
      !Array.isArray(p.log) ||
      !Array.isArray(p.runs) ||
      !Array.isArray(p.history) ||
      !Array.isArray(p.weights) ||
      p.weights.length !== 5 ||
      !p.weights.every((x) => Number.isFinite(x) && x >= 0 && x <= 10) ||
      !Number.isInteger(p.picked) ||
      p.picked < 0 ||
      p.picked >= 4096
    )
      throw Error('invalid local save')
    for (const r of [p.base, ...p.runs, ...p.history])
      if (
        r &&
        Object.values(r).some(
          (x) =>
            !Number.isFinite(x) && !(Array.isArray(x) && x.length === 4096 && x.every(Number.isFinite)),
        )
      )
        throw Error('invalid result')
    checkpoint = p.checkpoint || null
    if (checkpoint) validateState(checkpoint.state)
    ;({
      log = [],
      runs = [],
      history = [],
      weights = [4, 2, 1, 1, 2],
      base = null,
      layer = 'base',
      picked = 2080,
      flat = false,
    } = p)
  }
  function reset() {
    restore({ log: [], runs: [], history: [], weights: [4, 2, 1, 1, 2], picked: 2080 })
    undoStack = []
    redo = []
    batch = []
    origin = -1
    tool = 'inspect'
    type = 'dam'
    scale = 1
  }
  function destroy() {
    terrain = null
    batch = []
    origin = -1
    tool = 'inspect'
  }
  function snapshot() {
    return { state: clone(s), log: log.slice(), history: history.slice() }
  }
  function before() {
    stop()
    invalidate()
    dirty = true
    undoStack.push(snapshot())
    if (undoStack.length > 12) undoStack.shift()
    redo = []
  }
  function undo(isRedo = false) {
    stop()
    invalidate()
    let from = isRedo ? redo : undoStack,
      to = isRedo ? undoStack : redo
    if (!from.length) return
    to.push(snapshot())
    let p = from.pop()
    s = p.state
    history = p.history
    log = p.log
    batch = []
    origin = -1
    dirty = true
    if (terrain) {
      left()
      tools()
      right()
      clock()
      refresh()
    }
  }
  function record(text) {
    log.push(`D${s.day} · ${text}`)
    if (log.length > 500) log.shift()
  }
  function mount() {
    if (!base) base = summary()
    if (!history.length) track()
    $('stage').innerHTML =
      '<canvas id="terrain" style="width:100%;height:100%;display:block;touch-action:none;cursor:crosshair"></canvas>'
    $('stage').style.background = 'radial-gradient(ellipse at center,var(--surface),var(--back) 78%)'
    terrain = new Terrain($('terrain'), act, (i) => {
      if (i >= 0 && $('hint'))
        $('hint').textContent = coord(i) + ' · ' + num(s.z[i]) + ' m · ' + num(s.water[i]) + ' mm'
    })
    if (!types().some((t) => t.id === type)) type = types()[0].id
    tools()
    left()
    right()
    refresh()
  }
  function refresh() {
    if (!terrain) return
    Object.assign(terrain, {
      s,
      batch,
      layer,
      flat,
      selected: picked,
      low,
      radius: ['build', 'batch'].includes(tool)
        ? def(type).radius * Math.sqrt(scale)
        : ['raise', 'lower', 'level', 'forest', 'lake', 'homes', 'soil', 'clear'].includes(tool)
          ? radius
          : 0,
    })
    terrain.request()
  }
  function tools() {
    let list = [
      ['inspect', '查询', 'Inspect'],
      ['build', '建设', 'Build'],
      ['batch', '规划', 'Plan'],
      ['move', '移动', 'Move'],
      ['remove', '拆除', 'Remove'],
      ['measure', '测距', 'Ruler'],
    ]
    $('float').innerHTML =
      `<div class="toolbox">${list.map(([id, a, b]) => `<button id="tool-${id}" class="${id === tool ? 'on' : ''}">${T(a, b)}</button>`).join('')}<button id="undo" title="Undo" ${undoStack.length ? '' : 'disabled'}>↶</button><button id="redo" title="Redo" ${redo.length ? '' : 'disabled'}>↷</button><button id="flat">${flat ? '3D' : '2D'}</button></div><div id="planbar" class="badge" style="pointer-events:auto!important;top:auto;bottom:54px;max-width:80%"></div>`
    dock(
      (f) => terrain.scale(f),
      () => terrain.home(),
    )
    list.forEach(([id]) => bind('tool-' + id, () => select(id)))
    bind('undo', () => undo())
    bind('redo', () => undo(true))
    bind('flat', () => {
      flat = !flat
      tools()
      refresh()
    })
    const guides = {
      inspect: T('点选网格查询 · 拖动旋转或平移', 'Inspect a cell · Drag to orbit or pan'),
      build: T('点选建设', 'Tap to build') + ' · ' + L(def(type)),
      move: T('先选设施，再选新址，重新付费施工', 'Pick facility then site. Rebuild at full cost'),
      remove: T('点选拆除 · 无退款', 'Tap to demolish · No refund'),
      measure: T('点选两处格心', 'Pick two cell centres'),
    }
    $('planbar').innerHTML =
      tool === 'batch'
        ? `${esc(L(def(type)))} × ${batch.length} · ${num(batch.length * def(type).cost * scale)} <button id="apply">${T('批量建设', 'Commit')}</button> <button id="cancel">${T('清空', 'Clear')}</button>`
        : esc(guides[tool] || T('点选地形应用笔刷', 'Tap to apply brush'))
    bind('cancel', () => select('batch'))
    bind('apply', () => {
      if (batch.length) commit(batch.map((i) => ({ id: type, i, scale })))
    })
  }
  function select(id) {
    tool = id
    batch = []
    origin = -1
    tools()
    refresh()
    if (innerWidth <= 910) $('space').classList.add('nl', 'nr')
  }
  function commit(items) {
    let candidate = clone(s)
    for (const f of items) {
      let err = Engine.place(candidate, f.id, f.i, f.scale)
      if (err) {
        toast(err)
        return
      }
    }
    before()
    s = candidate
    items.forEach((f) => record(L(def(f.id)) + ' ×' + f.scale + ' ' + coord(f.i)))
    batch = []
    tools()
    refresh()
    right()
  }
  function act(i) {
    picked = i
    const x = i % 64,
      y = i >> 6
    if (tool === 'build') {
      commit([{ id: type, i, scale }])
    } else if (tool === 'batch') {
      let err = Engine.check(s, type, i, scale)
      if (err) return toast(err)
      batch = batch.includes(i) ? batch.filter((j) => j !== i) : [...batch, i]
      tools()
    } else if (tool === 'move' || tool === 'measure') {
      if (origin < 0) {
        if (tool === 'move' && !s.facilities.some((f) => f.i === i))
          return toast(T('请点选已有设施', 'Pick a facility first'))
        origin = i
        toast(coord(i) + ' → …')
      } else {
        if (tool === 'measure') {
          const dx = x - (origin % 64),
            dy = y - (origin >> 6),
            dist = Math.hypot(dx, dy) * 100
          $('planbar').textContent =
            coord(origin) +
            ' → ' +
            coord(i) +
            ' · ' +
            num(dist) +
            ' m · ' +
            num(((Math.atan2(dx, -dy) * 180) / Math.PI + 360) % 360) +
            '° · Δz ' +
            num(s.z[i] - s.z[origin]) +
            ' m'
        } else {
          let trial = clone(s),
            err = Engine.move(trial, origin, i)
          if (err) return toast(err)
          before()
          s = trial
          record(coord(origin) + ' → ' + coord(i))
          tools()
        }
        origin = -1
      }
    } else if (tool === 'remove') {
      if (!s.facilities.some((f) => f.i === i)) return toast(T('此处没有设施', 'Empty site'))
      before()
      Engine.remove(s, i)
      record('− ' + coord(i))
      tools()
    } else if (tool !== 'inspect' && !challenge()) {
      before()
      const z = s.z[i]
      for (let j = 0; j < 4096; j++) {
        let d = Math.hypot(x - (j % 64), y - (j >> 6))
        if (d > radius) continue
        let k = 1 - d / (radius + 0.35)
        if (tool === 'raise' || tool === 'lower')
          s.z[j] = Math.max(-200, Math.min(1200, s.z[j] + k * (tool === 'raise' ? 25 : -25)))
        if (tool === 'level') s.z[j] = z
        if (tool === 'forest') s.veg[j] = 0.95
        if (tool === 'lake') s.water[j] = Math.min(5000, s.water[j] + k * 600)
        if (tool === 'soil') s.soil[j] = 100
        if (tool === 'homes') s.pop[j] = Math.min(4500, s.pop[j] + k * 450)
        if (tool === 'clear') {
          s.pop[j] = 0
          s.veg[j] = 0
          s.water[j] = 0
          s.soil[j] = 0
        }
      }
      Engine.rebuild(s)
      record(tool + ' ' + coord(i))
      tools()
    }
    refresh()
    right()
    if (innerWidth <= 910 && tool === 'inspect') $('space').classList.remove('nr')
  }
  function left() {
    const c = challenge(),
      t = def(type),
      all = types(),
      a = $('left'),
      scroll = a.scrollTop
    const layers = T(
      [
        '自然景观',
        '高程 · m',
        '坡度 · °',
        '水深 · mm',
        '植被覆盖',
        '人口 · 人/格',
        '积水风险',
        '目标压力',
      ],
      [
        'Landscape',
        'Height · m',
        'Slope · °',
        'Water · mm',
        'Cover',
        'People per cell',
        'Flood risk',
        'Pressure',
      ],
    )
    const ids = ['base', 'z', 'slope', 'water', 'veg', 'pop', 'risk', 'stress']
    const brush = [
      ['raise', '抬升', 'Raise'],
      ['lower', '降低', 'Lower'],
      ['level', '平整', 'Level'],
      ['forest', '造林', 'Plant'],
      ['lake', '蓄水', 'Water'],
      ['homes', '居民点', 'Settle'],
      ['soil', '土壤水', 'Moisten'],
      ['clear', '清理', 'Clear'],
    ]
    const knobs = [
      ['rain', '降雨', 'Rain', 0, 250, 'mm/d'],
      ['temp', '气温', 'Air', -10, 50, '°C'],
      ['wave', '波高', 'Waves', 0, 8, 'm'],
      ['growth', '自然增长', 'Growth', -10, 20, '%/yr'],
      ['budget', '预算', 'Budget', 0, 1e8, '¤'],
    ]
    a.innerHTML = `<div class="kicker">${T('合成区域', 'Synthetic region')} · 6.4 × 6.4 km</div>
   ${
     c
       ? `<h3>${L(Engine.regions[s.region])} · #${s.challenge + 1}</h3><select class="wide" id="challenge">${opt(
           Engine.challenges.map((o, j) => j + 1 + ' · ' + L(o)),
           s.challenge,
         )}</select><button id="restart" class="wide">${T('重新开始挑战', 'Restart challenge')}</button><p class="note">${loc(c, 'brief')}</p>`
       : `<div class="flex"><label>Seed</label><input class="grow" id="seed" type="number" value="${s.seed}"><button id="generate">${T('生成', 'Generate')}</button></div>`
   }
   <select id="overlay" class="wide">${opt(layers, ids.indexOf(layer))}</select>
   <div class="note">${[T('蓝色水体 · 白色建筑 · 绿色植被', 'Water blue · Buildings white · Vegetation green'), '0 → 350+ m', '0 → 20+°', '0 → 220+ mm', '0 → 100%', '0 → 350+', '0 → 100%', '0 → 100%'][ids.indexOf(layer)]}</div>
   <hr><h3>${T('设施库', 'Facilities')} · ${all.length}</h3><select id="catalog" class="wide">${Engine.groups
     .map(
       (g, k) =>
         `<optgroup label="${L(g)}">${all
           .filter((f) => f.group === k)
           .map((f) => `<option value="${f.id}" ${f.id === type ? 'selected' : ''}>${L(f)}</option>`)
           .join('')}</optgroup>`,
     )
     .join('')}</select>
   <div class="flex"><select class="grow" id="size">${opt(
     [1, 2, 3].map((x) => T('规模', 'Scale') + ' ×' + x),
     scale - 1,
   )}</select><button class="cta" id="build">${T('建设', 'Build')} · ${num(t.cost * scale)}</button></div>
   ${metric(T('施工 / 维护', 'Build / upkeep'), t.days * scale + ' d · ' + t.maintenance * scale + ' ¤/d')}${metric(T('作用半径 / 容量', 'Radius / capacity'), num(t.radius * Math.sqrt(scale) * 100, 0) + ' m · ' + t.capacity * scale)}
   <p class="note"><b class="warn">${loc(t, 'site')}</b><br>${loc(t, 'effect')}</p><button class="wide" id="advisor">${icon('compass')} ${T('咨询地理顾问', 'Consult advisor')}</button>
   ${
     c
       ? ''
       : `<hr><h3>${T('地形与土地利用', 'Terrain & land use')}</h3><div class="grid2">${brush.map(([id, a, b]) => `<button id="brush-${id}">${T(a, b)}</button>`).join('')}</div><label class="flex">${T('笔刷半径', 'Radius')}<input type="range" min="0" max="7" value="${radius}" id="radius" class="grow"></label>
   <hr><h3>${T('环境与资源', 'Conditions')}</h3><select class="wide" id="goal">${opt(
     Engine.themes.map(L),
     Engine.themes.findIndex((g) => g.metric === s.goalKey),
   )}</select>
   <label><input id="free" type="checkbox" ${s.free ? 'checked' : ''}> ${T('免费即时建设', 'Free instant builds')}</label>
   ${knobs.map(([id, a, b, min, max, unit]) => `<label class="metric">${T(a, b)} <input type="number" style="width:84px" id="set-${id}" min="${min}" max="${max}" step="any" value="${s[id]}"> ${unit}</label>`).join('')}`
   }`
    a.scrollTop = scroll
    bind('challenge', (e) => resetState(Engine.start(+e.target.value)), 'onchange')
    bind('restart', () => resetState(Engine.start(s.challenge)))
    bind('generate', () => resetState(Engine.create(s.region, +$('seed').value >>> 0)))
    bind(
      'overlay',
      (e) => {
        layer = ids[+e.target.value]
        left()
        refresh()
      },
      'onchange',
    )
    bind(
      'catalog',
      (e) => {
        type = e.target.value
        left()
        tool = 'build'
        batch = []
        tools()
        refresh()
      },
      'onchange',
    )
    bind(
      'size',
      (e) => {
        scale = 1 + Number(e.target.value)
        left()
        tools()
        refresh()
      },
      'onchange',
    )
    bind('build', () => select('build'))
    bind('advisor', advisor)
    brush.forEach(([id]) => bind('brush-' + id, () => select(id)))
    bind(
      'radius',
      (e) => {
        radius = +e.target.value
        refresh()
      },
      'oninput',
    )
    bind(
      'goal',
      (e) => {
        before()
        s.goalKey = Engine.themes[+e.target.value].metric
        Engine.rebuild(s)
        s.base = s.pressure
        tools()
        right()
        refresh()
      },
      'onchange',
    )
    bind(
      'free',
      (e) => {
        before()
        s.free = e.target.checked
        tools()
      },
      'onchange',
    )
    knobs.forEach(([id, , , min, max]) =>
      bind(
        'set-' + id,
        (e) => {
          before()
          s[id] = Math.max(min, Math.min(max, +e.target.value))
          e.target.value = s[id]
          Engine.rebuild(s)
          record(id + ' ' + s[id])
          tools()
          right()
          refresh()
        },
        'onchange',
      ),
    )
  }
  function summary() {
    const st = Engine.stats(s),
      v = Engine.score(s, weights)
    return {
      day: s.day,
      budget: s.budget,
      pressure: s.pressure,
      total: v.total,
      spent: st.spent,
      risk: st.risk,
      water: st.water,
      pop: st.population,
      veg: st.vegetation,
      income: st.income,
      map: s.stress.slice(),
    }
  }
  function right() {
    const a = $('right'),
      scroll = a.scrollTop,
      c = challenge(),
      st = Engine.stats(s),
      v = Engine.score(s, weights),
      i = picked
    const item = s.facilities.find((f) => f.i === i)
    const r = history.slice(-100),
      points = r
        .map((p, j) => [3 + (j * 209) / Math.max(1, r.length - 1), 50 - p.pressure * 46].join(','))
        .join(' ')
    a.innerHTML = `<div class="kicker">${T('区域监测', 'Region monitor')} · D${s.day}${c ? ' / ' + c.limit : ''}</div>
   <div class="flex"><h2 class="grow">${num(s.budget, 0)} ¤</h2><h2 style="color:var(--accent)">${num(v.total)} / 100</h2></div>
   ${c ? `<div class="note warn">${v.won ? T('目标已达成', 'Goals met') : s.day > c.limit ? T('已超期', 'Overdue') : T('限期内运营设施', 'Activate before deadline')} · ≥ ${c.target}<br>${s.day > c.limit ? T('对截止日基线', 'vs deadline baseline') : T('相对无建设压力', 'Pressure vs no build')} ${num(v.pressure)}% ≤ ${c.goal}%</div>` : ''}
   <div class="grid2"><button id="anchor">${T('设定起点', 'Set baseline')}</button><button id="branch" ${checkpoint ? '' : 'disabled'}>${T('返回起点', 'Rewind')} ${checkpoint ? 'D' + checkpoint.state.day : ''}</button><button id="compare">${T('记录方案', 'Snapshot')}</button><button id="report">${T('分析报告', 'Report')}</button></div>
   ${metric(T('人口', 'Population'), num(st.population, 0))}${metric(T('积水暴露', 'Flood exposure'), num(st.risk) + '%')}${metric(T('地表水', 'Surface water'), num(st.water, 0) + ' m³')}${metric(T('植被', 'Vegetation'), num(st.vegetation) + '%')}${metric(T('日维护', 'Daily upkeep'), st.maintenance + ' ¤')}
   <small>${T('目标压力', 'Pressure')} · ${num(s.pressure * 100, 2)} %</small>
   ${r.length > 1 ? `<svg viewBox="0 0 216 54" style="width:100%;background:var(--back)"><polyline stroke="var(--accent)" fill="none" stroke-width="2" points="${points}"/></svg>` : ''}
   <hr><h3>${icon('pin')} ${T('网格', 'Cell')} ${coord(i)}</h3>
   ${metric(T('海拔', 'Height'), num(s.z[i]) + ' m')}${metric(T('水深', 'Water'), num(s.water[i]) + ' mm')}${metric(T('人口', 'People'), num(s.pop[i], 0))}${metric(T('流出量', 'Outflow'), num(s.flow[i]) + ' mm/d')}${metric(T('收入', 'Income'), num(s.income[i]) + ' ¤/d')}${metric(T('压力', 'Stress'), num(s.stress[i] * 100) + '%')}
   ${
     item
       ? `<div class="note"><b>${L(def(item.id))} ×${item.scale}</b> · ${T('改规模按新建计费，重新施工', 'A change restarts construction at full cost')}</div>
    <div class="grid2">${[1, 2, 3]
      .filter((j) => j !== item.scale)
      .map((j) => `<button id="refit${j}">×${j} · ${s.free ? '0' : def(item.id).cost * j} ¤</button>`)
      .join('')}</div>`
       : ''
   }
   <h3 style="margin-top:12px">${T('工程', 'Projects')} · ${s.facilities.length}</h3>
   ${s.facilities.map((f, j) => `<button class="tile" id="fac${j}">${j + 1} · ${L(def(f.id))}<small>×${f.scale} · ${f.active ? '✓' : f.remaining ? f.remaining + ' d' : Engine.suitable(s, f) ? T('维护费不足', 'Upkeep unpaid') : T('地形不符', 'Unsuitable site')} ${coord(f.i)}</small></button>`).join('')}`
    if (item)
      for (const j of [1, 2, 3])
        bind('refit' + j, () => {
          const trial = clone(s),
            err = Engine.refit(trial, i, j)
          if (err) return toast(err)
          before()
          s = trial
          record(L(def(item.id)) + ' ' + coord(i) + ' ×' + item.scale + ' → ×' + j)
          select('inspect')
          right()
          refresh()
        })
    const reading = item?.reading
    if (reading)
      a.insertAdjacentHTML(
        'beforeend',
        metric(
          T('监测站', 'Monitor') + ' D' + Number(reading.day),
          num(reading.water) + ' mm · ' + num(reading.flow) + ' mm/d',
        ) +
          metric(
            T('风险 / 污染', 'Risk / load'),
            num(reading.risk * 100) + '% · ' + num(reading.pollution),
          ),
      )
    a.scrollTop = scroll
    s.facilities.forEach((f, j) =>
      bind('fac' + j, () => {
        picked = f.i
        right()
        refresh()
      }),
    )
    bind('anchor', () => {
      stop()
      invalidate()
      checkpoint = snapshot()
      right()
      toast(
        T(
          '起点已保存。记录方案后可回到同一状态重试。',
          'Baseline set. Store a snapshot, rewind and try a second plan.',
        ),
      )
    })
    bind('branch', () => {
      if (!checkpoint) return
      before()
      const a = clone(checkpoint)
      s = a.state
      log = a.log
      history = a.history
      record(T('重新规划', 'New plan'))
      left()
      right()
      select('inspect')
      clock()
    })
    bind('compare', () => {
      runs.push(summary())
      if (runs.length > 10) runs.shift()
      toast(T('已记录方案', 'Stored plan') + ' ' + runs.length)
    })
    bind('report', report)
  }
  function advisor() {
    stop()
    const f = Engine.advice(s)
    if (!f) return toast(T('未找到适用且预算充足的选址', 'No suitable affordable site'))
    const trial = clone(s),
      ref = clone(s)
    Engine.place(trial, f.id, f.i)
    const days = def(f.id).days + 2
    for (let j = 0; j < days; j++) {
      Engine.step(trial)
      Engine.step(ref)
    }
    picked = f.i
    refresh()
    modal(
      T('地理顾问', 'Advisor'),
      `<h3>${coord(f.i)} · ${L(def(f.id))}</h3><p>${L(f)}</p>${metric(T('预测压力 · 对照 → 建设', 'Projected pressure · Control → Build') + ' D+' + days, num(ref.pressure * 100, 3) + '% → ' + num(trial.pressure * 100, 3) + '%')}<p class="note">${T('同一气候下的教学估算，局部防护可能转移压力。确认后才施工。', 'Constant climate approximation. Local protection may displace pressures. Confirm to build.')}</p><button class="cta" id="approve">${T('确认建设', 'Confirm build')}</button>`,
    )
    bind('approve', () => {
      closeModal()
      commit([f])
    })
  }

  function heat(a) {
    let c = document.createElement('canvas')
    c.width = c.height = 192
    let g = c.getContext('2d')
    a.map.forEach((p, i) => {
      g.fillStyle = `rgb(${52 + 195 * p},${151 - 62 * p},${143 - 77 * p})`
      g.fillRect((i % 64) * 3, (i >> 6) * 3, 3, 3)
    })
    return '<img width="150" alt="D' + a.day + '" src="' + c.toDataURL() + '">'
  }
  function matchedReport() {
    const audit = Engine.impact(s)
    if (!audit)
      return s.challenge < 0
        ? ''
        : `<p>${T('已过期限，压力比仍以截止日为基线，不做同日比较。', 'Past deadline. Pressure is relative to the deadline baseline. No paired map available.')}</p>`
    const { zones, worst, reference } = audit
    const maintenance = Engine.stats(s).maintenance
    const avg = (value, p) => (p ? num((100 * value) / p, 3) + '%' : '—')
    return `<section id="paired-results"><h3>${T('同日无建设对照', 'Matched no-build control')} · D${s.day} · ${T('种子', 'Seed')} ${s.seed}</h3>
      <p>${T('目标压力 · 对照 → 方案', 'Pressure · Control → Plan')}　${num(100 * reference, 3)}% → ${num(100 * s.pressure, 3)}% · ${T('每千点支出降低的百分点', 'Point drop per 1,000 credits')} ${s.spent ? num(((reference - s.pressure) * 1e5) / s.spent, 3) : '—'}</p>
      <div>${heat(audit)}  ${heat({ map: s.stress, day: s.day })}</div>
      <p>${T('左为对照，右为方案。按对照当日人口与人均收入分组，两列使用同一组居民。恶化区和最大增量格采用压力升高至少 1 个百分点的课堂门槛。新增负担计入所有正增量乘人口。', 'Left control, right plan. Both columns use control populations and income groups. Worse and the hotspot use a 1 percentage point increase threshold. Added burden sums positive changes times population.')}</p>
      <div style="overflow:auto"><table><tr>${T(
        ['收入组', '人数', '对照', '方案', '恶化区人数', '新增负担 · 人当量'],
        ['Income', 'People', 'Control', 'Plan', 'Worse', 'Added equivalents'],
      )
        .map((x) => '<th>' + x + '</th>')
        .join('')}</tr>
      ${zones.map((z, j) => `<tr><td>${j ? T('高于均值', 'Above mean') : T('不高于均值', 'At or below mean')}</td><td>${num(z.pop, 0)}</td><td>${avg(z.control, z.pop)}</td><td>${avg(z.plan, z.pop)}</td><td>${num(z.worse, 0)}</td><td>${num(z.extra, 2)}</td></tr>`).join('')}</table></div>
      <p>${worst ? T('负担增量最大格', 'Largest increase in burden') + ' ' + coord(worst.i) + ' · +' + num(worst.delta * 100, 3) + T(' 个百分点', ' pp') : T('无居民格升高达到 1 个百分点。', 'No populated cell rose by 1 percentage point.')}</p>
      <p>${T('假设全部工程投入运营且无新增收入，现有余额可支付的完整维护日数', 'Full days of upkeep affordable with all works active and no new revenue')} · ${maintenance ? Math.floor(s.budget / maintenance) : '—'} d</p></section>`
  }
  function report() {
    const current = summary(),
      v = Engine.score(s, weights),
      all = [base, ...runs, current],
      c = challenge()
    const table = `<div style="overflow:auto"><table><thead><tr>${T(
      ['方案', '日', '支出', '压力 %', '积水暴露 %', '人口', '覆盖 %', '收入', '收益¹'],
      ['Plan', 'Day', 'Cost', 'Pressure %', 'Exposure %', 'People', 'Cover %', 'Income', 'Gain¹'],
    )
      .map((x) => '<th>' + x + '</th>')
      .join('')}</tr></thead><tbody>
   ${all.map((p, i) => `<tr>${[i === 0 ? T('初始', 'Initial') : i === all.length - 1 ? T('当前', 'Now') : i, p.day, p.spent, p.pressure * 100, p.risk, p.pop, p.veg, p.income, p.spent ? ((base.pressure - p.pressure) * 1e5) / p.spent : '—'].map((x) => '<td>' + (typeof x === 'number' ? num(x, 3) : esc(x)) + '</td>').join('')}</tr>`).join('')}</tbody></table></div>`
    let html = `<h2>${esc(L(c || Engine.regions[s.region]))} · D${s.day}</h2><p>${T('合成教学模型，不用于工程设计与应急。绿色压力低，红色压力高。', 'Educational simulation only. No engineering or emergency use. Green means low stress and red high.')}</p>
   ${matchedReport()}${table}<p>${T('¹ 相对于初始状态，每支出千点的压力下降百分点。包括自然演化，非因果效应。', '¹ Pressure drop in percentage points per 1000 spent since start. Includes natural evolution, not a causal estimate.')}</p>
   ${all.map((p, i) => '<span style="display:inline-block;margin:3px">' + i + ' · D' + p.day + '<br>' + heat(p) + '</span>').join('')}
   <p>${label()
     .map((x, i) => x + ' ×' + weights[i] + ' · ' + num(v[fields[i]]))
     .join('　')} → ${num(v.total)}/100</p>
   ${c ? `<p>${T('相对无建设压力（超过 100% 表示恶化）', 'Unmanaged pressure ratio (above 100% means worse)')} · ${num(v.pressure, 3)}%</p>` : ''}
   <p>ΔV ${T('水量残差', 'Water residual')} · ${s.balance.toExponential(3)} m³</p>
   <details open><summary>${T('操作历史', 'History')}</summary>${log.map(esc).join('<br>')}</details>`
    if (s.ledger) {
      const ledger = s.ledger,
        keys = ['initial', 'rain', 'evaporation', 'consumed', 'drain', 'out', 'final']
      html +=
        '<h3>' +
        T('最近一日水量平衡 · m³', 'Last daily water balance · m³') +
        '</h3><table>' +
        keys
          .map(
            (k, i) =>
              '<tr><td>' +
              T(['期初', '降雨', '蒸散', '取用', '排水', '边界流出', '期末'][i], k) +
              '</td><td>' +
              num(ledger[k], 3) +
              '</td></tr>',
          )
          .join('') +
        '</table>'
    }
    modal(
      T('治理分析', 'Plan analysis'),
      `<div class="row"><button id="html">HTML</button><button id="doc">Word .docx</button><button id="csv">CSV</button><button id="printR">PDF</button></div><div class="card"><summary>${T('评分权重', 'Weights')}</summary>${label()
        .map(
          (x, i) =>
            `<label class="metric">${x}<input type="range" min="0" max="10" value="${weights[i]}" id="w${i}"></label>`,
        )
        .join('')}</div>${html}`,
    )
    label().forEach((_, i) =>
      bind(
        'w' + i,
        (e) => {
          weights[i] = +e.target.value
          if (!weights.some((x) => x)) weights = [4, 2, 1, 1, 2]
          report()
          right()
        },
        'onchange',
      ),
    )
    const body =
      '<!doctype html><meta charset="utf-8"><title>Geography Atlas</title><style>body{font:15px/1.6 system-ui;max-width:960px;margin:2em auto}td,th{padding:6px;border:1px solid #b8ccd3}table{border-collapse:collapse}</style>' +
      html
    bind('html', () => download('Atlas.html', body, 'text/html'))
    bind('doc', () => download('Atlas.docx', reportDocument(body)))
    bind('csv', () =>
      download(
        'Atlas.csv',
        'day,budget,pressure,score,spent,risk_percent,water_m3,pop,cover_percent,income\n' +
          history.map((o) => Object.values(o).join(',')).join('\n'),
        'text/csv',
      ),
    )
    bind('printR', () => window.print())
  }
  function track() {
    let p = summary()
    delete p.map
    history.push(p)
    if (history.length > 3000) history.shift()
  }
  function update() {
    track()
    if ($('set-budget') && document.activeElement !== $('set-budget')) $('set-budget').value = s.budget
    right()
    refresh()
    if (challenge() && (Engine.score(s, weights).won || s.day === challenge().limit)) {
      stop()
      toast(
        Engine.score(s, weights).won ? T('治理达标', 'Goal reached') : T('已到期限', 'Deadline reached'),
      )
    }
  }
  return {
    mount,
    destroy,
    track,
    update,
    save,
    restore,
    reset,
    undo,
    measure: () => select('measure'),
    resize: refresh,
    report,
  }
})()
