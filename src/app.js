'use strict'
const $ = (id) => document.getElementById(id),
  esc = (v) =>
    String(v ?? '').replace(
      /[&<>"']/g,
      (k) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[k],
    )
const paths = {
  earth:
    'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M2 12h20M12 2Q3 12 12 22Q21 12 12 2M5 5Q12 9 19 5M5 19Q12 15 19 19',
  lab: 'M8 3h8M10 3v7L3 20q-1 2 2 2h14q3 0 2-2l-7-10V3M7 15h10',
  land: 'M2 19l8-15 6 10 3-5 4 10zM7 10l3 2 3-2',
  plan: 'M3 21V8h6v13M9 21V3h7v18M16 21v-9h5v9M1 21h22M12 7h1M12 11h1M12 15h1',
  field: 'M2 5l7-3 7 3 6-3v17l-6 3-7-3-7 3zM9 2v17M16 5v17',
  learn: 'M2 5q5-3 10 0 5-3 10 0v15q-5-3-10 0-5-3-10 0zM12 5v15',
  save: 'M3 3h14l4 4v14H3zM8 3v6h8V3M7 21v-8h10v8',
  settings: 'M3 6h4m4 0h10M3 12h10m4 0h4M3 18h5m4 0h9M7 4h4v4H7zM13 10h4v4h-4zM8 16h4v4H8z',
  left: 'M2 4h20v16H2zM9 4v16',
  right: 'M2 4h20v16H2zM15 4v16',
  search: 'M16 16l6 6M18 10a8 8 0 1 1-16 0 8 8 0 1 1 16 0',
  play: 'M6 3l14 9-14 9z',
  pause: 'M8 4v16M16 4v16',
  step: 'M5 4l11 8-11 8zM19 4v16',
  measure: 'M2 16L16 2l6 6L8 22zM6 12l3 3M10 8l2 2M14 4l3 3',
  home: 'M4 11l8-8 8 8v10h-6v-6h-4v6H4z',
  plus: 'M12 4v16M4 12h16',
  minus: 'M4 12h16',
  close: 'M5 5l14 14M5 19L19 5',
  download: 'M12 2v13m-6-6 6 6 6-6M4 16v5h16v-5',
  full: 'M3 9V3h6m6 0h6v6m0 6v6h-6m-6 0H3v-6',
  pin: 'M12 22Q-3 5 12 2Q27 5 12 22M15 10a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
  compass: 'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M16 7l-3 7-6 3 3-7z',
}
function icon(k) {
  return `<svg class="icon" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round"><path d="${paths[k]}"/></svg>`
}
const ib = (id, k, title) =>
  `<button class="ic" id="${id}" aria-label="${title}" title="${title}">${icon(k)}</button>`
const bind = (id, fn, ev = 'onclick') => {
  if ($(id)) $(id)[ev] = fn
}
const metric = (k, v) => `<div class="metric"><span>${k}</span><strong>${v}</strong></div>`
const opt = (values, sel) =>
  values.map((v, i) => `<option value="${i}" ${i == sel ? 'selected' : ''}>${esc(v)}</option>`).join('')
let lang = 'zh',
  mode = 0,
  s = Engine.create(),
  mod = null,
  parts = {},
  speed = 1,
  playing = false,
  worker = null,
  ticket = 0,
  busy = false,
  low = false,
  elapsed = 0,
  dirty = false
const T = (zh, en) => (lang === 'zh' ? zh : en),
  L = (o) => o?.[lang] || '',
  num = (v, n = 1) => Number(v).toLocaleString('en-US', { maximumFractionDigits: n })
const clone = (v) => JSON.parse(JSON.stringify(v)),
  modes = () =>
    T(
      ['数字地球', '实验室', '沙盒', '地理治理', '野外与 GIS', '学习中心', '治理沙盘'],
      ['Earth', 'Lab', 'Sandbox', 'Planning', 'Field & GIS', 'Study', 'Case studio'],
    )
const local = () => mode === 2 || mode === 3
let toastTimer
function toast(str) {
  $('toast').textContent = str
  clearTimeout(toastTimer)
  toastTimer = setTimeout(() => ($('toast').textContent = ''), 3300)
}
function modal(title, html) {
  if (mode === 6) Study.pause()
  stop()
  $('dialog').innerHTML =
    `<div class="flex"><h2 class="grow">${esc(title)}</h2>${ib('dismiss', 'close', T('关闭', 'Close'))}</div>` +
    html
  bind('dismiss', closeModal)
  $('dialog').showModal()
}
function closeModal() {
  $('dialog').close()
}
function download(file, body, type = 'text/plain') {
  const a = document.createElement('a')
  a.href = URL.createObjectURL(body instanceof Blob ? body : new Blob([body], { type }))
  a.download = file
  document.body.append(a)
  a.click()
  a.remove()
  setTimeout(() => URL.revokeObjectURL(a.href), 5000)
}
const stars = () => {
  let c = document.createElement('canvas')
  c.width = 984
  c.height = 837
  let g = c.getContext('2d')
  for (let i = 0; i < 550; i++) {
    g.fillStyle = `rgba(196,220,255,${0.08 + (i % 11) * 0.048})`
    g.beginPath()
    g.arc((i * 197.61) % 984, (i * i * 41.717) % 837, 0.25 + (i % 13) * 0.058, 0, 7)
    g.fill()
  }
  $('stars').style.backgroundImage =
    `url(${c.toDataURL()}),radial-gradient(ellipse at center,#112b47,#050c17 68%,#040a13)`
}
function toggle(side) {
  let e = $('space')
  e.classList.toggle('n' + side)
  if (innerWidth <= 910) e.classList.add(side === 'l' ? 'nr' : 'nl')
  resize()
}
function resize() {
  mod?.resize?.()
}
function dock(scale, home) {
  $('float').insertAdjacentHTML(
    'beforeend',
    `<div class="dock">${ib('plus', 'plus', T('放大', 'Zoom in'))}${ib('minus', 'minus', T('缩小', 'Zoom out'))}${ib('home', 'home', T('复位', 'Home'))}</div>`,
  )
  bind('plus', () => scale(1.3))
  bind('minus', () => scale(1 / 1.3))
  bind('home', home)
}
function mount(m = mode, clear = false) {
  stop()
  invalidate()
  if (mod) {
    if (!clear && mod.save && mod !== Local) parts[mode] = mod.save()
    mod.destroy?.()
  }
  if (m === 3 && s.challenge < 0) {
    parts.sand = s
    parts.sandui = Local.save()
    s = parts.planning || Engine.start(0)
    Local.reset()
    Local.restore(parts.planui)
    delete parts.planning
    delete parts.planui
  }
  if (m === 2 && s.challenge >= 0) {
    parts.planning = s
    parts.planui = Local.save()
    s = parts.sand || Engine.create(s.region, s.seed)
    Local.reset()
    Local.restore(parts.sandui)
    delete parts.sand
    delete parts.sandui
  }
  mode = m
  mod = [Earth, Lab, Local, Local, Field, Learn, Study][m]
  const host = $('stage'),
    left = $('left'),
    right = $('right')
  for (const e of [host, left, right, $('float')]) {
    e.replaceChildren()
    e.scrollTop = 0
    e.removeAttribute('style')
    e.className = ''
  }
  $('space').className =
    (m === 0 ? 'planet ' : '') + (innerWidth <= 910 ? 'nl nr' : innerWidth <= 1040 ? 'nr' : '')
  document.documentElement.lang = T('zh-CN', 'en')
  $('top').innerHTML =
    `<div class="brand">${icon('earth')}<span>Geography <em>Atlas</em></span></div><div class="modes">${modes()
      .map(
        (name, i) =>
          `<button class="navbtn ${m === i ? 'on' : ''}" id="m${i}">${icon(['earth', 'lab', 'land', 'plan', 'field', 'learn', 'compass'][i])}${name}</button>`,
      )
      .join(
        '',
      )}</div><div class="grow"></div><button id="language">${T('EN', '中文')}</button>${ib('save', 'save', T('项目与存档', 'Projects'))}${ib('settings', 'settings', T('设置', 'Settings'))}`
  modes().forEach((_, i) => bind('m' + i, () => mount(i)))
  bind('language', () => {
    lang = T('en', 'zh')
    mount()
  })
  bind('save', projects)
  bind('settings', settings)
  const timed = m > 0 && m < 5
  $('bar').innerHTML =
    ib('lt', 'left', T('左面板', 'Left panel')) +
    `<span class="sep"></span>` +
    (timed
      ? `${ib('play', 'play', T('播放 / 暂停', 'Play / pause'))}${ib('step', 'step', T('单步', 'Step'))}<span id="clock"></span><select id="speed" aria-label="Speed">${[0.25, 0.5, 1, 2, 5].map((x) => `<option ${speed === x ? 'selected' : ''} value="${x}">${x}×</option>`).join('')}</select>`
      : `<span style="color:var(--accent)">${icon(m ? 'learn' : 'earth')} ${m ? 'Cambridge · 0460 / 9696' : T('全球视图 · 离线数据', 'Global view · Offline data')}</span>`) +
    (m === 2 || m === 4
      ? `<select id="region" aria-label="Region">${opt(Engine.regions.map(L), s.region)}</select>`
      : '') +
    `<div class="grow"></div><input id="search" type="search" placeholder="${m === 0 ? T('城市、国家或经度,纬度', 'City, country or lon,lat') : T('搜索地图与内容', 'Search atlas')}">${ib('go', 'search', T('搜索', 'Search'))}${ib('measure', 'measure', T('测量', 'Measure'))}${ib('export', 'download', T('导出', 'Export'))}${ib('full', 'full', T('全屏', 'Full screen'))}<span class="sep"></span>${ib('rt', 'right', T('右面板', 'Right panel'))}`
  bind('lt', () => toggle('l'))
  bind('rt', () => toggle('r'))
  bind('play', play)
  bind('step', () => {
    stop()
    step()
  })
  bind(
    'speed',
    (e) => {
      speed = +e.target.value
    },
    'onchange',
  )
  bind(
    'region',
    (e) => {
      if (s.challenge >= 0 && m === 4) {
        toast(T('先切换沙盒以更换区域', 'Switch to Sandbox to change region'))
        e.target.value = s.region
        return
      }
      resetState(Engine.create(+e.target.value, s.seed))
    },
    'onchange',
  )
  bind('export', exportsPanel)
  bind('full', () => {
    if (document.fullscreenElement) document.exitFullscreen()
    else if (document.documentElement.requestFullscreen)
      document.documentElement.requestFullscreen().catch(() => toast('Fullscreen unavailable'))
    else toast(T('此浏览器不支持全屏', 'Fullscreen unavailable'))
  })
  bind('go', search)
  bind(
    'search',
    (e) => {
      if (e.key === 'Enter') search()
    },
    'onkeydown',
  )
  bind('measure', () => {
    if (!mode) {
      Earth.measure()
    } else if (local()) Local.measure()
    else {
      if (mode !== 4) mount(4)
      Field.measure()
    }
  })
  if (m === 6) {
    Study.mount(host, left, right, parts[6], routeCase)
    routeCase = null
  } else if (m === 0) {
    Earth.mount(host, left, lang)
    if (parts[0]) Earth.restore(parts[0])
    earthHome()
    dock(
      (f) => Earth.zoom(f),
      () => Earth.home(),
    )
  } else if (local()) Local.mount()
  else {
    mod.mount(host, left, right, lang, s)
    if (parts[m] != null) mod.restore?.(clone(parts[m]))
  }
  $('bottom').innerHTML =
    `<b>● ${T('离线', 'Offline')}</b><span>${!m ? T('历史与合成图层 · 非实时观测', 'Historical & synthetic layers · No live feed') : T('教学模型 · 不用于工程、预警或应急决策', 'Educational models · No engineering, forecasts or emergency decisions')}</span><span id="hint"></span><div class="grow"></div><span id="perf"></span><span>1.0.0-rc.1</span>`
  clock()
  resize()
  dirty = true
}
function resetState(state) {
  s = state
  Local.reset()
  mount()
}
function search() {
  let q = $('search').value.trim().toLowerCase()
  if (!q) return
  if (!mode) {
    if (Earth.locate(q) === false) toast(T('未找到位置', 'Location not found'))
    return
  }
  let matches = []
  function find(list, handler) {
    list.forEach((name, i) => {
      if (name.toLowerCase().includes(q)) matches.push([name, () => handler(i)])
    })
  }
  find(Engine.regions.map(L), (i) => {
    mount(2)
    resetState(Engine.create(i, s.seed))
  })
  find(Engine.challenges.map(L), (i) => {
    mount(3)
    resetState(Engine.start(i))
  })
  find(Lab.names(lang), (i) => {
    mount(1)
    Lab.select(i)
    clock()
  })
  find(Field.names(lang), (i) => {
    mount(4)
    Field.select(i)
  })
  if (!matches.length) return toast(T('未找到区域、挑战或实验', 'No region, challenge or lab found'))
  modal(
    T('搜索结果', 'Results'),
    matches.map(([name], i) => `<button class="tile" id="hit${i}">${esc(name)}</button>`).join(''),
  )
  matches.forEach(([, fn], i) =>
    bind('hit' + i, () => {
      closeModal()
      fn()
    }),
  )
}
function earthHome() {
  $('right').innerHTML =
    `<div class="kicker">${T('地理坐标', 'Coordinates')} · WGS 84</div><div id="earthInfo"></div><div class="group"><h3>${T('快速定位', 'Quick locations')}</h3><div id="places" class="grid2"></div></div><h3>${T('区域实训', 'Regional practice')}</h3>${[2, 3, 4].map((m, i) => `<button class="tile" id="start${m}">${icon(['land', 'plan', 'field'][i])}<span>${T(['塑造河谷', '应对洪水', '实地取样'], ['Shape a valley', 'Manage floods', 'Sample a transect'])[i]}<small>${modes()[m]} · ${T('合成场景', 'Synthetic')}</small></span>›</button>`).join('')}<p class="note">${T('局部模型使用虚构地形。全球图层的日期与精度见图层说明。', 'Local terrain is fictional. See layer notes for dates and resolution.')}</p>`
  $('right').insertAdjacentHTML(
    'afterbegin',
    '<button class="wide cta" id="open-study">' +
      icon('compass') +
      ' ' +
      T('进入三案治理沙盘', 'Open case studio') +
      ' →</button><hr>',
  )
  bind('open-study', () => mount(6))
  const places = [
    ['喜马拉雅', 'Himalaya', 86.9, 27.99],
    ['亚马孙', 'Amazon', -60, -3],
    ['尼罗河', 'Nile', 31, 29],
    ['冰岛', 'Iceland', -19, 65],
    ['新加坡', 'Singapore', 103.8, 1.3],
    ['大堡礁', 'Great Barrier Reef', 147, -18],
  ]
  $('places').innerHTML = places.map((p, i) => `<button id="place${i}">${T(...p)}</button>`).join('')
  places.forEach((p, i) => bind('place' + i, () => Earth.locate(p.slice(2).join(','))))
  ;[2, 3, 4].forEach((i) => bind('start' + i, () => mount(i)))
  earthTick()
}
function earthTick() {
  if (mode !== 0 || !$('earthInfo')) return
  $('measure').classList.toggle(
    'on',
    $('left').querySelector('.earth-measure')?.classList.contains('on') || false,
  )
  let a = Earth.info(),
    deg = (x, y, z) => Math.abs(x).toFixed(2) + '°' + (x >= 0 ? y : z)
  $('earthInfo').innerHTML =
    `<div class="group"><h2>${esc(a.name || T('地图中心', 'Map centre')) + (a.dispute ? T(' · 争议区', ' · Disputed') : '')}</h2><div class="latlon">${deg(a.lat, 'N', 'S')}<br>${deg(a.lon, 'E', 'W')}</div>${metric(T('高程', 'Elevation'), Number.isFinite(a.elevation) ? num(a.elevation, 0) + ' m' : '—')}${metric(T('投影', 'Projection'), esc(a.projection))}${metric(T('缩放', 'Zoom'), num(a.zoom, 2) + '×')}${metric(T('可见图层', 'Layers'), a.layers)}</div>`
}

let timer = 0,
  steps = 0,
  frames = 0,
  loadMS = 0,
  lastFrame = 0,
  perfSamples = []
function clock() {
  if ($('clock'))
    $('clock').textContent = mode === 1 ? Lab.time() : T('第 ' + s.day + ' 天', 'Day ' + s.day)
}
function stop() {
  playing = false
  clearTimeout(timer)
  if ($('play')) $('play').innerHTML = icon('play')
}
function invalidate() {
  ticket++
  busy = false
}
function play() {
  if (playing) return stop()
  playing = true
  $('play').innerHTML = icon('pause')
  function loop() {
    if (playing) {
      if (!busy) step()
      timer = setTimeout(loop, 1000 / speed)
    }
  }
  loop()
}
function startWorker() {
  try {
    const code =
      document.querySelector('script').textContent +
      '\nonmessage=e=>{let {id,state}=e.data;Engine.step(state);postMessage({id,state})}'
    let url = URL.createObjectURL(new Blob([code], { type: 'application/javascript' }))
    worker = new Worker(url)
    setTimeout(() => URL.revokeObjectURL(url), 30000)
    worker.onmessage = ({ data }) => {
      if (data.id === ticket) {
        busy = false
        Object.assign(s, data.state)
        afterStep()
      }
    }
    worker.onerror = () => {
      worker.terminate()
      worker = null
      if (busy) {
        busy = false
        step()
      }
    }
  } catch {
    worker = null
  }
}
function step() {
  if (mode === 0 || mode >= 5 || busy) return
  if (mode === 1) Lab.step()
  else if (worker) {
    busy = true
    worker.postMessage({ id: ++ticket, state: s })
    return
  } else Engine.step(s)
  afterStep()
}
function afterStep() {
  if (mode === 1 && Lab.save().history.length >= 365) stop()
  dirty = true
  steps++
  clock()
  if (local()) Local.update()
  if (mode === 4) {
    Field.update()
    Local.track()
  }
}
function settings() {
  modal(
    T('设置与性能', 'Settings & performance'),
    `<div class="row"><button id="theme">${T('深浅主题', 'Light / dark')}</button><button id="quality">${T('地形与沙盘低画质', 'Low terrain & case detail')} · ${low ? 'ON' : 'OFF'}</button><button id="log">CSV</button></div>
 <p class="note">${T('空格播放或暂停，句号单步，数字 1–7 切换模式，Ctrl / ⌘ Z 撤销，Shift Z 重做。拖动旋转，滚轮或双指缩放，局部按 Shift 拖动平移。', 'Space plays or pauses, period steps, 1–7 switch modes. Ctrl / ⌘ Z undoes and Shift Z redoes. Drag to rotate, wheel or pinch to zoom, Shift-drag to pan local maps.')}</p>
 ${metric(T('载入至首帧', 'First frame'), loadMS + ' ms')}${metric('Worker', worker ? '✓' : '—')}${metric(T('最近读数', 'Last sample'), $('perf').textContent)}
 <p class="note">${T('帧率由浏览器请求帧计数估计，不代表每帧重绘地形。内存仅限浏览器可报告的 JS 堆。', 'FPS counts animation callbacks, including idle frames. Memory covers JS heap where available.')}</p>
 <h3>Geography Atlas · 1.0.0-rc.1</h3><p>${T('教学近似。离线历史数据不能用于预警或实际规划。项目不隶属于 Cambridge。', 'Teaching approximations. Offline layers are unsuitable for warning or real planning. Independent of Cambridge.')}</p>${T('考纲适用期', 'Syllabus windows')} · 0460 & 9696 · 2025–26 / 2027–29<p class="note">${T('原创代码采用 MIT 许可证', 'Original code under MIT')} · Made with Natural Earth · NOAA NCEI ETOPO1 (2009) · ${T('不可用于导航。署名与限制见 THIRD_PARTY。','Not for navigation. See THIRD_PARTY for attribution and limits.')}</p>`,
  )
  bind('theme', () => {
    document.documentElement.classList.toggle('light')
    resize()
  })
  bind('quality', () => {
    low = !low
    closeModal()
    resize()
  })
  bind('log', () =>
    download(
      'performance.csv',
      'mode,fps,stepsPerSecond,heapMB,firstFrameMS\n' + perfSamples.join('\n'),
      'text/csv',
    ),
  )
}
function frame(t) {
  if (!loadMS) loadMS = Math.round(t)
  frames++
  if (t - lastFrame >= 1000) {
    let dt = (t - lastFrame) / 1000,
      fps = Math.round(frames / dt),
      rate = (steps / dt).toFixed(1),
      heap = performance.memory ? Math.round(performance.memory.usedJSHeapSize / 1048576) : ''
    $('perf').textContent =
      `${fps} FPS  ·  ${rate} ${T('步/秒', 'steps/s')}${heap ? '  ·  ' + heap + ' MB' : ''}`
    perfSamples.push([mode, fps, rate, heap, loadMS].join(','))
    if (perfSamples.length > 1800) perfSamples.shift()
    lastFrame = t
    frames = steps = 0
  }
  requestAnimationFrame(frame)
}
function exportsPanel() {
  modal(
    T('导出与打印', 'Export & print'),
    `<div class="grid2"><button id="json">${T('完整项目', 'Project')} · JSON</button><button id="png">${T('主画布', 'Canvas')} · PNG</button><button id="print">${T('打印 / PDF', 'Print / PDF')}</button>${local() ? '<button id="an">' + T('治理分析', 'Plan report') + '</button>' : ''}</div><p class="note">${T('野外与 GIS 模式提供 GeoJSON、CSV 和调查报告。治理分析提供 HTML、Word 和成本效益对比。', 'Use Field & GIS for GeoJSON, CSV and investigations. Planning reports include HTML, Word and cost comparisons.')}</p>`,
  )
  bind('json', exportJSON)
  bind('an', Local.report)
  bind('png', () => {
    let c = $('stage').querySelector('canvas')
    if (c) c.toBlob((b) => b && download('Atlas.png', b))
    else {
      closeModal()
      toast(T('当前视图没有画布', 'No canvas in this view'))
    }
  })
  bind('print', () => {
    closeModal()
    window.print()
  })
}
function pack() {
  if (mod?.save && mod !== Local) parts[mode] = mod.save()
  return { version: 2, mode, s, lang, parts, local: Local.save(), low, speed }
}
function exportJSON() {
  download('Geography-Atlas.json', JSON.stringify(pack()), 'application/json')
}
let db,
  revision = {},
  writer = crypto.randomUUID?.() || String(Math.random()),
  autoKey = 'Auto',
  saving = false,
  booted = false
function request(r) {
  return new Promise((resolve, reject) => {
    r.onsuccess = () => resolve(r.result)
    r.onerror = () => reject(r.error)
  })
}
async function initDB() {
  const open = indexedDB.open('GeographyAtlas', 1)
  open.onupgradeneeded = () => open.result.createObjectStore('saves')
  db = await request(open)
  const row = await getSlot('Auto')
  if (row) revision.Auto = row.rev
  if (row && !dirty) {
    if (mode === 6) {
      const key = Study.save().id
      routeCase = key
      try {
        loadData({ ...row.data, mode: 6 })
      } catch {
        routeCase = key
        mount(6)
      }
      return
    }
    try {
      loadData(row.data)
    } catch (err) {
      const previous = await getSlot('Auto~')
      if (!previous) throw err
      loadData(previous.data)
      toast(T('已恢复上一版本', 'Restored previous autosave'))
    }
  }
}
function getSlot(key) {
  return request(db.transaction('saves').objectStore('saves').get(key))
}
async function writeSlot(key, auto = false) {
  if (!db) return
  if (saving) {
    if (!auto) toast(T('正在保存，请稍后再试', 'Saving, try again shortly'))
    return
  }
  saving = true
  dirty = false
  try {
    const data = pack(),
      tx = db.transaction('saves', 'readwrite'),
      st = tx.objectStore('saves'),
      old = await request(st.get(key))
    if (old && old.writer !== writer && old.rev !== revision[key]) {
      key = key + '-' + writer.slice(0, 6)
      if (auto) autoKey = key
      toast(T('其他标签已更新，另存副本', 'Another tab saved changes. Forked a copy.'))
    } else if (old && auto) st.put(old, key + '~')
    const rev = Date.now() + '-' + writer
    st.put({ data, rev, writer, at: Date.now() }, key)
    await new Promise((ok, fail) => {
      tx.oncomplete = ok
      tx.onabort = fail
      tx.onerror = fail
    })
    revision[key] = rev
    if (!auto) toast(T('已保存', 'Saved') + ' · ' + key)
  } catch {
    dirty = true
    toast(T('本地保存失败，请导出 JSON', 'Save failed. Export JSON.'))
  } finally {
    saving = false
  }
}
function validateState(a) {
  if (
    !a ||
    a.cell !== 100 ||
    !Number.isInteger(a.day) ||
    a.day < 0 ||
    a.day > 1000000 ||
    !Number.isInteger(a.challenge) ||
    a.challenge < -1 ||
    a.challenge >= Engine.challenges.length ||
    a.n !== 64 ||
    !Number.isInteger(a.region) ||
    !Engine.regions[a.region] ||
    a.facilities?.length > 4096 ||
    !Array.isArray(a.facilities) ||
    new Set(a.facilities.map((f) => f.i)).size !== a.facilities.length ||
    a.budget < 0 ||
    a.spent < 0 ||
    a.facilities.some(
      (f) =>
        !Number.isInteger(f.remaining) ||
        f.remaining < 0 ||
        typeof f.active !== 'boolean' ||
        ![1, 2, 3].includes(f.scale) ||
        !Engine.types.some((t) => t.id === f.id) ||
        !(Number.isInteger(f.i) && f.i >= 0 && f.i < 4096),
    )
  )
    throw Error('state')
  const template = Engine.create()
  for (const key of Object.keys(template))
    if (!['facilities'].includes(key)) {
      if (Array.isArray(template[key])) {
        if (!Array.isArray(a[key]) || a[key].length !== 4096 || !a[key].every(Number.isFinite))
          throw Error(key)
        if (key !== 'z' && a[key].some((v) => v < 0)) throw Error(key)
        if (['veg', 'risk', 'stress', 'access'].includes(key) && a[key].some((v) => v > 1))
          throw Error(key)
        if (key === 'soil' && a[key].some((v) => v > 140)) throw Error(key)
      } else if (
        typeof a[key] !== typeof template[key] ||
        (typeof a[key] === 'number' && !Number.isFinite(a[key]))
      )
        throw Error(key)
    }
}
function loadData(p) {
  if (p.version === 1) {
    const old = p.state || p.s
    p = {
      version: 2,
      s: { ...Engine.create(old.region, old.seed), ...old },
      parts: p.parts || {},
      mode: p.mode ?? 2,
      lang: p.lang || 'zh',
      local: p.local || null,
    }
  }
  if (p.version !== 2 || ![0, 1, 2, 3, 4, 5, 6].includes(p.mode) || !['zh', 'en'].includes(p.lang))
    throw Error('project')
  validateState(p.s)
  if (!p.parts || typeof p.parts !== 'object') throw Error('parts')
  if (p.parts[6]) Study.validate(p.parts[6])
  if (p.parts.sand) validateState(p.parts.sand)
  if (p.parts.planning) validateState(p.parts.planning)
  stop()
  invalidate()
  lang = p.lang
  parts = p.parts
  s = p.s
  low = !!p.low
  speed = [0.25, 0.5, 1, 2, 5].includes(p.speed) ? p.speed : 1
  Local.reset()
  if (p.local) Local.restore(p.local)
  mount(p.mode, true)
}
async function projects() {
  modal(
    T('离线项目', 'Offline projects'),
    `<div id="slots"></div><div class="row"><button id="backup">${T('导出项目', 'Export')} JSON</button><input id="openfile" type="file" accept=".json"></div><p class="note">${T('每 15 秒自动保存更改，~ 为上一版本。浏览器清除站点数据时可能丢失存档，请定期导出。仅导入可信项目。', 'Changes autosave every 15 s. ~ is the previous version. Clearing site data can erase saves. Export backups. Import trusted projects only.')}</p>`,
  )
  bind('backup', exportJSON)
  function attempt(p) {
    const prior = clone(pack())
    try {
      loadData(p)
      closeModal()
    } catch {
      loadData(prior)
      throw Error('Invalid project')
    }
  }
  bind(
    'openfile',
    async (e) => {
      try {
        const file = e.target.files[0]
        if (file.size > 50000000) throw Error()
        attempt(
          JSON.parse(await file.text(), (k, v) =>
            ['__proto__', 'constructor', 'prototype'].includes(k) ? undefined : v,
          ),
        )
      } catch {
        alert(T('项目损坏或版本不支持', 'Invalid or unsupported project'))
      }
    },
    'onchange',
  )
  if (!db) {
    $('slots').textContent = T('浏览器不支持本地存档，请用 JSON。', 'Storage unavailable. Use JSON.')
    return
  }
  const keys = await request(db.transaction('saves').objectStore('saves').getAllKeys())
  for (const key of new Set(['A', 'B', 'C', 'D', ...keys])) {
    const row = await getSlot(key)
    if (!$('slots')) break
    if (row) revision[key] = row.rev
    let item = document.createElement('div')
    item.className = 'flex'
    item.innerHTML = `<span class="grow">${esc(key)} · ${row ? new Date(row.at).toLocaleString() : '—'}</span>${key.length === 1 ? '<button class="put">' + T('保存', 'Save') + '</button>' : ''}${row ? '<button class="get">' + T('读取', 'Load') + '</button>' : ''}`
    if (key.length === 1)
      item.querySelector('.put').onclick = async () => {
        if (!row || confirm(T('覆盖这个存档？', 'Overwrite slot?'))) {
          await writeSlot(key)
          projects()
        }
      }
    if (row)
      item.querySelector('.get').onclick = () => {
        try {
          attempt(row.data)
        } catch {
          alert(T('读取失败', 'Load failed'))
        }
      }
    $('slots').append(item)
  }
}
document.addEventListener('keydown', (e) => {
  if (e.target.matches('input,select,textarea,[contenteditable]') || $('dialog').open) return
  if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'z' && local()) {
    e.preventDefault()
    Local.undo(e.shiftKey)
    return
  }
  if (e.ctrlKey || e.altKey || e.metaKey) return
  if (mode === 6 && e.code === 'Space' && !e.target.matches('button')) {
    e.preventDefault()
    Study.toggleTime()
    return
  }
  if (/^[1-7]$/.test(e.key)) mount(+e.key - 1)
  if (e.code === 'Space' && !e.target.matches('button') && mode > 0 && mode < 5) {
    e.preventDefault()
    play()
  }
  if (mode === 6 && e.key === '.') return Study.nextDay()
  if (e.key === '.') {
    stop()
    step()
  }
})
for (const event of ['change', 'pointerdown', 'keydown', 'input'])
  document.addEventListener(event, () => (dirty = true), true)
window.addEventListener('resize', resize)
function auto() {
  if (db && dirty && booted) writeSlot(autoKey, true)
}
document.addEventListener('visibilitychange', () => {
  if (document.hidden) {
    if (mode === 6) Study.pause()
    stop()
    auto()
  }
})
$('stage').addEventListener('fieldimport', () => {
  stop()
  invalidate()
  Local.reset()
  clock()
  dirty = true
})
$('stage').addEventListener('fieldchange', () => {
  stop()
  invalidate()
  dirty = true
})
const caseRoute = () => StudyEngine.cases.find((c) => location.hash === '#' + c.id)?.id
let routeCase = caseRoute() || document.documentElement.dataset.entry
window.addEventListener('hashchange', () => {
  if (caseRoute()) {
    routeCase = caseRoute()
    mount(6)
  }
})
stars()
startWorker()
mount(routeCase ? 6 : 0)
dirty = false
initDB()
  .catch(() => toast(T('自动恢复不可用，使用项目菜单检查存档', 'Recovery unavailable. Check projects.')))
  .finally(() => (booted = true))
$('stage').addEventListener('earthchange', earthTick)
document.addEventListener('click', () => {
  if (mode === 1) clock()
})
setInterval(auto, 15000)
requestAnimationFrame(frame)
