import { motion } from 'motion/react'
import { useLocation } from 'react-router'
import { useMedia } from '@/lib/hooks'
import { Go } from '../ui/Go'
import { homeOf, places } from './nav'
import s from './phone.module.css'

/** The same five places under the thumb. What lies inside each stands on its front page, and the arrow at the top leads back out. */
export function PhoneBar() {
  const phone = useMedia('(max-width: 860px)'), at = homeOf(useLocation().pathname).place
  if (!phone) return null
  return (
    <nav className={s.bar} data-glass="navigation" aria-label="Main">
      {places.map((p) => { const { icon: Icon } = p; return (
        <Go key={p.id} to={p.to} aria-current={p === at ? 'true' : undefined}>{p === at && <motion.span layoutId="bar-here" className={s.here} transition={{ type: 'spring', bounce: 0.15, duration: 0.4 }} />}<Icon size={21} strokeWidth={1.7} aria-hidden />{p.label}</Go>
      ) })}
    </nav>
  )
}
