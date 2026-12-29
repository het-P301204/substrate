/* Three effects for text, written for this app: words that arrive one after another, words that light up while scrolling, and letters that settle.
   The first two run on the browser's own animations, so that a heading does not wait for an animation library. All are readable without motion. */
import { useEffect, useLayoutEffect, useRef, useState, type ElementType } from 'react'
import { useReducedMotion } from '@/lib/hooks'
import s from './motion.module.css'

const words = (text: string) => text.split(' ').map((word, i) => <span key={i}>{word} </span>)

/** Lines rise into place once, when the page opens. Each word is cut off at the foot of its own line, so no wrapper is needed. */
export function RisingText({ as: Tag = 'h1', className = '', children }: { as?: ElementType; className?: string; children: string }) {
  const ref = useRef<HTMLElement>(null)
  const reduced = useReducedMotion()
  const [risen, setRisen] = useState('')
  const rising = !reduced && risen !== children
  useLayoutEffect(() => {
    if (!rising) return
    const list = [...ref.current!.children] as HTMLElement[], heights = [...new Set(list.map((x) => x.offsetTop))]
    const moves = list.map((x) => x.animate([
      { transform: 'translateY(125%)', clipPath: 'inset(-25% -10% 100% -10%)' }, { transform: 'none', clipPath: 'inset(-25% -10% -25% -10%)' },
    ], { duration: 900, delay: heights.indexOf(x.offsetTop) * 90, easing: 'cubic-bezier(0.16, 1, 0.3, 1)', fill: 'backwards' }))
    // Plain text stays behind, so it wraps normally on resize.
    Promise.all(moves.map((m) => m.finished)).then(() => setRisen(children), () => {})
    return () => moves.forEach((m) => m.cancel())
  }, [rising, children])
  return <Tag ref={ref} className={`${className} ${rising ? s.rising : ''}`}>{rising ? words(children) : children}</Tag>
}

/** Words light up as the reader reaches them. */
export function ReadingText({ className = '', children }: { className?: string; children: string }) {
  const ref = useRef<HTMLParagraphElement>(null)
  const reduced = useReducedMotion()
  useEffect(() => {
    if (reduced) return
    const el = ref.current!, list = [...el.children] as HTMLElement[]
    let frame = 0
    const light = () => {
      frame = 0
      const { top, bottom } = el.getBoundingClientRect(), from = innerHeight * 0.82, way = bottom - top + innerHeight * 0.34
      const lit = ((from - top) / way) * (list.length + 4)
      list.forEach((x, i) => { x.dataset.dim = String(i > lit) })
    }
    const later = () => { frame ||= requestAnimationFrame(light) }
    light(); addEventListener('scroll', later, { passive: true }); addEventListener('resize', later)
    return () => { cancelAnimationFrame(frame); removeEventListener('scroll', later); removeEventListener('resize', later); list.forEach((x) => delete x.dataset.dim) }
  }, [reduced, children])
  return <p ref={ref} className={`${className} ${s.reading}`}>{words(children)}</p>
}

const glyphs = 'ABCDEF0123456789#%&*+=?/<>'
const scramble = (text: string) => [...text].map((ch, i) => (ch === ' ' ? ' ' : glyphs[(ch.charCodeAt(0) * 7 + i * 13) % glyphs.length])).join('')

/** Shows readable text, or a scrambled stand-in for ciphertext, and animates between them. */
export function CipherText({ text, hidden, className }: { text: string; hidden: boolean; className?: string }) {
  const reduced = useReducedMotion()
  const target = hidden ? scramble(text) : text
  const [shown, setShown] = useState(target)
  useEffect(() => {
    if (reduced) return setShown(target)
    let settled = 0
    const id = setInterval(() => {
      settled += Math.max(1, text.length / 14)
      setShown([...target].map((ch, i) => (i < settled || ch === ' ' ? ch : glyphs[Math.floor(Math.random() * glyphs.length)])).join(''))
      if (settled >= target.length) clearInterval(id)
    }, 34)
    return () => clearInterval(id)
  }, [target, reduced, text.length])
  return <span className={className}><span className="sr-only">{hidden ? 'Encrypted, unreadable' : text}</span><span aria-hidden>{shown}</span></span>
}
