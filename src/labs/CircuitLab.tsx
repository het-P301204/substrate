import { useRef, useState } from 'react'
import { useFrameLoop, useOnScreen, useReducedMotion } from '@/lib/hooks'
import { LED_FORWARD, ledCircuit } from '@/lib/physics'
import { Figure } from '@/components/ui/blocks'
import { Slider } from '@/components/ui/controls'
import s from './labs.module.css'

const LOOP = 'M120 200V80H520V280H120V200'
const CHARGES = 18

export default function CircuitLab() {
  const [volts, setVolts] = useState(5)
  const [ohms, setOhms] = useState(330)
  const { current, resistorHeat, overloaded, lit } = ledCircuit(volts, ohms)
  const milliamps = current * 1000
  const glow = overloaded ? 1 : Math.min(1, Math.sqrt(milliamps / 25))

  const path = useRef<SVGPathElement>(null)
  const dots = useRef<(SVGCircleElement | null)[]>([])
  const travelled = useRef(0)
  const visible = useOnScreen(path)
  const reduced = useReducedMotion()
  useFrameLoop((_, delta) => {
    const length = path.current!.getTotalLength()
    travelled.current += delta * Math.min(150, milliamps * 7)
    dots.current.forEach((dot, i) => {
      const at = path.current!.getPointAtLength((travelled.current + (i / CHARGES) * length) % length)
      dot?.setAttribute('transform', `translate(${at.x} ${at.y})`)
    })
  }, visible && lit && !reduced)

  const verdict = !lit
    ? `Dark. This LED needs about ${LED_FORWARD} V before any useful current flows, whatever the resistance.`
    : overloaded
      ? 'Too much current. A small LED would overheat and fail here. Raise the resistance or lower the voltage.'
      : milliamps < 3
        ? 'Dim but healthy. Little current means little light.'
        : 'A healthy current. The resistor takes the voltage the LED does not need, and turns it into a little heat.'

  return (
    <div className={s.bench}>
      <Figure className={s.stage} caption="Dots show conventional current, from positive to negative, slowed down enormously. The LED is modelled with a constant 2 V drop.">
        <svg viewBox="0 0 640 360" className={`art ${s.cpu}`} role="img" aria-label={`Battery, resistor and LED in a loop. ${milliamps.toFixed(1)} milliamps.`}>
          <path ref={path} d={LOOP} strokeWidth="2.5" />
          {Array.from({ length: CHARGES }, (_, i) => <circle key={i} ref={(el) => { dots.current[i] = el }} r="4.5" fill="var(--amber)" stroke="none" opacity={lit ? 0.95 : 0} transform={`translate(${160 + (i % 9) * 40} ${i < 9 ? 80 : 280})`} />)}
          <rect x="84" y="146" width="72" height="88" fill="var(--surface)" stroke="none" />
          <g data-tone="matter"><path d="M88 152h64M88 190h64" className="tone" strokeWidth="2.5" /><path d="M104 171h32M104 209h32" className="tone" strokeWidth="5" /><path d="M120 209V234M120 146v6" /><text x="60" y="158">+</text><text x="60" y="214">−</text></g>
          <text x="172" y="196">{volts.toFixed(1)} V</text>
          <rect x="258" y="60" width="124" height="40" fill="var(--surface)" stroke="none" />
          <path d="M250 80h10l9-18 18 36 18-36 18 36 18-36 18 36 9-18h22" strokeWidth="2.5" style={{ stroke: `color-mix(in srgb, var(--amber) ${Math.min(100, resistorHeat * 500)}%, var(--text-2))` }} />
          <text x="320" y="46" textAnchor="middle">{ohms} Ω</text>
          <circle cx="520" cy="180" r={44 + glow * 46} fill={overloaded ? 'var(--amber)' : 'var(--rose)'} stroke="none" opacity={lit ? glow * 0.24 : 0} />
          <circle cx="520" cy="180" r="34" fill="var(--surface)" />
          <path d="M502 166h36l-18 28zM502 194h36" strokeWidth="2.5" fill="var(--rose)" fillOpacity={glow} style={{ stroke: 'var(--rose)' }} />
          <path d="M562 150l14-14M572 162l14-14M576 136h-8M576 136v8M586 148h-8M586 148v8" opacity={0.25 + glow * 0.75} style={{ stroke: 'var(--rose)' }} />
        </svg>
      </Figure>
      <div className={s.controls}>
        <Slider label="Battery voltage" value={volts} min={0} max={12} step={0.1} show={(v) => `${v.toFixed(1)} V`} onChange={setVolts} />
        <Slider label="Resistance" value={ohms} min={50} max={2000} step={10} show={(v) => `${v} Ω`} onChange={setOhms} />
        <dl className={s.readout}>
          <div><dt>Current</dt><dd>{milliamps.toFixed(1)} mA</dd></div>
          <div><dt>Resistor heat</dt><dd>{(resistorHeat * 1000).toFixed(0)} mW</dd></div>
        </dl>
        <p className={s.verdict} data-state={overloaded ? 'warn' : lit ? 'ok' : undefined} aria-live="polite">{verdict}</p>
      </div>
    </div>
  )
}
