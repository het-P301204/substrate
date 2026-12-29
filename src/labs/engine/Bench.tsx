import { useEffect, useRef, useState, type ReactNode } from 'react'
import { CircleAlert, Info, TriangleAlert } from 'lucide-react'
import type { Configs, Readings } from '../experiments/types'
import type { Problem, SimId } from './types'
import s from './bench.module.css'

export interface BenchProps<S extends SimId> {
  config: Configs[S]
  /** `key` groups quick changes to one thing into one step of undo. */
  onChange: (config: Configs[S], key?: string) => void
  undo?: () => void
  redo?: () => void
  /** Called whenever there is something new to see. Steps are judged by it. */
  report: (reading: Readings[S]) => void
  palette?: string[]
  /** Steps of the experiment, shown beside the bench. */
  guide?: ReactNode
}

/** One pane of the workspace. Where the window is wide enough it scrolls by itself, and can then be reached with the keyboard. */
function Pane({ name, className, guide, children }: { name: string; className: string; guide?: boolean; children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null), [scrolls, setScrolls] = useState(false)
  useEffect(() => {
    const el = ref.current!, look = () => setScrolls(getComputedStyle(el).overflowY === 'auto' && el.scrollHeight > el.clientHeight + 1)
    const watch = new ResizeObserver(look); watch.observe(el); for (const x of el.children) watch.observe(x)
    return () => watch.disconnect()
  }, [])
  return <div ref={ref} className={className} data-guide={guide ? '' : undefined} role="region" aria-label={name} tabIndex={scrolls ? 0 : undefined}>{children}</div>
}

/** The common shape of every bench: the task, the work, and what is known about it. Side by side on a wide screen, one below the other on a narrow one. */
export const BenchFrame = ({ children, side, guide }: { children: ReactNode; side: ReactNode; guide?: ReactNode }) => (
  <div className={s.bench} data-guided={guide ? '' : undefined} data-side={side ? '' : undefined}>
    {guide && <Pane name="Task" className={s.guide} guide>{guide}</Pane>}
    <Pane name="Bench" className={s.main}><div className={s.work}>{children}</div></Pane>
    {side && <Pane name="Properties and readings" className={s.side}><div className={s.stack}>{side}</div></Pane>}
  </div>
)
const icons = { error: CircleAlert, warn: TriangleAlert, info: Info }
export function Problems({ list, onPick }: { list: Problem[]; onPick?: (id: string) => void }) {
  return (
    <ul className={s.problems} aria-live="polite" aria-label="What the bench noticed">
      {list.slice(0, 4).map((p) => { const Icon = icons[p.level], at = p.at; return <li key={`${p.at}${p.text.slice(0, 30)}`} data-level={p.level}><Icon size={17} strokeWidth={1.75} aria-hidden />{at && onPick ? <button type="button" onClick={() => onPick(at)}>{p.text}</button> : <span>{p.text}</span>}</li> })}
    </ul>
  )
}
export const Readout = ({ items }: { items: [name: string, value: ReactNode][] }) => <dl className={s.readout}>{items.map(([name, value]) => <div key={name}><dt>{name}</dt><dd>{value}</dd></div>)}</dl>
