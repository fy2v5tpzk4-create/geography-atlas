// Geography Atlas | synthetic regional laboratory. Units and caveats in docs/Engine.md.
;(() => {
  'use strict'
  const n = 64,
    N = n * n
  const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(x, a))
  const arr = (v = 0) => Array(N).fill(v),
    sum = (a) => a.reduce((x, y) => x + y, 0)
  const near = arr().map((_, i) =>
    [i - n, i + n, i % 64 ? i - 1 : -1, i % 64 === 63 ? -1 : i + 1].filter((j) => j >= 0 && j < N),
  )
  function pairs(rows) {
    return rows.map(([zh, en]) => ({ zh, en }))
  }
  const regions = [
    ['曲流冲积谷', 'Alluvial valley', 16, 21],
    ['珊瑚岛链', 'Reef islands', 9, 28],
    ['风积沙丘', 'Wind dunes', 1, 34],
    ['雨林山地', 'Rainforest uplands', 12, 25],
    ['中央都会', 'Metro plain', 5, 24],
    ['三角洲', 'River delta', 10, 23],
    ['冷凉高原', 'Cold plateau', 3, 5],
    ['花岗岩海角', 'Granite cape', 6, 17],
    ['梯田丘陵', 'Terraced slopes', 6, 20],
    ['干燥盆地', 'Dry basin', 1, 31],
    ['火山岛', 'Volcanic isle', 8, 25],
    ['峡谷河道', 'Canyon river', 5, 15],
  ].map(([zh, en, rain, temp]) => ({ zh, en, rain, temp }))
  const groups = pairs([
    ['流域防洪', 'River defence'],
    ['海岸工程', 'Coastal works'],
    ['生态修复', 'Restoration'],
    ['供水与农业', 'Water & farming'],
    ['能源与污染', 'Energy & waste'],
    ['交通与住房', 'Mobility & housing'],
    ['公共服务', 'Public services'],
    ['产业与旅游', 'Industry & tourism'],
  ])
  const sites = pairs([
    ['陆地', 'Land'],
    ['岸线 400 m 内', 'Within 400 m of shore'],
    ['坡度 ≤ 15% 的陆地', 'Land, grade ≤ 15%'],
    ['陆地水深 ≥ 5 mm', 'Land with ≥ 5 mm water'],
  ])
  const mechanisms = {
    hold: ['滞洪，减少下游来水和输沙', 'Store runoff and trap sediment upstream'],
    guard: ['降低本地暴露，径流加速', 'Reduce exposure but accelerate runoff'],
    drain: ['排出地表水，增加外排负荷', 'Drain surface water outside district'],
    shore: ['降低波蚀，截留漂沙；下漂侧缺沙', 'Reduce wave erosion, starve downdrift coast'],
    green: ['增加植被和入渗', 'Grow cover and increase infiltration'],
    soil: ['减少土壤流失', 'Slow soil loss'],
    clean: ['削减污染负荷', 'Remove pollution stock'],
    supply: ['外部供水，减少本地取水', 'Substitute imported water for local withdrawals'],
    save: ['降低用水需求', 'Reduce demand'],
    farm: ['提高食物供给', 'Raise food availability'],
    power: ['提供能源', 'Supply energy'],
    dirty: ['增加污染负荷', 'Add pollutants'],
    road: ['改善通达，缓解交通压力', 'Increase access and relieve congestion'],
    home: ['降低居住压力', 'Ease housing pressure'],
    safe: ['降低受灾脆弱性', 'Reduce vulnerability'],
    care: ['改善服务覆盖', 'Improve public services'],
    jobs: ['提高本地收入', 'Raise local income'],
    visit: ['扩大游客容量', 'Expand visitor capacity'],
    cool: ['缓和高温压力', 'Reduce heat stress'],
  }
  const types = [],
    byId = {}
  function add(group, rows) {
    for (const [id, zh, en, site, cost, days, radius, capacity, fx] of rows) {
      const effect = (k) =>
        Object.keys(fx)
          .map((x) => mechanisms[x][k])
          .join(' · ') +
        (id === 'monitor'
          ? [' · 每日记录水深、外流、风险和污染', ' · Daily depth, outflow, risk and pollution records'][
              k
            ]
          : '')
      const t = {
        id,
        zh,
        en,
        site,
        cost,
        days,
        radius,
        capacity,
        fx,
        group,
        maintenance: Math.ceil(cost / 350),
        effectZh: effect(0),
        effectEn: effect(1),
        siteZh: sites[site].zh,
        siteEn: sites[site].en,
      }
      types.push(t)
      byId[id] = t
    }
  }
  add(0, [
    ['dam', '水坝', 'Dam', 3, 2200, 7, 5, 110, { hold: 1, power: 0.35 }],
    ['levee', '堤防', 'Levee', 0, 900, 3, 9, 90, { guard: 1 }],
    ['basin', '蓄洪区', 'Flood basin', 2, 1100, 4, 8, 65, { hold: 0.65, green: 0.35 }],
    ['drain', '排水沟', 'Drain', 0, 450, 1, 6, 45, { drain: 1 }],
    ['pump', '泵站', 'Pumping station', 3, 1200, 3, 9, 90, { drain: 1, dirty: 0.15 }],
    ['swale', '植草沟', 'Bioswale', 0, 480, 2, 7, 50, { hold: 0.12, clean: 0.35, green: 0.7 }],
    ['marsh', '人工湿地', 'Constructed wetland', 2, 850, 4, 10, 70, { hold: 0.2, green: 0.7, clean: 1 }],
    ['paving', '透水铺装', 'Porous paving', 0, 550, 2, 6, 65, { green: 0.25, drain: 0.32, road: 0.25 }],
  ])
  add(1, [
    ['wall', '海堤', 'Sea wall', 1, 1400, 5, 10, 100, { shore: 1, guard: 0.75 }],
    ['groyne', '丁坝', 'Groyne', 1, 520, 2, 7, 70, { shore: 0.95 }],
    ['breakwater', '防波堤', 'Breakwater', 1, 1900, 6, 14, 95, { shore: 0.9, safe: 0.5 }],
    ['sand', '人工补沙', 'Beach nourishment', 1, 800, 2, 11, 75, { soil: 1, visit: 0.5 }],
    ['mangrove', '红树林', 'Mangroves', 1, 580, 4, 10, 70, { green: 1, soil: 0.8, safe: 0.25 }],
    ['reef', '人工礁', 'Reef modules', 1, 950, 4, 9, 80, { shore: 0.55, clean: 0.35, visit: 0.4 }],
    ['dune', '沙丘屏障', 'Dune ridge', 1, 660, 3, 7, 90, { soil: 0.7, guard: 0.55 }],
    ['retreat', '退让绿带', 'Setback park', 1, 880, 3, 10, 90, { safe: 0.9, green: 0.7 }],
  ])
  add(2, [
    ['forest', '混交林', 'Mixed woodland', 0, 800, 6, 13, 95, { green: 1, cool: 0.6 }],
    ['windbreak', '防风林', 'Shelter belt', 0, 490, 3, 10, 85, { green: 0.5, soil: 0.7 }],
    ['grass', '草地恢复', 'Reseeding', 0, 300, 1, 9, 70, { green: 0.75 }],
    ['terrace', '梯田', 'Terracing', 0, 830, 4, 9, 80, { soil: 1, farm: 0.55 }],
    ['mesh', '固沙网', 'Sand fences', 0, 370, 1, 8, 85, { soil: 1 }],
    ['mulch', '覆盖保墒', 'Mulching', 0, 430, 1, 9, 75, { soil: 0.5, save: 0.5, green: 0.45 }],
    ['park', '城市公园', 'Urban park', 2, 860, 4, 11, 85, { green: 0.6, cool: 1, care: 0.25 }],
    [
      'reserve',
      '栖息地保护区',
      'Habitat reserve',
      0,
      1400,
      5,
      16,
      80,
      { green: 0.8, clean: 0.3, soil: 0.35 },
    ],
  ])
  add(3, [
    ['canal', '灌渠', 'Irrigation canal', 2, 930, 4, 12, 95, { supply: 0.7, farm: 0.8 }],
    ['drip', '滴灌', 'Drip irrigation', 0, 660, 2, 9, 85, { save: 1, farm: 0.65 }],
    ['cistern', '供水罐', 'Water delivery tank', 0, 550, 2, 10, 70, { supply: 0.9 }],
    ['desal', '海水淡化厂', 'Desalination', 1, 1700, 6, 16, 100, { supply: 1, dirty: 0.2 }],
    ['reuse', '中水站', 'Recycling plant', 0, 920, 4, 11, 90, { save: 0.7, clean: 0.7 }],
    ['barn', '储粮库', 'Grain depot', 2, 650, 2, 12, 100, { farm: 0.72 }],
    ['glass', '温室', 'Greenhouse', 2, 980, 4, 9, 95, { farm: 1, jobs: 0.5 }],
    ['pipes', '节水管网', 'Leak repairs', 0, 660, 2, 12, 85, { save: 0.95 }],
  ])
  add(4, [
    ['solar', '光伏站', 'Solar array', 2, 900, 4, 13, 75, { power: 0.95 }],
    ['wind', '风电站', 'Wind turbines', 0, 1250, 5, 15, 85, { power: 1 }],
    ['gas', '燃气电厂', 'Gas turbine', 2, 820, 3, 16, 100, { power: 1, dirty: 0.8 }],
    ['bio', '沼气站', 'Biogas digester', 0, 780, 3, 9, 85, { power: 0.5, clean: 0.45 }],
    ['sewage', '污水处理厂', 'Sewage works', 2, 1050, 4, 14, 105, { clean: 1 }],
    ['filter', '过滤带', 'Filter strip', 0, 440, 1, 8, 85, { green: 0.3, clean: 0.85 }],
    ['trash', '垃圾转运站', 'Waste transfer', 0, 650, 2, 10, 80, { clean: 0.75, visit: 0.4 }],
    ['retrofit', '建筑节能', 'Insulation', 0, 640, 2, 11, 80, { power: 0.5, cool: 0.7 }],
  ])
  add(5, [
    ['road', '道路节点', 'Road link', 0, 300, 1, 6, 85, { road: 1, dirty: 0.2 }],
    ['bus', '公交站', 'Bus stop', 0, 500, 1, 10, 85, { road: 0.9, care: 0.2 }],
    ['rail', '轨道站', 'Rail hub', 2, 1900, 7, 18, 110, { road: 1, jobs: 0.4 }],
    ['cycle', '自行车道', 'Cycleway', 2, 340, 2, 8, 65, { road: 0.8, cool: 0.2 }],
    ['flat', '公共住宅', 'Public flats', 2, 920, 4, 10, 95, { home: 1 }],
    [
      'upgrade',
      '社区改造',
      'Neighbourhood renewal',
      0,
      1200,
      5,
      12,
      80,
      { home: 0.8, care: 0.5, road: 0.35 },
    ],
    ['hub', '换乘中心', 'Interchange', 2, 1050, 4, 12, 95, { road: 0.9, visit: 0.6 }],
  ])
  add(6, [
    ['monitor', '监测站', 'Monitoring station', 0, 460, 1, 12, 55, { safe: 0.7 }],
    ['shelter', '避难所', 'Evacuation shelter', 0, 780, 2, 11, 100, { safe: 1, home: 0.25 }],
    ['clinic', '诊所', 'Clinic', 0, 750, 3, 12, 85, { care: 0.95, safe: 0.25 }],
    ['school', '学校', 'School', 0, 930, 4, 11, 95, { care: 0.7, jobs: 0.35 }],
    ['shade', '遮阳站', 'Shade canopy', 0, 360, 1, 8, 85, { cool: 1 }],
    ['center', '社区中心', 'Community centre', 0, 580, 2, 10, 75, { care: 0.8, visit: 0.3 }],
    ['rescue', '救援基地', 'Rescue depot', 2, 1180, 4, 15, 95, { safe: 0.8, road: 0.35 }],
  ])
  add(7, [
    ['port', '港口', 'Harbour', 1, 1500, 6, 13, 95, { jobs: 1, dirty: 0.4, road: 0.55 }],
    ['market', '农贸市场', 'Farmers market', 0, 560, 2, 10, 80, { jobs: 0.6, farm: 0.45 }],
    ['factory', '工厂', 'Factory', 2, 970, 3, 14, 100, { jobs: 1, dirty: 0.7 }],
    ['craft', '手工业中心', 'Craft workshops', 0, 720, 3, 10, 80, { jobs: 0.8, visit: 0.45 }],
    ['guide', '游客中心', 'Visitor centre', 0, 730, 3, 13, 90, { visit: 1 }],
    ['trail', '生态步道', 'Nature trail', 0, 580, 2, 10, 75, { visit: 0.65, green: 0.4 }],
    [
      'museum',
      '文化保护馆',
      'Heritage museum',
      0,
      1080,
      5,
      13,
      95,
      { visit: 0.75, jobs: 0.5, care: 0.25 },
    ],
  ])
  const themes = [
    [
      'flood',
      '洪水',
      'Flood',
      [0, 5, 11],
      [0, 2, 6],
      '暴雨威胁住区，降低人口加权的积水暴露',
      'Limit population exposure to standing water during persistent rain',
    ],
    [
      'coast',
      '海岸侵蚀',
      'Coastal erosion',
      [1, 7, 10],
      [1, 2],
      '波浪冲刷海岸，减轻岸线侵蚀，留意下漂侧',
      'Reduce shoreline erosion under high waves and check downdrift effects',
    ],
    [
      'desert',
      '荒漠化',
      'Desertification',
      [2, 9, 6],
      [2, 3],
      '风沙与干旱叠加，改善全区地表防护',
      'Protect bare land across this dry and windy region',
    ],
    [
      'water',
      '供水短缺',
      'Water shortage',
      [9, 2, 1],
      [3, 2],
      '居民需水量高，降低人均未满足需求',
      'Meet household water needs amid drought',
    ],
    [
      'cover',
      '森林退化',
      'Forest decline',
      [3, 7, 8],
      [2, 0],
      '采伐后裸地扩大，提高平均植被覆盖度',
      'Recover mean vegetation cover after clearing',
    ],
    [
      'erosion',
      '土壤侵蚀',
      'Soil erosion',
      [8, 11, 3],
      [2, 0, 3],
      '强降雨加剧坡面冲刷，减轻土地侵蚀',
      'Reduce average erosion as rainfall increases hillslope runoff',
    ],
    [
      'food',
      '粮食危机',
      'Food shortage',
      [8, 6, 9],
      [3, 2, 7],
      '库存不足，改善居民的食品供应',
      'Reduce population-weighted food deficits after stocks run low',
    ],
    [
      'housing',
      '城市化',
      'Urban growth',
      [4, 5, 0],
      [5, 6],
      '人口集聚导致住房紧张，减轻居住压力',
      'Relieve crowding where settlement is concentrated',
    ],
    [
      'traffic',
      '交通拥堵',
      'Congestion',
      [4, 11, 5],
      [5, 6, 7],
      '通勤需求集中，缓解高密度地区交通压力',
      'Reduce congestion near dense neighbourhoods',
    ],
    [
      'gap',
      '区域差异',
      'Regional disparities',
      [4, 6, 7],
      [7, 5, 6],
      '边缘社区机会匮乏，缓解低收入与服务不足',
      'Improve low incomes and weak services in peripheral communities',
    ],
    [
      'energy',
      '能源短缺',
      'Energy shortage',
      [4, 6, 3],
      [4, 0],
      '供电不足，缩小居民能源缺口',
      'Close residential energy deficits',
    ],
    [
      'tour',
      '过度旅游',
      'Overtourism',
      [1, 10, 7],
      [7, 4, 5, 6],
      '客流超过接待能力，降低旅游压力',
      'Ease pressure on crowded visitor areas',
    ],
    [
      'pollute',
      '污染',
      'Pollution',
      [5, 4, 0],
      [4, 0, 3],
      '历史污染随径流迁移，减少居民污染暴露',
      'Reduce resident exposure to legacy pollution transported in runoff',
    ],
    [
      'heat',
      '气候变暖',
      'Warming',
      [2, 4, 9],
      [2, 4, 6],
      '持续高温，缓解居民热应激',
      'Reduce resident heat exposure during a prolonged hot spell',
    ],
    [
      'service',
      '公共服务',
      'Public services',
      [6, 3, 11],
      [5, 6, 7],
      '分散居民缺乏公共服务，提高服务覆盖率',
      'Reach scattered households with basic services',
    ],
  ].map(([metric, zh, en, maps, tools, briefZh, briefEn]) => ({
    metric,
    zh,
    en,
    maps,
    tools,
    briefZh,
    briefEn,
  }))
  const cases = pairs([
    ['先导工程', 'Pilot'],
    ['紧急响应', 'Rapid response'],
    ['边缘地带', 'Outer district'],
    ['人口激增', 'Population surge'],
    ['低成本试验', 'Lean budget'],
    ['扩建计划', 'Expansion'],
    ['综合治理', 'Integrated works'],
  ])
  const challenges = themes.flatMap((t, j) =>
    cases.map((c, k) => {
      const region = t.maps[k % 3],
        r = regions[region],
        budget = [12500, 15000, 11000, 14200, 8000, 18000, 21000][k]
      return {
        zh: r.zh + ' · ' + t.zh + ' / ' + c.zh,
        en: r.en + ' · ' + t.en + ' / ' + c.en,
        region,
        metric: t.metric,
        seed: 4600 + 100 * j + k,
        budget,
        limit: [35, 16, 60, 42, 45, 70, 110][k],
        target: [51, 52, 50, 51, 49, 54, 55][k],
        briefZh: t.briefZh,
        briefEn: t.briefEn,
        goal: [88, 90, 87, 86, 91, 80, 75][k],
        allowed: types.filter((a) => k === 6 || t.tools.includes(a.group)).map((a) => a.id),
      }
    }),
  )
  function create(region = 0, seed = 42) {
    const r = regions[region],
      s = {
        region,
        seed,
        n,
        cell: 100,
        challenge: -1,
        budget: 18000,
        free: false,
        goalKey: 'flood',
        day: 0,
        temp: r.temp,
        wave: 2,
        rain: r.rain,
        growth: 1.5,
        facilities: [],
        spent: 0,
        balance: 0,
        exported: 0,
        sedimentOut: 0,
      }
    for (const k of 'z water soil veg pop pollution income stress risk access erosion flow sediment'.split(
      ' ',
    ))
      s[k] = arr()
    let m = seed >>> 0
    const random = () => (m = (Math.imul(m, 1664525) + 1013904223) >>> 0) / 4294967296
    const a = random() * 6,
      b = random() * 6,
      c = random() * 6
    const { sin, cos, hypot, exp } = Math,
      arid = region === 2 || region === 9
    const towns = Array.from({ length: 9 }, () => [
      6 + random() * 52,
      6 + random() * 52,
      2 + random() * 4,
    ])
    for (let i = 0; i < N; i++) {
      let x = (i % 64) - 31.5,
        y = 31.5 - (i >> 6),
        d = hypot(x, y)
      let u = Math.abs(x - 7 * sin(0.18 * y + a) - 3 * cos(0.33 * y + b))
      let h =
        0.52 * sin(x * 0.13 + a) * cos(y * 0.16 + b) +
        0.25 * sin((x + y) * 0.26 + c) +
        0.15 * cos(x * 0.45 - y * 0.37 + a) +
        0.08 * sin(x * 0.76 + y * 0.68 + c)
      const z = [
        4 + (y + 32) * 0.75 + Math.pow(u, 1.55) * (0.64 + 0.45 * h),
        19 - d + 25 * h,
        24 + 6 * sin(0.57 * x + 0.17 * y + h) + 9 * h,
        265 + 225 * h + 68 * sin(0.1 * y),
        18 + 0.14 * x + 0.15 * y + 5 * h,
        5 + 0.42 * y + 3 * h + Math.min(4, u * 0.5),
        430 + 92 * h + 2 * x,
        8 + 2.1 * x + 51 * h,
        40 + 6 * Math.floor((y + 32) * 0.54 + 7 * h),
        6 + 0.09 * d * d + 10 * h,
        410 - 15 * d + 53 * h - 135 * exp((-d * d) / 27),
        27 + 1.3 * (y + 32) + (1 - exp((-u * u) / 60)) * (300 + 180 * h),
      ][region]
      s.z[i] = z
      if (z < 0) continue
      const channel = [0, 11, 5].includes(region) && u < 1.7
      let p = (region === 4 ? 1500 * exp((-d * d) / 210) : 0) + 15
      for (const [tx, ty, w] of towns)
        p += 580 * exp(-((x + 32 - tx) ** 2 + (y + 32 - ty) ** 2) / (2 * w * w))
      s.pop[i] = Math.round(p * (0.7 + random() * 0.5) * (channel ? 0.05 : 1))
      s.income[i] = 11 + 19 * exp((-d * d) / 300) + random() * 4
      s.pollution[i] = 6 + s.pop[i] * 0.026 + 5 * random()
      s.water[i] = channel ? 500 * (2 - u) : r.rain * (1 + h)
      s.veg[i] = clamp((arid ? 0.14 : region === 3 ? 0.91 : 0.65) + h * 0.44 - s.pop[i] / 1800)
      s.soil[i] = arid ? 8 : 25 + 80 * s.veg[i]
    }
    rebuild(s)
    s.base = s.pressure
    return s
  }
  function start(index) {
    const c = challenges[index],
      s = create(c.region, c.seed),
      k = index % 7,
      t = c.metric
    s.challenge = index
    s.goalKey = t
    s.budget = c.budget
    if (t === 'flood' || t === 'erosion') s.rain = 55 + 5 * k
    if (t === 'coast') s.wave = 3 + 0.6 * k
    if (t === 'heat') s.temp = 36 + k
    if (['desert', 'water', 'food'].includes(t)) s.rain = 0.05 * k
    for (let i = 0; i < N; i++)
      if (s.z[i] >= 0) {
        if (t === 'cover') s.veg[i] *= 0.48 - 0.04 * k
        if (t === 'pollute') s.pollution[i] += 25 + 5 * k
        if (t === 'water' || t === 'food') {
          s.water[i] = 0
          s.soil[i] = 0.4
        }
        if (k === 3 || t === 'housing') {
          s.pop[i] *= 1.65
          s.growth = 8
        }
      }
    // One antecedent day establishes flow fields before the planning calendar begins.
    step(s)
    s.day = 0
    s.base = s.pressure
    return s
  }
  function slope(s, i, z = s.z) {
    let g = 0
    for (const j of near[i]) g = Math.max(g, Math.abs(z[i] - z[j]) / 100)
    return g
  }
  function coast(s, i) {
    if (s.z[i] < 0) return false
    for (const j of near[i]) if (s.z[j] < 0) return true
    return false
  }
  function siteOK(s, site, i) {
    if (s.z[i] < 0) return false
    if (site === 1) {
      for (let y = -4; y <= 4; y++)
        for (let x = -4; x <= 4; x++)
          if (x * x + y * y <= 16 && (i % 64) + x >= 0 && (i % 64) + x < 64 && s.z[i + x + 64 * y] < 0)
            return true
      return false
    }
    if (site === 2) return slope(s, i) <= 0.15
    if (site === 3) return s.water[i] >= 5
    return true
  }
  function check(s, id, i, scale = 1) {
    const t = Object.prototype.hasOwnProperty.call(byId, id) ? byId[id] : null
    if (!t || !Number.isInteger(i) || i < 0 || i >= N || ![1, 2, 3].includes(scale))
      return '参数无效 / Invalid input'
    if (s.challenge >= 0 && !challenges[s.challenge].allowed.includes(id)) return '任务限制 / Restricted'
    if (s.facilities.some((f) => f.i === i)) return '已有设施 / Occupied'
    if (s.z[i] < 0 || !siteOK(s, t.site, i))
      return '选址不符 / Check site · ' + t.siteZh + ' / ' + t.siteEn
    if (!s.free && s.budget < t.cost * scale) return '预算不足 / Over budget'
    return ''
  }
  function charge(s, cost) {
    if (!s.free) {
      s.budget -= cost
      s.spent += cost
    }
  }
  function place(s, id, i, scale = 1) {
    const error = check(s, id, i, scale)
    if (error) return error
    const t = byId[id]
    charge(s, t.cost * scale)
    s.facilities.push({ id, i, scale, remaining: s.free ? 0 : t.days * scale, active: !!s.free })
    if (s.free) rebuild(s)
    return ''
  }
  function remove(s, i) {
    const k = s.facilities.findIndex((f) => f.i === i)
    if (k < 0) return '无设施 / Empty'
    s.facilities.splice(k, 1)
    rebuild(s)
    return ''
  }
  function move(s, i, j) {
    const f = s.facilities.find((f) => f.i === i)
    if (!f) return '无设施 / Empty'
    const error = place(s, f.id, j, f.scale)
    return error || remove(s, i)
  }
  // Resizing replaces the project. Validate the complete transaction before mutating.
  function refit(s, i, scale) {
    const current = s.facilities.find((f) => f.i === i)
    if (!current) return '无设施 / Empty'
    if (current.scale === scale) return '规模相同 / Same scale'
    const trial = { ...s, facilities: s.facilities.filter((f) => f !== current) }
    const error = check(trial, current.id, i, scale)
    if (error) return error
    remove(s, i)
    return place(s, current.id, i, scale)
  }
  // The wet-site test applies at construction. A dry season is not a demolition.
  function suitable(s, f) {
    const site = byId[f.id].site
    return s.z[f.i] >= 0 && (site === 3 || siteOK(s, site, f.i))
  }
  // Eight-neighbour transport components. A connected service can reach more households.
  const transport = new Set(['road', 'bus', 'rail', 'cycle', 'hub', 'port'])
  function network(s) {
    const pending = new Set(
      s.facilities.filter((f) => f.active && transport.has(f.id) && s.z[f.i] >= 0).map((f) => f.i),
    )
    const boost = new Map()
    while (pending.size) {
      const i = pending.values().next().value
      pending.delete(i)
      const queue = [i]
      let population = 0
      for (const j of queue) {
        population += s.pop[j]
        for (let y = -1; y <= 1; y++)
          for (let x = -1; x <= 1; x++) {
            const k = j + x + y * n
            if ((j % n) + x >= 0 && (j % n) + x < n && pending.delete(k)) queue.push(k)
          }
      }
      const gain = 1 + (0.45 * (1 - 1 / queue.length) * population) / (population + 500)
      for (const j of queue) boost.set(j, gain)
    }
    return boost
  }
  // Linear radial kernels. Share service capacity across overlapping footprints.
  function effects(s) {
    const e = {},
      boost = network(s)
    for (const key of Object.keys(mechanisms)) e[key] = new Float64Array(N)
    for (const f of s.facilities) {
      if (!f.active || s.z[f.i] < 0) continue
      const t = byId[f.id],
        r = t.radius * Math.sqrt(f.scale),
        b = Math.floor(r)
      const x = f.i % 64,
        y = f.i >> 6,
        keys = Object.keys(t.fx)
      for (let v = Math.max(0, y - b); v <= Math.min(63, y + b); v++)
        for (let u = Math.max(0, x - b); u <= Math.min(63, x + b); u++) {
          const w = ((1 - Math.hypot(v - y, u - x) / r) * f.scale * t.capacity) / 100
          if (w <= 0) continue
          for (const key of keys)
            e[key][v * n + u] += w * t.fx[key] * (key === 'road' ? boost.get(f.i) || 1 : 1)
        }
    }
    return e
  }
  function step(s) {
    s.day++
    for (const f of s.facilities) {
      if (f.remaining > 0) f.remaining = s.free ? 0 : f.remaining - 1
      const cost = byId[f.id].maintenance * f.scale
      f.active = f.remaining === 0 && suitable(s, f) && (s.free || s.budget >= cost)
      if (f.active) charge(s, cost)
    }
    const e = effects(s)
    let input = 0,
      out = 0,
      evap = 0,
      use = 0,
      drain = 0,
      sedOut = 0,
      base = sum(s.water) + sum(s.soil)
    for (let i = 0; i < N; i++) {
      s.flow[i] = 0
      if (s.z[i] < 0) {
        out += s.water[i] + s.soil[i]
        s.soil[i] = s.water[i] = 0
        continue
      }
      const v = s.veg[i],
        p = s.pop[i],
        a = clamp(s.rain, 0, 250)
      let w = Math.max(0, s.water[i]) + a,
        b = s.soil[i]
      input += a
      const inf = Math.min(w, Math.max(0, 140 - b), (3 + 18 * v + 8 * e.green[i]) / (1 + p * 0.002))
      b += inf
      w -= inf
      const et = Math.min(b, Math.max(0, 0.14 * (s.temp + 4)) * (0.65 + 0.45 * v))
      b -= et
      evap += et
      const d = Math.min(w, 80 * e.drain[i])
      w -= d
      drain += d
      const need = ((p * 0.012) / (1 + 4 * e.save[i])) * (1 - clamp(e.supply[i]))
      const surface = Math.min(need, w),
        ground = Math.min(need - surface, b)
      w -= surface
      b -= ground
      use += surface + ground
      s.water[i] = w
      s.soil[i] = b
      s.veg[i] = clamp(
        v + 0.002 * (b / 100 - v) - 0.00005 * Math.max(0, s.temp - 30) + 0.042 * e.green[i] * (1 - v),
      )
      s.pollution[i] = clamp(
        (s.pollution[i] + 0.001 * p + 2.5 * e.dirty[i]) * (1 - 0.008 - 0.72 * clamp(e.clean[i])),
        0,
        300,
      )
    }
    // Four synchronous routing passes, open edges and sea sink. Conserve transported stocks.
    const dw = new Float64Array(N),
      ds = new Float64Array(N),
      dp = new Float64Array(N)
    for (let pass = 0; pass < 4; pass++) {
      dw.fill(0)
      ds.fill(0)
      dp.fill(0)
      for (let i = 0; i < N; i++) {
        const w = s.water[i]
        if (s.z[i] < 0 || w < 0.001) continue
        const h = s.z[i] + w * 0.001
        let drop = 0,
          to = -1
        for (const j of near[i]) {
          const diff = h - s.z[j] - s.water[j] * 0.001
          if (diff > drop) {
            drop = diff
            to = j
          }
        }
        if (near[i].length < 4 && drop < 0.25) {
          drop = 0.25
          to = -1
        }
        if (drop === 0) continue
        const a =
          Math.min(Math.max(0, w - 1800 * e.hold[i]), drop * 490) *
          clamp(0.2 + 0.15 * Math.sqrt(drop) + 0.25 * e.guard[i] - 0.1 * s.veg[i], 0.05, 0.88)
        const m = (s.sediment[i] * (a / w)) / (1 + 6 * e.hold[i]),
          p = s.pollution[i] * (a / w) * 0.09
        dw[i] -= a
        ds[i] -= m
        dp[i] -= p
        s.flow[i] += a
        if (to < 0 || s.z[to] < 0) {
          out += a
          sedOut += m
        } else {
          dw[to] += a
          ds[to] += m
          dp[to] += p
        }
      }
      for (let i = 0; i < N; i++) {
        s.water[i] += dw[i]
        s.sediment[i] += ds[i]
        s.pollution[i] += dp[i]
      }
    }
    const bed = s.z.slice()
    // Detachment and deposition, plus north-to-south sediment starvation near coastal structures.
    for (let i = 0; i < N; i++) {
      if (s.z[i] < 0) {
        s.erosion[i] = 0
        continue
      }
      const drift = i >= 384 ? e.shore[i - 384] : 0
      const wave = coast(s, i)
        ? (s.wave ** 2 * 0.035 * (1 + 0.8 * clamp(drift))) / (1 + 5 * e.shore[i])
        : 0
      const river = Math.min(5, 0.001 * s.flow[i] * (0.05 + slope(s, i, bed)) * (1 - s.veg[i]))
      const cut = (river + wave + 0.004 * (1 - s.veg[i])) / (1 + 5 * e.soil[i])
      const erosion = Math.min(cut, 1000 * s.z[i])
      const deposit = s.sediment[i] * clamp(0.42 / (1 + s.flow[i] * 0.04) + 0.5 * e.hold[i])
      s.erosion[i] = erosion
      s.z[i] = Math.max(0, s.z[i] + 0.001 * (deposit - erosion))
      s.sediment[i] += erosion - deposit
    }
    s.exported = (out + drain) * 10
    s.sedimentOut = sedOut * 10
    s.ledger = {
      initial: base * 10,
      rain: input * 10,
      evaporation: evap * 10,
      consumed: use * 10,
      drain: drain * 10,
      out: out * 10,
      final: (sum(s.soil) + sum(s.water)) * 10,
    }
    s.balance = (base + input - evap - use - drain - out - sum(s.soil) - sum(s.water)) * 10
    diagnose(s, e, true)
    for (const f of s.facilities)
      if (f.id === 'monitor' && f.active && s.z[f.i] >= 0) {
        const i = f.i
        f.reading = {
          day: s.day,
          water: s.water[i],
          flow: s.flow[i],
          risk: s.risk[i],
          pollution: s.pollution[i],
        }
      }
  }
  function diagnose(s, e, update) {
    const metric = challenges[s.challenge]?.metric || s.goalKey
    let pressure = 0,
      weight = 0
    for (let i = 0; i < N; i++) {
      if (s.z[i] < 0) {
        s.risk[i] = s.access[i] = s.stress[i] = 0
        continue
      }
      const p = s.pop[i],
        v = s.veg[i],
        b = s.soil[i],
        w = s.water[i],
        urban = p / (p + 300)
      const access = clamp(
        0.38 / (1 + 4 * slope(s, i)) + 0.24 * urban + 0.75 * e.road[i] + 0.1 * e.care[i],
      )
      const danger = w / (w + 90) / (1 + 4 * e.guard[i] + 3 * e.safe[i])
      s.access[i] = access
      s.risk[i] = danger
      if (update) {
        const target =
          (10 +
            25 * access +
            19 * e.jobs[i] +
            5 * e.power[i] +
            3 * e.visit[i] +
            4 * e.care[i] +
            2 * e.farm[i] +
            0.2 * e.cool[i] * Math.max(0, s.temp - 18)) /
          (1 + danger + 0.005 * s.pollution[i])
        s.income[i] = clamp(0.96 * s.income[i] + 0.04 * target, 1, 120)
        s.pop[i] = clamp(
          p *
            (1 +
              (s.growth * 0.01 + (0.06 * (s.income[i] / 24 - 1) - 0.1 * danger + 0.025 * e.home[i])) /
                365),
          0,
          4500,
        )
      }
      let h = 0,
        wt = Math.max(0.001, p)
      switch (metric) {
        case 'coast':
          wt = +coast(s, i)
          h = s.erosion[i] / (s.erosion[i] + 0.5)
          break
        case 'desert':
          wt = 1
          h = (1 - v) / (1 + 3 * e.soil[i] + e.green[i])
          break
        case 'water':
          h = (p * 0.012) / (0.001 + p * 0.012 + b + w) / (1 + 4 * e.supply[i] + 2 * e.save[i])
          break
        case 'cover':
          wt = 1
          h = 1 - v
          break
        case 'erosion':
          wt = 1
          h = s.erosion[i] / (s.erosion[i] + 0.03)
          break
        case 'food':
          h = (1 - 0.35 * v - 0.002 * b) / (1 + 3 * e.farm[i] + e.supply[i])
          break
        case 'housing':
          h = urban / (1 + 4 * e.home[i])
          break
        case 'traffic':
          h = urban * (1 - 0.9 * access)
          break
        case 'gap':
          h = (1 - s.income[i] / 55) / (1 + e.care[i] + 0.5 * e.jobs[i])
          break
        case 'energy':
          h = (0.4 + 0.55 * urban) / (1 + 4 * e.power[i])
          break
        case 'tour':
          h = (0.4 + 0.5 * urban) / (1 + 3 * e.visit[i] + e.road[i])
          break
        case 'pollute':
          h = s.pollution[i] / (s.pollution[i] + 35)
          break
        case 'heat':
          h = clamp((s.temp - 26) / 20 + 0.25 * urban - 0.2 * v) / (1 + 3 * e.cool[i])
          break
        case 'service':
          h = (1 - 0.6 * access) / (1 + 3 * e.care[i])
          break
        default:
          h = danger
      }
      s.stress[i] = wt ? clamp(h) : 0
      weight += wt
      pressure += wt * s.stress[i]
    }
    s.pressure = weight ? pressure / weight : 0
  }
  function rebuild(s) {
    for (const f of s.facilities) if (f.active && !suitable(s, f)) f.active = false
    diagnose(s, effects(s), false)
  }
  function stats(s) {
    let count = 0,
      population = 0,
      risk = 0,
      vegetation = 0,
      water = 0,
      income = 0,
      pollution = 0,
      erosion = 0
    for (let i = 0; i < N; i++)
      if (s.z[i] >= 0) {
        const p = s.pop[i]
        population += p
        count++
        risk += p * s.risk[i]
        vegetation += s.veg[i]
        water += s.water[i] * 10
        income += p * s.income[i]
        pollution += s.pollution[i]
        erosion += s.erosion[i]
      }
    const people = population || 1,
      land = count || 1
    return {
      population,
      risk: (100 * risk) / people,
      vegetation: (100 * vegetation) / land,
      water,
      income: income / people,
      pollution: pollution / land,
      maintenance: s.facilities.reduce((a, f) => a + f.scale * byId[f.id].maintenance, 0),
      erosion: erosion / land,
      balance: s.balance,
      spent: s.spent,
    }
  }
  // Bounded replay cache. Neither storing snapshots nor starting a new scenario changes the trajectory.
  const references = new Map()
  function unmanaged(s, grid = false) {
    if (s.challenge < 0) return s.base
    let ref = references.get(s.challenge)
    if (!ref) {
      if (references.size >= 3) references.delete(references.keys().next().value)
      const state = start(s.challenge)
      ref = { state, history: [state.pressure] }
      references.set(s.challenge, ref)
    }
    const day = Math.min(s.day, challenges[s.challenge].limit)
    while (ref.state.day < day) {
      step(ref.state)
      ref.history.push(ref.state.pressure)
    }
    if (grid) {
      // The replay cache can be ahead of the player after undo or rewind.
      if (ref.state.day === day) return ref.state
      const earlier = start(s.challenge)
      while (earlier.day < day) step(earlier)
      return earlier
    }
    return ref.history[day]
  }
  // Population of the control is used in both columns so that migration cannot
  // make worsening pressure disappear. Only compare within the challenge window.
  function impact(s) {
    if (s.challenge < 0 || s.day > challenges[s.challenge].limit) return null
    const ref = unmanaged(s, true)
    const avg = stats(ref).income
    const zones = [0, 1].map(() => ({ pop: 0, control: 0, plan: 0, worse: 0, extra: 0 }))
    let worst = null
    for (let i = 0; i < N; i++) {
      const p = ref.pop[i]
      if (ref.z[i] < 0 || p <= 0) continue
      const row = zones[+(ref.income[i] > avg)],
        d = s.stress[i] - ref.stress[i]
      row.pop += p
      row.control += p * ref.stress[i]
      row.plan += p * s.stress[i]
      // Keep all extra burden, but count residents separately at a declared 1 pp threshold.
      row.extra += p * Math.max(0,d)
      if (d >= 0.01) {
        row.worse += p
        if (!worst || p * d > worst.extra) worst = { i, extra: p * d, delta: d }
      }
    }
    return { zones, worst, reference: ref.pressure, map: ref.stress.slice(), day: ref.day }
  }
  function score(s, weights = [4, 2, 1, 1, 2]) {
    const st = stats(s),
      c = challenges[s.challenge]
    const reference = unmanaged(s)
    const pressure = s.pressure === reference ? 100 : (100 * s.pressure) / Math.max(1e-12, reference)
    const effect = 100 * clamp((100 - pressure) / 40)
    const cost = 100 * clamp(1 - s.spent / (c?.budget || s.budget + s.spent || 1))
    let low = 0,
      poor = 0
    for (let i = 0; i < N; i++)
      if (s.z[i] >= 0 && s.income[i] <= st.income) {
        poor += s.pop[i]
        low += s.pop[i] * s.stress[i]
      }
    const equity = 100 * (1 - low / (poor || 1))
    const environment = clamp(50 + 0.5 * st.vegetation - 0.55 * st.pollution - 15 * st.erosion, 0, 100)
    const sustain = clamp(0.5 * environment + 50 * clamp(s.budget / (90 * st.maintenance || 1)), 0, 100)
    const w =
      weights.length === 5 && weights.every((x) => Number.isFinite(x) && x >= 0) && sum(weights) > 0
        ? weights
        : [4, 2, 1, 1, 2]
    const total = sum([effect, cost, equity, environment, sustain].map((v, i) => v * w[i])) / sum(w)
    return {
      total,
      effect,
      cost,
      equity,
      environment,
      sustain,
      pressure,
      reference,
      won:
        !!c &&
        !s.free &&
        s.day > 0 &&
        s.facilities.some((f) => f.active) &&
        total >= c.target &&
        pressure <= c.goal &&
        s.day <= c.limit,
    }
  }
  const choices = {
    flood: ['shelter', 'levee', 'monitor'],
    coast: ['wall', 'sand'],
    desert: ['windbreak', 'mesh'],
    water: ['pipes', 'cistern'],
    cover: ['forest', 'grass'],
    erosion: ['terrace', 'mesh'],
    food: ['barn', 'canal'],
    housing: ['flat', 'upgrade'],
    traffic: ['bus', 'road'],
    gap: ['craft', 'school'],
    energy: ['wind', 'solar'],
    tour: ['guide', 'trail'],
    pollute: ['sewage', 'filter'],
    heat: ['park', 'shade'],
    service: ['clinic', 'center'],
  }
  function advice(s) {
    const key = challenges[s.challenge]?.metric || s.goalKey
    const ranked = arr().map((_, i) => i)
    const priority = (i) =>
      s.stress[i] * (['coast', 'desert', 'cover', 'erosion'].includes(key) ? 1 : s.pop[i])
    ranked.sort((a, b) => priority(b) - priority(a))
    for (const id of choices[key] || choices.flood) {
      const t = byId[id]
      if (!s.free && s.budget < t.cost) continue
      for (const distance of [t.radius, 0.1]) {
        const i = ranked.find(
          (i) =>
            priority(i) > 0 &&
            !check(s, id, i) &&
            !s.facilities.some(
              (f) => Math.hypot((i % 64) - (f.i % 64), (i >> 6) - (f.i >> 6)) < distance,
            ),
        )
        if (i !== undefined)
          return {
            id,
            i,
            scale: 1,
            zh:
              '高压力区 · ' +
              t.zh +
              ' ' +
              t.cost +
              ' + ' +
              t.maintenance +
              '/日 · ' +
              t.effectZh +
              '。覆盖衰减，实际收益取决于天气与邻区。',
            en:
              'High pressure · ' +
              t.en +
              ' ' +
              t.cost +
              ' + ' +
              t.maintenance +
              '/day · ' +
              t.effectEn +
              '. Coverage decays. Weather and neighbours affect gains.',
          }
      }
    }
    return null
  }
  globalThis.Engine = {
    effects,
    create,
    regions,
    step,
    start,
    groups,
    types,
    themes,
    challenges,
    place,
    remove,
    move,
    refit,
    impact,
    suitable,
    check,
    rebuild,
    advice,
    stats,
    score,
  }
})()
