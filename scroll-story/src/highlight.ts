// Small syntax highlighter for Rust, TOML, shell and JSON. Good enough for the snippets on this page.

export const esc = (s: string) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;')

const KW = new Set(
  'as async await break const continue crate dyn else enum extern false fn for if impl in let loop match mod move mut pub ref return self Self static struct super trait true type unsafe use where while'.split(' '),
)

const RUST = /(\/\/[^\n]*)|("(?:\\.|[^"\\])*")|('(?:\\.|[^'\\])')|(\b\d[\d_]*(?:\.\d*)?(?:u32|usize|f32|f64|i32)?\b)|(\b[a-z_][a-z0-9_]*!)|(\b[A-Z][A-Za-z0-9_]*\b)|(\b[a-z_][a-z0-9_]*\b)(?=\s*\()|(\b[a-z_][a-z0-9_]*\b)|([^\w\s"'/]+|\/)/g

export function rust(src: string): string {
  let out = ''
  let last = 0
  src.replace(RUST, (m, com, str, chr, num, mac, typ, call, word, punct, i: number) => {
    out += esc(src.slice(last, i))
    last = i + m.length
    if (com) out += `<i class="c">${esc(m)}</i>`
    else if (str || chr) out += `<i class="s">${esc(m)}</i>`
    else if (num) out += `<i class="n">${m}</i>`
    else if (mac) out += `<i class="m">${m}</i>`
    else if (typ) out += KW.has(m) ? `<i class="k">${m}</i>` : `<i class="t">${m}</i>`
    else if (call) out += KW.has(m) ? `<i class="k">${m}</i>` : `<i class="f">${m}</i>`
    else if (word) out += KW.has(m) ? `<i class="k">${m}</i>` : esc(m)
    else if (punct) out += `<i class="p">${esc(m)}</i>`
    return m
  })
  return out + esc(src.slice(last))
}

export function toml(line: string): string {
  if (/^\s*\[/.test(line)) return `<i class="k">${esc(line)}</i>`
  return esc(line)
    .replace(/^([\w-]+)(\s*=)/, '<i class="f">$1</i>$2')
    .replace(/(&quot;.*?&quot;)/g, '<i class="s">$1</i>')
    .replace(/\b(git|version)(\s*=)/g, '<i class="f">$1</i>$2')
}

export function shell(line: string): string {
  if (line.startsWith('$ ')) return `<i class="p">$</i> <b>${esc(line.slice(2))}</b>`
  return `<i class="o">${esc(line)}</i>`
}

export function json(src: string): string {
  return esc(src)
    .replace(/(&quot;[^&]*?&quot;)(\s*:)/g, '<i class="f">$1</i>$2')
    .replace(/:\s*(&quot;[^&]*?&quot;)/g, ': <i class="s">$1</i>')
}

export function block(src: string, lang: 'rust' | 'toml' | 'shell' | 'json'): string {
  if (lang === 'rust') return rust(src)
  if (lang === 'json') return json(src)
  return src.split('\n').map(lang === 'toml' ? toml : shell).join('\n')
}
