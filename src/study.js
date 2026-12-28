// Separate, replayable notebooks for the three controlled experiments.
const Study = (() => {
  const SE = StudyEngine,
    cases = SE.cases
  let c, r, data, book, tool, scale, editing, layer, view, day, cell, dots, origin, zoom, cut
  let observer,
    narrow,
    host,
    left,
    right,
    task,
    turn = 0,
    clockId,
    paintId,
    pending,
    workerOK,
    lastRun
  let memory = new Map(),
    hover = null,
    undo = [],
    drag = new Map(),
    gesture = null
  const getType = (id) => Engine.types.find((t) => t.id === id)
  const coord = (i) => `[${i % 64}, ${i >> 6}]`
  const clean = () => ({ plan: [], pins: [], conclusion: '', ran: false, other: null })
  const field = (key) => c[key + T('Zh', 'En')]
  const zonename = () => field('zone')
  const opp = () =>
    ({
      flood: T('北侧上游', 'Upstream north'),
      heat: T('中西街区', 'Centre & west'),
      slide: T('高位坡地', 'Upper slopes'),
    })[c.id]
  const n = (x, p = 2) => num(x, p),
    pct = (x) => n(x) + '%',
    signed = (x, p = 2) => (x > 0 ? '+' : '') + n(x, p)
  const name = (id) => (id === 'retrofit' ? T('反光改造', 'Reflective retrofit') : L(getType(id)))
  const total = (p) => p.reduce((a, f) => a + getType(f.id).cost * f.scale, 0)
  const active = () => r && book.ran && !pending
  const action = () => c.allowed.includes(tool)
  const identity = (x) => JSON.stringify(x.map((f) => [f.id, f.i, f.scale]))
  const btn = (id, text, on = false, extra = '') =>
    `<button id="st-${id}" class="${on ? 'on' : ''}" ${extra}>${text}</button>`
  const on = (id, fn, event) => bind('st-' + id, fn, event)
  const intro = () =>
    ({
      flood: T(
        '暴雨将贯穿河谷。哪些聚落最需要防护？检查上游泄水会不会加重下游积水。',
        'Storms cross the valley. Which settlements need protection? Check where diverted water arrives.',
      ),
      heat: T(
        '热浪来临，市中心人口密集。怎样降温又节水，并避免让东侧街区更热？',
        'Cool the dense centre during a heatwave. Conserve water and check for extra heat in the east.',
      ),
      slide: T(
        '连续降雨使陡坡失稳。找出坡面与坡脚受威胁的居民，检查治理后水流去向。',
        'Rain weakens steep slopes. Identify residents on and below them and trace redirected drainage.',
      ),
    })[c.id]
  const assumptions = () =>
    field('assume') +
    ' ' +
    T(
      '同一合成地形、初始人口及逐日天气。设施在事件前完工，只计一次性建设费，按距离衰减。风险指数不代表发生概率。',
      'Synthetic terrain, starting population and daily weather are held fixed. Projects are complete before day one. Cost is capital only. Influence decays with distance. Risk is an index, not a probability.',
    )
  function validate(p) {
    if (
      !p ||
      !cases.some((a) => a.id === p.id) ||
      !p.books ||
      typeof p.books !== 'object' ||
      Array.isArray(p.books)
    )
      throw Error('Invalid study')
    for (let [id, h] of Object.entries(p.books)) {
      if (
        !cases.some((a) => a.id === id) ||
        !Array.isArray(h.plan) ||
        SE.check(id, h.plan) ||
        !Array.isArray(h.pins) ||
        h.pins.length > 12 ||
        h.pins.some(
          (t) =>
            !Number.isInteger(t.i) ||
            t.i < 0 ||
            t.i > 4095 ||
            typeof t.note !== 'string' ||
            t.note.length > 160,
        ) ||
        typeof h.conclusion !== 'string' ||
        h.conclusion.length > 500 ||
        typeof h.ran !== 'boolean'
      )
        throw Error('Invalid notebook')
      if (
        h.other &&
        (!Array.isArray(h.other.plan) ||
          SE.check(id, h.other.plan) ||
          ['risk', 'secondary', 'displaced'].some((k) => !Number.isFinite(h.other.summary?.[k])))
      )
        throw Error('Invalid comparison')
    }
  }
  function mount(h, l, b, old, which) {
    host = h
    left = l
    right = b
    data = old ? clone(old) : { id: 'flood', books: {} }
    validate(data)
    $('space').classList.add('study')
    narrow = null
    adapt()
    $('bar').classList.add('studybar')
    openCase(which || data.id)
  }
  function save() {
    return clone(data)
  }
  function destroy() {
    observer?.disconnect()
    pause()
    abortRun()
    cancelAnimationFrame(paintId)
    paintId = 0
    drag.clear()
    gesture = null
    memory.clear()
    $('bar').classList.remove('studybar')
    r = null
    host = null
  }
  function abortRun() {
    turn++
    task?.terminate()
    task = null
    pending = false
  }
  function pause() {
    clearInterval(clockId)
    clockId = null
    if ($('st-play')) $('st-play').innerHTML = icon('play')
  }
  function openCase(id) {
    pause()
    abortRun()
    c = cases.find((a) => a.id === id) || cases[0]
    data.id = c.id
    book = data.books[c.id] ??= clean()
    tool = 'probe'
    scale = 1
    editing = -1
    layer = 'risk'
    view = 'before'
    day = -1
    cell = null
    cut = 0.5
    dots = true
    origin = [0, 0]
    zoom = 1
    hover = null
    undo = []
    memory.clear()
    r = null
    drag.clear()
    gesture = null
    $('bar').innerHTML =
      `<button class="st-side" id="st-left">${icon('left')} ${T('规划', 'Plan')}</button>
   ${cases.map((a, j) => btn(a.id, `<span>0${j + 1}</span> ${L(a)}`, a === c)).join('')}
   <div class="grow"></div>${btn('model', T('模型与天气', 'Model & weather'))}${btn('reset', '↺ ' + T('重置本案', 'Reset'))}
   <button id="st-report">${icon('download')} ${T('报告', 'Report')}</button>
   <button class="st-side" id="st-right">${T('数据', 'Data')} ${icon('right')}</button>`
    on('left', () => toggle('l'))
    on('right', () => toggle('r'))
    cases.forEach((a) =>
      on(a.id, () => {
        if (a !== c) {
          openCase(a.id)
          dirty = true
        }
      }),
    )
    on('model', model)
    on('reset', () => {
      modal(
        T('重置本案？', 'Reset this case?'),
        `<p>${T('清除本案设施、标记和结论，用原种子和天气重新计算。其他案例保留。', 'Clear this plan, its comparison, pins and conclusion. Recompute the original map and weather. Other cases are retained.')}</p><button id="st-confirm" class="cta">${T('恢复初始地图', 'Reset to baseline')}</button>`,
      )
      on('confirm', () => {
        closeModal()
        data.books[c.id] = clean()
        openCase(c.id)
        dirty = true
      })
    })
    on('report', report)
    left.scrollTop = right.scrollTop = 0
    host.innerHTML = '<div class="st-wait">…</div>'
    calculate(book.ran && book.plan.length > 0)
  }
  // Cancellation invalidates the run, including delayed fallback callbacks.
  function calculate(withPlan) {
    pause()
    abortRun()
    pending = true
    const token = turn,
      plan = withPlan ? clone(book.plan) : [],
      start = performance.now()
    const request = { id: c.id, plan }
    const done = (value, used) => {
      if (token !== turn) return
      task?.terminate()
      task = null
      pending = false
      workerOK = used
      lastRun = performance.now() - start
      if (value.error) {
        toast(value.error)
        book.ran = false
        if (!r) {
          host.textContent = value.error
          left.replaceChildren()
          right.replaceChildren()
        } else panels()
        return
      }
      r = value
      memory.clear()
      day = -1
      book.ran = !!plan.length
      if (book.ran) {
        view = 'compare'
        layer = 'risk'
        tool = 'probe'
        editing = -1
        dots = false
        dirty = true
        right.scrollTop = 0
      } else view = 'before'
      main()
      panels()
    }
    const fallback = () => {
      if (token !== turn) return
      task?.terminate()
      task = null
      setTimeout(() => {
        if (token !== turn) return
        try {
          done(SE.run(request.id, plan, true), false)
        } catch (e) {
          done({ error: e.message }, false)
        }
      }, 0)
    }
    panels()
    try {
      let code = ['engine.js', 'study-engine.js']
        .map((k) => document.querySelector('[data-module="' + k + '"]').textContent)
        .join('\n;')
      code +=
        '\nonmessage=e=>{try{postMessage(StudyEngine.run(e.data.id,e.data.plan,true))}catch(ex){postMessage({error:ex.message})}}'
      const url = URL.createObjectURL(new Blob([code], { type: 'application/javascript' }))
      task = new Worker(url)
      setTimeout(() => URL.revokeObjectURL(url), 30000)
      task.onmessage = (e) => done(e.data, true)
      task.onerror = fallback
      task.postMessage(request)
    } catch {
      fallback()
    }
  }
  function change(plan, why = true) {
    const err = SE.check(c.id, plan)
    if (err) {
      toast(err)
      return false
    }
    if (why) undo.push(clone(book.plan))
    pause()
    abortRun()
    book.plan = clone(plan)
    book.ran = false
    book.conclusion = ''
    dirty = true
    day = -1
    view = 'before'
    editing = -1
    memory.clear()
    if (layer === 'delta') layer = 'risk'
    main()
    panels()
    return true
  }
  function choose(t) {
    tool = t
    editing = -1
    hover = null
    panels()
    tip()
    draw()
    if (innerWidth <= 910) $('space').classList.add('nl', 'nr')
  }
  function candidate(i) {
    const copy = book.plan.slice()
    copy[editing < 0 ? copy.length : editing] = { id: tool, i, scale }
    return copy
  }
  function click(i) {
    if (!r || pending) return
    cell = i
    hover = null
    $('st-x').value = i % 64
    $('st-y').value = i >> 6
    if (tool === 'pin') return marker()
    if (action()) {
      const p = candidate(i)
      if (identity(p) !== identity(book.plan) && change(p))
        toast(name(tool) + ' ×' + scale + '  ' + coord(i))
    } else {
      probe()
      draw()
    }
  }
  function marker() {
    if (cell === null) return toast(T('先点选一个网格', 'Choose a cell first'))
    const j = book.pins.findIndex((p) => p.i === cell)
    if (j < 0 && book.pins.length >= 12) return toast(T('最多 12 个标记', 'Up to 12 pins'))
    modal(
      T('调查标记', 'Observation') + ' P' + (j < 0 ? book.pins.length + 1 : j + 1) + ' · ' + coord(cell),
      `<p>${readCell(cell)}</p>
  <textarea class="wide" rows="3" id="st-marktext" maxlength="160" placeholder="${T('例如，记录居民集中区或下游出水口', 'Record what you found here')}">${esc(book.pins[j]?.note)}</textarea>
  <div class="row">${btn('marksave', T('保存到报告', 'Save for report'))}${j < 0 ? '' : btn('unpin', T('删除标记', 'Remove pin'))}</div>`,
    )
    const finish = () => {
      dirty = true
      closeModal()
      tool = 'probe'
      panels()
      tip()
      draw()
    }
    on('marksave', () => {
      book.pins[j < 0 ? book.pins.length : j] = { i: cell, note: $('st-marktext').value.trim() }
      finish()
    })
    on('unpin', () => {
      book.pins.splice(j, 1)
      finish()
    })
  }
  function readCell(i) {
    const g = r.initial,
      live = current(),
      a = live.baselineRisk[i],
      v = live.baselineIntensity[i]
    return `${n(g.z[i], 1)} m · ${n(r.slope[i], 1)}° · ${n(g.pop[i], 0)} ${T('人', 'people')} · ${T('植被', 'Cover')} ${pct(g.veg[i] * 100)}<br>
   ${T('风险', 'Risk')} ${pct(a * 100)}${active() ? ' → ' + pct(live.risk[i] * 100) : ''} · ${n(v, 2)}${active() ? ' → ' + n(live.intensity[i], 2) : ''} ${c.unit}`
  }
  function probe() {
    if (!$('st-probe')) return
    $('st-probe').innerHTML =
      cell == null
        ? T('点选地图读数，添加调查标记。', 'Tap the map to inspect a cell and add a pin.')
        : `<b>${coord(cell)} · ${r.zone[cell] ? zonename() : opp()}</b><br>${readCell(cell)}`
  }
  function tip() {
    if (!$('st-tip')) return
    $('st-tip').textContent = action()
      ? (editing < 0 ? T('点地图建设', 'Tap to place') : T('点新址完成移动', 'Tap to relocate')) +
        ' · ' +
        name(tool) +
        ' ×' +
        scale
      : tool === 'pin'
        ? T('点地图添加标记', 'Tap to pin an observation')
        : T('点选调查 · 拖动平移 · 双指缩放', 'Tap to inspect · Drag to pan · Pinch to zoom')
    $('st-probeMode').classList.toggle('on', tool === 'probe')
    $('st-pin').classList.toggle('on', tool === 'pin')
  }
  function current() {
    if (day === -1) return r
    const a = r.frames[day],
      b = r.baselineFrames[day]
    return {
      ...r,
      risk: a.risk,
      intensity: a.intensity,
      baselineRisk: b.risk,
      baselineIntensity: b.intensity,
    }
  }
  function main() {
    host.innerHTML = `<section class="st-center">
   <button id="st-brief">${active() ? (r.won ? T('达标', 'Passed') : T('仍需调整', 'Revise')) : T('规划选址', 'Plan sites')} · ${total(book.plan)} / ${c.budget} ¤　${T('风险', 'Risk')} ≤ ${c.goals.risk}% · ${field('secondary')} ≤ ${c.goals.secondary} ${c.secondaryUnit} · ${T('新增暴露', 'Added exposure')} ≤ ${c.goals.displaced} ↗</button>
   <div class="st-tools">
    ${btn('probeMode', icon('search') + ' ' + T('调查', 'Inspect'))}${btn('pin', icon('pin') + ' ' + T('标记', 'Pin'))}
    <select id="st-layer" aria-label="Map layer">${[['risk', T('风险指数', 'Risk index')], ['intensity', field('intensity')], ['z', T('地形高程', 'Elevation')], ['slope', T('坡度', 'Gradient')], ['pop', T('人口密度', 'Population')], ['veg', T('植被覆盖', 'Cover')], ...(active() ? [['delta', T('风险变化', 'Risk change')]] : [])].map(([id, label]) => `<option value="${id}" ${layer === id ? 'selected' : ''}>${label}</option>`).join('')}</select>
    ${btn('dots', T('人口点', 'Population dots'), dots)}
    <div class="grow"></div>${ib('st-minus', 'minus', T('缩小', 'Zoom out'))}${ib('st-plus', 'plus', T('放大', 'Zoom in'))}${ib('st-home', 'home', T('复位视角', 'Reset view'))}
   </div>
   <div class="st-mapbox">
    <div id="st-surface"><canvas id="st-map" aria-label="${T('合成区域地图', 'Synthetic district map')}"></canvas>
     <div id="st-pre"></div><div id="st-post"></div><div id="st-north">N<br>↑</div><div id="st-scale"></div>
    </div>
   </div>
   <div class="st-legend"><div id="st-scaleBar"></div><span id="st-zone"></span></div>
   <div class="st-switch" id="st-switch"></div>
   <div class="st-time">${ib('st-play', 'play', T('播放逐日结果', 'Play daily results'))}<button id="st-peak">${T('全期', 'Event')}</button><input type="range" aria-label="Day" id="st-time" min="0" max="${c.days - 1}" value="0"><span id="st-date"></span></div>
   <div class="st-inspect"><div><div id="st-tip"></div><span id="st-probe"></span></div>${btn('mark', T('标记此处', 'Pin here'))}</div>
   </section>`
    on('probeMode', () => choose('probe'))
    on('pin', () => choose('pin'))
    on('mark', marker)
    on(
      'layer',
      (e) => {
        layer = e.target.value
        dots = false
        $('st-dots').classList.remove('on')
        view = active() ? 'after' : 'before'
        switches()
        draw()
      },
      'onchange',
    )
    on('dots', () => {
      dots = !dots
      $('st-dots').classList.toggle('on', dots)
      draw()
    })
    on('home', () => {
      zoom = 1
      origin = [0, 0]
      draw()
    })
    on('plus', () => changeZoom(zoom * 1.4))
    on('minus', () => changeZoom(zoom / 1.4))
    on('play', toggleTime)
    on('peak', () => {
      pause()
      setDay(-1)
    })
    on(
      'time',
      (e) => {
        pause()
        setDay(+e.target.value)
      },
      'oninput',
    )
    on('brief', () => toggle('r'))
    gestures()
    tip()
    switches()
    date()
    probe()
    resize()
    observer?.disconnect()
    observer = new ResizeObserver(resize)
    observer.observe($('st-surface').parentNode)
  }
  function switches() {
    const compare = active() && ['risk', 'intensity'].includes(layer)
    $('st-switch').innerHTML = compare
      ? ['before', 'compare', 'after']
          .map((v, j) =>
            btn(
              'side' + j,
              T(['治理前', '左右对照', '治理后'], ['Before', 'Split', 'After'])[j],
              view === v,
            ),
          )
          .join('') +
        (view === 'compare'
          ? `<input aria-label="Split" id="st-cut" type="range" min="5" max="95" value="${cut * 100}">`
          : '')
      : ''
    if (compare) {
      ;['before', 'compare', 'after'].forEach((v, j) =>
        on('side' + j, () => {
          view = v
          switches()
          draw()
        }),
      )
      on(
        'cut',
        (e) => {
          cut = +e.target.value / 100
          draw()
        },
        'oninput',
      )
    }
  }
  function date() {
    const t = $('st-time')
    $('st-layer').querySelector('[value="intensity"]').textContent =
      day < 0
        ? field('intensity')
        : T(
            ['水深', '体感热负荷', '安全系数'][cases.indexOf(c)],
            ['Depth', 'Heat load', 'Safety factor'][cases.indexOf(c)],
          )
    t.value = day < 0 ? 0 : day
    $('st-peak').classList.toggle('on', day === -1)
    $('st-date').textContent =
      day < 0 ? T('12 日极值', '12-day extremes') : `D${day + 1} · ${c.rain[day]} mm · ${c.temp[day]}°C`
  }
  function setDay(i) {
    day = i
    memory.clear()
    date()
    probe()
    draw()
    if ($('st-chart')) chart()
  }
  function nextDay() {
    if (!r || pending) return
    setDay((day + 1) % c.days)
  }
  function toggleTime() {
    if (clockId) return pause()
    if (!r || pending) return
    nextDay()
    $('st-play').innerHTML = icon('pause')
    clockId = setInterval(() => {
      if (day === c.days - 1) pause()
      else nextDay()
    }, 750)
  }
  function adapt() {
    if (narrow === innerWidth <= 910) return
    narrow = innerWidth <= 910
    for (let k of ['nl', 'nr']) $('space').classList.toggle(k, narrow)
  }
  function resize() {
    if (!host || !$('st-surface') || !r) return
    adapt()
    const box = $('st-surface').parentNode,
      w = Math.max(100, Math.floor(Math.min(box.clientHeight, box.clientWidth)))
    $('st-surface').style.width = w + 'px'
    const v = $('st-map'),
      size = low ? Math.min(w, 512) : Math.min(1200, Math.round(w * Math.max(devicePixelRatio, 1.55)))
    if (v.width !== size) v.width = v.height = size
    draw()
  }
  function draw() {
    cancelAnimationFrame(paintId)
    paintId = requestAnimationFrame(() => {
      if (!host || !r || !$('st-map')) return
      const v = $('st-map'),
        snapshot = current(),
        compare = active() && ['risk', 'intensity'].includes(layer) && view === 'compare'
      const ghost = action() && (hover ?? cell) != null ? { id: tool, i: hover ?? cell, scale } : null
      StudyMap.paint(v, c, snapshot, {
        k: layer,
        split: compare ? cut : null,
        plan: book.plan,
        pins: book.pins,
        selected: cell,
        preview: ghost,
        side: view,
        zoom,
        pan: origin,
        quick: low,
        dots,
        cache: memory,
      })
      let { a, b, unit, colors } = StudyMap.descriptor(c, snapshot, layer)
      $('st-scaleBar').innerHTML =
        `${n(a, 1)} <i style="background:linear-gradient(90deg,${colors.join(',')})"></i>${n(b, 1)}${layer === 'intensity' ? '+' : ''} ${unit}`
      $('st-zone').textContent =
        '┄ ' + zonename() + (dots ? T(' · 圆面积 ∝ 16 ha 人口', ' · Dot area ∝ people / 16 ha') : '')
      const side = active() && ['risk', 'intensity'].includes(layer)
      $('st-pre').textContent =
        layer === 'delta'
          ? T('蓝降 · 红升', 'Blue ↓ · Red ↑')
          : side && view === 'after'
            ? ''
            : ['risk', 'intensity'].includes(layer)
              ? T('治理前 · 无干预', 'Before · Untreated')
              : T('初始地图', 'Initial map')
      $('st-post').textContent = side && view !== 'before' ? T('治理后', 'After') : ''
      const cells = zoom > 2 ? 2 : 10
      $('st-scale').style.width = ((cells * zoom) / 64) * 100 + '%'
      $('st-scale').textContent = cells === 2 ? '200 m' : '1 km'
    })
  }
  function limit() {
    origin = origin.map((v) => Math.min(0, Math.max(1 - zoom, v)))
  }
  function changeZoom(v, p = [0.5, 0.5]) {
    let z = Math.max(1, Math.min(5, v))
    origin = origin.map((x, i) => p[i] - ((p[i] - x) * z) / zoom)
    zoom = z
    limit()
    draw()
  }
  function gestures() {
    const v = $('st-map')
    const coords = (e) => {
      let q = v.getBoundingClientRect()
      return [(e.clientX - q.left) / q.width, (e.clientY - q.top) / q.height]
    }
    const pick = (p) =>
      p
        .map((x, i) => Math.max(0, Math.min(63, Math.floor(((x - origin[i]) / zoom) * 64))))
        .reduce((x, y) => x + y * 64)
    const dist = () => {
      let [a, b] = [...drag.values()]
      return Math.hypot(a[0] - b[0], a[1] - b[1])
    }
    v.onpointerdown = (e) => {
      v.setPointerCapture(e.pointerId)
      const p = coords(e)
      drag.set(e.pointerId, p)
      gesture = {
        p,
        divider: !!$('st-cut') && Math.abs(p[0] - cut) * v.clientWidth < 16,
        origin: origin.slice(),
        zoom,
        moved: drag.size > 1,
        d: drag.size === 2 ? dist() : 0,
      }
    }
    v.onpointermove = (e) => {
      const p = coords(e)
      if (!gesture || !drag.has(e.pointerId)) {
        if (action()) {
          let i = pick(p)
          if (i !== hover) {
            hover = i
            draw()
          }
        }
        return
      }
      drag.set(e.pointerId, p)
      if (gesture.d && drag.size === 2) {
        changeZoom((gesture.zoom * dist()) / gesture.d)
        return
      }
      if (Math.hypot(...p.map((x, j) => x - gesture.p[j])) > 0.013) gesture.moved = true
      if (gesture.moved && gesture.divider && $('st-cut')) {
        cut = Math.max(0.05, Math.min(0.95, p[0]))
        $('st-cut').value = cut * 100
        draw()
        return
      }
      if (gesture.moved) {
        origin = p.map((x, j) => gesture.origin[j] + x - gesture.p[j])
        limit()
        draw()
      }
    }
    v.onpointerup = (e) => {
      let tap = gesture && !gesture.moved
      drag.delete(e.pointerId)
      gesture = null
      if (tap) click(pick(coords(e)))
    }
    v.onpointercancel = (e) => {
      drag.delete(e.pointerId)
      gesture = null
    }
    v.onpointerleave = () => {
      hover = null
      if (action()) draw()
    }
    v.onwheel = (e) => {
      e.preventDefault()
      changeZoom(zoom * Math.exp(-Math.sign(e.deltaY) * 0.17), coords(e))
    }
  }

  const fmt = (v, k) =>
    k === 'risk' ? pct(v) : k === 'secondary' ? n(v, 1) + ' ' + c.secondaryUnit : n(v, 1)
  function panels() {
    const spent = total(book.plan),
      used = spent / c.budget,
      was = left.scrollTop
    const t = action() ? getType(tool) : null,
      off = pending ? 'disabled' : ''
    left.innerHTML = `<div class="st-kicker">${T('合成区域', 'Synthetic')} · SEED ${c.seed}</div>
    <h2>${L(c)}</h2><p class="st-intro">${intro()}</p>
    <div class="st-section"><div class="flex"><h3 class="grow">${T('已用预算', 'Budget spent')}</h3><b>${num(spent, 0)} <small>/ ${num(c.budget, 0)} ¤</small></b></div>
    <div class="st-meter"><i style="width:${used * 100}%"></i></div></div>
    <div class="st-section"><h3>${T('选设施，再到地图选址', 'Choose a facility, then tap a site')}</h3>
    <div class="st-picks">${c.allowed.map((id) => btn('build-' + id, `<b>${name(id)}</b><small>${num(getType(id).cost)} ¤ · ${getType(id).radius * 100} m</small>`, id === tool, off)).join('')}</div>
    <div class="st-sizes">${T('规模', 'Scale')} ${[1, 2, 3].map((j) => btn('size' + j, '×' + j, scale === j, off)).join('')}</div>
    ${t ? `<div class="st-effect"><b>${name(tool)} · ${num(t.cost * scale)} ¤</b> · r ${num(t.radius * Math.sqrt(scale) * 100, 0)} m<br>${L(c.tools.find((f) => f.id === tool))}</div>` : `<p class="note">${T('单价和半径按 ×1 显示。先查人口、地形与风险，可随时改址。', 'Prices and radii at ×1. Inspect people, terrain and risk, then adjust sites.')}</p>`}
    ${t ? btn('mapReturn', T('到地图选址', 'Choose on map')) : ''}
    <div class="st-entry"><span>X</span><input id="st-x" type="number" min="0" max="63" placeholder="0–63" value="${cell == null ? '' : cell % 64}"><span>Y</span><input id="st-y" type="number" min="0" max="63" placeholder="0–63" value="${cell == null ? '' : cell >> 6}">
    ${btn('xy', action() ? T('放置', 'Place') : T('定位', 'Locate'), false, off)}</div></div>
    <div class="st-section"><div class="flex"><h3 class="grow">${T('本案设施', 'Projects')} · ${book.plan.length}</h3>${btn('undo', '↶ ' + T('撤销', 'Undo'), false, undo.length && !pending ? '' : 'disabled')}</div>
    ${book.plan.map((f, j) => `<div class="st-item"><button id="st-edit${j}" ${off} class="${editing === j ? 'on' : ''}">${j + 1} · ${name(f.id)} ×${f.scale} <small>${coord(f.i)}</small></button>${ib('st-del' + j, 'close', T('移除', 'Remove'))}</div>`).join('')}
    ${book.plan.length ? `<p class="note">${T('点上方设施改址或调规模，再选位置。', 'Select a project to move or resize, then place it.')}</p>` : ''}
    ${book.pins.length ? `<h3>${T('调查标记', 'Observations')}</h3>${book.pins.map((p, j) => btn('pin' + j, 'P' + (j + 1) + ' ' + coord(p.i) + ' ' + esc(p.note.slice(0, 18)))).join(' ')}` : ''}
    </div>
    <div class="st-run"><button id="st-run" class="cta wide" ${pending || !book.plan.length ? 'disabled' : ''}>${pending ? T('模拟计算中…', 'Computing…') : icon('play') + ' ' + T('运行 12 天对照', 'Run 12-day trial')}</button></div>`
    left.scrollTop = was
    c.allowed.forEach((id) =>
      on('build-' + id, () => {
        editing = -1
        tool = tool === id ? 'probe' : id
        panels()
        tip()
        draw()
      }),
    )
    ;[1, 2, 3].forEach((j) =>
      on('size' + j, () => {
        scale = j
        panels()
        tip()
        draw()
      }),
    )
    on('mapReturn', () => toggle('l'))
    on('xy', () => {
      const v = ['st-x', 'st-y'].map((k) => $(k).valueAsNumber)
      if (v.some((x) => !Number.isInteger(x) || x < 0 || x > 63))
        return toast(T('输入 0–63 整数', 'Enter integers from 0 to 63'))
      zoom = 1
      origin = [0, 0]
      click(v[1] * 64 + v[0])
    })
    book.plan.forEach((f, j) => {
      on('edit' + j, () => {
        editing = j
        tool = f.id
        scale = f.scale
        cell = f.i
        panels()
        probe()
        tip()
        draw()
      })
      on('del' + j, () => {
        if (!pending) {
          tool = 'probe'
          change(book.plan.filter((_, k) => j !== k))
        }
      })
    })
    book.pins.forEach((f, j) =>
      on('pin' + j, () => {
        cell = f.i
        marker()
      }),
    )
    on('undo', () => {
      if (undo.length) {
        tool = 'probe'
        change(undo.pop(), false)
      }
    })
    on('run', () => {
      if (innerWidth <= 910) $('space').classList.add('nl', 'nr')
      calculate(true)
    })
    results()
  }
  function results() {
    if (!r || pending) {
      right.innerHTML = `<h3>${T('重放同一组天气…', 'Replaying the same weather…')}</h3><p class="note">${T('无干预对照与方案均从相同初态开始。', 'Both paths start at identical conditions.')}</p>`
      return
    }
    const a = r.baseline,
      ran = active(),
      b = ran ? r.summary : a,
      other = book.other,
      scroll = right.scrollTop
    let tags = {
      risk: T('人口加权风险', 'Population-weighted risk'),
      secondary: field('secondary'),
      displaced: T('新增暴露 · 人当量', 'Added exposure · equivalents'),
    }
    const goals = ['risk', 'secondary', 'displaced']
      .map((k) => {
        let met = b[k] <= c.goals[k]
        return `<div class="st-goal"><div>${tags[k]} <span>≤ ${fmt(c.goals[k], k)}</span></div>
   <b>${fmt(a[k], k)}${ran ? ` <small>→</small> <strong class="${met ? 'st-good' : 'st-bad'}">${fmt(b[k], k)} ${met ? '✓' : '×'}</strong>` : ''}</b></div>`
      })
      .join('')
    const rows = (names, values) =>
      `<tr><td>${names}</td>${values.map((x) => '<td>' + x + '</td>').join('')}</tr>`
    right.innerHTML = `<div class="st-kicker">${T('全期判定 · 三项目标均须达标', 'Event · Meet all three targets')}</div><h2 class="${ran ? (r.won ? 'st-good' : 'st-bad') : ''}">${ran ? (r.won ? T('方案达标', 'Targets met') : T('仍需调整', 'Revise plan')) : T('无干预基线', 'No-action baseline')}</h2>
    ${goals}
    <div class="st-section"><h3>${T('哪些人受影响？', 'Who is affected?')}</h3>
    <table class="st-numbers"><thead>${rows(T('指标', 'Measure'), [T('治理前', 'Before'), ...(ran ? [T('治理后', 'After')] : [])])}</thead>
    <tbody>${[
      [T('高风险区人数', 'At risk'), 'affected'],
      [opp(), 'otherRisk'],
      [zonename(), 'zoneRisk'],
      [opp() + T('新增', ' added'), 'otherDisplaced'],
      [zonename() + T('新增', ' added'), 'zoneDisplaced'],
    ]
      .map(([label, k]) =>
        rows(
          label,
          (ran ? [a, b] : [a]).map((o) =>
            k.endsWith('Risk') ? pct(o[k]) : n(o[k], k === 'affected' ? 0 : 1),
          ),
        ),
      )
      .join('')}</tbody></table>
    <p class="note">${T('风险 ≥ 50% 计入高风险区。新增暴露只累加风险上升的格网，不抵扣其他地区的改善。', 'High risk starts at 50%. Added exposure counts increases without offsetting improvements elsewhere.')}</p>
    ${ran ? btn('transfer', T('查看风险转移地图', 'Map risk changes')) : ''}</div>
    <div class="st-section"><div class="flex"><h3 class="grow">${T('每日风险', 'Daily risk')}</h3>${btn('daily', 'CSV')}</div><div id="st-chart"></div></div>
    <div class="st-section"><h3>${T('对比另一方案', 'Compare a plan')}</h3>
    ${
      other
        ? `<p class="note">${T('已留存', 'Stored')} · ${other.plan.length} ${T('处', 'sites')} · ${n(total(other.plan))} ¤</p>${Object.keys(
            tags,
          )
            .map((k) => metric(tags[k], fmt(other.summary[k], k)))
            .join('')}${btn('swap', T('切回留存方案', 'Recall plan'))}`
        : ''
    }
    ${ran ? btn('store', other ? T('更新留存', 'Replace stored') : T('留存本方案', 'Store this plan')) : ''}
    <p class="note">${T('留存结果后可编辑现有设施，再运行一次。', 'Store results, edit sites and rerun.')}</p></div>
    ${ran ? `<button class="wide" id="st-write">${T('写结论与导出报告', 'Write & export report')}</button>` : ''}
    <p class="note">${workerOK ? 'Worker' : 'Main'} · ${num(lastRun, 0)} ms · ${T('合成教学模型', 'Synthetic teaching model')}</p>`
    right.scrollTop = scroll
    on('transfer', () => {
      layer = 'delta'
      view = 'after'
      day = -1
      dots = false
      editing = -1
      pause()
      memory.clear()
      zoom = 1
      origin = [0, 0]
      const max = Math.max(...r.offsite)
      cell = max > 0 ? r.offsite.indexOf(max) : null
      if (cell === null) toast(T('本方案没有网格风险升高。', 'No cells have higher risk.'))
      tool = 'probe'
      main()
      panels()
      chart()
      if (innerWidth <= 910) $('space').classList.add('nr')
    })
    on('daily', csv)
    on('write', report)
    on('store', () => {
      book.other = { plan: clone(book.plan), summary: clone(r.summary) }
      dirty = true
      results()
    })
    on('swap', () => {
      const target = clone(other.plan),
        prior = ran ? { plan: clone(book.plan), summary: clone(r.summary) } : other
      if (change(target)) {
        book.other = prior
        calculate(true)
      }
    })
    chart()
  }
  function chart() {
    const baseline = r.baselineSeries,
      actual = active() ? r.series : baseline
    const poly = (arr, col) =>
      `<polyline points="${arr.map((m, j) => [10 + j * 20, 80 - m.risk * 0.78].join(',')).join(' ')}" fill="none" stroke="${col}" stroke-width="2.4" stroke-linejoin="round"/>`
    $('st-chart').innerHTML =
      `<svg viewBox="0 0 240 91" aria-label="Daily risk"><path d="M8 2H232M8 41H232M8 80H232" fill="none" stroke="var(--line)"/>
   ${poly(baseline, 'var(--sun)')}${active() ? poly(actual, 'var(--accent)') : ''}
   ${day < 0 ? '' : `<path d="M${10 + day * 20} 0v85" stroke="var(--ink)"/>`}
   ${baseline.map((_, j) => `<rect x="${j * 20}" y="0" width="20" height="88" fill="transparent" data-st-day="${j}"/>`).join('')}</svg><small>${day < 0 ? 'D1 – D12' : `D${day + 1}`} · <span class="warn">${day < 0 ? T('治理前', 'Before') : pct(baseline[day].risk)}</span> ${active() ? `<span class="st-good"> / ${day < 0 ? T('治理后', 'After') : pct(actual[day].risk)}</span>` : ''}</small>`
    $('st-chart')
      .querySelectorAll('rect')
      .forEach(
        (el, i) =>
          (el.onclick = () => {
            pause()
            setDay(i)
          }),
      )
  }
  function model() {
    modal(
      L(c) + ' · ' + T('模型与天气', 'Model & weather'),
      `<p>${assumptions()}</p><p>${T('地图北向上，左上为 [0,0]，横轴向东、纵轴向南。每格 100 m × 100 m。全期先取每格风险最大值，再按初始人口加权；强度图取峰值，安全系数取最小值。新增暴露 = Σ 人口 × max(治理后风险 − 治理前风险, 0)，含设施所在区。', 'North up. [0,0] is the NW cell. X east, Y south. Each cell is 100 m square. Event risk weights each cell’s maximum by starting population. Intensity is peak value or minimum safety factor. Added exposure sums population times positive risk changes, including inside sites.')}</p>
  <p class="warn">${T('未经实测校准，禁止用于预测、工程或应急。', 'Uncalibrated. Do not use for engineering, forecasting or emergencies.')}</p>
  <h3>${T('固定天气序列', 'Fixed weather sequence')} · ${c.seed}</h3>
  <table><tr><th>${T('日', 'Day')}</th><th>${T('降雨', 'Rain')} mm/d</th><th>${T('气温', 'Air')} °C</th></tr>${c.rain.map((x, j) => `<tr><td>D${j + 1}</td><td>${x}</td><td>${c.temp[j]}</td></tr>`).join('')}</table>`,
    )
  }
  function csv() {
    let fields = [
      'day',
      'rain',
      'temp',
      'risk',
      'secondary',
      'affected',
      'exposed',
      'displaced',
      'otherRisk',
      'zoneRisk',
      'zoneDisplaced',
    ]
    let rows = [['case', 'seed', 'run', 'cost', 'secondary_unit', ...fields]]
    for (let [label, list] of [
      ['control', r.baselineSeries],
      ...(active() ? [['plan', r.series]] : []),
    ]) {
      for (let row of list)
        rows.push([
          c.id,
          c.seed,
          label,
          label === 'control' ? 0 : r.cost,
          c.secondaryUnit,
          ...fields.map((k) => row[k]),
        ])
    }
    download(c.id + '-daily.csv', '\ufeff' + rows.map((a) => a.join(',')).join('\r\n'), 'text/csv')
  }
  function report() {
    if (!active()) return toast(T('请先选址并运行对照。', 'Place a facility and run the trial first.'))
    const images = ['before', 'after'].map((side) => {
      let v = StudyMap.canvas(768)
      StudyMap.paint(v, c, r, {
        k: 'risk',
        side,
        plan: side === 'after' ? book.plan : [],
        pins: book.pins,
        report: true,
      })
      return v.toDataURL()
    })
    modal(
      L(c) + ' · ' + T('调查报告', 'Investigation report'),
      `<div class="st-images">${images.map((url, j) => `<div><h3>${T(['治理前', '治理后'], ['Before', 'After'])[j]}</h3><img src="${url}" alt="${j ? 'After' : 'Before'}"></div>`).join('')}</div>
  <p class="note">${T('同尺度 · 全期峰值风险 · 调查标记', 'Same extent · Event peak risk · Pins')} ×${book.pins.length}</p><label>${T('写一句结论，引用两项数据和一个地点。', 'Give a one-sentence conclusion citing two values and one location.')}<textarea id="st-conclusion" maxlength="500" rows="3" class="wide">${esc(book.conclusion)}</textarea></label>
  <div class="row"><button id="st-html" class="cta">${T('导出', 'Export')} HTML</button>${btn('word', 'Word · DOCX')}</div>
  <p class="warn" role="status" id="st-msg">${book.pins.length ? '' : T('先回到地图，用“标记”记录调查点。', 'Use Pin on the map to add an observation first.')}</p>`,
    )
    on(
      'conclusion',
      (e) => {
        book.conclusion = e.target.value
        dirty = true
      },
      'oninput',
    )
    function exportReport(word) {
      const conclusion = book.conclusion.trim()
      if (!book.pins.length || !conclusion) {
        $('st-msg').textContent = T(
          '请至少添加一个标记并填写结论。',
          'Add a pin and a conclusion first.',
        )
        return
      }
      const html = studyReport({
        c,
        r,
        pins: book.pins,
        conclusion,
        images,
        assumptions: assumptions(),
        lang,
      })
      download(
        'Atlas-' + c.id + '-' + 'student' + (word ? '.docx' : '.html'),
        word ? reportDocument(html) : html,
        'text/html',
      )
    }
    on('html', () => exportReport(false))
    on('word', () => exportReport(true))
  }
  return { mount, save, validate, destroy, resize, toggleTime, pause, nextDay }
})()
