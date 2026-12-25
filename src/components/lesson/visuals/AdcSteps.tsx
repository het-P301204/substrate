import { useState } from 'react'
import { Slider } from '@/components/ui/controls'
import { adcCode, tmp36 } from '@/lib/physics'
import s from './visuals.module.css'

const REFERENCE = 3.3
const X = (i: number) => 50 + (i / 120) * 560
const Y = (v: number) => 250 - ((v - 0.4) / 0.6) * 210
/** One day of temperature, roughly: cool at night, warm in the afternoon. */
const day = Array.from({ length: 121 }, (_, i) => 18 - 9 * Math.cos(((i - 18) / 120) * Math.PI * 2) + 1.4 * Math.sin(i / 5))

/** A sensor voltage, and what is left of it after an analog-to-digital converter. */
export default function AdcSteps() {
  const [bits, setBits] = useState(6)
  const [i, setI] = useState(70)
  const back = (code: number) => (code * REFERENCE) / 2 ** bits
  const volts = tmp36(day[i])
  const code = adcCode(volts, REFERENCE, bits)
  const step = REFERENCE / 2 ** bits
  const seen = (back(code) - 0.5) * 100
  const hour = Math.round((i / 120) * 24)
  return (
    <div>
      <svg viewBox="0 0 640 290" className={`art ${s.svg}`} data-tone="connection" role="img" aria-label={`A day of sensor voltage, measured with ${bits} bits. Steps are ${(step * 1000).toFixed(1)} millivolts.`}>
        {[0.5, 0.7, 0.9].map((v) => <g key={v}><path d={`M50 ${Y(v)}H610`} className="faint" /><text x="42" y={Y(v) + 4} textAnchor="end">{v} V</text></g>)}
        {[0, 6, 12, 18, 24].map((h) => <text key={h} x={X(h * 5)} y="278" textAnchor="middle">{h}:00</text>)}
        <path d={`M${day.map((t, n) => `${X(n)} ${Y(tmp36(t))}`).join('L')}`} stroke="var(--amber)" strokeWidth="2" />
        <path d={`M${day.map((t, n) => `${X(n)} ${Y(Math.max(0.4, back(adcCode(tmp36(t), REFERENCE, bits))))}`).join('L')}`} stroke="var(--cyan)" strokeWidth="2.5" />
        <path d={`M${X(i)} 30V252`} stroke="var(--violet)" strokeDasharray="4 5" /><circle cx={X(i)} cy={Y(volts)} r="5" fill="var(--amber)" stroke="none" />
        <text x="600" y="24" textAnchor="end"><tspan fill="var(--amber)">sensor voltage</tspan>  <tspan fill="var(--cyan)">what the chip sees</tspan></text>
      </svg>
      <div className={s.foot}>
        <div className={s.knob}><Slider label="Time of day" value={i} min={0} max={120} show={() => `${hour}:00`} onChange={setI} /></div>
        <div className={s.knob}><Slider label="Converter resolution" value={bits} min={4} max={12} show={(v) => `${v} bits`} onChange={setBits} /></div>
        <output className={s.says}>It is really {day[i].toFixed(1)} °C, so the sensor gives {(volts * 1000).toFixed(0)} mV. The converter reports the number <span className="mono">{code}</span>, which means {seen.toFixed(1)} °C. Each step is {(step * 100).toFixed(step > 0.01 ? 1 : 2)} °C wide.</output>
      </div>
    </div>
  )
}
