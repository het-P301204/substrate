import { useState, type ReactNode } from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { motion } from 'motion/react'
import type { StratumId } from '@/content'
import { Figure } from '@/components/ui/blocks'
import { Button, Switch } from '@/components/ui/controls'
import { CipherText } from '@/components/ui/TextMotion'
import s from './labs.module.css'

/* Addresses come from ranges reserved for documentation and private networks. */
const HOME = '192.168.1.20', PUBLIC = '203.0.113.7', SERVER = '198.51.100.10'
const hops = [
  { name: 'Your phone', link: 'phone to café router', from: HOME, note: 'Your phone wraps the message, one layer at a time.' },
  { name: 'Café router', link: 'phone to café router', from: HOME, note: 'The router opens the outer layer, reads the destination, and swaps your private address for its public one before passing it on.' },
  { name: 'Provider', link: 'café router to provider', from: PUBLIC, note: 'A new outer layer for a new link. The provider sees the café’s address, not your phone’s.' },
  { name: 'Backbone', link: 'provider to backbone', from: PUBLIC, note: 'This router handles traffic for huge numbers of people. It looks only at the destination, and picks the next hop.' },
  { name: 'Server', link: 'backbone to server', from: PUBLIC, note: 'The last stop. The server removes every layer and reads the message.' },
]
const xs = [70, 195, 320, 445, 570]

function Layer({ tone, name, value, changed, children }: { tone: StratumId; name: string; value: string; changed?: boolean; children: ReactNode }) {
  return <div className={s.layer} data-tone={tone} data-changed={changed}><div className={s.layerHead}><span>{name}</span><code>{value}</code></div>{children}</div>
}

export default function PacketLab() {
  const [at, setAt] = useState(0)
  const [encrypted, setEncrypted] = useState(false)
  const [message, setMessage] = useState('Meet me at six')
  const hop = hops[at], before = hops[at - 1]
  const endpoint = at === 0 || at === hops.length - 1
  const hidden = encrypted && !endpoint
  return (
    <div className={s.bench}>
      <Figure className={s.stage} caption="Simplified: real journeys cross more routers, and café Wi-Fi usually adds its own encryption for the first link only.">
        <svg viewBox="0 0 640 150" className={`art ${s.route}`} role="group" aria-label="Route">
          <path d="M70 70H570" strokeWidth="2.5" className="faint" /><path d={`M70 70H${xs[at]}`} strokeWidth="2.5" className="tone flow" data-tone="connection" />
          {hops.map((h, i) => (
            <g key={h.name} className={s.hop} transform={`translate(${xs[i]} 70)`} role="button" tabIndex={0} aria-pressed={i === at} aria-label={h.name} onClick={() => setAt(i)} onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); setAt(i) } }}>
              <circle r="24" strokeWidth="2" /><text y="48" textAnchor="middle">{h.name}</text>
              {i === 0 && <path d="M-6-11h12v22h-12zM-2 7h4" />}{i > 0 && i < 4 && <path d="M-9-4h18M5-8l4 4-4 4M9 5H-9M-5 1l-4 4 4 4" />}{i === 4 && <path d="M-9-10h18v8H-9zM-9 2h18v8H-9zM-5-6h.1M-5 6h.1" />}
            </g>
          ))}
          <motion.g animate={{ x: xs[at] }} initial={false} transition={{ type: 'spring', bounce: 0.1, duration: 0.7 }}><path d="M-13 14h26v18h-26zM-13 14 0 24l13-10" fill="var(--cyan)" fillOpacity="0.25" stroke="var(--cyan)" /></motion.g>
        </svg>
        <div className={s.envelope}>
          <Layer tone="matter" name="This link only" value={hop.link} changed={!!before && before.link !== hop.link}>
            <Layer tone="connection" name="IP: the whole journey" value={`${hop.from} to ${SERVER}`} changed={!!before && before.from !== hop.from}>
              <Layer tone="code" name="TCP: keeps it in order" value="piece 1 of 1">
                <Layer tone={encrypted ? 'machines' : 'logic'} name={encrypted ? 'Message, encrypted with TLS' : 'Message, in the open'} value={hidden ? 'no key here' : 'readable here'}>
                  <CipherText className={s.message} text={message || '(empty)'} hidden={hidden} />
                </Layer>
              </Layer>
            </Layer>
          </Layer>
        </div>
      </Figure>
      <div className={s.controls}>
        <div className={s.row}>
          <Button disabled={at === 0} onClick={() => setAt(at - 1)}><ChevronLeft size={17} />Back</Button>
          <Button variant="primary" disabled={at === hops.length - 1} onClick={() => setAt(at + 1)}>Next hop<ChevronRight size={17} /></Button>
        </div>
        <Switch label="Encrypt with TLS" checked={encrypted} onChange={setEncrypted} />
        <label className={s.group}><h3>Your message</h3><input value={message} maxLength={48} onChange={(e) => setMessage(e.target.value)} style={{ padding: '10px 12px', borderRadius: 'var(--r-sm)', border: '1px solid var(--line-strong)', background: 'var(--sunken)', width: '100%' }} /></label>
        <div className={s.verdict} data-state={endpoint ? undefined : encrypted ? 'ok' : 'warn'} aria-live="polite">
          <strong>{hop.name}.</strong> {hop.note}{!endpoint && (encrypted ? ' It cannot read your message, only where it is going.' : ' It can read every word of your message.')}
        </div>
      </div>
    </div>
  )
}
