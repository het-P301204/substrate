import { useState } from 'react'
import type { ExternalView } from '@/content'
import { Figure } from '@/components/ui/blocks'
import { Segmented } from '@/components/ui/controls'
import { Shell } from '@/illustrations/DeviceArt'
import s from './explorer.module.css'

/** The outside of a device, with numbered marks to choose. */
export function Anatomy({ device, views }: { device: string; views: ExternalView[] }) {
  const [side, setSide] = useState('0')
  const [open, setOpen] = useState(0)
  const { name, drawing, parts } = views[Number(side)]
  return (
    <div className={s.anatomy}>
      <Figure>
        <svg viewBox="0 0 320 320" role="group" aria-label={`${name}. Choose a number.`} className={s.outside}>
          <Shell id={drawing ?? device} />
          {parts.map((p, i) => (
            <g key={p.name} transform={`translate(${p.x} ${p.y})`} className={s.pin} role="button" tabIndex={0} aria-label={`${i + 1}: ${p.name}`} aria-pressed={i === open} onClick={() => setOpen(i)}
              onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); setOpen(i) } }}>
              <circle r="19" className={s.hit} /><circle r="11" /><text y="4.2" textAnchor="middle">{i + 1}</text>
            </g>
          ))}
        </svg>
        {views.length > 1 && <div className={s.sides}><Segmented label="Side" value={side} onChange={(v) => { setSide(v); setOpen(0) }} options={views.map((v, i) => ({ value: String(i), label: v.name }))} /></div>}
      </Figure>
      <ol className={s.pins}>
        {parts.map((p, i) => (
          <li key={p.name} data-open={i === open}>
            <button type="button" aria-expanded={i === open} onClick={() => setOpen(i)}><span>{i + 1}</span>{p.name}</button>
            {i === open && <p>{p.body}</p>}
          </li>
        ))}
      </ol>
    </div>
  )
}
