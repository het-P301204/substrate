/** The few pieces that pages are composed of. They decide about light, rhythm and movement, never about content. */
import { Suspense, useRef, useState, type CSSProperties, type ReactNode } from 'react'
import { ArrowLeft, ArrowRight } from 'lucide-react'
import { motion } from 'motion/react'
import { useNavigate } from 'react-router'
import type { StratumId } from '@/content'
import { isStill, useOnScreen, useTheme, useTokens } from '@/lib/hooks'
import SpotlightCard from '@/reactbits/SpotlightCard/SpotlightCard'
import { Go } from '../ui/Go'
import { Atmosphere, type AtmosphereId } from './Atmosphere'
import s from './stage.module.css'

export type Ink = 'violet' | 'cyan' | 'blue' | 'mint' | 'amber' | 'rose'
/** The colour of each layer as the name of a token. */
export const inkOf: Record<StratumId, Ink> = { matter: 'amber', logic: 'violet', code: 'blue', connection: 'cyan', machines: 'mint' }

/** The head of a page that arrives somewhere: a ground, a statement, and one thing to do. It begins behind the header. */
export function Stage({ ground, a, b, tone, size = 'normal', read = 'left', large, className = '', children, label }: { ground?: AtmosphereId; /** Where the words stand. */ read?: 'left' | 'all'; /** The ground moves on large screens only. */ large?: boolean; a?: Ink; b?: Ink; tone?: StratumId; size?: 'normal' | 'tall' | 'low'; className?: string; children: ReactNode; label?: string }) {
  return <section className={s.stage} data-size={size} data-tone={tone} aria-label={label}>{ground && <Atmosphere read={read} large={large} id={ground} a={a ?? (tone ? inkOf[tone] : 'violet')} b={b} />}<div className={`wrap ${s.inner} ${className}`}>{children}</div></section>
}

/** A surface that answers the pointer with light, by SpotlightCard of React Bits. For things to choose, never for text to read. */
export function Lit({ ink = 'violet', to, className = '', children, label }: { ink?: Ink; to?: string; className?: string; children: ReactNode; label?: string }) {
  const c = useTokens([ink]), theme = useTheme()
  const card = <SpotlightCard className={`${s.lit} ${className}`} spotlightColor={c[ink]} intensity={theme === 'light' ? 0.16 : 0.2} spotlightSize={420} proximity={90} borderGlow={0.55} theme={theme} style={{ '--ink': `var(--${ink})` } as CSSProperties}>{children}</SpotlightCard>
  return to ? <Go to={to} className={s.litLink} aria-label={label}>{card}</Go> : card
}

/** Arrives once, when it comes into view. A group passes its order on to its children. */
export function Rise({ children, className, order = 0, as = 'div' }: { children: ReactNode; className?: string; order?: number; as?: 'div' | 'li' | 'section' | 'article' }) {
  const Tag = motion[as]
  return <Tag className={className} initial={{ opacity: 0, y: 22 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: '0px 0px -8% 0px' }} transition={{ duration: 0.6, delay: Math.min(order, 6) * 0.06, ease: [0.22, 1, 0.36, 1] }}>{children}</Tag>
}

/** For effects further down the page: the plain words stand there from the start, and the effect is fetched when somebody comes near. */
export function Near({ plain, children }: { plain?: ReactNode; children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null), near = useOnScreen(ref, '500px'), [came, setCame] = useState(false)
  if (near && !came) setCame(true)
  return <div ref={ref}>{came ? <Suspense fallback={plain}>{children}</Suspense> : plain}</div>
}

export function SectionHead({ title, children, id, to, more }: { title: ReactNode; children?: ReactNode; id?: string; to?: string; more?: string }) {
  return <div className={s.head}><h2 id={id}>{title}</h2>{children && <p>{children}</p>}{to && <Go to={to} className={s.more}>{more}<ArrowRight size={16} strokeWidth={1.9} aria-hidden /></Go>}</div>
}

/** A row that runs past the edge of the page, for browsing. It moves by swipe, by wheel, by keyboard and by its two buttons. */
export function Strip({ label, children, className = '' }: { label: string; children: ReactNode; className?: string }) {
  const ref = useRef<HTMLUListElement>(null)
  const move = (way: 1 | -1) => ref.current?.scrollBy({ left: way * ref.current.clientWidth * 0.72, behavior: isStill() ? 'auto' : 'smooth' })
  return (
    <div className={s.strip}>
      <ul ref={ref} className={className} tabIndex={0} aria-label={label}>{children}</ul>
      <div className={s.turns}><button type="button" aria-label={`${label}: back`} onClick={() => move(-1)}><ArrowLeft size={18} strokeWidth={1.8} /></button><button type="button" aria-label={`${label}: further`} onClick={() => move(1)}><ArrowRight size={18} strokeWidth={1.8} /></button></div>
    </div>
  )
}

/** Some components of React Bits draw plain links. Inside this, they open like every other link of the app. */
export function Inside({ children, className }: { children: ReactNode; className?: string }) {
  const navigate = useNavigate()
  return (
    <div className={className} onClickCapture={(e) => {
      const to = (e.target as HTMLElement).closest('a')?.getAttribute('href')
      if (!to?.startsWith('/') || e.defaultPrevented || e.button || e.ctrlKey || e.metaKey || e.shiftKey) return
      e.preventDefault(); navigate(to, { viewTransition: true })
    }}>{children}</div>
  )
}
