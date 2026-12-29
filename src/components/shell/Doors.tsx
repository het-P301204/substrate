import { ArrowRight } from 'lucide-react'
import { Go } from '../ui/Go'
import { place, type PlaceId } from './nav'
import s from './doors.module.css'

/** What lies inside a place, on its front page: one line for each, with what one finds behind it. */
export function Doors({ of, slim }: { of: PlaceId; /** Names only, for a page that has more to say than where to go. */ slim?: boolean }) {
  const p = place(of)
  return <nav className={s.doors} aria-label={`In ${p.label}`} data-n={p.ways.length} data-slim={slim}><ul data-glass="elevated">{p.ways.map((w) => <li key={w.to}><Go to={w.to}><strong>{w.label}<ArrowRight size={16} strokeWidth={2} aria-hidden /></strong>{!slim && <span>{w.about}</span>}</Go></li>)}</ul></nav>
}
