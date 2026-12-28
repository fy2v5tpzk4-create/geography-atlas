// Field atlas • metric grid, row major, centre samples. No dependencies.
;(() => {
  'use strict'
  const missions = [
    [
      '河谷流速',
      'Valley velocity',
      '坡陡处水流更快吗？沿湿河段布设两条样线',
      'Does velocity rise with gradient? Follow two wet reaches',
      'slope',
      'velocity',
    ],
    [
      '集水区调查',
      'Catchment survey',
      '用流域工具划界，比较谷底与分水岭积水',
      'Delineate a basin and contrast valley and divide ponding',
      'z',
      'water',
    ],
    [
      '河岸缓冲带',
      'Riparian buffers',
      '横跨河道取样，检验岸边植被是否更密',
      'Cross a stream to test if bank cover is denser',
      'water',
      'veg',
    ],
    [
      '海岸淹没',
      'Coastal inundation',
      '在海岸场景按高程分层，识别低地暴露',
      'Stratify coastal sites by height to locate exposed lowlands',
      'z',
      'risk',
    ],
    [
      '海滩剖面',
      'Beach profiles',
      '由水边向内陆布设垂直样线，比较两段岸坡',
      'Run two shore-normal transects inland and compare gradients',
      'dist',
      'z',
    ],
    [
      '岸线开发',
      'Shore development',
      '调查海岸居民是否集中于低海拔区域',
      'Test whether coastal residents cluster on low ground',
      'z',
      'pop',
    ],
    [
      '城市梯度',
      'Urban gradient',
      '从人口峰值沿两条放射线检查密度衰减',
      'Test density decay on two rays from the population peak',
      'dist',
      'pop',
    ],
    [
      '城市绿地',
      'Urban green space',
      '分层比较高低密度街区植被覆盖率',
      'Stratify by density and compare neighbourhood cover',
      'pop',
      'veg',
    ],
    [
      '居民问卷',
      'Resident survey',
      '设计风险感知问题，在高低风险区记录匿名演练答复；不推断真实民意',
      'Write a risk question. Record anonymous role-play responses across risk bands. Avoid real-world inference',
      'risk',
      'pop',
    ],
    [
      '坡地生态',
      'Slope ecology',
      '用同等大小样方检验陡坡植被差异',
      'Use equal quadrats to test cover contrasts on steep slopes',
      'slope',
      'veg',
    ],
    [
      '湿地边界',
      'Wetland edge',
      '穿过湿地边缘布样，识别植被转折点',
      'Sample across a wetland margin and locate a cover break',
      'water',
      'veg',
    ],
    [
      '垂直地带',
      'Altitudinal belts',
      '从山麓至山顶检查植被变化',
      'Track vegetation change from foot to summit',
      'z',
      'veg',
    ],
    [
      '土壤侵蚀',
      'Soil erosion',
      '对比不同坡度的潜在表土流失指数',
      'Compare the potential soil loss index across gradients',
      'slope',
      'erosion',
    ],
    [
      '土壤保水',
      'Water retention',
      '控制坡度检查植被与入渗潜力指标的关系',
      'Hold gradient steady and test cover against infiltration potential',
      'veg',
      'infil',
    ],
    [
      '交通需求',
      'Travel demand',
      '在聚落边缘调查出行需求代理值的空间变化',
      'Examine the variation of trip demand proxy at settlement edges',
      'dist',
      'trips',
    ],
    [
      '山区通行',
      'Mountain access',
      '用路线比较工具选两条路径，检查坡度与通行耗时',
      'Compare two routes and relate gradient to travel time',
      'slope',
      'minutes',
    ],
    [
      '人口暴露',
      'Population exposure',
      '按人口分层，评估洪水风险在聚落间的差异',
      'Stratify by population to compare settlement flood risk',
      'pop',
      'risk',
    ],
    [
      '聚落选址',
      'Settlement sites',
      '沿等高线选点，调查坡度与居民数量',
      'Sample along contours to compare gradient with residents',
      'slope',
      'pop',
    ],
    [
      '用地冲突',
      'Land competition',
      '沿城乡样线比较建设压力与侵蚀指数',
      'Compare development pressure and erosion along a rural–urban transect',
      'pop',
      'erosion',
    ],
    [
      '恢复优先区',
      'Restoration priorities',
      '调查低覆盖高风险地块并圈出恢复建议区',
      'Survey low-cover high-risk land and outline a restoration zone',
      'veg',
      'risk',
    ],
  ]
  // Suggested region, instrument, sampling plan, layer and task-specific limitations.
  const tasks = [
    [
      0,
      26,
      1,
      'water',
      '保持日序相同。用 10 m 漂移时间核对速度，说明水深和糙率的影响。',
      'Use the same day. Check 10 m float times and discuss depth and roughness.',
    ],
    [
      11,
      17,
      0,
      'z',
      '选择谷底出口，记录汇水面积。对比两个出口并解释平坦地形的误差。',
      'Select valley outlets. Compare contributing areas at two outlets. Discuss flats.',
    ],
    [
      0,
      26,
      1,
      'water',
      '横跨两处弯道，对比植被均值，说明样带朝向是否影响结论。',
      'Cross two bends. Compare mean cover. Test the effect of transect orientation.',
    ],
    [
      5,
      10,
      2,
      'risk',
      '设高程为分层变量，对比低地和高地的人口暴露。地图风险是教学指数。',
      'Stratify by height. Compare exposure across elevations. Map risk is a teaching index.',
    ],
    [
      7,
      26,
      1,
      'z',
      '从岸边标出等长测线，对比两条剖面的高差及坡折。',
      'Start equal length transects at the shore and compare relief and breaks of slope.',
    ],
    [
      1,
      21,
      2,
      'pop',
      '仅圈选陆地，比较三个海拔带并说明为何排除海域。',
      'Outline land only. Compare three elevation bands and justify excluding sea cells.',
    ],
    [
      4,
      26,
      1,
      'pop',
      '每条线从同一中心出发。标注方向，比较两组回归斜率。',
      'Start rays at the same centre. Label direction and compare regression slopes.',
    ],
    [
      4,
      25,
      2,
      'veg',
      '设置半径 100 m 与 300 m 各取一轮。检查样方重叠。',
      'Repeat with radii of 100 and 300 m. Check quadrat overlap.',
    ],
    [
      5,
      0,
      2,
      'risk',
      '使用中性措辞。分别记录两组回答，说明角色扮演和选择偏差。',
      'Use neutral wording. Log both groups and discuss role-play and selection bias.',
    ],
    [
      3,
      25,
      2,
      'veg',
      '重复测量三次，设置误差 ±2 个百分点。用标准差评价精度。',
      'Take three repeats with ±2 percentage points of error and assess precision with SD.',
    ],
    [
      5,
      26,
      1,
      'water',
      '固定时刻，从湿地向外测量。标注转折位置并解释季节限制。',
      'Hold time fixed. Sample outwards, mark a break and discuss seasonality.',
    ],
    [
      6,
      26,
      1,
      'z',
      '选择相反坡向的两条样线，对比植被变化并评价坡向干扰。',
      'Use opposing aspects. Compare cover trends and evaluate aspect as a confounder.',
    ],
    [
      8,
      11,
      2,
      'slope',
      '筛选坡度 ≥ 2°。对比两场不同降雨，评价指标中的坡度假设。',
      'Filter slopes ≥ 2°. Compare two rain settings. Critique the gradient term.',
    ],
    [
      3,
      25,
      2,
      'slope',
      '选择相似坡度的地块。比较入渗指数并指出模型变量之间的内置关联。',
      'Match gradients. Compare infiltration potential and identify built-in dependencies.',
    ],
    [
      4,
      26,
      1,
      'trips',
      '从中心向外调查，计算单位距离需求变化。解释为何需求不等于实测车流。',
      'Sample outwards. Estimate demand change per km and distinguish demand from measured traffic.',
    ],
    [
      6,
      19,
      0,
      'minutes',
      '选定起终点，对比最快与近直线路径。在沿途另采点解释差异。',
      'Compare fastest and near-direct routes for two endpoints. Sample along each to explain the difference.',
    ],
    [
      0,
      10,
      2,
      'pop',
      '比较三个人口层的平均风险，评价加权均值与普通均值的区别。',
      'Compare mean risk in three population bands. Evaluate weighted versus simple means.',
    ],
    [
      8,
      13,
      1,
      'z',
      '设等高距 20 m。在两条等高线取相同数量样本，说明地形以外的影响。',
      'Use a 20 m interval. Match counts across two contours and discuss non-terrain factors.',
    ],
    [
      4,
      26,
      1,
      'pop',
      '从城市穿过郊区，识别两种高值相交的地段，评价人口代理值。',
      'Cross the urban fringe. Identify overlapping high values and evaluate the population proxy.',
    ],
    [
      9,
      29,
      2,
      'veg',
      '比较候选区面积及平均风险。给出一项生态收益与一项取舍。',
      'Compare candidate area and mean risk. Give one ecological benefit and one tradeoff.',
    ],
  ]
  const vars = {
    z: ['高程', 'Elevation', 'm'],
    water: ['积水', 'Water', 'mm'],
    veg: ['植被', 'Cover', '%'],
    pop: ['人口', 'Population', 'p'],
    risk: ['风险', 'Risk', '%'],
    slope: ['坡度', 'Slope', '°'],
    aspect: ['坡向', 'Aspect', '°'],
    velocity: ['估计流速', 'Velocity', 'm/s'],
    erosion: ['侵蚀指数', 'Erosion index', '%'],
    infil: ['入渗潜力', 'Infiltration potential', '%'],
    trips: ['出行需求', 'Trip demand', 'trips/d'],
    minutes: ['步行过格', 'Walk across cell', 'min'],
    dist: ['距起点', 'From origin', 'm'],
    day: ['日', 'Day', 'd'],
  }
  const tools = [
    ['定位查询', 'Locate'],
    ['折线测距', 'Distance'],
    ['多边形面积', 'Area'],
    ['方位角', 'Bearing'],
    ['比例尺', 'Scale'],
    ['高程', 'Elevation'],
    ['地形剖面', 'Profile'],
    ['坡度', 'Slope'],
    ['坡向', 'Aspect'],
    ['缓冲区', 'Buffer'],
    ['叠加 · 人口暴露', 'Overlay · exposed people'],
    ['空间筛选 ≥', 'Spatial filter ≥'],
    ['热力图', 'Heatmap'],
    ['等值线', 'Contours'],
    ['分级设色', 'Choropleth'],
    ['点密度', 'Dot density'],
    ['流向', 'Flow direction'],
    ['汇水区', 'Catchment'],
    ['步行等时面', 'Walk time'],
    ['路线比较', 'Route comparison'],
    ['设施选址', 'Site suitability'],
    ['区内统计', 'Zonal statistics'],
    ['点采样', 'Point sample'],
    ['反距插值', 'IDW'],
    ['制图', 'Map layout'],
    ['样方', 'Quadrat'],
    ['样线', 'Transect'],
    ['点标注', 'Point'],
    ['线标注', 'Line'],
    ['面标注', 'Polygon'],
    ['移动顶点', 'Move vertex'],
    ['流速测量', 'Flow meter'],
  ]
  const clamp = (x, l, h) => Math.max(l, Math.min(h, x)),
    round = (x) => (Number.isFinite(x) ? +x.toFixed(3) : '—')
  function rng(seed) {
    let a = seed >>> 0
    return () => (a = (Math.imul(a, 1664525) + 1013904223) >>> 0) / 4294967296
  }
  const lonlat = ([x, y], c) => [110 + (x * c) / (111195 * Math.cos(Math.PI / 6)), 30 - (y * c) / 111195]
  function grid([x, y], c) {
    const world = [((x - 110) * 111195 * Math.cos(Math.PI / 6)) / c, ((30 - y) * 111195) / c]
    // Preserve half-open cell membership at exported grid lines despite roundoff in degrees.
    return world.map((q) => (Math.abs(q - Math.round(q)) < 1e-10 ? Math.round(q) + 0 : q))
  }
  const point = (i, n) => [(i % n) + 0.5, Math.floor(i / n) + 0.5],
    idx = ([x, y], n) => clamp(Math.floor(x), 0, n - 1) + n * clamp(Math.floor(y), 0, n - 1)
  const distance = ([x, y], [u, v]) => Math.hypot(x - u, y - v),
    length = (p) => p.slice(1).reduce((sum, q, i) => sum + distance(q, p[i]), 0)
  const area = (p) =>
    Math.abs(
      p.reduce((a, [x, y], i) => a + x * p[(i + 1) % p.length][1] - y * p[(i + 1) % p.length][0], 0),
    ) / 2
  const bearing = (x, y) => (x || y ? ((Math.atan2(x, -y) * 180) / Math.PI + 360) % 360 : NaN)
  function scale(n, cell, pixels) {
    return { metresPerPixel: (n * cell) / pixels, kmPixels: (pixels * 1000) / (n * cell) }
  }
  function quadrat(p, n, radius, cell) {
    const i = idx(p, n),
      x = i % n,
      y = Math.floor(i / n),
      r = Math.floor(Math.abs(radius) / cell)
    const left = Math.max(x - r, 0),
      right = Math.min(x + r, n - 1)
    const top = Math.max(y - r, 0),
      bottom = Math.min(y + r, n - 1)
    const ids = []
    for (let j = top; j <= bottom; j++) for (let k = left; k <= right; k++) ids.push(j * n + k)
    return { left, top, width: right - left + 1, height: bottom - top + 1, ids }
  }
  // Horizontal chainage along the complete polyline, including every bend.
  function transect(path, count, cell) {
    const total = length(path)
    if (!total || count < 1) return []
    let j = 1,
      offset = 0
    const out = []
    for (let k = 0; k < count; k++) {
      const at = (total * k) / Math.max(1, count - 1)
      while (j < path.length - 1 && offset + distance(path[j - 1], path[j]) < at) {
        offset += distance(path[j - 1], path[j])
        j++
      }
      const a = path[j - 1],
        b = path[j]
      const t = clamp((at - offset) / (distance(a, b) || 1), 0, 1)
      out.push({ p: a.map((v, i) => v + (b[i] - v) * t), metres: at * cell })
    }
    return out
  }
  function profile(path, state) {
    const count = Math.max(2, Math.ceil(3 * length(path)) + 1)
    return transect(path, count, state.cell).map(({ p, metres }) => ({
      metres,
      z: state.z[idx(p, state.n)],
    }))
  }
  // Compass angles are clockwise from north. Opposing directions cancel.
  function vectorDirection(east, north, weight) {
    return Math.hypot(east, north) > 1e-12 * weight ? bearing(east, -north) : NaN
  }
  function average(values, key) {
    const valid = values.filter(Number.isFinite)
    if (key !== 'aspect') return mean(valid)
    let east = 0,
      north = 0
    for (const v of valid) {
      east += Math.sin((v * Math.PI) / 180)
      north += Math.cos((v * Math.PI) / 180)
    }
    return vectorDirection(east, north, valid.length)
  }
  function zone(ids, values, key, cell) {
    const valid = ids.map((i) => values[i]).filter(Number.isFinite)
    const sum = valid.reduce((a, v) => a + v, 0)
    return {
      count: valid.length,
      hectares: (ids.length * cell ** 2) / 10000,
      mean: average(valid, key),
      total: !valid.length
        ? NaN
        : key === 'water'
          ? (sum * cell ** 2) / 1000
          : ['pop', 'trips'].includes(key)
            ? sum
            : NaN,
    }
  }
  function inside([x, y], p) {
    let hit = false
    p.forEach(([u, v], i) => {
      let [a, b] = p[(i + 1) % p.length]
      if (y < v != y < b && x < ((a - u) * (y - v)) / (b - v) + u) hit = !hit
    })
    return hit
  }
  function bufferDist(q, p) {
    let d = Infinity
    p.forEach(([x, y], i) => {
      let [u, v] = p[i + 1] || p[i],
        dx = u - x,
        dy = v - y,
        k = clamp(((q[0] - x) * dx + (q[1] - y) * dy) / (dx * dx + dy * dy || 1), 0, 1)
      d = Math.min(d, distance(q, [x + k * dx, y + k * dy]))
    })
    return d
  }
  const mean = (a) => (a.length ? a.reduce((s, b) => s + b, 0) / a.length : NaN)
  function stats(x, y) {
    let mx = mean(x),
      my = mean(y),
      xx = 0,
      yy = 0,
      xy = 0
    y.forEach((v, i) => {
      xx += (x[i] - mx) ** 2
      yy += (v - my) ** 2
      xy += (x[i] - mx) * (v - my)
    })
    return {
      mx,
      my,
      r: xx * yy ? xy / Math.sqrt(xx * yy) : NaN,
      m: xx ? xy / xx : NaN,
      b: xx ? my - (mx * xy) / xx : NaN,
      sd: y.length > 1 ? Math.sqrt(yy / (y.length - 1)) : NaN,
    }
  }
  function neighbours(i, n) {
    let a = []
    for (let dy = -1; dy <= 1; dy++)
      for (let dx = -1; dx <= 1; dx++)
        if ((dx || dy) && (i % n) + dx >= 0 && (i % n) + dx < n && i + dy * n >= 0 && i + dy * n < n * n)
          a.push([i + dy * n + dx, Math.hypot(dx, dy)])
    return a
  }
  function raster(s, origin) {
    let { n, z, cell } = s,
      A = Array.from(z, (_, i) => i),
      L = {
        A,
        z,
        water: s.water,
        pop: s.pop,
        flow: [],
        slope: [],
        aspect: [],
        veg: [],
        risk: [],
        velocity: [],
        erosion: [],
        infil: [],
        trips: [],
        minutes: [],
        dist: [],
        day: [],
      }
    for (let i of A) {
      let l = i - (i % n > 0),
        r = i + (i % n < n - 1),
        u = i - (i >= n ? n : 0),
        d = i + (i + n < n * n ? n : 0)
      let dx = (z[r] - z[l]) / ((r - l) * cell),
        dy = (z[d] - z[u]) / (((d - u) / n) * cell),
        g = Math.hypot(dx, dy)
      L.slope[i] = (Math.atan(g) * 180) / Math.PI
      L.aspect[i] = g ? bearing(-dx, -dy) : NaN
      let v = s.veg[i],
        h = Math.max(0, s.water[i] / 1000)
      L.veg[i] = v * 100
      L.risk[i] = s.risk[i] * 100
      L.day[i] = s.day
      L.velocity[i] = (Math.pow(h, 2 / 3) * Math.sqrt(g)) / (0.035 + 0.065 * v)
      L.erosion[i] = 100 * (1 - v) * Math.min(1, g * 4) * Math.min(1, s.rain / 60)
      L.infil[i] = (100 * (0.2 + 0.8 * v)) / (1 + 4 * g)
      L.trips[i] = s.pop[i] * 2
      L.minutes[i] =
        z[i] < 0
          ? Infinity
          : ((60 * cell) / 1000 / 5) * Math.exp(Math.min(5, 3.5 * g)) * (1 + Math.min(20, h * 10))
      L.dist[i] = distance(origin, point(i, n)) * cell
      let best = 0
      L.flow[i] = i
      for (let [j, m] of neighbours(i, n)) {
        let slope = (z[i] - z[j]) / m
        if (slope > best) {
          L.flow[i] = j
          best = slope
        }
      }
    }
    return L
  }
  function basin(L, k) {
    let members = new Set([k]),
      up = L.A.map(() => [])
    for (let i of L.A) up[L.flow[i]].push(i)
    for (let i of members) for (let j of up[i]) members.add(j)
    return members
  }
  function paths(L, n, k) {
    let cost = L.A.map(() => Infinity),
      prev = [],
      done = [],
      open = new Set([k])
    if (Number.isFinite(L.minutes[k])) cost[k] = 0
    else open.clear()
    while (open.size) {
      let i
      for (let j of open) if (i === undefined || cost[j] < cost[i]) i = j
      open.delete(i)
      done[i] = true
      for (let [j, w] of neighbours(i, n)) {
        let c = cost[i] + (w * (L.minutes[i] + L.minutes[j])) / 2
        if (!done[j] && c < cost[j]) {
          cost[j] = c
          prev[j] = i
          open.add(j)
        }
      }
    }
    return {
      cost,
      to(j) {
        if (!Number.isFinite(cost[j])) return []
        let p = [point(j, n)]
        while (j !== k) {
          j = prev[j]
          p.push(point(j, n))
        }
        return p.reverse()
      },
    }
  }
  function sampling(ids, K, mode, r, L, key) {
    let a = mode === 2 ? ids.filter((i) => Number.isFinite(L[key][i])) : ids.slice(),
      count = Math.min(K, a.length)
    if (mode === 1)
      return Array.from({ length: count }, (_, i) => a[Math.floor(((i + 0.5) * a.length) / count)])
    if (mode === 2) {
      a.sort((i, j) => L[key][i] - L[key][j])
      return Array.from(
        { length: count },
        (_, i) =>
          a[
            Math.floor((i * a.length) / count) +
              Math.floor(
                r() * (Math.floor(((i + 1) * a.length) / count) - Math.floor((i * a.length) / count)),
              )
          ],
      )
    }
    for (let i = 0; i < count; i++) {
      let j = i + Math.floor(r() * (a.length - i))
      ;[a[i], a[j]] = [a[j], a[i]]
    }
    return a.slice(0, count)
  }
  function interpolate(p, rows, key) {
    let sw = 0,
      sy = 0,
      east = 0,
      north = 0,
      direct = []
    for (let row of rows) {
      let d = distance(p, row.p),
        v = row[key]
      if (!Number.isFinite(v)) continue
      if (d < 1e-9) direct.push(v)
      else {
        sw += 1 / d ** 2
        if (key === 'aspect') {
          east += Math.sin((v * Math.PI) / 180) / d ** 2
          north += Math.cos((v * Math.PI) / 180) / d ** 2
        } else sy += v / d ** 2
      }
    }
    if (direct.length) return average(direct, key)
    return key === 'aspect' ? vectorDirection(east, north, sw) : sy / sw
  }
  function geo(features, c) {
    return {
      type: 'FeatureCollection',
      features: features.map(({ type, p, props }) => {
        let a = p.map((q) => lonlat(q, c))
        // RFC 7946 exterior winding is counterclockwise. Raster y increases southward.
        if (
          type === 'Polygon' &&
          p.reduce((sum, [x, y], i) => {
            const next = p[(i + 1) % p.length]
            return sum + x * next[1] - next[0] * y
          }, 0) > 0
        )
          a.reverse()
        return {
          type: 'Feature',
          properties: props,
          geometry: {
            type,
            coordinates: type === 'Point' ? a[0] : type === 'Polygon' ? [[...a, a[0]]] : a,
          },
        }
      }),
    }
  }
  function fromGeo(f, s) {
    if (f.type !== 'FeatureCollection' || !Array.isArray(f.features) || f.features.length > 5000)
      throw Error('FeatureCollection')
    let used = 0
    return f.features.map(({ geometry: { type, coordinates: a }, properties }) => {
      if (!['Point', 'LineString', 'Polygon'].includes(type) || (type === 'Polygon' && a.length !== 1))
        throw Error('Geometry')
      if (type === 'Polygon' && (!a[0].length || distance(a[0][0], a[0].at(-1)) !== 0))
        throw Error('Unclosed ring')
      let p = (type === 'Point' ? [a] : type === 'Polygon' ? a[0].slice(0, -1) : a).map((q) => {
        if (!Array.isArray(q) || !Number.isFinite(q[0]) || !Number.isFinite(q[1]))
          throw Error('Coordinate')
        return grid(q, s.cell)
      })
      used += p.length
      if (
        used > 12000 ||
        p.length < { Point: 1, LineString: 2, Polygon: 3 }[type] ||
        p.some((q) => q.some((x) => !Number.isFinite(x) || x < -0.000001 || x > s.n + 0.000001))
      )
        throw Error('Extent')
      return { type, p: p.map((q) => q.map((x) => clamp(x, 0, s.n))), props: properties || {} }
    })
  }
  function csv(rows) {
    let cols = [
      'lon',
      'lat',
      'region',
      'mission',
      ...Object.keys(vars),
      'size',
      'distanceBasis',
      'unit',
      'errorUnit',
      'error',
      'note',
      'answer',
    ]
    return [
      cols.join(','),
      ...rows.map((row) =>
        cols
          .map((k) => {
            let v = row[k] ?? ''
            if (typeof v === 'number' && !Number.isFinite(v)) v = ''
            if (typeof v === 'string' && /^[=+@\-\t\r]/.test(v)) v = "'" + v
            return '"' + String(v).replaceAll('"', '""') + '"'
          })
          .join(','),
      ),
    ].join('\r\n')
  }
  function readCSV(str) {
    let rows = [],
      row = [],
      v = '',
      quoted = false
    str = str.replace(/^\uFEFF/, '') + '\n'
    for (let i = 0; i < str.length; i++) {
      let c = str[i]
      if (c === '"') {
        if (quoted && str[i + 1] === '"') {
          v += '"'
          i++
        } else quoted = !quoted
      } else if (!quoted && (c === ',' || c === '\n')) {
        row.push(v)
        v = ''
        if (c === '\n') {
          if (row.length > 1) rows.push(row)
          row = []
        }
      } else if (c !== '\r') v += c
    }
    if (quoted) throw Error('CSV')
    let names = rows.shift()
    return rows.map((r) => Object.fromEntries(names.map((k, i) => [k, r[i]])))
  }
  // User interface and project state
  let D,
    s,
    L,
    C,
    A,
    B,
    lang = 0,
    editing = null,
    feedback = '',
    active = false,
    clockStart,
    interval
  const tr = (a, b) => (lang ? b : a),
    T = (x) => x[lang]
  const esc = (x) => String(x ?? '').replace(/[&<>"']/g, (c) => '&#' + c.charCodeAt(0) + ';')
  const el = (id) => document.getElementById('gaF' + id)
  const btn = (k, name) => '<button id="gaF' + k + '">' + name + '</button>'
  const opts = (k, list) =>
    '<select id="gaF' +
    k +
    '">' +
    Object.keys(list)
      .map(
        (i) =>
          '<option value="' +
          i +
          '" ' +
          (D[k] == i ? 'selected' : '') +
          '>' +
          esc(T(list[i])) +
          (list === vars ? ' · ' + vars[i][2] : '') +
          '</option>',
      )
      .join('') +
    '</select>'
  const label = (name, v) => '<label class="gfRow"><span>' + name + '</span>' + v + '</label>'
  const input = (k, type = 'text', a = '') =>
    '<input id="gaF' + k + '" type="' + type + '" ' + a + ' value="' + esc(D[k]) + '">'
  const box = (k, name) =>
    '<label>' + name + '<textarea id="gaF' + k + '" rows="3">' + esc(D[k]) + '</textarea></label>'
  const bind = (k, f) => (el(k).onclick = f)
  const val = (k) => el(k).value
  const fp = () => D.p.at(-1) || [s.n / 2 + 0.5, s.n / 2 + 0.5]
  const ix = (p) => idx(p, s.n)
  const pt = (i) => point(i, s.n)
  const reportLabels = [
    ['研究问题', 'Question'],
    ['假设', 'Hypothesis'],
    ['方法与安全', 'Method & safety'],
    ['数据说明', 'Data notes'],
    ['分析', 'Analysis'],
    ['结论', 'Conclusion'],
    ['评价与误差', 'Evaluation & errors'],
  ]
  function fresh() {
    return {
      mission: 0,
      tool: 0,
      key: 'z',
      p: [],
      features: [],
      rows: [],
      r: 300,
      count: 10,
      repeat: 1,
      error: 0,
      mode: 0,
      seed: s.seed,
      chart: 0,
      x: 'slope',
      y: 'velocity',
      note: '',
      question: '',
      answer: '',
      page: 0,
      title: '',
      rubric: '',
      brief: '',
      ...Object.fromEntries(reportLabels.map((_, i) => ['q' + i, ''])),
    }
  }
  function download(name, data, type = 'application/json') {
    let a = document.createElement('a'),
      url = URL.createObjectURL(new Blob([data], { type }))
    a.href = url
    a.download = 'atlas-field.' + name
    document.body.append(a)
    a.click()
    a.remove()
    setTimeout(() => URL.revokeObjectURL(url), 20000)
  }
  function bookID(m = D.mission) {
    return [s.region, s.seed, s.challenge, m].join('/')
  }
  function activate(i) {
    let id = bookID(i)
    if (D.context === id) return
    let books = D.books || {}
    if (D.context) {
      let { books: unused, ...current } = D
      books[D.context] = current
    }
    let task = tasks[i],
      m = missions[i]
    D = { ...fresh(), mission: i, x: m[4], y: m[5], key: task[3], ...books[id], books, context: id }
    delete books[id]
    editing = null
    feedback = ''
  }
  function select(i) {
    if (!active || !missions[i]) return
    activate(i)
    left()
    right()
    update()
  }
  function mount(c, a, b, l, state) {
    C = c
    A = a
    B = b
    s = state
    lang = +(l === 'en')
    active = true
    feedback = ''
    if (!D) D = fresh()
    activate(D.mission)
    C.innerHTML =
      '<div class="gfStage"><div class="gfNav"><strong id="gaFheading"></strong><span id="gaFtime"></span></div><canvas id="gaFmap" width="1000" height="1000"></canvas><div id="gaFinfo"></div><div id="gaFmsg" role="status"></div></div>'
    el('map').onclick = (e) => {
      let b = e.target.getBoundingClientRect(),
        p = [((e.clientX - b.left) / b.width) * s.n, ((e.clientY - b.top) / b.height) * s.n]
      feedback = ''
      if (D.tool === 30) {
        if (editing) {
          let [j, k] = editing
          D.features[j].p[k] = p
          editing = null
          feedback = tr('已移动', 'Moved')
        } else {
          let best = Infinity
          D.features.forEach(({ p: q }, j) =>
            q.forEach((v, k) => {
              let d = distance(v, p)
              if (d < best) {
                best = d
                editing = [j, k]
              }
            }),
          )
          feedback = editing
            ? tr('再点一次设置新位置', 'Tap destination')
            : tr('请先保存要素', 'Save a feature first')
        }
      } else {
        if (
          ![1, 2, 3, 6, 9, 19, 21, 26, 28, 29].includes(D.tool) ||
          ([3, 19].includes(D.tool) && D.p.length === 2)
        )
          D.p = []
        if (D.p.length >= 1024) return
        D.p.push(p)
        if ([22, 25, 31].includes(D.tool)) record([p])
      }
      update()
      if (D.page === 1) analysis()
    }
    left()
    right()
    update()
  }
  function left() {
    let m = missions[D.mission],
      task = tasks[D.mission]
    const parameter = {
      9: ['半径 m', 'Radius m'],
      11: ['下限', 'Minimum'],
      12: ['带宽 m', 'Bandwidth m'],
      13: ['等值间距', 'Interval'],
      15: ['每点代表量', 'Units per dot'],
      25: ['样方半径 m', 'Half-width m'],
    }[D.tool]
    A.innerHTML =
      '<div class="gf"><h3>' +
      tr('调查任务', 'Investigation') +
      '</h3>' +
      opts('mission', missions) +
      '<div class="card">' +
      esc(D.brief || m[2 + lang]) +
      '<p>' +
      T(vars[D.x]) +
      ' × ' +
      T(vars[D.y]) +
      '</p>' +
      tr('建议至少 10 点，绘图并评估偏差。', 'Aim for 10+ samples. Plot and evaluate bias.') +
      '<details class="gfGuide"><summary>' +
      tr('调查指南', 'Field guide') +
      '</summary>' +
      tr('推荐区域', 'Suggested') +
      ' · ' +
      esc(Engine.regions[task[0]][lang ? 'en' : 'zh']) +
      '<p>' +
      esc(task[4 + lang]) +
      '</p>' +
      btn('setup', tr('采用建议方法', 'Use suggested method')) +
      '</details>' +
      esc(D.rubric) +
      '</div><h3>GIS · ' +
      tools.length +
      '</h3>' +
      opts('tool', tools) +
      label(tr('变量', 'Layer'), opts('key', vars)) +
      (parameter ? label(T(parameter), input('r', 'number', 'step="any"')) : '') +
      '<div class="row">' +
      btn('back', tr('退一点', 'Undo point')) +
      btn('clear', tr('清空路径', 'Clear path')) +
      '</div>' +
      '<details><summary>' +
      tr('坐标定位 · 经度，纬度', 'Go to lon, lat') +
      '</summary><input id="gaFcoord" value="' +
      lonlat(fp(), s.cell)
        .map((x) => x.toFixed(6))
        .join(', ') +
      '">' +
      btn('go', '↗ ' + tr('定位', 'Go')) +
      '</details>' +
      '<h3>' +
      tr('标注与属性', 'Annotations') +
      '</h3>' +
      label(tr('标签', 'Label'), input('note')) +
      btn('store', tr('保存点 / 线 / 面', 'Save point / line / polygon')) +
      '<div id="gaFattr"></div><h3>' +
      tr('文件', 'Files') +
      '</h3><div class="gfBtns">' +
      btn('csv', 'CSV') +
      btn('geo', 'GeoJSON') +
      btn('project', 'JSON') +
      btn('png', 'PNG') +
      '</div><label>' +
      tr('导入（项目会替换当前内容）', 'Import (project replaces current content)') +
      '<input id="gaFfile" type="file" accept=".geojson,.csv,.json"></label></div>'
    el('mission').onchange = () => select(+val('mission'))
    bind('setup', () => {
      D.tool = task[1]
      D.mode = task[2]
      D.key = task[3]
      D.r = { 11: 2, 13: 20, 25: 100 }[D.tool] || 300
      D.x = m[4]
      D.y = m[5]
      D.p = []
      D.page = 0
      D.repeat = D.mission === 9 ? 3 : 1
      D.error = D.mission === 9 ? 2 : 0
      left()
      right()
      update()
    })
    el('tool').onchange = () => {
      D.tool = +val('tool')
      D.p = []
      editing = null
      feedback = ''
      if (D.tool === 31) {
        D.y = 'velocity'
        D.x = 'slope'
        right()
      }
      if (D.tool === 15) D.key = 'pop'
      if ([11, 13, 15].includes(D.tool)) {
        let v = L[D.key].filter(Number.isFinite)
        if (v.length)
          D.r =
            D.tool === 11
              ? round(mean(v))
              : Math.max(0.001, round((Math.max(...v) - Math.min(...v)) / 10))
      } else if ([9, 12, 25].includes(D.tool)) D.r = 300
      left()
      update()
    }
    el('key').onchange = () => {
      D.key = val('key')
      update()
    }
    if (el('r'))
      el('r').onchange = () => {
        D.r = clamp(+val('r'), -100000, 100000)
        update()
      }
    el('note').oninput = () => (D.note = val('note'))
    bind('back', () => {
      D.p.pop()
      editing = null
      update()
    })
    bind('clear', () => {
      D.p = []
      editing = null
      feedback = ''
      update()
    })
    bind('go', () => {
      let p = grid(
        val('coord')
          .split(/[,， ]+/)
          .map(Number),
        s.cell,
      )
      if (p.every((x) => x >= 0 && x <= s.n)) {
        D.p = [p]
        feedback = ''
      } else feedback = tr('超出合成范围', 'Outside synthetic extent')
      update()
    })
    bind('store', () => {
      let type = [29, 2, 21].includes(D.tool)
        ? 'Polygon'
        : [28, 1, 26].includes(D.tool)
          ? 'LineString'
          : 'Point'
      if (D.p.length < { Polygon: 3, Point: 1, LineString: 2 }[type])
        feedback = tr('请先在地图选足顶点', 'Select enough vertices')
      else {
        D.features.push({
          type,
          p: type === 'Point' ? [fp()] : D.p,
          props: { name: D.note, day: s.day },
        })
        D.p = []
        feedback = ''
        attrs()
      }
      update()
    })
    bind('png', () => el('map').toBlob((b) => download('png', b, 'image/png')))
    bind('csv', () => download('csv', '\uFEFF' + csv(D.rows), 'text/csv'))
    bind('geo', () =>
      download(
        'geojson',
        JSON.stringify(
          geo(
            [...D.features, ...D.rows.map(({ p, ...props }) => ({ type: 'Point', p: [p], props }))],
            s.cell,
          ),
        ),
      ),
    )
    bind('project', () => download('json', JSON.stringify({ version: 'Field/1', project: D, state: s })))
    el('file').onchange = async (e) => {
      try {
        let f = e.target.files[0]
        if (!f) return
        if (f.size > 10000000) throw Error()
        let text = await f.text()
        if (/\.csv$/i.test(f.name)) {
          let data = readCSV(text).map((o) => {
            if (!o.lon?.trim() || !o.lat?.trim()) throw Error()
            let p = grid([+o.lon, +o.lat], s.cell)
            if (p.some((x) => !(x >= -1e-9 && x <= s.n + 1e-9))) throw Error()
            p = p.map((x) => clamp(x, 0, s.n))
            return {
              p,
              lon: +o.lon,
              lat: +o.lat,
              note: o.note,
              answer: o.answer,
              size: o.size ? +o.size : null,
              distanceBasis: o.distanceBasis,
              errorUnit: o.errorUnit,
              unit: o.unit,
              error: o.error ? +o.error : null,
              mission: o.mission ? +o.mission : null,
              region: o.region ? +o.region : null,
              ...Object.fromEntries(
                Object.keys(vars).map((k) => {
                  const raw = o[k]?.trim()
                  if (raw && !Number.isFinite(+raw)) throw Error('Measurement')
                  return [k, raw ? +raw : null]
                }),
              ),
            }
          })
          if (!data.length || data.length + D.rows.length > 5000) throw Error()
          D.rows.push(...data)
        } else {
          let obj = JSON.parse(text)
          if (obj.version === 'Field/1') {
            loadProject(obj)
            C.dispatchEvent(new Event('fieldimport'))
            const region = document.getElementById('region')
            if (region) region.value = s.region
          } else D.features.push(...fromGeo(obj, s))
        }
        editing = null
        feedback = tr('已导入', 'Imported')
        left()
        right()
      } catch {
        feedback = tr('文件格式或范围错误', 'Invalid file or extent')
      }
      update()
    }
    attrs()
  }
  function attrs() {
    el('attr').innerHTML = D.features
      .map(
        ({ type, p, props }, j) =>
          '<details><summary>' +
          esc(props.name || type) +
          ' · ' +
          p.length +
          '</summary><small>' +
          esc(JSON.stringify(props)) +
          '</small><input value="' +
          esc(props.name) +
          '">' +
          btn('delete' + j, '×') +
          '</details>',
      )
      .join('')
    D.features.forEach((f, j) => {
      el('delete' + j).previousElementSibling.oninput = (e) => {
        f.props = { ...f.props, name: e.target.value }
        update()
      }
      bind('delete' + j, () => {
        D.features.splice(j, 1)
        editing = null
        attrs()
        update()
      })
    })
  }
  function loadProject({ state, project }) {
    if (
      !state ||
      !Number.isInteger(state.region) ||
      !Engine.regions[state.region] ||
      !Number.isInteger(state.challenge) ||
      state.challenge < -1 ||
      state.challenge >= Engine.challenges.length ||
      state.n !== s.n ||
      state.cell !== s.cell ||
      !Array.isArray(state.facilities) ||
      state.facilities.some(
        (f) =>
          !Engine.types.some((t) => t.id === f.id) ||
          !Number.isInteger(f.i) ||
          ![1, 2, 3].includes(f.scale) ||
          !Number.isFinite(f.remaining) ||
          !(f.i >= 0 && f.i < s.n ** 2),
      )
    )
      throw Error()
    let next = Engine.create(state.region, state.seed)
    for (let [key, v] of Object.entries(next)) {
      let w = state[key]
      if (
        typeof w !== typeof v ||
        (typeof v === 'number' && !Number.isFinite(w)) ||
        (Array.isArray(v) &&
          (!Array.isArray(w) ||
            (v.length === s.n ** 2 && (w.length !== v.length || !w.every(Number.isFinite)))))
      )
        throw Error()
      next[key] = w
    }
    function check(project) {
      if (
        !Number.isInteger(project.mission) ||
        !Number.isInteger(project.tool) ||
        !Number.isInteger(project.page) ||
        !tabs[project.page] ||
        !missions[project.mission] ||
        !tools[project.tool] ||
        ![project.p, project.features, project.rows].every(Array.isArray) ||
        ![project.x, project.y, project.key].every((k) => Object.hasOwn(vars, k))
      )
        throw Error()
      if (
        project.features.some(
          (f) => !f.props || typeof f.props !== 'object' || typeof f.type !== 'string',
        )
      )
        throw Error()
      fromGeo(geo(project.features, s.cell), s)
      if (
        [...project.p, ...project.rows.map((r) => r.p)].some(
          (p) => !Array.isArray(p) || p.length !== 2 || p.some((x) => !(x >= 0 && x <= s.n)),
        )
      )
        throw Error()
      if (
        !Number.isInteger(project.repeat) ||
        project.repeat < 1 ||
        project.repeat > 20 ||
        !Number.isInteger(project.count) ||
        project.count < 1 ||
        project.count > 200
      )
        throw Error()
      if (
        project.rows.length > 5000 ||
        project.p.length > 1024 ||
        !Number.isFinite(project.r) ||
        !Number.isFinite(project.error)
      )
        throw Error()
    }
    check(project)
    for (let [k, sub] of Object.entries(project.books || {})) {
      if (!/^\d+\/-?\d+\/-?\d+\/\d+$/.test(k) || sub.books) throw Error()
      check(sub)
    }
    Object.assign(s, next)
    D = { ...fresh(), ...project, context: bookID(project.mission) }
  }
  function record(points, metres) {
    let { n, cell } = s
    if (!points.length || points.length * D.repeat + D.rows.length > 5000) {
      feedback = tr('检查范围，最多 5000 行', 'Check extent, limit 5000 rows')
      return
    }
    const origin = D.p[0] || fp()
    const M = raster(s, origin),
      r = rng(D.seed + D.rows.length)
    for (const [sampleIndex, p] of points.entries()) {
      const [lon, lat] = lonlat(p, cell)
      const ids = D.tool === 25 ? quadrat(p, n, D.r, cell).ids : [ix(p)]
      const readings = Object.fromEntries(
        Object.keys(vars).map((k) => [
          k,
          average(
            ids.map((i) => M[k][i]),
            k,
          ),
        ]),
      )
      readings.dist = metres ? metres[sampleIndex] : distance(p, origin) * cell
      for (let t = 0; t < D.repeat; t++) {
        let o = {
          p,
          lon,
          lat,
          region: s.region,
          mission: D.mission,
          size: ids.length,
          note: D.note,
          answer: D.answer,
          unit: D.y,
          error: D.y === 'day' ? 0 : D.error,
          errorUnit: vars[D.y][2],
          distanceBasis: metres ? 'chainage' : 'radial',
          ...readings,
        }
        if (Number.isFinite(o[D.y])) o[D.y] += o.error * (2 * r() - 1)
        if (D.y === 'aspect' && Number.isFinite(o.aspect)) o.aspect = ((o.aspect % 360) + 360) % 360
        D.rows.push(o)
      }
    }
    feedback = tr('已记录', 'Recorded') + ' · n = ' + D.rows.length
    if (el('N')) el('N').textContent = D.rows.length
  }
  function sample() {
    let ids = L.A
    if (D.tool === 26 && D.p.length < 2) {
      feedback = tr('请先在地图上选择样线起终点', 'Choose transect endpoints first')
      update()
      return
    }
    if (D.tool === 26 && D.p.length > 1) {
      const samples = transect(D.p, D.count, s.cell)
      record(
        samples.map((v) => v.p),
        samples.map((v) => v.metres),
      )
    } else {
      if ([2, 21, 29].includes(D.tool) && D.p.length > 0 && D.p.length < 3) {
        feedback = tr('请补足多边形顶点', 'Finish the polygon first')
        update()
        return
      }
      if ([2, 21, 29].includes(D.tool) && D.p.length >= 3) ids = ids.filter((i) => inside(pt(i), D.p))
      if (D.tool === 9) ids = ids.filter((i) => bufferDist(pt(i), D.p) * s.cell <= Math.abs(D.r))
      if (D.tool === 17) {
        let a = basin(L, ix(fp()))
        ids = ids.filter((i) => a.has(i))
      }
      if (D.tool === 11) ids = ids.filter((i) => L[D.key][i] >= D.r)
      record(sampling(ids, D.count, D.mode, rng(D.seed), L, D.x).map(pt))
    }
    update()
  }
  // Render raster analysis and vector annotation in the same local coordinate frame.
  const ramp = [
    [17, 55, 89],
    [26, 119, 136],
    [85, 171, 139],
    [192, 209, 135],
    [241, 195, 124],
    [228, 124, 86],
  ]
  function colour(t, f = 1) {
    t = clamp(t, 0, 1) * (ramp.length - 1)
    let b = Math.min(ramp.length - 2, Math.floor(t)),
      a = ramp[b]
    return 'rgb(' + a.map((v, k) => Math.round((v + (ramp[b + 1][k] - v) * (t - b)) * f)).join(',') + ')'
  }
  function update() {
    if (!active) return
    let { n, cell } = s,
      { p, tool: t, key, r } = D,
      q = fp(),
      i = ix(q),
      o = p[0] || q
    L = raster(s, o)
    let M = L.A,
      vals = L[key],
      unit = vars[key][2],
      title = T(vars[key]),
      info = '',
      route = [],
      mask = null
    let R = Math.max(0.001, Math.abs(r)),
      num = (x) => round(x) + ' ' + unit
    const derived = (v, label, u = '') => {
      vals = v
      title = label
      unit = u
    }
    const zonal = (a) => {
      const z = zone(a, vals, key, cell)
      const sum = Number.isFinite(z.total)
        ? '   Σ ' + round(z.total) + ' ' + (key === 'water' ? 'm³' : unit)
        : ''
      return (
        tr('有效格数', 'Valid cells') +
        ' ' +
        z.count +
        '/' +
        a.length +
        ' · ' +
        round(z.hectares) +
        ' ha' +
        sum +
        '   μ ' +
        num(z.mean)
      )
    }
    let need = tr('请在地图选择', 'Select on map') + ' · ' + T(tools[t])
    if ([22, 25, 31].includes(t)) need = tr('点击记录观测', 'Tap to record an observation')
    if ([27, 28, 29].includes(t)) need = tr('点选顶点后保存标注', 'Tap vertices and save an annotation')
    if (t === 30)
      need = tr('先点已有顶点，再点新位置', 'Choose an existing vertex, then its destination')
    if (t === 23 && !D.rows.length) need = tr('请先采集数据', 'Collect observations first')
    if (t === 1) info = round(length(p) * cell) + ' m'
    if (t === 2) info = round((area(p) * cell ** 2) / 10000) + ' ha'
    if (t === 3)
      info =
        p.length > 1
          ? round(bearing(q[0] - o[0], q[1] - o[1])) + '° N'
          : tr('依次选择起点和终点', 'Pick start and end')
    if (t === 4)
      info =
        '1 CSS px ≈ ' +
        round(scale(n, cell, el('map').getBoundingClientRect().width || 1000).metresPerPixel) +
        ' m'
    if ([5, 6, 7, 8, 16, 31].includes(t)) {
      let k = { 5: 'z', 6: 'z', 7: 'slope', 8: 'aspect', 16: 'z', 31: 'velocity' }[t]
      derived(L[k], T(vars[k]), vars[k][2])
    }
    if (t === 6 && p.length > 1)
      info = round(length(p) * cell) + ' m · Δz ' + round(s.z[i] - s.z[ix(o)]) + ' m'
    if (t === 9) {
      mask = M.map((j) => bufferDist(pt(j), p) * cell <= R)
      info = (mask.filter(Boolean).length * cell ** 2) / 10000 + ' ha'
    }
    if (t === 10)
      derived(
        M.map((j) => (L.pop[j] * L.risk[j]) / 100),
        T(tools[t]),
        'p',
      )
    if (t === 11) {
      mask = vals.map((v) => v >= r)
      info = zonal(M.filter((j) => mask[j]))
    }
    if (t === 12) {
      let input = vals
      derived(
        M.map((j) => {
          let a = pt(j),
            sum = 0,
            east = 0,
            north = 0,
            w = 0,
            reach = Math.min(12, Math.ceil((R * 2) / cell))
          for (
            let v = Math.max(0, Math.floor(a[1]) - reach);
            v <= Math.min(n - 1, Math.floor(a[1]) + reach);
            v++
          )
            for (
              let u = Math.max(0, Math.floor(a[0]) - reach);
              u <= Math.min(n - 1, Math.floor(a[0]) + reach);
              u++
            ) {
              let k = v * n + u,
                d2 = (v + 0.5 - a[1]) ** 2 + (u + 0.5 - a[0]) ** 2
              if (!Number.isFinite(input[k])) continue
              let g = Math.exp((-d2 * cell ** 2) / (2 * R ** 2))
              if (key === 'aspect') {
                east += g * Math.sin((input[k] * Math.PI) / 180)
                north += g * Math.cos((input[k] * Math.PI) / 180)
              } else sum += g * input[k]
              w += g
            }
          return key === 'aspect' ? vectorDirection(east, north, w) : sum / w
        }),
        title + ' · σ ' + R + ' m',
        unit,
      )
    }
    if (t === 13) info = tr('等值间距', 'Interval') + ' ' + num(R)
    if (t === 15) info = '1 • ≈ ' + num(R) + tr(' · 每格最多 50 点', ' · max 50 dots/cell')
    if (t === 16)
      info =
        L.flow[i] === i
          ? tr('洼地或平地', 'Sink or flat')
          : 'D8 → ' + round(bearing(pt(L.flow[i])[0] - pt(i)[0], pt(L.flow[i])[1] - pt(i)[1])) + '°'
    if (t === 17) {
      let a = basin(L, i)
      mask = M.map((j) => a.has(j))
      info = (a.size * cell ** 2) / 10000 + ' ha'
    }
    if (t === 18 || t === 19) {
      let a = paths(L, n, ix(o))
      derived(a.cost, T(tools[18]), 'min')
      if (!Number.isFinite(a.cost[i])) {
        info = tr('海域阻隔，未找到陆路', 'Sea barrier or offshore point · no land route')
      } else if (t === 19 && p.length === 2) {
        route = a.to(i)
        let direct = pointLine(pt(ix(o)), pt(i))
            .map(ix)
            .filter((j, k, a) => !k || j !== a[k - 1]),
          cost = 0
        direct.slice(1).forEach((j, k) => {
          cost += (distance(pt(j), pt(direct[k])) * (L.minutes[j] + L.minutes[direct[k]])) / 2
        })
        info =
          tr('直线近似', 'Direct') +
          ' ' +
          (Number.isFinite(cost) ? num(cost) : tr('跨海', 'crosses sea')) +
          ' · ' +
          tr('最快路径', 'Fastest') +
          ' ' +
          num(a.cost[i]) +
          ' / ' +
          round(length(route) * cell) +
          ' m'
      }
    }
    if (t === 20) {
      let maxPop = Math.max(1, ...L.pop)
      derived(
        M.map((j) =>
          s.z[j] < 0
            ? 0
            : 100 *
              ((0.5 * L.pop[j]) / maxPop + 0.25 * (1 - L.risk[j] / 100) + 0.25 / (1 + L.slope[j] / 10)),
        ),
        T(tools[t]),
        '%',
      )
      const land = M.filter((j) => s.z[j] >= 0)
      if (!land.length) info = tr('没有陆地候选点', 'No land candidate')
      else {
        let top = pt(land.reduce((a, j) => (vals[j] > vals[a] ? j : a)))
        route = [top]
        info =
          tr('公共服务建议点', 'Service candidate') +
          ' ' +
          lonlat(top, cell)
            .map((v) => v.toFixed(4))
            .join(', ')
      }
    }
    if (t === 21) info = zonal(M.filter((j) => inside(pt(j), p)))
    if (t === 23) {
      let samples = D.rows.slice(-256)
      derived(
        M.map((j) => interpolate(pt(j), samples, key)),
        title + ' · IDW',
        unit,
      )
      info = samples.length ? tr('最近观测', 'Recent records') + ' ' + samples.length : ''
    }
    if (t === 25) {
      const box = quadrat(q, n, R, cell)
      info =
        box.width * cell +
        ' m × ' +
        box.height * cell +
        ' m · ' +
        (box.ids.length * cell ** 2) / 10000 +
        ' ha'
    }
    if (t === 26)
      info =
        round(length(p) * cell) +
        ' m · ' +
        tr('选好路径后点击批量采样', 'Choose Sample set after tracing')
    if (t === 31) info = num(vals[i]) + ' · 10 m / ' + (vals[i] ? round(10 / vals[i]) + ' s' : '—')
    let valid = vals.filter(Number.isFinite),
      min = valid.length ? Math.min(...valid) : 0,
      max = valid.length ? Math.max(...valid) : 1
    const a = el('map'),
      ctx = a.getContext('2d'),
      u = a.width / n
    ctx.fillStyle = '#0b1827'
    ctx.fillRect(0, 0, 1000, 1000)
    for (let j of M) {
      let x = (j % n) * u,
        y = Math.floor(j / n) * u,
        v = vals[j],
        z = (v - min) / (max - min || 1)
      if (t === 14) z = Math.min(4, Math.floor(z * 5)) / 4
      let shade = [14, 15, 13].includes(t)
        ? 1
        : 1 + 0.12 * Math.tanh((s.z[j] - s.z[j % n ? j - 1 : j]) / 10)
      ctx.fillStyle = !Number.isFinite(v)
        ? '#343941'
        : mask && !mask[j]
          ? '#1c3243'
          : t === 15
            ? '#173446'
            : colour(z, shade)
      ctx.fillRect(x, y, u + 0.7, u + 0.7)
      if (t === 13) {
        ctx.fillStyle = '#112c43'
        if (j % n && Math.floor(vals[j - 1] / R) !== Math.floor(v / R)) ctx.fillRect(x, y, 2, u + 1)
        if (j >= n && Math.floor(vals[j - n] / R) !== Math.floor(v / R)) ctx.fillRect(x, y, u + 1, 2)
      }
      if (t === 15 && Number.isFinite(v)) {
        let random = rng(j + 1)
        ctx.fillStyle = '#f5e0a2'
        const count = Math.min(50, Math.floor(v / R + random()))
        for (let k = 0; k < count; k++) ctx.fillRect(x + random() * u, y + random() * u, 2.4, 2.4)
      }
      if (t === 16 && j !== L.flow[j]) {
        let [a, b] = pt(L.flow[j]),
          [c, d] = pt(j),
          dx = (a - c) * 6,
          dy = (b - d) * 6
        ctx.save()
        ctx.translate(c * u, d * u)
        ctx.rotate(Math.atan2(dy, dx))
        ctx.fillStyle = '#102839'
        ctx.fillRect(-5, -1, 8, 2)
        ctx.beginPath()
        ctx.moveTo(6, 0)
        ctx.lineTo(0, -4)
        ctx.lineTo(0, 4)
        ctx.fill()
        ctx.restore()
      }
    }
    ctx.strokeStyle = '#ffffff24'
    ctx.lineWidth = 1
    for (let j = 0; j < n; j += 8) {
      ctx.strokeRect(j * u, 0, 1, 1000)
      ctx.strokeRect(0, j * u, 1000, 1)
    }
    function text(x, y, v, size = 21) {
      ctx.font = '600 ' + size + 'px system-ui'
      ctx.lineWidth = 5
      ctx.strokeStyle = '#11263dcc'
      ctx.strokeText(v, x, y)
      ctx.fillStyle = 'white'
      ctx.fillText(v, x, y)
    }
    function path(a, closed, col, dots = 4) {
      if (!a.length) return
      ctx.beginPath()
      for (let [x, y] of a) ctx.lineTo(x * u, y * u)
      if (closed) {
        ctx.closePath()
        ctx.fillStyle = col + '44'
        ctx.fill()
      }
      ctx.strokeStyle = '#123040'
      ctx.lineWidth = 7
      ctx.stroke()
      ctx.strokeStyle = col
      ctx.lineWidth = 4
      ctx.stroke()
      if (dots)
        for (let [x, y] of a) {
          ctx.beginPath()
          ctx.arc(x * u, y * u, dots, 0, 7)
          ctx.fillStyle = col
          ctx.fill()
          ctx.strokeStyle = '#092839'
          ctx.lineWidth = 2
          ctx.stroke()
        }
    }
    for (let f of D.features) {
      path(f.p, f.type === 'Polygon', '#e0e5ff', 7)
      if (f.props.name) text(f.p[0][0] * u + 10, f.p[0][1] * u, String(f.props.name).slice(0, 32))
    }
    for (let row of D.rows) path([row.p], false, '#a8ffe9', 6)
    path(p, [2, 21, 29].includes(t), '#ffe486', 8)
    path(route, false, '#ff7d8c', t === 20 ? 14 : 0)
    if (t === 25) {
      const box = quadrat(q, n, R, cell)
      ctx.strokeStyle = '#fff'
      ctx.lineWidth = 3
      ctx.strokeRect(box.left * u, box.top * u, box.width * u, box.height * u)
    }
    text(930, 53, '↑ N', 26)
    text(28, 922, '1 km')
    ctx.fillStyle = 'white'
    ctx.fillRect(28, 932, scale(n, cell, a.width).kmPixels, 6)
    text(28, 975, tr('合成 · 第', 'Synthetic · D') + s.day + ' · ' + title + ' (' + unit + ')', 20)
    if (valid.length && t !== 15)
      for (let j = 0; j < 210; j++) {
        ctx.fillStyle = colour(t === 14 ? Math.floor(j / 42) / 4 : j / 209)
        ctx.fillRect(680 + j, 938, 1, 16)
      }
    if (valid.length && t !== 15) {
      text(630, 933, round(min), 18)
      text(890, 933, round(max), 18)
    } else text(660, 933, t === 15 ? '1 • ≈ ' + num(R) : tr('无有效数据', 'No valid data'), 18)
    if (t === 24) text(28, 50, D.title || T(missions[D.mission]), 30)
    if (t === 6 && length(p) > 0) {
      let heights = profile(p, s).map((v) => v.z),
        lo = heights.reduce((a, v) => Math.min(a, v), Infinity),
        hi = heights.reduce((a, v) => Math.max(a, v), -Infinity)
      ctx.fillStyle = '#0c243ee6'
      ctx.fillRect(20, 620, 960, 260)
      ctx.beginPath()
      heights.forEach((h, j) =>
        ctx.lineTo(48 + (j * 900) / (heights.length - 1), 838 - ((h - lo) / (hi - lo || 1)) * 154),
      )
      ctx.strokeStyle = '#85f9c3'
      ctx.lineWidth = 4
      ctx.stroke()
      text(48, 666, round(hi) + ' m')
      text(48, 865, round(lo) + ' m')
      text(650, 865, '0 → ' + round(length(p) * cell) + ' m')
    }
    el('heading').textContent = title + ' · ' + num(vals[i])
    el('time').textContent = lonlat(q, cell)
      .map((x) => x.toFixed(5) + '°')
      .join('   ')
    el('info').textContent = info || need
    el('msg').textContent =
      feedback ||
      tr('合成区域 · 点击取点 · 灰色为缺测', 'Synthetic area · Tap to select · Gray = missing')
  }
  function pointLine(a, b) {
    let steps = Math.max(1, Math.ceil(distance(a, b) * 3))
    return Array.from({ length: steps + 1 }, (_, i) => a.map((v, j) => v + ((b[j] - v) * i) / steps))
  }
  const tabs = [
    ['采样', 'Collect'],
    ['分析', 'Analysis'],
    ['报告', 'Report'],
    ['教师', 'Teacher'],
  ]
  function right() {
    clearInterval(interval)
    let nav = '<div class="gfTabs">' + tabs.map((v, i) => btn('tab' + i, T(v))).join('') + '</div>'
    let axis = label('X', opts('x', vars)) + label('Y', opts('y', vars))
    let content = [
      '<h3>' +
        tr('采样设计', 'Sampling design') +
        ' · n = <span id="gaFN">' +
        D.rows.length +
        '</span></h3>' +
        axis +
        opts('mode', [
          ['简单随机', 'Random'],
          ['等距系统', 'Systematic'],
          ['按 X 分层', 'Stratify by X'],
        ]) +
        label(tr('样本量', 'Samples'), input('count', 'number', 'min="1" max="200"')) +
        label(tr('重复次数', 'Replicates'), input('repeat', 'number', 'min="1" max="20"')) +
        label(
          tr('误差 ± ', 'Error ± ') + '(' + vars[D.y][2] + ')',
          input('error', 'number', D.y === 'day' ? 'disabled' : 'step="any" min="0"'),
        ) +
        label(tr('种子', 'Seed'), input('seed', 'number')) +
        '<small>' +
        tr(
          '在地图点选采样。也可用面或筛选工具限定抽样范围，或用样线沿路径等距采样。',
          'Tap a site. Use polygon or filter to restrict the sample, or transect for equal distances along a path.',
        ) +
        '</small>' +
        '<div class="gfBtns">' +
        btn('one', tr('记录此处', 'Record here')) +
        btn('run', tr('批量采样', 'Sample set')) +
        '</div><h3>' +
        tr('现场记录', 'Field log') +
        '</h3>' +
        btn('timer', tr('启动计时', 'Start timer')) +
        ' <span id="gaFwatch">0 s</span>' +
        box('question', tr('问卷题目', 'Survey prompt')) +
        box('answer', tr('匿名模拟答复 / 观察', 'Role-play answer / observation')),
      axis +
        opts('chart', [
          ['散点与拟合', 'Scatter & fit'],
          ['折线', 'Line'],
          ['柱状', 'Bars'],
          ['重复测量 ± SD', 'Repeat means ± SD'],
        ]) +
        '<div id="gaFanalysis"></div><div class="gfBtns">' +
        btn('undo', tr('删除末次', 'Delete last')) +
        btn('reset', tr('清除记录', 'Clear rows')) +
        '</div>',
      '<h3>' +
        tr('调查报告', 'Field report') +
        '</h3>' +
        label(tr('标题', 'Title'), input('title')) +
        reportLabels.map((n, i) => box('q' + i, T(n))).join('') +
        btn('out', tr('含图表 HTML', 'HTML with charts')) +
        btn('word', 'Word (.docx)'),
      '<h3>' +
        tr('创建考察任务', 'Design investigation') +
        '</h3><small>' +
        tr(
          '先从顶部选择模拟区域，编辑下列变量，再导出场景。导出任务不含学生作答。',
          'Select a region above, edit variables below and export a scenario without student work.',
        ) +
        '</small>' +
        label(tr('任务名', 'Title'), input('title')) +
        box('brief', tr('研究任务与限制', 'Brief & constraints')) +
        label(
          tr('降水 mm/d', 'Rain mm/d'),
          '<input id="gaFrain" type="number" min="0" max="250" value="' + esc(s.rain) + '">',
        ) +
        label(
          tr('气温 °C', 'Air °C'),
          '<input id="gaFtemp" type="number" min="-10" max="50" value="' + esc(s.temp) + '">',
        ) +
        box('rubric', tr('评分标准', 'Rubric')) +
        btn('task', tr('导出任务 JSON', 'Export task JSON')),
    ][D.page]
    B.innerHTML = '<div class="gf">' + nav + content + '</div>'
    tabs.forEach((v, i) =>
      bind('tab' + i, () => {
        D.page = i
        right()
      }),
    )
    el('tab' + D.page).className = 'on'
    if (D.page < 2)
      for (let k of ['x', 'y'])
        el(k).onchange = () => {
          D[k] = val(k)
          if (D.page === 1) analysis()
          else if (k === 'y') {
            if (D.y === 'day') D.error = 0
            right()
          }
          left()
        }
    if (D.page === 0) {
      for (let [k, a, b] of [
        ['count', 1, 200],
        ['repeat', 1, 20],
        ['seed', 0, 4294967295],
        ['error', 0, 1000000],
        ['mode', 0, 2],
      ])
        el(k).onchange = () => {
          D[k] = clamp(+val(k), a, b)
          if (k !== 'error') D[k] = Math.floor(D[k])
          el(k).value = D[k]
        }
      bind('run', sample)
      bind('one', () => {
        record([fp()])
        update()
      })
      el('run').className = 'cta'
      let running = false
      bind('timer', () => {
        if (running) {
          clearInterval(interval)
          el('timer').textContent = tr('重新计时', 'Restart')
          D.answer += (D.answer ? ' · ' : '') + el('watch').textContent
          el('answer').value = D.answer
        } else {
          clockStart = performance.now()
          interval = setInterval(
            () =>
              (el('watch').textContent = ((performance.now() - clockStart) / 1000).toFixed(1) + ' s'),
            100,
          )
          el('timer').textContent = tr('停止', 'Stop')
        }
        running = !running
      })
    }
    if (D.page === 1) {
      el('chart').onchange = () => {
        D.chart = +val('chart')
        analysis()
      }
      bind('undo', () => {
        D.rows.pop()
        analysis()
        update()
      })
      bind('reset', () => {
        if (confirm(tr('清空调查记录？', 'Clear observations?'))) {
          D.rows = []
          analysis()
          update()
        }
      })
      analysis()
    }
    if (D.page === 2) {
      bind('out', () => report(false))
      bind('word', () => report(true))
    }
    if (D.page === 3) {
      el('rain').disabled = s.challenge >= 0
      el('rain').onchange = () => {
        if (s.challenge >= 0) return
        C.dispatchEvent(new Event('fieldchange'))
        s.rain = clamp(+val('rain'), 0, 250)
        el('rain').value = s.rain
        update()
      }
      el('temp').disabled = s.challenge >= 0
      el('temp').onchange = () => {
        if (s.challenge >= 0) return
        C.dispatchEvent(new Event('fieldchange'))
        s.temp = clamp(+val('temp'), -10, 50)
        el('temp').value = s.temp
        update()
      }
      bind('task', () =>
        download(
          'task.json',
          JSON.stringify({
            version: 'Field/1',
            state: s,
            project: {
              ...fresh(),
              mission: D.mission,
              key: D.key,
              x: D.x,
              y: D.y,
              title: D.title,
              brief: D.brief,
              rubric: D.rubric,
              features: D.features,
              count: D.count,
              repeat: D.repeat,
              error: D.error,
              mode: D.mode,
              seed: D.seed,
            },
          }),
        ),
      )
    }
    for (let k of [
      'answer',
      'question',
      'title',
      'brief',
      'rubric',
      ...reportLabels.map((v, i) => 'q' + i),
    ])
      if (el(k))
        el(k).oninput = () => {
          D[k] = val(k)
          if (['title', 'brief', 'rubric'].includes(k)) {
            left()
            update()
          }
        }
  }
  function chart() {
    let k = D.x,
      j = D.y
    let pairs = D.rows.filter((r) => Number.isFinite(r[k]) && Number.isFinite(r[j])),
      xs = pairs.map((r) => r[k]),
      ys = pairs.map((r) => r[j]),
      { my, sd, r, m, b } = stats(xs, ys)
    const angular = k === 'aspect' || j === 'aspect'
    const chartType = angular ? 0 : D.chart
    if (angular) m = NaN
    let data = xs.map((x, i) => [x, ys[i], 0])
    if (chartType === 3) {
      let groups = new Map()
      for (let row of pairs) {
        let id = [row.p.join('/'), row.day, row.size, row.distanceBasis].join('/')
        if (!groups.has(id)) groups.set(id, [])
        groups.get(id).push(row)
      }
      data = [...groups.values()].map((g) => {
        let { mx, my, sd } = stats(
          g.map((r) => r[k]),
          g.map((r) => r[j]),
        )
        return [mx, my, sd || 0]
      })
    }
    if (chartType === 1 || chartType === 2) data.sort((a, b) => a[0] - b[0])
    let summary =
      '<p>n = ' +
      xs.length +
      ' · μ = ' +
      round(my) +
      ' · s = ' +
      round(sd) +
      '<br>Pearson r = ' +
      round(r) +
      '<br>' +
      (Number.isFinite(m)
        ? 'y = ' + round(m) + 'x ' + (b >= 0 ? '+ ' : '− ') + round(Math.abs(b))
        : tr('X 方差不足', 'No X variation')) +
      '</p>'
    if (angular)
      summary =
        '<p>n = ' +
        xs.length +
        ' · ' +
        tr(
          '坡向为圆周变量，仅显示散点；不计算线性拟合。',
          'Circular aspect · scatter only, linear fit suppressed.',
        ) +
        '</p>'
    if (k === 'dist' || j === 'dist') {
      const kinds = new Set(pairs.map((row) => row.distanceBasis))
      const basis =
        kinds.size !== 1
          ? tr('混合距离定义，比较前请分组', 'Mixed distance definitions, separate before comparison')
          : kinds.has('chainage')
            ? tr('样线累计里程', 'Along-transect distance')
            : kinds.has('radial')
              ? tr('起点直线距离', 'Radial distance')
              : tr(
                  '旧数据或外部数据，距离定义未登记',
                  'Legacy or external rows, distance basis unspecified',
                )
      summary += '<p>' + basis + '</p>'
      if (kinds.size > 1) {
        m = NaN
        summary = '<p>n = ' + xs.length + ' · ' + basis + '</p>'
      }
    }
    if (!xs.length) return '<small>' + tr('暂无有效观测', 'No valid observations') + '</small>'
    let x0 = Math.min(...xs),
      x1 = Math.max(...xs),
      y0 = Math.min(...data.map(([x, v, e]) => v - e)),
      y1 = Math.max(...data.map(([x, v, e]) => v + e))
    if (chartType === 2) {
      y0 = Math.min(y0, 0)
      y1 = Math.max(y1, 0)
    }
    let X = (x) => (x1 === x0 ? 220 : 40 + ((x - x0) / (x1 - x0)) * 364),
      Y = (y) => (y1 === y0 ? 138 : 238 - ((y - y0) / (y1 - y0)) * 202)
    let w = document.createElement('canvas')
    w.width = 440
    w.height = 304
    let g = w.getContext('2d')
    g.fillStyle = '#102235'
    g.fillRect(0, 0, 440, 304)
    function line(x, y, a, b, c = '#5ae0cc') {
      g.beginPath()
      g.moveTo(x, y)
      g.lineTo(a, b)
      g.lineWidth = 2
      g.strokeStyle = c
      g.stroke()
    }
    line(40, 34, 40, 240, '#42627a')
    line(40, 240, 405, 240, '#42627a')
    g.font = '18px system-ui'
    g.fillStyle = '#e4eef7'
    g.fillText(T(vars[j]) + ' (' + vars[j][2] + ')', 10, 22)
    g.fillText(T(vars[k]) + ' (' + vars[k][2] + ')', 140, 293)
    g.fillText(round(y1), 43, 52)
    g.fillText(round(y0), 43, 235)
    g.fillText(round(x0), 40, 265)
    g.textAlign = 'right'
    g.fillText(round(x1), 424, 265)
    g.save()
    g.beginPath()
    g.rect(32, 30, 380, 216)
    g.clip()
    if (chartType === 0 && Number.isFinite(m))
      line(X(x0), Y(x0 * m + b), X(x1), Y(x1 * m + b), '#f8bb73')
    data.forEach(([x, v, e], i) => {
      let a = X(x),
        u = Y(v)
      if (chartType === 1 && i) line(a, u, X(data[i - 1][0]), Y(data[i - 1][1]))
      if (chartType === 2) {
        let width = clamp(250 / data.length, 1, 24)
        g.fillStyle = '#53deccac'
        g.fillRect(a - width / 2, Y(0), width, u - Y(0))
        return
      }
      if (e) {
        line(a, Y(v - e), a, Y(v + e), '#f8bb73')
        for (let j of [Y(v - e), Y(v + e)]) line(a - 7, j, a + 7, j, '#f8bb73')
      }
      g.beginPath()
      g.arc(a, u, 5, 0, 7)
      g.fillStyle = '#55e5d8cb'
      g.fill()
    })
    g.restore()
    return '<img style="width:100%;max-width:440px" src="' + w.toDataURL() + '" alt="X Y">' + summary
  }
  function table(rows) {
    const heading = (key) => T(vars[key]) + ' (' + vars[key][2] + ')'
    const coord = (value) => (Number.isFinite(value) ? value.toFixed(6) : '—')
    return (
      '<div style="overflow:auto"><table><thead><tr><th>' +
      tr('日', 'Day') +
      '</th><th>X · ' +
      heading(D.x) +
      '</th><th>Y · ' +
      heading(D.y) +
      '</th><th>λ (°E)</th><th>φ (°N)</th><th>' +
      tr('答复', 'Answer') +
      '</th></tr></thead><tbody>' +
      rows
        .map(
          (r) =>
            '<tr><td>' +
            round(r.day) +
            '</td><td>' +
            round(r[D.x]) +
            '</td><td>' +
            round(r[D.y]) +
            '</td><td>' +
            coord(r.lon) +
            '</td><td>' +
            coord(r.lat) +
            '</td><td>' +
            esc(r.answer) +
            '</td></tr>',
        )
        .join('') +
      '</tbody></table></div>'
    )
  }
  function analysis() {
    el('analysis').innerHTML =
      chart() +
      table(D.rows.slice(-50).reverse()) +
      '<small>' +
      tr('表格显示最近 50 行，CSV 导出全部。', 'Latest 50 shown. Export CSV for all rows.') +
      '</small>'
  }
  function report(word) {
    let html =
      '<!doctype html><meta charset="utf-8"><title>Atlas</title><style>body{max-width:800px;margin:auto;font:16px/1.55 system-ui;padding:1em}td,th{padding:6px;border-bottom:1px solid #ccc}p{white-space:pre-wrap}</style><h1>' +
      esc(D.title || T(missions[D.mission])) +
      '</h1><p>' +
      esc(D.brief || missions[D.mission][2 + lang]) +
      '</p><p>' +
      tr('模拟场景，虚拟坐标', 'Model scenario, synthetic coordinates') +
      ' · ' +
      esc(Engine.regions[s.region][lang ? 'en' : 'zh']) +
      ' · ' +
      s.n +
      ' × ' +
      s.n +
      ' · ' +
      s.cell +
      ' m · ' +
      tr('地形种子', 'Terrain seed') +
      ' ' +
      s.seed +
      '</p><img width="480" src="' +
      el('map').toDataURL() +
      '">' +
      reportLabels
        .map(
          (a, i) =>
            '<h2>' +
            T(a) +
            '</h2><p>' +
            esc(D['q' + i]) +
            '</p>' +
            (i === 3 ? '<p>' + esc(D.question) + '</p>' + chart() + table(D.rows) : ''),
        )
        .join('') +
      '<p>' +
      esc(D.rubric) +
      '</p>'
    if (word) {
      const doc = reportDocument(html)
      download('docx', doc, doc.type)
    } else download('html', html, 'text/html')
  }
  globalThis.Field = {
    mount,
    select,
    names: (l) => missions.map((m) => m[+(l === 'en')]),
    measure() {
      if (active) {
        D.p = []
        D.tool = 1
        feedback = ''
        left()
        update()
      }
    },
    update,
    resize: update,
    destroy() {
      active = false
      editing = null
      clearInterval(interval)
    },
    save: () => (D ? JSON.parse(JSON.stringify(D)) : null),
    restore(data) {
      D = data ? JSON.parse(JSON.stringify(data)) : null
      if (active) mount(C, A, B, lang ? 'en' : 'zh', s)
    },
    api: {
      missions,
      tasks,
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
      average,
      scale,
      quadrat,
      zone,
      transect,
      profile,
      inside,
      geo,
      fromGeo,
      csv,
      readCSV,
      interpolate,
    },
  }
})()
