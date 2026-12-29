import { useState, type CSSProperties } from 'react'
import type { DeviceProfile } from '@/content'
import { Rich } from '@/components/ui/Prose'
import s from './software.module.css'

/** The software as a pile of layers: what you touch on top, what makes it possible underneath, and wider. */
export function Software({ software }: { software: DeviceProfile['software'] }) {
  const [open, setOpen] = useState(0)
  const { layers, boot, press } = software
  return (
    <div className={s.software}>
      <div className={s.layers}>
        <ol>{layers.map((l, i) => <li key={l.name} data-tone={l.tone} data-open={i === open} style={{ '--in': `${(layers.length - 1 - i) * (30 / layers.length)}%` } as CSSProperties}><button type="button" aria-pressed={i === open} onClick={() => setOpen(i)}>{l.name}</button></li>)}</ol>
        <div aria-live="polite" data-tone={layers[open].tone}><h3>{layers[open].name}</h3><p><Rich text={layers[open].what} /></p>{open < layers.length - 1 && <p className="small muted">Stands on: {layers[open + 1].name.toLowerCase()}</p>}</div>
      </div>
      <div className={s.start}>
        <h3>From power to ready</h3>
        <ol>{boot.map((b) => <li key={b.title}><h4>{b.title}</h4><p><Rich text={b.body} /></p></li>)}</ol>
      </div>
      <div className={s.press}>
        <h3>{press.title}: what happens before you see it</h3>
        <ol>{press.steps.map((x, i) => <li key={i}><strong>{x.who}</strong><span><Rich text={x.what} /></span></li>)}</ol>
        <dl><div><dt>In the background</dt><dd><Rich text={software.background} /></dd></div><div><dt>Updates</dt><dd><Rich text={software.updates} /></dd></div></dl>
      </div>
    </div>
  )
}
