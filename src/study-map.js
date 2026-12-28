// Synthetic plan view: all layers and report figures use the same 100 m grid.
// Pixel centres and picking share one transform. Numerical results are never resampled.
const StudyMap = (() => {
  const ramp = {
    risk: ['#1a3e62', '#249990', '#edcf8b', '#ed793e', '#b1263f'],
    delta: ['#083967', '#0396b3', '#d9e2d5', '#fb994a', '#b32136'],
    z: ['#256565', '#78a876', '#c4bf88', '#9d795e', '#fdf2da'],
    pop: ['#112c46', '#1e5c73', '#85bead', '#e9da77', '#ff9054'],
    veg: ['#b28b67', '#edc787', '#aac97f', '#459766', '#14483d'],
    wet: ['#d7d9a7', '#7accb8', '#1e9fbb', '#1f629f', '#153260'],
    heat: ['#19435a', '#66c3a1', '#eed687', '#ed8049', '#b32548'],
    fs: ['#ac1e31', '#ea7a40', '#f4dc9b', '#77b99e', '#215b60'],
    slope: ['#225963', '#70b49d', '#ddcf8c', '#d28053', '#8e373c'],
  }
  const clamp = (x, a, b) => Math.min(b, Math.max(a, x))
  const id = (x, y) => clamp(y, 0, 63) * 64 + clamp(x, 0, 63)
  function descriptor(c, r, k, before = false) {
    const g = r.initial,
      z = g.z
    let a = 0,
      b = 100,
      palette = k,
      unit = '%',
      values
    switch (k) {
      case 'risk':
        values = (before ? r.baselineRisk : r.risk).map((x) => x * 100)
        break
      case 'delta':
        values = r.risk.map((x, i) => 100 * (x - r.baselineRisk[i]))
        b = Math.max(1, Math.ceil(Math.max(...values.map(Math.abs))))
        a = -b
        unit = T('百分点', 'pp')
        break
      case 'z':
        values = z
        a = Math.floor(Math.min(...z))
        b = Math.ceil(Math.max(...z))
        unit = 'm'
        break
      case 'slope':
        values = r.slope
        b = Math.ceil(Math.max(...values))
        unit = '°'
        break
      case 'veg':
        values = g.veg.map((x) => 100 * x)
        break
      case 'pop':
        values = g.pop
        b = Math.ceil(Math.max(...values))
        unit = T('人/ha', 'people/ha')
        break
      case 'intensity':
        values = before ? r.baselineIntensity : r.intensity
        palette = { flood: 'wet', heat: 'heat', slide: 'fs' }[c.id]
        a = c.intensityMin ?? 0
        b = c.intensityMax
        unit = c.unit
        break
    }
    return { values, a, b, unit, colors: ramp[palette] }
  }
  const canvas = (px) => {
    let v = document.createElement('canvas')
    v.width = v.height = px
    return v
  }
  // Immutable terrain and district strokes are shared by all days of this trial.
  const overlays = new WeakMap()
  function base(c, r, k, before, quick) {
    let size = quick ? 384 : 896,
      v = canvas(size),
      ctx = v.getContext('2d'),
      f = size / 64,
      { values, a, b, colors } = descriptor(c, r, k, before)
    let rgb = colors.map((x) => [1, 3, 5].map((j) => parseInt(x.slice(j, j + 2), 16))),
      z = r.initial.z
    const raster = canvas(64),
      surface = raster.getContext('2d'),
      pix = surface.createImageData(64, 64)
    let contourStep = (Math.max(...z) - Math.min(...z)) / 13
    for (let i = 0; i < 4096; i++) {
      const x = i % 64,
        y = i >> 6,
        l = z[id(x - 1, y)],
        u = z[id(x, y - 1)],
        diff = z[i] * 2 - l - u
      const relief = k === 'delta' ? 1 : 1 + clamp(diff / (contourStep * 7 || 1), -0.14, 0.12)
      const t = clamp((values[i] - a) / (b - a || 1), 0, 1) * 4,
        p = Math.min(3, Math.floor(t))
      for (let h = 0; h < 3; h++)
        pix.data[4 * i + h] = Math.round((rgb[p][h] + (rgb[p + 1][h] - rgb[p][h]) * (t - p)) * relief)
      pix.data[4 * i + 3] = 255
    }
    surface.putImageData(pix, 0, 0)
    ctx.imageSmoothingEnabled = false
    ctx.drawImage(raster, 0, 0, size, size)
    let group = overlays.get(z)
    if (!group) {
      group = new Map()
      overlays.set(z, group)
    }
    const key =
      size + '-' + (quick || k === 'delta' || k === 'pop' ? 'zone' : k === 'z' ? 'terrain' : 'contour')
    if (!group.has(key)) group.set(key, linework(size, f, k, z, contourStep, r, quick))
    ctx.drawImage(group.get(key), 0, 0)
    return v
  }
  function linework(size, f, k, z, contourStep, r, quick) {
    const v = canvas(size),
      ctx = v.getContext('2d')
    // Linework is traced at cell-centre interpolations; the underlying raster stays discrete.
    if (!quick && k !== 'delta' && k !== 'pop' && contourStep > 0) {
      ctx.lineWidth = 1.2
      ctx.strokeStyle = k === 'z' ? '#0c282d6b' : '#07192340'
      ctx.beginPath()
      for (let y = 0; y < 63; y++)
        for (let x = 0; x < 63; x++) {
          let i = 64 * y + x,
            P = [
              [x, y, z[i]],
              [x + 1, y, z[i + 1]],
              [x + 1, y + 1, z[i + 65]],
              [x, y + 1, z[i + 64]],
            ]
          const heights = P.map((q) => q[2])
          for (
            let t = Math.ceil(Math.min(...heights) / contourStep) * contourStep;
            t < Math.max(...heights);
            t += contourStep
          ) {
            let first = true
            P.forEach(([a, b, h], j) => {
              let [u, v, w] = P[(j + 1) % 4]
              if (h > t === w > t) return
              const d = (t - h) / (w - h)
              ctx[first ? 'moveTo' : 'lineTo']((a + 0.5 + (u - a) * d) * f, (b + 0.5 + (v - b) * d) * f)
              first = !first
            })
          }
        }
      ctx.stroke()
    }
    // Fixed monitoring district, independent of treatment and of current weather.
    ctx.beginPath()
    for (let i = 0; i < 4096; i++) {
      let x = (i % 64) * f,
        y = (i >> 6) * f
      if (x && r.zone[i] !== r.zone[i - 1]) {
        ctx.moveTo(x, y)
        ctx.lineTo(x, y + f)
      }
      if (y && r.zone[i] !== r.zone[i - 64]) {
        ctx.moveTo(x, y)
        ctx.lineTo(x + f, y)
      }
    }
    ctx.strokeStyle = '#082033ac'
    ctx.lineWidth = (4 * size) / 700
    ctx.stroke()
    ctx.lineWidth = (1.9 * size) / 700
    ctx.strokeStyle = '#fcfdff'
    ctx.setLineDash([0.6 * f, 0.4 * f])
    ctx.stroke()
    return v
  }
  const center = (i) => [(i % 64) + 0.5, (i >> 6) + 0.5]
  function paint(v, c, r, o) {
    const {
      k,
      split,
      plan,
      pins,
      selected,
      preview,
      side = 'after',
      zoom = 1,
      pan = [0, 0],
      quick = false,
      report = false,
      dots = false,
    } = o
    const w = v.width,
      g = v.getContext('2d'),
      scale = (w * zoom) / 64,
      px = w / (report ? 600 : Math.max(290, v.clientWidth || 500))
    const origin = pan.map((t) => t * w),
      xy = (i) => center(i).map((u, j) => u * scale + origin[j])
    function texture(before) {
      const key = [k, before, quick].join('/')
      if (!o.cache) return base(c, r, k, before, quick)
      let im = o.cache.get(key)
      if (!im) {
        im = base(c, r, k, before, quick)
        if (o.cache.size > 3) o.cache.delete(o.cache.keys().next().value)
        o.cache.set(key, im)
      }
      return im
    }
    g.clearRect(0, 0, w, w)
    g.imageSmoothingEnabled = !quick
    g.drawImage(texture(side === 'before'), ...origin, w * zoom, w * zoom)
    if (split != null) {
      g.save()
      g.beginPath()
      g.rect(0, 0, w * split, w)
      g.clip()
      g.drawImage(texture(true), ...origin, w * zoom, w * zoom)
      g.restore()
      g.strokeStyle = '#fff'
      g.lineWidth = px * 2
      g.beginPath()
      g.moveTo(w * split, 0)
      g.lineTo(w * split, w)
      g.stroke()
    }
    function disc(x, y, rad, fill, stroke, width = 1) {
      g.beginPath()
      g.arc(x, y, rad, 0, Math.PI * 2)
      if (fill) {
        g.fillStyle = fill
        g.fill()
      }
      if (stroke) {
        g.strokeStyle = stroke
        g.lineWidth = width * px
        g.stroke()
      }
    }
    if (dots) {
      for (let j = 0; j < 64; j += 4)
        for (let i = 0; i < 64; i += 4) {
          let people = 0
          for (let y = j; y < j + 4; y++)
            for (let x = i; x < i + 4; x++) people += r.initial.pop[id(x, y)]
          disc(
            (i + 2) * scale + origin[0],
            (j + 2) * scale + origin[1],
            Math.sqrt(people / 10000) * scale * 0.82,
            '#09142488',
            '#ffffffab',
            0.8,
          )
        }
    }
    function text(s, x, y, color = 'white', sz = 11) {
      g.fillStyle = color
      g.font = 'bold ' + sz * px + 'px system-ui'
      g.textBaseline = 'middle'
      g.textAlign = 'center'
      g.fillText(s, x, y)
    }
    for (const [j, f] of [...plan, ...(preview ? [preview] : [])].entries()) {
      const [x, y] = xy(f.i),
        t = Engine.types.find((t) => t.id === f.id),
        ghost = f === preview
      if (!report) {
        g.setLineDash(ghost ? [6 * px, 4 * px] : [])
        disc(
          x,
          y,
          t.radius * Math.sqrt(f.scale) * scale,
          ghost ? '#ffe38638' : '#fff2',
          ghost ? '#ffe386' : '#ffffffb0',
          ghost ? 2 : 1.25,
        )
        g.setLineDash([])
      }
      if (!ghost) {
        disc(x, y, 10 * px, 'white', '#112a39', 1.7)
        text(String(j + 1), x, y + 0.3 * px, '#112a39')
      }
    }
    if (selected != null && !report) {
      const [x, y] = xy(selected)
      disc(x, y, 12 * px, null, '#072232', 4)
      disc(x, y, 12 * px, null, '#fff5a8', 2)
      disc(x, y, 2 * px, '#fff5a8')
    }
    pins.forEach((p, j) => {
      const [x, y] = xy(p.i)
      if (x < 0 || y < 0 || x > w || y > w) return
      const bx = clamp(x + 15 * px, 15 * px, w - 15 * px),
        by = y < 36 * px ? y + 24 * px : y - 23 * px
      g.beginPath()
      g.moveTo(x, y)
      g.lineTo(bx, by)
      g.strokeStyle = '#121e30'
      g.lineWidth = 2 * px
      g.stroke()
      disc(x, y, 3 * px, '#ffdb64', '#18293a')
      disc(bx, by, 12 * px, '#ffdb64', '#172637', 1.7)
      text('P' + (j + 1), bx, by, '#172637', 10)
    })
  }
  return { descriptor, paint, canvas }
})()
