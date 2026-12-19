# Anvil UI scroll-story site

Handoff notes for Claude Code. Read this before changing anything.

## What this is

The Anvil UI website (anvil-gpui/anvil-ui, a component library for GPUI in Rust). The page opens on `cargo new forge`. Each scroll step writes a few lines of real Rust into main.rs, then the matching Anvil component lands in a live "Forge" window: sidebar, top bar with buttons and breadcrumbs, a data grid with 100,000 rows, an area chart, Sonner toasts, a command palette. The last step compiles and runs the app. After the story come a stats band, a searchable index of all 70 components, install steps, and a section for agents (MCP, llms.txt).

The source lives in the `scroll-story/` folder of anvil-gpui/anvil-ui-site. GitHub Pages serves the repo root of `main` with no build step, so the built files are committed there: `npm run ship` builds and copies `dist/` over the root. Never edit the root `index.html`, `assets/` or `fonts/` by hand. `llms.txt` and `llms-full.txt` at the root are written by anvil-ui's `scripts/gen_llms.py`.

Om owns this. Do not push to `main`, open a PR, or change Pages settings unless Om asks in this session.

## Run it

```
npm install
npm run dev          # http://localhost:5173
npm run build        # static output in dist/
npm run ship         # build, then copy dist/ to the repo root; commit the result
npm run check:rust   # cargo check every main.rs the story shows (see below)
```

Static site, Vite + TypeScript, no framework, no runtime dependencies. `vite.config.ts` keeps the build unminified with fixed file names (`assets/app.js`, `assets/index.css`) and `base: './'`, so `dist/` works from any subfolder, including a Pages subpath.

## File map

- `src/story.ts`: the content. `STEPS` holds the ten steps (`new, deps, window, sidebar, topbar, grid, chart, toasts, palette, run`) with caption, body and which pane shows. `RS` and `TOML` are lists of `Chunk {s, u?, t}`: a chunk appears at step `s`, disappears after step `u`, and `t` is its text or a function of the button picker state `BTN`. `source(step)` builds main.rs for a step. Edit Rust here and nowhere else.
- `src/main.ts`: the engine. Scroll progress maps to a step and a local `t`. For `t < WRITE` (0.5) the new code lines type in (`reveal`), then `setStep` lands the component, fires sparks and updates captions. Also here: diff folding (`folded`, five or more unchanged lines collapse to a button), the code pane glide scroll, the compile beat on the run step, X-ray mode (hold Alt or Option), the Variant/Color/Size pickers and the fake rustc error for the `Soild` typo (`showErr`), arrow-key step navigation (`kbTo`/`kbAt`), Ctrl/Cmd+K, copy buttons (copying turns `Soild` back into `Solid`), the count-up stats, the component index (`buildCards` builds once, `renderCards` only toggles `hidden` and `order`), and the agents terminal.
- `src/app.ts`: `ForgeWindow`, the HTML stand-in for the GPUI app. Every region has `data-part` (window, sidebar, topbar, grid, chart, toasts, palette) which X-ray and the code highlight key on. `setStep(i)` turns parts on. The grid is virtual (36 px rows, cached sort orders in `Uint32Array`). `score()` is a port of anvil's `command::score` fuzzy match. Each instance suffixes its ids with `this.k`.
- `src/fx.ts`: `Sparks`, the canvas sparks when a component lands.
- `src/highlight.ts`: small Rust/TOML/shell/JSON highlighters.
- `src/previews.ts` + `src/previews.css`: one HTML thumbnail per component for the index (`previewHTML(name)`), all scoped under `.pv`.
- `src/style.css`: in layers. Base layout first, then the v2 block (writing animation, hero, button variants, X-ray, stats band, agents), the v3 block (review fixes: screen reader text, ghost window, folding, error box, mobile), and the v4 block (desktop: `--max` grows to 1600/1800/2160 px at 1900/2300 px wide, hanging indent for wrapped code via `--n` and `--k`, the hero layout at 1000 px and up where the code pane floats over the ghost window).
- `index.html`: all markup. The hero caption is prefilled so the first paint has text.
- `public/components.json`: name, summary, kind (entity or element) and API for every component (theme left out). Written by anvil-ui's `scripts/gen_llms.py` when this repo is checked out next to it. Don't edit by hand.
- `vite.config.ts`: also fills `%TOTAL%`, `%ELEMENTS%` and `%ENTITIES%` in `index.html` and `src/*.ts` from that file. Use them instead of typing a count.
- `public/share.jpg`: the 1200x630 link preview, a capture of the run step with the headline swapped. `public/favicon.svg`: the anvil mark.
- `scripts/ship.mjs`: the copy step of `npm run ship`.
- `public/fonts/`: Geist and Geist Mono variable woff2, self-hosted (OFL).
- `scripts/dump-steps.ts`, `scripts/check-rust.sh`: the Rust check.

## Rules

1. Every Rust line on the page must compile. After any change to `story.ts`, run `npm run check:rust`. It writes main.rs for steps 2 to 9 plus three picker combinations and runs `cargo check` on each against anvil-ui. It needs Rust 1.98 or newer, because gpui-macros 0.3 uses `str::trim_prefix`, which 1.97 stable rejects. Use beta if stable is older: `RUSTUP_TOOLCHAIN=beta npm run check:rust`. Set `ANVIL_PATH=../anvil-ui` to check against a local clone, and `CARGO_TARGET_DIR` to reuse a build. The one deliberate error is `Variant::Soild`; its rustc message in `main.ts` was copied from a real run, so refresh it if anvil's enum changes.
2. Match the real library. Component names, builder methods and colors come from anvil-ui. Dark theme tokens from `src/theme.rs`: background #000, text #ecedee, muted #a1a1aa, surface #18181b, border #27272a, default #3f3f46, primary #006fee, danger #f31260. Check the repo before inventing an API.
3. Keep scroll smooth. Never write a CSS custom property on a large subtree every frame; that cost 2.2 s of style recalc once. Animate `transform` and `opacity` on single elements. Don't rebuild the component index on filter. Test with 4x CPU throttle: the target is under 10 frames over 33 ms for a full scroll.
4. Reduced motion must still work: no typing, no sparks, steps snap, and nothing is hidden behind an animation.
5. The ghost window (the faded finished app on the first screens) lives in `.ghostwrap`, a sibling of `.view > .forge`, and is `inert`. Keep it outside `.forge`, and scope every selector to `.view > .forge` or a `ForgeWindow` instance. Nesting it once broke the palette focus.
6. Accessibility: the story has an sr-only h1 and a live `#sr-step` line, the grid uses grid roles with `aria-rowcount`, pickers use roving tabindex, the window is `inert` until the run step. Run axe after UI changes.
7. Copy: plain and specific. No em dashes, no "seamless", "powerful", "unlock", "elevate", "it's not X, it's Y", no rule-of-three filler. Om reads every line.
8. Check at 390, 768, 1024, 1280, 1440, 1920 and 2560 px wide before calling a layout change done.

## Known gaps and ideas

- X-ray labels can overlap on phones under 400 px.
- Some component thumbnails fail axe contrast; they sit inside `aria-hidden`, so it is cosmetic, but worth fixing.
- Tested in headless Chrome only. Safari, Firefox and real phones are unchecked; Safari's `overflow: clip` and `inert` support are the likely trouble spots.
- Ideas not built: wires from each code chunk to the part it draws, and a step rail you can scrub with thumbnail previews.

## After a batch of new components

1. In anvil-ui, run `python scripts/gen_llms.py`. It updates `public/components.json` and the root llms files here.
2. Add a thumbnail per new component in `src/previews.ts`.
3. Run `npm run ship`, check the page, and commit the source and the root together.
