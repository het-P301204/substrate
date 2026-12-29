import { domain, lessons, type LessonSummary } from '@/content'
import { usePage } from '@/lib/hooks'
import { useStore } from '@/lib/store'
import { StatusMark } from '@/components/curriculum/TopicRow'
import { Go } from '@/components/ui/Go'
import t from '@/components/curriculum/topics.module.css'
import { useSearchParams } from 'react-router'
import { topics } from '@/content'
import { TopicIndex } from '@/components/curriculum/TopicIndex'
import { Segmented } from '@/components/ui/controls'
import { IndexHead } from './engineering/frame'
import s from './reference/lists.module.css'

function Written() {
  const progress = useStore((state) => state.lessons)
  const group = (title: string, list: LessonSummary[]) => list.length > 0 && (
    <section>
      <h2>{title}</h2>
      <ul className={t.rows}>{list.map((l) => {
        const mine = progress[l.id]
        const read = mine ? l.sections.filter((x) => mine.seen.includes(x)).length : 0
        return (
          <li key={l.id} className={t.row} data-tone={domain(l.domain).stratum}>
            <Go to={`/learn/${l.id}${mine && !mine.done ? `#${mine.at}` : ''}`}>
              <span className={t.what}><strong>{l.title}</strong><span>{l.summary}</span></span>
              <span className={t.facts}><span>{read && !mine.done ? `${read} of ${l.sections.length} read` : ''}</span><span>{l.minutes} min</span><StatusMark state={mine?.done ? 'completed' : 'available'} label={mine?.done ? 'Finished' : undefined} /></span>
            </Go>
          </li>
        )
      })}</ul>
    </section>
  )
  return (
    <div className={s.topics}>
      {group('Continue', lessons.filter((l) => progress[l.id] && !progress[l.id].done))}
      {group('Ready to read', lessons.filter((l) => !progress[l.id]))}
      {group('Finished', lessons.filter((l) => progress[l.id]?.done))}
    </div>
  )
}

/** Everything one can read, in two views: the lessons that are written, and all topics with their filters. Filters live in the address. */
export function Component() {
  usePage('All lessons', [])
  const [params, setParams] = useSearchParams(), filtered = ['q', 'domain', 'level', 'time', 'needs', 'status'].some((k) => params.has(k)), view = params.get('view') === 'topics' || filtered ? 'topics' : 'lessons'
  return (
    <div data-tone="logic">
      <IndexHead title="All lessons" tools={<Segmented label="Show" value={view} onChange={(v) => setParams(v === 'topics' ? { view: 'topics' } : {}, { replace: true, preventScrollReset: true })} options={[{ value: 'lessons', label: `${lessons.length} lessons` }, { value: 'topics', label: `${topics.length} topics` }]} />}>
        <p>{view === 'lessons' ? 'Everything that is written, foundations first.' : 'Every topic, also those whose lessons are still planned. Narrow them down by level, by the time you have, or by what you know.'}</p>
      </IndexHead>
      <div className="wrap" style={{ paddingBottom: 'var(--s8)' }}>{view === 'lessons' ? <Written /> : <TopicIndex />}</div>
    </div>
  )
}
