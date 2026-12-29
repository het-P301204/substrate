/** The frame of the pages of all four fields: low heads for lists, plates for things to read, and a rail that says where one is. */
import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { Plus, Search } from 'lucide-react'
import { Link, useLocation } from 'react-router'
import { isStill } from '@/lib/hooks'
import { RisingText } from '@/components/ui/TextMotion'
import s from './frame.module.css'

/** The head of a list. The title is the name by which the page is known everywhere else, and `line` what it is about in one sentence. */
export function IndexHead({ title, line, children, tools }: { title: string; line?: string; children?: ReactNode; tools?: ReactNode }) {
  return <header className={s.index}><div className="wrap"><div><RisingText>{title}</RisingText>{line && <p className={`voice ${s.line}`}>{line}</p>}</div><div>{children}</div>{tools && <div className={s.tools}>{tools}</div>}</div></header>
}

/** The head of something to read or to build. `beside` is what one needs before the first word. */
export function Plate({ title, line, over, children, beside }: { title: string; line?: string; over?: ReactNode; children: ReactNode; beside?: ReactNode }) {
  return <header className={s.plate} data-beside={!!beside}><div className="wrap"><div>{over}<RisingText>{title}</RisingText>{line && <p className={`voice ${s.line}`}>{line}</p>}{children}</div>{beside}</div></header>
}

export interface Way { id: string; name: string; /** In small, behind the name. */ note?: ReactNode; done?: boolean }
export interface WayGroup { name?: string; items: Way[] }

/** Which of these parts stands at the top of the window. */
function useAt(ids: string[]) {
  const [at, setAt] = useState<string>(), key = ids.join(), { hash, key: turn } = useLocation()
  useEffect(() => {
    const seen = new Map<string, boolean>(), list = key.split(',')
    /** Between two parts, the one above counts. Above the first one, the first. */
    const above = () => list.findLast((id) => (document.getElementById(id)?.getBoundingClientRect().top ?? Infinity) < innerHeight * 0.3) ?? list[0]
    const observer = new IntersectionObserver((entries) => { for (const e of entries) seen.set(e.target.id, e.isIntersecting); setAt(list.find((id) => seen.get(id)) ?? above()) }, { rootMargin: '-190px 0px -58% 0px' })
    for (const id of list) { const el = document.getElementById(id); if (el) observer.observe(el) }
    return () => observer.disconnect()
  }, [key])
  // Whoever chooses a part near the end of a page cannot bring it to the top. It counts all the same, until the page is scrolled again.
  useEffect(() => { const id = hash.slice(1); if (!key.split(',').includes(id)) return; const wait = setTimeout(() => setAt(id), 160); return () => clearTimeout(wait) }, [hash, turn, key])
  return at
}

/** The parts of a page as lines that grow under the pointer, after LineSidebar of React Bits, but with real links. On a narrow window it becomes a strip below the header. */
export function Rail({ groups, label = 'On this page', head }: { groups: WayGroup[]; label?: string; head?: ReactNode }) {
  const at = useAt(useMemo(() => groups.flatMap((g) => g.items.map((x) => x.id)), [groups])), { search } = useLocation(), box = useRef<HTMLElement>(null)
  useEffect(() => {
    const el = box.current, now = el?.querySelector<HTMLElement>('[aria-current]')
    if (!el || !now) return
    const a = now.getBoundingClientRect(), b = el.getBoundingClientRect(), behavior = isStill() ? 'auto' : 'smooth'
    if (el.scrollWidth > el.clientWidth + 4) el.scrollTo({ left: el.scrollLeft + a.left - b.left - 24, behavior })
    else if (a.top < b.top + 30 || a.bottom > b.bottom - 30) el.scrollTo({ top: el.scrollTop + a.top - b.top - b.height / 2, behavior })
  }, [at])
  return (
    <div className={s.side}>
      {head}
      <nav ref={box} className={s.rail} aria-label={label}>
        {groups.map((g, i) => <div key={g.name ?? i}>{g.name && <p>{g.name}</p>}<ul>{g.items.map((x) => <li key={x.id} data-done={x.done}><Link to={{ search, hash: x.id }} replace aria-current={x.id === at ? 'true' : undefined}><span>{x.name}</span>{x.note !== undefined && <small>{x.note}</small>}</Link></li>)}</ul></div>)}
      </nav>
    </div>
  )
}

/** A line of a list that opens where it stands. It opens by itself when the address names it. */
export function Entry({ id, head, children, className = '' }: { id: string; head: ReactNode; children: ReactNode; className?: string }) {
  const { hash, key } = useLocation(), named = hash === `#${id}`, [open, setOpen] = useState(named)
  useEffect(() => { if (named) setOpen(true) }, [named, key])
  return <details id={id} className={`${s.entry} ${className}`} open={open} onToggle={(e) => setOpen(e.currentTarget.open)}><summary>{head}<Plus size={18} strokeWidth={1.75} aria-hidden /></summary><div className={s.entryBody}>{children}</div></details>
}

/** One line to type in, above a rail or beside a filter. */
export const Find = ({ label, value, onValue, hint, found }: { label: string; value: string; onValue: (v: string) => void; hint: string; found?: ReactNode }) => (
  <div className={s.find}><label><Search size={17} strokeWidth={1.8} aria-hidden /><input type="search" aria-label={label} value={value} onChange={(e) => onValue(e.target.value)} placeholder={hint} /></label><p role="status">{found}</p></div>
)
/** What is said about one thing, point by point. */
export const Facts = ({ list }: { list: [string, ReactNode][] }) => <dl className={s.points}>{list.map(([name, text]) => <div key={name}><dt>{name}</dt><dd>{text}</dd></div>)}</dl>
export const Shell = ({ label, command, output }: { label: string; command?: string; output?: string }) => <pre className={s.shell} tabIndex={0} aria-label={label}>{command && <b>{command}</b>}{command && output && '\n'}{output}</pre>
