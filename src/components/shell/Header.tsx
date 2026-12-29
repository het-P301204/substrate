import { lazy, Suspense, useEffect, useId, useRef, useState, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { Bookmark, NotebookPen, Search, Zap } from 'lucide-react'
import { useLocation } from 'react-router'
import { OfflineMark } from '@/offline/OfflineMark'
import { usePageState } from '@/lib/hooks'
import { useNoting, useStore } from '@/lib/store'
import { Loading, toast } from '../ui/blocks'
import { IconButton } from '../ui/controls'
import { Go } from '../ui/Go'
import { Mark } from './Mark'
import { isSafe, QuickNote } from './QuickNote'
import { usePalette } from './Search'
import s from './header.module.css'

const QuickPanel = lazy(() => import('./QuickPanel').then((m) => ({ default: m.QuickPanel })))

/** Lets a page put its own controls in the header. */
export function HeaderTools({ children }: { children: ReactNode }) {
  const [target, setTarget] = useState<HTMLElement | null>(null)
  useEffect(() => setTarget(document.getElementById('header-tools')), [])
  return target && createPortal(children, target)
}

function Quick() {
  const id = useId(), ref = useRef<HTMLDivElement>(null), [open, setOpen] = useState(false), { pathname } = useLocation()
  useEffect(() => ref.current?.hidePopover?.(), [pathname])
  return (
    <>
      <button type="button" className={s.quickButton} popoverTarget={id} aria-label="Quick actions" title="Quick actions"><Zap size={18} strokeWidth={1.7} aria-hidden /></button>
      <div ref={ref} id={id} popover="auto" className={s.quickPanel} onToggle={(e) => setOpen(e.newState === 'open')}>{open && <Suspense fallback={<Loading />}><QuickPanel onDone={() => ref.current?.hidePopover()} /></Suspense>}</div>
    </>
  )
}

export function Header() {
  const { crumbs, item } = usePageState(), { bookmarks, toggleBookmark } = useStore(), openPalette = usePalette((p) => p.show)
  const { open: noting, show: writeNote, hide: closeNote } = useNoting(), [scrolled, setScrolled] = useState(false)
  const saved = !!item && bookmarks.some((b) => b.href === item.href)
  useEffect(() => {
    const onScroll = () => setScrolled(scrollY > 12)
    onScroll(); addEventListener('scroll', onScroll, { passive: true })
    return () => removeEventListener('scroll', onScroll)
  }, [])
  return (
    <header className={s.header} data-scrolled={scrolled}>
      <Go to="/" className={s.mark} aria-label="Substrate, home"><Mark size={26} /></Go>
      <nav className={s.crumbs} aria-label="Breadcrumb">
        <ol>{crumbs.map((crumb, i) => <li key={i} aria-current={i === crumbs.length - 1 ? 'page' : undefined}>{crumb.to ? <Go to={crumb.to}>{crumb.label}</Go> : crumb.label}</li>)}</ol>
      </nav>
      <div className={s.tools}>
        <OfflineMark />
        <div id="header-tools" className={s.slot} />
        <button type="button" className={s.search} onClick={openPalette} aria-label="Search anything" aria-keyshortcuts="Control+K"><Search size={16} strokeWidth={1.8} aria-hidden /><span>Search anything</span><kbd aria-hidden data-keys="Ctrl K" /></button>
        <Quick />
        <IconButton label="Write a note" className={s.note} onClick={writeNote}><NotebookPen size={18} strokeWidth={1.6} /></IconButton>
        {item && <IconButton label={saved ? 'Remove from library' : 'Save to library'} aria-pressed={saved} onClick={() => { toggleBookmark(item); if (isSafe()) toast(saved ? 'Removed from library' : 'Saved to library') }}><Bookmark size={18} strokeWidth={1.6} /></IconButton>}
      </div>
      <QuickNote open={noting} onClose={closeNote} />
    </header>
  )
}
