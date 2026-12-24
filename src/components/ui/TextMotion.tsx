/* Three text effects adapted from React Bits (reactbits.dev, MIT + Commons Clause):
   SplitText, ScrollReveal and DecryptedText. Each is cut down to the one behaviour
   used here, driven by this project's tokens, and readable without motion. */
import { useEffect, useLayoutEffect, useRef, useState, type ElementType } from 'react'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { SplitText } from 'gsap/SplitText'
import { useReducedMotion } from '@/lib/hooks'

gsap.registerPlugin(ScrollTrigger, SplitText)

/** Lines rise into place once, when the page opens. */
export function RisingText({ as: Tag = 'h1', className, children }: { as?: ElementType; className?: string; children: string }) {
  const ref = useRef<HTMLElement>(null)
  const reduced = useReducedMotion()
  useLayoutEffect(() => {
    if (reduced) return
    const el = ref.current!
    let split: SplitText | undefined
    let live = true
    el.style.visibility = 'hidden'
    // Lines can only be measured once the display face is in. Never wait long for it.
    Promise.race([document.fonts.ready, new Promise((done) => setTimeout(done, 700))]).then(() => {
      if (!live) return
      el.style.visibility = ''
      split = new SplitText(el, { type: 'lines', mask: 'lines', linesClass: 'rise' })
      // Reverting leaves plain text behind, so it wraps normally on resize.
      gsap.from(split.lines, { yPercent: 125, duration: 1.1, ease: 'expo.out', stagger: 0.09, onComplete: () => split?.revert() })
    })
    return () => {
      live = false
      gsap.killTweensOf(split?.lines ?? [])
      split?.revert()
      el.style.visibility = ''
    }
  }, [reduced, children])
  return <Tag ref={ref} className={className}>{children}</Tag>
}

/** Words light up as the reader reaches them. */
export function ReadingText({ className, children }: { className?: string; children: string }) {
  const ref = useRef<HTMLParagraphElement>(null)
  const reduced = useReducedMotion()
  useEffect(() => {
    if (reduced) return
    const context = gsap.context(() => {
      gsap.fromTo(ref.current!.querySelectorAll('span'), { opacity: 0.22 }, {
        opacity: 1, ease: 'none', stagger: 0.1,
        scrollTrigger: { trigger: ref.current, start: 'top 82%', end: 'bottom 48%', scrub: 0.4 },
      })
    }, ref)
    return () => context.revert()
  }, [reduced, children])
  return <p ref={ref} className={className}>{children.split(' ').map((word, i) => <span key={i}>{word} </span>)}</p>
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
