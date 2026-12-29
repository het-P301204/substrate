import { Outlet, useLocation } from 'react-router'
import { useEffect, useMemo, useRef } from 'react'
import { useLearning } from '@/learning/store'
import { isDue } from '@/learning/revision'
import { Go } from '@/components/ui/Go'
import s from './learning.module.css'

/** Fifteen pages in five groups. The group one is in stands open, every other one is a single word that leads to its first page. */
export const sections: { name: string; pages: { to: string; label: string }[] }[] = [
  { name: 'Learn', pages: [{ to: '/learning', label: 'Today' }, { to: '/learning/paths', label: 'Paths' }, { to: '/learning/map', label: 'Knowledge graph' }, { to: '/learning/tutor', label: 'Tutor' }] },
  { name: 'Remember', pages: [{ to: '/learning/revision', label: 'Revision' }, { to: '/learning/assessments', label: 'Assessments' }, { to: '/learning/notes', label: 'Notes' }] },
  { name: 'Plan', pages: [{ to: '/learning/goals', label: 'Goals' }, { to: '/learning/calendar', label: 'Calendar' }] },
  { name: 'Look back', pages: [{ to: '/learning/skills', label: 'Skills' }, { to: '/learning/portfolio', label: 'Portfolio' }, { to: '/learning/analytics', label: 'Analytics' }, { to: '/learning/achievements', label: 'Achievements' }] },
  { name: 'Yours', pages: [{ to: '/learning/preferences', label: 'Preferences' }, { to: '/learning/data', label: 'Your data' }] },
]
/** The page of the line that an address belongs to. Tracks belong to the paths, reports to the analytics. */
const placeOf = (path: string) => { const at = path.replace('/learning/tracks', '/learning/paths').replace('/learning/reports', '/learning/analytics'); return sections.flatMap((g) => g.pages).find((p) => p.to !== '/learning' && (at === p.to || at.startsWith(`${p.to}/`)))?.to ?? '/learning' }

export function Component() {
  const cards = useLearning((x) => x.cards), due = useMemo(() => cards.filter((c) => isDue(c)).length, [cards])
  const line = useRef<HTMLElement>(null), { pathname } = useLocation(), here = placeOf(pathname)
  // On a narrow screen the line runs past the edge. The current page is brought into view, and the page itself does not move.
  useEffect(() => { const box = line.current, now = box?.querySelector<HTMLElement>('[aria-current]'); if (box && now && box.scrollWidth > box.clientWidth) box.scrollLeft += now.getBoundingClientRect().left - box.getBoundingClientRect().left - (box.clientWidth - now.offsetWidth) / 2 }, [here])
  const count = (to: string) => to === '/learning/revision' && due > 0 && <span className={s.count}>{due}<span className="sr-only"> due</span></span>
  return (
    <div className={`wrap ${s.frame}`} data-page={here.split('/')[2] ?? 'today'}>
      <nav ref={line} className={s.ways} aria-label="My learning">
        <ul>{sections.map((g) => {
          const on = g.pages.some((p) => p.to === here)
          return on
            ? <li key={g.name} data-on><span>{g.name}</span><ul>{g.pages.map((p) => <li key={p.to}><Go to={p.to} aria-current={p.to === here ? (p.to === pathname ? 'page' : 'true') : undefined}>{p.label} {count(p.to)}</Go></li>)}</ul></li>
            : <li key={g.name}><Go to={g.pages[0].to} title={g.pages.map((p) => p.label).join(', ')}>{g.name} {g.name === 'Remember' && count('/learning/revision')}</Go></li>
        })}</ul>
      </nav>
      <Outlet />
    </div>
  )
}
