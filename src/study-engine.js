// Controlled 12-day experiments. See docs/StudyEngine.md for dimensional assumptions.
;(() => {
  'use strict'
  const E = globalThis.Engine,
    N = 4096,
    n = 64,
    DAYS = 12
  const clip = (x) => Math.max(0, Math.min(1, x)),
    zeros = () => Array(N).fill(0)
  const types = Object.fromEntries(E.types.map((t) => [t.id, t]))
  const cases = [
    {
      id: 'flood',
      zh: '流域洪涝',
      en: 'River flooding',
      region: 0,
      seed: 460,
      budget: 5400,
      goals: { risk: 43, secondary: 427, displaced: 2000 },
      intensityZh: '峰值水深',
      intensityEn: 'Peak depth',
      unit: 'mm',
      intensityMin: 0,
      intensityMax: 500,
      secondaryZh: '下游平均峰值水深',
      secondaryEn: 'Mean downstream peak depth',
      secondaryUnit: 'mm',
      zoneZh: '南侧下游',
      zoneEn: 'Downstream south',
      assumeZh:
        '一格一公顷。逐日降雨分四次向低处汇流。排水沟把水送往地势更低的出水口。南侧 24 行记为下游。风险按积水深度与防护折算。',
      assumeEn:
        'One hectare per cell. Four downhill routing passes per day. Drains discharge at lower outlets. The southern 24 rows represent the downstream district. Exposure follows depth and local protection.',
      tools: [
        ['levee', '降低本地暴露，但加快泄流', 'Protect residents but accelerate runoff'],
        ['drain', '排走积水，集中排入低处', 'Move ponded water to a lower outlet'],
        ['basin', '滞洪减缓下泄，蓄洪区内水位可能上升', 'Delay runoff but raise local water levels'],
        ['shelter', '降低人员暴露，水位不变', 'Reduce vulnerability without lowering water levels'],
      ],
      rain: [4, 16, 37, 54, 106, 72, 32, 18, 9, 6, 2, 0],
      temp: [22, 22, 21, 21, 20, 20, 22, 22, 23, 24, 25, 26],
    },
    {
      id: 'heat',
      zh: '城市热岛',
      en: 'Urban heat island',
      region: 4,
      seed: 9696,
      budget: 5400,
      goals: { risk: 55, secondary: 200000, displaced: 300 },
      intensityZh: '峰值体感热负荷',
      intensityEn: 'Peak heat proxy',
      unit: '°C',
      intensityMin: 24,
      intensityMax: 43,
      secondaryZh: '累计灌溉需水量',
      secondaryEn: 'Irrigation demand',
      secondaryUnit: 'm³',
      zoneZh: '东侧街区',
      zoneEn: 'Eastern district',
      assumeZh:
        '以人口密度与绿量估算局地热负荷。新增绿地每天补灌，反光改造把部分热负荷转给东侧街区。东侧 24 列单列。温度为教学代理量。',
      assumeEn:
        'Local heat follows population density and vegetation. New green space needs irrigation. Reflective retrofits shift some radiant heat eastward. The eastern 24 columns are tracked separately. Temperatures are teaching proxies.',
      tools: [
        ['park', '树荫与蒸腾降温，增加灌溉需求', 'Shade and evaporation need irrigation'],
        ['shade', '局部遮阳，无灌溉需求', 'Provide local shade without irrigation'],
        [
          'retrofit',
          '反光改造降低本地热负荷，东侧可能升温',
          'Reflective surfaces cool locally but may warm eastern neighbours',
        ],
        ['forest', '扩大树冠降温，需较多补水', 'Extend canopy cooling at a water cost'],
      ],
      rain: [0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 2, 0],
      temp: [30, 32, 33, 34, 35, 36, 37, 36, 35, 33, 32, 31],
    },
    {
      id: 'slide',
      zh: '山区滑坡风险',
      en: 'Mountain slope instability',
      region: 3,
      seed: 2607,
      budget: 5400,
      goals: { risk: 25, secondary: 1200, displaced: 120 },
      intensityZh: '最低安全系数',
      intensityEn: 'Lowest safety factor',
      unit: 'FS',
      intensityMin: 0,
      intensityMax: 2,
      secondaryZh: '曾失稳面积',
      secondaryEn: 'Area ever unstable',
      secondaryUnit: 'ha',
      zoneZh: '低位坡地',
      zoneEn: 'Lower slopes',
      assumeZh:
        '无黏聚坡面安全系数 FS = (1−孔压比) tan φ / tan β。低于 1 记为失稳。风险叠加顺坡传播，海拔低于 230 m 的坡地单列。',
      assumeEn:
        'Cohesionless slopes use FS = (1−pore pressure ratio) tan φ / tan β. Values below 1 indicate instability. Exposure includes downhill runout. Lower slopes are below 230 m.',
      tools: [
        ['terrace', '减小局部有效坡度', 'Reduce effective gradient'],
        [
          'forest',
          '根系提高等效摩擦角，但入渗也可能增加',
          'Improve friction through roots, with potentially greater infiltration',
        ],
        ['drain', '降低本地孔压，把水引至下方坡地', 'Lower pore pressure but route drainage downslope'],
        ['shelter', '降低人员暴露，不稳定面积不变', 'Reduce vulnerability without stabilising slopes'],
      ],
      rain: [3, 8, 21, 38, 46, 74, 92, 53, 29, 11, 7, 1],
      temp: [19, 19, 19, 18, 18, 17, 16, 16, 17, 17, 18, 19],
    },
  ].map((c) => ({
    ...c,
    days: DAYS,
    allowed: c.tools.map((x) => x[0]),
    tools: c.tools.map(([id, zh, en]) => ({ id, zh, en })),
  }))
  const find = (id) => cases.find((c) => c.id === id)
  const cache = new Map()
  function district(c) {
    if (cache.has(c.id)) return cache.get(c.id)
    const initial = E.create(c.region, c.seed),
      { pop, z } = initial
    const zone = z.map((h, i) =>
      Number(c.id === 'flood' ? i >= 40 * n : c.id === 'heat' ? i % n >= 40 : h < 230),
    )
    const gradient = zeros(),
      next = zeros()
    for (let i = 0; i < N; i++) {
      next[i] = i
      for (let dy = -1; dy <= 1; dy++)
        for (let dx = -1; dx <= 1; dx++) {
          const j = i + dy * n + dx
          if (i === j || j < 0 || j >= N || (i % n) + dx < 0 || (i % n) + dx >= n) continue
          const g = (z[i] - z[j]) / (100 * Math.hypot(dx, dy))
          if (g > gradient[i]) {
            gradient[i] = g
            next[i] = j
          }
        }
    }
    const outlet = next.map((j) => {
      for (let k = 1; k < 10; k++) j = next[j]
      return j
    })
    const d = { initial, zone, gradient, next, outlet }
    cache.set(c.id, d)
    return d
  }
  const price = (plan) => plan.reduce((s, f) => s + types[f.id].cost * f.scale, 0)
  function check(id, plan = []) {
    const c = find(id)
    if (!c || !Array.isArray(plan)) return '案例或方案无效 / Invalid experiment'
    const s = district(c).initial,
      used = new Set()
    for (const f of plan) {
      if (!f || !c.allowed.includes(f.id) || ![1, 2, 3].includes(f.scale))
        return '设施或规模无效 / Invalid facility or scale'
      if (used.has(f.i)) return '设施重叠 / Occupied'
      const err = E.check(s, f.id, f.i, f.scale)
      if (err) return err
      used.add(f.i)
    }
    return price(plan) > c.budget ? '预算不足 / Over budget' : ''
  }
  // Reconstruct the exact drain component of the regional ledger, delivering
  // it to a D8 outfall at the end of the day instead of exporting it.
  function waterDay(s, e, d) {
    const delivery = zeros()
    for (let i = 0; i < N; i++)
      if (e.drain[i] > 0) {
        const available = s.water[i] + s.rain
        const f = Math.min(
          available,
          Math.max(0, 140 - s.soil[i]),
          (3 + 18 * s.veg[i] + 8 * e.green[i]) / (1 + 0.002 * s.pop[i]),
        )
        delivery[d.outlet[i]] += Math.min(available - f, 80 * e.drain[i])
      }
    E.step(s)
    let routed = 0
    for (let i = 0; i < N; i++) {
      s.water[i] += delivery[i]
      routed += 10 * delivery[i]
      // Fixed baseline residents for all comparisons.
      s.pop[i] = d.initial.pop[i]
    }
    const err = s.balance + s.ledger.drain - routed
    if (Math.abs(err) > 0.0001) throw Error('Drainage ledger mismatch')
    return { routed, err }
  }
  function flood(s, e, risk, intensity) {
    for (let i = 0; i < N; i++) {
      intensity[i] = s.water[i]
      risk[i] = s.water[i] / (s.water[i] + 90) / (1 + 4 * e.guard[i] + 3 * e.safe[i])
    }
  }
  function slide(s, e, d, risk, intensity) {
    const runout = zeros()
    for (let i = 0; i < N; i++) {
      const pore =
        clip(0.08 + (0.43 * s.soil[i]) / 140 + (0.28 * s.water[i]) / (s.water[i] + 100)) /
        (1 + 1.2 * e.drain[i])
      const phi = ((29 + 4 * d.initial.veg[i] + 8 * clip(e.green[i])) * Math.PI) / 180
      const grade = Math.max(0.001, d.gradient[i] / (1 + 0.75 * e.soil[i]))
      const fs = ((1 - pore) * Math.tan(phi)) / grade
      intensity[i] = Math.min(10, fs)
      risk[i] = clip(1.5 - fs)
      let j = i
      for (let k = 1; k <= 5 && d.next[j] !== j; k++) {
        j = d.next[j]
        runout[j] += clip(1 - fs) * 0.75 ** k
      }
    }
    for (let i = 0; i < N; i++)
      risk[i] = (1 - (1 - risk[i]) * Math.exp(-runout[i])) / (1 + 3 * e.safe[i])
  }
  function heat(s, e, risk, intensity) {
    let demand = 0
    for (let i = 0; i < N; i++) {
      const green = clip(e.green[i]),
        u = s.pop[i] / (s.pop[i] + 300)
      // Insulation with reflective finish represents building retrofits.
      const glare = i % n >= 10 ? 0.95 * clip(e.power[i - 10]) : 0
      const air = s.temp + 5 * u - 4 * s.veg[i]
      intensity[i] = air - 4 * clip(e.cool[i]) - 2 * green + glare
      risk[i] = clip((intensity[i] - 26) / 20)
      demand += 10 * green * Math.max(0, 0.32 * (s.temp - 24) - s.rain)
    }
    return demand
  }
  function simulate(c, d, plan) {
    const s = E.create(c.region, c.seed)
    s.free = true
    s.facilities = plan.map((f) => ({ ...f, active: true, remaining: 0 }))
    const e = E.effects(s),
      frames = []
    const maximum = zeros(),
      peak = c.id === 'slide' ? zeros().fill(10) : zeros()
    let water = 0,
      totalRouted = 0,
      maxResidual = 0
    for (let day = 1; day <= DAYS; day++) {
      const risk = zeros(),
        intensity = zeros()
      s.rain = c.rain[day - 1]
      s.temp = c.temp[day - 1]
      if (c.id === 'heat') water += heat(s, e, risk, intensity)
      else {
        const { routed, err } = waterDay(s, e, d)
        totalRouted += routed
        maxResidual = Math.max(maxResidual, Math.abs(err))
        if (c.id === 'flood') flood(s, e, risk, intensity)
        else slide(s, e, d, risk, intensity)
      }
      for (let i = 0; i < N; i++) {
        maximum[i] = Math.max(maximum[i], risk[i])
        peak[i] = c.id === 'slide' ? Math.min(peak[i], intensity[i]) : Math.max(peak[i], intensity[i])
      }
      frames.push({ day, risk, intensity, water, rain: s.rain, temp: s.temp })
    }
    const summary = {
      day: DAYS,
      risk: maximum,
      intensity: peak,
      water,
      rain: Math.max(...c.rain),
      temp: Math.max(...c.temp),
    }
    return { frames, summary, totalRouted, maxResidual }
  }
  function metrics(c, d, f, b) {
    const { day, rain, temp } = f
    const m = {
      day,
      rain,
      temp,
      population: 0,
      exposed: 0,
      affected: 0,
      displaced: 0,
      zonePopulation: 0,
      zoneExposed: 0,
      zoneDisplaced: 0,
      secondary: f.water,
    }
    let count = 0
    for (let i = 0; i < N; i++) {
      const p = d.initial.pop[i],
        ex = p * f.risk[i],
        harm = p * Math.max(0, f.risk[i] - b.risk[i])
      m.population += p
      m.exposed += ex
      m.displaced += harm
      if (f.risk[i] >= 0.5) m.affected += p
      if (c.id === 'slide' && f.intensity[i] < 1) m.secondary++
      if (d.zone[i]) {
        count++
        m.zonePopulation += p
        m.zoneExposed += ex
        m.zoneDisplaced += harm
        if (c.id === 'flood') m.secondary += f.intensity[i]
      }
    }
    if (c.id === 'flood') m.secondary /= count
    m.otherPopulation = m.population - m.zonePopulation
    m.otherExposed = m.exposed - m.zoneExposed
    m.otherDisplaced = Math.max(0, m.displaced - m.zoneDisplaced)
    m.zoneRisk = (100 * m.zoneExposed) / m.zonePopulation
    m.otherRisk = (100 * m.otherExposed) / m.otherPopulation
    m.risk = (100 * m.exposed) / m.population
    return m
  }
  function run(id, plan = [], daily = false) {
    const error = check(id, plan)
    if (error) throw Error(error)
    const c = find(id),
      d = district(c)
    const clean = plan.map(({ id, i, scale }) => ({ id, i, scale }))
    if (!d.base) d.base = simulate(c, d, [])
    const b = d.base,
      f = plan.length ? simulate(c, d, clean) : b
    const summary = metrics(c, d, f.summary, b.summary)
    const won = plan.length > 0 && Object.keys(c.goals).every((k) => summary[k] <= c.goals[k])
    const { n, cell, z, pop, veg } = d.initial
    const frames = (sim) =>
      sim.frames.map(({ risk, intensity }) => ({ risk: risk.slice(), intensity: intensity.slice() }))
    return {
      ...(daily ? { frames: frames(f), baselineFrames: frames(b) } : {}),
      slope: d.gradient.map((x) => (180 * Math.atan(x)) / Math.PI),
      caseId: id,
      plan: clean,
      cost: price(clean),
      initial: { n, cell, z: z.slice(), pop: pop.slice(), veg: veg.slice() },
      goals: { ...c.goals },
      won,
      zone: d.zone.slice(),
      summary,
      baseline: metrics(c, d, b.summary, b.summary),
      series: f.frames.map((v, j) => metrics(c, d, v, b.frames[j])),
      baselineSeries: b.frames.map((v) => metrics(c, d, v, v)),
      risk: f.summary.risk.slice(),
      intensity: f.summary.intensity.slice(),
      baselineRisk: b.summary.risk.slice(),
      baselineIntensity: b.summary.intensity.slice(),
      offsite: f.summary.risk.map((v, i) => Math.max(0, v - b.summary.risk[i])),
      totalRouted: f.totalRouted,
      maxResidual: f.maxResidual,
    }
  }
  globalThis.StudyEngine = { cases, check, run }
})()
