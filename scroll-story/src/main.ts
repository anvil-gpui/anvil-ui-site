import { STEPS, STEP, RS, TOML, TOML_BASE, TERM_NEW, TERM_RUN, BTN, VARIANTS, COLORS, SIZES, visible, removed, source, text, type Chunk } from './story'
import { rust, toml, shell, block, esc } from './highlight'
import { ForgeWindow, score } from './app'
import { Sparks } from './fx'
import { previewHTML } from './previews'
import './previews.css'

const $ = <T extends HTMLElement = HTMLElement>(s: string, r: ParentNode = document) => r.querySelector(s) as T
const $$ = <T extends HTMLElement = HTMLElement>(s: string, r: ParentNode = document) => [...r.querySelectorAll(s)] as T[]
const REPO = 'https://github.com/anvil-gpui/anvil-ui'
const reduceMQ = matchMedia('(prefers-reduced-motion: reduce)')
const reduce = () => reduceMQ.matches
const N = STEPS.length
// share of a step's scroll spent writing its code; the part lands when the code is complete
const WRITE = 0.5

// ---------- story ----------
const story = $('#story')
const MAC = /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent)
const ALT = MAC ? '⌥ Option' : 'Alt'
$$('.altkey').forEach(e => (e.textContent = ALT))
$('.steps').innerHTML = STEPS.map(
  (s, i) => `<article class="sp" id="step-${s.id}" data-i="${i}"><h2>${esc(s.title)}</h2><p>${esc(s.text)}</p></article>`,
).join('')
const prog = $('.prog')
prog.innerHTML = STEPS.map(
  (s, i) => `<li><button data-go="${i}" aria-label="Step ${i + 1} of ${N}: ${esc(s.label)}"><i><b></b></i><span>${esc(s.label)}</span></button></li>`,
).join('')

const forge = new ForgeWindow($('.view > .forge'))
// the finished app as a faint ghost on the first screens, so you know what is being built
const ghost = new ForgeWindow($('.ghostwrap .ghost'))
ghost.setStep(STEP.toasts)
const sparks = new Sparks($('.view'))
forge.onStrike = el => {
  sparks.burst(el)
  const win = $('.view > .forge > .win')
  win.classList.remove('jolt')
  void win.offsetWidth
  win.classList.add('jolt')
}
const ember = $('.ember')
const lines = $('.lines')
const cb = $('.cb')
let cur = -1
let added: HTMLElement[] = []
let shown = -1
let unfold = false
let view: 'auto' | 'rs' = 'auto' // at the last step you can flip the pane to the finished main.rs
let lastT = 0
let lastK = -1

const termLines = (arr: string[], typed: boolean) =>
  arr
    .map((l, i) => `<div class="ln${typed ? ' type' : ''}" style="--d:${i * 0.35}s"><span class="tx">${shell(l)}</span></div>`)
    .join('')

// leading spaces become a sized span, so deep indents can be narrowed on small screens
const indent = (html: string): [number, string] => {
  const m = /^ +/.exec(html)
  return m ? [m[0].length, html.slice(m[0].length)] : [0, html]
}

interface Row {
  ind: number
  html: string
  cls: string
  part: string
  n: number
}
const cache = new Map<string, Row[]>()
function codeRows(chunks: Chunk[], step: number, fmt: (s: string) => string, base = -1, final = false): Row[] {
  const key = `${chunks === RS ? 'rs' : 'toml'}|${step}|${final}|${BTN.variant}${BTN.color}${BTN.size}`
  const hit = cache.get(key)
  if (hit) return hit
  let n = 0
  const rows: Row[] = []
  chunks.forEach((k, ci) => {
    if (final ? !(k.s <= step && (k.u === undefined || step < k.u)) : !visible(k, step)) return
    const del = !final && removed(k, step)
    const add = !final && !del && k.s === step && ci > base
    const src = text(k)
    const body = fmt === rust ? rust(src).split('\n') : src.split('\n').map(fmt)
    for (const b of body) {
      if (!del) n++
      const [ind, h] = indent(b)
      rows.push({ ind, html: h || ' ', cls: add ? ' add' : del ? ' del' : '', part: STEPS[k.s].id, n: del ? 0 : n })
    }
  })
  cache.set(key, rows)
  return rows
}
const rowHTML = (r: Row) =>
  `<div class="ln${r.cls}" data-part="${r.part}" style="--n:${r.ind}"><span class="no">${r.n || ''}</span><span class="mk">${r.cls === ' add' ? '+' : r.cls === ' del' ? '−' : ''}</span><span class="tx">${r.html}</span></div>`

// like a pull request: show what changed with two lines of context, fold the rest
function folded(rows: Row[]): string {
  const keep = new Uint8Array(rows.length)
  rows.forEach((r, i) => {
    if (r.cls) for (let k = Math.max(0, i - 2); k <= Math.min(rows.length - 1, i + 2); k++) keep[k] = 1
  })
  let out = ''
  for (let i = 0; i < rows.length; ) {
    if (keep[i]) {
      out += rowHTML(rows[i++])
      continue
    }
    let j = i
    while (j < rows.length && !keep[j]) j++
    if (j - i < 5) for (; i < j; i++) out += rowHTML(rows[i])
    else {
      out += `<button class="ln fold" data-unfold><span class="no"></span><span class="mk">⋯</span><span class="tx">${j - i} unchanged lines</span></button>`
      i = j
    }
  }
  return out
}

function lineCount(step: number) {
  return step >= STEP.window ? source(Math.min(step, STEP.palette)).trimEnd().split('\n').length : 0
}

function compileHTML(k: number): string {
  const w = 24
  const a = Math.round(k * w)
  const bar = k < 1 ? [`    Building [${'='.repeat(Math.max(0, a - 1))}>${' '.repeat(w - a)}]`] : []
  const done = k < 1 ? TERM_RUN.slice(0, 1 + Math.floor(k * 2.2)) : TERM_RUN
  return termLines([...TERM_NEW, ''], false) + termLines(done, false) + termLines(bar, false)
}

function renderCode(step: number) {
  const s = STEPS[step]
  const pane = step === STEP.run && view === 'rs' ? 'rs' : s.pane
  for (const t of $$<HTMLButtonElement>('.tabs [data-pane]')) {
    t.classList.toggle('on', t.dataset.pane === pane)
    t.setAttribute('aria-pressed', String(t.dataset.pane === pane))
    t.disabled = step !== STEP.run
  }
  let html = ''
  if (pane === 'term') html = step === STEP.run ? compileHTML(1) : termLines(TERM_NEW, true)
  else if (pane === 'toml') html = codeRows(TOML, step, toml, TOML_BASE - 1).map(rowHTML).join('')
  else if (step === STEP.run) html = codeRows(RS, STEP.palette, rust, -1, true).map(rowHTML).join('')
  else {
    const rows = codeRows(RS, step, rust)
    html = unfold || step === STEP.window ? rows.map(rowHTML).join('') : folded(rows)
  }
  lines.innerHTML = html
  lines.dataset.pane = pane
  added = $$('.ln.add', lines)
  shown = -1
  if (pane === 'term' || step === STEP.run) cb.scrollTop = 0
  lastK = -1
}

function setMeta(step: number, writing: boolean) {
  const n = lineCount(step) - (writing ? added.length - Math.max(0, shown) : 0)
  const comps = ['sidebar', 'topbar', 'grid', 'chart', 'toasts', 'palette'].filter(id => step >= STEP[id]).length + (step >= STEP.topbar ? 1 : 0)
  $('.meta').textContent = n > 0 ? `${n} lines${comps ? `, ${comps} component${comps === 1 ? '' : 's'}` : ''}` : ''
}

// the code pane glides toward the line being written instead of jumping
let target = 0
let gliding = 0
function glide() {
  const d = target - cb.scrollTop
  if (Math.abs(d) < 1 || reduce()) {
    cb.scrollTop = target
    gliding = 0
    return
  }
  cb.scrollTop += d * 0.22
  gliding = requestAnimationFrame(glide)
}
function scrollCodeTo(y: number) {
  target = Math.max(0, Math.min(y, cb.scrollHeight - cb.clientHeight))
  if (!gliding) gliding = requestAnimationFrame(glide)
}

// reveal the first k added lines of this step; the file grows as you scroll
function reveal(t: number) {
  lastT = t
  const step = cur
  if (step === STEP.run) {
    // the compile beat: the first third of the step builds, then the window goes live
    const k = reduce() ? 1 : Math.round(Math.min(1, t / 0.32) * 48) / 48
    if (view === 'auto' && k !== lastK) lines.innerHTML = compileHTML(k)
    lastK = k
    forge.setStep(k >= 1 ? step : step - 1)
    if (k < 1) forge.closePalette()
    $('.tabs').classList.toggle('building', k < 1)
    return
  }
  if (STEPS[step].pane === 'term') {
    forge.setStep(step)
    return
  }
  const total = added.length
  const k = reduce() ? total : Math.min(total, Math.ceil((t / WRITE) * total))
  if (k !== shown) {
    added.forEach((el, i) => {
      el.classList.toggle('pend', i >= k)
      el.classList.toggle('caret', i === k - 1 && k < total)
    })
    shown = k
    const anchor = (k > 0 ? added[k - 1] : added[0]?.previousElementSibling) as HTMLElement | null
    const tgt = anchor ?? lines.querySelector<HTMLElement>('.del')
    if (tgt) scrollCodeTo(tgt.offsetTop - cb.clientHeight * 0.55)
    setMeta(step, true)
  }
  forge.setStep(k >= total ? step : step - 1)
}

let srT = 0
function setStep(step: number) {
  if (step === cur) return
  const s = STEPS[step]
  const capin = $('.capin')
  // the hero keeps its title as one run of text so the heat sweep can paint across it
  $('.ct').innerHTML =
    step === 0
      ? esc(s.title)
      : s.title
          .split(' ')
          .map((w, i) => `<span class="w" style="--i:${i}">${esc(w)}</span>`)
          .join(' ')
  $('.cx').textContent = s.text
  capin.classList.remove('in')
  void capin.offsetWidth
  capin.classList.add('in')
  story.classList.toggle('hero', step === 0)
  story.dataset.step = s.id
  const src = $<HTMLAnchorElement>('.src')
  src.classList.toggle('off', !s.component)
  if (s.component) {
    src.href = `${REPO}/blob/main/src/${s.component}.rs`
    src.textContent = `Read src/${s.component}.rs`
  }
  $$('.prog button').forEach((b, i) => {
    b.classList.toggle('done', i < step)
    b.classList.toggle('on', i === step)
    const bar = b.querySelector('b') as HTMLElement
    bar.style.transform = `scaleX(${i < step ? 1 : 0})`
    if (i === step) b.setAttribute('aria-current', 'step')
    else b.removeAttribute('aria-current')
  })
  $('.types').hidden = step !== STEP.topbar
  if (step < STEP.window && forge.xray) forge.setXray(false)
  $('.xhint').classList.toggle('off', step < STEP.window)
  if (step !== STEP.run) view = 'auto'
  // the typo only lives on its own step; anywhere else the code should compile
  if (step !== STEP.topbar && BTN.variant === 'Soild') {
    BTN.variant = 'Solid'
    renderTypes()
    forge.setButton(BTN)
  }
  unfold = false
  cur = step
  renderCode(step)
  setMeta(step, false)
  if (step !== STEP.topbar) $('.rerr').hidden = true
  else showErr()
  clearTimeout(srT)
  srT = window.setTimeout(() => ($('#sr-step').textContent = `Step ${step + 1} of ${N}: ${s.label}. ${s.title}`), 700)
}

let ticking = false
function frame() {
  ticking = false
  const r = story.getBoundingClientRect()
  const span = story.offsetHeight - innerHeight
  const p = Math.min(0.99999, Math.max(0, -r.top / Math.max(1, span)))
  const i = Math.floor(p * N)
  const t = p * N - i
  setStep(i)
  reveal(t)
  const bar = prog.querySelector<HTMLElement>('.on b')
  if (bar) bar.style.transform = `scaleX(${0.06 + t * 0.94})`
  ember.style.opacity = String(0.25 + p * 0.75)
}
const onScroll = () => {
  if (!ticking) {
    ticking = true
    requestAnimationFrame(frame)
  }
}
addEventListener('scroll', onScroll, { passive: true })
addEventListener('resize', onScroll)

const goTo = (i: number, at = 0.75) => {
  const span = story.offsetHeight - innerHeight
  const y = story.offsetTop + ((i + at) / N) * span
  scrollTo({ top: y, behavior: reduce() ? 'auto' : 'smooth' })
}
prog.addEventListener('click', e => {
  const b = (e.target as HTMLElement).closest<HTMLElement>('[data-go]')
  if (b) goTo(+b.dataset.go!)
})
lines.addEventListener('click', e => {
  if (!(e.target as HTMLElement).closest('[data-unfold]')) return
  unfold = true
  const keep = cb.scrollTop
  renderCode(cur)
  shown = -1
  reveal(lastT)
  cb.scrollTop = keep
})
$('.tabs').addEventListener('click', e => {
  const b = (e.target as HTMLElement).closest<HTMLElement>('[data-pane]')
  if (!b || cur !== STEP.run) return
  view = b.dataset.pane === 'rs' ? 'rs' : 'auto'
  renderCode(cur)
  reveal(lastT)
})
setStep(0)
frame()

// ---------- code <-> window ----------
function lightCode(part: string | null, scroll: boolean) {
  for (const l of $$('.ln.lit', lines)) l.classList.remove('lit')
  lines.classList.toggle('linking', !!part)
  if (!part) return
  const ls = $$(`.ln[data-part="${part}"]:not(.pend)`, lines)
  ls.forEach(l => l.classList.add('lit'))
  if (scroll && ls[0]) scrollCodeTo(ls[0].offsetTop - 24)
}
forge.onPart = (part, click) => lightCode(part, click)
lines.addEventListener('pointerover', e => {
  const part = (e.target as HTMLElement).closest<HTMLElement>('.ln')?.dataset.part ?? null
  if (lines.dataset.pane !== 'rs') return
  forge.highlight(part && cur >= STEP[part] ? part : null)
})
lines.addEventListener('pointerleave', () => forge.highlight(null))

// hold Alt (Option on a Mac) for X-ray
let held = false
addEventListener('keydown', e => {
  if (e.key === 'Alt' && !e.repeat && cur >= STEP.window && inStory()) {
    e.preventDefault()
    if (!forge.xray) {
      held = true
      forge.setXray(true)
    }
  }
})
addEventListener('keyup', e => {
  if (e.key === 'Alt' && held) {
    e.preventDefault()
    held = false
    forge.setXray(false)
    lightCode(null, false)
  }
})
addEventListener('blur', () => {
  if (held) {
    held = false
    forge.setXray(false)
  }
})
const inStory = () => {
  const r = story.getBoundingClientRect()
  return r.top < innerHeight * 0.5 && r.bottom > innerHeight * 0.5
}

// ---------- typed pickers ----------
const types = $('.types')
const seg = (name: string, key: 'variant' | 'color' | 'size', opts: readonly string[]) =>
  `<div class="tp"><span>${name}::</span><div class="tseg" role="radiogroup" aria-label="${name}">${opts
    .map(
      o =>
        `<button role="radio" data-k="${key}" data-v="${o}" aria-checked="${BTN[key] === o}" tabindex="${BTN[key] === o ? 0 : -1}"${o === 'Soild' ? ' class="typo" title="A typo, on purpose"' : ''}>${o}</button>`,
    )
    .join('')}</div></div>`
function renderTypes() {
  types.innerHTML = seg('Variant', 'variant', VARIANTS) + seg('Color', 'color', COLORS) + seg('Size', 'size', SIZES)
}
renderTypes()

// the real rustc error for Variant::Soild, captured from cargo check against anvil-ui
function showErr() {
  const box = $('.rerr')
  if (BTN.variant !== 'Soild') return void (box.hidden = true)
  const ln = $$('.ln', lines).find(l => /Variant::Soild/.test(l.textContent ?? ''))
  const no = ln?.querySelector('.no')?.textContent ?? ''
  box.hidden = false
  box.innerHTML = `<b>error[E0599]</b>: no variant, associated function, or constant named <code>Soild</code> found for enum <code>anvil_ui::button::Variant</code> in the current scope
<span class="at">  --&gt; src/main.rs:${esc(no)}</span>
<i>help</i>: there is a variant with a similar name: <code>Solid</code>`
  ln?.classList.add('bad')
}
types.addEventListener('click', e => {
  const b = (e.target as HTMLElement).closest<HTMLElement>('[data-k]')
  if (!b) return
  const k = b.dataset.k as 'variant' | 'color' | 'size'
  BTN[k] = b.dataset.v!
  renderTypes()
  ;($(`[data-k="${k}"][data-v="${b.dataset.v}"]`, types) as HTMLElement).focus()
  forge.setButton(BTN)
  const keep = cb.scrollTop
  renderCode(cur)
  shown = -1
  reveal(1)
  cb.scrollTop = keep
  for (const l of $$('.ln', lines)) {
    const tx = l.textContent ?? ''
    if (/Button::new\("deploy"|use anvil_ui::\{?Button|\.variant\(|\.size\(Size|\.color\(Color/.test(tx)) {
      l.classList.add('flash')
      if (/Button::new\("deploy"/.test(tx)) scrollCodeTo(l.offsetTop - cb.clientHeight * 0.45)
    }
  }
  showErr()
  setMeta(cur, false)
})
types.addEventListener('keydown', e => {
  const b = (e.target as HTMLElement).closest<HTMLElement>('[data-k]')
  if (!b || (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft')) return
  e.preventDefault()
  const sib = (e.key === 'ArrowRight' ? b.nextElementSibling : b.previousElementSibling) as HTMLElement | null
  sib?.click()
})

// keyboard: Ctrl K opens the palette when the app is live, otherwise searches components
let kbTo = 0
let kbAt = 0
addEventListener('keydown', e => {
  const typing = (e.target as HTMLElement).closest('input, textarea, [contenteditable], .grid, .tseg')
  if (!typing && !e.ctrlKey && !e.metaKey && !e.altKey && inStory() && !forge.live && (e.key === 'ArrowRight' || e.key === 'ArrowLeft')) {
    e.preventDefault()
    const base = performance.now() - kbAt < 900 ? kbTo : cur
    kbTo = Math.max(0, Math.min(N - 1, base + (e.key === 'ArrowRight' ? 1 : -1)))
    kbAt = performance.now()
    goTo(kbTo)
  }
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
    e.preventDefault()
    if (forge.live && inStory()) forge.togglePalette()
    else if (cur >= STEP.palette && inStory()) goTo(STEP.run)
    else {
      $('#q').focus({ preventScroll: true })
      $('#components').scrollIntoView({ behavior: reduce() ? 'auto' : 'smooth' })
    }
  }
  if (e.key === 'Escape') {
    if (forge.live) forge.closePalette()
    if (forge.xray) forge.setXray(false)
  }
})

// ---------- copy ----------
const note = $('.toastmsg')
let noteT = 0
function say(msg: string) {
  note.textContent = msg
  note.classList.add('on')
  clearTimeout(noteT)
  noteT = window.setTimeout(() => note.classList.remove('on'), 1800)
}
async function copy(t: string, what: string) {
  try {
    await navigator.clipboard.writeText(t)
    say(`Copied ${what}`)
  } catch {
    say('Copying is blocked here. Select the text and copy it instead.')
  }
}
const plain = (pre: HTMLElement) =>
  (pre.dataset.raw ?? pre.textContent ?? '')
    .split('\n')
    .map(l => l.replace(/^\$ /, ''))
    .join('\n')

for (const pre of $$('pre[data-lang]')) {
  pre.dataset.raw = pre.textContent ?? ''
  pre.innerHTML = block(pre.textContent ?? '', pre.dataset.lang as 'rust')
}
document.addEventListener('click', e => {
  const t = e.target as HTMLElement
  const b = t.closest<HTMLElement>('[data-copy]')
  if (b) {
    const pre = $(`pre[data-id="${b.dataset.copy}"]`)
    copy(plain(pre), b.closest('.snip')?.querySelector('.sh span')?.textContent ?? 'code')
  }
  if (t.closest('[data-copy-src]')) {
    const v = BTN.variant
    if (v === 'Soild') BTN.variant = 'Solid'
    copy(source(Math.max(STEP.window, Math.min(cur, STEP.palette))), 'main.rs')
    BTN.variant = v
  }
  const ex = t.closest<HTMLElement>('[data-ex]')
  if (ex) copy(`cargo run --example ${ex.dataset.ex}`, `cargo run --example ${ex.dataset.ex}`)
})

// ---------- count-up facts ----------
const io = new IntersectionObserver(
  es => {
    for (const en of es) {
      if (!en.isIntersecting) continue
      io.unobserve(en.target)
      const el = en.target as HTMLElement
      if (el.dataset.count) countUp(el)
      if (el.classList.contains('agterm')) playTerm()
    }
  },
  { threshold: 0.4 },
)
function countUp(el: HTMLElement) {
  const to = +el.dataset.count!
  const fmt = (v: number) => Math.round(v).toLocaleString('en-US')
  if (reduce()) return void (el.textContent = fmt(to))
  const t0 = performance.now()
  const go = (now: number) => {
    const k = Math.min(1, (now - t0) / 1100)
    el.textContent = fmt(to * (1 - (1 - k) ** 3))
    if (k < 1) requestAnimationFrame(go)
  }
  requestAnimationFrame(go)
}
$$('[data-count]').forEach(el => io.observe(el))

// ---------- component index ----------
interface Comp {
  name: string
  summary: string
  kind: 'element' | 'entity'
  api: string
}
const cards = $('.cards')
const q = $<HTMLInputElement>('#q')
let comps: Comp[] = []
let kind = ''
const title = (n: string) => (n.charAt(0).toUpperCase() + n.slice(1)).replace(/_/g, ' ')

const md = (t: string) => esc(t).replace(/`([^`]+)`/g, '<code>$1</code>')
let built = false
function buildCards() {
  cards.innerHTML =
    comps
      .map(
        c => `<article class="cc" data-name="${c.name}">
        <div class="pv" aria-hidden="true">${previewHTML(c.name) ?? ''}</div>
        <div class="ch"><h3>${esc(title(c.name))}</h3><span class="chip ${c.kind}">${c.kind === 'entity' ? 'Entity' : 'Element'}</span></div>
        <p>${md(c.summary)}</p>
        <div class="cf">
          <button class="ex" data-ex="${c.name}" aria-label="Copy cargo run --example ${c.name}"><code>cargo run --example ${c.name}</code></button>
          <span class="acts"><button class="tg" data-api="${c.name}" aria-expanded="false">API</button><a href="${REPO}/blob/main/src/${c.name}.rs" target="_blank" rel="noopener">Source<span class="sr"> of ${esc(title(c.name))}</span></a></span>
        </div>
      </article>`,
      )
      .join('') + `<p class="none" hidden></p>`
  built = true
}
function renderCards() {
  if (!built) buildCards()
  const query = q.value.trim()
  const rank = new Map<string, number>()
  comps.forEach((c, i) => {
    if (kind && c.kind !== kind) return
    if (!query) return void rank.set(c.name, i)
    const a = score(query, title(c.name))
    const hit = a !== null ? 1000 - a : c.summary.toLowerCase().includes(query.toLowerCase()) ? 2000 + i : null
    if (hit !== null) rank.set(c.name, hit)
  })
  for (const el of $$('.cc', cards)) {
    const r = rank.get(el.dataset.name!)
    el.hidden = r === undefined
    el.style.order = String(r ?? 0)
  }
  const none = $('.none', cards)
  none.hidden = rank.size > 0
  none.textContent = `Nothing matches "${query}". Try fewer letters.`
  $('.count').textContent = query || kind ? `${rank.size} of %TOTAL% match` : '%TOTAL% components'
}
cards.addEventListener('click', e => {
  const b = (e.target as HTMLElement).closest<HTMLElement>('[data-api]')
  if (!b) return
  const n = b.dataset.api!
  const card = b.closest('.cc') as HTMLElement
  const open = card.classList.toggle('open')
  b.textContent = open ? 'Hide API' : 'API'
  b.setAttribute('aria-expanded', String(open))
  let pre = card.querySelector<HTMLElement>('.api')
  if (!pre) {
    card.insertAdjacentHTML('beforeend', `<pre class="api" tabindex="0">${rust(comps.find(c => c.name === n)!.api)}</pre>`)
    pre = card.querySelector<HTMLElement>('.api')!
  }
  pre.hidden = !open
})
q.addEventListener('input', renderCards)
$('.seg').addEventListener('click', e => {
  const b = (e.target as HTMLElement).closest<HTMLElement>('[data-kind]')
  if (!b) return
  kind = b.dataset.kind!
  $$('.seg button').forEach(x => x.setAttribute('aria-checked', String(x === b)))
  renderCards()
})
addEventListener('claude:export', ((e: CustomEvent) => {
  e.detail?.setRows?.(
    '.cards',
    comps.map(c => ({ Component: title(c.name), Kind: c.kind, Summary: c.summary, Example: `cargo run --example ${c.name}`, Source: `${REPO}/blob/main/src/${c.name}.rs` })),
  )
}) as EventListener)

// ---------- agents terminal: what get_component sends back ----------
const term = $('.agterm pre')
let termDone = false
function playTerm() {
  if (termDone || !comps.length) return
  termDone = true
  const api = comps.find(c => c.name === 'sonner')!.api.split('\n')
  const head = ['<i class="p">&gt;</i> <b>get_component</b> <i class="s">{ "name": "sonner" }</i>', '']
  const body = api.slice(0, 22).map(l => rust(l))
  const all = [...head, ...body, `<i class="c">// ...and ${api.length - 22} more lines, then the full example</i>`]
  if (reduce()) return void (term.innerHTML = all.join('\n'))
  let i = 0
  const step = () => {
    term.innerHTML = all.slice(0, ++i).join('\n') + (i < all.length ? '\n<i class="cur"></i>' : '')
    if (i < all.length) setTimeout(step, i < 2 ? 380 : 45)
  }
  step()
}

fetch('./components.json')
  .then(r => r.json())
  .then((d: Comp[]) => {
    comps = d
    renderCards()
    io.observe($('.agterm'))
  })
  .catch(() => {
    cards.innerHTML = `<p class="none">The component list did not load. It is also on <a href="${REPO}#components">GitHub</a>.</p>`
  })
