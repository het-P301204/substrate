import { useEffect, useRef, useState, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { Bookmark, BookOpen, Boxes, ChartNetwork, CircuitBoard, Cpu, Network, FlaskConical, House, Menu, Monitor, Moon, NotebookPen, PanelLeft, Route, Search, Sun, Waypoints, Compass, ShieldCheck, GraduationCap, Hammer, Settings } from 'lucide-react'
import { MotionConfig, motion } from 'motion/react'
import { NavLink, Outlet, ScrollRestoration, useLocation, useNavigate } from 'react-router'
import { strata } from '@/content'
import { useReminders } from '@/learning/reminders'
import { useStudyTime } from '@/learning/time'
import { isStill, usePageState, useReducedMotion, useTheme } from '@/lib/hooks'
import { useNoting, useStore, type ThemeChoice } from '@/lib/store'
import { useUnsaved } from '@/labs/persistence/storage'
import { UnsavedNotice } from './UnsavedNotice'
import { OfflineMark } from '@/offline/OfflineMark'
import { Dialog, Toasts, toast } from '../ui/blocks'
import { Button, IconButton } from '../ui/controls'
import { Go } from '../ui/Go'
import { CommandPalette, usePalette } from './Search'
import s from './shell.module.css'

/** Fourteen places in five groups. What lies inside them is shown on their own pages, not here. */
const nav: { name?: string; items: { to: string; label: string; icon: typeof Sun }[] }[] = [
  { items: [{ to: '/', label: 'Home', icon: House }, { to: '/learning', label: 'My learning', icon: GraduationCap }] },
  { name: 'Learn', items: [{ to: '/explore', label: 'Explore', icon: Compass }, { to: '/paths', label: 'Learning paths', icon: Route }, { to: '/how-things-work', label: 'How things work', icon: Boxes }, { to: '/visualizations', label: 'Visualizations', icon: ChartNetwork }] },
  { name: 'Engineering fields', items: [{ to: '/engineering', label: 'Hardware engineering', icon: CircuitBoard }, { to: '/systems', label: 'Computers and systems', icon: Cpu }, { to: '/networks', label: 'Networks and internet', icon: Network }, { to: '/security', label: 'Security', icon: ShieldCheck }] },
  { name: 'Build', items: [{ to: '/lab', label: 'Engineering Lab', icon: FlaskConical }, { to: '/projects', label: 'Projects', icon: Hammer }] },
  { name: 'Look up', items: [{ to: '/library', label: 'Library', icon: BookOpen }, { to: '/atlas', label: 'Technology atlas', icon: Waypoints }] },
]

/** The browser took the last change. Otherwise the notice under the header says what is wrong. */
const isSafe = () => !useUnsaved.getState().names.includes('substrate')

const themes: { value: ThemeChoice; label: string; icon: typeof Sun }[] = [
  { value: 'dark', label: 'Dark theme', icon: Moon },
  { value: 'light', label: 'Light theme', icon: Sun },
  { value: 'system', label: 'Match my system', icon: Monitor },
]

export function Mark({ size = 28 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 28 28" aria-hidden>
      <path d="M14 15.5 2.5 20.7 14 26l11.5-5.3z" fill="var(--amber)" />
      <path d="M14 8.8 2.5 14 14 19.3 25.5 14z" fill="var(--cyan)" />
      <path d="M14 2 2.5 7.3 14 12.5l11.5-5.2z" fill="var(--violet)" />
    </svg>
  )
}

function SidebarContent({ id, onToggle }: { id: string; onToggle?: () => void }) {
  const { theme, setTheme, sidebarOpen } = useStore()
  const here = usePageState((p) => p.stratum)
  return (
    <div className={s.sidebarInner}>
      <Go to="/" className={s.brand} aria-label="Substrate, home"><Mark /><span className={s.label}>Substrate</span></Go>
      <nav className={s.nav} aria-label="Main">
        {nav.map((group) => (
          <div key={group.name ?? 'start'} role="group" aria-label={group.name}>
            {group.name && <p className={`${s.groupName} ${s.label}`} aria-hidden>{group.name}</p>}
            {group.items.map(({ to, label, icon: Icon }) => (
              <NavLink key={to} to={to} end={to === '/'} viewTransition className={s.navItem} title={sidebarOpen ? undefined : label}>
                {({ isActive }) => (
                  <>
                    {isActive && <motion.span layoutId={`nav-${id}`} className={s.navPill} transition={{ type: 'spring', bounce: 0.1, duration: 0.45 }} />}
                    <Icon size={19} strokeWidth={1.6} aria-hidden />
                    <span className={s.label}>{label}</span>
                  </>
                )}
              </NavLink>
            ))}
          </div>
        ))}
      </nav>
      {/* The whole platform as five layers, with the one you are in lit up. */}
      <nav className={s.strata} aria-label="Layers of technology">
        {[...strata].reverse().map((layer) => (
          <Go key={layer.id} to={`/explore#${layer.id}`} className={s.stratum} data-tone={layer.id} data-here={here === layer.id} title={layer.name} aria-current={here === layer.id ? 'true' : undefined}>
            <i /><span className={s.label}>{layer.name}</span>
          </Go>
        ))}
      </nav>
      <div className={s.sideFoot}>
        <div className={s.themes} role="group" aria-label="Theme">
          {themes.map(({ value, label, icon: Icon }) => (
            <IconButton key={value} label={label} aria-pressed={theme === value} onClick={() => setTheme(value)}><Icon size={18} strokeWidth={1.6} /></IconButton>
          ))}
        </div>
        <NavLink to="/learning/preferences" viewTransition className={s.settings} aria-label="Settings" title="Settings"><Settings size={18} strokeWidth={1.6} aria-hidden /></NavLink>
        {onToggle && <IconButton label={sidebarOpen ? 'Collapse sidebar' : 'Expand sidebar'} aria-expanded={sidebarOpen} onClick={onToggle}><PanelLeft size={18} strokeWidth={1.6} /></IconButton>}
      </div>
    </div>
  )
}

function Drawer({ open, onClose }: { open: boolean; onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null)
  const { pathname, hash } = useLocation()
  useEffect(() => {
    if (open) ref.current?.showModal()
    else ref.current?.close()
  }, [open])
  useEffect(onClose, [pathname, hash])
  return (
    <dialog ref={ref} className={s.drawer} aria-label="Menu" onClose={onClose} onClick={(e) => e.target === ref.current && onClose()}>
      <SidebarContent id="drawer" />
    </dialog>
  )
}

/** Lets a page put its own controls in the header. */
export function HeaderTools({ children }: { children: ReactNode }) {
  const [target, setTarget] = useState<HTMLElement | null>(null)
  useEffect(() => setTarget(document.getElementById('header-tools')), [])
  return target && createPortal(children, target)
}

/** What is typed but not saved survives a reload, for as long as the tab is open. */
const DRAFT = 'substrate-draft'
const readDraft = () => { try { return sessionStorage.getItem(DRAFT) ?? '' } catch { return '' } }
const keepDraft = (text: string) => { try { if (text.trim()) sessionStorage.setItem(DRAFT, text); else sessionStorage.removeItem(DRAFT) } catch { /* Then it lives only in the open page. */ } }

function QuickNote({ open, onClose }: { open: boolean; onClose: () => void }) {
  const item = usePageState((p) => p.item)
  const saveNote = useStore((state) => state.saveNote)
  const navigate = useNavigate()
  const [body, setText] = useState(readDraft)
  const setBody = (text: string) => { setText(text); keepDraft(text) }
  const save = () => {
    const id = saveNote({ body: body.trim(), about: item })
    setBody('')
    onClose()
    toast(isSafe() ? 'Note saved' : 'This note is only in this window', { label: 'Open it', run: () => navigate(`/learning/notes?note=${id}`, { viewTransition: true }) })
  }
  return (
    <Dialog title={item ? `Note on ${item.title}` : 'New note'} open={open} onClose={onClose}>
      <textarea className={s.noteArea} autoFocus value={body} aria-label="Note" placeholder="What clicked? What is still unclear?"
        onChange={(e) => setBody(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && (e.ctrlKey || e.metaKey) && body.trim() && save()} />
      <div className={s.noteFoot}>
        <span className="small muted">Kept in this browser.</span>
        <Button variant="primary" disabled={!body.trim()} onClick={save}>Save note</Button>
      </div>
    </Dialog>
  )
}

function Header({ onMenu }: { onMenu: () => void }) {
  const { crumbs, item } = usePageState()
  const { bookmarks, toggleBookmark } = useStore()
  const openPalette = usePalette((p) => p.show)
  const { open: noting, show: writeNote, hide: closeNote } = useNoting()
  const [scrolled, setScrolled] = useState(false)
  const saved = !!item && bookmarks.some((b) => b.href === item.href)

  useEffect(() => {
    const onScroll = () => setScrolled(scrollY > 8)
    onScroll()
    addEventListener('scroll', onScroll, { passive: true })
    return () => removeEventListener('scroll', onScroll)
  }, [])

  return (
    <header className={s.header} data-scrolled={scrolled}>
      <IconButton label="Open menu" className={s.menu} onClick={onMenu}><Menu size={20} strokeWidth={1.75} /></IconButton>
      <nav className={s.crumbs} aria-label="Breadcrumb">
        <ol>
          {crumbs.map((crumb, i) => (
            <li key={i} aria-current={i === crumbs.length - 1 ? 'page' : undefined}>
              {crumb.to ? <Go to={crumb.to}>{crumb.label}</Go> : crumb.label}
            </li>
          ))}
        </ol>
      </nav>
      <div className={s.tools}>
        <OfflineMark />
        <div id="header-tools" className={s.slot} />
        <button type="button" className={s.searchButton} onClick={openPalette} aria-label="Search anything" aria-keyshortcuts="Control+K">
          <Search size={17} strokeWidth={1.75} aria-hidden /><span>Search anything</span><kbd aria-hidden data-keys="Ctrl K" />
        </button>
        <IconButton label="Write a note" onClick={writeNote}><NotebookPen size={18} strokeWidth={1.6} /></IconButton>
        {item && (
          <IconButton label={saved ? 'Remove from library' : 'Save to library'} aria-pressed={saved} onClick={() => { toggleBookmark(item); if (isSafe()) toast(saved ? 'Removed from library' : 'Saved to library') }}>
            <Bookmark size={18} strokeWidth={1.6} />
          </IconButton>
        )}
      </div>
      <QuickNote open={noting} onClose={closeNote} />
    </header>
  )
}

export function Shell() {
  const { sidebarOpen, toggleSidebar } = useStore()
  const theme = useTheme(), still = useReducedMotion()
  useStudyTime()
  useReminders()
  const [menu, setMenu] = useState(false)
  const main = useRef<HTMLElement>(null)
  const { pathname, hash } = useLocation()
  const first = useRef(true)

  useEffect(() => { document.documentElement.dataset.theme = theme }, [theme])
  useEffect(() => {
    // Move focus with the page, so keyboard and screen-reader users land in the new content.
    if (first.current) first.current = false
    else main.current?.focus({ preventScroll: true })
  }, [pathname])
  useEffect(() => {
    if (hash) document.getElementById(hash.slice(1))?.scrollIntoView({ behavior: isStill() ? 'auto' : 'smooth' })
  }, [hash, pathname])

  return (
    <MotionConfig reducedMotion={still ? 'always' : 'user'}>
      <div className={s.layout} data-open={sidebarOpen}>
        <a href="#main" className={s.skip} onClick={(e) => { e.preventDefault(); main.current?.focus() }}>Skip to content</a>
        <aside className={s.sidebar}><SidebarContent id="side" onToggle={toggleSidebar} /></aside>
        <Drawer open={menu} onClose={() => setMenu(false)} />
        <div className={s.body}>
          <Header onMenu={() => setMenu(true)} />
          <UnsavedNotice />
          <main ref={main} id="main" className={s.main} tabIndex={-1}><Outlet /></main>
          <footer className={s.foot}><Go to="/about">About, privacy and security</Go><Go to="/learning/data">Your data</Go></footer>
        </div>
        <CommandPalette />
        <Toasts />
        {/* A fresh page load has the key 'default', which would otherwise restore the last page's position. */}
        <ScrollRestoration getKey={(at) => (at.key === 'default' ? at.pathname + at.hash : at.key)} />
      </div>
    </MotionConfig>
  )
}
