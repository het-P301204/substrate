import { ArrowRight } from 'lucide-react'
import { Go } from '../ui/Go'
import { place, type PlaceId } from './nav'
import s from './doors.module.css'

/** What lies inside a place, on its front page: one line for each, with what one finds behind it. */
export function Doors({ of }: { of: PlaceId }) {
  const p = place(of)
  return <nav className={s.doors} aria-label={`In ${p.label}`} data-n={p.ways.length}><ul>{p.ways.map((w) => <li key={w.to}><Go to={w.to}><strong>{w.label}<ArrowRight size={16} strokeWidth={2} aria-hidden /></strong><span>{w.about}</span></Go></li>)}</ul></nav>
}
