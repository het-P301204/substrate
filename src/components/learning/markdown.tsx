import { Fragment, lazy, memo, Suspense, useMemo, type ReactNode } from 'react'
import { parse, type Block, type Inline } from '@/learning/markdown'
import { CodeBlock } from '@/components/ui/CodeBlock'
import { Go } from '@/components/ui/Go'
import { Picture } from './Picture'
import s from './notes-parts.module.css'

const Equation = lazy(() => import('@/components/ui/Equation')), InlineMath = lazy(() => import('./InlineMath')), NoteDiagram = lazy(() => import('./NoteDiagram'))

const line = (l: Inline[]): ReactNode => l.map((x, i) => {
  switch (x.t) {
    case 'text': return <Fragment key={i}>{x.v}</Fragment>
    case 'code': return <code key={i}>{x.v}</code>
    case 'math': return <Suspense key={i} fallback={<code data-wait>{x.v}</code>}><InlineMath tex={x.v} /></Suspense>
    case 'strong': return <strong key={i}>{line(x.c)}</strong>
    case 'em': return <em key={i}>{line(x.c)}</em>
    case 'del': return <del key={i}>{line(x.c)}</del>
    case 'break': return <br key={i} />
    case 'picture': return <Picture key={i} id={x.id} alt={x.alt} />
    case 'link': return x.inside ? <Go key={i} to={x.href} className="link">{line(x.c)}</Go> : <a key={i} href={x.href} className="link" target="_blank" rel="noopener noreferrer">{line(x.c)}</a>
  }
})
const names: Record<string, string> = { c: 'C', cpp: 'C++', js: 'JavaScript', ts: 'TypeScript', py: 'Python', python: 'Python', bash: 'Shell', sh: 'Shell', json: 'JSON', sql: 'SQL', html: 'HTML', css: 'CSS', rust: 'Rust', go: 'Go', yaml: 'YAML' }

/** A note as it reads. Built from React elements only: text from the learner never becomes HTML. `onTick` gets the line of a box that was pressed. */
export const Markdown = memo(function Markdown({ text, onTick }: { text: string; onTick?: (line: number) => void }) {
  const all = useMemo(() => parse(text), [text])
  // A headline of a note stands below the title of the note, which is a second level.
  const show = (b: Block, i: number): ReactNode => {
    switch (b.t) {
      case 'heading': { const H = `h${Math.min(6, b.level + 2)}` as 'h3'; return <H key={i} data-level={b.level}>{line(b.c)}</H> }
      case 'p': return <p key={i}>{line(b.c)}</p>
      case 'rule': return <hr key={i} />
      case 'quote': return <blockquote key={i}>{b.c.map(show)}</blockquote>
      case 'math': return <div key={i} className={s.math} tabIndex={0} role="group" aria-label="Formula"><Suspense fallback={<code data-wait>{b.v}</code>}><Equation tex={b.v} /></Suspense></div>
      case 'code': return b.lang === 'mermaid' ? <Suspense key={i} fallback={<pre data-wait>{b.v}</pre>}><NoteDiagram code={b.v} /></Suspense> : <CodeBlock key={i} title={Object.hasOwn(names, b.lang) ? names[b.lang] : b.lang || 'Code'} language={b.lang || 'text'} code={b.v} notes={[]} />
      case 'table': return <div key={i} className={s.table} tabIndex={0} role="group" aria-label="Table"><table><thead><tr>{b.head.map((c, k) => <th key={k} scope="col" style={{ textAlign: b.align[k] }}>{line(c)}</th>)}</tr></thead><tbody>{b.rows.map((r, k) => <tr key={k}>{r.map((c, j) => <td key={j} style={{ textAlign: b.align[j] }}>{line(c)}</td>)}</tr>)}</tbody></table></div>
      case 'list': {
        const items = b.items.map((x, k) => x.task === undefined ? <li key={k}>{x.c.map(show)}</li> : (
          <li key={k} data-task><input type="checkbox" checked={x.task} disabled={!onTick} onChange={() => onTick?.(x.line)} aria-label={plainOf(x.c)} /><div>{x.c.map(show)}</div></li>
        ))
        return b.ordered ? <ol key={i} start={b.start}>{items}</ol> : <ul key={i}>{items}</ul>
      }
    }
  }
  return <div className={s.text}>{all.map(show)}</div>
})
const words = (l: Inline[]): string => l.map((x) => ('c' in x ? words(x.c) : 'v' in x ? x.v : x.t === 'picture' ? x.alt : ' ')).join('')
const plainOf = (c: Block[]) => { const p = c.find((b) => b.t === 'p'); return (p && 'c' in p ? words(p.c as Inline[]) : '') || 'Task' }
