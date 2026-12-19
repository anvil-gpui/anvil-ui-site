# anvil-ui-site

Website for [Anvil UI](https://github.com/anvil-gpui/anvil-ui), UI components for Rust GPUI apps. Live at https://anvil-gpui.github.io/anvil-ui-site/.

The source is in [`scroll-story/`](scroll-story/README.md) (Vite + TypeScript). GitHub Pages serves this folder as is, so `index.html`, `assets/`, `fonts/`, `components.json`, `favicon.svg` and `share.jpg` here are build output. Don't edit them by hand:

```sh
cd scroll-story
npm install
npm run dev     # work on it
npm run ship    # build and copy to the repo root, then commit
```

`llms.txt` and `llms-full.txt` come from `scripts/gen_llms.py` in the anvil-ui repo.
