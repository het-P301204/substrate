import type { ReactNode } from 'react'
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

/** The common shape of every bench: a wide work area, and a column for the steps and the selected part. */
export const BenchFrame = ({ children, side, guide }: { children: ReactNode; side: ReactNode; guide?: ReactNode }) => (
  <div className={s.bench} data-guided={guide ? '' : undefined}>
    <div className={s.main}>{children}</div>
    <div className={s.side}>{guide && <div data-guide>{guide}</div>}{side}</div>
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
