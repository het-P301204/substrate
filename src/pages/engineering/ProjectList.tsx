/** Projects as lines of an index: what it is, how hard, how long, and how far one has come. All five lists of projects use it. */
import type { ReactNode } from 'react'
import { Go } from '@/components/ui/Go'
import s from './projects.module.css'

export interface Line { id: string; href: string; title: string; summary: string; level: Hard; hours: number; tool: string; /** Where it can be done. */ where?: string; number?: number; state?: 'begun' | 'done' }
export type Hard = 1 | 2 | 3
/** Projects have three steps of their own. Topics have four. */
export const hard: Record<Hard, string> = { 1: 'Beginner', 2: 'Intermediate', 3: 'Advanced' }
export const hardOf = { beginner: 1, intermediate: 2, advanced: 3 } as const
/** The longest project here. The bars are measured against it. */
const LONGEST = 20

/** Three marks, and the word. */
export const Difficulty = ({ level }: { level: Hard }) => <span className={s.level}><i aria-hidden>{[1, 2, 3].map((n) => <b key={n} data-on={n <= level} />)}</i>{hard[level]}</span>
export const hoursOf = (n: number) => `${n} ${n === 1 ? 'hour' : 'hours'}`
export const Time = ({ hours }: { hours: number }) => <span className={s.time}><i aria-hidden><b style={{ width: `${Math.max(5, (hours / LONGEST) * 100)}%` }} /></i>{hoursOf(hours)}</span>

export const ProjectLines = ({ list }: { list: Line[] }) => (
  <ul className={s.lines}>{list.map((p) => (
    <li key={p.id} data-state={p.state}><Go to={p.href}>
      <span className={s.name}><strong>{p.number !== undefined && <b className="data">{p.number}</b>}{p.title}</strong><span>{p.summary}</span></span>
      <span className={s.tool}>{p.tool}{p.where && <span>, {p.where}</span>}{p.state && <em>{p.state === 'done' ? 'Finished' : 'Begun'}</em>}</span>
      <Difficulty level={p.level} /><Time hours={p.hours} />
    </Go></li>
  ))}</ul>
)

export const ProjectGroup = ({ id, name, about, tone, children }: { id: string; name: string; about: ReactNode; tone?: string; children: ReactNode }) => (
  <section id={id} className={s.group} data-tone={tone} aria-labelledby={`${id}-name`}><div className={s.groupHead}><h2 id={`${id}-name`}>{name}</h2><p>{about}</p></div>{children}</section>
)
