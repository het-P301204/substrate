import { useRef, useState } from 'react'
import { Canvas2D, type Draw } from '@/components/diagrams/Canvas2D'
import { Segmented, Slider } from '@/components/ui/controls'
import { useTokens } from '@/lib/hooks'
import s from './visuals.module.css'

type Material = 'copper' | 'plastic'
const COLUMNS = 11
const ROWS = 4
/** Fixed starting places, so the picture is the same on every visit. */
const electrons = Array.from({ length: COLUMNS * ROWS }, (_, i) => ({ x: (i * 0.7549) % 1, y: (0.5 + i * 0.5698) % 1, a: i * 2.4, b: i * 1.7 }))

export default function ElectronWire() {
  const [push, setPush] = useState(0)
  const [material, setMaterial] = useState<Material>('copper')
  const drift = useRef(0)
  const c = useTokens(['amber', 'cyan', 'text-3', 'text-2', 'line-strong', 'surface'])
  const free = material === 'copper'

  const draw: Draw = (g, w, h, seconds, delta) => {
    if (free) drift.current += delta * push * 0.055
    const top = h * 0.2, tall = h * 0.6
    g.strokeStyle = c['line-strong']; g.lineWidth = 2
    g.beginPath(); g.roundRect(6, top, w - 12, tall, 16); g.stroke()
    g.textAlign = 'center'; g.textBaseline = 'middle'
    for (let row = 0; row < ROWS; row++) for (let col = 0; col < COLUMNS; col++) {
      const x = ((col + 0.5) / COLUMNS) * (w - 20) + 10, y = top + ((row + 0.5) / ROWS) * tall
      g.strokeStyle = c['text-3']; g.lineWidth = 1.2
      g.beginPath(); g.arc(x, y, 9, 0, 7); g.stroke()
      g.fillStyle = c['text-3']; g.font = '13px "Instrument Sans Variable", sans-serif'; g.fillText('+', x, y + 1)
      if (!free) { const t = seconds * 2.2 + row + col * 2; g.fillStyle = c.cyan; g.beginPath(); g.arc(x + Math.cos(t) * 13, y + Math.sin(t) * 13, 3.6, 0, 7); g.fill() }
    }
    if (free) for (const e of electrons) {
      const jitter = 7
      const x = ((e.x + drift.current) % 1) * (w - 34) + 17 + Math.sin(seconds * 9 + e.a) * jitter
      const y = top + 12 + e.y * (tall - 24) + Math.cos(seconds * 8 + e.b) * jitter
      g.fillStyle = c.cyan; g.beginPath(); g.arc(Math.min(w - 12, Math.max(12, x)), Math.min(top + tall - 6, Math.max(top + 6, y)), 4, 0, 7); g.fill()
    }
    g.fillStyle = c['text-2']; g.font = '13px "Instrument Sans Variable", sans-serif'
    if (push) { g.textAlign = 'left'; g.fillText('− side of the battery', 10, h * 0.1); g.textAlign = 'right'; g.fillText('+ side', w - 10, h * 0.1) }
  }
  const says = !free ? 'Every electron belongs to its own atom. However hard this battery pushes, nothing flows.'
    : push === 0 ? 'The electrons rush about at random. As many go left as right, so there is no current.'
      : push === 1 ? 'The same rush, with a small lean towards the + side. That lean is the current.'
        : push === 2 ? 'A stronger push, a faster drift, more charge passing each second.'
          : 'More push again. The random motion has hardly changed, only the drift.'
  return (
    <div>
      <Canvas2D draw={draw} animated className={s.canvas} aria-hidden />
      <div className={s.foot}>
        <Segmented label="Material" value={material} onChange={setMaterial} options={[{ value: 'copper', label: 'Copper' }, { value: 'plastic', label: 'Plastic' }]} />
        <div className={s.knob}><Slider label="Push from the battery" value={push} min={0} max={3} show={(v) => ['none', 'gentle', 'firm', 'strong'][v]} onChange={setPush} /></div>
        <output className={s.says}>{says}</output>
      </div>
    </div>
  )
}
