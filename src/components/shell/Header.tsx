import { useEffect, useState, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { Bookmark, ChevronLeft, NotebookPen, Search } from 'lucide-react'
import { useLocation, useNavigate } from 'react-router'
import { OfflineMark } from '@/offline/OfflineMark'
import { usePageState } from '@/lib/hooks'
import { useNoting, useStore } from '@/lib/store'
import { toast } from '../ui/blocks'
import { IconButton } from '../ui/controls'
import { Go } from '../ui/Go'
import { Mark } from './Mark'
import { homeOf } from './nav'
import { Profile } from './Profile'
import { isSafe, QuickNote } from './QuickNote'
import { usePalette } from './Search'
import s from './header.module.css'

/** Lets a page put its own controls in the header. */
export function HeaderTools({ children }: { children: ReactNode }) {
  const [target, setTarget] = useState<HTMLElement | null>(null)
  useEffect(() => setTarget(document.getElementById('header-tools')), [])
  return target && createPortal(children, target)
}

export function Header() {
  const navigate = useNavigate(), { pathname } = useLocation(), { crumbs, item } = usePageState(), { bookmarks, toggleBookmark } = useStore(), openPalette = usePalette((p) => p.show)
  const { open: noting, show: writeNote, hide: closeNote } = useNoting(), [scrolled, setScrolled] = useState(0)
  /** The last step of the way that is another page. On a phone it is the way back. */
  const { place, tab } = homeOf(pathname), beside = tab && tab.to === pathname // Tabs stand next to each other, so the way back leads out of all of them.
  const back = beside ? { label: place!.label, to: place!.to } : crumbs.slice(0, -1).findLast((x) => x.to), front = crumbs.length < 3
  const saved = !!item && bookmarks.some((b) => b.href === item.href)
  useEffect(() => {
    const onScroll = () => setScrolled(scrollY > 240 ? 2 : scrollY > 12 ? 1 : 0)
    onScroll(); addEventListener('scroll', onScroll, { passive: true })
    return () => removeEventListener('scroll', onScroll)
  }, [])
  return (
    <header className={s.header} data-scrolled={scrolled > 0}>
      <i className={s.pane} data-glass="navigation" data-over={scrolled > 1} aria-hidden />
      {front || !back?.to ? <Go to="/" className={s.mark} aria-label="Substrate, home"><Mark size={26} /></Go> : <Go to={back.to} className={s.back} aria-label={`Back to ${back.label}`}><ChevronLeft size={22} strokeWidth={1.8} aria-hidden /><span>{back.label}</span></Go>}
      <nav className={s.crumbs} aria-label="Breadcrumb" data-front={front}>
        <ol>{crumbs.map((crumb, i) => <li key={i} data-short={crumb.label.length < 16} aria-current={i === crumbs.length - 1 ? 'page' : undefined}>{crumb.to && i < crumbs.length - 1 ? <Go to={crumb.to}>{crumb.label}</Go> : crumb.label}</li>)}</ol>
      </nav>
      <div className={s.tools}>
        <OfflineMark />
        <div id="header-tools" className={s.slot} />
        <button type="button" className={s.search} data-glass="interactive" onClick={openPalette} aria-label="Search anything" aria-keyshortcuts="Control+K"><Search size={16} strokeWidth={1.8} aria-hidden /><span>Search anything</span><kbd aria-hidden data-keys="Ctrl K" /></button>
        <IconButton label="Write a note" className={s.note} onClick={writeNote}><NotebookPen size={18} strokeWidth={1.6} /></IconButton>
        {item && <IconButton label={saved ? 'Saved. Remove it' : 'Save this page'} aria-pressed={saved} onClick={() => { toggleBookmark(item); if (isSafe()) toast(saved ? 'No longer saved' : 'Saved in My Learning', saved ? undefined : { label: 'See all', run: () => navigate('/learning/saved', { viewTransition: true }) }) }}><Bookmark size={18} strokeWidth={1.6} fill={saved ? 'currentColor' : 'none'} /></IconButton>}
        <Profile />
      </div>
      <QuickNote open={noting} onClose={closeNote} />
    </header>
  )
}
