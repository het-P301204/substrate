import { motion } from 'motion/react'
import { useReducedMotion } from '@/lib/hooks'
import s from './diagrams.module.css'

const sine = (x0: number, x1: number, amp: number, length: number) =>
  `M${Array.from({ length: Math.floor((x1 - x0) / 3) + 1 }, (_, i) => `${x0 + i * 3} ${(200 - Math.sin((i * 3 * Math.PI * 2) / length) * amp).toFixed(1)}`).join('L')}`
/** Phase-shift keying: the wave flips wherever the bit changes. */
const keyed = [1, 0, 0, 1, 1, 0].map((bit, i) => Array.from({ length: 17 }, (_, n) => `${200 + i * 40 + n * 2.5} ${(200 - (bit ? 1 : -1) * Math.sin((n * Math.PI * 4) / 16) * 24).toFixed(1)}`).join('L')).join('L')

/** One frame crossing the air. `step` matches the six steps of the story. */
export function FrameJourney({ step }: { step: number }) {
  const reduced = useReducedMotion()
  const show = (on: boolean) => ({ initial: false as const, animate: { opacity: on ? 1 : 0 }, transition: { duration: 0.35 } })
  const envelopeX = [140, 140, 140, 320, 500, 500][step]
  const loop = (duration: number) => (reduced ? { duration: 0 } : { duration, repeat: Infinity, ease: 'linear' as const })
  return (
    <svg viewBox="24 66 604 316" className={`art ${s.journey}`} data-tone="connection" role="img" aria-label={['The phone wraps and encrypts a message', 'The phone waits while another device is talking', 'Bits become a pattern in a wave', 'The wave crosses the room', 'The router checks the message', 'The router sends back an acknowledgement'][step]}>
      <rect x="34" y="120" width="86" height="160" rx="13" className="solid" /><path d="M64 134h26M34 262h86" className="faint" /><text x="77" y="306" textAnchor="middle">phone</text>
      <path d="M546 180l-10-56M592 180l10-56" /><rect x="520" y="180" width="98" height="44" rx="10" className="solid" /><circle cx="540" cy="202" r="3" className="fill" /><text x="569" y="250" textAnchor="middle">access point</text>

      <motion.g {...show(step === 1)}>
        <rect x="286" y="296" width="68" height="46" rx="5" className="wash" /><path d="M276 348h88" /><text x="320" y="374" textAnchor="middle">another device, talking</text>
        <path className="flow" stroke="var(--amber)" d="M356 290Q440 240 514 214" />
        <path d="M150 90h230" className="faint" /><text x="150" y="80">channel busy, then a random wait</text>
        <rect x="150" y="94" width="120" height="14" fill="var(--amber)" fillOpacity="0.6" stroke="none" />
        {[0, 1, 2, 3, 4].map((i) => <motion.rect key={i} x={280 + i * 20} y="94" width="14" height="14" className="fill" animate={reduced ? {} : { opacity: [0.2, 1, 0.2] }} transition={{ duration: 1.6, repeat: Infinity, delay: i * 0.25 }} />)}
      </motion.g>

      <motion.g {...show(step === 2)}>
        {['1', '0', '0', '1', '1', '0'].map((bit, i) => <g key={i}><rect x={202 + i * 40} y="118" width="36" height="34" rx="4" className={bit === '1' ? 'wash tone' : 'solid'} /><text x={220 + i * 40} y="140" textAnchor="middle" style={{ fontSize: 15, fill: 'var(--text)' }}>{bit}</text><path className="faint" d={`M${220 + i * 40} 156v12`} /></g>)}
        <path className="tone" strokeWidth="2.5" d={`M${keyed}`} />
        <text x="320" y="262" textAnchor="middle">each flip in the wave marks a change of bit</text>
      </motion.g>

      <motion.g {...show(step === 3)}>
        <defs><linearGradient id="fade" x1="0" x2="1"><stop offset="0" stopColor="var(--cyan)" /><stop offset="1" stopColor="var(--cyan)" stopOpacity="0.3" /></linearGradient></defs>
        <motion.path d={sine(94, 560, 34, 60)} stroke="url(#fade)" strokeWidth="2.5" style={{ clipPath: 'inset(0 8% 0 8%)' }} animate={reduced ? {} : { x: [0, 60] }} transition={loop(1)} />
        <path d="M130 160Q320 30 510 172" className="faint" strokeDasharray="4 7" /><text x="320" y="82" textAnchor="middle">an echo from the ceiling</text>
      </motion.g>

      <motion.g {...show(step === 5)}>
        <path className="flow" stroke="var(--mint)" strokeWidth="2.5" d="M510 150Q320 70 130 150" />
        <motion.g initial={false} animate={step === 5 ? { offsetDistance: '100%' } : { offsetDistance: '0%' }} transition={{ duration: 1.1, ease: 'easeInOut' }} style={{ offsetPath: 'path("M510 150Q320 70 130 150")', offsetRotate: '0deg' }}><rect x="-26" y="-14" width="52" height="28" rx="6" fill="var(--mint)" stroke="none" /><text y="5" textAnchor="middle" style={{ fill: 'var(--on-accent)', fontSize: 13, fontWeight: 600 }}>ACK</text></motion.g>
      </motion.g>

      <motion.g initial={false} animate={{ x: envelopeX, y: 200, opacity: step === 2 || step === 5 ? 0 : 1, scale: step === 4 ? 1.25 : 1 }} transition={{ type: 'spring', bounce: 0.1, duration: 0.9 }}>
        <motion.rect x="-66" y="-38" width="132" height="76" rx="7" className="wash tone" initial={false} animate={{ opacity: 1 }} />
        <rect x="-58" y="-30" width="24" height="60" rx="3" className="tone" /><text x="-46" y="4" textAnchor="middle">to</text>
        <rect x="-28" y="-30" width="58" height="60" rx="3" className="solid" />{[0, 1, 2, 3].map((i) => <path key={i} d={`M-20 ${-18 + i * 12}h${[40, 26, 36, 18][i]}`} strokeDasharray={step === 4 ? undefined : '3 4'} />)}
        <rect x="36" y="-30" width="22" height="60" rx="3" className="tone" />
        <motion.path d="M41 1l5 6 8-12" stroke="var(--mint)" strokeWidth="3" initial={false} animate={{ pathLength: step === 4 ? 1 : 0, opacity: step === 4 ? 1 : 0 }} />
      </motion.g>
    </svg>
  )
}
