// src/story.ts
var STEPS = [
	{
		id: "new",
		label: "cargo new",
		title: "Scroll, and a Rust desktop app builds itself.",
		text: "Anvil UI is 75 themed components for GPUI, the GPU-accelerated framework behind Zed. Keep scrolling: one real main.rs grows from an empty crate to a working app shell, one component at a time.",
		pane: "term"
	},
	{
		id: "deps",
		label: "Cargo.toml",
		title: "Three lines in Cargo.toml.",
		text: "Anvil comes from git for now. It sits on gpui 0.3 from crates.io, and gpui_platform starts the app.",
		pane: "toml"
	},
	{
		id: "window",
		label: "Window",
		title: "Open a window and set the theme.",
		text: "anvil_ui::init binds the keys that inputs and palettes need. Theme::dark() paints the ground #000, and every component reads its colours from that one global.",
		pane: "rs",
		component: "theme"
	},
	{
		id: "sidebar",
		label: "Sidebar",
		title: "A sidebar, with groups and badges.",
		text: "Sidebar is an entity: you create it once with cx.new, keep it in your view, and it holds its own selection and collapse state. One click folds it to a 56px icon rail.",
		pane: "rs",
		component: "sidebar"
	},
	{
		id: "topbar",
		label: "Top bar",
		title: "Breadcrumbs and a primary button.",
		text: "Elements like Button and Breadcrumbs are built inline in render(). Variant, Color and Size are enums, so a typo fails to compile. Try the pickers under the window and watch the Rust change. One of them is a typo on purpose.",
		pane: "rs",
		component: "button"
	},
	{
		id: "grid",
		label: "Data grid",
		title: "A data grid with 100,000 rows.",
		text: "Only the rows on screen are drawn, so sorting and scrolling stay smooth at any size. Columns resize, sort and select. The grid here holds the same 100,000 rows the Rust code makes.",
		pane: "rs",
		component: "data_grid"
	},
	{
		id: "chart",
		label: "Chart",
		title: "An area chart that grows in.",
		text: "LineChart, AreaChart and BarChart share one builder. The first series takes theme.primary unless you give it a colour, and hovering shows a guide and a tooltip.",
		pane: "rs",
		component: "chart"
	},
	{
		id: "toasts",
		label: "Toasts",
		title: "Toasts that stack, in the style of Sonner.",
		text: "The Deploy button now pushes a notice. New cards land in front, older ones tuck behind, and the stack spreads open while you hover it.",
		pane: "rs",
		component: "sonner"
	},
	{
		id: "palette",
		label: "Command palette",
		title: "A command palette on Ctrl K.",
		text: "Fuzzy search, groups and shortcut chips, in the style of cmdk. Picking \"Deploy to production\" calls the same deploy() the button uses.",
		pane: "rs",
		component: "command"
	},
	{
		id: "run",
		label: "cargo run",
		title: "cargo run. Now it is yours to click.",
		text: "Seven components and about 160 lines of Rust. Pick a sidebar item, sort the grid, hover the chart, press Deploy, or open the palette with Ctrl K.",
		pane: "term"
	}
];
var STEP = Object.fromEntries(STEPS.map((s, i) => [s.id, i]));
var c = (id, t, until) => ({
	s: STEP[id],
	u: until ? STEP[until] : void 0,
	t
});
var text = (k) => typeof k.t === "function" ? k.t() : k.t;
var VARIANTS = [
	"Solid",
	"Bordered",
	"Flat",
	"Ghost",
	"Soild"
];
var COLORS = [
	"Default",
	"Primary",
	"Danger"
];
var SIZES = [
	"Sm",
	"Md",
	"Lg"
];
var BTN = {
	variant: "Solid",
	color: "Primary",
	size: "Md"
};
function mods() {
	const m = [];
	if (BTN.variant !== "Solid") m.push(`.variant(Variant::${BTN.variant})`);
	if (BTN.color !== "Default") m.push(`.color(Color::${BTN.color})`);
	if (BTN.size !== "Md") m.push(`.size(Size::${BTN.size})`);
	return m;
}
function btnImport() {
	const e = [
		BTN.color !== "Default" && "Color",
		BTN.size !== "Md" && "Size",
		BTN.variant !== "Solid" && "Variant"
	].filter(Boolean);
	if (!e.length) return "use anvil_ui::Button;";
	return e.length === 1 ? `use anvil_ui::{Button, button::${e[0]}};` : `use anvil_ui::{Button, button::{${e.join(", ")}}};`;
}
var I$1 = "                            ";
function btnPlain() {
	const m = mods();
	if (m.length <= 1) return `${I$1}.child(Button::new("deploy", "Deploy")${m.join("")}),`;
	return `${I$1}.child(\n${I$1}    Button::new("deploy", "Deploy")\n${m.map((x) => `${I$1}        ${x}`).join("\n")},\n${I$1}),`;
}
function btnClick() {
	return `${I$1}.child(\n${I$1}    Button::new("deploy", "Deploy")\n${[...mods(), ".on_click(cx.listener(|this, _, _, cx| this.deploy(cx)))"].map((x) => `${I$1}        ${x}`).join("\n")},\n${I$1}),`;
}
var TERM_NEW = [
	"$ cargo new forge",
	"    Creating binary (application) `forge` package",
	"$ cd forge"
];
var TERM_RUN = [
	"$ cargo run",
	"   Compiling anvil-ui v0.1.0 (https://github.com/anvil-gpui/anvil-ui)",
	"   Compiling forge v0.1.0 (~/forge)",
	"     Running `target/debug/forge`"
];
var TOML = [c("deps", `[package]
name = "forge"
version = "0.1.0"
edition = "2024"

[dependencies]`), c("deps", `anvil-ui = { git = "https://github.com/anvil-gpui/anvil-ui" }
gpui = "0.3"
gpui_platform = "0.3"`)];
var RS = [
	c("topbar", `use anvil_ui::breadcrumbs::Breadcrumbs;`),
	c("chart", `use anvil_ui::chart::AreaChart;`),
	c("palette", `use anvil_ui::command::{Command, CommandEvent, CommandItem};`),
	c("grid", `use anvil_ui::data_grid::{Column, DataGrid};`),
	c("sidebar", `use anvil_ui::sidebar::{Sidebar, SidebarGroup, SidebarItem};`),
	c("toasts", `use anvil_ui::sonner::{Kind, Notice, Sonner};`),
	c("window", `use anvil_ui::Theme;`),
	c("topbar", btnImport),
	c("window", `use gpui::{
    App, Bounds, Context, Entity, KeyBinding, SharedString, Window, WindowBounds, WindowOptions,
    actions, div, prelude::*, px, size,
};
use gpui_platform::application;
`),
	c("palette", `actions!(forge, [TogglePalette]);
`),
	c("grid", `const SERVICES: [&str; 5] = ["api", "web", "worker", "billing", "search"];
const STATUS: [&str; 3] = ["Ready", "Building", "Failed"];

fn rows() -> Vec<Vec<SharedString>> {
    (0..100_000u32)
        .map(|i| {
            vec![
                format!("{}", 100_000 - i).into(),
                SERVICES[i as usize % 5].into(),
                format!("{}", 20 + i * 7 % 90).into(),
                STATUS[(i * 7 % 3) as usize].into(),
            ]
        })
        .collect()
}
`),
	c("window", `struct Forge {`),
	c("sidebar", `    sidebar: Entity<Sidebar>,`),
	c("grid", `    grid: Entity<DataGrid>,`),
	c("toasts", `    toasts: Entity<Sonner>,`),
	c("palette", `    palette: Entity<Command>,`),
	c("window", `}
`),
	c("toasts", `impl Forge {
    fn deploy(&mut self, cx: &mut Context<Self>) {
        self.toasts.update(cx, |t, cx| {
            t.push(Notice::new("Deployed to production").description("api, 38s").kind(Kind::Success), cx)
        });
    }
}
`),
	c("window", `impl Render for Forge {
    fn render(&mut self, _: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let theme = Theme::of(cx);
        div()
            .size_full()
            .flex()
            .bg(theme.background)
            .text_color(theme.foreground)`),
	c("palette", `            .on_action(cx.listener(|this, _: &TogglePalette, w, cx| {
                this.palette.update(cx, |p, cx| p.toggle(w, cx))
            }))`),
	c("sidebar", `            .child(self.sidebar.clone())`),
	c("topbar", `            .child(
                div()
                    .flex_1()
                    .flex()
                    .flex_col()
                    .child(
                        div()
                            .h(px(52.))
                            .px_4()
                            .flex()
                            .items_center()
                            .justify_between()
                            .border_b_1()
                            .border_color(theme.border)
                            .child(Breadcrumbs::new("crumbs").item("Forge").item("Deploys"))`),
	c("topbar", btnPlain, "toasts"),
	c("toasts", btnClick),
	c("topbar", `                    )`),
	c("chart", `                    .child(
                        div().p_4().child(
                            AreaChart::new("deploys")
                                .data(vec![
                                    ("Mon".into(), 12.),
                                    ("Tue".into(), 19.),
                                    ("Wed".into(), 15.),
                                    ("Thu".into(), 27.),
                                    ("Fri".into(), 22.),
                                ])
                                .height(px(160.)),
                        ),
                    )`),
	c("grid", `                    .child(div().flex_1().child(self.grid.clone()))`),
	c("topbar", `            )`),
	c("toasts", `            .child(self.toasts.clone())`),
	c("palette", `            .child(self.palette.clone())`),
	c("window", `    }
}

fn main() {
    application().run(|cx: &mut App| {
        anvil_ui::init(cx);
        cx.set_global(Theme::dark());`),
	c("palette", `        cx.bind_keys([KeyBinding::new("ctrl-k", TogglePalette, None)]);`),
	c("window", `        let bounds = Bounds::centered(None, size(px(1100.), px(720.)), cx);
        cx.open_window(
            WindowOptions { window_bounds: Some(WindowBounds::Windowed(bounds)), ..Default::default() },
            |_, cx| {
                cx.new(|cx| {`),
	c("palette", `                    let palette = cx.new(|cx| {
                        Command::new(cx).placeholder("Search commands...").group(
                            "Actions",
                            vec![
                                CommandItem::new("deploy", "Deploy to production").shortcut("ctrl d"),
                                CommandItem::new("logs", "Open logs").shortcut("ctrl l"),
                                CommandItem::new("rollback", "Roll back last deploy"),
                            ],
                        )
                    });
                    cx.subscribe(&palette, |this: &mut Forge, _, e: &CommandEvent, cx| {
                        let CommandEvent::Select(id) = e;
                        if id.as_ref() == "deploy" {
                            this.deploy(cx);
                        }
                    })
                    .detach();`),
	c("window", `                    Forge {`),
	c("sidebar", `                        sidebar: cx.new(|_| {
                            Sidebar::new()
                                .selected("deploys")
                                .header(|rail| div().child(if rail { "F" } else { "Forge" }).into_any_element())
                                .groups(vec![SidebarGroup::new(
                                    "Platform",
                                    vec![
                                        SidebarItem::new("deploys", "▲", "Deploys").badge(3),
                                        SidebarItem::new("services", "▣", "Services"),
                                        SidebarItem::new("logs", "≡", "Logs"),
                                    ],
                                )])
                        }),`),
	c("grid", `                        grid: cx.new(|cx| {
                            DataGrid::new(cx)
                                .column(Column::new("id", "Deploy").width(px(100.)).sortable(true))
                                .column(Column::new("service", "Service").width(px(140.)).sortable(true))
                                .column(Column::new("time", "Build (s)").width(px(120.)).sortable(true))
                                .column(Column::new("status", "Status").sortable(true))
                                .rows(rows())
                                .striped(true)
                        }),`),
	c("toasts", `                        toasts: cx.new(|_| Sonner::new()),`),
	c("palette", `                        palette,`),
	c("window", `                    }
                })
            },
        )
        .detach_and_log_err(cx);
        cx.activate(true);
    });
}`)
];
var visible = (k, step) => k.s <= step && (k.u === void 0 || step <= k.u);
var removed = (k, step) => k.u !== void 0 && step === k.u;
function source(step) {
	return RS.filter((k) => k.s <= step && (k.u === void 0 || step < k.u)).map(text).join("\n") + "\n";
}
// src/highlight.ts
var esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");
var KW = new Set("as async await break const continue crate dyn else enum extern false fn for if impl in let loop match mod move mut pub ref return self Self static struct super trait true type unsafe use where while".split(" "));
var RUST = /(\/\/[^\n]*)|("(?:\\.|[^"\\])*")|('(?:\\.|[^'\\])')|(\b\d[\d_]*(?:\.\d*)?(?:u32|usize|f32|f64|i32)?\b)|(\b[a-z_][a-z0-9_]*!)|(\b[A-Z][A-Za-z0-9_]*\b)|(\b[a-z_][a-z0-9_]*\b)(?=\s*\()|(\b[a-z_][a-z0-9_]*\b)|([^\w\s"'/]+|\/)/g;
function rust(src) {
	let out = "";
	let last = 0;
	src.replace(RUST, (m, com, str, chr, num, mac, typ, call, word, punct, i) => {
		out += esc(src.slice(last, i));
		last = i + m.length;
		if (com) out += `<i class="c">${esc(m)}</i>`;
		else if (str || chr) out += `<i class="s">${esc(m)}</i>`;
		else if (num) out += `<i class="n">${m}</i>`;
		else if (mac) out += `<i class="m">${m}</i>`;
		else if (typ) out += KW.has(m) ? `<i class="k">${m}</i>` : `<i class="t">${m}</i>`;
		else if (call) out += KW.has(m) ? `<i class="k">${m}</i>` : `<i class="f">${m}</i>`;
		else if (word) out += KW.has(m) ? `<i class="k">${m}</i>` : esc(m);
		else if (punct) out += `<i class="p">${esc(m)}</i>`;
		return m;
	});
	return out + esc(src.slice(last));
}
function toml(line) {
	if (/^\s*\[/.test(line)) return `<i class="k">${esc(line)}</i>`;
	return esc(line).replace(/^([\w-]+)(\s*=)/, "<i class=\"f\">$1</i>$2").replace(/(&quot;.*?&quot;)/g, "<i class=\"s\">$1</i>").replace(/\b(git|version)(\s*=)/g, "<i class=\"f\">$1</i>$2");
}
function shell(line) {
	if (line.startsWith("$ ")) return `<i class="p">$</i> <b>${esc(line.slice(2))}</b>`;
	return `<i class="o">${esc(line)}</i>`;
}
function json(src) {
	return esc(src).replace(/(&quot;[^&]*?&quot;)(\s*:)/g, "<i class=\"f\">$1</i>$2").replace(/:\s*(&quot;[^&]*?&quot;)/g, ": <i class=\"s\">$1</i>");
}
function block(src, lang) {
	if (lang === "rust") return rust(src);
	if (lang === "json") return json(src);
	return src.split("\n").map(lang === "toml" ? toml : shell).join("\n");
}
// src/app.ts
var SERVICES = [
	"api",
	"web",
	"worker",
	"billing",
	"search"
];
var STATUS = [
	"Ready",
	"Building",
	"Failed"
];
var N$1 = 1e5;
var cell = (i, col) => col === 0 ? String(N$1 - i) : col === 1 ? SERVICES[i % 5] : col === 2 ? String(20 + i * 7 % 90) : STATUS[i * 7 % 3];
var COLS = [
	{
		key: "id",
		title: "Deploy",
		w: 100
	},
	{
		key: "service",
		title: "Service",
		w: 140
	},
	{
		key: "time",
		title: "Build (s)",
		w: 120
	},
	{
		key: "status",
		title: "Status",
		w: 0
	}
];
var ROW = 36;
var CHART = [
	["Mon", 12],
	["Tue", 19],
	["Wed", 15],
	["Thu", 27],
	["Fri", 22]
];
var NAV = [
	{
		id: "deploys",
		icon: "▲",
		label: "Deploys",
		badge: 3
	},
	{
		id: "services",
		icon: "▣",
		label: "Services"
	},
	{
		id: "logs",
		icon: "≡",
		label: "Logs"
	}
];
var COMMANDS = [
	{
		id: "deploy",
		label: "Deploy to production",
		keys: "ctrl d"
	},
	{
		id: "logs",
		label: "Open logs",
		keys: "ctrl l"
	},
	{
		id: "rollback",
		label: "Roll back last deploy",
		keys: ""
	}
];
var MAC = /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent);
var keyName = (k) => k === "ctrl" ? MAC ? "⌃" : "Ctrl" : k === "cmd" ? "⌘" : k === "shift" ? MAC ? "⇧" : "Shift" : k.toUpperCase();
var kbd$1 = (keys) => `<span class="kbd">${keys.split(" ").map(keyName).map(esc).join("<i>+</i>")}</span>`;
function score(query, text) {
	const t = [...text.toLowerCase()];
	let pos = 0;
	let total = 0;
	let prev = null;
	for (const q of query.toLowerCase().replace(/\s/g, "")) {
		const k = t.slice(pos).indexOf(q);
		if (k < 0) return null;
		const i = pos + k;
		total += 1;
		if (prev !== null && prev + 1 === i) total += 5;
		if (i === 0 || t[i - 1] === " ") total += 3;
		if (i === 0) total += 5;
		prev = i;
		pos = i + 1;
	}
	return total;
}
function niceTicks(min, max, count) {
	const raw = (max - min) / count;
	const mag = 10 ** Math.floor(Math.log10(raw));
	const step = [
		1,
		2,
		5,
		10
	].map((m) => m * mag).find((s) => s >= raw) ?? raw;
	const out = [];
	for (let v = Math.floor(min / step) * step; v <= max + step * .999; v += step) out.push(+v.toFixed(6));
	return out;
}
var ForgeWindow = class ForgeWindow {
	root;
	step = -1;
	live = false;
	selected = "deploys";
	rail = false;
	order = null;
	asc = /* @__PURE__ */ new Map();
	desc = false;
	sort = null;
	sel = /* @__PURE__ */ new Set();
	anchor = -1;
	widths = COLS.map((c) => c.w);
	toasts = [];
	uid = 0;
	hoverStack = false;
	palOpen = false;
	query = "";
	active = 0;
	typing = 0;
	chartHover = -1;
	grid;
	body;
	xray = false;
	onStrike = () => {};
	onPart = () => {};
	static n = 0;
	k = ForgeWindow.n++;
	constructor(root) {
		this.root = root;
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
      </div>`;
		this.body = root.querySelector(".wb");
		this.grid = root.querySelector(".grid");
		this.renderSidebar();
		this.renderCrumbs();
		this.renderGridHead();
		this.bind();
		let lastW = -1;
		new ResizeObserver(() => {
			const w = this.body.clientWidth;
			if (Math.abs(w - lastW) > 40) {
				this.rail = w < 600;
				this.renderSidebar();
			}
			lastW = w;
			this.renderRows();
		}).observe(this.body);
		new ResizeObserver(() => this.drawChart()).observe(this.root.querySelector(".chart"));
		this.setLive(false);
		setInterval(() => this.tick(), 250);
	}
	setStep(step) {
		const prev = this.step;
		if (step === prev) return;
		this.step = step;
		const wasOpen = this.root.classList.contains("open");
		this.root.classList.toggle("open", step >= STEP.window);
		if (!wasOpen && step === STEP.window && prev >= 0) setTimeout(() => this.onStrike(this.root.querySelector(".win")), 250);
		this.body.classList.toggle("bare", step < STEP.sidebar);
		for (const p of this.root.querySelectorAll(".part")) {
			const on = step >= STEP[p.dataset.from];
			if (on && !p.classList.contains("on")) {
				p.classList.add("on");
				if (prev >= 0 && step - prev <= 1) {
					this.strike(p);
					const target = p.dataset.from === "topbar" ? p.querySelector(".top") : p;
					if (p.dataset.from !== "palette") setTimeout(() => this.onStrike(target), 260);
				}
				if (p.dataset.from === "chart") this.growChart();
			} else if (!on) p.classList.remove("on");
		}
		this.setLive(step === STEP.run);
		if (step >= STEP.toasts && prev < STEP.toasts) {
			this.push("Deployed to production", "api, 38s");
			setTimeout(() => this.step >= STEP.toasts && this.toasts.length < 2 && this.push("Deployed to production", "web, 41s"), 700);
		}
		if (step < STEP.toasts) this.toasts = [];
		this.renderToasts();
		if (step === STEP.palette) this.demoPalette();
		else if (this.palOpen) this.closePalette();
		this.renderRows();
		if (this.xray) this.tags();
	}
	setButton(b) {
		const el = this.root.querySelector("[data-act=deploy]");
		if (b.variant === "Soild") return;
		el.className = `ab v-${b.variant.toLowerCase()} c-${b.color.toLowerCase()} s-${b.size.toLowerCase()}`;
		this.strike(el);
	}
	static LABELS = {
		window: ["Window", "Theme::dark() paints it"],
		sidebar: ["Sidebar", "Entity<Sidebar>"],
		topbar: ["Breadcrumbs + Button", "elements, built in render()"],
		chart: ["AreaChart", "element"],
		grid: ["DataGrid", "Entity<DataGrid>, 100,000 rows"],
		toasts: ["Sonner", "Entity<Sonner>"],
		palette: ["Command", "Entity<Command>"]
	};
	setXray(on) {
		if (this.step < STEP.window) on = false;
		this.xray = on;
		this.root.classList.toggle("xray", on);
		this.body.inert = !on && !this.live;
		this.root.querySelector("[data-x]").setAttribute("aria-pressed", String(on));
		this.tags();
		if (!on) this.highlight(null);
	}
	tags() {
		const box = this.root.querySelector(".xtags");
		if (!this.xray) return void (box.innerHTML = "");
		const wb = this.body.getBoundingClientRect();
		box.innerHTML = [...this.root.querySelectorAll("[data-part]")].filter((e) => e === this.body || e.closest(".part.on") || e.classList.contains("part") && e.classList.contains("on")).map((e) => {
			const r = e.getBoundingClientRect();
			const part = e.dataset.part;
			const [name, kind0] = ForgeWindow.LABELS[part];
			const kind = part === "grid" ? `${kind0}, ${this.drawn} drawn` : kind0;
			const x = Math.max(4, r.left - wb.left + 4);
			return `<span class="xt" data-part="${part}" style="left:${x}px;top:${e === this.body ? wb.height - 28 : Math.max(4, r.top - wb.top + 4)}px;max-width:${Math.max(80, wb.width - x - 8)}px"><b>${esc(name)}</b><span class="k">${esc(kind)}</span></span>`;
		}).join("");
	}
	highlight(part) {
		for (const e of this.root.querySelectorAll(".hl")) e.classList.remove("hl");
		if (!part) return;
		for (const e of this.root.querySelectorAll(`[data-part="${part}"]`)) e.classList.add("hl");
	}
	strike(el) {
		el.classList.remove("strike");
		el.offsetWidth;
		el.classList.add("strike");
	}
	setLive(on) {
		this.live = on;
		this.root.classList.toggle("live", on);
		this.body.inert = !on && !this.xray;
		for (const el of this.root.querySelectorAll(".wb button, .wb input, .grid")) el.tabIndex = on ? 0 : -1;
		if (on) this.toasts.forEach((t) => t.until = Date.now() + 4e3);
	}
	renderSidebar() {
		const sb = this.root.querySelector(".sb");
		sb.classList.toggle("rail", this.rail);
		sb.innerHTML = `
      <div class="sbh"><span>${this.rail ? "F" : "Forge"}</span><button class="ic" data-act="rail" tabindex="${this.live ? 0 : -1}" aria-label="${this.rail ? "Expand" : "Collapse"} sidebar">${this.rail ? "»" : "«"}</button></div>
      ${this.rail ? "" : "<div class=\"sbg\">Platform</div>"}
      ${NAV.map((n) => `<button class="sbi${n.id === this.selected ? " sel" : ""}" data-nav="${n.id}" tabindex="${this.live ? 0 : -1}" title="${n.label}">
          <span class="ico" aria-hidden="true">${n.icon}</span>${this.rail ? "" : `<span class="lbl">${n.label}</span>${n.badge ? `<span class="bdg">${n.badge}</span>` : ""}`}
        </button>`).join("")}`;
	}
	renderCrumbs() {
		this.root.querySelector(".crumbs").innerHTML = `<span>Forge</span><i>/</i><b>Deploys</b>`;
	}
	renderGridHead() {
		const gh = this.root.querySelector(".gh");
		gh.innerHTML = COLS.map((c, i) => {
			const arrow = this.sort?.col === i ? this.sort.desc ? " ↓" : " ↑" : "";
			return `<div class="gc" style="${this.widths[i] ? `width:${this.widths[i]}px` : "flex:1"}" data-col="${i}" role="columnheader" aria-sort="${arrow ? this.sort.desc ? "descending" : "ascending" : "none"}">${c.title}<span class="ar">${arrow}</span>${this.widths[i] ? `<span class="rz" data-rz="${i}"></span>` : ""}</div>`;
		}).join("");
	}
	sortBy(col) {
		const desc = this.sort?.col === col ? !this.sort.desc : false;
		this.sort = {
			col,
			desc
		};
		let asc = this.asc.get(col);
		if (!asc) {
			const idx = Array.from({ length: N$1 }, (_, i) => i);
			if (col === 0 || col === 2) {
				const key = Float64Array.from(idx, (i) => Number(cell(i, col)));
				idx.sort((a, b) => key[a] - key[b] || a - b);
			} else {
				const key = idx.map((i) => cell(i, col).toLowerCase());
				idx.sort((a, b) => key[a] < key[b] ? -1 : key[a] > key[b] ? 1 : a - b);
			}
			asc = Uint32Array.from(idx);
			this.asc.set(col, asc);
		}
		this.order = asc;
		this.desc = desc;
		this.renderGridHead();
		this.renderRows();
	}
	at(r) {
		if (!this.order) return r;
		return this.order[this.desc ? 99999 - r : r];
	}
	drawn = 0;
	renderRows() {
		if (!this.grid.classList.contains("on")) return;
		const gb = this.grid.querySelector(".gb");
		const gs = this.grid.querySelector(".gs");
		const gr = this.grid.querySelector(".gr");
		gs.style.height = `${N$1 * ROW}px`;
		const first = Math.max(0, Math.floor(gb.scrollTop / ROW) - 2);
		const count = Math.ceil(gb.clientHeight / ROW) + 4;
		let html = "";
		for (let r = first; r < Math.min(N$1, first + count); r++) {
			const i = this.at(r);
			const cls = `${r % 2 ? "st " : ""}${this.sel.has(i) ? "sel" : ""}`;
			html += `<div class="row ${cls}" style="top:${r * ROW}px" data-i="${i}" data-r="${r}" role="row" aria-rowindex="${r + 2}" aria-selected="${this.sel.has(i)}">${COLS.map((_, c) => `<div class="gc" role="gridcell" style="${this.widths[c] ? `width:${this.widths[c]}px` : "flex:1"}">${esc(cell(i, c))}</div>`).join("")}</div>`;
		}
		gr.innerHTML = html;
		this.drawn = gr.children.length;
		if (this.xray) this.tags();
	}
	clickRow(r, i, e) {
		if (e.shiftKey && this.anchor >= 0) {
			const [a, b] = [Math.min(this.anchor, r), Math.max(this.anchor, r)];
			this.sel.clear();
			for (let k = a; k <= b; k++) this.sel.add(this.at(k));
		} else if (e.metaKey || e.ctrlKey) {
			this.sel.has(i) ? this.sel.delete(i) : this.sel.add(i);
			this.anchor = r;
		} else {
			this.sel = /* @__PURE__ */ new Set([i]);
			this.anchor = r;
		}
		this.renderRows();
	}
	growChart() {
		const el = this.root.querySelector(".chart");
		el.classList.remove("grow");
		el.offsetWidth;
		el.classList.add("grow");
		this.drawChart();
		setTimeout(() => el.classList.remove("grow"), 1100);
	}
	drawChart() {
		const box = this.root.querySelector(".chart");
		const svg = box.querySelector("svg");
		const W = box.clientWidth - 32;
		const H = this.body.clientWidth < 600 ? 112 : 160;
		if (W <= 0) return;
		const L = 28;
		const B = 22;
		const ticks = niceTicks(0, Math.max(...CHART.map((d) => d[1])), 3);
		const top = ticks[ticks.length - 1];
		const x = (i) => 36 + i * (W - L - 16) / (CHART.length - 1);
		const y = (v) => 8 + (1 - v / top) * (H - B - 8);
		const pts = CHART.map((d, i) => [x(i), y(d[1])]);
		let d = `M${pts[0][0]},${pts[0][1]}`;
		for (let i = 0; i < pts.length - 1; i++) {
			const p0 = pts[i - 1] ?? pts[i];
			const p1 = pts[i];
			const p2 = pts[i + 1];
			const p3 = pts[i + 2] ?? p2;
			d += ` C${p1[0] + (p2[0] - p0[0]) / 6},${p1[1] + (p2[1] - p0[1]) / 6} ${p2[0] - (p3[0] - p1[0]) / 6},${p2[1] - (p3[1] - p1[1]) / 6} ${p2[0]},${p2[1]}`;
		}
		const base = y(0);
		const h = this.chartHover;
		svg.setAttribute("viewBox", `0 0 ${W} ${H}`);
		svg.setAttribute("width", String(W));
		svg.setAttribute("height", String(H));
		svg.innerHTML = `
      <defs><linearGradient id="fill${this.k}" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#006fee" stop-opacity=".45"/><stop offset="1" stop-color="#006fee" stop-opacity="0"/></linearGradient>
      </defs>
      ${ticks.map((t) => `<line x1="${L}" x2="${W}" y1="${y(t)}" y2="${y(t)}" class="gl"/><text x="22" y="${y(t) + 4}" text-anchor="end">${t}</text>`).join("")}
      ${CHART.map((c, i) => `<text x="${x(i)}" y="${H - 4}" text-anchor="middle">${c[0]}</text>`).join("")}
      <g class="plot">
        <path d="${d} L${pts[pts.length - 1][0]},${base} L${pts[0][0]},${base}Z" fill="url(#fill${this.k})"/>
        <path d="${d}" fill="none" stroke="#006fee" stroke-width="2.5" stroke-linecap="round"/>
      </g>
      ${h >= 0 ? `<line x1="${x(h)}" x2="${x(h)}" y1="8" y2="${base}" class="guide"/><circle cx="${x(h)}" cy="${y(CHART[h][1])}" r="4.5" fill="#006fee" stroke="#000" stroke-width="2"/>` : ""}`;
		const tip = box.querySelector(".tip");
		if (h >= 0) {
			tip.hidden = false;
			tip.innerHTML = `<span>${CHART[h][0]}</span><b>${CHART[h][1]} deploys</b>`;
			tip.style.left = `${Math.min(16 + x(h) + 10, box.clientWidth - 120)}px`;
			tip.style.top = `${16 + y(CHART[h][1]) - 20}px`;
		} else tip.hidden = true;
	}
	push(title, desc) {
		this.toasts.push({
			uid: ++this.uid,
			title,
			desc,
			kind: "success",
			until: Date.now() + 4e3
		});
		this.renderToasts();
	}
	tick() {
		if (!this.live || this.hoverStack) return;
		const n = this.toasts.length;
		this.toasts = this.toasts.filter((t) => t.until > Date.now());
		if (this.toasts.length !== n) this.renderToasts();
	}
	renderToasts() {
		const son = this.root.querySelector(".son");
		const H = 64;
		const shown = this.toasts.slice(-3).reverse();
		const ex = this.hoverStack;
		son.style.height = `${(ex ? (shown.length - 1) * 72 : (shown.length - 1) * 10) + H}px`;
		const keep = new Set(shown.map((t) => String(t.uid)));
		for (const el of [...son.children]) if (!keep.has(el.dataset.uid)) el.remove();
		shown.forEach((t, i) => {
			let el = son.querySelector(`[data-uid="${t.uid}"]`);
			if (!el) {
				el = document.createElement("div");
				el.className = "toast enter";
				el.dataset.uid = String(t.uid);
				el.innerHTML = `<span class="ok">✓</span><div><b>${esc(t.title)}</b><span>${esc(t.desc)}</span></div>`;
				son.appendChild(el);
				requestAnimationFrame(() => requestAnimationFrame(() => el.classList.remove("enter")));
			}
			const yOff = ex ? i * 72 : i * 10;
			const scale = ex ? 1 : 1 - .05 * i;
			const op = ex ? 1 : Math.max(0, 1 - .3 * i);
			el.style.zIndex = String(10 - i);
			el.style.setProperty("--y", `${-yOff}px`);
			el.style.setProperty("--s", String(scale));
			el.style.opacity = String(op);
		});
	}
	items() {
		if (!this.query.trim()) return COMMANDS;
		return COMMANDS.map((c) => ({
			c,
			s: score(this.query, c.label)
		})).filter((x) => x.s !== null).sort((a, b) => b.s - a.s).map((x) => x.c);
	}
	renderPalette() {
		const pal = this.root.querySelector(".pal");
		pal.hidden = !this.palOpen;
		const inp = pal.querySelector("input");
		if (inp.value !== this.query) inp.value = this.query;
		const list = this.items();
		this.active = Math.min(this.active, Math.max(0, list.length - 1));
		pal.querySelector(".plist").innerHTML = list.length ? `<div class="pg">Actions</div>` + list.map((c, i) => `<div class="pit${i === this.active ? " act" : ""}" role="option" id="forge-cmd-${this.k}-${c.id}" aria-selected="${i === this.active}" data-cmd="${c.id}"><span>${hl(c.label, this.query)}</span>${c.keys ? kbd$1(c.keys) : ""}</div>`).join("") : `<div class="pempty">No results</div>`;
		const act = list[this.active];
		if (act) inp.setAttribute("aria-activedescendant", `forge-cmd-${this.k}-${act.id}`);
		else inp.removeAttribute("aria-activedescendant");
	}
	ret = null;
	openPalette() {
		if (this.step < STEP.palette) return;
		if (this.live) this.ret = document.activeElement;
		this.palOpen = true;
		this.query = "";
		this.active = 0;
		this.renderPalette();
		if (this.live) this.root.querySelector(".pal input").focus({ preventScroll: true });
	}
	closePalette() {
		clearInterval(this.typing);
		if (!this.palOpen) return;
		const was = this.palOpen;
		this.palOpen = false;
		this.renderPalette();
		if (was && this.ret instanceof HTMLElement) this.ret.focus({ preventScroll: true });
		this.ret = null;
	}
	togglePalette() {
		this.palOpen ? this.closePalette() : this.openPalette();
	}
	choose(id) {
		this.closePalette();
		if (id === "deploy") this.deploy();
	}
	deploy() {
		const svc = SERVICES[this.uid % 5];
		this.push("Deployed to production", `${svc}, ${20 + this.uid * 7 % 90}s`);
	}
	demoPalette() {
		clearInterval(this.typing);
		this.palOpen = true;
		this.query = "";
		this.active = 0;
		this.renderPalette();
		const target = "dep";
		let k = 0;
		this.typing = window.setInterval(() => {
			if (this.step !== STEP.palette || k >= 3) return clearInterval(this.typing);
			this.query += target[k++];
			this.renderPalette();
		}, 260);
	}
	bind() {
		const r = this.root;
		r.addEventListener("click", (e) => {
			const t = e.target;
			if (t.closest("[data-x]")) return this.setXray(!this.xray);
			if (this.xray) {
				const part = t.closest("[data-part]")?.dataset.part;
				if (part) this.onPart(part, true);
				return;
			}
			if (!this.live) return;
			const nav = t.closest("[data-nav]");
			if (nav) {
				this.selected = nav.dataset.nav;
				this.renderSidebar();
				return;
			}
			const act = t.closest("[data-act]")?.dataset.act;
			if (act === "rail") {
				this.rail = !this.rail;
				this.renderSidebar();
				this.drawChart();
				return;
			}
			if (act === "deploy") return this.deploy();
			const col = t.closest(".gh .gc");
			if (col && !t.classList.contains("rz")) return this.sortBy(+col.dataset.col);
			const row = t.closest(".row");
			if (row) return this.clickRow(+row.dataset.r, +row.dataset.i, e);
			const cmd = t.closest("[data-cmd]");
			if (cmd) return this.choose(cmd.dataset.cmd);
			if (t.classList.contains("pal")) this.closePalette();
		});
		let last = "";
		r.addEventListener("pointermove", (e) => {
			if (!this.xray) return;
			const part = e.target.closest("[data-part]")?.dataset.part ?? "";
			if (part === last) return;
			last = part;
			this.highlight(part || null);
			this.onPart(part || null, false);
		});
		r.addEventListener("pointerleave", () => {
			if (!this.xray) return;
			last = "";
			this.highlight(null);
			this.onPart(null, false);
		});
		new ResizeObserver(() => this.xray && this.tags()).observe(this.body);
		const gb = r.querySelector(".gb");
		gb.addEventListener("scroll", () => {
			this.renderRows();
			r.querySelector(".gh").scrollLeft = gb.scrollLeft;
		});
		r.querySelector(".gh").addEventListener("pointerdown", (ev) => {
			const e = ev;
			const rz = e.target.dataset.rz;
			if (!this.live || rz === void 0) return;
			e.preventDefault();
			const c = +rz;
			const x0 = e.clientX;
			const w0 = this.widths[c];
			const move = (m) => {
				this.widths[c] = Math.max(60, w0 + m.clientX - x0);
				this.renderGridHead();
				this.renderRows();
			};
			const up = () => {
				removeEventListener("pointermove", move);
				removeEventListener("pointerup", up);
			};
			addEventListener("pointermove", move);
			addEventListener("pointerup", up);
		});
		r.querySelector(".gh").addEventListener("dblclick", (e) => {
			const rz = e.target.dataset.rz;
			if (rz === void 0) return;
			this.widths[+rz] = COLS[+rz].w;
			this.renderGridHead();
			this.renderRows();
		});
		const chart = r.querySelector(".chart");
		chart.addEventListener("pointermove", (e) => {
			if (!this.live) return;
			const rect = chart.getBoundingClientRect();
			const W = chart.clientWidth - 32;
			const px = e.clientX - rect.left - 16;
			const i = Math.round((px - 36) / (W - 44) * (CHART.length - 1));
			const h = Math.max(0, Math.min(CHART.length - 1, i));
			if (h !== this.chartHover) {
				this.chartHover = h;
				this.drawChart();
			}
		});
		chart.addEventListener("pointerleave", () => {
			this.chartHover = -1;
			this.drawChart();
		});
		const son = r.querySelector(".son");
		son.addEventListener("pointerenter", () => {
			if (!this.live) return;
			this.hoverStack = true;
			this.renderToasts();
		});
		son.addEventListener("pointerleave", () => {
			if (!this.hoverStack) return;
			this.hoverStack = false;
			this.toasts.forEach((t) => t.until = Math.max(t.until, Date.now() + 1500));
			this.renderToasts();
		});
		const inp = r.querySelector(".pal input");
		inp.addEventListener("input", () => {
			this.query = inp.value;
			this.active = 0;
			this.renderPalette();
		});
		inp.addEventListener("keydown", (e) => {
			const list = this.items();
			if (e.key === "ArrowDown") this.active = (this.active + 1) % Math.max(1, list.length);
			else if (e.key === "ArrowUp") this.active = (this.active - 1 + list.length) % Math.max(1, list.length);
			else if (e.key === "Enter" && list[this.active]) return this.choose(list[this.active].id);
			else if (e.key === "Escape") return this.closePalette();
			else return;
			e.preventDefault();
			this.renderPalette();
		});
		this.grid.addEventListener("keydown", (e) => {
			if (!this.live || e.key !== "ArrowDown" && e.key !== "ArrowUp") return;
			e.preventDefault();
			const r0 = Math.max(0, this.anchor);
			const r1 = Math.max(0, Math.min(99999, r0 + (e.key === "ArrowDown" ? 1 : -1)));
			this.anchor = r1;
			this.sel = /* @__PURE__ */ new Set([this.at(r1)]);
			const gb2 = this.grid.querySelector(".gb");
			if (r1 * ROW < gb2.scrollTop) gb2.scrollTop = r1 * ROW;
			else if ((r1 + 1) * ROW > gb2.scrollTop + gb2.clientHeight) gb2.scrollTop = (r1 + 1) * ROW - gb2.clientHeight;
			this.renderRows();
		});
	}
};
function hl(label, q) {
	const query = q.toLowerCase().replace(/\s/g, "");
	if (!query) return esc(label);
	let k = 0;
	let out = "";
	for (const ch of label) if (k < query.length && ch.toLowerCase() === query[k]) {
		out += `<b>${esc(ch)}</b>`;
		k++;
	} else out += esc(ch);
	return out;
}
// src/fx.ts
var Sparks = class {
	host;
	c;
	g;
	ps = [];
	raf = 0;
	dpr = 1;
	constructor(host) {
		this.host = host;
		this.c = document.createElement("canvas");
		this.c.className = "sparks";
		this.c.setAttribute("aria-hidden", "true");
		host.appendChild(this.c);
		this.g = this.c.getContext("2d");
		const fit = () => {
			this.dpr = Math.min(2, devicePixelRatio || 1);
			this.c.width = this.c.clientWidth * this.dpr;
			this.c.height = this.c.clientHeight * this.dpr;
		};
		new ResizeObserver(fit).observe(host);
		fit();
	}
	burst(el, n = 46) {
		if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
		const h = this.c.getBoundingClientRect();
		const r = el.getBoundingClientRect();
		if (!r.width || !r.height) return;
		const edges = [[
			r.left,
			r.bottom,
			1
		], [
			r.left,
			r.top,
			-1
		]];
		for (let i = 0; i < n; i++) {
			const [x0, y0, dir] = edges[i % 4 === 0 ? 1 : 0];
			const x = x0 - h.left + Math.random() * r.width;
			const y = Math.min(y0 - h.top, h.height - 2);
			const sp = 2.2 + Math.random() * 4.2;
			const a = -Math.PI / 2 + (Math.random() - .5) * 2.2;
			this.ps.push({
				x,
				y,
				px: x,
				py: y,
				vx: Math.cos(a) * sp * (Math.random() < .5 ? -1 : 1) * .9,
				vy: dir > 0 ? Math.sin(a) * sp : -Math.sin(a) * sp * .4,
				life: 0,
				max: 26 + Math.random() * 26,
				hue: Math.random()
			});
		}
		if (!this.raf) this.raf = requestAnimationFrame(this.tick);
	}
	tick = () => {
		const g = this.g;
		const d = this.dpr;
		g.clearRect(0, 0, this.c.width, this.c.height);
		g.globalCompositeOperation = "lighter";
		g.lineCap = "round";
		for (const p of this.ps) {
			p.px = p.x;
			p.py = p.y;
			p.vy += .22;
			p.vx *= .985;
			p.x += p.vx;
			p.y += p.vy;
			p.life++;
			const k = 1 - p.life / p.max;
			g.strokeStyle = p.hue < .35 ? `rgba(255,255,255,${k})` : p.hue < .75 ? `rgba(150,200,255,${k})` : `rgba(75,155,255,${k})`;
			g.lineWidth = (1 + k * 1.6) * d;
			g.beginPath();
			g.moveTo(p.px * d, p.py * d);
			g.lineTo(p.x * d, p.y * d);
			g.stroke();
		}
		this.ps = this.ps.filter((p) => p.life < p.max);
		this.raf = this.ps.length ? requestAnimationFrame(this.tick) : 0;
		if (!this.raf) g.clearRect(0, 0, this.c.width, this.c.height);
	};
};
// src/previews.ts
var I = {
	chev: "<path d=\"M4 6l4 4 4-4\"/>",
	right: "<path d=\"M6 4l4 4-4 4\"/>",
	left: "<path d=\"M10 4l-4 4 4 4\"/>",
	check: "<path d=\"M3.5 8.5l3 3 6-7\"/>",
	x: "<path d=\"M4.5 4.5l7 7M11.5 4.5l-7 7\"/>",
	plus: "<path d=\"M8 3.5v9M3.5 8h9\"/>",
	minus: "<path d=\"M3.5 8h9\"/>",
	search: "<circle cx=\"7\" cy=\"7\" r=\"4.25\"/><path d=\"M10.2 10.2L13 13\"/>",
	clock: "<circle cx=\"8\" cy=\"8\" r=\"5.5\"/><path d=\"M8 5v3.2l2 1.3\"/>",
	cal: "<rect x=\"2.5\" y=\"3.5\" width=\"11\" height=\"10\" rx=\"2\"/><path d=\"M2.5 6.5h11M5.5 2v3M10.5 2v3\"/>",
	home: "<path d=\"M3 7.5L8 3l5 4.5V13H3z\"/>",
	inbox: "<path d=\"M2.5 9.5l1.5-6h8l1.5 6v3.5h-11zM2.5 9.5h3.5l1 1.5h2l1-1.5h3.5\"/>",
	folder: "<path d=\"M2 4.5a1 1 0 011-1h3l1.5 1.5H13a1 1 0 011 1V12a1 1 0 01-1 1H3a1 1 0 01-1-1z\"/>",
	file: "<path d=\"M4 2h5l3 3v9H4z\"/><path d=\"M9 2v3h3\"/>",
	grip: "<circle cx=\"6\" cy=\"4\" r=\".6\"/><circle cx=\"10\" cy=\"4\" r=\".6\"/><circle cx=\"6\" cy=\"8\" r=\".6\"/><circle cx=\"10\" cy=\"8\" r=\".6\"/><circle cx=\"6\" cy=\"12\" r=\".6\"/><circle cx=\"10\" cy=\"12\" r=\".6\"/>",
	upload: "<path d=\"M8 10.5V3M5 6l3-3 3 3M3 10.5V13h10v-2.5\"/>",
	gear: "<circle cx=\"8\" cy=\"8\" r=\"2.2\"/><path d=\"M8 1.8v2M8 12.2v2M1.8 8h2M12.2 8h2M3.6 3.6L5 5M11 11l1.4 1.4M3.6 12.4L5 11M11 5l1.4-1.4\"/>",
	sun: "<circle cx=\"8\" cy=\"8\" r=\"2.8\"/><path d=\"M8 1.5v1.5M8 13v1.5M1.5 8H3M13 8h1.5M3.4 3.4l1 1M11.6 11.6l1 1M3.4 12.6l1-1M11.6 4.4l1-1\"/>",
	moon: "<path d=\"M13 9.5A5.5 5.5 0 016.5 3a5.5 5.5 0 106.5 6.5z\"/>",
	bell: "<path d=\"M4 11V7a4 4 0 018 0v4l1 1.5H3zM6.5 14h3\"/>",
	layers: "<path d=\"M8 2.5l6 3-6 3-6-3zM2 8.5l6 3 6-3\"/>",
	info: "<circle cx=\"8\" cy=\"8\" r=\"6\"/><path d=\"M8 7.2V11M8 5v.2\"/>",
	alert: "<path d=\"M8 2.5l6 11H2zM8 6.5v3.2M8 11.6v.2\"/>",
	rocket: "<path d=\"M9.5 2.5c2.5 0 4 1.5 4 4-1 2.5-3.5 4.5-5.5 5.5L4 8c1-2 3-4.5 5.5-5.5zM4 8l-1.8.6L4 6M8 12l-.6 1.8L10 12\"/>"
};
var ic = (n, c = "") => `<svg class="pv-i${c ? " " + c : ""}" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">${I[n]}</svg>`;
var btn = (t, m = "") => `<span class="pv-b ${m}">${t}</span>`;
var kbd = (...k) => k.map((x) => `<span class="pv-kbd">${x}</span>`).join("<span class=\"pv-plus\">+</span>");
var cb$1 = (on, m = "") => `<span class="pv-cb${on ? " pv-on" : ""} ${m}">${on ? ic("check") : ""}</span>`;
var sw = (on, m = "") => `<span class="pv-sw${on ? " pv-on" : ""} ${m}"><i></i></span>`;
var mi = (label, right = "", m = "") => `<div class="pv-mi ${m}"><span class="pv-el">${label}</span>${right ? `<span class="pv-sc">${right}</span>` : ""}</div>`;
var chip = (t, m = "") => `<span class="pv-chip ${m}">${t}${ic("x")}</span>`;
var STAR = "<path d=\"M12 2.6l2.9 5.9 6.5.95-4.7 4.6 1.1 6.5L12 17.5l-5.8 3.05 1.1-6.5-4.7-4.6 6.5-.95z\"/>";
var star = (f) => `<span class="pv-st"><svg viewBox="0 0 24 24">${STAR}</svg>${f ? `<span style="width:${f * 100}%"><svg viewBox="0 0 24 24">${STAR}</svg></span>` : ""}</span>`;
var curve = (ys) => {
	const step = 100 / (ys.length - 1);
	let d = `M0 ${ys[0]}`;
	for (let i = 1; i < ys.length; i++) {
		const x0 = (i - 1) * step, x1 = i * step, xm = (x0 + x1) / 2;
		d += ` C${xm.toFixed(2)} ${ys[i - 1]} ${xm.toFixed(2)} ${ys[i]} ${x1.toFixed(2)} ${ys[i]}`;
	}
	return d;
};
function chart() {
	const stars = [
		57,
		55.5,
		53,
		51,
		47.5,
		43,
		37,
		32.5,
		27,
		19,
		9
	];
	const forks = [
		59,
		58.8,
		58.5,
		58.2,
		57.8,
		57.4,
		56.8,
		56.2,
		55.6,
		54.8,
		54
	];
	const line = curve(stars);
	return `<div class="pv-ch pv-w2">
<div class="pv-ch-y"><span>600</span><span>400</span><span>200</span><span>0</span></div>
<div class="pv-ch-p"><svg viewBox="0 0 100 60" preserveAspectRatio="none" fill="none"><defs><linearGradient id="pv-chg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#006fee" stop-opacity=".45"/><stop offset="1" stop-color="#006fee" stop-opacity="0"/></linearGradient></defs>${[
		0,
		20,
		40,
		60
	].map((y) => `<path d="M0 ${y}H100" stroke="#27272a" stroke-width="1" vector-effect="non-scaling-stroke"/>`).join("")}<path d="${line} L100 60 L0 60Z" fill="url(#pv-chg)"/><path d="${line}" stroke="#006fee" stroke-width="2" vector-effect="non-scaling-stroke"/><path d="${curve(forks)}" stroke="#17c964" stroke-width="2" vector-effect="non-scaling-stroke"/></svg>
<i class="pv-ch-x" style="left:60%"></i><i class="pv-ch-d" style="left:60%;top:61.7%"></i><i class="pv-ch-d pv-s" style="left:60%;top:94.6%"></i>
<div class="pv-ch-tip" style="right:calc(40% + 7px)">Aug<br><i class="pv-dot"></i>Stars<b>230</b><br><i class="pv-dot pv-s"></i>Forks<b>26</b></div></div>
<div class="pv-ch-xl"><span>Jan</span><span>Mar</span><span>May</span><span>Jul</span><span>Sep</span><span>Nov</span></div></div>`;
}
function datePicker() {
	let h = `<div class="pv-cal"><div class="pv-cal-h">December 2026<span>${ic("left")}${ic("right")}</span></div>`;
	h += [
		"Su",
		"Mo",
		"Tu",
		"We",
		"Th",
		"Fr",
		"Sa"
	].map((d) => `<span class="pv-wd">${d}</span>`).join("");
	for (let i = 0; i < 35; i++) {
		const out = i < 2 || i > 32;
		const d = i < 2 ? 29 + i : out ? i - 32 : i - 1;
		h += `<span class="pv-dc ${out ? "pv-out" : d === 13 ? "pv-sel" : d === 17 ? "pv-td" : ""}">${d}</span>`;
	}
	return h + "</div>";
}
function dateRange() {
	let g = "<div class=\"pv-dr\">" + [
		"Su",
		"Mo",
		"Tu",
		"We",
		"Th",
		"Fr",
		"Sa"
	].map((d) => `<span class="pv-wd">${d}</span>`).join("");
	for (let d = 13; d <= 26; d++) {
		const dow = (d - 13) % 7;
		let c = "";
		if (d === 15) c = "pv-rs";
		else if (d === 23) c = "pv-re";
		else if (d > 15 && d < 23) c = "pv-rg" + (dow === 0 ? " pv-rl" : dow === 6 ? " pv-rr" : "");
		g += `<span class="${c}">${d}</span>`;
	}
	return `<div class="pv-c pv-w" style="gap:8px"><div class="pv-in">${ic("cal")}<span class="pv-el">Dec 15 &ndash; Dec 23, 2026</span><span class="pv-sp"></span>${ic("chev")}</div>${g}</div></div>`;
}
function heatmap() {
	let s = 11;
	const rnd = () => (s = s * 16807 % 0x7fffffff) / 0x7fffffff;
	const col = [
		"#27272a",
		"#0a2a55",
		"#0b4290",
		"#0a5ccc",
		"#2b86ff"
	];
	let r = "";
	for (let w = 0; w < 26; w++) for (let d = 0; d < 7; d++) {
		const v = rnd() + w / 70 - (d === 0 || d === 6 ? .25 : 0);
		const l = v < .35 ? 0 : v < .58 ? 1 : v < .78 ? 2 : v < .92 ? 3 : 4;
		r += `<rect x="${w * 11}" y="${d * 11}" width="8.5" height="8.5" rx="2.2" fill="${col[l]}"/>`;
	}
	return `<div class="pv-hm"><div class="pv-hm-m"><span>Jul</span><span>Aug</span><span>Sep</span><span>Oct</span><span>Nov</span><span>Dec</span></div>
<svg viewBox="0 0 284.5 74.5">${r}</svg>
<div class="pv-hm-f"><span>578 contributions in 26 weeks</span><span class="pv-hm-lg pv-h3">Less${col.map((c) => `<i style="background:${c}"></i>`).join("")}More</span></div></div>`;
}
function monthView() {
	const ev = {
		9: "<i class=\"pv-ev pv-df2\">Review</i>",
		11: "<i class=\"pv-ev\">Sprint</i>",
		16: "<i class=\"pv-ev pv-d\">Release v0.2</i>",
		19: "<i class=\"pv-ev\">Demo</i>",
		23: "<i class=\"pv-ev pv-d\">Offsite</i>",
		26: "<i class=\"pv-ev pv-df2\">Retro</i>"
	};
	let g = [
		"Mon",
		"Tue",
		"Wed",
		"Thu",
		"Fri",
		"Sat",
		"Sun"
	].map((d) => `<span class="pv-wd">${d}</span>`).join("");
	for (let d = 7; d <= 27; d++) g += d === 17 ? `<span class="pv-tdy"><em>17</em></span>` : `<span>${d}${ev[d] || ""}</span>`;
	return `<div class="pv-mv"><div class="pv-mv-h">December 2026<span><i>&lsaquo;</i><i>Today</i><i>&rsaquo;</i></span></div><div class="pv-mv-g">${g}</div></div>`;
}
var LAND = `<svg viewBox="0 0 300 120" preserveAspectRatio="xMidYMid slice"><defs><linearGradient id="pv-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0b1640"/><stop offset=".55" stop-color="#4b2a85"/><stop offset="1" stop-color="#f0743e"/></linearGradient></defs><rect width="300" height="120" fill="url(#pv-sky)"/><circle cx="196" cy="70" r="17" fill="#ffc27a"/><path d="M0 84L38 56 70 76 112 40 152 80 192 60 232 84 272 52 300 68V120H0z" fill="#22185a"/><path d="M0 98L60 80 120 96 180 76 240 94 300 82V120H0z" fill="#0d0a26"/></svg>`;
var P = {
	accordion: () => `<div class="pv-acc pv-w">
<div class="pv-acc-i"><div class="pv-acc-h">Is it native?${ic("chev")}</div><div class="pv-acc-b pv-el">Yes. GPUI draws every pixel on the GPU.</div></div>
<div class="pv-acc-i"><div class="pv-acc-h">Does it theme?${ic("right")}</div></div>
<div class="pv-acc-i"><div class="pv-acc-h">Is it free?${ic("right")}</div></div></div>`,
	alert: () => `<div class="pv-c pv-w" style="gap:7px">
<div class="pv-al"><span class="pv-al-ic">i</span><div style="min-width:0"><b>Build passed</b><span class="pv-el">All 75 components compiled.</span></div>${ic("x", "pv-x")}</div>
<div class="pv-al pv-d"><span class="pv-al-ic">!</span><div style="min-width:0"><b>Deploy failed</b><span class="pv-el">Retrying in 30 seconds.</span></div>${ic("x", "pv-x")}</div></div>`,
	autocomplete: () => `<div class="pv-c pv-w" style="gap:5px">
<div class="pv-in pv-foc">${ic("search")}<span>Ca<i class="pv-caret"></i></span></div>
<div class="pv-menu">${mi("<b>Ca</b>pybara", "Rodent", "pv-on")}${mi("<b>Ca</b>racal", "Cat")}${mi("<b>Ca</b>ssowary", "Bird")}</div></div>`,
	avatar: () => `<div class="pv-c" style="align-items:center;gap:12px">
<div class="pv-r pv-nw" style="gap:12px"><span class="pv-av pv-lg pv-p">AL</span><span class="pv-av pv-lg pv-ring">GH</span>
<span class="pv-avg"><span class="pv-av">AT</span><span class="pv-av pv-p">ED</span><span class="pv-av pv-d">BL</span><span class="pv-av pv-more">+3</span></span></div>
<div class="pv-r pv-nw" style="gap:9px"><span class="pv-av pv-p">AL</span><span class="pv-c" style="gap:0"><b>Ada Lovelace</b><span class="pv-mu" style="font-size:10.5px">ada@anvil.dev</span></span></div></div>`,
	badge: () => `<div class="pv-c" style="align-items:center;gap:12px">
<div class="pv-r pv-nw"><span class="pv-bd pv-p">New</span><span class="pv-bd pv-f">Beta</span><span class="pv-bd pv-o pv-d">Failing</span></div>
<div class="pv-r pv-nw" style="gap:10px"><span class="pv-bd pv-o"><i class="pv-dot pv-s"></i>Online</span><span class="pv-bd pv-fs">v0.1.0</span><span class="pv-cnt">${ic("bell")}<b>3</b></span></div></div>`,
	breadcrumbs: () => `<div class="pv-c" style="align-items:center;gap:9px">
<span class="pv-bc">Projects<s>/</s>anvil-ui<s>/</s><b>src</b></span>
<span class="pv-bc pv-bc-s">${ic("home")}<s>&rsaquo;</s>&hellip;<s>&rsaquo;</s>src<s>&rsaquo;</s><b>button.rs</b></span>
<span class="pv-bc pv-bc-b">Docs<s>&rsaquo;</s>Guides<s>&rsaquo;</s><b>Theming</b></span></div>`,
	button: () => `<div class="pv-c" style="align-items:center;gap:7px">
<div class="pv-r pv-nw" style="gap:6px">${btn("Default")}${btn("Deploy", "pv-p")}${btn("Delete", "pv-d")}</div>
<div class="pv-r pv-nw" style="gap:6px">${btn("Default", "pv-o")}${btn("Deploy", "pv-o pv-p")}${btn("Delete", "pv-o pv-d")}</div>
<div class="pv-r pv-nw" style="gap:6px">${btn("Default", "pv-f")}${btn("Deploy", "pv-f pv-p")}${btn("Delete", "pv-f pv-d")}</div></div>`,
	card: () => `<div class="pv-card"><div class="pv-card-h"><b>Delete project</b><span class="pv-bd pv-o pv-h2" style="height:18px;font-size:9.5px">14 builds</span></div>
<div class="pv-card-b">This removes anvil-ui and every build it produced.</div>
<div class="pv-card-f">${btn("Cancel", "pv-sm pv-g")}${btn("Delete", "pv-sm pv-d")}</div></div>`,
	carousel: () => `<div class="pv-car pv-w2"><div class="pv-car-v"><div class="pv-car-t">
<div class="pv-car-s"><b>75 components</b><span>From Button to Virtual list</span></div>
<div class="pv-car-s"><b>One theme</b><span>Dark and light</span></div></div>
<span class="pv-car-a" style="left:6px">${ic("left")}</span><span class="pv-car-a" style="right:6px">${ic("right")}</span></div>
<div class="pv-car-dots"><i class="pv-on"></i><i></i><i></i></div></div>`,
	chart,
	chip: () => `<div class="pv-c" style="align-items:center;gap:11px">
<div class="pv-r pv-nw" style="gap:6px">${chip("rust")}${chip("gpui")}${chip("desktop")}</div>
<div class="pv-r pv-nw" style="gap:6px"><span class="pv-chip pv-on" style="padding:0 10px 0 7px">${ic("check")}Windows</span><span class="pv-chip pv-o" style="padding:0 10px">macOS</span><span class="pv-chip pv-o" style="padding:0 10px 0 8px"><i class="pv-dot pv-s"></i>Linux</span></div></div>`,
	checkbox: () => `<div class="pv-c" style="gap:9px">
<span class="pv-lab">${cb$1(true)}I agree to the terms</span>
<span class="pv-lab">${cb$1(true)}Email me release notes</span>
<span class="pv-lab">${cb$1(false)}Share usage data</span>
<span class="pv-lab">${cb$1(true, "pv-d")}Delete old builds</span></div>`,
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
	command: () => `<div class="pv-cmd pv-w"><div class="pv-cmd-in">${ic("search")}<span>theme<i class="pv-caret"></i></span>${kbd("Esc")}</div>
<div class="pv-menu"><div class="pv-glbl">Settings</div>
<div class="pv-mi pv-on">${ic("moon")}<span class="pv-el"><b>Toggle theme</b></span><span class="pv-sc">${kbd("Ctrl", "T")}</span></div>
<div class="pv-mi">${ic("sun")}<span class="pv-el">Theme: light</span></div></div></div>`,
	context_menu: () => `<i class="pv-ctx"></i><div class="pv-ctx-w"><svg class="pv-ctx-cur" viewBox="0 0 16 16"><path d="M2 1.5l10 6.2-4.4.9-2 4.2z" fill="#fff" stroke="#000" stroke-width="1"/></svg>
<div class="pv-menu">${mi("Copy", "Ctrl+C", "pv-hv")}<div class="pv-mi"><span>Show minimap</span>${ic("check", "pv-ck")}</div>${mi("Share", "&rsaquo;")}<div class="pv-sep"></div>${mi("Delete", "Del", "pv-dg")}</div></div>`,
	data_grid: () => {
		return `<div class="pv-dg pv-w2"><div class="pv-dg-r pv-dg-h"><span class="pv-n pv-h3">ID</span><span>Name</span><span class="pv-n">Amount &darr;</span><span>Status</span></div>${[
			[
				"82322",
				"Alan Turing",
				"999.99",
				"Paused",
				false
			],
			[
				"64643",
				"Grace Hopper",
				"999.98",
				"Invited",
				true
			],
			[
				"46964",
				"Edsger D.",
				"999.97",
				"Active",
				true
			],
			[
				"29285",
				"Barbara L.",
				"999.96",
				"Paused",
				false
			]
		].map(([id, n, a, s, on]) => `<div class="pv-dg-r${on ? " pv-on" : ""}"><span class="pv-n pv-h3 pv-mu">${id}</span><span>${n}</span><span class="pv-n">${a}</span><span>${s}</span></div>`).join("")}</div>`;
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
<div class="pv-drw"><div class="pv-drw-h"><b>Settings</b>${ic("x")}</div>
<div class="pv-drw-row"><span>Theme</span><span style="color:#ecedee">Dark</span></div>
<div class="pv-drw-row"><span>Autosave</span>${sw(true)}</div>
<div class="pv-drw-f">${btn("Cancel", "pv-sm pv-g")}${btn("Save", "pv-sm pv-p")}</div></div></div>`,
	dropdown: () => `<div class="pv-c" style="gap:4px;align-items:flex-start;width:176px">
${btn(`Actions ${ic("chev")}`, "pv-o")}
<div class="pv-menu" style="width:100%">${mi("New file", "Ctrl+N", "pv-hv")}${mi("Copy link", "Ctrl+L")}<div class="pv-sep"></div>${mi("Delete file", "Del", "pv-dg")}</div></div>`,
	dropzone: () => `<div class="pv-c pv-w" style="gap:6px">
<div class="pv-dz">${ic("upload")}<b>Drop files or click to browse</b><span class="pv-hint">Up to 5 files, 10 MB each</span></div>
<div class="pv-file">${ic("file")}<span class="pv-el">demo.png</span><span class="pv-sp"></span><span class="pv-mu" style="font-size:10.5px">64.0 KB</span>${ic("x")}<u></u></div></div>`,
	chat: () => `<div class="pv-c pv-w" style="gap:8px"><div class="pv-ch-u">Explain borrowing</div>
<div class="pv-ch-a">A reference <b>borrows</b> a value without taking <span class="pv-m pv-ch-k">ownership</span>.<i class="pv-caret"></i></div>
<div class="pv-r pv-nw"><span class="pv-in pv-sp"><span class="pv-ph">Message</span></span>${btn("Stop", "pv-d")}</div></div>`,
	donut: () => `<div class="pv-r pv-nw" style="gap:16px"><svg width="96" height="96" viewBox="0 0 100 100" fill="none" stroke-width="16">
<g transform="rotate(-90 50 50)"><circle cx="50" cy="50" r="40" pathLength="100" stroke="#478be9" stroke-dasharray="42 58"/><circle cx="50" cy="50" r="40" pathLength="100" stroke="#28bd53" stroke-dasharray="31 69" stroke-dashoffset="-43"/><circle cx="50" cy="50" r="40" pathLength="100" stroke="#f48825" stroke-dasharray="14 86" stroke-dashoffset="-75"/><circle cx="50" cy="50" r="40" pathLength="100" stroke="#b364d8" stroke-dasharray="9 91" stroke-dashoffset="-90"/></g>
<text x="50" y="55" text-anchor="middle" fill="#ecedee" stroke="none" font-size="15" font-weight="700">9,770</text></svg>
<div class="pv-c pv-dnl">${[
		[
			"#478be9",
			"Direct",
			"43%"
		],
		[
			"#28bd53",
			"Search",
			"32%"
		],
		[
			"#f48825",
			"Referral",
			"15%"
		],
		[
			"#b364d8",
			"Social",
			"10%"
		]
	].map(([c, l, p]) => `<div><i style="background:${c}"></i>${l}<span>${p}</span></div>`).join("")}</div></div>`,
	hotkey: () => `<div class="pv-c pv-w"><span class="pv-lbl">Open palette</span><div class="pv-in"><span class="pv-r pv-nw" style="gap:4px">${kbd("Ctrl", "Shift", "P")}</span><span class="pv-sp"></span>${ic("x")}</div>
<div class="pv-in" style="border-color:#006fee;color:#4b9bff">Press keys...</div></div>`,
	node_graph: () => {
		const node = (x, y, t, a, i, o) => `<g transform="translate(${x} ${y})"><rect width="72" height="34" rx="5" fill="#18181b" stroke="#27272a"/><path d="M0 14V5a5 5 0 015-5h62a5 5 0 015 5v9z" fill="${a}" opacity=".35"/><text x="7" y="10.5">${t}</text>${i ? "<circle cy=\"24\" r=\"3.5\" fill=\"#3f3f46\"/>" : ""}${o ? `<circle cx="72" cy="24" r="3.5" fill="${a}"/>` : ""}</g>`;
		return `<svg class="pv-ng" viewBox="0 0 280 112" width="280" height="112"><g fill="none" stroke="#a1a1aa" stroke-width="1.5"><path d="M74 59C90 59 88 30 104 30M74 59C90 59 88 94 104 94M176 30C192 30 190 59 206 59M176 94C192 94 190 69 206 59"/></g>
${node(2, 35, "Load", "#4b9bff", false, true)}${node(104, 6, "Blur", "#17c964", true, true)}${node(104, 70, "Sharpen", "#17c964", true, true)}${node(206, 35, "Blend", "#f48825", true, false)}</svg>`;
	},
	tour: () => `<div class="pv-c pv-w" style="align-items:center;gap:7px"><div class="pv-tr-h">${btn("Share", "pv-p pv-sm")}</div>
<div class="pv-tr-p"><b>Share</b><span class="pv-hint">Invite teammates to this board.</span><div><span class="pv-hint">2 of 4</span><span class="pv-sp"></span>${btn("Back", "pv-f pv-sm")}${btn("Next", "pv-p pv-sm")}</div></div></div>`,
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
<div class="pv-zoom">${ic("minus")}<span class="pv-sl pv-sm"><b style="left:0;width:40%;background:#a1a1aa"></b><i style="left:40%"></i></span>${ic("plus")}<span>1.4&times;</span></div></div>`,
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
<div class="pv-r pv-nw" style="justify-content:space-between"><span class="pv-mu">Command palette</span><span>${kbd("Ctrl", "K")}</span></div>
<div class="pv-r pv-nw" style="justify-content:space-between"><span class="pv-mu">Save file</span><span>${kbd("Ctrl", "S")}</span></div>
<div class="pv-r pv-nw" style="justify-content:space-between"><span class="pv-mu">Find in files</span><span>${kbd("Ctrl", "Shift", "F")}</span></div></div>`,
	link: () => `<div class="pv-c" style="align-items:center;gap:10px">
<span style="font-size:15px;font-weight:500;color:#4b9bff">Read the source &nearr;</span>
<span style="font-size:12px">Start with the <span class="pv-u">README</span> or the <span class="pv-u">docs</span>.</span>
<span class="pv-r pv-nw" style="gap:14px;font-size:11px"><span style="text-decoration:underline;text-underline-offset:2px">Privacy</span><span style="color:#f54180">Delete account</span></span></div>`,
	listbox: () => `<div class="pv-lb pv-w"><div class="pv-glbl" style="padding:1px 8px 3px">Theme</div>
<div class="pv-lb-r pv-on"><div style="min-width:0"><b>Dark</b><span class="pv-el">Black ground, light text</span></div>${ic("check")}</div>
<div class="pv-lb-r"><div style="min-width:0"><b>Light</b><span class="pv-el">White ground, dark text</span></div></div>
<div class="pv-lb-r"><div style="min-width:0"><b>System</b><span class="pv-el">Follow the OS setting</span></div></div></div>`,
	markdown: () => `<div class="pv-md pv-w"><div class="pv-md-h">Release notes</div>
<p>Anvil UI <b>0.1</b> ships <i style="font-style:italic">seventy</i> components.</p>
<div class="pv-md-q">Plain Rust: builders, enums, listeners.</div>
<span class="pv-lab">${cb$1(true, "pv-xs")}Run <code>cargo run</code></span></div>`,
	menubar: () => `<div class="pv-mb"><div class="pv-mb-bar"><span>File</span><span>Edit</span><span class="pv-on">View</span><span class="pv-h2">Help</span></div>
<div class="pv-menu">${mi("Zoom in", "Ctrl +", "pv-hv")}${mi("Zoom out", "Ctrl &minus;")}<div class="pv-sep"></div><div class="pv-mi"><span>Show minimap</span>${ic("check", "pv-ck")}</div></div></div>`,
	modal: () => `<div class="pv-win"><div class="pv-win-bg"><i style="width:35%;height:10px;background:#3f3f46"></i><i style="width:85%"></i><i style="width:65%"></i><i style="width:75%"></i><i style="width:50%"></i></div><div class="pv-scrim"></div>
<div class="pv-mdl"><div class="pv-mdl-h"><b>Delete project?</b>${ic("x")}</div><p>anvil-ui and its 14 builds will be removed for good.</p>
<div class="pv-mdl-f">${btn("Cancel", "pv-sm pv-g")}${btn("Delete", "pv-sm pv-d")}</div></div></div>`,
	month_view: monthView,
	multi_select: () => `<div class="pv-c pv-w" style="gap:4px">
<div class="pv-tf">${chip("Rust", "pv-xs")}${chip("GPUI", "pv-xs")}<i class="pv-caret"></i>${ic("chev")}</div>
<div class="pv-menu">${mi("Rust", "&#10003;", "pv-on")}${mi("GPUI", "&#10003;", "pv-on")}${mi("Tauri", "", "pv-hv")}</div></div>`,
	navigation_menu: () => `<div class="pv-nav"><div class="pv-nav-bar"><span>Guides${ic("chev")}</span><span class="pv-on">Components${ic("chev")}</span><span class="pv-h2">Docs</span><span class="pv-h3">GitHub</span></div>
<div class="pv-nav-p"><div class="pv-hv"><b>Button</b><span>Solid, bordered, flat</span></div><div><b>Data grid</b><span>100,000 sorted rows</span></div><div><b>Command</b><span>Fuzzy palette</span></div><div><b>Kanban</b><span>Drag between columns</span></div></div></div>`,
	number_input: () => `<div class="pv-c pv-w" style="gap:4px;max-width:240px">
<span class="pv-lbl">Quantity</span>
<div class="pv-r pv-nw" style="gap:6px"><div class="pv-in pv-foc" style="flex:1"><span>4<i class="pv-caret"></i></span></div><span class="pv-b pv-ic">${ic("minus")}</span><span class="pv-b pv-ic">${ic("plus")}</span></div>
<span class="pv-hint" style="margin-top:2px">Between 1 and 10</span></div>`,
	otp_input: () => `<div class="pv-c" style="gap:6px;align-items:flex-start">
<span class="pv-lbl">Verification code</span>
<div class="pv-otp"><div class="pv-otp-g"><span>4</span><span>2</span><span>4</span></div><i class="pv-otp-dash"></i><div class="pv-otp-g"><span>2</span><span>4</span><span class="pv-on"><i class="pv-caret" style="height:16px"></i></span></div></div>
<span class="pv-hint">Sent to ada@anvil.dev</span></div>`,
	pagination: () => `<div class="pv-c" style="align-items:center;gap:9px">
<div class="pv-pgn"><span>${ic("left")}</span><span>1</span><span class="pv-h2">2</span><span class="pv-on">3</span><span class="pv-h2">4</span><span class="pv-gh">&hellip;</span><span>20</span><span>${ic("right")}</span></div>
<span class="pv-hint">Page 3 of 20</span></div>`,
	popover: () => `<div class="pv-c" style="align-items:center;gap:0">
<div class="pv-pop"><b>GPUI</b><span class="pv-mu">Zed's GPU-accelerated UI framework for Rust.</span></div>
${btn("What is GPUI?", "pv-o")}</div>`,
	progress: () => `<div class="pv-c pv-w" style="gap:11px">
<div><div class="pv-pg-row"><span>Uploading</span><span class="pv-mu">40%</span></div><div class="pv-pg"><b style="width:40%"></b></div></div>
<div><div class="pv-pg-row"><span>Build cache</span><span class="pv-mu">72%</span></div><div class="pv-pg pv-df2"><b style="width:72%"></b></div></div>
<div><div class="pv-pg-row"><span>Disk usage</span><span class="pv-mu">91%</span></div><div class="pv-pg pv-d"><b style="width:91%"></b></div></div></div>`,
	radio: () => `<div class="pv-c" style="gap:8px;width:190px">
<span class="pv-mu" style="font-size:11px">Plan</span>
<span class="pv-lab"><span class="pv-rd"></span>Hobby<span class="pv-sp"></span><span class="pv-mu">Free</span></span>
<span class="pv-lab"><span class="pv-rd pv-on"></span>Pro<span class="pv-sp"></span><span class="pv-mu">$12 / mo</span></span>
<span class="pv-lab"><span class="pv-rd"></span>Team<span class="pv-sp"></span><span class="pv-mu">$40 / mo</span></span></div>`,
	rating: () => `<div class="pv-c" style="align-items:center;gap:8px">
<div class="pv-rt">${star(1)}${star(1)}${star(1)}${star(1)}${star(.5)}</div>
<span style="font-size:12px"><b>4.5</b> <span class="pv-mu">out of 5 &middot; 128 reviews</span></span>
<div class="pv-rt pv-sm" style="gap:3px">${star(1)}${star(1)}${star(1)}${star(0)}${star(0)}</div></div>`,
	resizable: () => `<div class="pv-rz"><div>Files</div><div class="pv-rz-r"><i class="pv-rz-hv"></i><div>Editor</div><div><i class="pv-rz-hh"></i>Terminal</div></div></div>`,
	scheduler: () => {
		let h = "<div class=\"pv-sc2\"><div class=\"pv-sc2-h\"><span></span>" + [
			["Mon", 7],
			["Tue", 8],
			["Wed", 9],
			["Thu", 10],
			["Fri", 11]
		].map(([d, n], i) => `<span${i === 1 ? " class=\"pv-on\"" : ""}>${d}<b>${n}</b></span>`).join("") + "</div><div class=\"pv-sc2-b\">";
		h += [
			1,
			2,
			3,
			4
		].map((d) => `<i class="pv-sc2-col" style="--d:${d}"></i>`).join("") + "<i class=\"pv-sc2-col\" style=\"--d:0\"></i>";
		h += [
			"10 AM",
			"11 AM",
			"12 PM"
		].map((t, i) => `<span class="pv-sc2-t" style="top:${i * 28.6 + 2}px">${t}</span>`).join("");
		h += [
			0,
			1,
			2,
			3,
			4
		].map((d) => `<div class="pv-sc2-e pv-df2" style="--d:${d};top:3px;height:14px">Standup</div>`).join("");
		h += `<div class="pv-sc2-e" style="--d:1;top:36px;height:46px">Design review<span>13:00</span></div>`;
		h += `<div class="pv-sc2-e" style="--d:2;top:21px;height:30px">Roadmap<span>11:00</span></div>`;
		h += `<div class="pv-sc2-e pv-d" style="--d:3;top:44px;height:28px">Incident<span>12:00</span></div>`;
		h += `<div class="pv-sc2-e" style="--d:4;top:62px;height:16px">1:1 with Sam</div>`;
		h += `<i class="pv-sc2-now" style="--d:1;top:26px"></i>`;
		return h + "</div></div>";
	},
	segmented: () => `<div class="pv-c" style="align-items:center;gap:11px">
<div class="pv-seg"><span>Day</span><span>Week</span><span>Month</span><span class="pv-on">Year</span></div>
<div class="pv-seg pv-sm"><span>${ic("sun")}Light</span><span class="pv-on">${ic("moon")}Dark</span><span class="pv-h2">System</span></div></div>`,
	select: () => `<div class="pv-c pv-w" style="gap:4px;max-width:240px">
<div class="pv-in pv-foc"><span>GPUI</span><span class="pv-sp"></span>${ic("chev")}</div>
<div class="pv-menu"><div class="pv-mi pv-on"><span>GPUI</span>${ic("check", "pv-ck")}</div>${mi("Iced")}${mi("egui", "", "pv-hv")}</div></div>`,
	sidebar: () => `<div class="pv-sb"><div class="pv-sb-n"><div class="pv-sb-h">Anvil Inc.<span class="pv-mu">&laquo;</span></div>
<div class="pv-sb-i">${ic("home")}Home</div>
<div class="pv-sb-i">${ic("inbox")}Inbox<em>12</em></div>
<div class="pv-sb-i">${ic("layers")}Projects<span class="pv-sp"></span>${ic("chev")}</div>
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
<div class="pv-sn"><span class="pv-sn-ic">${ic("check")}</span><div style="min-width:0;flex:1"><b>Event created</b><span class="pv-el">Sunday, Dec 21 at 9:00 AM</span></div>${btn("Undo", "pv-sm")}</div></div>`,
	sortable: () => `<div class="pv-so">
<div class="pv-so-r pv-dim2">${ic("grip")}<div>Ship v1<span>Pinned</span></div></div>
<div class="pv-so-r pv-drag">${ic("grip")}<div>Fix login bug<span>Blocks QA</span></div></div>
<i class="pv-so-slot"></i>
<div class="pv-so-r">${ic("grip")}<div>Write docs<span>Nice to have</span></div></div></div>`,
	spinner: () => `<div class="pv-c" style="align-items:center;gap:12px">
<div class="pv-r pv-nw" style="gap:22px"><i class="pv-spn" style="width:18px;height:18px;border-width:2.5px"></i><i class="pv-spn pv-p" style="width:30px;height:30px"></i><i class="pv-spn pv-d" style="width:42px;height:42px;border-width:4px"></i></div>
<span class="pv-mu">Syncing 3 files</span></div>`,
	stepper: () => `<div class="pv-c" style="align-items:center;gap:14px;width:100%">
<div class="pv-stp"><div class="pv-dn">${"<span class=\"pv-stp-n\">" + ic("check") + "</span>"}<b>Account</b><span>Your email</span></div>
<div class="pv-ac pv-dn2"><span class="pv-stp-n">2</span><b>Profile</b><span>About you</span></div>
<div><span class="pv-stp-n">3</span><b>Confirm</b><span>Review</span></div></div>
<div class="pv-r pv-nw" style="gap:8px">${btn("Back", "pv-sm pv-o")}${btn("Next step", "pv-sm pv-p")}</div></div>`,
	switch: () => `<div class="pv-c" style="gap:12px;width:190px">
<span class="pv-lab">Notifications<span class="pv-sp"></span>${sw(true)}</span>
<span class="pv-lab">Auto-update<span class="pv-sp"></span>${sw(false)}</span>
<span class="pv-lab">Delete on quit<span class="pv-sp"></span>${sw(true, "pv-d")}</span></div>`,
	table: () => {
		return `<div class="pv-tb pv-w2"><div class="pv-tb-r pv-tb-h"><span>NAME</span><span class="pv-h3">ROLE</span><span>STATUS</span></div>${[
			[
				"Edsger Dijkstra",
				"Contributor",
				"Active",
				false
			],
			[
				"Barbara Liskov",
				"Reviewer",
				"Away",
				true
			],
			[
				"Donald Knuth",
				"Contributor",
				"Active",
				false
			]
		].map(([n, r, s, h]) => `<div class="pv-tb-r${h ? " pv-hv" : ""}"><span>${n}</span><span class="pv-h3">${r}</span><span class="pv-bd pv-o"><i class="pv-dot${s === "Away" ? " pv-g" : ""}"></i>${s}</span></div>`).join("")}</div>`;
	},
	tabs: () => `<div class="pv-c" style="align-items:center;gap:14px">
<div class="pv-seg"><span>Photos</span><span class="pv-on">Music</span><span>Videos</span></div>
<div class="pv-c" style="gap:6px"><div class="pv-ut"><span class="pv-on">Overview</span><span>Activity</span><span class="pv-h2">Settings</span></div><span class="pv-hint">3 deployments today</span></div></div>`,
	tags_input: () => `<div class="pv-c pv-w" style="gap:4px">
<span class="pv-lbl">Topics</span>
<div class="pv-tf">${chip("gpui", "pv-xs")}${chip("rust", "pv-xs")}${chip("desktop", "pv-xs")}<span class="pv-ph">Add a topic<i class="pv-caret"></i></span></div>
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
	time_picker: () => `<div class="pv-tp"><div class="pv-in pv-foc"><span>11 : <em>45</em></span><span class="pv-sp"></span>${ic("clock")}</div>
<div class="pv-tp-dd"><div><span>10</span><span class="pv-on">11</span><span>12</span></div><div><span>30</span><span class="pv-on">45</span><span>00</span></div></div></div>`,
	timeline: () => `<div class="pv-tl">
<div class="pv-dn"><em>${ic("check")}</em><b>Repo created</b><span>Dec 13</span></div>
<div class="pv-dn"><em>${ic("check")}</em><b>Basic set</b><span>Dec 13</span></div>
<div class="pv-ac"><em></em><b>Flagship batches</b><span>Dec 14</span></div>
<div><em></em><b>0.1 on crates.io</b><span>Soon</span></div></div>`,
	toast: () => `<div class="pv-c pv-w" style="gap:6px;max-width:240px">
<div class="pv-to">${ic("info")}<span class="pv-el">Saved to drafts</span>${ic("x", "pv-x")}</div>
<div class="pv-to pv-p">${ic("rocket")}<span class="pv-el">Deploy started</span>${ic("x", "pv-x")}</div>
<div class="pv-to pv-d">${ic("alert")}<span class="pv-el">Build failed on main</span>${ic("x", "pv-x")}</div></div>`,
	tooltip: () => `<div class="pv-r pv-nw" style="gap:8px;align-items:flex-end">
<div class="pv-tt"><span class="pv-tip">Copied</span>${btn("Copy", "pv-sm pv-o")}</div>
<div class="pv-tt"><span class="pv-tip pv-p">Ship it</span>${btn("Deploy", "pv-sm pv-o")}</div>
<div class="pv-tt"><span class="pv-tip pv-d">No undo</span>${btn("Delete", "pv-sm pv-o")}</div></div>`,
	tree: () => {
		const fold = "<svg viewBox=\"0 0 16 16\"><path d=\"M1.5 4a1 1 0 011-1h3.6l1.5 1.5h5.9a1 1 0 011 1V12a1 1 0 01-1 1h-11a1 1 0 01-1-1z\" fill=\"#f5a524\"/></svg>";
		const file = "<svg viewBox=\"0 0 16 16\"><path d=\"M4 1.5h5l3.5 3.5v9.5H4z\" fill=\"#d4d4d8\"/></svg>";
		const f = (n, on = false) => `<div${on ? " class=\"pv-on\"" : ""}><span class="pv-tw"></span><i class="pv-ti"></i>${file}${n}</div>`;
		return `<div class="pv-tr pv-w" style="max-width:220px"><div><span class="pv-tw">&#9660;</span>${fold}src</div>${f("lib.rs")}${f("button.rs")}${f("chart.rs", true)}<div><span class="pv-tw">&#9654;</span>${fold}examples</div></div>`;
	},
	virtual_list: () => {
		const names = [
			"Ada",
			"Grace",
			"Linus",
			"Margaret",
			"Dennis",
			"Barbara"
		];
		const vals = [
			0,
			7919,
			5838,
			3757,
			1676,
			9595
		];
		return `<div class="pv-vl"><i class="pv-vl-sb"></i>${names.map((n, i) => `<div${i === 2 ? " class=\"pv-on\"" : ""}><span>#${i}</span>${n}<em>${vals[i]}</em></div>`).join("")}<span class="pv-vl-n">100,000 rows</span></div>`;
	}
};
var cache$1 = /* @__PURE__ */ new Map();
function previewHTML(name) {
	const key = name.toLowerCase().replace(/[\s-]+/g, "_");
	const f = P[key];
	if (!f) return null;
	let html = cache$1.get(key);
	if (html === void 0) {
		html = f().replace(/\n/g, "");
		cache$1.set(key, html);
	}
	return html;
}
Object.keys(P);
// src/main.ts
var $ = (s, r = document) => r.querySelector(s);
var $$ = (s, r = document) => [...r.querySelectorAll(s)];
var REPO = "https://github.com/anvil-gpui/anvil-ui";
var reduceMQ = matchMedia("(prefers-reduced-motion: reduce)");
var reduce = () => reduceMQ.matches;
var N = STEPS.length;
var WRITE = .5;
var story = $("#story");
var ALT = /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent) ? "⌥ Option" : "Alt";
$$(".altkey").forEach((e) => e.textContent = ALT);
$(".steps").innerHTML = STEPS.map((s, i) => `<article class="sp" id="step-${s.id}" data-i="${i}"><h2>${esc(s.title)}</h2><p>${esc(s.text)}</p></article>`).join("");
var prog = $(".prog");
prog.innerHTML = STEPS.map((s, i) => `<li><button data-go="${i}" aria-label="Step ${i + 1} of ${N}: ${esc(s.label)}"><i><b></b></i><span>${esc(s.label)}</span></button></li>`).join("");
var forge = new ForgeWindow($(".view > .forge"));
new ForgeWindow($(".ghostwrap .ghost")).setStep(STEP.toasts);
var sparks = new Sparks($(".view"));
forge.onStrike = (el) => {
	sparks.burst(el);
	const win = $(".view > .forge > .win");
	win.classList.remove("jolt");
	win.offsetWidth;
	win.classList.add("jolt");
};
var ember = $(".ember");
var lines = $(".lines");
var cb = $(".cb");
var cur = -1;
var added = [];
var shown = -1;
var unfold = false;
var view = "auto";
var lastT = 0;
var lastK = -1;
var termLines = (arr, typed) => arr.map((l, i) => `<div class="ln${typed ? " type" : ""}" style="--d:${i * .35}s"><span class="tx">${shell(l)}</span></div>`).join("");
var indent = (html) => {
	const m = /^ +/.exec(html);
	return m ? [m[0].length, html.slice(m[0].length)] : [0, html];
};
var cache = /* @__PURE__ */ new Map();
function codeRows(chunks, step, fmt, base = -1, final = false) {
	const key = `${chunks === RS ? "rs" : "toml"}|${step}|${final}|${BTN.variant}${BTN.color}${BTN.size}`;
	const hit = cache.get(key);
	if (hit) return hit;
	let n = 0;
	const rows = [];
	chunks.forEach((k, ci) => {
		if (final ? !(k.s <= step && (k.u === void 0 || step < k.u)) : !visible(k, step)) return;
		const del = !final && removed(k, step);
		const add = !final && !del && k.s === step && ci > base;
		const src = text(k);
		const body = fmt === rust ? rust(src).split("\n") : src.split("\n").map(fmt);
		for (const b of body) {
			if (!del) n++;
			const [ind, h] = indent(b);
			rows.push({
				ind,
				html: h || " ",
				cls: add ? " add" : del ? " del" : "",
				part: STEPS[k.s].id,
				n: del ? 0 : n
			});
		}
	});
	cache.set(key, rows);
	return rows;
}
var rowHTML = (r) => `<div class="ln${r.cls}" data-part="${r.part}" style="--n:${r.ind}"><span class="no">${r.n || ""}</span><span class="mk">${r.cls === " add" ? "+" : r.cls === " del" ? "−" : ""}</span><span class="tx">${r.html}</span></div>`;
function folded(rows) {
	const keep = new Uint8Array(rows.length);
	rows.forEach((r, i) => {
		if (r.cls) for (let k = Math.max(0, i - 2); k <= Math.min(rows.length - 1, i + 2); k++) keep[k] = 1;
	});
	let out = "";
	for (let i = 0; i < rows.length;) {
		if (keep[i]) {
			out += rowHTML(rows[i++]);
			continue;
		}
		let j = i;
		while (j < rows.length && !keep[j]) j++;
		if (j - i < 5) for (; i < j; i++) out += rowHTML(rows[i]);
		else {
			out += `<button class="ln fold" data-unfold><span class="no"></span><span class="mk">⋯</span><span class="tx">${j - i} unchanged lines</span></button>`;
			i = j;
		}
	}
	return out;
}
function lineCount(step) {
	return step >= STEP.window ? source(Math.min(step, STEP.palette)).trimEnd().split("\n").length : 0;
}
function compileHTML(k) {
	const w = 24;
	const a = Math.round(k * w);
	const bar = k < 1 ? [`    Building [${"=".repeat(Math.max(0, a - 1))}>${" ".repeat(w - a)}]`] : [];
	const done = k < 1 ? TERM_RUN.slice(0, 1 + Math.floor(k * 2.2)) : TERM_RUN;
	return termLines([...TERM_NEW, ""], false) + termLines(done, false) + termLines(bar, false);
}
function renderCode(step) {
	const s = STEPS[step];
	const pane = step === STEP.run && view === "rs" ? "rs" : s.pane;
	for (const t of $$(".tabs [data-pane]")) {
		t.classList.toggle("on", t.dataset.pane === pane);
		t.setAttribute("aria-pressed", String(t.dataset.pane === pane));
		t.disabled = step !== STEP.run;
	}
	let html = "";
	if (pane === "term") html = step === STEP.run ? compileHTML(1) : termLines(TERM_NEW, true);
	else if (pane === "toml") html = codeRows(TOML, step, toml, 0).map(rowHTML).join("");
	else if (step === STEP.run) html = codeRows(RS, STEP.palette, rust, -1, true).map(rowHTML).join("");
	else {
		const rows = codeRows(RS, step, rust);
		html = unfold || step === STEP.window ? rows.map(rowHTML).join("") : folded(rows);
	}
	lines.innerHTML = html;
	lines.dataset.pane = pane;
	added = $$(".ln.add", lines);
	shown = -1;
	if (pane === "term" || step === STEP.run) cb.scrollTop = 0;
	lastK = -1;
}
function setMeta(step, writing) {
	const n = lineCount(step) - (writing ? added.length - Math.max(0, shown) : 0);
	const comps = [
		"sidebar",
		"topbar",
		"grid",
		"chart",
		"toasts",
		"palette"
	].filter((id) => step >= STEP[id]).length + (step >= STEP.topbar ? 1 : 0);
	$(".meta").textContent = n > 0 ? `${n} lines${comps ? `, ${comps} component${comps === 1 ? "" : "s"}` : ""}` : "";
}
var target = 0;
var gliding = 0;
function glide() {
	const d = target - cb.scrollTop;
	if (Math.abs(d) < 1 || reduce()) {
		cb.scrollTop = target;
		gliding = 0;
		return;
	}
	cb.scrollTop += d * .22;
	gliding = requestAnimationFrame(glide);
}
function scrollCodeTo(y) {
	target = Math.max(0, Math.min(y, cb.scrollHeight - cb.clientHeight));
	if (!gliding) gliding = requestAnimationFrame(glide);
}
function reveal(t) {
	lastT = t;
	const step = cur;
	if (step === STEP.run) {
		const k = reduce() ? 1 : Math.round(Math.min(1, t / .32) * 48) / 48;
		if (view === "auto" && k !== lastK) lines.innerHTML = compileHTML(k);
		lastK = k;
		forge.setStep(k >= 1 ? step : step - 1);
		if (k < 1) forge.closePalette();
		$(".tabs").classList.toggle("building", k < 1);
		return;
	}
	if (STEPS[step].pane === "term") {
		forge.setStep(step);
		return;
	}
	const total = added.length;
	const k = reduce() ? total : Math.min(total, Math.ceil(t / WRITE * total));
	if (k !== shown) {
		added.forEach((el, i) => {
			el.classList.toggle("pend", i >= k);
			el.classList.toggle("caret", i === k - 1 && k < total);
		});
		shown = k;
		const tgt = (k > 0 ? added[k - 1] : added[0]?.previousElementSibling) ?? lines.querySelector(".del");
		if (tgt) scrollCodeTo(tgt.offsetTop - cb.clientHeight * .55);
		setMeta(step, true);
	}
	forge.setStep(k >= total ? step : step - 1);
}
var srT = 0;
function setStep(step) {
	if (step === cur) return;
	const s = STEPS[step];
	const capin = $(".capin");
	$(".ct").innerHTML = step === 0 ? esc(s.title) : s.title.split(" ").map((w, i) => `<span class="w" style="--i:${i}">${esc(w)}</span>`).join(" ");
	$(".cx").textContent = s.text;
	capin.classList.remove("in");
	capin.offsetWidth;
	capin.classList.add("in");
	story.classList.toggle("hero", step === 0);
	story.dataset.step = s.id;
	const src = $(".src");
	src.classList.toggle("off", !s.component);
	if (s.component) {
		src.href = `${REPO}/blob/main/src/${s.component}.rs`;
		src.textContent = `Read src/${s.component}.rs`;
	}
	$$(".prog button").forEach((b, i) => {
		b.classList.toggle("done", i < step);
		b.classList.toggle("on", i === step);
		const bar = b.querySelector("b");
		bar.style.transform = `scaleX(${i < step ? 1 : 0})`;
		if (i === step) b.setAttribute("aria-current", "step");
		else b.removeAttribute("aria-current");
	});
	$(".types").hidden = step !== STEP.topbar;
	if (step < STEP.window && forge.xray) forge.setXray(false);
	$(".xhint").classList.toggle("off", step < STEP.window);
	if (step !== STEP.run) view = "auto";
	if (step !== STEP.topbar && BTN.variant === "Soild") {
		BTN.variant = "Solid";
		renderTypes();
		forge.setButton(BTN);
	}
	unfold = false;
	cur = step;
	renderCode(step);
	setMeta(step, false);
	if (step !== STEP.topbar) $(".rerr").hidden = true;
	else showErr();
	clearTimeout(srT);
	srT = window.setTimeout(() => $("#sr-step").textContent = `Step ${step + 1} of ${N}: ${s.label}. ${s.title}`, 700);
}
var ticking = false;
function frame() {
	ticking = false;
	const r = story.getBoundingClientRect();
	const span = story.offsetHeight - innerHeight;
	const p = Math.min(.99999, Math.max(0, -r.top / Math.max(1, span)));
	const i = Math.floor(p * N);
	const t = p * N - i;
	setStep(i);
	reveal(t);
	const bar = prog.querySelector(".on b");
	if (bar) bar.style.transform = `scaleX(${.06 + t * .94})`;
	ember.style.opacity = String(.25 + p * .75);
}
var onScroll = () => {
	if (!ticking) {
		ticking = true;
		requestAnimationFrame(frame);
	}
};
addEventListener("scroll", onScroll, { passive: true });
addEventListener("resize", onScroll);
var goTo = (i, at = .75) => {
	const span = story.offsetHeight - innerHeight;
	const y = story.offsetTop + (i + at) / N * span;
	scrollTo({
		top: y,
		behavior: reduce() ? "auto" : "smooth"
	});
};
prog.addEventListener("click", (e) => {
	const b = e.target.closest("[data-go]");
	if (b) goTo(+b.dataset.go);
});
lines.addEventListener("click", (e) => {
	if (!e.target.closest("[data-unfold]")) return;
	unfold = true;
	const keep = cb.scrollTop;
	renderCode(cur);
	shown = -1;
	reveal(lastT);
	cb.scrollTop = keep;
});
$(".tabs").addEventListener("click", (e) => {
	const b = e.target.closest("[data-pane]");
	if (!b || cur !== STEP.run) return;
	view = b.dataset.pane === "rs" ? "rs" : "auto";
	renderCode(cur);
	reveal(lastT);
});
setStep(0);
frame();
function lightCode(part, scroll) {
	for (const l of $$(".ln.lit", lines)) l.classList.remove("lit");
	lines.classList.toggle("linking", !!part);
	if (!part) return;
	const ls = $$(`.ln[data-part="${part}"]:not(.pend)`, lines);
	ls.forEach((l) => l.classList.add("lit"));
	if (scroll && ls[0]) scrollCodeTo(ls[0].offsetTop - 24);
}
forge.onPart = (part, click) => lightCode(part, click);
lines.addEventListener("pointerover", (e) => {
	const part = e.target.closest(".ln")?.dataset.part ?? null;
	if (lines.dataset.pane !== "rs") return;
	forge.highlight(part && cur >= STEP[part] ? part : null);
});
lines.addEventListener("pointerleave", () => forge.highlight(null));
var held = false;
addEventListener("keydown", (e) => {
	if (e.key === "Alt" && !e.repeat && cur >= STEP.window && inStory()) {
		e.preventDefault();
		if (!forge.xray) {
			held = true;
			forge.setXray(true);
		}
	}
});
addEventListener("keyup", (e) => {
	if (e.key === "Alt" && held) {
		e.preventDefault();
		held = false;
		forge.setXray(false);
		lightCode(null, false);
	}
});
addEventListener("blur", () => {
	if (held) {
		held = false;
		forge.setXray(false);
	}
});
var inStory = () => {
	const r = story.getBoundingClientRect();
	return r.top < innerHeight * .5 && r.bottom > innerHeight * .5;
};
var types = $(".types");
var seg = (name, key, opts) => `<div class="tp"><span>${name}::</span><div class="tseg" role="radiogroup" aria-label="${name}">${opts.map((o) => `<button role="radio" data-k="${key}" data-v="${o}" aria-checked="${BTN[key] === o}" tabindex="${BTN[key] === o ? 0 : -1}"${o === "Soild" ? " class=\"typo\" title=\"A typo, on purpose\"" : ""}>${o}</button>`).join("")}</div></div>`;
function renderTypes() {
	types.innerHTML = seg("Variant", "variant", VARIANTS) + seg("Color", "color", COLORS) + seg("Size", "size", SIZES);
}
renderTypes();
function showErr() {
	const box = $(".rerr");
	if (BTN.variant !== "Soild") return void (box.hidden = true);
	const ln = $$(".ln", lines).find((l) => /Variant::Soild/.test(l.textContent ?? ""));
	const no = ln?.querySelector(".no")?.textContent ?? "";
	box.hidden = false;
	box.innerHTML = `<b>error[E0599]</b>: no variant, associated function, or constant named <code>Soild</code> found for enum <code>anvil_ui::button::Variant</code> in the current scope
<span class="at">  --&gt; src/main.rs:${esc(no)}</span>
<i>help</i>: there is a variant with a similar name: <code>Solid</code>`;
	ln?.classList.add("bad");
}
types.addEventListener("click", (e) => {
	const b = e.target.closest("[data-k]");
	if (!b) return;
	const k = b.dataset.k;
	BTN[k] = b.dataset.v;
	renderTypes();
	$(`[data-k="${k}"][data-v="${b.dataset.v}"]`, types).focus();
	forge.setButton(BTN);
	const keep = cb.scrollTop;
	renderCode(cur);
	shown = -1;
	reveal(1);
	cb.scrollTop = keep;
	for (const l of $$(".ln", lines)) {
		const tx = l.textContent ?? "";
		if (/Button::new\("deploy"|use anvil_ui::\{?Button|\.variant\(|\.size\(Size|\.color\(Color/.test(tx)) {
			l.classList.add("flash");
			if (/Button::new\("deploy"/.test(tx)) scrollCodeTo(l.offsetTop - cb.clientHeight * .45);
		}
	}
	showErr();
	setMeta(cur, false);
});
types.addEventListener("keydown", (e) => {
	const b = e.target.closest("[data-k]");
	if (!b || e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
	e.preventDefault();
	(e.key === "ArrowRight" ? b.nextElementSibling : b.previousElementSibling)?.click();
});
var kbTo = 0;
var kbAt = 0;
addEventListener("keydown", (e) => {
	if (!e.target.closest("input, textarea, [contenteditable], .grid, .tseg") && !e.ctrlKey && !e.metaKey && !e.altKey && inStory() && !forge.live && (e.key === "ArrowRight" || e.key === "ArrowLeft")) {
		e.preventDefault();
		const base = performance.now() - kbAt < 900 ? kbTo : cur;
		kbTo = Math.max(0, Math.min(N - 1, base + (e.key === "ArrowRight" ? 1 : -1)));
		kbAt = performance.now();
		goTo(kbTo);
	}
	if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
		e.preventDefault();
		if (forge.live && inStory()) forge.togglePalette();
		else if (cur >= STEP.palette && inStory()) goTo(STEP.run);
		else {
			$("#q").focus({ preventScroll: true });
			$("#components").scrollIntoView({ behavior: reduce() ? "auto" : "smooth" });
		}
	}
	if (e.key === "Escape") {
		if (forge.live) forge.closePalette();
		if (forge.xray) forge.setXray(false);
	}
});
var note = $(".toastmsg");
var noteT = 0;
function say(msg) {
	note.textContent = msg;
	note.classList.add("on");
	clearTimeout(noteT);
	noteT = window.setTimeout(() => note.classList.remove("on"), 1800);
}
async function copy(t, what) {
	try {
		await navigator.clipboard.writeText(t);
		say(`Copied ${what}`);
	} catch {
		say("Copying is blocked here. Select the text and copy it instead.");
	}
}
var plain = (pre) => (pre.dataset.raw ?? pre.textContent ?? "").split("\n").map((l) => l.replace(/^\$ /, "")).join("\n");
for (const pre of $$("pre[data-lang]")) {
	pre.dataset.raw = pre.textContent ?? "";
	pre.innerHTML = block(pre.textContent ?? "", pre.dataset.lang);
}
document.addEventListener("click", (e) => {
	const t = e.target;
	const b = t.closest("[data-copy]");
	if (b) copy(plain($(`pre[data-id="${b.dataset.copy}"]`)), b.closest(".snip")?.querySelector(".sh span")?.textContent ?? "code");
	if (t.closest("[data-copy-src]")) {
		const v = BTN.variant;
		if (v === "Soild") BTN.variant = "Solid";
		copy(source(Math.max(STEP.window, Math.min(cur, STEP.palette))), "main.rs");
		BTN.variant = v;
	}
	const ex = t.closest("[data-ex]");
	if (ex) copy(`cargo run --example ${ex.dataset.ex}`, `cargo run --example ${ex.dataset.ex}`);
});
var io = new IntersectionObserver((es) => {
	for (const en of es) {
		if (!en.isIntersecting) continue;
		io.unobserve(en.target);
		const el = en.target;
		if (el.dataset.count) countUp(el);
		if (el.classList.contains("agterm")) playTerm();
	}
}, { threshold: .4 });
function countUp(el) {
	const to = +el.dataset.count;
	const fmt = (v) => Math.round(v).toLocaleString("en-US");
	if (reduce()) return void (el.textContent = fmt(to));
	const t0 = performance.now();
	const go = (now) => {
		const k = Math.min(1, (now - t0) / 1100);
		el.textContent = fmt(to * (1 - (1 - k) ** 3));
		if (k < 1) requestAnimationFrame(go);
	};
	requestAnimationFrame(go);
}
$$("[data-count]").forEach((el) => io.observe(el));
var cards = $(".cards");
var q = $("#q");
var comps = [];
var kind = "";
var title = (n) => (n.charAt(0).toUpperCase() + n.slice(1)).replace(/_/g, " ");
var md = (t) => esc(t).replace(/`([^`]+)`/g, "<code>$1</code>");
var built = false;
function buildCards() {
	cards.innerHTML = comps.map((c) => `<article class="cc" data-name="${c.name}">
        <div class="pv" aria-hidden="true">${previewHTML(c.name) ?? ""}</div>
        <div class="ch"><h3>${esc(title(c.name))}</h3><span class="chip ${c.kind}">${c.kind === "entity" ? "Entity" : "Element"}</span></div>
        <p>${md(c.summary)}</p>
        <div class="cf">
          <button class="ex" data-ex="${c.name}" aria-label="Copy cargo run --example ${c.name}"><code>cargo run --example ${c.name}</code></button>
          <span class="acts"><button class="tg" data-api="${c.name}" aria-expanded="false">API</button><a href="${REPO}/blob/main/src/${c.name}.rs" target="_blank" rel="noopener">Source<span class="sr"> of ${esc(title(c.name))}</span></a></span>
        </div>
      </article>`).join("") + `<p class="none" hidden></p>`;
	built = true;
}
function renderCards() {
	if (!built) buildCards();
	const query = q.value.trim();
	const rank = /* @__PURE__ */ new Map();
	comps.forEach((c, i) => {
		if (kind && c.kind !== kind) return;
		if (!query) return void rank.set(c.name, i);
		const a = score(query, title(c.name));
		const hit = a !== null ? 1e3 - a : c.summary.toLowerCase().includes(query.toLowerCase()) ? 2e3 + i : null;
		if (hit !== null) rank.set(c.name, hit);
	});
	for (const el of $$(".cc", cards)) {
		const r = rank.get(el.dataset.name);
		el.hidden = r === void 0;
		el.style.order = String(r ?? 0);
	}
	const none = $(".none", cards);
	none.hidden = rank.size > 0;
	none.textContent = `Nothing matches "${query}". Try fewer letters.`;
	$(".count").textContent = query || kind ? `${rank.size} of 75 match` : "75 components";
}
cards.addEventListener("click", (e) => {
	const b = e.target.closest("[data-api]");
	if (!b) return;
	const n = b.dataset.api;
	const card = b.closest(".cc");
	const open = card.classList.toggle("open");
	b.textContent = open ? "Hide API" : "API";
	b.setAttribute("aria-expanded", String(open));
	let pre = card.querySelector(".api");
	if (!pre) {
		card.insertAdjacentHTML("beforeend", `<pre class="api" tabindex="0">${rust(comps.find((c) => c.name === n).api)}</pre>`);
		pre = card.querySelector(".api");
	}
	pre.hidden = !open;
});
q.addEventListener("input", renderCards);
$(".seg").addEventListener("click", (e) => {
	const b = e.target.closest("[data-kind]");
	if (!b) return;
	kind = b.dataset.kind;
	$$(".seg button").forEach((x) => x.setAttribute("aria-checked", String(x === b)));
	renderCards();
});
addEventListener("claude:export", ((e) => {
	e.detail?.setRows?.(".cards", comps.map((c) => ({
		Component: title(c.name),
		Kind: c.kind,
		Summary: c.summary,
		Example: `cargo run --example ${c.name}`,
		Source: `${REPO}/blob/main/src/${c.name}.rs`
	})));
}));
var term = $(".agterm pre");
var termDone = false;
function playTerm() {
	if (termDone || !comps.length) return;
	termDone = true;
	const api = comps.find((c) => c.name === "sonner").api.split("\n");
	const head = ["<i class=\"p\">&gt;</i> <b>get_component</b> <i class=\"s\">{ \"name\": \"sonner\" }</i>", ""];
	const body = api.slice(0, 22).map((l) => rust(l));
	const all = [
		...head,
		...body,
		`<i class="c">// ...and ${api.length - 22} more lines, then the full example</i>`
	];
	if (reduce()) return void (term.innerHTML = all.join("\n"));
	let i = 0;
	const step = () => {
		term.innerHTML = all.slice(0, ++i).join("\n") + (i < all.length ? "\n<i class=\"cur\"></i>" : "");
		if (i < all.length) setTimeout(step, i < 2 ? 380 : 45);
	};
	step();
}
fetch("./components.json").then((r) => r.json()).then((d) => {
	comps = d;
	renderCards();
	io.observe($(".agterm"));
}).catch(() => {
	cards.innerHTML = `<p class="none">The component list did not load. It is also on <a href="${REPO}#components">GitHub</a>.</p>`;
});
