import * as Icons from 'lucide-react'
import { readFileSync, readdirSync, statSync } from 'node:fs'
import { join } from 'node:path'

const ALIASES = {
  'bar-chart-2': 'ChartColumn', 'bar-chart-3': 'ChartColumnBig', 'line-chart': 'ChartLine',
  'pie-chart': 'ChartPie', 'check-square': 'SquareCheckBig', 'check-circle': 'CircleCheck',
  'check-circle-2': 'CircleCheckBig', 'alert-triangle': 'TriangleAlert', 'alert-circle': 'CircleAlert',
  'x-circle': 'CircleX', 'plus-circle': 'CirclePlus', 'grid-3x3': 'Grid3X3',
  'terminal-square': 'SquareTerminal', 'edit-3': 'PenLine', 'edit-2': 'Pen',
  'file-text': 'FileText', 'help-circle': 'CircleHelp', 'arrow-right-circle': 'CircleArrowRight',
  github: 'Github',
}
const pascal = (n) => n.split(/[-_]/).filter(Boolean).map((p) => /^\d/.test(p) ? p : p[0].toUpperCase() + p.slice(1)).join('')

function walk(dir, out = []) {
  for (const f of readdirSync(dir)) {
    const p = join(dir, f)
    if (statSync(p).isDirectory()) walk(p, out)
    else if (/\.(ts|tsx)$/.test(f)) out.push(p)
  }
  return out
}

const files = walk('src')
const names = new Set()
for (const file of files) {
  const txt = readFileSync(file, 'utf8')
  for (const m of txt.matchAll(/icon:\s*'([a-z0-9-]+)'/g)) names.add(m[1])
  for (const m of txt.matchAll(/<Icon\s+name="([a-z0-9-]+)"/g)) names.add(m[1])
}
const missing = []
for (const name of names) {
  const candidates = [ALIASES[name], pascal(name)].filter(Boolean)
  const ok = candidates.some((c) => Icons[c])
  if (!ok) missing.push(name)
}
console.log('Total icon names:', names.size)
console.log('Missing:', missing.length ? missing.join(', ') : 'none')
