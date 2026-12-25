import { Check } from 'lucide-react'
import { availableIn, domain, formatMinutes, lessonsOf, levels, topicHref, type Topic } from '@/content'
import { useStore } from '@/lib/store'
import { availability, type Availability } from '@/lib/topics'
import { Go } from '@/components/ui/Go'
import s from './topics.module.css'

const words: Record<Availability, string> = { planned: 'Planned', available: 'Ready to read', completed: 'Understood' }

/** Planned, available and completed always differ in shape and word, not only in colour. */
export function StatusMark({ state, label = words[state] }: { state: Availability; label?: string }) {
  return <span className={s.mark} data-state={state}><i aria-hidden>{state === 'completed' && <Check size={11} strokeWidth={3} />}</i>{label}</span>
}
/** A topic is rarely all written at once, so it says how much can be read today. */
export function TopicStatusMark({ topic: t }: { topic: Topic }) {
  const state = availability(t, useStore((x) => x.topics))
  const [ready, all] = [availableIn(t).length, lessonsOf(t).length]
  return <StatusMark state={state} label={state === 'available' && ready < all ? `${ready} of ${all} ready` : undefined} />
}

export function TopicRow({ topic: t, showDomain }: { topic: Topic; showDomain?: boolean }) {
  return (
    <li className={s.row} data-tone={domain(t.domain).stratum}>
      <Go to={topicHref(t)}>
        <span className={s.what}><strong>{t.name}</strong><span>{showDomain && <em>{domain(t.domain).name}. </em>}{t.summary}</span></span>
        <span className={s.facts}><span>{levels[t.level].name}</span><span>{formatMinutes(t.minutes)}</span><TopicStatusMark topic={t} /></span>
      </Go>
    </li>
  )
}
export const TopicList = ({ topics, showDomain }: { topics: Topic[]; showDomain?: boolean }) =>
  <ul className={s.rows}>{topics.map((t) => <TopicRow key={t.id} topic={t} showDomain={showDomain} />)}</ul>
