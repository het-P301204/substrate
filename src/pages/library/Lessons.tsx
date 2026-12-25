import { domain, lessons, type LessonSummary } from '@/content'
import { usePage } from '@/lib/hooks'
import { useStore } from '@/lib/store'
import { StatusMark } from '@/components/curriculum/TopicRow'
import { Go } from '@/components/ui/Go'
import t from '@/components/curriculum/topics.module.css'
import s from './library.module.css'

export function Component() {
  usePage('Lessons', [{ label: 'Library', to: '/library' }, { label: 'Lessons' }])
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
      <p className="muted small">Written lessons only, foundations first. The rest of the curriculum is planned, and you can see those plans in <Go className="link" to="/explore">Explore</Go>.</p>
    </div>
  )
}
