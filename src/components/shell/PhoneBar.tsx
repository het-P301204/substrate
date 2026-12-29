import { lazy, Suspense, useState, useSyncExternalStore } from 'react'
import { Plus } from 'lucide-react'
import { motion } from 'motion/react'
import { useLocation } from 'react-router'
import { Go } from '../ui/Go'
import { nameOf, placeOf, places } from './nav'
import s from './phone.module.css'

const fetchMenu = () => import('./PhoneMenu'), PhoneMenu = lazy(fetchMenu)
const small = typeof matchMedia === 'undefined' ? undefined : matchMedia('(max-width: 860px)')
const listen = (f: () => void) => { small?.addEventListener('change', f); return () => small?.removeEventListener('change', f) }

/** On a phone the four places used most are under the thumb, and everything else is one step behind them. */
export function PhoneBar() {
  const phone = useSyncExternalStore(listen, () => !!small?.matches, () => false), here = placeOf(useLocation().pathname)
  // The menu brings an animation library and measures the page. It is fetched by the first touch, and opens itself once it is there.
  const [wanted, setWanted] = useState(false), [ready, setReady] = useState(false)
  if (!phone) return null
  return (
    <>
      <nav className={s.bar} aria-label="Main">
        {places.filter((p) => ['home', 'learn', 'explore', 'lab'].includes(p.id)).map((p) => ({ ...p, name: nameOf(p) })).map(({ id, to, short, name, icon: Icon }) => (
          <Go key={id} to={to} aria-label={name} aria-current={here === id ? 'true' : undefined}>{here === id && <motion.span layoutId="bar-here" className={s.here} transition={{ type: 'spring', bounce: 0.15, duration: 0.4 }} />}<Icon size={20} strokeWidth={1.7} aria-hidden /><span aria-hidden>{short}</span></Go>
        ))}
        {!ready && <button type="button" aria-label="Open menu" aria-expanded={false} aria-busy={wanted} onPointerDown={() => void fetchMenu()} onFocus={() => void fetchMenu()} onClick={() => setWanted(true)}><Plus size={20} strokeWidth={1.7} aria-hidden /><span aria-hidden>Menu</span></button>}
      </nav>
      {wanted && <Suspense><PhoneMenu onReady={() => setReady(true)} /></Suspense>}
    </>
  )
}
