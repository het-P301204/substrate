import { sources } from '@/content/sources'
import { IndexHead, Rail } from './frame'
import f from './frame.module.css'
import s from './references.module.css'

interface Group { id: string; name: string; about?: string; items: { source: string; for: string; start?: string }[] }
/** Documents by those who know, in groups. Each says what it is good for, and where to begin. */
export const ReferenceIndex = ({ title, lead, groups, tone }: { title: string; lead: string; groups: readonly Group[]; tone: string }) => (
  <div data-tone={tone}>
    <IndexHead title={title}><p>{lead}</p></IndexHead>
    <div className={`wrap ${f.body}`}>
      <Rail label="Groups" groups={[{ items: groups.map((g) => ({ id: g.id, name: g.name, note: g.items.length })) }]} />
      <div>{groups.map((g) => (
        <section key={g.id} id={g.id} className={f.group}>
          <div className={f.groupHead}><h2>{g.name}</h2>{g.about && <p>{g.about}</p>}</div>
          <ul className={s.list}>{g.items.map((x) => { const d = sources[x.source as keyof typeof sources]; return <li key={x.source}><div><a href={d.url} target="_blank" rel="noreferrer">{d.title}</a><small>{d.publisher}</small></div><p>{x.for}{x.start && <span>Begin with: {x.start}.</span>}</p></li> })}</ul>
        </section>
      ))}</div>
    </div>
  </div>
)
