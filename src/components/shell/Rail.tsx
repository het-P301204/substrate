import { useEffect, useId, useRef, useState } from 'react'
import { ChevronDown, Moon, PanelLeftClose, PanelLeftOpen, Settings, Sun } from 'lucide-react'
import { AnimatePresence, motion } from 'motion/react'
import { useLocation } from 'react-router'
import { useLearning } from '@/learning/store'
import { usePageState, useTheme } from '@/lib/hooks'
import { useStore } from '@/lib/store'
import WarmTooltip, { WarmTooltipGroup } from '@/reactbits/WarmTooltip/WarmTooltip'
import { Go } from '../ui/Go'
import { Mark } from './Mark'
import { nameOf, placeOf, places, type Place } from './nav'
import s from './rail.module.css'

const spring = { type: 'spring', bounce: 0.12, duration: 0.42 } as const
/** The way that a page belongs to, if it is one of those listed. */
const isHere = (to: string, at: string) => (to.includes('#') ? false : at === to || at.startsWith(`${to}/`))

function Ways({ place, at }: { place: Place; at: string }) {
  return <ul className={s.ways}>{place.ways.map((w) => <li key={w.to}><Go to={w.to} aria-current={isHere(w.to, at) ? 'page' : undefined}><strong>{w.label}</strong><span>{w.about}</span></Go></li>)}</ul>
}

/** Narrow: icons with a word under them, and a panel that opens beside the rail. */
function Tile({ place, active, at, open, onOpen }: { place: Place; active: boolean; at: string; open: boolean; onOpen: (id?: string) => void }) {
  const { icon: Icon } = place, id = useId(), timer = useRef<ReturnType<typeof setTimeout>>(undefined), box = useRef<HTMLLIElement>(null)
  const later = (what: string | undefined, ms: number) => { clearTimeout(timer.current); timer.current = setTimeout(() => onOpen(what), ms) }
  useEffect(() => () => clearTimeout(timer.current), [])
  return (
    <li ref={box} className={s.tile} onPointerEnter={(e) => e.pointerType === 'mouse' && later(place.ways.length ? place.id : undefined, open ? 0 : 130)} onPointerLeave={(e) => e.pointerType === 'mouse' && later(undefined, 180)}
      onBlur={(e) => { if (!e.currentTarget.contains(e.relatedTarget)) onOpen(undefined) }} onKeyDown={(e) => { if (e.key === 'Escape' && open) { onOpen(undefined); box.current?.querySelector('a')?.focus() } }}>
      <Go to={place.to} aria-current={active ? (at === place.to ? 'page' : 'true') : undefined} aria-label={nameOf(place)} onClick={() => onOpen(undefined)}>
        {active && <motion.span layoutId="rail-here" className={s.here} transition={spring} />}
        <Icon size={20} strokeWidth={1.6} aria-hidden /><span aria-hidden>{place.short}</span>
      </Go>
      {place.ways.length > 0 && <button type="button" className={s.more} aria-expanded={open} aria-controls={id} aria-label={`What is in ${place.label}`} onClick={() => onOpen(open ? undefined : place.id)}><ChevronDown size={13} strokeWidth={2.2} aria-hidden /></button>}
      <AnimatePresence>
        {open && place.ways.length > 0 && (
          <motion.div id={id} className={s.panel} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -6 }} transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}>
            <p>{place.label}</p><Ways place={place} at={at} />
          </motion.div>
        )}
      </AnimatePresence>
    </li>
  )
}

/** Wide: the same places as groups that fold. The one you are in is open. */
function Group({ place, active, at }: { place: Place; active: boolean; at: string }) {
  const [open, setOpen] = useState(active), { icon: Icon } = place, id = useId()
  useEffect(() => { if (active) setOpen(true) }, [active])
  return (
    <li className={s.group}>
      <div>
        <Go to={place.to} aria-current={active ? (at === place.to ? 'page' : 'true') : undefined}>
          {active && <motion.span layoutId="rail-here-wide" className={s.here} transition={spring} />}<Icon size={19} strokeWidth={1.6} aria-hidden />{place.label}
        </Go>
        {place.ways.length > 0 && <button type="button" aria-expanded={open} aria-controls={id} aria-label={`What is in ${place.label}`} onClick={() => setOpen(!open)}><ChevronDown size={16} strokeWidth={1.8} aria-hidden /></button>}
      </div>
      <AnimatePresence initial={false}>
        {open && place.ways.length > 0 && <motion.div id={id} initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }} style={{ overflow: 'hidden' }}><Ways place={place} at={at} /></motion.div>}
      </AnimatePresence>
    </li>
  )
}

export function Rail() {
  const { sidebarOpen: wide, toggleSidebar, setTheme } = useStore(), light = useTheme() === 'light', name = useLearning((x) => x.profile.name.trim())
  const { pathname } = useLocation(), here = placeOf(pathname), tone = usePageState((p) => p.stratum), [open, setOpen] = useState<string>()
  useEffect(() => setOpen(undefined), [pathname])
  const foot = (
    <WarmTooltipGroup>
      <div className={s.foot}>
        <WarmTooltip side="right" content={light ? 'Dark theme' : 'Light theme'}><button type="button" aria-label={light ? 'Dark theme' : 'Light theme'} onClick={() => setTheme(light ? 'dark' : 'light')}>{light ? <Moon size={18} strokeWidth={1.6} aria-hidden /> : <Sun size={18} strokeWidth={1.6} aria-hidden />}</button></WarmTooltip>
        <WarmTooltip side="right" content="Settings"><Go to="/learning/preferences" aria-label="Settings" aria-current={pathname === '/learning/preferences' ? 'page' : undefined}><Settings size={18} strokeWidth={1.6} aria-hidden /></Go></WarmTooltip>
        <WarmTooltip side="right" content={wide ? 'Narrow navigation' : 'Wide navigation'}><button type="button" aria-label={wide ? 'Collapse sidebar' : 'Expand sidebar'} aria-expanded={wide} onClick={toggleSidebar}>{wide ? <PanelLeftClose size={18} strokeWidth={1.6} aria-hidden /> : <PanelLeftOpen size={18} strokeWidth={1.6} aria-hidden />}</button></WarmTooltip>
        <WarmTooltip side="right" content={name ? `${name}, your data` : 'Your data'}><Go to="/learning/data" className={s.you} aria-label={name ? `${name}: your data` : 'Your data'}>{name ? name[0].toUpperCase() : <i aria-hidden />}</Go></WarmTooltip>
      </div>
    </WarmTooltipGroup>
  )
  return (
    <aside className={s.rail} data-wide={wide} data-tone={tone}>
      <Go to="/" className={s.brand} aria-label="Substrate, home"><Mark size={wide ? 27 : 30} />{wide && <span>Substrate</span>}</Go>
      <nav aria-label="Main">
        <ul>{places.map((p) => (wide ? <Group key={p.id} place={p} active={p.id === here} at={pathname} /> : <Tile key={p.id} place={p} active={p.id === here} at={pathname} open={open === p.id} onOpen={setOpen} />))}</ul>
      </nav>
      {foot}
    </aside>
  )
}
