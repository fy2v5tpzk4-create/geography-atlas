// Geography Atlas • spherical viewer. No run-time network access.
;(() => {
  'use strict'
  const D = window.EarthData,
    rad = Math.PI / 180,
    R = 6371.0088,
    { sin, cos, abs, atan2, asin, sqrt, min, max, PI } = Math
  const clamp = (x, l, h) => max(l, min(h, x)),
    wrap = (x) => ((((x + 180) % 360) + 360) % 360) - 180
  const lines = [
    ['河流', 'Rivers', '#3be2ff'],
    ['湖泊', 'Lakes', '#2cb4ff'],
    ['港口', 'Ports', '#ffe490'],
    ['机场', 'Airports', '#f4a0ff'],
    ['道路', 'Roads', '#ffba53'],
    ['铁路', 'Railways', '#f8776a'],
    ['建成区', 'Urban footprint', '#fff08c'],
    ['争议地区', 'Disputed areas', '#ff7161'],
    ['主张与控制线', 'Claims & control', '#ff9234'],
  ]
  const vectors = [
    ['grid', '经纬网', 'Graticule', '#c2e4fc', 0.24],
    ['city', '主要城市', 'Major cities', '#fff', 1],
    ['border', '国家与地区界线', 'Boundaries', '#ffeac9', 0.6],
    ['cap', '首都', 'Capitals', '#ffc066', 1],
    ['tropics', '回归线与极圈', 'Tropics & polar circles', '#ffb755', 0.9],
    ['eq', '赤道', 'Equator', '#4afab2', 0.95],
    ['mer', '本初子午线', 'Prime meridian', '#ffdfa0', 0.85],
    ['coast', '海岸线', 'Coastline', '#a5faff', 0.9],
  ]
  const raster = [
    ['land', '陆地海拔', 'Elevation', 'm', 0, 5000],
    ['sea', '海洋深度', 'Ocean depth', 'm', 0, 7000],
    ['heat', '估算气温', 'Air temperature', '°C', -45, 32],
    ['belt', '纬度气候带', 'Latitude zones', '°', 0, 90],
    ['day', '夏至日照 · 6 月', 'June daylight', 'h', 0, 24],
    ['storm', '气旋生成纬带', 'Cyclone latitudes', '°', 5, 30],
    ['low', '低海拔地带', 'Low land', 'm', 0, 100],
    ['relief', '局地高差', 'E–W relief', 'm', 0, 1500],
  ]
  const mapNames = [
    ['3D 地球', '3D Globe'],
    ['等距圆柱', 'Plate carrée'],
    ['墨卡托', 'Mercator'],
    ['等积圆柱', 'Equal area'],
  ]
  let lang = 0,
    host,
    side,
    cv,
    ctx,
    frame,
    timeout,
    loading,
    base,
    mask,
    height
  let w,
    h,
    r,
    ox,
    oy,
    s,
    c,
    lon = 79,
    lat = 23,
    zoom = 1,
    projection = 0,
    yr = 2,
    region = '',
    reference = -1,
    measure = false,
    marks = [],
    chosen = null
  const pointer = new Map(),
    layers = {},
    text = (a, b) => (lang ? b : a)
  vectors.forEach(
    ([key, a, b, color, alpha]) =>
      (layers[key] = { a, b, color, alpha, on: key === 'grid' || key === 'city' }),
  )
  raster.forEach(
    ([key, a, b, unit, lo, hi]) => (layers[key] = { a, b, unit, lo, hi, alpha: 0.72, on: false }),
  )
  lines.forEach(([a, b, color], i) => (layers['l' + i] = { a, b, color, alpha: 0.95, on: false }))
  const pixel = (x, y) =>
    4 * (clamp(Math.floor((90 - y) * 6), 0, 1079) * 2160 + clamp(Math.floor((x + 180) * 6), 0, 2159))
  const altitude = (i) => (height[i] * 256 + height[i + 1] - 3000) * 5
  function load(key) {
    return new Promise((ok, fail) => {
      const img = new Image()
      img.onload = () => {
        const a = document.createElement('canvas')
        a.width = img.width
        a.height = img.height
        const t = a.getContext('2d')
        t.drawImage(img, 0, 0)
        ok(t.getImageData(0, 0, img.width, img.height).data)
        a.width = a.height = 0
      }
      img.onerror = fail
      img.src = typeof key === 'number' ? D.tiles[key] : D[key]
    })
  }
  // Demand-driven high-detail tiles. Hits are counted in screen space during
  // inverse projection. The bounded working set favours large visible tiles.
  const tileLimit = 16,
    decoded = new Map(),
    pending = new Set(),
    failed = new Set()
  const hits = new Uint32Array(72),
    active = new Array(72).fill(null)
  let wanted = [],
    tileFrame = 0,
    tileEpoch = 0
  function clearTiles() {
    tileEpoch++
    wanted = []
    decoded.clear()
    active.fill(null)
    failed.clear()
    cancelAnimationFrame(tileFrame)
    tileFrame = 0
  }
  function pump() {
    if (!host) return
    for (const id of wanted) {
      if (pending.size >= 3) break
      if (decoded.has(id) || failed.has(id) || pending.has(id)) continue
      const epoch = tileEpoch
      pending.add(id)
      load(id)
        .then((data) => {
          if (epoch !== tileEpoch || !wanted.includes(id)) return
          if (decoded.size >= tileLimit) {
            const stale = decoded.keys().next().value
            decoded.delete(stale)
            active[stale] = null
          }
          decoded.set(id, data)
          active[id] = data
        })
        .catch(() => {
          if (epoch === tileEpoch) failed.add(id)
        })
        .finally(() => {
          pending.delete(id)
          pump()
          if (!pending.size && host && wanted.length && !tileFrame) {
            tileFrame = requestAnimationFrame(() => {
              tileFrame = 0
              if (host && wanted.length) render(false)
            })
          }
        })
    }
  }
  function demand() {
    wanted = Array.from(hits.keys())
      .filter((i) => hits[i] && !failed.has(i))
      .sort((a, b) => hits[b] - hits[a])
      .slice(0, tileLimit)
    // Touch visible tiles at the end of the LRU before evicting old ones.
    for (const id of wanted)
      if (decoded.has(id)) {
        decoded.delete(id)
        decoded.set(id, active[id])
      }
    pump()
  }
  function tileStats() {
    return {
      available: D.tiles.length,
      resident: decoded.size,
      bytes: decoded.size * 360 * 360 * 4,
      requested: wanted.slice(),
      loaded: [...decoded.keys()],
      pending: pending.size,
      failed: failed.size,
      limit: tileLimit,
    }
  }
  function clearRegion() {
    region = ''
    if (side) $('.earth-region').value = 0
  }
  function reset() {
    clearRegion()
    lon = projection ? 0 : 79
    lat = projection ? 0 : 23
    zoom = 1
    chosen = null
    marks = []
    draw()
  }
  function locate(q) {
    q = String(q).trim().toLocaleLowerCase()
    if (!q) return false
    let point = q.split(/[,，\s]+/).map(Number)
    if (point.length !== 2 || !point.every(Number.isFinite)) {
      const places = [...D.countries, ...D.cities]
      const match = (a, exact) =>
        a
          .slice(2, 5)
          .some(
            (v) =>
              typeof v === 'string' && (exact ? v.toLowerCase() === q : v.toLowerCase().includes(q)),
          )
      point = places.find((a) => match(a, true)) || places.find((a) => match(a, false))
    }
    if (!point || abs(point[0]) > 180 || abs(point[1]) > 90) return false
    clearRegion()
    lon = wrap(point[0])
    lat = clamp(point[1], -limit(), limit())
    zoom = point?.[5] && typeof point[5] === 'string' ? 2.2 : 4
    chosen = [point[0], point[1]]
    draw()
    return true
  }
  function info(x = lon, y = lat) {
    const i = pixel(x, y),
      n = mask?.[i],
      country = D.countries[n - 1]
    return {
      lon: x,
      lat: y,
      zoom,
      name: country?.[lang + 2] || '',
      elevation: height ? altitude(i) : null,
      projection: mapNames[projection][lang],
      layers: Object.values(layers).filter((l) => l.on).length,
      dispute: !!(mask && (mask[i + 1] & 128 || mask[i + 2])),
    }
  }
  function limit() {
    return projection === 2 ? 85.05112878 : 90
  }
  function vertical(a) {
    return projection === 2 ? Math.asinh(Math.tan(a)) : projection === 3 ? sin(a) : a
  }
  function project(x, y) {
    const a = wrap(x - lon) * rad,
      b = y * rad
    if (projection) {
      if (abs(y) > limit()) return null
      return [ox + r * a, oy - r * (vertical(b) - vertical(lat * rad))]
    }
    if (s * sin(b) + c * cos(a) * cos(b) < 0) return null
    return [ox + r * sin(a) * cos(b), oy - r * (c * sin(b) - s * cos(a) * cos(b))]
  }
  function unproject(px, py) {
    const x = (px - ox) / r,
      y = (oy - py) / r
    if (projection) {
      const b = y + vertical(lat * rad)
      if (abs(x) > PI || abs(b) > vertical(limit() * rad)) return null
      return [
        wrap(lon + x / rad),
        (projection === 2 ? Math.atan(Math.sinh(b)) : projection === 3 ? asin(b) : b) / rad,
      ]
    }
    const z = 1 - x * x - y * y
    if (z < 0) return null
    return [
      wrap(lon + atan2(x, c * sqrt(z) - s * y) / rad),
      asin(clamp(s * sqrt(z) + c * y, -1, 1)) / rad,
    ]
  }
  function metric(a, b) {
    const t = wrap(b[0] - a[0]) * rad,
      u = a[1] * rad,
      v = b[1] * rad
    const dist = 2 * R * asin(min(1, sqrt(sin((v - u) / 2) ** 2 + cos(u) * cos(v) * sin(t / 2) ** 2)))
    return [dist, (360 + atan2(sin(t) * cos(v), cos(u) * sin(v) - sin(u) * cos(v) * cos(t)) / rad) % 360]
  }
  // Signed solid angle of spherical triangles, triangulated about the first vertex.
  function area(path) {
    const p = path.map(([x, y]) => [
      cos(y * rad) * cos(x * rad),
      cos(y * rad) * sin(x * rad),
      sin(y * rad),
    ])
    const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2]
    let S = 0
    for (let i = 2; i < p.length; i++) {
      let [a, b, c] = [p[0], p[i - 1], p[i]]
      S +=
        2 *
        atan2(
          dot(a, [b[1] * c[2] - c[1] * b[2], b[2] * c[0] - c[2] * b[0], b[0] * c[1] - c[0] * b[1]]),
          1 + dot(a, b) + dot(b, c) + dot(c, a),
        )
    }
    return abs(S) * R * R
  }
  function value(k, i, y, year) {
    const z = altitude(i),
      a = abs(y)
    if (k[0] === 'w') {
      const continent = [
        '',
        'Asia',
        'Europe',
        'Africa',
        'North America',
        'South America',
        'Oceania',
        'Antarctica',
      ][+region]
      if (continent && D.countries[mask[i] - 1]?.[5] !== continent) return undefined
      return D.wb[k.slice(1)][year][mask[i] - 1]
    }
    switch (k) {
      case 'land':
        return z >= 0 ? z : null
      case 'sea':
        return z < 0 ? -z : null
      case 'belt':
        return a < 23.44 ? 12 : a < 66.56 ? 45 : 78
      case 'heat':
        return 28 - 58 * sin(y * rad) ** 2 - 0.0065 * max(0, z)
      case 'day':
        return (Math.acos(clamp(-Math.tan(y * rad) * Math.tan(23.44 * rad), -1, 1)) * 24) / PI
      case 'storm':
        return z < 0 && a >= 5 && a <= 30 ? a : null
      case 'low':
        return z >= 0 && z <= 100 && mask[i] ? z : null
      case 'relief':
        return abs(altitude(i % 8640 ? i - 4 : i + 8636) - z)
    }
  }
  const grad = [
    [32, 62, 144],
    [38, 176, 195],
    [129, 219, 145],
    [255, 202, 89],
    [214, 63, 65],
  ]
  const table = Array.from({ length: 256 }, (_, i) => {
    let a = min(3, i >> 6),
      f = (i - 64 * a) / 63
    return grad[a].map((u, j) => u + (grad[a + 1][j] - u) * f)
  })
  function rgb(hex) {
    return [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16))
  }
  let cache = document.createElement('canvas')
  // During gestures a lower-resolution backbuffer is composited beneath sharp labels.
  function surface(fast, year) {
    const detail = r >= 470 && !fast
    const aa = fast
      ? min(0.58, sqrt(260000 / (w * h)))
      : min(1.5, devicePixelRatio || 1, sqrt(1750000 / (w * h)))
    const left = max(0, Math.floor(ox - r * (projection ? PI : 1))),
      top = projection ? 0 : max(0, Math.floor(oy - r))
    const width = Math.ceil((w - 2 * left) * aa),
      H = Math.ceil((h - top * 2) * aa)
    if (cache.width !== width) cache.width = width
    if (cache.height !== H) cache.height = H
    const back = cache.getContext('2d'),
      frame = back.createImageData(width, H),
      d = frame.data
    const thematic = Object.entries(layers).filter(([k, b]) => b.on && b.unit)
    const vs = lines.map((_, j) => [1 << j, layers['l' + j], rgb(lines[j][2])]).filter((a) => a[1].on)
    const border = layers.border,
      coast = layers.coast
    const sin0 = vertical(lat * rad),
      V = vertical(limit() * rad)
    for (let j = 0, o = 0; j < H; j++) {
      const Y = (oy - top - (j + 0.5) / aa) / r,
        B = sin0 + Y
      const flatLat = projection
        ? (projection === 2 ? Math.atan(Math.sinh(B)) : projection === 3 ? asin(B) : B) / rad
        : 0
      for (let k = 0; k < width; k++, o += 4) {
        const X = ((k + 0.5) / aa + left - ox) / r
        let x,
          y,
          z = 1
        if (projection) {
          if (abs(B) > V || abs(X) > PI) continue
          x = lon + X / rad
          y = flatLat
        } else {
          const t = 1 - X * X - Y * Y
          if (t < 0) continue
          z = sqrt(t)
          x = lon + atan2(X, c * z - s * Y) / rad
          y = asin(clamp(s * z + c * Y, -1, 1)) / rad
        }
        if (x >= 180) x -= 360
        if (x < -180) x += 360
        const u = ((180 + x) * 12) | 0,
          v = min(2159, ((90 - y) * 12) | 0)
        const i = ((v >> 1) * 2160 + (u >> 1)) * 4
        let tex = base,
          p = i
        if (detail) {
          const tile = ((v / 360) | 0) * 12 + ((u / 360) | 0)
          hits[tile]++
          if (active[tile]) {
            tex = active[tile]
            p = ((v % 360) * 360 + (u % 360)) * 4
          }
        }
        let red = tex[p],
          green = tex[p + 1],
          blue = tex[p + 2]
        // Blue-water and hypsometric contrast stretch of Natural Earth II.
        if (blue > green + 5 && blue > red + 18) {
          let a = (blue - 168) / 70
          red = 12 + (red - 105) * 0.34
          green = 60 + (green - 152) * 1.17
          blue = 111 + a * 78
        } else {
          const intensity = (red + green + blue) / 3
          red = (red - 130) * 1.35 + 64
          green = (green - 130) * 1.24 + 72
          blue = (blue - 130) * 1.12 + 42
          if (intensity > 215) {
            red += 22
            green += 24
            blue += 39
          }
        }

        for (let n = 0; n < thematic.length; n++) {
          const pair = thematic[n],
            key = pair[0],
            l = pair[1],
            val = value(key, i, y, year)
          let color
          if (val == null) {
            if (val === undefined || !mask[i] || key[0] !== 'w') continue
            color = (u + v) & 8 ? [91, 98, 109] : [131, 131, 131]
          } else color = table[clamp((255 * (val - l.lo)) / max(0.001, l.hi - l.lo), 0, 255) | 0]
          red += (color[0] - red) * l.alpha
          green += (color[1] - green) * l.alpha
          blue += (color[2] - blue) * l.alpha
        }
        if (border.on || coast.on) {
          const east = i % 8640 === 8636 ? i - 8636 : i + 4,
            south = i >= 9322560 ? i : i + 8640
          const e = mask[i] !== mask[east] || mask[i] !== mask[south]
          if (e) {
            const a =
              coast.on && (!mask[i] || !mask[east] || !mask[south])
                ? coast.alpha
                : border.on
                  ? border.alpha
                  : 0
            red += (240 - red) * a
            green += (246 - green) * a
            blue += (255 - blue) * a
          }
        }
        if (vs.length) {
          const bits = mask[i + 1] + 256 * mask[i + 2]
          for (let n = 0; n < vs.length; n++)
            if (bits & vs[n][0]) {
              const a = vs[n][1].alpha,
                col = vs[n][2]
              red += (col[0] - red) * a
              green += (col[1] - green) * a
              blue += (col[2] - blue) * a
            }
        }
        const light = projection ? 1 : clamp(0.57 + 0.43 * z + 0.19 * Y - 0.21 * X, 0.34, 1.06)
        const haze = projection ? 0 : (1 - z) ** 3
        d[o] = red * light + haze * 73
        d[o + 1] = green * light + haze * 151
        d[o + 2] = blue * light + haze * 213
        d[o + 3] = 255
      }
    }
    back.putImageData(frame, 0, 0)
    ctx.drawImage(cache, left, top, width / aa, H / aa)
  }
  function arc(x, y, radius, fill, outline, width = 1) {
    ctx.beginPath()
    ctx.arc(x, y, radius, 0, PI * 2)
    if (fill) {
      ctx.fillStyle = fill
      ctx.fill()
    }
    if (outline) {
      ctx.strokeStyle = outline
      ctx.lineWidth = width
      ctx.stroke()
    }
  }
  function graticule(key, meridians, parallels) {
    const l = layers[key]
    if (!l.on) return
    ctx.save()
    ctx.strokeStyle = l.color
    ctx.globalAlpha = l.alpha
    ctx.lineWidth = key === 'grid' ? 0.85 : 1.2
    if (key === 'tropics') ctx.setLineDash([6, 4])
    function line(meridian, value) {
      ctx.beginPath()
      let prev
      for (let v = meridian ? -90 : -180; v <= (meridian ? 90 : 180); v += 1) {
        const p = meridian ? project(value, v) : project(v, value)
        if (p) {
          if (prev && abs(p[0] - prev[0]) < r * PI) ctx.lineTo(...p)
          else ctx.moveTo(...p)
        }
        prev = p
      }
      ctx.stroke()
    }
    meridians.forEach((a) => line(true, a))
    parallels.forEach((a) => line(false, a))
    ctx.restore()
  }
  function label(x, y, t, color = '#fff', align = 'left', sz = 12) {
    ctx.font = '500 ' + sz + 'px system-ui,sans-serif'
    ctx.lineJoin = 'round'
    ctx.lineWidth = 3
    ctx.textAlign = align
    ctx.strokeStyle = 'rgba(4,17,33,.74)'
    ctx.strokeText(t, x, y)
    ctx.fillStyle = color
    ctx.fillText(t, x, y)
  }
  function overlay(year) {
    const step = zoom < 3 ? 15 : zoom < 6 ? 5 : 2
    const coords = Array.from({ length: 360 / step }, (_, i) => i * step - 180)
    graticule(
      'grid',
      coords,
      coords.filter((v) => abs(v) < 90),
    )
    graticule('eq', [], [0])
    graticule('mer', [0], [])
    graticule('tropics', [], [23.44, -23.44, 66.56, -66.56])
    if (!projection) arc(ox, oy, r, null, '#90e4ff8c', 1.4)
    if (!chosen && !measure) {
      arc(ox, oy, 5, null, '#ffffffcb')
      arc(ox, oy, 1.5, '#fff', '#172632')
    }
    ctx.save()
    const placed = []
    for (const p of D.cities) {
      const l = p[5] && layers.cap.on ? layers.cap : layers.city
      if (!l.on) continue
      const xy = project(p[0], p[1])
      if (!xy) continue
      const [x, y] = xy
      if (
        (!projection && Math.hypot(x - ox, y - oy) > r * 0.93) ||
        x < 14 ||
        y < 14 ||
        y > h - 30 ||
        x > w - 22
      )
        continue
      if (placed.some((a) => abs(a[0] - x) < (lang ? 103 : 82) && abs(a[1] - y) < (zoom < 2 ? 76 : 46)))
        continue
      if (placed.length >= min(44, 6 + 5 * zoom)) break
      placed.push(xy)
      ctx.globalAlpha = l.alpha
      const color = l === layers.cap ? '#ffcd78' : '#86ffe7'
      arc(x, y, 5.5, '#121e3777', color + 'a0')
      arc(x, y, 2.4, color)
      const reverse = x > min(w, r + ox) - 70
      label(x + (reverse ? -10 : 10), y + 4, p[lang + 2], '#fff', reverse ? 'right' : 'left')
    }
    ctx.restore()
    const path = measure ? marks : chosen ? [chosen] : []
    ctx.beginPath()
    ctx.lineWidth = 2
    ctx.strokeStyle = '#ffcd67'
    let last
    ;[...path, ...(path.length > 2 ? [path[0]] : [])].forEach((p) => {
      const pt = project(...p)
      if (pt) {
        if (last && abs(last[0] - pt[0]) < PI * r) ctx.lineTo(...pt)
        else ctx.moveTo(...pt)
      }
      last = pt
    })
    ctx.stroke()
    path.forEach((p, i) => {
      const pt = project(...p)
      if (!pt) return
      arc(...pt, 7, '#ef9326', '#fff', 2)
      if (measure) label(pt[0] + 10, pt[1] - 8, String(i + 1))
    })
    if (chosen) {
      const a = info(...chosen)
      const coord = a.lon.toFixed(2) + '°, ' + a.lat.toFixed(2) + '° · ' + a.elevation + ' m'
      const position = project(...chosen)
      if (position) {
        const tx = clamp(position[0], min(w / 2, 100), max(w / 2, w - 100))
        label(tx, clamp(position[1] + 27, 20, h - 45), coord, '#fff', 'center', 11)
      }
    }
    if (measure && marks.length >= 2) {
      let total = 0
      for (let i = 1; i < marks.length; i++) total += metric(marks[i - 1], marks[i])[0]
      label(
        ox,
        h - 56,
        total.toFixed(1) + ' km' + (marks.length > 2 ? ' · ' + area(marks).toFixed(1) + ' km²' : ''),
        '#ffe298',
        'center',
        12,
      )
    }
    const kmPerPx = (R / r) * (projection ? cos(lat * rad) : 1),
      ideal = kmPerPx * 80
    const scale = ideal > 0 ? 10 ** Math.floor(Math.log10(ideal)) : 1
    const km = scale * (ideal / scale < 2 ? 1 : ideal / scale < 5 ? 2 : 5)
    if (ideal > 0.01 && w > 140) {
      ctx.beginPath()
      ctx.moveTo(18, h - 25)
      ctx.lineTo(18, h - 20)
      ctx.lineTo(18 + km / kmPerPx, h - 20)
      ctx.lineTo(18 + km / kmPerPx, h - 25)
      ctx.strokeStyle = '#b4cfe1'
      ctx.lineWidth = 1.5
      ctx.stroke()
      label(18, h - 31, km + ' km · ' + text('中心', 'centre'), '#d2e4ee', 'left', 11)
    }
  }
  function render(fast) {
    if (!host || !base) return
    w = host.clientWidth
    h = host.clientHeight
    if (w < 10 || h < 10) return
    const dpr = min(devicePixelRatio || 1, 2)
    if (cv.width !== Math.round(w * dpr) || cv.height !== Math.round(h * dpr)) {
      cv.width = Math.round(w * dpr)
      cv.height = Math.round(h * dpr)
    }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    ctx.clearRect(0, 0, w, h)
    hits.fill(0)
    const years = reference === -1 ? [yr] : [reference, yr]
    w /= years.length
    years.forEach((year, index) => {
      ctx.save()
      ctx.translate(w * index, 0)
      ctx.beginPath()
      ctx.rect(0, 0, w, h)
      ctx.clip()
      ox = w / 2
      oy = h / 2
      s = sin(lat * rad)
      c = cos(lat * rad)
      r =
        zoom *
        (projection
          ? min((w - 18) / (2 * PI), (h - 34) / (2 * vertical(limit() * rad)))
          : min(w, h) * 0.426)
      if (!projection) {
        const g = ctx.createRadialGradient(ox, oy, r * 0.99, ox, oy, r * 1.13)
        g.addColorStop(0, '#65d8ff91')
        g.addColorStop(0.19, '#258af83a')
        g.addColorStop(1, '#237bff00')
        arc(ox, oy, r * 1.13, g)
      }
      surface(fast, year)
      overlay(year)
      ctx.restore()
    })
    demand()
    queryInfo()
    host.dispatchEvent(new Event('earthchange', { bubbles: true }))
  }
  function draw(fast = false) {
    wanted = []
    cancelAnimationFrame(tileFrame)
    tileFrame = 0
    cancelAnimationFrame(frame)
    clearTimeout(timeout)
    frame = requestAnimationFrame(() => render(fast === true))
    if (fast === true) timeout = setTimeout(() => draw(), 150)
  }
  const $ = (q) => side.querySelector(q)
  function queryInfo() {
    const box = $('.earth-query')
    if (!box) return
    const [x, y] = chosen || [lon, lat],
      data = info(x, y),
      i = pixel(x, y)
    const values = []
    for (const [key, l] of Object.entries(layers))
      if (l.on && l.unit) {
        const years = reference !== -1 && key[0] === 'w' ? [reference, yr] : [yr]
        const samples = years.map((year) => {
          let a = value(key, i, y, year)
          return (
            (key[0] === 'w' ? String(2010 + year * 5) + ' ' : '') +
            (a == null ? '—' : Number(a.toFixed(2)) + ' ' + l.unit)
          )
        })
        values.push((lang ? l.b : l.a) + ' ' + samples.join(' → '))
      }
    let html = ''
    if (chosen || values.length || measure)
      html = [
        data.name,
        x.toFixed(2) + '°, ' + y.toFixed(2) + '°',
        data.elevation + ' m',
        ...values,
      ].join(' · ')
    if (data.dispute) html += ' ⚠ ' + text('争议 / 控制区', 'Disputed / control area')
    if (measure) {
      if (marks.length > 1) {
        let km = 0,
          bearing
        for (let i = 1; i < marks.length; i++) {
          const m = metric(marks[i - 1], marks[i])
          km += m[0]
          bearing = m[1]
        }
        html +=
          '<br><b>' +
          km.toFixed(2) +
          ' km · ' +
          bearing.toFixed(1) +
          '°' +
          (marks.length > 2 ? ' · ' + area(marks).toFixed(1) + ' km²' : '') +
          '</b>'
      } else
        html +=
          '<br>' + text('依次点选位置，三点起计算面积。', 'Tap points in order. Area from three points.')
    }
    if (projection) {
      const q = cos(lat * rad),
        k = 1 / q,
        j = projection === 1 ? 1 : projection === 2 ? k : q
      html +=
        '<br>' +
        text('中心局部变形 · 东西 / 南北 / 面积', 'Centre scale · E–W / N–S / area') +
        '<br>× ' +
        [k, j, k * j].map((n) => (q < 1e-5 ? '—' : n.toFixed(2))).join(' / ')
    }
    box.innerHTML = html
    box.hidden = !html
  }
  function updateMeasure() {
    document.getElementById('measure')?.classList.toggle('on', measure)
    $('.earth-measure').classList.toggle('on', measure)
  }
  function measurement(on = !measure) {
    measure = on
    marks = []
    chosen = null
    if (side) {
      updateMeasure()
      draw()
    }
  }
  const groups = [
    [
      '底图与标记',
      'Map & labels',
      ['grid', 'city', 'cap', 'border', 'coast', 'l0', 'l1', 'eq', 'mer', 'tropics', 'l7', 'l8'],
    ],
    ['自然地理', 'Physical', raster.map((k) => k[0])],
    ['交通与城市', 'Transport & urban', ['l2', 'l3', 'l4', 'l5', 'l6']],
  ]
  function details(k) {
    const l = layers[k]
    return (
      '<div class="earth-config" ' +
      (l.on ? '' : 'hidden') +
      '><div class="row"><small>' +
      text('不透明度', 'Opacity') +
      '</small><input type="range" min="0" max="100" value="' +
      Math.round(100 * l.alpha) +
      '" data-opacity="' +
      k +
      '" /></div>' +
      (l.unit
        ? '<div class="earth-gradient"></div><div class="row"><input type="number" value="' +
          l.lo +
          '" data-low="' +
          k +
          '"> – <input type="number" value="' +
          l.hi +
          '" data-high="' +
          k +
          '"><small>' +
          l.unit +
          '</small></div>'
        : '') +
      '</div>'
    )
  }
  function options(index, items) {
    return items
      .map(
        (v, i) => '<option value="' + i + '" ' + (index === i ? 'selected' : '') + '>' + v + '</option>',
      )
      .join('')
  }
  function build() {
    const regions = [
      ['全球', 'Global'],
      ['亚洲', 'Asia', 99, 32],
      ['欧洲', 'Europe', 15, 52],
      ['非洲', 'Africa', 17, 1],
      ['北美洲', 'N. America', -95, 39],
      ['南美洲', 'S. America', -60, -18],
      ['大洋洲', 'Oceania', 152, -20],
      ['南极洲', 'Antarctica', 0, -84],
    ]
    side.innerHTML =
      '<div class="earth-controls"><div class="kicker">' +
      text('地图视图', 'Map view') +
      '</div><div class="grid2">' +
      mapNames
        .map(
          (n, i) =>
            '<button data-view="' +
            i +
            '" class="' +
            (i === projection ? 'on' : '') +
            '">' +
            n[lang] +
            '</button>',
        )
        .join('') +
      '</div>' +
      '<div class="row"><select class="earth-region grow">' +
      options(
        +region,
        regions.map((a) => a[lang]),
      ) +
      '</select><button class="earth-measure ' +
      (measure ? 'on' : '') +
      '">' +
      text('测量', 'Measure') +
      '</button><button class="earth-clear">' +
      text('清除', 'Clear') +
      '</button></div><div hidden class="earth-query note"></div>' +
      '<div class="flex"><h3 class="grow">' +
      text('图层', 'Map layers') +
      '</h3><small>' +
      Object.keys(layers).length +
      ' ' +
      text('个可用', 'available') +
      '</small></div>' +
      groups
        .map(
          ([a, b, keys], j) =>
            '<details ' +
            (j === 0 ? 'open' : '') +
            '><summary>' +
            (lang ? b : a) +
            '<small>' +
            keys.length +
            '</small></summary>' +
            (j === 1
                ? '<small>' +
                  text('气温为教学估算，气旋纬带不代表预警。', 'Models only. No hazard warnings.') +
                  '</small>'
                : '') +
            keys
              .map((k) => {
                const l = layers[k]
                return (
                  '<div class="earth-layer"><label><span style="background:' +
                  (l.color || 'linear-gradient(120deg,#2cc6ce,#fcc853)') +
                  '"></span>' +
                  (lang ? l.b : l.a) +
                  '<input type="checkbox" data-enable="' +
                  k +
                  '" ' +
                  (l.on ? 'checked' : '') +
                  '></label>' +
                  details(k) +
                  '</div>'
                )
              })
              .join('') +
            '</details>',
        )
        .join('') +
      '<p class="note">' +
      text(
        'Natural Earth 文件 2010–2022 · ETOPO1 (2009) · 不可用于导航。底图 5′，高程与要素 10′。离线资料，非实时观测。争议与控制线为概化示意，部分缺失。',
        'Natural Earth files 2010–2022 · ETOPO1 (2009) · Not for navigation. Base 5′, features and relief 10′. Offline, generalised boundaries, partial dispute and control data.',
      ) +
      '</p></div>'
    side.querySelectorAll('[data-view]').forEach(
      (b) =>
        (b.onclick = () => {
          projection = +b.dataset.view
          if (!chosen && zoom === 1) {
            lon = projection ? 0 : 79
            lat = projection ? 0 : 23
          }
          lat = clamp(lat, -limit(), limit())
          side.querySelectorAll('[data-view]').forEach((a) => a.classList.toggle('on', a === b))
          draw()
        }),
    )
    updateMeasure()
    $('.earth-measure').onclick = () => measurement()
    $('.earth-clear').onclick = () => {
      marks = []
      chosen = null
      draw()
    }
    $('.earth-region').onchange = (e) => {
      region = e.target.value
      const entry = regions[+region]
      if (!+region) reset()
      else {
        lon = entry[2]
        lat = entry[3]
        zoom = projection ? 3.2 : 1.5
        chosen = null
        draw()
      }
    }
    side.querySelectorAll('[data-enable]').forEach(
      (b) =>
        (b.onchange = () => {
          const k = b.dataset.enable
          layers[k].on = b.checked
          b.closest('.earth-layer').querySelector('.earth-config').hidden = !b.checked
          if (k === 'border' && b.checked) {
            for (const j of ['l7', 'l8']) {
              const check = $('[data-enable="' + j + '"]')
              if (!check.checked) check.click()
            }
          }
          draw()
        }),
    )
    side.querySelectorAll('[data-opacity]').forEach(
      (b) =>
        (b.oninput = () => {
          layers[b.dataset.opacity].alpha = b.value / 100
          draw(true)
        }),
    )
    side.querySelectorAll('[data-high],[data-low]').forEach(
      (b) =>
        (b.onchange = () => {
          const l = layers[b.dataset.high || b.dataset.low]
          if (b.dataset.high) b.value = l.hi = max(+b.value, l.lo + 0.001)
          else b.value = l.lo = min(+b.value, l.hi - 0.001)
          draw()
        }),
    )
  }
  function scale(fastFactor, fast) {
    if (Number.isFinite(fastFactor)) zoom = clamp(zoom * fastFactor, 0.55, 22)
    draw(fast)
  }
  function gestures() {
    let moved = false
    const hyp = () => {
      const [a, b] = pointer.values()
      return Math.hypot(a.x - b.x, a.y - b.y)
    }
    cv.onpointerdown = (e) => {
      cv.setPointerCapture(e.pointerId)
      pointer.set(e.pointerId, { x: e.clientX, y: e.clientY, startX: e.clientX, startY: e.clientY })
      moved = pointer.size > 1
    }
    cv.onpointermove = (e) => {
      const p = pointer.get(e.pointerId)
      if (!p || !r) return
      const deltaX = e.clientX - p.x,
        deltaY = e.clientY - p.y
      if (pointer.size > 1) {
        const d = hyp()
        p.x = e.clientX
        p.y = e.clientY
        if (d > 0) scale(hyp() / d, true)
      } else {
        const X = e.clientX - p.startX,
          Y = e.clientY - p.startY
        if (!moved && Math.hypot(X, Y) < 4) return
        moved = true
        p.x = e.clientX
        p.y = e.clientY
        lon = wrap(lon - deltaX / (r * rad * (projection ? 1 : max(0.35, cos(lat * rad)))))
        lat = clamp(
          lat +
            (deltaY / (r * rad)) *
              (projection === 2 ? cos(lat * rad) : projection === 3 ? 1 / max(0.03, cos(lat * rad)) : 1),
          -limit(),
          limit(),
        )
        draw(true)
      }
    }
    cv.onpointercancel = (e) => {
      pointer.delete(e.pointerId)
      moved = true
    }
    cv.onpointerup = (e) => {
      if (!pointer.delete(e.pointerId)) return
      if (!moved && base) {
        const rect = cv.getBoundingClientRect(),
          p = unproject((e.clientX - rect.left) % w, e.clientY - rect.top)
        if (p) {
          chosen = p
          if (measure) marks.push(p)
        }
      }
      draw()
    }
    cv.onwheel = (e) => {
      e.preventDefault()
      scale(Math.exp(-clamp(e.deltaY, -200, 200) * 0.002), true)
    }
    cv.ondblclick = () => {
      if (!measure && chosen) {
        lon = chosen[0]
        lat = chosen[1]
        scale(1.5)
      }
    }
  }
  function destroy() {
    clearTiles()
    cache.width = cache.height = 0
    clearTimeout(timeout)
    cancelAnimationFrame(frame)
    pointer.clear()
    cv?.remove()
    host = side = cv = null
  }
  function mount(container, sidebar, language) {
    destroy()
    host = container
    side = sidebar
    lang = language === 'en' ? 1 : 0
    cv = document.createElement('canvas')
    cv.className = 'earth-canvas'
    cv.setAttribute('aria-label', text('可拖动地球', 'Interactive globe'))
    host.replaceChildren(cv)
    ctx = cv.getContext('2d')
    gestures()
    build()
    loading ??= Promise.all(['base', 'mask', 'height'].map(load)).then((a) => {
      ;[base, mask, height] = a
    })
    loading
      .then(() => draw())
      .catch((e) => {
        if (host) host.textContent = text('地图载入失败', 'Map failed to load')
        console.error(e)
      })
  }
  function save() {
    const controls = Object.fromEntries(
      Object.entries(layers).map(([key, l]) => [key, [l.on, l.alpha, l.lo ?? null, l.hi ?? null]]),
    )
    return JSON.parse(
      JSON.stringify({
        lon,
        lat,
        zoom,
        projection,
        region,
        yr,
        reference,
        chosen,
        measure,
        marks,
        controls,
      }),
    )
  }
  function restore(snapshot) {
    if (!snapshot || typeof snapshot !== 'object') return false
    const n = (v, lo, hi, fallback) => (Number.isFinite(v) ? clamp(v, lo, hi) : fallback)
    const point = (v) =>
      Array.isArray(v) &&
      v.length === 2 &&
      v.every(Number.isFinite) &&
      abs(v[0]) <= 180 &&
      abs(v[1]) <= 90
    projection = Math.round(n(snapshot.projection, 0, 3, 0))
    lon = n(snapshot.lon, -180, 180, 79)
    lat = n(snapshot.lat, -limit(), limit(), 23)
    zoom = n(snapshot.zoom, 0.55, 22, 1)
    region = String(
      Math.round(
        n(typeof snapshot.region === 'string' ? Number(snapshot.region) : snapshot.region, 0, 7, 0),
      ) || '',
    )
    yr = Math.round(n(snapshot.yr, 0, 2, 2))
    reference = -1
    chosen = point(snapshot.chosen) ? snapshot.chosen.slice() : null
    measure = snapshot.measure === true
    marks = Array.isArray(snapshot.marks)
      ? snapshot.marks
          .slice(0, 5000)
          .filter(point)
          .map((a) => a.slice())
      : []
    for (const [key, l] of Object.entries(layers)) {
      const a = snapshot.controls?.[key]
      if (!Array.isArray(a)) continue
      l.on = a[0] === true
      l.alpha = n(a[1], 0, 1, l.alpha)
      if (l.unit && Number.isFinite(a[2]) && Number.isFinite(a[3]) && a[3] > a[2]) {
        l.lo = a[2]
        l.hi = a[3]
      }
    }
    if (side) {
      build()
      draw()
    }
    return true
  }
  window.Earth = {
    tileStats,
    save,
    restore,
    mount,
    destroy,
    locate,
    info,
    measure: measurement,
    home: reset,
    zoom: scale,
    resize: () => draw(true),
    metric,
    area,
    layers: () => Object.keys(layers),
    project,
    unproject,
  }
})()
