import React from 'react'

// Tiny safe Markdown renderer (React elements only — no dangerouslySetInnerHTML).

function renderInline(text: string, keyPrefix = 'i'): React.ReactNode[] {
  const nodes: React.ReactNode[] = []
  // Tokenize: `code`, **bold**, [link](url)
  const regex = /(`[^`]+`)|(\*\*[^*]+\*\*)|(\[[^\]]+\]\([^)]+\))/g
  let last = 0
  let m: RegExpExecArray | null
  let k = 0
  while ((m = regex.exec(text)) !== null) {
    if (m.index > last) nodes.push(text.slice(last, m.index))
    const tok = m[0]
    if (tok.startsWith('`')) {
      nodes.push(<code key={`${keyPrefix}-c${k++}`}>{tok.slice(1, -1)}</code>)
    } else if (tok.startsWith('**')) {
      nodes.push(<strong key={`${keyPrefix}-b${k++}`}>{tok.slice(2, -2)}</strong>)
    } else {
      const lm = /\[([^\]]+)\]\(([^)]+)\)/.exec(tok)
      if (lm) {
        nodes.push(
          <a key={`${keyPrefix}-l${k++}`} href={lm[2]} target="_blank" rel="noreferrer noopener">
            {lm[1]}
          </a>,
        )
      } else nodes.push(tok)
    }
    last = m.index + tok.length
  }
  if (last < text.length) nodes.push(text.slice(last))
  return nodes
}

function Table({ header, rows }: { header: string[]; rows: string[][] }) {
  return (
    <div className="overflow-x-auto">
      <table>
        <thead>
          <tr>{header.map((h, i) => <th key={i}>{renderInline(h, `h${i}`)}</th>)}</tr>
        </thead>
        <tbody>
          {rows.map((r, ri) => (
            <tr key={ri}>{r.map((c, ci) => <td key={ci}>{renderInline(c, `r${ri}c${ci}`)}</td>)}</tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

export function Markdown({ content, className = '' }: { content: string; className?: string }) {
  const blocks: React.ReactNode[] = []
  // Split out fenced code blocks.
  const segments = content.split(/```(\w*)\n?([\s\S]*?)```/g)
  // segments: text, lang, code, text, lang, code ...
  let blockKey = 0
  for (let s = 0; s < segments.length; s++) {
    if (s % 3 === 1) {
      const lang = segments[s]
      const code = segments[s + 1] ?? ''
      blocks.push(
        <pre key={`code-${blockKey++}`}>
          {lang && <div className="mb-2 text-[10px] font-bold uppercase tracking-widest text-slate-500">{lang}</div>}
          <code>{code.replace(/\n$/, '')}</code>
        </pre>,
      )
      s++
      continue
    }
    const text = segments[s]
    if (!text) continue
    const lines = text.split('\n')
    let i = 0
    while (i < lines.length) {
      const line = lines[i]
      const trimmed = line.trim()
      if (!trimmed) { i++; continue }

      if (trimmed.startsWith('### ')) {
        blocks.push(<h3 key={blockKey++}>{renderInline(trimmed.slice(4))}</h3>); i++; continue
      }
      if (trimmed.startsWith('## ')) {
        blocks.push(<h2 key={blockKey++}>{renderInline(trimmed.slice(3))}</h2>); i++; continue
      }
      if (trimmed.startsWith('# ')) {
        blocks.push(<h1 key={blockKey++}>{renderInline(trimmed.slice(2))}</h1>); i++; continue
      }
      if (trimmed.startsWith('> ')) {
        const quote: string[] = []
        while (i < lines.length && lines[i].trim().startsWith('> ')) { quote.push(lines[i].trim().slice(2)); i++ }
        blocks.push(<blockquote key={blockKey++}>{renderInline(quote.join(' '))}</blockquote>)
        continue
      }
      if (/^[-*] /.test(trimmed)) {
        const items: string[] = []
        while (i < lines.length && /^[-*] /.test(lines[i].trim())) { items.push(lines[i].trim().replace(/^[-*] /, '')); i++ }
        blocks.push(<ul key={blockKey++}>{items.map((it, j) => <li key={j}>{renderInline(it, `ul${blockKey}-${j}`)}</li>)}</ul>)
        continue
      }
      if (/^\d+\.\s/.test(trimmed)) {
        const items: string[] = []
        while (i < lines.length && /^\d+\.\s/.test(lines[i].trim())) { items.push(lines[i].trim().replace(/^\d+\.\s/, '')); i++ }
        blocks.push(<ol key={blockKey++}>{items.map((it, j) => <li key={j}>{renderInline(it, `ol${blockKey}-${j}`)}</li>)}</ol>)
        continue
      }
      // Table block
      if (trimmed.includes('|') && i + 1 < lines.length && /^\s*\|?[\s:|-]+\|?\s*$/.test(lines[i + 1])) {
        const splitRow = (r: string) => r.replace(/^\s*\|/, '').replace(/\|\s*$/, '').split('|').map((c) => c.trim())
        const header = splitRow(trimmed)
        i += 2
        const rows: string[][] = []
        while (i < lines.length && lines[i].trim().includes('|')) { rows.push(splitRow(lines[i].trim())); i++ }
        blocks.push(<Table key={blockKey++} header={header} rows={rows} />)
        continue
      }
      // Paragraph (merge consecutive plain lines)
      const para: string[] = []
      while (
        i < lines.length &&
        lines[i].trim() &&
        !/^(#{1,3}\s|[-*]\s|\d+\.\s|>\s)/.test(lines[i].trim()) &&
        !(lines[i].trim().includes('|') && i + 1 < lines.length && /^\s*\|?[\s:|-]+\|?\s*$/.test(lines[i + 1]))
      ) {
        para.push(lines[i].trim())
        i++
      }
      blocks.push(<p key={blockKey++}>{renderInline(para.join(' '), `p${blockKey}`)}</p>)
    }
  }
  return <div className={`md-body ${className}`}>{blocks}</div>
}
