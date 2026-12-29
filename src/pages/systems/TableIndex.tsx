import type { ReactNode } from 'react'
import { topic, topicHref, type Reference } from '@/content'
import { CompareTable } from '@/components/lesson/Table'
import { Go } from '@/components/ui/Go'
import { IndexHead, Rail } from '../engineering/frame'
import f from '../engineering/frame.module.css'
import s from './tables.module.css'

interface Shown { id: string; name: string; question: string; topic: string; references: Reference[] }
/** Things that are easily confused, one table below the other, with all their names at the side. */
export const TableIndex = ({ title = 'Side by side', lead, tables, tone }: { title?: string; lead: ReactNode; tables: Shown[]; tone: string }) => (
  <div data-tone={tone}>
    <IndexHead title={title}><p>{lead}</p></IndexHead>
    <div className={`wrap ${f.body}`}>
      <Rail label="Tables" groups={[{ items: tables.map((t) => ({ id: t.id, name: t.name })) }]} />
      <div>{tables.map((t) => (
        <section key={t.id} id={t.id} className={s.table}>
          <h2>{t.name}</h2><p className="voice">{t.question}</p>
          <CompareTable id={t.id} caption={false} />
          <p className={f.sources}><Go className="link" to={topicHref(topic(t.topic))}>More about {topic(t.topic).name}</Go>{t.references.length > 0 && <>. Sources: {t.references.map((r, i) => <span key={r.url}>{i > 0 && ', '}<a className="link" href={r.url} target="_blank" rel="noreferrer">{r.title}</a></span>)}</>}</p>
        </section>
      ))}</div>
    </div>
  </div>
)
