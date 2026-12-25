import { useReducedMotion } from '@/lib/hooks'
import { useStore } from '@/lib/store'
import { Rich } from '@/components/ui/Prose'
import s from './engineering.module.css'

/** Things to tick off on a project page. They are kept by project and text. */
export function Ticks({ id, group, items }: { id: string; group: string; items: { text: string; more?: string }[] }) {
  const done = useStore((state) => state.projects[id]), tick = useStore((state) => state.tick)
  return <ul className={s.ticks}>{items.map((x) => { const key = `${group}: ${x.text.slice(0, 60)}`; return <li key={key}><label><input type="checkbox" checked={!!done?.includes(key)} onChange={(e) => tick(id, key, e.target.checked)} /><span><Rich text={x.text} />{x.more && <small><Rich text={x.more} /></small>}</span></label></li> })}</ul>
}

/** The sections of a page, to jump to. */
export function Rail({ contents }: { contents: string[][] }) {
  const still = useReducedMotion()
  return <nav className={s.rail} aria-label="On this page">{contents.map(([id, name]) => <a key={id} href={`#${id}`} onClick={(e) => { e.preventDefault(); document.getElementById(id)?.scrollIntoView({ behavior: still ? 'auto' : 'smooth' }); history.replaceState(history.state, '', `#${id}`) }}>{name}</a>)}</nav>
}
