// Writes main.rs as it stands at every story step, plus a few picker combinations,
// so scripts/check-rust.sh can run cargo check on each one.
// Run: node --experimental-strip-types scripts/dump-steps.ts <out-dir>
import { source, STEPS, BTN } from '../src/story.ts'
import { writeFileSync, mkdirSync } from 'node:fs'

const out = process.argv[2] ?? 'rust-steps'
mkdirSync(out, { recursive: true })
STEPS.forEach((_, i) => {
  if (i >= 2) writeFileSync(`${out}/step${i}.rs`, source(i))
})
const combos: [string, typeof BTN][] = [
  ['all', { variant: 'Ghost', color: 'Danger', size: 'Lg' }],
  ['one', { variant: 'Flat', color: 'Default', size: 'Md' }],
  ['none', { variant: 'Solid', color: 'Default', size: 'Md' }],
]
for (const [name, b] of combos) {
  Object.assign(BTN, b)
  for (const i of [4, 7, 9]) writeFileSync(`${out}/${name}${i}.rs`, source(i))
}
console.log(`wrote ${out}/`)
