// Sparks: when a component lands in the window, a short burst flies off its edge, like a hammer on an anvil.

interface P {
  x: number
  y: number
  px: number
  py: number
  vx: number
  vy: number
  life: number
  max: number
  hue: number
}

export class Sparks {
  private c: HTMLCanvasElement
  private g: CanvasRenderingContext2D
  private ps: P[] = []
  private raf = 0
  private dpr = 1

  constructor(private host: HTMLElement) {
    this.c = document.createElement('canvas')
    this.c.className = 'sparks'
    this.c.setAttribute('aria-hidden', 'true')
    host.appendChild(this.c)
    this.g = this.c.getContext('2d')!
    const fit = () => {
      this.dpr = Math.min(2, devicePixelRatio || 1)
      this.c.width = this.c.clientWidth * this.dpr
      this.c.height = this.c.clientHeight * this.dpr
    }
    new ResizeObserver(fit).observe(host)
    fit()
  }

  // burst along the bottom edge of an element, plus a few off its top corners
  burst(el: HTMLElement, n = 46) {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const h = this.c.getBoundingClientRect()
    const r = el.getBoundingClientRect()
    if (!r.width || !r.height) return
    const edges: [number, number, number][] = [
      [r.left, r.bottom, 1],
      [r.left, r.top, -1],
    ]
    for (let i = 0; i < n; i++) {
      const [x0, y0, dir] = edges[i % 4 === 0 ? 1 : 0]
      const x = x0 - h.left + Math.random() * r.width
      const y = Math.min(y0 - h.top, h.height - 2)
      const sp = 2.2 + Math.random() * 4.2
      const a = -Math.PI / 2 + (Math.random() - 0.5) * 2.2
      this.ps.push({
        x,
        y,
        px: x,
        py: y,
        vx: Math.cos(a) * sp * (Math.random() < 0.5 ? -1 : 1) * 0.9,
        vy: dir > 0 ? Math.sin(a) * sp : -Math.sin(a) * sp * 0.4,
        life: 0,
        max: 26 + Math.random() * 26,
        hue: Math.random(),
      })
    }
    if (!this.raf) this.raf = requestAnimationFrame(this.tick)
  }

  private tick = () => {
    const g = this.g
    const d = this.dpr
    g.clearRect(0, 0, this.c.width, this.c.height)
    g.globalCompositeOperation = 'lighter'
    g.lineCap = 'round'
    for (const p of this.ps) {
      p.px = p.x
      p.py = p.y
      p.vy += 0.22
      p.vx *= 0.985
      p.x += p.vx
      p.y += p.vy
      p.life++
      const k = 1 - p.life / p.max
      g.strokeStyle = p.hue < 0.35 ? `rgba(255,255,255,${k})` : p.hue < 0.75 ? `rgba(150,200,255,${k})` : `rgba(75,155,255,${k})`
      g.lineWidth = (1 + k * 1.6) * d
      g.beginPath()
      g.moveTo(p.px * d, p.py * d)
      g.lineTo(p.x * d, p.y * d)
      g.stroke()
    }
    this.ps = this.ps.filter(p => p.life < p.max)
    this.raf = this.ps.length ? requestAnimationFrame(this.tick) : 0
    if (!this.raf) g.clearRect(0, 0, this.c.width, this.c.height)
  }
}
