// Static, decorative thumbnails of each Anvil component as it draws in the dark theme.
// Every class is prefixed `pv-` and styled in previews.css under the `.pv` wrapper.

const I: Record<string, string> = {
  chev: '<path d="M4 6l4 4 4-4"/>',
  right: '<path d="M6 4l4 4-4 4"/>',
  left: '<path d="M10 4l-4 4 4 4"/>',
  check: '<path d="M3.5 8.5l3 3 6-7"/>',
  x: '<path d="M4.5 4.5l7 7M11.5 4.5l-7 7"/>',
  plus: '<path d="M8 3.5v9M3.5 8h9"/>',
  minus: '<path d="M3.5 8h9"/>',
  search: '<circle cx="7" cy="7" r="4.25"/><path d="M10.2 10.2L13 13"/>',
  clock: '<circle cx="8" cy="8" r="5.5"/><path d="M8 5v3.2l2 1.3"/>',
  cal: '<rect x="2.5" y="3.5" width="11" height="10" rx="2"/><path d="M2.5 6.5h11M5.5 2v3M10.5 2v3"/>',
  home: '<path d="M3 7.5L8 3l5 4.5V13H3z"/>',
  inbox: '<path d="M2.5 9.5l1.5-6h8l1.5 6v3.5h-11zM2.5 9.5h3.5l1 1.5h2l1-1.5h3.5"/>',
  folder: '<path d="M2 4.5a1 1 0 011-1h3l1.5 1.5H13a1 1 0 011 1V12a1 1 0 01-1 1H3a1 1 0 01-1-1z"/>',
  file: '<path d="M4 2h5l3 3v9H4z"/><path d="M9 2v3h3"/>',
  grip: '<circle cx="6" cy="4" r=".6"/><circle cx="10" cy="4" r=".6"/><circle cx="6" cy="8" r=".6"/><circle cx="10" cy="8" r=".6"/><circle cx="6" cy="12" r=".6"/><circle cx="10" cy="12" r=".6"/>',
  upload: '<path d="M8 10.5V3M5 6l3-3 3 3M3 10.5V13h10v-2.5"/>',
  gear: '<circle cx="8" cy="8" r="2.2"/><path d="M8 1.8v2M8 12.2v2M1.8 8h2M12.2 8h2M3.6 3.6L5 5M11 11l1.4 1.4M3.6 12.4L5 11M11 5l1.4-1.4"/>',
  sun: '<circle cx="8" cy="8" r="2.8"/><path d="M8 1.5v1.5M8 13v1.5M1.5 8H3M13 8h1.5M3.4 3.4l1 1M11.6 11.6l1 1M3.4 12.6l1-1M11.6 4.4l1-1"/>',
  moon: '<path d="M13 9.5A5.5 5.5 0 016.5 3a5.5 5.5 0 106.5 6.5z"/>',
  bell: '<path d="M4 11V7a4 4 0 018 0v4l1 1.5H3zM6.5 14h3"/>',
  layers: '<path d="M8 2.5l6 3-6 3-6-3zM2 8.5l6 3 6-3"/>',
  info: '<circle cx="8" cy="8" r="6"/><path d="M8 7.2V11M8 5v.2"/>',
  alert: '<path d="M8 2.5l6 11H2zM8 6.5v3.2M8 11.6v.2"/>',
  rocket: '<path d="M9.5 2.5c2.5 0 4 1.5 4 4-1 2.5-3.5 4.5-5.5 5.5L4 8c1-2 3-4.5 5.5-5.5zM4 8l-1.8.6L4 6M8 12l-.6 1.8L10 12"/>',
};
const ic = (n: string, c = ''): string =>
  `<svg class="pv-i${c ? ' ' + c : ''}" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">${I[n]}</svg>`;
const btn = (t: string, m = ''): string => `<span class="pv-b ${m}">${t}</span>`;
const kbd = (...k: string[]): string => k.map((x) => `<span class="pv-kbd">${x}</span>`).join('<span class="pv-plus">+</span>');
const cb = (on: boolean, m = ''): string => `<span class="pv-cb${on ? ' pv-on' : ''} ${m}">${on ? ic('check') : ''}</span>`;
const sw = (on: boolean, m = ''): string => `<span class="pv-sw${on ? ' pv-on' : ''} ${m}"><i></i></span>`;
const mi = (label: string, right = '', m = ''): string =>
  `<div class="pv-mi ${m}"><span class="pv-el">${label}</span>${right ? `<span class="pv-sc">${right}</span>` : ''}</div>`;
const chip = (t: string, m = ''): string => `<span class="pv-chip ${m}">${t}${ic('x')}</span>`;
const STAR = '<path d="M12 2.6l2.9 5.9 6.5.95-4.7 4.6 1.1 6.5L12 17.5l-5.8 3.05 1.1-6.5-4.7-4.6 6.5-.95z"/>';
const star = (f: number): string =>
  `<span class="pv-st"><svg viewBox="0 0 24 24">${STAR}</svg>${f ? `<span style="width:${f * 100}%"><svg viewBox="0 0 24 24">${STAR}</svg></span>` : ''}</span>`;

// smooth path through evenly spaced y values on a 100-wide box
const curve = (ys: number[]): string => {
  const step = 100 / (ys.length - 1);
  let d = `M0 ${ys[0]}`;
  for (let i = 1; i < ys.length; i++) {
    const x0 = (i - 1) * step, x1 = i * step, xm = (x0 + x1) / 2;
    d += ` C${xm.toFixed(2)} ${ys[i - 1]} ${xm.toFixed(2)} ${ys[i]} ${x1.toFixed(2)} ${ys[i]}`;
  }
  return d;
};

function chart(): string {
  const stars = [57, 55.5, 53, 51, 47.5, 43, 37, 32.5, 27, 19, 9];
  const forks = [59, 58.8, 58.5, 58.2, 57.8, 57.4, 56.8, 56.2, 55.6, 54.8, 54];
  const line = curve(stars);
  const grid = [0, 20, 40, 60].map((y) => `<path d="M0 ${y}H100" stroke="#27272a" stroke-width="1" vector-effect="non-scaling-stroke"/>`).join('');
  return `<div class="pv-ch pv-w2">
<div class="pv-ch-y"><span>600</span><span>400</span><span>200</span><span>0</span></div>
<div class="pv-ch-p"><svg viewBox="0 0 100 60" preserveAspectRatio="none" fill="none"><defs><linearGradient id="pv-chg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#006fee" stop-opacity=".45"/><stop offset="1" stop-color="#006fee" stop-opacity="0"/></linearGradient></defs>${grid}<path d="${line} L100 60 L0 60Z" fill="url(#pv-chg)"/><path d="${line}" stroke="#006fee" stroke-width="2" vector-effect="non-scaling-stroke"/><path d="${curve(forks)}" stroke="#17c964" stroke-width="2" vector-effect="non-scaling-stroke"/></svg>
<i class="pv-ch-x" style="left:60%"></i><i class="pv-ch-d" style="left:60%;top:61.7%"></i><i class="pv-ch-d pv-s" style="left:60%;top:94.6%"></i>
<div class="pv-ch-tip" style="right:calc(40% + 7px)">Aug<br><i class="pv-dot"></i>Stars<b>230</b><br><i class="pv-dot pv-s"></i>Forks<b>26</b></div></div>
<div class="pv-ch-xl"><span>Jan</span><span>Mar</span><span>May</span><span>Jul</span><span>Sep</span><span>Nov</span></div></div>`;
}

function datePicker(): string {
  let h = `<div class="pv-cal"><div class="pv-cal-h">December 2026<span>${ic('left')}${ic('right')}</span></div>`;
  h += ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'].map((d) => `<span class="pv-wd">${d}</span>`).join('');
  for (let i = 0; i < 35; i++) {
    const out = i < 2 || i > 32;
    const d = i < 2 ? 29 + i : out ? i - 32 : i - 1;
    const c = out ? 'pv-out' : d === 13 ? 'pv-sel' : d === 17 ? 'pv-td' : '';
    h += `<span class="pv-dc ${c}">${d}</span>`;
  }
  return h + '</div>';
}

function dateRange(): string {
  let g = '<div class="pv-dr">' + ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'].map((d) => `<span class="pv-wd">${d}</span>`).join('');
  for (let d = 13; d <= 26; d++) {
    const dow = (d - 13) % 7;
    let c = '';
    if (d === 15) c = 'pv-rs';
    else if (d === 23) c = 'pv-re';
    else if (d > 15 && d < 23) c = 'pv-rg' + (dow === 0 ? ' pv-rl' : dow === 6 ? ' pv-rr' : '');
    g += `<span class="${c}">${d}</span>`;
  }
  return `<div class="pv-c pv-w" style="gap:8px"><div class="pv-in">${ic('cal')}<span class="pv-el">Dec 15 &ndash; Dec 23, 2026</span><span class="pv-sp"></span>${ic('chev')}</div>${g}</div></div>`;
}

function heatmap(): string {
  let s = 11;
  const rnd = (): number => (s = (s * 16807) % 2147483647) / 2147483647;
  const col = ['#27272a', '#0a2a55', '#0b4290', '#0a5ccc', '#2b86ff'];
  let r = '';
  for (let w = 0; w < 26; w++) {
    for (let d = 0; d < 7; d++) {
      const v = rnd() + w / 70 - (d === 0 || d === 6 ? 0.25 : 0);
      const l = v < 0.35 ? 0 : v < 0.58 ? 1 : v < 0.78 ? 2 : v < 0.92 ? 3 : 4;
      r += `<rect x="${w * 11}" y="${d * 11}" width="8.5" height="8.5" rx="2.2" fill="${col[l]}"/>`;
    }
  }
  return `<div class="pv-hm"><div class="pv-hm-m"><span>Jul</span><span>Aug</span><span>Sep</span><span>Oct</span><span>Nov</span><span>Dec</span></div>
<svg viewBox="0 0 284.5 74.5">${r}</svg>
<div class="pv-hm-f"><span>578 contributions in 26 weeks</span><span class="pv-hm-lg pv-h3">Less${col.map((c) => `<i style="background:${c}"></i>`).join('')}More</span></div></div>`;
}

function monthView(): string {
  const ev: Record<number, string> = {
    9: '<i class="pv-ev pv-df2">Review</i>',
    11: '<i class="pv-ev">Sprint</i>',
    16: '<i class="pv-ev pv-d">Release v0.2</i>',
    19: '<i class="pv-ev">Demo</i>',
    23: '<i class="pv-ev pv-d">Offsite</i>',
    26: '<i class="pv-ev pv-df2">Retro</i>',
  };
  let g = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((d) => `<span class="pv-wd">${d}</span>`).join('');
  for (let d = 7; d <= 27; d++) g += d === 17 ? `<span class="pv-tdy"><em>17</em></span>` : `<span>${d}${ev[d] || ''}</span>`;
  return `<div class="pv-mv"><div class="pv-mv-h">December 2026<span><i>&lsaquo;</i><i>Today</i><i>&rsaquo;</i></span></div><div class="pv-mv-g">${g}</div></div>`;
}

const LAND = `<svg viewBox="0 0 300 120" preserveAspectRatio="xMidYMid slice"><defs><linearGradient id="pv-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0b1640"/><stop offset=".55" stop-color="#4b2a85"/><stop offset="1" stop-color="#f0743e"/></linearGradient></defs><rect width="300" height="120" fill="url(#pv-sky)"/><circle cx="196" cy="70" r="17" fill="#ffc27a"/><path d="M0 84L38 56 70 76 112 40 152 80 192 60 232 84 272 52 300 68V120H0z" fill="#22185a"/><path d="M0 98L60 80 120 96 180 76 240 94 300 82V120H0z" fill="#0d0a26"/></svg>`;

const P: Record<string, () => string> = {
  accordion: () => `<div class="pv-acc pv-w">
<div class="pv-acc-i"><div class="pv-acc-h">Is it native?${ic('chev')}</div><div class="pv-acc-b pv-el">Yes. GPUI draws every pixel on the GPU.</div></div>
<div class="pv-acc-i"><div class="pv-acc-h">Does it theme?${ic('right')}</div></div>
<div class="pv-acc-i"><div class="pv-acc-h">Is it free?${ic('right')}</div></div></div>`,

  alert: () => `<div class="pv-c pv-w" style="gap:7px">
<div class="pv-al"><span class="pv-al-ic">i</span><div style="min-width:0"><b>Build passed</b><span class="pv-el">All %TOTAL% components compiled.</span></div>${ic('x', 'pv-x')}</div>
<div class="pv-al pv-d"><span class="pv-al-ic">!</span><div style="min-width:0"><b>Deploy failed</b><span class="pv-el">Retrying in 30 seconds.</span></div>${ic('x', 'pv-x')}</div></div>`,

  autocomplete: () => `<div class="pv-c pv-w" style="gap:5px">
<div class="pv-in pv-foc">${ic('search')}<span>Ca<i class="pv-caret"></i></span></div>
<div class="pv-menu">${mi('<b>Ca</b>pybara', 'Rodent', 'pv-on')}${mi('<b>Ca</b>racal', 'Cat')}${mi('<b>Ca</b>ssowary', 'Bird')}</div></div>`,

  avatar: () => `<div class="pv-c" style="align-items:center;gap:12px">
<div class="pv-r pv-nw" style="gap:12px"><span class="pv-av pv-lg pv-p">AL</span><span class="pv-av pv-lg pv-ring">GH</span>
<span class="pv-avg"><span class="pv-av">AT</span><span class="pv-av pv-p">ED</span><span class="pv-av pv-d">BL</span><span class="pv-av pv-more">+3</span></span></div>
<div class="pv-r pv-nw" style="gap:9px"><span class="pv-av pv-p">AL</span><span class="pv-c" style="gap:0"><b>Ada Lovelace</b><span class="pv-mu" style="font-size:10.5px">ada@anvil.dev</span></span></div></div>`,

  badge: () => `<div class="pv-c" style="align-items:center;gap:12px">
<div class="pv-r pv-nw"><span class="pv-bd pv-p">New</span><span class="pv-bd pv-f">Beta</span><span class="pv-bd pv-o pv-d">Failing</span></div>
<div class="pv-r pv-nw" style="gap:10px"><span class="pv-bd pv-o"><i class="pv-dot pv-s"></i>Online</span><span class="pv-bd pv-fs">v0.1.0</span><span class="pv-cnt">${ic('bell')}<b>3</b></span></div></div>`,

  breadcrumbs: () => `<div class="pv-c" style="align-items:center;gap:9px">
<span class="pv-bc">Projects<s>/</s>anvil-ui<s>/</s><b>src</b></span>
<span class="pv-bc pv-bc-s">${ic('home')}<s>&rsaquo;</s>&hellip;<s>&rsaquo;</s>src<s>&rsaquo;</s><b>button.rs</b></span>
<span class="pv-bc pv-bc-b">Docs<s>&rsaquo;</s>Guides<s>&rsaquo;</s><b>Theming</b></span></div>`,

  button: () => `<div class="pv-c" style="align-items:center;gap:7px">
<div class="pv-r pv-nw" style="gap:6px">${btn('Default')}${btn('Deploy', 'pv-p')}${btn('Delete', 'pv-d')}</div>
<div class="pv-r pv-nw" style="gap:6px">${btn('Default', 'pv-o')}${btn('Deploy', 'pv-o pv-p')}${btn('Delete', 'pv-o pv-d')}</div>
<div class="pv-r pv-nw" style="gap:6px">${btn('Default', 'pv-f')}${btn('Deploy', 'pv-f pv-p')}${btn('Delete', 'pv-f pv-d')}</div></div>`,

  card: () => `<div class="pv-card"><div class="pv-card-h"><b>Delete project</b><span class="pv-bd pv-o pv-h2" style="height:18px;font-size:9.5px">14 builds</span></div>
<div class="pv-card-b">This removes anvil-ui and every build it produced.</div>
<div class="pv-card-f">${btn('Cancel', 'pv-sm pv-g')}${btn('Delete', 'pv-sm pv-d')}</div></div>`,

  carousel: () => `<div class="pv-car pv-w2"><div class="pv-car-v"><div class="pv-car-t">
<div class="pv-car-s"><b>%TOTAL% components</b><span>From Button to Virtual list</span></div>
<div class="pv-car-s"><b>One theme</b><span>Dark and light</span></div></div>
<span class="pv-car-a" style="left:6px">${ic('left')}</span><span class="pv-car-a" style="right:6px">${ic('right')}</span></div>
<div class="pv-car-dots"><i class="pv-on"></i><i></i><i></i></div></div>`,

  chart,

  chip: () => `<div class="pv-c" style="align-items:center;gap:11px">
<div class="pv-r pv-nw" style="gap:6px">${chip('rust')}${chip('gpui')}${chip('desktop')}</div>
<div class="pv-r pv-nw" style="gap:6px"><span class="pv-chip pv-on" style="padding:0 10px 0 7px">${ic('check')}Windows</span><span class="pv-chip pv-o" style="padding:0 10px">macOS</span><span class="pv-chip pv-o" style="padding:0 10px 0 8px"><i class="pv-dot pv-s"></i>Linux</span></div></div>`,

  checkbox: () => `<div class="pv-c" style="gap:9px">
<span class="pv-lab">${cb(true)}I agree to the terms</span>
<span class="pv-lab">${cb(true)}Email me release notes</span>
<span class="pv-lab">${cb(false)}Share usage data</span>
<span class="pv-lab">${cb(true, 'pv-d')}Delete old builds</span></div>`,

  code_block: () => `<div class="pv-code pv-w2"><div class="pv-code-h"><span>src/main.rs</span><span><span>rust</span><span>Copy</span></span></div><div class="pv-code-b">
<div class="pv-ln"><i>1</i><span><span class="pv-xk">use</span> anvil_ui<span class="pv-xp">::{</span><span class="pv-xt">Button</span><span class="pv-xp">,</span> <span class="pv-xt">Theme</span><span class="pv-xp">};</span></span></div>
<div class="pv-ln"><i>2</i><span><span class="pv-xk">fn</span> <span class="pv-xf">main</span><span class="pv-xp">() {</span></span></div>
<div class="pv-ln pv-hl"><i>3</i><span>    cx<span class="pv-xp">.</span><span class="pv-xf">set_global</span><span class="pv-xp">(</span><span class="pv-xt">Theme</span><span class="pv-xp">::</span><span class="pv-xf">dark</span><span class="pv-xp">());</span></span></div>
<div class="pv-ln"><i>4</i><span>    <span class="pv-xt">Button</span><span class="pv-xp">::</span><span class="pv-xf">new</span><span class="pv-xp">(</span><span class="pv-xs">"deploy"</span><span class="pv-xp">)</span></span></div>
<div class="pv-ln"><i>5</i><span>        <span class="pv-xp">.</span><span class="pv-xf">primary</span><span class="pv-xp">()</span> <span class="pv-xc">// ship it</span></span></div></div></div>`,

  color_picker: () => `<div class="pv-cp"><div class="pv-cp-sv"><i style="left:76%;top:16%;background:#3687e2"></i></div>
<div class="pv-cp-r"><div class="pv-cp-hue"><i style="left:59%"></i></div>
<div class="pv-r pv-nw" style="gap:6px"><span class="pv-cp-sw" style="background:#3687e2"></span><span class="pv-in">#3687e2</span></div>
<div class="pv-cp-pre"><i style="background:#e5383b"></i><i style="background:#e8912d"></i><i style="background:#2ecc71"></i><i style="background:#3687e2"></i><i style="background:#9b3ee8"></i></div></div></div>`,

  command: () => `<div class="pv-cmd pv-w"><div class="pv-cmd-in">${ic('search')}<span>theme<i class="pv-caret"></i></span>${kbd('Esc')}</div>
<div class="pv-menu"><div class="pv-glbl">Settings</div>
<div class="pv-mi pv-on">${ic('moon')}<span class="pv-el"><b>Toggle theme</b></span><span class="pv-sc">${kbd('Ctrl', 'T')}</span></div>
<div class="pv-mi">${ic('sun')}<span class="pv-el">Theme: light</span></div></div></div>`,

  context_menu: () => `<i class="pv-ctx"></i><div class="pv-ctx-w"><svg class="pv-ctx-cur" viewBox="0 0 16 16"><path d="M2 1.5l10 6.2-4.4.9-2 4.2z" fill="#fff" stroke="#000" stroke-width="1"/></svg>
<div class="pv-menu">${mi('Copy', 'Ctrl+C', 'pv-hv')}<div class="pv-mi"><span>Show minimap</span>${ic('check', 'pv-ck')}</div>${mi('Share', '&rsaquo;')}<div class="pv-sep"></div>${mi('Delete', 'Del', 'pv-dg')}</div></div>`,

  data_grid: () => {
    const rows: [string, string, string, string, boolean][] = [
      ['82322', 'Alan Turing', '999.99', 'Paused', false],
      ['64643', 'Grace Hopper', '999.98', 'Invited', true],
      ['46964', 'Edsger D.', '999.97', 'Active', true],
      ['29285', 'Barbara L.', '999.96', 'Paused', false],
    ];
    return `<div class="pv-dg pv-w2"><div class="pv-dg-r pv-dg-h"><span class="pv-n pv-h3">ID</span><span>Name</span><span class="pv-n">Amount &darr;</span><span>Status</span></div>${rows
      .map(([id, n, a, s, on]) => `<div class="pv-dg-r${on ? ' pv-on' : ''}"><span class="pv-n pv-h3 pv-mu">${id}</span><span>${n}</span><span class="pv-n">${a}</span><span>${s}</span></div>`)
      .join('')}</div>`;
  },

  date_picker: datePicker,
  date_range: dateRange,

  diff_view: () => `<div class="pv-df pv-w2"><div class="pv-df-h"><span>src/cart.rs</span><span class="pv-ok">+1</span><span style="color:#f31260">&minus;3</span><span class="pv-seg"><span class="pv-on">Unified</span><span>Split</span></span></div><div class="pv-df-b">
<div class="pv-dl"><i>1</i><u> </u><span><span class="pv-xk">pub fn</span> <span class="pv-xf">total</span>(items: &amp;[<span class="pv-xt">Item</span>]) -&gt; <span class="pv-xt">u32</span> {</span></div>
<div class="pv-dl pv-del"><i>2</i><u>-</u><span>    <span class="pv-xk">let mut</span> sum = <span class="pv-xn">0</span>;</span></div>
<div class="pv-dl pv-del"><i>3</i><u>-</u><span>    <span class="pv-xk">for</span> item <span class="pv-xk">in</span> items { sum += item.price }</span></div>
<div class="pv-dl pv-add"><i>2</i><u>+</u><span>    items.<span class="pv-xf">iter</span>().<span class="pv-xf">map</span>(|i| i.price)<em>.<span class="pv-xf">sum</span>()</em></span></div>
<div class="pv-dl"><i>4</i><u> </u><span>}</span></div></div></div>`,

  divider: () => `<div class="pv-c pv-w" style="gap:9px;max-width:240px">
<div><b style="font-size:12.5px">Anvil UI</b><div class="pv-mu" style="font-size:11px">Beautiful components for GPUI</div></div>
<div class="pv-hr"></div>
<div class="pv-r pv-nw" style="justify-content:flex-start;gap:10px;font-size:11.5px">Docs<i class="pv-vr"></i>Blog<i class="pv-vr"></i>Source<i class="pv-vr pv-h2"></i><span class="pv-h2">Crates</span></div>
<div class="pv-dv-l"><i></i><span>VERSION 0.1</span><i></i></div></div>`,

  drawer: () => `<div class="pv-win"><div class="pv-win-bg"><i style="width:40%;height:10px;background:#3f3f46"></i><i style="width:80%"></i><i style="width:70%"></i><i style="width:55%"></i><i style="width:75%"></i></div><div class="pv-scrim"></div>
<div class="pv-drw"><div class="pv-drw-h"><b>Settings</b>${ic('x')}</div>
<div class="pv-drw-row"><span>Theme</span><span style="color:#ecedee">Dark</span></div>
<div class="pv-drw-row"><span>Autosave</span>${sw(true)}</div>
<div class="pv-drw-f">${btn('Cancel', 'pv-sm pv-g')}${btn('Save', 'pv-sm pv-p')}</div></div></div>`,

  dropdown: () => `<div class="pv-c" style="gap:4px;align-items:flex-start;width:176px">
${btn(`Actions ${ic('chev')}`, 'pv-o')}
<div class="pv-menu" style="width:100%">${mi('New file', 'Ctrl+N', 'pv-hv')}${mi('Copy link', 'Ctrl+L')}<div class="pv-sep"></div>${mi('Delete file', 'Del', 'pv-dg')}</div></div>`,

  dropzone: () => `<div class="pv-c pv-w" style="gap:6px">
<div class="pv-dz">${ic('upload')}<b>Drop files or click to browse</b><span class="pv-hint">Up to 5 files, 10 MB each</span></div>
<div class="pv-file">${ic('file')}<span class="pv-el">demo.png</span><span class="pv-sp"></span><span class="pv-mu" style="font-size:10.5px">64.0 KB</span>${ic('x')}<u></u></div></div>`,

  chat: () => `<div class="pv-c pv-w" style="gap:8px"><div class="pv-ch-u">Explain borrowing</div>
<div class="pv-ch-a">A reference <b>borrows</b> a value without taking <span class="pv-m pv-ch-k">ownership</span>.<i class="pv-caret"></i></div>
<div class="pv-r pv-nw"><span class="pv-in pv-sp"><span class="pv-ph">Message</span></span>${btn('Stop', 'pv-d')}</div></div>`,
  donut: () => `<div class="pv-r pv-nw" style="gap:16px"><svg width="96" height="96" viewBox="0 0 100 100" fill="none" stroke-width="16">
<g transform="rotate(-90 50 50)"><circle cx="50" cy="50" r="40" pathLength="100" stroke="#478be9" stroke-dasharray="42 58"/><circle cx="50" cy="50" r="40" pathLength="100" stroke="#28bd53" stroke-dasharray="31 69" stroke-dashoffset="-43"/><circle cx="50" cy="50" r="40" pathLength="100" stroke="#f48825" stroke-dasharray="14 86" stroke-dashoffset="-75"/><circle cx="50" cy="50" r="40" pathLength="100" stroke="#b364d8" stroke-dasharray="9 91" stroke-dashoffset="-90"/></g>
<text x="50" y="55" text-anchor="middle" fill="#ecedee" stroke="none" font-size="15" font-weight="700">9,770</text></svg>
<div class="pv-c pv-dnl">${[['#478be9', 'Direct', '43%'], ['#28bd53', 'Search', '32%'], ['#f48825', 'Referral', '15%'], ['#b364d8', 'Social', '10%']].map(([c, l, p]) => `<div><i style="background:${c}"></i>${l}<span>${p}</span></div>`).join('')}</div></div>`,
  hotkey: () => `<div class="pv-c pv-w"><span class="pv-lbl">Open palette</span><div class="pv-in"><span class="pv-r pv-nw" style="gap:4px">${kbd('Ctrl', 'Shift', 'P')}</span><span class="pv-sp"></span>${ic('x')}</div>
<div class="pv-in" style="border-color:#006fee;color:#4b9bff">Press keys...</div></div>`,
  node_graph: () => {
    const node = (x: number, y: number, t: string, a: string, i: boolean, o: boolean): string =>
      `<g transform="translate(${x} ${y})"><rect width="72" height="34" rx="5" fill="#18181b" stroke="#27272a"/><path d="M0 14V5a5 5 0 015-5h62a5 5 0 015 5v9z" fill="${a}" opacity=".35"/><text x="7" y="10.5">${t}</text>${i ? '<circle cy="24" r="3.5" fill="#3f3f46"/>' : ''}${o ? `<circle cx="72" cy="24" r="3.5" fill="${a}"/>` : ''}</g>`;
    return `<svg class="pv-ng" viewBox="0 0 280 112" width="280" height="112"><g fill="none" stroke="#a1a1aa" stroke-width="1.5"><path d="M74 59C90 59 88 30 104 30M74 59C90 59 88 94 104 94M176 30C192 30 190 59 206 59M176 94C192 94 190 69 206 59"/></g>
${node(2, 35, 'Load', '#4b9bff', false, true)}${node(104, 6, 'Blur', '#17c964', true, true)}${node(104, 70, 'Sharpen', '#17c964', true, true)}${node(206, 35, 'Blend', '#f48825', true, false)}</svg>`;
  },
  tour: () => `<div class="pv-c pv-w" style="align-items:center;gap:7px"><div class="pv-tr-h">${btn('Share', 'pv-p pv-sm')}</div>
<div class="pv-tr-p"><b>Share</b><span class="pv-hint">Invite teammates to this board.</span><div><span class="pv-hint">2 of 4</span><span class="pv-sp"></span>${btn('Back', 'pv-f pv-sm')}${btn('Next', 'pv-p pv-sm')}</div></div></div>`,
  gantt: () => `<div class="pv-gt pv-w2"><div class="pv-gt-l"><div class="pv-gt-hd">Task</div><div>Research</div><div>Design</div><div>&#9670; Sign-off</div><div>Build</div></div>
<div class="pv-gt-t"><div class="pv-gt-row pv-gt-hd"><span>Dec 2026</span><span>14&ndash;23</span></div><div class="pv-gt-row"></div><div class="pv-gt-row"></div><div class="pv-gt-row"></div><div class="pv-gt-row"></div>
<i class="pv-gt-we" style="left:50%;width:20%"></i>
<i class="pv-gt-bar" style="top:22px;left:3%;width:28%"></i>
<i class="pv-gt-dep" style="top:22px;left:31%"></i>
<i class="pv-gt-bar pv-pr" style="top:42px;left:33%;width:34%;--p:62%"></i>
<i class="pv-gt-dep" style="top:42px;left:67%;width:4%"></i>
<i class="pv-gt-ms" style="top:62px;left:73%"></i>
<i class="pv-gt-bar pv-s" style="top:82px;left:77%;width:40%;--p:30%"></i>
<i class="pv-gt-now" style="left:46%"></i></div></div>`,

  heatmap,

  hover_card: () => `<div class="pv-c" style="gap:0;align-items:flex-start">
<span style="font-size:12px">Built by <span class="pv-u">@anvil-gpui</span></span>
<div class="pv-hc"><span class="pv-av pv-lg" style="width:36px;height:36px">AU</span><div style="min-width:0"><b style="font-size:12px">@anvil-gpui</b><p>Beautiful, themeable components for GPUI.</p><span class="pv-hint">Joined December 2026</span></div></div></div>`,

  image_cropper: () => `<div class="pv-w2"><div class="pv-crop-img">${LAND}<i class="pv-crop-f"></i></div>
<div class="pv-zoom">${ic('minus')}<span class="pv-sl pv-sm"><b style="left:0;width:40%;background:#a1a1aa"></b><i style="left:40%"></i></span>${ic('plus')}<span>1.4&times;</span></div></div>`,

  input: () => `<div class="pv-c pv-w" style="gap:4px;max-width:260px">
<span class="pv-lbl">Name</span><div class="pv-in pv-foc"><span>Ada Lovelace<i class="pv-caret"></i></span></div>
<span class="pv-lbl" style="margin-top:6px">Email</span><div class="pv-in pv-o"><span class="pv-ph">you@example.com</span></div></div>`,

  json_view: () => `<div class="pv-js">
<div><span class="pv-tg">&#9660;</span>{2}</div>
<div><i class="pv-ind"></i><span class="pv-tg">&#9660;</span><span class="pv-k">"users"</span> : [2]</div>
<div><i class="pv-ind"></i><i class="pv-ind"></i><span class="pv-tg">&#9654;</span>0 : {5}</div>
<div><i class="pv-ind"></i><span class="pv-tg">&#9660;</span><span class="pv-k">"meta"</span> : {4}</div>
<div><i class="pv-ind"></i><i class="pv-ind"></i><span class="pv-tg"></span><span class="pv-k">"total"</span> : <span class="pv-nu">61</span></div>
<div><i class="pv-ind"></i><i class="pv-ind"></i><span class="pv-tg"></span><span class="pv-k">"has_more"</span> : <span class="pv-bo">true</span></div></div>`,

  kanban: () => `<div class="pv-kb">
<div class="pv-kb-c"><div class="pv-kb-h">To do<span>2</span></div><div class="pv-kb-k"><span>Rich text editor</span><span class="pv-tag">flagship</span></div><div class="pv-kb-k"><span>Light theme docs</span></div></div>
<div class="pv-kb-c"><div class="pv-kb-h">In progress<span>1</span></div><div class="pv-kb-k pv-drag"><span>Grid column reorder</span><span class="pv-tag pv-d">bug</span></div><div class="pv-kb-slot"></div></div>
<div class="pv-kb-c pv-h3"><div class="pv-kb-h">Done<span>2</span></div><div class="pv-kb-k"><span>Command palette</span><span class="pv-tag">flagship</span></div><div class="pv-kb-k"><span>Custom domain</span></div></div></div>`,

  kbd: () => `<div class="pv-c pv-w" style="gap:10px;max-width:250px">
<div class="pv-r pv-nw" style="justify-content:space-between"><span class="pv-mu">Command palette</span><span>${kbd('Ctrl', 'K')}</span></div>
<div class="pv-r pv-nw" style="justify-content:space-between"><span class="pv-mu">Save file</span><span>${kbd('Ctrl', 'S')}</span></div>
<div class="pv-r pv-nw" style="justify-content:space-between"><span class="pv-mu">Find in files</span><span>${kbd('Ctrl', 'Shift', 'F')}</span></div></div>`,

  link: () => `<div class="pv-c" style="align-items:center;gap:10px">
<span style="font-size:15px;font-weight:500;color:#4b9bff">Read the source &nearr;</span>
<span style="font-size:12px">Start with the <span class="pv-u">README</span> or the <span class="pv-u">docs</span>.</span>
<span class="pv-r pv-nw" style="gap:14px;font-size:11px"><span style="text-decoration:underline;text-underline-offset:2px">Privacy</span><span style="color:#f54180">Delete account</span></span></div>`,

  listbox: () => `<div class="pv-lb pv-w"><div class="pv-glbl" style="padding:1px 8px 3px">Theme</div>
<div class="pv-lb-r pv-on"><div style="min-width:0"><b>Dark</b><span class="pv-el">Black ground, light text</span></div>${ic('check')}</div>
<div class="pv-lb-r"><div style="min-width:0"><b>Light</b><span class="pv-el">White ground, dark text</span></div></div>
<div class="pv-lb-r"><div style="min-width:0"><b>System</b><span class="pv-el">Follow the OS setting</span></div></div></div>`,

  markdown: () => `<div class="pv-md pv-w"><div class="pv-md-h">Release notes</div>
<p>Anvil UI <b>0.1</b> ships <i style="font-style:italic">seventy</i> components.</p>
<div class="pv-md-q">Plain Rust: builders, enums, listeners.</div>
<span class="pv-lab">${cb(true, 'pv-xs')}Run <code>cargo run</code></span></div>`,

  menubar: () => `<div class="pv-mb"><div class="pv-mb-bar"><span>File</span><span>Edit</span><span class="pv-on">View</span><span class="pv-h2">Help</span></div>
<div class="pv-menu">${mi('Zoom in', 'Ctrl +', 'pv-hv')}${mi('Zoom out', 'Ctrl &minus;')}<div class="pv-sep"></div><div class="pv-mi"><span>Show minimap</span>${ic('check', 'pv-ck')}</div></div></div>`,

  modal: () => `<div class="pv-win"><div class="pv-win-bg"><i style="width:35%;height:10px;background:#3f3f46"></i><i style="width:85%"></i><i style="width:65%"></i><i style="width:75%"></i><i style="width:50%"></i></div><div class="pv-scrim"></div>
<div class="pv-mdl"><div class="pv-mdl-h"><b>Delete project?</b>${ic('x')}</div><p>anvil-ui and its 14 builds will be removed for good.</p>
<div class="pv-mdl-f">${btn('Cancel', 'pv-sm pv-g')}${btn('Delete', 'pv-sm pv-d')}</div></div></div>`,

  month_view: monthView,

  multi_select: () => `<div class="pv-c pv-w" style="gap:4px">
<div class="pv-tf">${chip('Rust', 'pv-xs')}${chip('GPUI', 'pv-xs')}<i class="pv-caret"></i>${ic('chev')}</div>
<div class="pv-menu">${mi('Rust', '&#10003;', 'pv-on')}${mi('GPUI', '&#10003;', 'pv-on')}${mi('Tauri', '', 'pv-hv')}</div></div>`,

  navigation_menu: () => `<div class="pv-nav"><div class="pv-nav-bar"><span>Guides${ic('chev')}</span><span class="pv-on">Components${ic('chev')}</span><span class="pv-h2">Docs</span><span class="pv-h3">GitHub</span></div>
<div class="pv-nav-p"><div class="pv-hv"><b>Button</b><span>Solid, bordered, flat</span></div><div><b>Data grid</b><span>100,000 sorted rows</span></div><div><b>Command</b><span>Fuzzy palette</span></div><div><b>Kanban</b><span>Drag between columns</span></div></div></div>`,

  number_input: () => `<div class="pv-c pv-w" style="gap:4px;max-width:240px">
<span class="pv-lbl">Quantity</span>
<div class="pv-r pv-nw" style="gap:6px"><div class="pv-in pv-foc" style="flex:1"><span>4<i class="pv-caret"></i></span></div><span class="pv-b pv-ic">${ic('minus')}</span><span class="pv-b pv-ic">${ic('plus')}</span></div>
<span class="pv-hint" style="margin-top:2px">Between 1 and 10</span></div>`,

  otp_input: () => `<div class="pv-c" style="gap:6px;align-items:flex-start">
<span class="pv-lbl">Verification code</span>
<div class="pv-otp"><div class="pv-otp-g"><span>4</span><span>2</span><span>4</span></div><i class="pv-otp-dash"></i><div class="pv-otp-g"><span>2</span><span>4</span><span class="pv-on"><i class="pv-caret" style="height:16px"></i></span></div></div>
<span class="pv-hint">Sent to ada@anvil.dev</span></div>`,

  pagination: () => `<div class="pv-c" style="align-items:center;gap:9px">
<div class="pv-pgn"><span>${ic('left')}</span><span>1</span><span class="pv-h2">2</span><span class="pv-on">3</span><span class="pv-h2">4</span><span class="pv-gh">&hellip;</span><span>20</span><span>${ic('right')}</span></div>
<span class="pv-hint">Page 3 of 20</span></div>`,

  popover: () => `<div class="pv-c" style="align-items:center;gap:0">
<div class="pv-pop"><b>GPUI</b><span class="pv-mu">Zed's GPU-accelerated UI framework for Rust.</span></div>
${btn('What is GPUI?', 'pv-o')}</div>`,

  progress: () => `<div class="pv-c pv-w" style="gap:11px">
<div><div class="pv-pg-row"><span>Uploading</span><span class="pv-mu">40%</span></div><div class="pv-pg"><b style="width:40%"></b></div></div>
<div><div class="pv-pg-row"><span>Build cache</span><span class="pv-mu">72%</span></div><div class="pv-pg pv-df2"><b style="width:72%"></b></div></div>
<div><div class="pv-pg-row"><span>Disk usage</span><span class="pv-mu">91%</span></div><div class="pv-pg pv-d"><b style="width:91%"></b></div></div></div>`,

  radio: () => `<div class="pv-c" style="gap:8px;width:190px">
<span class="pv-mu" style="font-size:11px">Plan</span>
<span class="pv-lab">${'<span class="pv-rd"></span>'}Hobby<span class="pv-sp"></span><span class="pv-mu">Free</span></span>
<span class="pv-lab"><span class="pv-rd pv-on"></span>Pro<span class="pv-sp"></span><span class="pv-mu">$12 / mo</span></span>
<span class="pv-lab"><span class="pv-rd"></span>Team<span class="pv-sp"></span><span class="pv-mu">$40 / mo</span></span></div>`,

  rating: () => `<div class="pv-c" style="align-items:center;gap:8px">
<div class="pv-rt">${star(1)}${star(1)}${star(1)}${star(1)}${star(0.5)}</div>
<span style="font-size:12px"><b>4.5</b> <span class="pv-mu">out of 5 &middot; 128 reviews</span></span>
<div class="pv-rt pv-sm" style="gap:3px">${star(1)}${star(1)}${star(1)}${star(0)}${star(0)}</div></div>`,

  resizable: () => `<div class="pv-rz"><div>Files</div><div class="pv-rz-r"><i class="pv-rz-hv"></i><div>Editor</div><div><i class="pv-rz-hh"></i>Terminal</div></div></div>`,

  scheduler: () => {
    const days = [['Mon', 7], ['Tue', 8], ['Wed', 9], ['Thu', 10], ['Fri', 11]];
    let h = '<div class="pv-sc2"><div class="pv-sc2-h"><span></span>' + days.map(([d, n], i) => `<span${i === 1 ? ' class="pv-on"' : ''}>${d}<b>${n}</b></span>`).join('') + '</div><div class="pv-sc2-b">';
    h += [1, 2, 3, 4].map((d) => `<i class="pv-sc2-col" style="--d:${d}"></i>`).join('') + '<i class="pv-sc2-col" style="--d:0"></i>';
    h += ['10 AM', '11 AM', '12 PM'].map((t, i) => `<span class="pv-sc2-t" style="top:${i * 28.6 + 2}px">${t}</span>`).join('');
    h += [0, 1, 2, 3, 4].map((d) => `<div class="pv-sc2-e pv-df2" style="--d:${d};top:3px;height:14px">Standup</div>`).join('');
    h += `<div class="pv-sc2-e" style="--d:1;top:36px;height:46px">Design review<span>13:00</span></div>`;
    h += `<div class="pv-sc2-e" style="--d:2;top:21px;height:30px">Roadmap<span>11:00</span></div>`;
    h += `<div class="pv-sc2-e pv-d" style="--d:3;top:44px;height:28px">Incident<span>12:00</span></div>`;
    h += `<div class="pv-sc2-e" style="--d:4;top:62px;height:16px">1:1 with Sam</div>`;
    h += `<i class="pv-sc2-now" style="--d:1;top:26px"></i>`;
    return h + '</div></div>';
  },

  segmented: () => `<div class="pv-c" style="align-items:center;gap:11px">
<div class="pv-seg"><span>Day</span><span>Week</span><span>Month</span><span class="pv-on">Year</span></div>
<div class="pv-seg pv-sm"><span>${ic('sun')}Light</span><span class="pv-on">${ic('moon')}Dark</span><span class="pv-h2">System</span></div></div>`,

  select: () => `<div class="pv-c pv-w" style="gap:4px;max-width:240px">
<div class="pv-in pv-foc"><span>GPUI</span><span class="pv-sp"></span>${ic('chev')}</div>
<div class="pv-menu"><div class="pv-mi pv-on"><span>GPUI</span>${ic('check', 'pv-ck')}</div>${mi('Iced')}${mi('egui', '', 'pv-hv')}</div></div>`,

  sidebar: () => `<div class="pv-sb"><div class="pv-sb-n"><div class="pv-sb-h">Anvil Inc.<span class="pv-mu">&laquo;</span></div>
<div class="pv-sb-i">${ic('home')}Home</div>
<div class="pv-sb-i">${ic('inbox')}Inbox<em>12</em></div>
<div class="pv-sb-i">${ic('layers')}Projects<span class="pv-sp"></span>${ic('chev')}</div>
<div class="pv-sb-i pv-on pv-sub"><i class="pv-dot"></i>Beta<em>3</em></div></div>
<div class="pv-sb-m"><i style="width:55%;height:10px;background:#27272a"></i><i style="width:90%"></i><i style="width:75%"></i><i style="width:82%"></i><i style="width:60%"></i></div></div>`,

  skeleton: () => `<div class="pv-sk"><div class="pv-r pv-nw" style="justify-content:flex-start;gap:10px"><i style="width:38px;height:38px;border-radius:50%;flex:none"></i><div class="pv-c" style="flex:1;gap:7px"><i style="height:10px;width:62%"></i><i style="height:8px;width:40%"></i></div></div>
<i style="height:34px;border-radius:10px"></i><i style="height:8px;width:80%"></i></div>`,

  slider: () => `<div class="pv-c pv-w" style="gap:8px;max-width:250px">
<div class="pv-pg-row" style="margin:0"><span>Volume</span><span class="pv-mu">40</span></div>
<div class="pv-r pv-nw" style="height:18px"><span class="pv-sl"><b style="left:0;width:40%"></b><i style="left:40%"></i></span></div>
<div class="pv-pg-row" style="margin:6px 0 0"><span>Price</span><span class="pv-mu">$20 &ndash; $80</span></div>
<div class="pv-r pv-nw" style="height:18px"><span class="pv-sl pv-df2"><b style="left:20%;width:60%"></b><i style="left:20%"></i><i style="left:80%"></i></span></div></div>`,

  sonner: () => `<div class="pv-son"><div class="pv-sn pv-s3"></div><div class="pv-sn pv-s2"></div>
<div class="pv-sn"><span class="pv-sn-ic">${ic('check')}</span><div style="min-width:0;flex:1"><b>Event created</b><span class="pv-el">Sunday, Dec 21 at 9:00 AM</span></div>${btn('Undo', 'pv-sm')}</div></div>`,

  sortable: () => `<div class="pv-so">
<div class="pv-so-r pv-dim2">${ic('grip')}<div>Ship v1<span>Pinned</span></div></div>
<div class="pv-so-r pv-drag">${ic('grip')}<div>Fix login bug<span>Blocks QA</span></div></div>
<i class="pv-so-slot"></i>
<div class="pv-so-r">${ic('grip')}<div>Write docs<span>Nice to have</span></div></div></div>`,

  spinner: () => `<div class="pv-c" style="align-items:center;gap:12px">
<div class="pv-r pv-nw" style="gap:22px"><i class="pv-spn" style="width:18px;height:18px;border-width:2.5px"></i><i class="pv-spn pv-p" style="width:30px;height:30px"></i><i class="pv-spn pv-d" style="width:42px;height:42px;border-width:4px"></i></div>
<span class="pv-mu">Syncing 3 files</span></div>`,

  stepper: () => `<div class="pv-c" style="align-items:center;gap:14px;width:100%">
<div class="pv-stp"><div class="pv-dn">${'<span class="pv-stp-n">' + ic('check') + '</span>'}<b>Account</b><span>Your email</span></div>
<div class="pv-ac pv-dn2"><span class="pv-stp-n">2</span><b>Profile</b><span>About you</span></div>
<div><span class="pv-stp-n">3</span><b>Confirm</b><span>Review</span></div></div>
<div class="pv-r pv-nw" style="gap:8px">${btn('Back', 'pv-sm pv-o')}${btn('Next step', 'pv-sm pv-p')}</div></div>`,

  switch: () => `<div class="pv-c" style="gap:12px;width:190px">
<span class="pv-lab">Notifications<span class="pv-sp"></span>${sw(true)}</span>
<span class="pv-lab">Auto-update<span class="pv-sp"></span>${sw(false)}</span>
<span class="pv-lab">Delete on quit<span class="pv-sp"></span>${sw(true, 'pv-d')}</span></div>`,

  table: () => {
    const rows: [string, string, string, boolean][] = [
      ['Edsger Dijkstra', 'Contributor', 'Active', false],
      ['Barbara Liskov', 'Reviewer', 'Away', true],
      ['Donald Knuth', 'Contributor', 'Active', false],
    ];
    return `<div class="pv-tb pv-w2"><div class="pv-tb-r pv-tb-h"><span>NAME</span><span class="pv-h3">ROLE</span><span>STATUS</span></div>${rows
      .map(([n, r, s, h]) => `<div class="pv-tb-r${h ? ' pv-hv' : ''}"><span>${n}</span><span class="pv-h3">${r}</span><span class="pv-bd pv-o"><i class="pv-dot${s === 'Away' ? ' pv-g' : ''}"></i>${s}</span></div>`)
      .join('')}</div>`;
  },

  tabs: () => `<div class="pv-c" style="align-items:center;gap:14px">
<div class="pv-seg"><span>Photos</span><span class="pv-on">Music</span><span>Videos</span></div>
<div class="pv-c" style="gap:6px"><div class="pv-ut"><span class="pv-on">Overview</span><span>Activity</span><span class="pv-h2">Settings</span></div><span class="pv-hint">3 deployments today</span></div></div>`,

  tags_input: () => `<div class="pv-c pv-w" style="gap:4px">
<span class="pv-lbl">Topics</span>
<div class="pv-tf">${chip('gpui', 'pv-xs')}${chip('rust', 'pv-xs')}${chip('desktop', 'pv-xs')}<span class="pv-ph">Add a topic<i class="pv-caret"></i></span></div>
<span class="pv-hint" style="margin-top:2px">Enter or comma adds a tag</span></div>`,

  terminal: () => `<div class="pv-tm pv-w2"><div class="pv-tm-h"><i></i><i></i><i></i><span>cargo build</span></div><div class="pv-tm-b">
<div><span class="pv-tg2">   Compiling</span> gpui v0.3.0</div>
<div><span class="pv-tg2">   Compiling</span> anvil-ui v0.1.0</div>
<div><span class="pv-ty">warning</span><b>: unused variable: \`x\`</b></div>
<div><span class="pv-tbl">  --&gt;</span> src/main.rs:4:9</div>
<div><span class="pv-tg2">    Finished</span> \`dev\` profile in 3.2s<i class="pv-cur"></i></div></div></div>`,

  textarea: () => `<div class="pv-c pv-w" style="gap:4px">
<span class="pv-lbl">Bio</span>
<div class="pv-in pv-foc" style="height:58px;align-items:flex-start;flex-direction:column;gap:1px;padding:7px 11px;white-space:normal;line-height:1.4"><span>Rust developer and GPU nerd.</span><span>Building Anvil UI for GPUI.<i class="pv-caret"></i></span></div>
<div class="pv-r pv-nw" style="justify-content:space-between"><span class="pv-hint">Enter adds a new line.</span><span class="pv-hint">54 / 160</span></div></div>`,

  time_picker: () => `<div class="pv-tp"><div class="pv-in pv-foc"><span>11 : <em>45</em></span><span class="pv-sp"></span>${ic('clock')}</div>
<div class="pv-tp-dd"><div><span>10</span><span class="pv-on">11</span><span>12</span></div><div><span>30</span><span class="pv-on">45</span><span>00</span></div></div></div>`,

  timeline: () => `<div class="pv-tl">
<div class="pv-dn"><em>${ic('check')}</em><b>Repo created</b><span>Dec 13</span></div>
<div class="pv-dn"><em>${ic('check')}</em><b>Basic set</b><span>Dec 13</span></div>
<div class="pv-ac"><em></em><b>Flagship batches</b><span>Dec 14</span></div>
<div><em></em><b>0.1 on crates.io</b><span>Soon</span></div></div>`,

  toast: () => `<div class="pv-c pv-w" style="gap:6px;max-width:240px">
<div class="pv-to">${ic('info')}<span class="pv-el">Saved to drafts</span>${ic('x', 'pv-x')}</div>
<div class="pv-to pv-p">${ic('rocket')}<span class="pv-el">Deploy started</span>${ic('x', 'pv-x')}</div>
<div class="pv-to pv-d">${ic('alert')}<span class="pv-el">Build failed on main</span>${ic('x', 'pv-x')}</div></div>`,

  tooltip: () => `<div class="pv-r pv-nw" style="gap:8px;align-items:flex-end">
<div class="pv-tt"><span class="pv-tip">Copied</span>${btn('Copy', 'pv-sm pv-o')}</div>
<div class="pv-tt"><span class="pv-tip pv-p">Ship it</span>${btn('Deploy', 'pv-sm pv-o')}</div>
<div class="pv-tt"><span class="pv-tip pv-d">No undo</span>${btn('Delete', 'pv-sm pv-o')}</div></div>`,

  tree: () => {
    const fold = '<svg viewBox="0 0 16 16"><path d="M1.5 4a1 1 0 011-1h3.6l1.5 1.5h5.9a1 1 0 011 1V12a1 1 0 01-1 1h-11a1 1 0 01-1-1z" fill="#f5a524"/></svg>';
    const file = '<svg viewBox="0 0 16 16"><path d="M4 1.5h5l3.5 3.5v9.5H4z" fill="#d4d4d8"/></svg>';
    const f = (n: string, on = false): string => `<div${on ? ' class="pv-on"' : ''}><span class="pv-tw"></span><i class="pv-ti"></i>${file}${n}</div>`;
    return `<div class="pv-tr pv-w" style="max-width:220px"><div><span class="pv-tw">&#9660;</span>${fold}src</div>${f('lib.rs')}${f('button.rs')}${f('chart.rs', true)}<div><span class="pv-tw">&#9654;</span>${fold}examples</div></div>`;
  },

  virtual_list: () => {
    const names = ['Ada', 'Grace', 'Linus', 'Margaret', 'Dennis', 'Barbara'];
    const vals = [0, 7919, 5838, 3757, 1676, 9595];
    return `<div class="pv-vl"><i class="pv-vl-sb"></i>${names.map((n, i) => `<div${i === 2 ? ' class="pv-on"' : ''}><span>#${i}</span>${n}<em>${vals[i]}</em></div>`).join('')}<span class="pv-vl-n">100,000 rows</span></div>`;
  },
};

const cache = new Map<string, string>();

export function previewHTML(name: string): string | null {
  const key = name.toLowerCase().replace(/[\s-]+/g, '_');
  const f = P[key];
  if (!f) return null;
  let html = cache.get(key);
  if (html === undefined) {
    html = f().replace(/\n/g, '');
    cache.set(key, html);
  }
  return html;
}

export const PREVIEW_NAMES: string[] = Object.keys(P);
