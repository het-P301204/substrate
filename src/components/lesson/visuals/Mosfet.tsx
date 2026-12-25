import { useState } from 'react'
import { Slider } from '@/components/ui/controls'
import { drainCurrent, THRESHOLD } from '@/lib/physics'
import { useStore } from '@/lib/store'
import { si } from '@/lib/units'
import s from './visuals.module.css'

/** Cross-section of an n-channel MOSFET. The gate never touches the silicon, yet decides what flows. */
export default function Mosfet() {
  const mode = useStore((state) => state.mode)
  const [volts, setVolts] = useState(0)
  const current = drainCurrent(volts)
  const on = volts > THRESHOLD
  const strength = Math.min(1, Math.max(0, volts - THRESHOLD) / (3.3 - THRESHOLD))
  const gathered = Math.round(Math.min(1, volts / 3.3) * 14)
  const says = volts < 0.15 ? 'Nothing on the gate. The two n regions are islands, with p-type silicon between them. No path, no current.'
    : !on ? 'The gate is attracting electrons to the surface, but too few to join the islands. Still off.'
      : strength < 0.35 ? 'Enough electrons have gathered to form a thin bridge, the channel. Current begins to flow.'
        : 'A thick channel. The switch is firmly on, and the lamp is bright.'
  return (
    <div>
      <svg viewBox="0 0 640 330" className={`art ${s.svg}`} data-tone="matter" role="img" aria-label={`Transistor with ${volts.toFixed(1)} volts on the gate. ${says}`}>
        <rect x="60" y="150" width="400" height="140" rx="6" className="solid" /><text x="260" y="272" textAnchor="middle">p-type silicon</text>
        <path d="M80 150h110v34a22 22 0 0 1-22 22H102a22 22 0 0 1-22-22z" className="wash" stroke="var(--cyan)" /><text x="135" y="192" textAnchor="middle">n</text>
        <path d="M330 150h110v34a22 22 0 0 1-22 22h-66a22 22 0 0 1-22-22z" className="wash" stroke="var(--cyan)" /><text x="385" y="192" textAnchor="middle">n</text>
        <rect x="186" y="138" width="148" height="12" fill="var(--text-3)" fillOpacity="0.35" stroke="none" />
        <text x="260" y="129" textAnchor="middle">insulating glass</text>
        <rect x="186" y="84" width="148" height="30" rx="3" fill={`color-mix(in srgb, var(--amber) ${Math.round(volts * 24)}%, var(--surface))`} stroke="var(--amber)" /><text x="260" y="104" textAnchor="middle" className={s.strong}>gate</text>
        <path d="M260 84V40" stroke="var(--amber)" /><text x="270" y="50">{volts.toFixed(1)} V</text>
        <path d="M135 150V60" /><text x="135" y="50" textAnchor="middle">source</text>
        <path d="M385 150V60H540V120" /><text x="385" y="50" textAnchor="middle">drain</text>
        <rect x="190" y="152" width="140" height={4 + strength * 12} fill="var(--cyan)" stroke="none" opacity={on ? 0.3 + strength * 0.6 : 0} />
        {!on && Array.from({ length: gathered }, (_, i) => <circle key={i} cx={198 + i * 9.6} cy={157 + (i % 3) * 3} r="2.8" fill="var(--cyan)" stroke="none" />)}
        {on && <path d="M135 160H385" className="flow" stroke="var(--cyan)" strokeWidth={1.5 + strength * 3} />}
        <circle cx="540" cy="146" r="26" fill="var(--amber)" fillOpacity={strength * 0.85} stroke="var(--amber)" /><path d="M531 138l18 16M549 138l-18 16" className="faint" /><text x="540" y="192" textAnchor="middle">lamp</text>
        <path d="M540 172v0M540 204V236" className="faint" /><text x="540" y="252" textAnchor="middle">battery +</text>
      </svg>
      <div className={s.foot}>
        <div className={s.knob}><Slider label="Gate voltage" value={volts} min={0} max={3.3} step={0.05} show={(v) => `${v.toFixed(2)} V`} onChange={setVolts} /></div>
        <output className={s.says}>{says}{mode === 'technical' && <> <span className="mono">I = {si(current, 'A')}</span>, from the square law with a {THRESHOLD} V threshold.</>}</output>
      </div>
    </div>
  )
}
