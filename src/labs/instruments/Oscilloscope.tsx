import { useState } from 'react'
import { si } from '@/lib/units'
import { useTokens } from '@/lib/hooks'
import { Canvas2D, type Draw } from '@/components/diagrams/Canvas2D'
import type { End } from '../engine/types'
import { PinSelect } from './Multimeter'
import { SQUARES, timeSteps, voltSteps, type Recorder, type ScopeReading, type ScopeSetup } from './scope'
import s from '../engine/bench.module.css'

/** Draws what the simulation recorded. Nothing here is made up: with no signal, the lines stay flat. */
export function Oscilloscope({ recorder, setup, onChange, reading, ends, picking, onPick, running, slow }: { recorder: Recorder; setup: ScopeSetup; onChange: (s: ScopeSetup) => void; reading?: ScopeReading; ends: [End, string][]; picking?: string; onPick: (what: 'one' | 'two' | undefined) => void; running: boolean; /** How many times slower than real life. */ slow: number }) {
  const c = useTokens(['series-1', 'series-2', 'line', 'line-strong', 'text-3'])
  const [held, setHeld] = useState<{ one: Recorder['one']; two: Recorder['two']; begin: number }>()
  const span = setup.time * SQUARES.across
  const draw: Draw = (g, w, h) => {
    const dx = w / SQUARES.across, dy = h / SQUARES.down
    g.lineWidth = 1
    for (let n = 1; n < SQUARES.across; n++) { g.strokeStyle = n === SQUARES.across / 2 ? c['line-strong'] : c.line; g.beginPath(); g.moveTo(n * dx, 0); g.lineTo(n * dx, h); g.stroke() }
    for (let n = 1; n < SQUARES.down; n++) { g.strokeStyle = n === SQUARES.down / 2 ? c['line-strong'] : c.line; g.beginPath(); g.moveTo(0, n * dy); g.lineTo(w, n * dy); g.stroke() }
    const from = held ?? { ...recorder.shown(span), begin: recorder.begin(span, !setup.one) }
    ;([['one', c['series-1'], 0], ['two', c['series-2'], 1]] as const).forEach(([key, colour, n]) => {
      if (!setup[key]) return
      g.strokeStyle = colour; g.lineWidth = 2; g.lineJoin = 'round'; g.beginPath()
      let started = false
      for (const p of from[key]) {
        const x = ((p.t - from.begin) / span) * w
        if (x < -4) continue
        if (x > w + 4) break
        const y = h / 2 - (p.v / setup.volts[n]) * dy
        if (started) g.lineTo(x, y); else { g.moveTo(x, y); started = true }
      }
      g.stroke()
    })
    g.fillStyle = c['text-3']; g.font = '11px "IBM Plex Mono", monospace'; g.fillText('0 V', 6, h / 2 - 5)
  }
  const channel = (key: 'one' | 'two', n: 0 | 1) => (
    <div className={s.stack} style={{ gap: 6 }}>
      <div className={s.probe} style={{ '--probe': `var(--series-${n + 1})` } as React.CSSProperties}>
        <i aria-hidden /><PinSelect label={`Channel ${n + 1}`} value={setup[key]} ends={ends} onChange={(end) => onChange({ ...setup, [key]: end })} />
        <button type="button" className={s.pick} aria-pressed={picking === key} onClick={() => onPick(picking === key ? undefined : key)}>{picking === key ? 'Choose' : 'Place'}</button>
      </div>
      <select className={s.select} aria-label={`Volts per square, channel ${n + 1}`} value={setup.volts[n]} onChange={(e) => { const volts: [number, number] = [...setup.volts]; volts[n] = Number(e.target.value); onChange({ ...setup, volts }) }}>{voltSteps.map((v) => <option key={v} value={v}>{si(v, 'V')} per square</option>)}</select>
    </div>
  )
  const show = (m: ScopeReading['one'], name: string) => m && <><div><dt>{name}, frequency</dt><dd>{m.frequency ? si(m.frequency, 'Hz') : '–'}</dd></div><div><dt>Period</dt><dd>{m.period ? si(m.period, 's') : '–'}</dd></div><div><dt>Amplitude</dt><dd>{si(m.peakToPeak / 2, 'V')}</dd></div><div><dt>Average</dt><dd>{si(Math.abs(m.mean) < 1e-4 ? 0 : m.mean, 'V')}</dd></div></>
  return (
    <section className={s.panel} aria-label="Oscilloscope">
      <div className={s.head}><h3>Oscilloscope</h3><span className={s.row}><span className={s.state}>{!running ? 'The power is off' : slow > 1.5 ? `Slowed down ${Math.round(slow).toLocaleString('en-GB')} times` : 'In real time'}</span><button type="button" className={s.pick} aria-pressed={!!held} onClick={() => setHeld(held ? undefined : { one: [...recorder.shown(span).one], two: [...recorder.shown(span).two], begin: recorder.begin(span, !setup.one) })}>Hold</button></span></div>
      <Canvas2D draw={draw} className={s.scope} role="img" aria-label={`Voltage over time. ${reading?.one ? `Channel 1 swings between ${reading.one.min.toFixed(2)} and ${reading.one.max.toFixed(2)} volts.` : 'Channel 1 is not connected.'}`} />
      <div className={s.dials} style={{ marginTop: 12 }}>
        {channel('one', 0)}{channel('two', 1)}
        <label>Time<select className={s.select} value={setup.time} onChange={(e) => onChange({ ...setup, time: Number(e.target.value) })}>{timeSteps.map((v) => <option key={v} value={v}>{si(v, 's')} per square</option>)}</select></label>
      </div>
      {(reading?.one || reading?.two) && <dl className={s.readout} style={{ marginTop: 14 }}>{show(reading.one, 'Channel 1')}{show(reading.two, 'Channel 2')}{reading.phase !== undefined && <div><dt>Channel 2 runs behind by</dt><dd>{Math.round(reading.phase)}°</dd></div>}</dl>}
    </section>
  )
}
