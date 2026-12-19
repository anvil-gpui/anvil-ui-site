# Anvil UI scroll-story site

Static site, Vite + TypeScript, no framework.

    npm install
    npm run dev          # local server
    npm run build        # output in dist/
    npm run ship         # build and copy to the repo root, which Pages serves
    npm run check:rust   # cargo check every main.rs the story shows (Rust 1.98+)

- `src/story.ts`: the ten steps and the main.rs chunks each step adds. Every step's main.rs passed `cargo check` against anvil-ui (gpui 0.3, Rust 1.101 beta).
- `src/app.ts`: the Forge window (sidebar, top bar, data grid with 100,000 virtual rows, area chart, toasts, command palette).
- `src/main.ts`: scroll engine, code pane, component index, copy buttons.
- `public/components.json`: name, summary, kind and API of every component, written by anvil-ui's scripts/gen_llms.py.
- Fonts: Geist and Geist Mono (OFL), hosted with the site in `public/fonts`.

Notes for working on it, including with Claude Code, are in CLAUDE.md.
