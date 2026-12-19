import { readFileSync } from 'node:fs'
import { defineConfig, type Plugin } from 'vite'

// %TOTAL%, %ELEMENTS% and %ENTITIES% in index.html and src/ come from components.json,
// so the counts on the page can't drift from the library.
const comps: { kind: string }[] = JSON.parse(readFileSync(new URL('./public/components.json', import.meta.url), 'utf8'))
const n = (kind: string) => String(comps.filter(c => c.kind === kind).length)
const fill = (s: string) =>
  s.replaceAll('%TOTAL%', String(comps.length)).replaceAll('%ELEMENTS%', n('element')).replaceAll('%ENTITIES%', n('entity'))
const counts: Plugin = {
  name: 'component-counts',
  enforce: 'pre',
  transform: (code, id) => (/\/src\/\w+\.ts$/.test(id) ? fill(code) : null),
  transformIndexHtml: { order: 'pre', handler: fill },
}

export default defineConfig({
  base: './',
  plugins: [counts],
  build: {
    minify: false,
    cssMinify: false,
    assetsInlineLimit: 0,
    modulePreload: false,
    rollupOptions: { output: { entryFileNames: 'assets/app.js', assetFileNames: 'assets/[name][extname]' } },
  },
})
