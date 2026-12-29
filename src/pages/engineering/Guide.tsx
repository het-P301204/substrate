/** The parts of a building guide. The projects of all four fields are written in them. */
import type { ReactNode } from 'react'
import { abbreviations, lessonsIn, topic, topicHref, type Reference } from '@/content'
import { useStore } from '@/lib/store'
import { References } from '@/components/lesson/References'
import { KeepProject } from '@/components/learning/KeepProject'
import { Expand } from '@/components/ui/blocks'
import { Go } from '@/components/ui/Go'
import { Rich } from '@/components/ui/Prose'
import { Plate, Rail, type Way } from './frame'
import f from './frame.module.css'
import lessonStyle from '../lesson.module.css'
import s from './guide.module.css'

/** Things to tick off. They are kept by project and text. */
export function Ticks({ id, group, items }: { id: string; group: string; items: { text: string; more?: string }[] }) {
  const done = useStore((state) => state.projects[id]), tick = useStore((state) => state.tick)
  return <ul className={s.ticks}>{items.map((x) => { const key = `${group}: ${x.text.slice(0, 60)}`; return <li key={key}><label><input type="checkbox" checked={!!done?.includes(key)} onChange={(e) => tick(id, key, e.target.checked)} /><span><Rich text={x.text} />{x.more && <small><Rich text={x.more} /></small>}</span></label></li> })}</ul>
}

/** The first screen: what is built, and beside it what has to be there. */
export const GuideHead = ({ title, objective, facts, children, kit }: { title: string; objective: string; facts: [string, ReactNode][]; children: ReactNode; kit: { title: string; body: ReactNode } }) => (
  <Plate title={title} beside={<aside className={s.kit}><h2>{kit.title}</h2>{kit.body}<dl>{facts.map(([name, value]) => <div key={name}><dt>{name}</dt><dd>{value}</dd></div>)}</dl></aside>}>
    <p className={s.objective}>{objective}</p>{children}
  </Plate>
)

/** `counts` names the groups of ticks and how many each has. The rail says how many of them are done. */
export function GuideBody({ id, contents, counts, children }: { id: string; contents: [id: string, name: string][]; counts: Record<string, number>; children: ReactNode }) {
  const done = useStore((state) => state.projects[id]) ?? []
  const items: Way[] = contents.map(([at, name]) => { const all = counts[at], n = all ? done.filter((x) => x.startsWith(`${at}: `)).length : 0; return { id: at, name, note: all ? `${n}/${all}` : undefined, done: !!all && n >= all } })
  return <div className={`wrap ${f.body}`}><Rail groups={[{ items }]} /><div className={s.parts}>{children}</div></div>
}
export const Part = ({ id, title, lead, look, children }: { id: string; title: string; lead?: string; /** Stands on a ground of its own, because it is looked at and not read. */ look?: boolean; children: ReactNode }) => <section id={id} data-look={look} className={s.part}><h2>{title}</h2>{lead && <p className={s.lead}>{lead}</p>}{children}</section>
export const Points = ({ list, ordered }: { list: string[]; ordered?: boolean }) => { const items = list.map((x) => <li key={x}><Rich text={x} /></li>); return ordered ? <ol className={s.points}>{items}</ol> : <ul className={s.points}>{items}</ul> }
export const Table = ({ label, head, rows }: { label: string; head: string[]; rows: { key: string; cells: ReactNode[] }[] }) => (
  <div className={s.scroll} tabIndex={0} role="region" aria-label={label}><table className={s.table}><thead><tr>{head.map((h) => <th key={h} scope="col">{h}</th>)}</tr></thead><tbody>{rows.map((r) => <tr key={r.key}>{r.cells.map((c, i) => (i ? <td key={i} data-name={head[i]}>{c}</td> : <th key={i} scope="row">{c}</th>))}</tr>)}</tbody></table></div>
)
export const Safety = ({ title, children }: { title: string; children: ReactNode }) => <aside className={s.safety}><h2>{title}</h2><p>{children}</p></aside>
export const Checked = ({ children }: { children: ReactNode }) => <p className={s.checked}><strong>How this was checked.</strong> {children}</p>

/** The end is the same in every guide: improve it, read on, go to the next one. */
export function Onward({ id, improvements, topics, next, forms, references }: { id: string; improvements: string[]; topics: string[]; next: { title: string; href: string; summary: string }; forms: string[]; references: Reference[] }) {
  return (
    <Part id="more" title="Going further">
      <Points list={improvements} />
      <div className={s.keep}><KeepProject id={id} /></div>
      <ul className={s.links}>
        {topics.flatMap((t) => lessonsIn(t)).map((l) => <li key={l.id}><Go to={`/learn/${l.id}`}><strong>{l.title}</strong><span>Lesson</span></Go></li>)}
        {topics.filter((t) => !lessonsIn(t).length).map(topic).map((t) => <li key={t.id}><Go to={topicHref(t)}><strong>{t.name}</strong><span>Topic</span></Go></li>)}
      </ul>
      <div>{forms.length > 0 && <Expand title="Short forms used here"><dl className={lessonStyle.forms}>{forms.map((x) => <div key={x}><dt>{x}</dt><dd>{abbreviations[x]}</dd></div>)}</dl></Expand>}<Expand title="Sources"><References list={references} /></Expand></div>
      <Go to={next.href} className={s.next}><span>Next project</span><strong>{next.title}</strong><em>{next.summary}</em></Go>
    </Part>
  )
}
