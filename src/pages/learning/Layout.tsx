import { NavLink, Outlet, useLocation } from 'react-router'
import { useEffect, useMemo, useRef } from 'react'
import { useLearning } from '@/learning/store'
import { isDue } from '@/learning/revision'
import s from './learning.module.css'

/** Thirteen pages in four groups. Every one is reachable from every other. */
export const sections: { name: string; pages: { to: string; label: string; end?: boolean }[] }[] = [
  { name: 'Learn', pages: [{ to: '/learning', label: 'Today', end: true }, { to: '/learning/paths', label: 'Paths' }, { to: '/learning/map', label: 'Knowledge graph' }, { to: '/learning/tutor', label: 'Tutor' }] },
  { name: 'Remember', pages: [{ to: '/learning/revision', label: 'Revision' }, { to: '/learning/assessments', label: 'Assessments' }, { to: '/learning/notes', label: 'Notes' }] },
  { name: 'Plan', pages: [{ to: '/learning/goals', label: 'Goals' }, { to: '/learning/calendar', label: 'Calendar' }] },
  { name: 'Look back', pages: [{ to: '/learning/skills', label: 'Skills' }, { to: '/learning/portfolio', label: 'Portfolio' }, { to: '/learning/analytics', label: 'Analytics' }, { to: '/learning/achievements', label: 'Achievements' }] },
  { name: 'Yours', pages: [{ to: '/learning/preferences', label: 'Preferences' }, { to: '/learning/data', label: 'Your data' }] },
]

export function Component() {
  const cards = useLearning((x) => x.cards), due = useMemo(() => cards.filter((c) => isDue(c)).length, [cards])
  const rail = useRef<HTMLElement>(null), { pathname } = useLocation()
  // On a narrow screen the pages stand in one line. The current one is brought into view, and the page itself does not move.
  useEffect(() => { const box = rail.current, now = box?.querySelector<HTMLElement>('[aria-current=page]'); if (box && now && box.scrollWidth > box.clientWidth) box.scrollLeft += now.getBoundingClientRect().left - box.getBoundingClientRect().left - (box.clientWidth - now.offsetWidth) / 2 }, [pathname])
  return (
    <div className={`wrap ${s.layout}`}>
      <nav ref={rail} className={s.rail} aria-label="My learning">
        {sections.map((g) => (
          <div key={g.name}>
            <p>{g.name}</p>
            <ul>{g.pages.map((p) => <li key={p.to}><NavLink to={p.to} end={p.end} viewTransition>{p.label}{p.label === 'Revision' && due > 0 && <span className={s.count} aria-label={`${due} due`}>{due}</span>}</NavLink></li>)}</ul>
          </div>
        ))}
      </nav>
      <div className={s.main}><Outlet /></div>
    </div>
  )
}
