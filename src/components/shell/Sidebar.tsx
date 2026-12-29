import { useEffect, useId, useState } from 'react'
import { ChevronDown, PanelLeftClose, PanelLeftOpen } from 'lucide-react'
import { AnimatePresence, motion } from 'motion/react'
import { useLocation } from 'react-router'
import { useMedia, usePageState } from '@/lib/hooks'
import { useStore } from '@/lib/store'
import WarmTooltip, { WarmTooltipGroup } from '@/reactbits/WarmTooltip/WarmTooltip'
import { Go } from '../ui/Go'
import { Mark } from './Mark'
import { homeOf, places, type Place, type Way } from './nav'
import s from './sidebar.module.css'

const spring = { type: 'spring', bounce: 0.1, duration: 0.4 } as const
/** Exactly this page, or one below it. */
const current = (here: boolean, to: string, at: string) => (here ? (at === to ? 'page' : 'true') : undefined)

/** One place with its words. What lies inside unfolds below it: for the place one is in by itself, for the others by the small arrow. */
function Group({ place: p, here, way, at, open, onOpen }: { place: Place; here: boolean; way?: Way; at: string; open: boolean; onOpen: () => void }) {
  const { icon: Icon } = p, id = useId()
  return (
    <li className={s.group}>
      <div>
        <Go to={p.to} aria-current={current(here, p.to, at)}>
          {here && !way && <motion.span layoutId="here" className={s.here} transition={spring} />}<Icon size={20} strokeWidth={1.7} aria-hidden />{p.label}
        </Go>
        {p.ways.length > 0 && <button type="button" aria-expanded={open} aria-controls={id} aria-label={`What is in ${p.label}`} onClick={onOpen}><ChevronDown size={16} strokeWidth={1.9} aria-hidden /></button>}
      </div>
      <AnimatePresence initial={false}>
        {open && p.ways.length > 0 && (
          <motion.ul id={id} className={s.ways} initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}>
            {p.ways.map((w) => <li key={w.to}><Go to={w.to} aria-current={current(w === way, w.to, at)}>{w === way && <motion.span layoutId="here" className={s.here} transition={spring} />}{w.label}</Go></li>)}
          </motion.ul>
        )}
      </AnimatePresence>
    </li>
  )
}

/** Five places and nothing else. Folded, it keeps the icons and the words below them, and says in a hint what one does there. */
export function Sidebar() {
  const { sidebarOpen, toggleSidebar } = useStore(), tight = useMedia('(max-width: 1100px)'), wide = sidebarOpen && !tight
  const { pathname } = useLocation(), { place: at, way } = homeOf(pathname), tone = usePageState((p) => p.stratum), [open, setOpen] = useState<string | undefined>(at?.id)
  useEffect(() => setOpen(at?.id), [at?.id])
  return (
    <aside className={s.sidebar} data-glass="navigation" data-wide={wide} data-tone={tone}>
      <Go to="/" className={s.brand} aria-label="Substrate, home"><Mark size={wide ? 27 : 30} />{wide && <span>Substrate</span>}</Go>
      <nav aria-label="Main">
        {wide
          ? <ul>{places.map((p) => <Group key={p.id} place={p} here={p === at} way={p === at ? way : undefined} at={pathname} open={open === p.id} onOpen={() => setOpen(open === p.id ? undefined : p.id)} />)}</ul>
          : <WarmTooltipGroup><ul>{places.map((p) => { const { icon: Icon } = p; return (
              <li key={p.id} className={s.tile}>
                <WarmTooltip side="right" content={p.verb}><Go to={p.to} aria-label={p.label} aria-current={current(p === at, p.to, pathname)}>{p === at && <motion.span layoutId="here" className={s.here} transition={spring} />}<Icon size={21} strokeWidth={1.6} aria-hidden /><span aria-hidden>{p.label}</span></Go></WarmTooltip>
              </li>
            ) })}</ul></WarmTooltipGroup>}
      </nav>
      {!tight && <button type="button" className={s.fold} aria-label={wide ? 'Collapse sidebar' : 'Expand sidebar'} aria-expanded={wide} onClick={toggleSidebar}>{wide ? <><PanelLeftClose size={18} strokeWidth={1.6} aria-hidden />Collapse</> : <PanelLeftOpen size={19} strokeWidth={1.6} aria-hidden />}</button>}
    </aside>
  )
}
