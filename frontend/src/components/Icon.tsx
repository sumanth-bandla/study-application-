import * as Icons from 'lucide-react'
import type { LucideProps } from 'lucide-react'

// Explicit aliases for names that changed across lucide versions.
const ALIASES: Record<string, string> = {
  'bar-chart-2': 'ChartColumn',
  'bar-chart-3': 'ChartColumnBig',
  'line-chart': 'ChartLine',
  'pie-chart': 'ChartPie',
  'check-square': 'SquareCheckBig',
  'check-circle': 'CircleCheck',
  'check-circle-2': 'CircleCheckBig',
  'alert-triangle': 'TriangleAlert',
  'alert-circle': 'CircleAlert',
  'x-circle': 'CircleX',
  'plus-circle': 'CirclePlus',
  'grid-3x3': 'Grid3X3',
  'terminal-square': 'SquareTerminal',
  'edit-3': 'PenLine',
  'edit-2': 'Pen',
  'file-text': 'FileText',
  'help-circle': 'CircleHelp',
  'arrow-right-circle': 'CircleArrowRight',
  github: 'Github',
}

function toPascal(name: string): string {
  return name
    .split(/[-_]/)
    .filter(Boolean)
    .map((part) => (/^\d/.test(part) ? part : part.charAt(0).toUpperCase() + part.slice(1)))
    .join('')
}

export function resolveIcon(name: string): React.ComponentType<LucideProps> {
  const candidates = [ALIASES[name], toPascal(name), ALIASES[name] ? undefined : `${toPascal(name)}Icon`].filter(Boolean) as string[]
  for (const c of candidates) {
    const mod = Icons as unknown as Record<string, React.ComponentType<LucideProps>>
    if (mod[c]) return mod[c]
  }
  return Icons.Circle
}

export function Icon({ name, ...props }: { name: string } & LucideProps) {
  const Cmp = resolveIcon(name)
  return <Cmp {...props} />
}
