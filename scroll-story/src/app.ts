// The Forge window: an HTML stand-in for the GPUI app that main.rs builds.
// Each part appears at the step that adds it. At the last step it becomes interactive.

import { STEP } from './story'
import { esc } from './highlight'

const SERVICES = ['api', 'web', 'worker', 'billing', 'search']
const STATUS = ['Ready', 'Building', 'Failed']
const N = 100_000
const cell = (i: number, col: number): string =>
  col === 0 ? String(N - i) : col === 1 ? SERVICES[i % 5] : col === 2 ? String(20 + ((i * 7) % 90)) : STATUS[(i * 7) % 3]

const COLS = [
  { key: 'id', title: 'Deploy', w: 100 },
  { key: 'service', title: 'Service', w: 140 },
  { key: 'time', title: 'Build (s)', w: 120 },
  { key: 'status', title: 'Status', w: 0 },
]
const ROW = 36

const CHART: [string, number][] = [
  ['Mon', 12],
  ['Tue', 19],
  ['Wed', 15],
  ['Thu', 27],
  ['Fri', 22],
]

const NAV = [
  { id: 'deploys', icon: '▲', label: 'Deploys', badge: 3 },
  { id: 'services', icon: '▣', label: 'Services' },
  { id: 'logs', icon: '≡', label: 'Logs' },
]

const COMMANDS = [
  { id: 'deploy', label: 'Deploy to production', keys: 'ctrl d' },
  { id: 'logs', label: 'Open logs', keys: 'ctrl l' },
  { id: 'rollback', label: 'Roll back last deploy', keys: '' },
]

const MAC = /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent)
const keyName = (k: string) =>
  k === 'ctrl' ? (MAC ? '⌃' : 'Ctrl') : k === 'cmd' ? '⌘' : k === 'shift' ? (MAC ? '⇧' : 'Shift') : k.toUpperCase()
export const kbd = (keys: string) =>
  `<span class="kbd">${keys.split(' ').map(keyName).map(esc).join('<i>+</i>')}</span>`

// Anvil's command::score, ported line for line
export function score(query: string, text: string): number | null {
  const t = [...text.toLowerCase()]
  let pos = 0
  let total = 0
  let prev: number | null = null
  for (const q of query.toLowerCase().replace(/\s/g, '')) {
    const k = t.slice(pos).indexOf(q)
    if (k < 0) return null
    const i = pos + k
    total += 1
    if (prev !== null && prev + 1 === i) total += 5
    if (i === 0 || t[i - 1] === ' ') total += 3
    if (i === 0) total += 5
    prev = i
    pos = i + 1
  }
  return total
}

// nice axis ticks, after chart::nice_ticks
function niceTicks(min: number, max: number, count: number): number[] {
  const raw = (max - min) / count
  const mag = 10 ** Math.floor(Math.log10(raw))
  const step = [1, 2, 5, 10].map(m => m * mag).find(s => s >= raw) ?? raw
  const out: number[] = []
  for (let v = Math.floor(min / step) * step; v <= max + step * 0.999; v += step) out.push(+v.toFixed(6))
  return out
}

interface Toast {
  uid: number
  title: string
  desc: string
  kind: 'success' | 'loading'
  until: number
}

export class ForgeWindow {
  root: HTMLElement
  step = -1
  live = false
  private selected = 'deploys'
  private rail = false
  private order: Uint32Array | null = null
  private asc = new Map<number, Uint32Array>()
  private desc = false
  private sort: { col: number; desc: boolean } | null = null
  private sel = new Set<number>()
  private anchor = -1
  private widths = COLS.map(c => c.w)
  private toasts: Toast[] = []
  private uid = 0
  private hoverStack = false
  private palOpen = false
  private query = ''
  private active = 0
  private typing = 0
  private chartHover = -1
  private grid!: HTMLElement
  private body!: HTMLElement
  xray = false
  onStrike: (el: HTMLElement) => void = () => {}
  onPart: (part: string | null, click: boolean) => void = () => {}

  static n = 0
  private k = ForgeWindow.n++
  constructor(root: HTMLElement) {
    this.root = root
    root.innerHTML = `
      
      <div class="win" role="group" aria-label="Forge, the app this page builds">
        <div class="tb"><i></i><i></i><i></i><span>forge</span><em class="livetag">Live, try it</em><button class="xbtn" data-x aria-pressed="false" title="Hold Alt for X-ray">X-ray</button></div>
        <div class="wb" data-part="window">
          <div class="blank"><span>theme.background <b>#000000</b></span></div>
          <aside class="sb part" data-from="sidebar" data-part="sidebar"></aside>
          <div class="mn part" data-from="topbar">
            <div class="top" data-part="topbar">
              <nav class="crumbs" aria-label="Breadcrumbs"></nav>
              <button class="ab v-solid c-primary s-md" data-act="deploy" tabindex="-1">Deploy</button>
            </div>
            <div class="chart part" data-from="chart" data-part="chart"><svg></svg><div class="tip"></div></div>
            <div class="grid part" data-from="grid" data-part="grid" tabindex="-1" role="grid" aria-label="Deploys" aria-rowcount="100001" aria-colcount="4" aria-multiselectable="true">
              <div class="gh" role="row" aria-rowindex="1"></div>
              <div class="gb" role="presentation"><div class="gs"></div><div class="gr" role="rowgroup"></div></div>
            </div>
          </div>
          <div class="son part" data-from="toasts" data-part="toasts"></div>
          <div class="ptag part" data-from="palette" data-part="palette">Command palette, closed until <span class="kbd">Ctrl<i>+</i>K</span></div>
          <div class="xtags" aria-hidden="true"></div>
          <div class="pal" hidden>
            <div class="pbox" role="dialog" aria-modal="true" aria-label="Command palette">
              <div class="pin"><span class="glass">⌕</span><input type="text" role="combobox" aria-expanded="true" aria-controls="forge-plist-${this.k}" aria-autocomplete="list" placeholder="Search commands..." aria-label="Search commands" tabindex="-1" autocomplete="off" spellcheck="false"></div>
              <div class="plist" role="listbox" id="forge-plist-${this.k}" aria-label="Commands"></div>
              <div class="pfoot">Only Deploy is wired up in this main.rs</div>
            </div>
          </div>
        </div>
      </div>`
    this.body = root.querySelector('.wb')!
    this.grid = root.querySelector('.grid')!
    this.renderSidebar()
    this.renderCrumbs()
    this.renderGridHead()
    this.bind()
    let lastW = -1
    new ResizeObserver(() => {
      const w = this.body.clientWidth
      if (Math.abs(w - lastW) > 40) {
        this.rail = w < 600
        this.renderSidebar()
      }
      lastW = w
      this.renderRows()
    }).observe(this.body)
    new ResizeObserver(() => this.drawChart()).observe(this.root.querySelector('.chart')!)
    this.setLive(false)
    setInterval(() => this.tick(), 250)
  }

  // ---------- steps ----------
  setStep(step: number) {
    const prev = this.step
    if (step === prev) return
    this.step = step
    const wasOpen = this.root.classList.contains('open')
    this.root.classList.toggle('open', step >= STEP.window)
    if (!wasOpen && step === STEP.window && prev >= 0) setTimeout(() => this.onStrike(this.root.querySelector('.win') as HTMLElement), 250)
    this.body.classList.toggle('bare', step < STEP.sidebar)
    for (const p of this.root.querySelectorAll<HTMLElement>('.part')) {
      const on = step >= STEP[p.dataset.from!]
      if (on && !p.classList.contains('on')) {
        p.classList.add('on')
        if (prev >= 0 && step - prev <= 1) {
          this.strike(p)
          const target = p.dataset.from === 'topbar' ? (p.querySelector('.top') as HTMLElement) : p
          if (p.dataset.from !== 'palette') setTimeout(() => this.onStrike(target), 260)
        }
        if (p.dataset.from === 'chart') this.growChart()
      } else if (!on) p.classList.remove('on')
    }
    this.setLive(step === STEP.run)
    // toasts: show a stack while that step is on screen
    if (step >= STEP.toasts && prev < STEP.toasts) {
      this.push('Deployed to production', 'api, 38s')
      setTimeout(() => this.step >= STEP.toasts && this.toasts.length < 2 && this.push('Deployed to production', 'web, 41s'), 700)
    }
    if (step < STEP.toasts) this.toasts = []
    this.renderToasts()
    // palette: open itself and type a query on its step
    if (step === STEP.palette) this.demoPalette()
    else if (this.palOpen) this.closePalette()
    this.renderRows()
    if (this.xray) this.tags()
  }

  // ---------- typed button ----------
  setButton(b: { variant: string; color: string; size: string }) {
    const el = this.root.querySelector('[data-act=deploy]') as HTMLElement
    // a typo never reaches the window: it fails to compile
    if (b.variant === 'Soild') return
    el.className = `ab v-${b.variant.toLowerCase()} c-${b.color.toLowerCase()} s-${b.size.toLowerCase()}`
    this.strike(el)
  }

  // ---------- X-ray ----------
  static LABELS: Record<string, [string, string]> = {
    window: ['Window', 'Theme::dark() paints it'],
    sidebar: ['Sidebar', 'Entity<Sidebar>'],
    topbar: ['Breadcrumbs + Button', 'elements, built in render()'],
    chart: ['AreaChart', 'element'],
    grid: ['DataGrid', 'Entity<DataGrid>, 100,000 rows'],
    toasts: ['Sonner', 'Entity<Sonner>'],
    palette: ['Command', 'Entity<Command>'],
  }

  setXray(on: boolean) {
    if (this.step < STEP.window) on = false
    this.xray = on
    this.root.classList.toggle('xray', on)
    this.body.inert = !on && !this.live
    this.root.querySelector('[data-x]')!.setAttribute('aria-pressed', String(on))
    this.tags()
    if (!on) this.highlight(null)
  }

  private tags() {
    const box = this.root.querySelector('.xtags') as HTMLElement
    if (!this.xray) return void (box.innerHTML = '')
    const wb = this.body.getBoundingClientRect()
    const els = [...this.root.querySelectorAll<HTMLElement>('[data-part]')].filter(
      e => e === this.body || e.closest('.part.on') || (e.classList.contains('part') && e.classList.contains('on')),
    )
    box.innerHTML = els
      .map(e => {
        const r = e.getBoundingClientRect()
        const part = e.dataset.part!
        const [name, kind0] = ForgeWindow.LABELS[part]
        const kind = part === 'grid' ? `${kind0}, ${this.drawn} drawn` : kind0
        const x = Math.max(4, r.left - wb.left + 4)
        const y = e === this.body ? wb.height - 28 : Math.max(4, r.top - wb.top + 4)
        return `<span class="xt" data-part="${part}" style="left:${x}px;top:${y}px;max-width:${Math.max(80, wb.width - x - 8)}px"><b>${esc(name)}</b><span class="k">${esc(kind)}</span></span>`
      })
      .join('')
  }

  highlight(part: string | null) {
    for (const e of this.root.querySelectorAll('.hl')) e.classList.remove('hl')
    if (!part) return
    for (const e of this.root.querySelectorAll(`[data-part="${part}"]`)) e.classList.add('hl')
  }

  private strike(el: HTMLElement) {
    el.classList.remove('strike')
    void el.offsetWidth
    el.classList.add('strike')
  }

  private setLive(on: boolean) {
    this.live = on
    this.root.classList.toggle('live', on)
    this.body.inert = !on && !this.xray
    for (const el of this.root.querySelectorAll<HTMLElement>('.wb button, .wb input, .grid')) el.tabIndex = on ? 0 : -1
    if (on) this.toasts.forEach(t => (t.until = Date.now() + 4000))
  }

  // ---------- sidebar ----------
  private renderSidebar() {
    const sb = this.root.querySelector('.sb')!
    sb.classList.toggle('rail', this.rail)
    sb.innerHTML = `
      <div class="sbh"><span>${this.rail ? 'F' : 'Forge'}</span><button class="ic" data-act="rail" tabindex="${this.live ? 0 : -1}" aria-label="${this.rail ? 'Expand' : 'Collapse'} sidebar">${this.rail ? '»' : '«'}</button></div>
      ${this.rail ? '' : '<div class="sbg">Platform</div>'}
      ${NAV.map(
        n => `<button class="sbi${n.id === this.selected ? ' sel' : ''}" data-nav="${n.id}" tabindex="${this.live ? 0 : -1}" title="${n.label}">
          <span class="ico" aria-hidden="true">${n.icon}</span>${this.rail ? '' : `<span class="lbl">${n.label}</span>${n.badge ? `<span class="bdg">${n.badge}</span>` : ''}`}
        </button>`,
      ).join('')}`
  }

  private renderCrumbs() {
    this.root.querySelector('.crumbs')!.innerHTML = `<span>Forge</span><i>/</i><b>Deploys</b>`
  }

  // ---------- grid ----------
  private renderGridHead() {
    const gh = this.root.querySelector('.gh') as HTMLElement
    gh.innerHTML = COLS.map((c, i) => {
      const arrow = this.sort?.col === i ? (this.sort.desc ? ' ↓' : ' ↑') : ''
      const w = this.widths[i] ? `width:${this.widths[i]}px` : 'flex:1'
      return `<div class="gc" style="${w}" data-col="${i}" role="columnheader" aria-sort="${arrow ? (this.sort!.desc ? 'descending' : 'ascending') : 'none'}">${c.title}<span class="ar">${arrow}</span>${this.widths[i] ? `<span class="rz" data-rz="${i}"></span>` : ''}</div>`
    }).join('')
  }

  private sortBy(col: number) {
    const desc = this.sort?.col === col ? !this.sort.desc : false
    this.sort = { col, desc }
    // like data_grid::sort_indices: numeric when every cell parses, else case-insensitive text; stable
    let asc = this.asc.get(col)
    if (!asc) {
      const idx = Array.from({ length: N }, (_, i) => i)
      if (col === 0 || col === 2) {
        const key = Float64Array.from(idx, i => Number(cell(i, col)))
        idx.sort((a, b) => key[a] - key[b] || a - b)
      } else {
        const key = idx.map(i => cell(i, col).toLowerCase())
        idx.sort((a, b) => (key[a] < key[b] ? -1 : key[a] > key[b] ? 1 : a - b))
      }
      asc = Uint32Array.from(idx)
      this.asc.set(col, asc)
    }
    this.order = asc
    this.desc = desc
    this.renderGridHead()
    this.renderRows()
  }

  private at(r: number) {
    if (!this.order) return r
    return this.order[this.desc ? N - 1 - r : r]
  }

  drawn = 0
  private renderRows() {
    if (!this.grid.classList.contains('on')) return
    const gb = this.grid.querySelector('.gb') as HTMLElement
    const gs = this.grid.querySelector('.gs') as HTMLElement
    const gr = this.grid.querySelector('.gr') as HTMLElement
    gs.style.height = `${N * ROW}px`
    const first = Math.max(0, Math.floor(gb.scrollTop / ROW) - 2)
    const count = Math.ceil(gb.clientHeight / ROW) + 4
    let html = ''
    for (let r = first; r < Math.min(N, first + count); r++) {
      const i = this.at(r)
      const cls = `${r % 2 ? 'st ' : ''}${this.sel.has(i) ? 'sel' : ''}`
      html += `<div class="row ${cls}" style="top:${r * ROW}px" data-i="${i}" data-r="${r}" role="row" aria-rowindex="${r + 2}" aria-selected="${this.sel.has(i)}">${COLS.map(
        (_, c) => `<div class="gc" role="gridcell" style="${this.widths[c] ? `width:${this.widths[c]}px` : 'flex:1'}">${esc(cell(i, c))}</div>`,
      ).join('')}</div>`
    }
    gr.innerHTML = html
    this.drawn = gr.children.length
    if (this.xray) this.tags()
  }

  private clickRow(r: number, i: number, e: MouseEvent) {
    if (e.shiftKey && this.anchor >= 0) {
      const [a, b] = [Math.min(this.anchor, r), Math.max(this.anchor, r)]
      this.sel.clear()
      for (let k = a; k <= b; k++) this.sel.add(this.at(k))
    } else if (e.metaKey || e.ctrlKey) {
      this.sel.has(i) ? this.sel.delete(i) : this.sel.add(i)
      this.anchor = r
    } else {
      this.sel = new Set([i])
      this.anchor = r
    }
    this.renderRows()
  }

  // ---------- chart ----------
  private growChart() {
    const el = this.root.querySelector('.chart') as HTMLElement
    el.classList.remove('grow')
    void el.offsetWidth
    el.classList.add('grow')
    this.drawChart()
    setTimeout(() => el.classList.remove('grow'), 1100)
  }

  private drawChart() {
    const box = this.root.querySelector('.chart') as HTMLElement
    const svg = box.querySelector('svg')!
    const W = box.clientWidth - 32
    const H = this.body.clientWidth < 600 ? 112 : 160
    if (W <= 0) return
    const L = 28
    const B = 22
    const ticks = niceTicks(0, Math.max(...CHART.map(d => d[1])), 3)
    const top = ticks[ticks.length - 1]
    const x = (i: number) => L + 8 + (i * (W - L - 16)) / (CHART.length - 1)
    const y = (v: number) => 8 + (1 - v / top) * (H - B - 8)
    const pts = CHART.map((d, i) => [x(i), y(d[1])])
    // smooth curve through the points (Catmull-Rom as cubic Béziers)
    let d = `M${pts[0][0]},${pts[0][1]}`
    for (let i = 0; i < pts.length - 1; i++) {
      const p0 = pts[i - 1] ?? pts[i]
      const p1 = pts[i]
      const p2 = pts[i + 1]
      const p3 = pts[i + 2] ?? p2
      d += ` C${p1[0] + (p2[0] - p0[0]) / 6},${p1[1] + (p2[1] - p0[1]) / 6} ${p2[0] - (p3[0] - p1[0]) / 6},${p2[1] - (p3[1] - p1[1]) / 6} ${p2[0]},${p2[1]}`
    }
    const base = y(0)
    const h = this.chartHover
    svg.setAttribute('viewBox', `0 0 ${W} ${H}`)
    svg.setAttribute('width', String(W))
    svg.setAttribute('height', String(H))
    svg.innerHTML = `
      <defs><linearGradient id="fill${this.k}" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#006fee" stop-opacity=".45"/><stop offset="1" stop-color="#006fee" stop-opacity="0"/></linearGradient>
      </defs>
      ${ticks.map(t => `<line x1="${L}" x2="${W}" y1="${y(t)}" y2="${y(t)}" class="gl"/><text x="${L - 6}" y="${y(t) + 4}" text-anchor="end">${t}</text>`).join('')}
      ${CHART.map((c, i) => `<text x="${x(i)}" y="${H - 4}" text-anchor="middle">${c[0]}</text>`).join('')}
      <g class="plot">
        <path d="${d} L${pts[pts.length - 1][0]},${base} L${pts[0][0]},${base}Z" fill="url(#fill${this.k})"/>
        <path d="${d}" fill="none" stroke="#006fee" stroke-width="2.5" stroke-linecap="round"/>
      </g>
      ${h >= 0 ? `<line x1="${x(h)}" x2="${x(h)}" y1="8" y2="${base}" class="guide"/><circle cx="${x(h)}" cy="${y(CHART[h][1])}" r="4.5" fill="#006fee" stroke="#000" stroke-width="2"/>` : ''}`
    const tip = box.querySelector('.tip') as HTMLElement
    if (h >= 0) {
      tip.hidden = false
      tip.innerHTML = `<span>${CHART[h][0]}</span><b>${CHART[h][1]} deploys</b>`
      tip.style.left = `${Math.min(16 + x(h) + 10, box.clientWidth - 120)}px`
      tip.style.top = `${16 + y(CHART[h][1]) - 20}px`
    } else tip.hidden = true
  }

  // ---------- toasts ----------
  push(title: string, desc: string) {
    this.toasts.push({ uid: ++this.uid, title, desc, kind: 'success', until: Date.now() + 4000 })
    this.renderToasts()
  }

  private tick() {
    if (!this.live || this.hoverStack) return
    const n = this.toasts.length
    this.toasts = this.toasts.filter(t => t.until > Date.now())
    if (this.toasts.length !== n) this.renderToasts()
  }

  private renderToasts() {
    const son = this.root.querySelector('.son') as HTMLElement
    const H = 64
    const shown = this.toasts.slice(-3).reverse() // index 0 = newest, in front
    const ex = this.hoverStack
    son.style.height = `${(ex ? (shown.length - 1) * (H + 8) : (shown.length - 1) * 10) + H}px`
    const keep = new Set(shown.map(t => String(t.uid)))
    for (const el of [...son.children] as HTMLElement[]) if (!keep.has(el.dataset.uid!)) el.remove()
    shown.forEach((t, i) => {
      let el = son.querySelector<HTMLElement>(`[data-uid="${t.uid}"]`)
      if (!el) {
        el = document.createElement('div')
        el.className = 'toast enter'
        el.dataset.uid = String(t.uid)
        el.innerHTML = `<span class="ok">✓</span><div><b>${esc(t.title)}</b><span>${esc(t.desc)}</span></div>`
        son.appendChild(el)
        requestAnimationFrame(() => requestAnimationFrame(() => el!.classList.remove('enter')))
      }
      const yOff = ex ? i * (H + 8) : i * 10
      const scale = ex ? 1 : 1 - 0.05 * i
      const op = ex ? 1 : Math.max(0, 1 - 0.3 * i)
      el.style.zIndex = String(10 - i)
      el.style.setProperty('--y', `${-yOff}px`)
      el.style.setProperty('--s', String(scale))
      el.style.opacity = String(op)
    })
  }

  // ---------- palette ----------
  private items() {
    if (!this.query.trim()) return COMMANDS
    return COMMANDS.map(c => ({ c, s: score(this.query, c.label) }))
      .filter(x => x.s !== null)
      .sort((a, b) => b.s! - a.s!)
      .map(x => x.c)
  }

  private renderPalette() {
    const pal = this.root.querySelector('.pal') as HTMLElement
    pal.hidden = !this.palOpen
    const inp = pal.querySelector('input')!
    if (inp.value !== this.query) inp.value = this.query
    const list = this.items()
    this.active = Math.min(this.active, Math.max(0, list.length - 1))
    pal.querySelector('.plist')!.innerHTML = list.length
      ? `<div class="pg">Actions</div>` +
        list
          .map(
            (c, i) =>
              `<div class="pit${i === this.active ? ' act' : ''}" role="option" id="forge-cmd-${this.k}-${c.id}" aria-selected="${i === this.active}" data-cmd="${c.id}"><span>${hl(c.label, this.query)}</span>${c.keys ? kbd(c.keys) : ''}</div>`,
          )
          .join('')
      : `<div class="pempty">No results</div>`
    const act = list[this.active]
    if (act) inp.setAttribute('aria-activedescendant', `forge-cmd-${this.k}-${act.id}`)
    else inp.removeAttribute('aria-activedescendant')
  }

  private ret: Element | null = null
  openPalette() {
    if (this.step < STEP.palette) return
    if (this.live) this.ret = document.activeElement
    this.palOpen = true
    this.query = ''
    this.active = 0
    this.renderPalette()
    if (this.live) (this.root.querySelector('.pal input') as HTMLInputElement).focus({ preventScroll: true })
  }

  closePalette() {
    clearInterval(this.typing)
    if (!this.palOpen) return
    const was = this.palOpen
    this.palOpen = false
    this.renderPalette()
    if (was && this.ret instanceof HTMLElement) this.ret.focus({ preventScroll: true })
    this.ret = null
  }

  togglePalette() {
    this.palOpen ? this.closePalette() : this.openPalette()
  }

  private choose(id: string) {
    this.closePalette()
    if (id === 'deploy') this.deploy()
  }

  private deploy() {
    const svc = SERVICES[this.uid % 5]
    this.push('Deployed to production', `${svc}, ${20 + ((this.uid * 7) % 90)}s`)
  }

  private demoPalette() {
    clearInterval(this.typing)
    this.palOpen = true
    this.query = ''
    this.active = 0
    this.renderPalette()
    const target = 'dep'
    let k = 0
    this.typing = window.setInterval(() => {
      if (this.step !== STEP.palette || k >= target.length) return clearInterval(this.typing)
      this.query += target[k++]
      this.renderPalette()
    }, 260)
  }

  // ---------- events ----------
  private bind() {
    const r = this.root
    r.addEventListener('click', e => {
      const t = e.target as HTMLElement
      if (t.closest('[data-x]')) return this.setXray(!this.xray)
      if (this.xray) {
        const part = t.closest<HTMLElement>('[data-part]')?.dataset.part
        if (part) this.onPart(part, true)
        return
      }
      if (!this.live) return
      const nav = t.closest<HTMLElement>('[data-nav]')
      if (nav) {
        this.selected = nav.dataset.nav!
        this.renderSidebar()
        return
      }
      const act = t.closest<HTMLElement>('[data-act]')?.dataset.act
      if (act === 'rail') {
        this.rail = !this.rail
        this.renderSidebar()
        this.drawChart()
        return
      }
      if (act === 'deploy') return this.deploy()
      const col = t.closest<HTMLElement>('.gh .gc')
      if (col && !t.classList.contains('rz')) return this.sortBy(+col.dataset.col!)
      const row = t.closest<HTMLElement>('.row')
      if (row) return this.clickRow(+row.dataset.r!, +row.dataset.i!, e as MouseEvent)
      const cmd = t.closest<HTMLElement>('[data-cmd]')
      if (cmd) return this.choose(cmd.dataset.cmd!)
      if (t.classList.contains('pal')) this.closePalette()
    })
    let last = ''
    r.addEventListener('pointermove', e => {
      if (!this.xray) return
      const part = (e.target as HTMLElement).closest<HTMLElement>('[data-part]')?.dataset.part ?? ''
      if (part === last) return
      last = part
      this.highlight(part || null)
      this.onPart(part || null, false)
    })
    r.addEventListener('pointerleave', () => {
      if (!this.xray) return
      last = ''
      this.highlight(null)
      this.onPart(null, false)
    })
    new ResizeObserver(() => this.xray && this.tags()).observe(this.body)
    const gb = r.querySelector('.gb') as HTMLElement
    gb.addEventListener('scroll', () => {
      this.renderRows()
      ;(r.querySelector('.gh') as HTMLElement).scrollLeft = gb.scrollLeft
    })
    // column resize
    r.querySelector('.gh')!.addEventListener('pointerdown', ev => {
      const e = ev as PointerEvent
      const rz = (e.target as HTMLElement).dataset.rz
      if (!this.live || rz === undefined) return
      e.preventDefault()
      const c = +rz
      const x0 = e.clientX
      const w0 = this.widths[c]
      const move = (m: PointerEvent) => {
        this.widths[c] = Math.max(60, w0 + m.clientX - x0)
        this.renderGridHead()
        this.renderRows()
      }
      const up = () => {
        removeEventListener('pointermove', move)
        removeEventListener('pointerup', up)
      }
      addEventListener('pointermove', move)
      addEventListener('pointerup', up)
    })
    r.querySelector('.gh')!.addEventListener('dblclick', e => {
      const rz = (e.target as HTMLElement).dataset.rz
      if (rz === undefined) return
      this.widths[+rz] = COLS[+rz].w
      this.renderGridHead()
      this.renderRows()
    })
    // chart hover
    const chart = r.querySelector('.chart') as HTMLElement
    chart.addEventListener('pointermove', e => {
      if (!this.live) return
      const rect = chart.getBoundingClientRect()
      const W = chart.clientWidth - 32
      const px = e.clientX - rect.left - 16
      const i = Math.round(((px - 36) / (W - 44)) * (CHART.length - 1))
      const h = Math.max(0, Math.min(CHART.length - 1, i))
      if (h !== this.chartHover) {
        this.chartHover = h
        this.drawChart()
      }
    })
    chart.addEventListener('pointerleave', () => {
      this.chartHover = -1
      this.drawChart()
    })
    // toast stack hover
    const son = r.querySelector('.son') as HTMLElement
    son.addEventListener('pointerenter', () => {
      if (!this.live) return
      this.hoverStack = true
      this.renderToasts()
    })
    son.addEventListener('pointerleave', () => {
      if (!this.hoverStack) return
      this.hoverStack = false
      this.toasts.forEach(t => (t.until = Math.max(t.until, Date.now() + 1500)))
      this.renderToasts()
    })
    // palette input
    const inp = r.querySelector('.pal input') as HTMLInputElement
    inp.addEventListener('input', () => {
      this.query = inp.value
      this.active = 0
      this.renderPalette()
    })
    inp.addEventListener('keydown', e => {
      const list = this.items()
      if (e.key === 'ArrowDown') this.active = (this.active + 1) % Math.max(1, list.length)
      else if (e.key === 'ArrowUp') this.active = (this.active - 1 + list.length) % Math.max(1, list.length)
      else if (e.key === 'Enter' && list[this.active]) return this.choose(list[this.active].id)
      else if (e.key === 'Escape') return this.closePalette()
      else return
      e.preventDefault()
      this.renderPalette()
    })
    // grid keyboard: up and down move the selection
    this.grid.addEventListener('keydown', e => {
      if (!this.live || (e.key !== 'ArrowDown' && e.key !== 'ArrowUp')) return
      e.preventDefault()
      const r0 = Math.max(0, this.anchor)
      const r1 = Math.max(0, Math.min(N - 1, r0 + (e.key === 'ArrowDown' ? 1 : -1)))
      this.anchor = r1
      this.sel = new Set([this.at(r1)])
      const gb2 = this.grid.querySelector('.gb') as HTMLElement
      if (r1 * ROW < gb2.scrollTop) gb2.scrollTop = r1 * ROW
      else if ((r1 + 1) * ROW > gb2.scrollTop + gb2.clientHeight) gb2.scrollTop = (r1 + 1) * ROW - gb2.clientHeight
      this.renderRows()
    })
  }
}

// bold the characters that the fuzzy match used
function hl(label: string, q: string): string {
  const query = q.toLowerCase().replace(/\s/g, '')
  if (!query) return esc(label)
  let k = 0
  let out = ''
  for (const ch of label) {
    if (k < query.length && ch.toLowerCase() === query[k]) {
      out += `<b>${esc(ch)}</b>`
      k++
    } else out += esc(ch)
  }
  return out
}
