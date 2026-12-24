import { useState } from 'react'
import { useTokens } from '@/lib/hooks'
import { apparentFrequency } from '@/lib/physics'
import { Canvas2D, type Draw } from '@/components/diagrams/Canvas2D'
import { Figure } from '@/components/ui/blocks'
import { Segmented, Slider, Switch } from '@/components/ui/controls'
import s from './labs.module.css'

type Shape = 'sine' | 'square' | 'triangle'
const shapes: Record<Shape, (phase: number) => number> = {
  sine: (p) => Math.sin(p * Math.PI * 2),
  square: (p) => (((p % 1) + 1) % 1 < 0.5 ? 1 : -1),
  triangle: (p) => 1 - 4 * Math.abs((((p + 0.25) % 1) + 1) % 1 - 0.5),
}
const jitter = (n: number) => { const x = Math.sin(n * 91.7) * 9301.3; return (x - Math.floor(x)) * 2 - 1 }
/** A small offset, so samples do not land on the zero crossings by luck. */
const PHASE = 0.08

export default function SignalLab() {
  const [shape, setShape] = useState<Shape>('sine')
  const [frequency, setFrequency] = useState(4)
  const [rate, setRate] = useState(24)
  const [noise, setNoise] = useState(0)
  const [copy, setCopy] = useState(true)
  const c = useTokens(['cyan', 'amber', 'violet', 'line', 'text-3'])
  const enough = rate > 2 * frequency

  const draw: Draw = (g, w, h) => {
    const pad = 28, mid = h / 2, amp = (h / 2 - pad) * 0.78
    const x = (t: number) => pad + t * (w - pad * 2)
    const at = (t: number) => shapes[shape](t * frequency + PHASE)
    g.lineJoin = 'round'
    g.strokeStyle = c.line; g.lineWidth = 1
    for (let i = 0; i <= 10; i++) { g.beginPath(); g.moveTo(x(i / 10), pad); g.lineTo(x(i / 10), h - pad); g.stroke() }
    for (const y of [mid - amp, mid, mid + amp]) { g.beginPath(); g.moveTo(pad, y); g.lineTo(w - pad, y); g.stroke() }

    g.strokeStyle = c.cyan; g.lineWidth = 2; g.globalAlpha = copy ? 0.55 : 1; g.beginPath()
    for (let px = 0; px <= w - pad * 2; px++) {
      const t = px / (w - pad * 2)
      const y = mid - (at(t) + jitter(px) * noise) * amp
      if (px) g.lineTo(pad + px, y); else g.moveTo(pad, y)
    }
    g.stroke(); g.globalAlpha = 1

    const samples = Array.from({ length: Math.floor(rate) + 1 }, (_, i) => ({ t: i / rate, v: at(i / rate) + jitter(i * 17 + 3) * noise }))
    if (copy) {
      g.strokeStyle = c.violet; g.lineWidth = 2.5; g.beginPath()
      samples.forEach((p, i) => (i ? g.lineTo(x(p.t), mid - p.v * amp) : g.moveTo(x(p.t), mid - p.v * amp)))
      g.stroke()
    }
    g.fillStyle = c.amber
    for (const p of samples) { g.beginPath(); g.arc(x(p.t), mid - p.v * amp, 4.5, 0, 7); g.fill() }
    g.fillStyle = c['text-3']; g.font = '12px "IBM Plex Mono", monospace'
    g.fillText('0 s', pad, h - 8); g.textAlign = 'right'; g.fillText('1 s', w - pad, h - 8); g.textAlign = 'left'
  }

  return (
    <div className={s.bench}>
      <Figure className={s.stage} caption="Cyan is the real signal. Amber dots are the only moments the computer looks. Violet joins the dots: it is all the computer knows.">
        <Canvas2D className={s.canvas} draw={draw} role="img" aria-label={`${frequency} hertz ${shape} wave sampled ${rate} times a second`} />
      </Figure>
      <div className={s.controls}>
        <Segmented label="Wave shape" value={shape} onChange={setShape} options={[{ value: 'sine', label: 'Sine' }, { value: 'square', label: 'Square' }, { value: 'triangle', label: 'Triangle' }]} />
        <Slider label="Signal frequency" value={frequency} min={1} max={20} show={(v) => `${v} Hz`} onChange={setFrequency} />
        <Slider label="Samples each second" value={rate} min={3} max={80} show={(v) => `${v}`} onChange={setRate} />
        <Slider label="Noise" value={noise} min={0} max={0.6} step={0.02} show={(v) => `${Math.round(v * 100)}%`} onChange={setNoise} />
        <Switch label="Show the computer’s copy" checked={copy} onChange={setCopy} />
        <p className={s.verdict} data-state={enough ? 'ok' : 'warn'} aria-live="polite">
          {enough
            ? `More than two samples for every cycle${shape === 'sine' ? ', so the wave can be recovered.' : '. The basic rhythm survives, but sharp corners need many more.'}`
            : `Too few samples. A ${frequency} Hz wave now looks like ${apparentFrequency(frequency, rate).toFixed(0)} Hz. This is called aliasing.`}
        </p>
      </div>
    </div>
  )
}
