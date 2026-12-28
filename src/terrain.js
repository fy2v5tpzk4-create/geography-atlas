// Height mesh projected with a rotating orthographic camera. Surface hit-test
// uses the same painter ordering and paths as the visible faces.
class Terrain {
  constructor(canvas, act, hover) {
    this.c = canvas
    this.act = act
    this.hover = hover
    this.home()
    let start = null,
      points = new Map(),
      dist = () =>
        Math.hypot(
          ...['clientX', 'clientY'].map((k) => [...points.values()][0][k] - [...points.values()][1][k]),
        )
    canvas.oncontextmenu = (e) => e.preventDefault()
    canvas.onpointerdown = (e) => {
      canvas.setPointerCapture(e.pointerId)
      points.set(e.pointerId, e)
      start = {
        x: e.clientX,
        y: e.clientY,
        a: this.a,
        tx: this.tx,
        ty: this.ty,
        tilt: this.tilt,
        pan: e.shiftKey || e.button === 2,
        drag: false,
        zoom: this.zoom,
        dist: points.size === 2 ? dist() : 0,
      }
    }
    canvas.onpointermove = (e) => {
      if (!start || !points.has(e.pointerId)) {
        this.hover(this.pick(e))
        return
      }
      points.set(e.pointerId, e)
      const t = start,
        x = e.clientX - t.x,
        y = e.clientY - t.y
      if (t.dist && points.size === 2) {
        this.zoom = Math.max(0.45, Math.min(6, (t.zoom * dist()) / t.dist))
        t.drag = true
      } else if (t.drag || Math.hypot(x, y) > 5) {
        t.drag = true
        if (t.pan || this.flat) {
          this.tx = t.tx + x
          this.ty = t.ty + y
        } else {
          this.a = t.a + x * 0.009
          this.tilt = Math.max(0.26, Math.min(1.55, t.tilt - y * 0.007))
        }
      }
      if (t.drag) this.request()
    }
    canvas.onpointerup = (e) => {
      points.delete(e.pointerId)
      let click = start && !start.drag && !start.dist
      start = null
      if (click) {
        let i = this.pick(e)
        if (i >= 0) this.act(i)
      }
    }
    canvas.onpointercancel = (e) => {
      start = null
      points.delete(e.pointerId)
    }
    canvas.onwheel = (e) => {
      e.preventDefault()
      this.scale(Math.exp(-Math.sign(e.deltaY) * 0.15))
    }
  }
  home() {
    this.zoom = 1
    this.a = -0.42
    this.tx = this.ty = 0
    this.tilt = 0.88
    this.request()
  }
  scale(f) {
    this.zoom = Math.max(0.45, Math.min(6, this.zoom * f))
    this.request()
  }
  request() {
    if (!this.pending)
      this.pending = requestAnimationFrame(() => {
        this.pending = 0
        if (this.c.isConnected && this.s) this.paint()
      })
  }
  pick(e) {
    if (!this.faces) return -1
    const r = this.c.getBoundingClientRect(),
      x = e.clientX - r.left,
      y = e.clientY - r.top
    for (const p of this.pins) if (Math.hypot(p.x - x, p.y - y) < 10) return p.i
    // each projected row bucket contains only the intersecting quads
    const bucket = this.rows[Math.floor(y / 12)] || []
    for (let k = bucket.length - 1; k >= 0; k--) {
      const f = bucket[k]
      if (x >= f.min && x <= f.max && this.ctx.isPointInPath(f.path, x * this.d, y * this.d)) return f.i
    }
    return -1
  }
  paint() {
    const { c, s, flat } = this,
      ctx = (this.ctx = c.getContext('2d')),
      w = c.clientWidth,
      h = c.clientHeight
    if (!w || !h) return
    const d = (this.d = this.low ? 1 : Math.min(devicePixelRatio || 1, 2))
    if (c.width !== Math.round(w * d) || c.height !== Math.round(h * d)) {
      c.width = Math.round(w * d)
      c.height = Math.round(h * d)
    } else ctx.clearRect(0, 0, w, h)
    ctx.setTransform(d, 0, 0, d, 0, 0)
    const { sin, cos, min, max, abs, floor } = Math,
      a = flat ? 0 : this.a,
      b = flat ? Math.PI / 2 : this.tilt,
      co = cos(a),
      si = sin(a)
    const scale = (this.zoom * min(w * 0.93, (h - 68) * 0.98)) / 75,
      cx = w / 2 + this.tx,
      cy = h / 2 + this.ty + 22
    let proj = (x, y, z) => [
      cx + scale * (co * x - si * y),
      cy + scale * ((si * x + co * y) * sin(b) - cos(b) * z * 0.035),
    ]
    const zi = (x, y) => s.z[min(63, max(0, y)) * 64 + min(63, max(0, x))]
    // Reuse hit polygons and painter order when the largest projected height
    // change is below a quarter CSS pixel. Always recompute colours from state.
    const viewKey = [w, h, scale, cx, cy, a, b].join('/')
    const reuse =
      this.lastView === viewKey &&
      (flat || s.z.every((v, i) => abs(this.lastZ[i] - v) * scale * 0.035 < 0.25))
    if (!reuse) {
      this.lastView = viewKey
      this.lastZ = s.z.slice()
    }
    let v = [],
      faces = reuse ? this.faces : (this.faces = []),
      rows = reuse ? this.rows : (this.rows = {}),
      pins = (this.pins = [])
    if (!reuse)
      for (let y = 0; y <= 64; y++)
        for (let x = 0; x <= 64; x++) {
          let z = max(0, (zi(x, y) + zi(x - 1, y) + zi(x, y - 1) + zi(x - 1, y - 1)) / 4)
          v.push(proj(x - 32, y - 32, z))
        }
    let path = (p) => {
      const t = new Path2D()
      t.moveTo(...p[0])
      for (let j = 1; j < p.length; j++) t.lineTo(...p[j])
      t.closePath()
      return t
    }
    const mix = (u, v, t) => u.map((a, i) => a + (v[i] - a) * min(1, max(0, t)))
    const rgb = (arr, k) => 'rgb(' + arr.map((v) => min(255, max(0, Math.round(v * k)))).join(',') + ')'
    const dot = (x, y, r, color) => {
      ctx.fillStyle = color
      ctx.beginPath()
      ctx.arc(x, y, r, 0, 7)
      ctx.fill()
    }
    for (let i = 0; i < 4096; i++) {
      const x = i % 64,
        y = i >> 6,
        j = 65 * y + x,
        p = reuse ? null : [v[j], v[j + 1], v[j + 66], v[j + 65]],
        z = s.z[i]
      const dx = (zi(x + 1, y) - zi(x - 1, y)) / 2,
        dy = (zi(x, y + 1) - zi(x, y - 1)) / 2
      const light =
        min(
          1.26,
          max(0.62, 1 + (dx * 0.017 + dy * 0.022) / Math.sqrt(1 + (dx * dx + dy * dy) * 0.002)),
        ) +
        0.045 * sin(i * 3713)
      let col = mix([219, 188, 129], [44, 130, 88], s.veg[i] * 1.25)
      col = mix(col, [158, 148, 134], (z - 180) / 230)
      col = mix(col, [230, 239, 243], (z - 405) / 140)
      if (s.water[i] > 30) col = mix(col, [42, 164, 209], 0.28 + s.water[i] / 160)
      if (this.layer === 'z') col = mix([59, 144, 114], [255, 226, 168], z / 350)
      if (this.layer === 'veg') col = mix([228, 203, 138], [15, 107, 70], s.veg[i])
      if (this.layer === 'water') col = mix([210, 224, 216], [22, 109, 210], s.water[i] / 220)
      if (this.layer === 'pop') col = mix([48, 78, 102], [255, 192, 84], Math.sqrt(s.pop[i] / 350))
      if (this.layer === 'slope')
        col = mix(
          [102, 190, 169],
          [228, 104, 72],
          (Math.atan(Math.hypot(dx, dy) / 100) * 180) / Math.PI / 20,
        )
      if (this.layer === 'stress' || this.layer === 'risk')
        col = mix([52, 151, 143], [247, 89, 66], s[this.layer][i])
      if (z < 0) col = mix([55, 166, 201], [10, 62, 110], -z / 40)
      if (reuse) {
        faces[i].color = rgb(col, z < 0 ? 1 : light)
        continue
      }
      const xs = p.map((q) => q[0]),
        ys = p.map((q) => q[1])
      faces.push({
        i,
        x,
        y,
        p,
        path: path(p),
        min: min(...xs),
        max: max(...xs),
        top: min(...ys),
        bottom: max(...ys),
        cx: (xs[0] + xs[2]) / 2,
        cy: (ys[0] + ys[2]) / 2,
        key: x * si + y * co,
        color: rgb(col, z < 0 ? 1 : light),
      })
    }
    const center = faces[this.selected],
      fac = s.facilities.map((f) => [f, faces[f.i]])
    if (!reuse) this.order = faces.slice().sort((a, b) => a.key - b.key)
    const wall = (p, q, x, y, u, t) => {
      ctx.fillStyle = '#4b4946'
      ctx.strokeStyle = '#353437'
      const cut = path([p, q, proj(u - 32, t - 32, -135), proj(x - 32, y - 32, -135)])
      ctx.fill(cut)
      ctx.stroke(cut)
    }
    ctx.lineWidth = 0.65
    for (const f of this.order) {
      let { i, x, y, p, cx: X, cy: Y } = f
      if (f.max < 0 || f.min > w || f.bottom < -80 || f.top > h + 50) continue
      if (!flat) {
        if (x === 0 && si < 0) wall(p[0], p[3], x, y, x, y + 1)
        if (x === 63 && si >= 0) wall(p[1], p[2], 64, y, 64, y + 1)
        if (y === 0 && co < 0) wall(p[0], p[1], x, 0, x + 1, 0)
        if (y === 63 && co >= 0) wall(p[3], p[2], x, 64, x + 1, 64)
      }
      ctx.fillStyle = ctx.strokeStyle = f.color
      ctx.fill(f.path)
      ctx.stroke(f.path)
      if (!reuse)
        for (let k = floor(f.top / 12); k <= floor(f.bottom / 12); k++) (rows[k] ??= []).push(f)
      if (this.layer === 'base' && s.z[i] >= 0 && !this.low) {
        if (s.pop[i] > 130 && s.water[i] < 80 && Math.cos(i * 114.313) < 0.42) {
          let r = scale * 0.43,
            t = flat ? 0 : r * min(3, Math.sqrt(s.pop[i] / 160))
          ctx.fillStyle = '#677985'
          ctx.fillRect(X - r * 0.5, Y - t, r, t + r * 0.55)
          ctx.fillStyle = '#f3e6cd'
          ctx.fillRect(X - r * 0.5, Y - t, r, r * 0.6)
        } else if (s.veg[i] > 0.42 && s.water[i] < 30 && sin(i * 32.195) > 0.1) {
          dot(X, Y, scale * 0.3, '#205f4d')
          dot(X - scale * 0.06, Y - scale * 0.22, scale * 0.24, '#42965f')
        }
      }
    }
    for (const q of faces)
      if (this.batch?.includes(q.i)) {
        ctx.fillStyle = '#ffcf73'
        ctx.fill(q.path)
      }
    if (center) {
      ctx.strokeStyle = 'white'
      ctx.lineWidth = 2
      ctx.stroke(center.path)
      dot(center.cx, center.cy, 2, 'white')
    }
    if (center && this.radius) {
      ctx.beginPath()
      ctx.ellipse(center.cx, center.cy, this.radius * scale, this.radius * scale * sin(b), 0, 0, 7)
      ctx.strokeStyle = '#87ffed'
      ctx.setLineDash([4, 4])
      ctx.stroke()
      ctx.setLineDash([])
    }
    for (const [f, q] of fac) {
      let x = q.cx,
        y = q.cy - 10
      ctx.lineWidth = 2
      ctx.strokeStyle = '#061822'
      ctx.beginPath()
      ctx.moveTo(x, y)
      ctx.lineTo(x, y + 11)
      ctx.stroke()
      dot(x, y, 10, '#102136')
      dot(x, y, 8, f.active ? '#5cf0ca' : '#ffcc74')
      ctx.textAlign = 'center'
      ctx.fillStyle = '#0a2837'
      ctx.font = 'bold 10px sans-serif'
      ctx.fillText(String(s.facilities.indexOf(f) + 1), x, y + 3)
      pins.push({ i: f.i, x, y })
    }
    ctx.save()
    ctx.translate(w - 34, 90)
    ctx.rotate(a)
    ctx.fillStyle = '#e85a50'
    ctx.fill(
      path([
        [0, -14],
        [5, 4],
        [0, 1],
        [-5, 4],
      ]),
    )
    ctx.fillStyle = '#a8bbc9'
    ctx.fill(
      path([
        [0, 14],
        [5, 4],
        [0, 1],
        [-5, 4],
      ]),
    )
    ctx.font = 'bold 11px sans-serif'
    ctx.textAlign = 'center'
    ctx.fillText('N', 0, -18)
    ctx.restore()
    ctx.fillStyle = '#0e2034d9'
    let length = scale * (scale > 17 ? 2 : 10)
    ctx.fillRect(14, h - 43, length + 22, 32)
    ctx.fillStyle = '#e7f7ff'
    ctx.fillRect(25, h - 21, length, 2)
    ctx.font = '11px sans-serif'
    ctx.textAlign = 'left'
    ctx.fillText(scale > 17 ? '200 m' : '1 km', 25, h - 26)
  }
}
