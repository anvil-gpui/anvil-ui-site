// The story: ten steps, and the code that each step adds.
// main.rs is a list of chunks. A chunk shows from step `s`, and until step `u` if it is replaced.

export type Pane = 'term' | 'toml' | 'rs'

export interface Step {
  id: string
  label: string
  title: string
  text: string
  pane: Pane
  component?: string // file in src/ that this step brings in
}

export const STEPS: Step[] = [
  {
    id: 'new',
    label: 'cargo new',
    title: 'Scroll, and a Rust desktop app builds itself.',
    text: 'Anvil UI is %TOTAL% themed components for GPUI, the GPU-accelerated framework behind Zed. Keep scrolling: one real main.rs grows from an empty crate to a working app shell, one component at a time.',
    pane: 'term',
  },
  {
    id: 'deps',
    label: 'Cargo.toml',
    title: 'Three lines in Cargo.toml.',
    text: 'Anvil comes from git for now. It sits on gpui 0.3 from crates.io, and gpui_platform starts the app.',
    pane: 'toml',
  },
  {
    id: 'window',
    label: 'Window',
    title: 'Open a window and set the theme.',
    text: 'anvil_ui::init binds the keys that inputs and palettes need. Theme::dark() paints the ground #000, and every component reads its colours from that one global.',
    pane: 'rs',
    component: 'theme',
  },
  {
    id: 'sidebar',
    label: 'Sidebar',
    title: 'A sidebar, with groups and badges.',
    text: 'Sidebar is an entity: you create it once with cx.new, keep it in your view, and it holds its own selection and collapse state. One click folds it to a 56px icon rail.',
    pane: 'rs',
    component: 'sidebar',
  },
  {
    id: 'topbar',
    label: 'Top bar',
    title: 'Breadcrumbs and a primary button.',
    text: 'Elements like Button and Breadcrumbs are built inline in render(). Variant, Color and Size are enums, so a typo fails to compile. Try the pickers under the window and watch the Rust change. One of them is a typo on purpose.',
    pane: 'rs',
    component: 'button',
  },
  {
    id: 'grid',
    label: 'Data grid',
    title: 'A data grid with 100,000 rows.',
    text: 'Only the rows on screen are drawn, so sorting and scrolling stay smooth at any size. Columns resize, sort and select. The grid here holds the same 100,000 rows the Rust code makes.',
    pane: 'rs',
    component: 'data_grid',
  },
  {
    id: 'chart',
    label: 'Chart',
    title: 'An area chart that grows in.',
    text: 'LineChart, AreaChart and BarChart share one builder. The first series takes theme.primary unless you give it a colour, and hovering shows a guide and a tooltip.',
    pane: 'rs',
    component: 'chart',
  },
  {
    id: 'toasts',
    label: 'Toasts',
    title: 'Toasts that stack, in the style of Sonner.',
    text: 'The Deploy button now pushes a notice. New cards land in front, older ones tuck behind, and the stack spreads open while you hover it.',
    pane: 'rs',
    component: 'sonner',
  },
  {
    id: 'palette',
    label: 'Command palette',
    title: 'A command palette on Ctrl K.',
    text: 'Fuzzy search, groups and shortcut chips, in the style of cmdk. Picking "Deploy to production" calls the same deploy() the button uses.',
    pane: 'rs',
    component: 'command',
  },
  {
    id: 'run',
    label: 'cargo run',
    title: 'cargo run. Now it is yours to click.',
    text: 'Seven components and about 160 lines of Rust. Pick a sidebar item, sort the grid, hover the chart, press Deploy, or open the palette with Ctrl K.',
    pane: 'term',
  },
]

export const STEP = Object.fromEntries(STEPS.map((s, i) => [s.id, i])) as Record<string, number>

export interface Chunk {
  s: number
  u?: number
  t: string | (() => string)
}

const c = (id: string, t: Chunk['t'], until?: string): Chunk => ({ s: STEP[id], u: until ? STEP[until] : undefined, t })
export const text = (k: Chunk) => (typeof k.t === 'function' ? k.t() : k.t)

// The Deploy button's typed style, set by the pickers on the Top bar step.
export const VARIANTS = ['Solid', 'Bordered', 'Flat', 'Ghost', 'Soild'] as const
export const COLORS = ['Default', 'Primary', 'Danger'] as const
export const SIZES = ['Sm', 'Md', 'Lg'] as const
export const BTN = { variant: 'Solid', color: 'Primary', size: 'Md' } as { variant: string; color: string; size: string }

function mods(): string[] {
  const m: string[] = []
  if (BTN.variant !== 'Solid') m.push(`.variant(Variant::${BTN.variant})`)
  if (BTN.color !== 'Default') m.push(`.color(Color::${BTN.color})`)
  if (BTN.size !== 'Md') m.push(`.size(Size::${BTN.size})`)
  return m
}
function btnImport(): string {
  const e = [BTN.color !== 'Default' && 'Color', BTN.size !== 'Md' && 'Size', BTN.variant !== 'Solid' && 'Variant'].filter(Boolean) as string[]
  if (!e.length) return 'use anvil_ui::Button;'
  return e.length === 1 ? `use anvil_ui::{Button, button::${e[0]}};` : `use anvil_ui::{Button, button::{${e.join(', ')}}};`
}
const I = '                            '
function btnPlain(): string {
  const m = mods()
  if (m.length <= 1) return `${I}.child(Button::new("deploy", "Deploy")${m.join('')}),`
  return `${I}.child(\n${I}    Button::new("deploy", "Deploy")\n${m.map(x => `${I}        ${x}`).join('\n')},\n${I}),`
}
function btnClick(): string {
  return `${I}.child(\n${I}    Button::new("deploy", "Deploy")\n${[...mods(), '.on_click(cx.listener(|this, _, _, cx| this.deploy(cx)))'].map(x => `${I}        ${x}`).join('\n')},\n${I}),`
}

export const TERM_NEW = [
  '$ cargo new forge',
  '    Creating binary (application) `forge` package',
  '$ cd forge',
]

export const TERM_RUN = [
  '$ cargo run',
  '   Compiling anvil-ui v0.1.0 (https://github.com/anvil-gpui/anvil-ui)',
  '   Compiling forge v0.1.0 (~/forge)',
  '     Running `target/debug/forge`',
]

export const TOML: Chunk[] = [
  c('deps', `[package]
name = "forge"
version = "0.1.0"
edition = "2024"

[dependencies]`),
  c('deps', `anvil-ui = { git = "https://github.com/anvil-gpui/anvil-ui" }
gpui = "0.3"
gpui_platform = "0.3"`),
]
// the first chunk is shown as already there (cargo new wrote it)
export const TOML_BASE = 1

export const RS: Chunk[] = [
  c('topbar', `use anvil_ui::breadcrumbs::Breadcrumbs;`),
  c('chart', `use anvil_ui::chart::AreaChart;`),
  c('palette', `use anvil_ui::command::{Command, CommandEvent, CommandItem};`),
  c('grid', `use anvil_ui::data_grid::{Column, DataGrid};`),
  c('sidebar', `use anvil_ui::sidebar::{Sidebar, SidebarGroup, SidebarItem};`),
  c('toasts', `use anvil_ui::sonner::{Kind, Notice, Sonner};`),
  c('window', `use anvil_ui::Theme;`),
  c('topbar', btnImport),
  c('window', `use gpui::{
    App, Bounds, Context, Entity, KeyBinding, SharedString, Window, WindowBounds, WindowOptions,
    actions, div, prelude::*, px, size,
};
use gpui_platform::application;
`),
  c('palette', `actions!(forge, [TogglePalette]);
`),
  c('grid', `const SERVICES: [&str; 5] = ["api", "web", "worker", "billing", "search"];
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
  c('window', `struct Forge {`),
  c('sidebar', `    sidebar: Entity<Sidebar>,`),
  c('grid', `    grid: Entity<DataGrid>,`),
  c('toasts', `    toasts: Entity<Sonner>,`),
  c('palette', `    palette: Entity<Command>,`),
  c('window', `}
`),
  c('toasts', `impl Forge {
    fn deploy(&mut self, cx: &mut Context<Self>) {
        self.toasts.update(cx, |t, cx| {
            t.push(Notice::new("Deployed to production").description("api, 38s").kind(Kind::Success), cx)
        });
    }
}
`),
  c('window', `impl Render for Forge {
    fn render(&mut self, _: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let theme = Theme::of(cx);
        div()
            .size_full()
            .flex()
            .bg(theme.background)
            .text_color(theme.foreground)`),
  c('palette', `            .on_action(cx.listener(|this, _: &TogglePalette, w, cx| {
                this.palette.update(cx, |p, cx| p.toggle(w, cx))
            }))`),
  c('sidebar', `            .child(self.sidebar.clone())`),
  c('topbar', `            .child(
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
  c('topbar', btnPlain, 'toasts'),
  c('toasts', btnClick),
  c('topbar', `                    )`),
  c('chart', `                    .child(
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
  c('grid', `                    .child(div().flex_1().child(self.grid.clone()))`),
  c('topbar', `            )`),
  c('toasts', `            .child(self.toasts.clone())`),
  c('palette', `            .child(self.palette.clone())`),
  c('window', `    }
}

fn main() {
    application().run(|cx: &mut App| {
        anvil_ui::init(cx);
        cx.set_global(Theme::dark());`),
  c('palette', `        cx.bind_keys([KeyBinding::new("ctrl-k", TogglePalette, None)]);`),
  c('window', `        let bounds = Bounds::centered(None, size(px(1100.), px(720.)), cx);
        cx.open_window(
            WindowOptions { window_bounds: Some(WindowBounds::Windowed(bounds)), ..Default::default() },
            |_, cx| {
                cx.new(|cx| {`),
  c('palette', `                    let palette = cx.new(|cx| {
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
  c('window', `                    Forge {`),
  c('sidebar', `                        sidebar: cx.new(|_| {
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
  c('grid', `                        grid: cx.new(|cx| {
                            DataGrid::new(cx)
                                .column(Column::new("id", "Deploy").width(px(100.)).sortable(true))
                                .column(Column::new("service", "Service").width(px(140.)).sortable(true))
                                .column(Column::new("time", "Build (s)").width(px(120.)).sortable(true))
                                .column(Column::new("status", "Status").sortable(true))
                                .rows(rows())
                                .striped(true)
                        }),`),
  c('toasts', `                        toasts: cx.new(|_| Sonner::new()),`),
  c('palette', `                        palette,`),
  c('window', `                    }
                })
            },
        )
        .detach_and_log_err(cx);
        cx.activate(true);
    });
}`),
]

export const visible = (k: Chunk, step: number) => k.s <= step && (k.u === undefined || step <= k.u)
export const removed = (k: Chunk, step: number) => k.u !== undefined && step === k.u

// main.rs as it stands at a step, for copying and for the line count
export function source(step: number): string {
  return RS.filter(k => k.s <= step && (k.u === undefined || step < k.u)).map(text).join('\n') + '\n'
}
