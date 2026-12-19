// Copies dist/ over the repo root, which GitHub Pages serves from main.
// Run through `npm run ship`. llms.txt and llms-full.txt at the root are left alone.
import { cpSync, rmSync } from 'node:fs'
import { fileURLToPath } from 'node:url'

const at = p => fileURLToPath(new URL(p, import.meta.url))
for (const dir of ['assets', 'fonts']) rmSync(at(`../../${dir}`), { recursive: true, force: true })
cpSync(at('../dist'), at('../..'), { recursive: true })
console.log('dist/ copied to the repo root')
