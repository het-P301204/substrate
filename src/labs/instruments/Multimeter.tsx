import { si } from '@/lib/units'
import type { Meter, MeterMode } from '../circuit-simulator/circuit'
import type { End } from '../engine/types'
import s from '../engine/bench.module.css'

const modes: [MeterMode, string][] = [['volts', 'DC volts'], ['ac', 'AC volts'], ['amps', 'Amps'], ['ohms', 'Ohms'], ['beep', 'Continuity']]
export const PinSelect = ({ label, value, ends, onChange }: { label: string; value?: End; ends: [End, string][]; onChange: (end: End | undefined) => void }) => (
  <select aria-label={label} value={value ?? ''} onChange={(e) => onChange(e.target.value || undefined)}><option value="">not connected</option>{ends.map(([end, name]) => <option key={end} value={end}>{name}</option>)}</select>
)

/** A multimeter with two probes. It is part of the circuit: it loads what it measures, as a real one does. */
export function Multimeter({ meter, onChange, reading, ends, picking, onPick }: { meter: Meter; onChange: (m: Meter) => void; reading?: { value?: number; note?: string }; ends: [End, string][]; picking?: string; onPick: (what: 'red' | 'black' | undefined) => void }) {
  const unit = { volts: 'V', ac: 'V', amps: 'A', ohms: 'Ω', beep: 'Ω' }[meter.mode]
  const value = reading?.value
  return (
    <section className={`${s.panel} ${s.meter}`} aria-label="Multimeter">
      <h3>Multimeter</h3>
      <div className={s.modes} role="group" aria-label="What to measure">{modes.map(([id, name]) => <button key={id} type="button" aria-pressed={meter.mode === id} onClick={() => onChange({ ...meter, mode: id })}>{name}</button>)}</div>
      <output className={s.display} aria-live="off">{value === undefined ? '– – –' : value === Infinity ? 'OL' : si(Math.abs(value) < 5e-7 ? 0 : value, unit)}{meter.mode === 'ac' && <small>average of the changing part (RMS)</small>}</output>
      <div className={s.probes}>
        {(['red', 'black'] as const).map((p) => (
          <div key={p} className={s.probe} style={{ '--probe': p === 'red' ? 'var(--rose)' : 'var(--text)' } as React.CSSProperties}>
            <i aria-hidden /><PinSelect label={`${p === 'red' ? 'Red' : 'Black'} probe`} value={meter[p]} ends={ends} onChange={(end) => onChange({ ...meter, [p]: end })} />
            <button type="button" className={s.pick} aria-pressed={picking === p} onClick={() => onPick(picking === p ? undefined : p)}>{picking === p ? 'Choose a terminal' : 'Place'}</button>
          </div>
        ))}
      </div>
      <p className={s.note} role="status">{reading?.note ?? (!meter.red || !meter.black ? 'Press Place, then a terminal on the board.' : meter.mode === 'amps' ? 'It measures what flows through the meter itself, so it has to close a gap in the loop.' : meter.mode === 'volts' ? 'The difference from black to red.' : '')}</p>
    </section>
  )
}
