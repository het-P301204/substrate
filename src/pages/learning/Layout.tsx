import { useMemo } from 'react'
import { Outlet, useLocation } from 'react-router'
import { homeOf } from '@/components/shell/nav'
import { Tabs } from '@/components/ui/blocks'
import { isDue } from '@/learning/revision'
import { useLearning } from '@/learning/store'
import s from './learning.module.css'

/** The frame of My Learning and of the settings. Pages that belong together share a line of tabs, and no other page has one. */
export function Component() {
  const cards = useLearning((x) => x.cards), due = useMemo(() => cards.filter((c) => isDue(c)).length, [cards]), { pathname } = useLocation(), { way, tab } = homeOf(pathname)
  // A single result, note or report is a page of its own, and the way back stands at the top.
  const tabs = way?.tabs?.some((t) => t.to === pathname) ? way.tabs : undefined
  return (
    <div className={`wrap ${s.frame}`} data-page={(tab?.to ?? pathname).split('/')[2] ?? 'today'}>
      {tabs && <div className={s.tabs}><Tabs key={way!.to} label={way!.label} items={tabs.map((t) => ({ ...t, count: t.to === '/learning/revision' ? due : undefined }))} /></div>}
      <Outlet />
    </div>
  )
}
