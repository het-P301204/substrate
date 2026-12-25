import { useState } from 'react'
import { Slider } from '@/components/ui/controls'
import { averageCurrent } from '@/lib/physics'
import { si } from '@/lib/units'
import s from './visuals.module.css'

const EVENT = 0.003
const AWAKE = 0.006
const ASLEEP = 3e-6

/** Two radios that agree when to wake. The longer they sleep in between, the less energy they use. */
export default function RadioDuty() {
  const [ms, setMs] = useState(200)
  const events = Array.from({ length: Math.floor(1000 / ms) + 1 }, (_, i) => i * ms).filter((t) => t < 1000)
  const average = averageCurrent({ awake: AWAKE, asleep: ASLEEP, on: EVENT, every: ms / 1000 })
  const x = (t: number) => 90 + (t / 1000) * 520
  return (
    <div>
      <svg viewBox="0 0 640 220" className={`art ${s.svg}`} data-tone="connection" role="img" aria-label={`In one second the radios wake ${events.length} times.`}>
        {['phone', 'watch'].map((who, row) => (
          <g key={who}>
            <text x="78" y={74 + row * 84} textAnchor="end">{who}</text><path d={`M90 ${86 + row * 84}H610`} className="faint" />
            {events.map((t) => <rect key={t} x={x(t)} y={46 + row * 84} width="5" height="40" rx="1.5" className="fill" />)}
          </g>
        ))}
        {events.map((t) => <path key={t} d={`M${x(t) + 2.5} 90v36`} className="faint" strokeDasharray="3 4" />)}
        <text x="90" y="200">0 s</text><text x="610" y="200" textAnchor="end">1 s</text><text x="350" y="200" textAnchor="middle">bars: radio on. gaps: asleep</text>
      </svg>
      <div className={s.foot}>
        <div className={s.knob}><Slider label="Time between meetings" value={ms} min={15} max={1000} step={5} show={(v) => `${v} ms`} onChange={setMs} /></div>
        <output className={s.says}>{events.length === 1 ? 'One meeting' : `${events.length} meetings`} each second. The radio uses <span className="mono">{si(average, 'A')}</span> on average, and a message may wait up to {ms} ms for the next one. {ms < 60 ? 'Quick to respond, hard on the battery.' : ms > 500 ? 'Very frugal, and noticeably slow.' : 'A reasonable balance for notifications.'}</output>
      </div>
    </div>
  )
}
