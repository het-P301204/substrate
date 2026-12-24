import { useRef, useState } from 'react'
import { useStore } from '@/lib/store'
import { useTokens } from '@/lib/hooks'
import { pathLoss } from '@/lib/physics'
import { Segmented } from '../ui/controls'
import { Canvas2D, type Draw } from './Canvas2D'
import s from './wave.module.css'

type Band = '2.4' | '5' | '6'
/** Wavelengths keep their true proportions, at a size you can see. Wall losses are illustrative. */
const bands: Record<Band, { mhz: number; px: number; wall: number }> = {
  '2.4': { mhz: 2437, px: 40, wall: 5 },
  '5': { mhz: 5180, px: 19, wall: 9 },
  '6': { mhz: 6135, px: 16, wall: 11 },
}
const ROOM = 12 // metres across
const ROUTER = { x: 0.14, y: 0.5 }
const WALL = { x: 0.56, top: 0.12, bottom: 0.62 }

export function WaveField() {
  const mode = useStore((state) => state.mode)
  const [band, setBand] = useState<Band>('2.4')
  const [phone, setPhone] = useState({ x: 0.36, y: 0.42 })
  const box = useRef<HTMLDivElement>(null)
  const phase = useRef(0)
  const c = useTokens(['cyan', 'text', 'text-2', 'text-3', 'surface', 'violet', 'line-strong'])
  const { mhz, px, wall } = bands[band]

  const aspect = box.current ? box.current.clientHeight / box.current.clientWidth : 0.56
  const metres = Math.max(0.5, Math.hypot(phone.x - ROUTER.x, (phone.y - ROUTER.y) * aspect) * ROOM)
  const crossing = ROUTER.y + ((phone.y - ROUTER.y) * (WALL.x - ROUTER.x)) / (phone.x - ROUTER.x || 1)
  const blocked = phone.x > WALL.x && crossing > WALL.top && crossing < WALL.bottom
  const loss = pathLoss(metres, mhz) + (blocked ? wall : 0)
  const bars = loss < 53 ? 4 : loss < 60 ? 3 : loss < 67 ? 2 : 1

  const draw: Draw = (g, w, h, _, delta) => {
    phase.current = (phase.current + delta * 26) % px
    const rx = ROUTER.x * w, ry = ROUTER.y * h, wx = WALL.x * w
    const far = w * 3
    const edge = (y: number) => ({ x: far, y: ry + ((y * h - ry) * (far - rx)) / (wx - rx) })
    const shadow = new Path2D()
    shadow.moveTo(wx, WALL.top * h); shadow.lineTo(edge(WALL.top).x, edge(WALL.top).y)
    shadow.lineTo(edge(WALL.bottom).x, edge(WALL.bottom).y); shadow.lineTo(wx, WALL.bottom * h); shadow.closePath()
    const open = new Path2D()
    open.rect(0, 0, w, h); open.addPath(shadow)
    const rings = (strength: number) => {
      g.strokeStyle = c.cyan
      for (let r = 14 + phase.current; r < w; r += px) {
        g.globalAlpha = Math.min(0.95, (strength * 74) / (r + 34)); g.lineWidth = px > 30 ? 2.4 : 1.7
        g.beginPath(); g.arc(rx, ry, r, 0, Math.PI * 2); g.stroke()
      }
    }
    g.save(); g.clip(open, 'evenodd'); rings(1); g.restore()
    g.save(); g.clip(shadow); rings(10 ** (-wall / 20)); g.restore()
    g.globalAlpha = 1
    g.fillStyle = c['text-3']; g.fillRect(wx - 4, WALL.top * h, 8, (WALL.bottom - WALL.top) * h)
    g.fillStyle = c['text-2']; g.font = '13px "Instrument Sans Variable", sans-serif'
    g.textAlign = 'center'; g.fillText('wall', wx, WALL.bottom * h + 20)
    g.fillStyle = c.surface; g.strokeStyle = c.text; g.lineWidth = 2
    g.beginPath(); g.roundRect(rx - 24, ry - 4, 48, 20, 6); g.fill(); g.stroke()
    g.beginPath(); g.moveTo(rx - 13, ry - 4); g.lineTo(rx - 18, ry - 26); g.moveTo(rx + 13, ry - 4); g.lineTo(rx + 18, ry - 26); g.stroke()
    g.fillStyle = c['text-2']; g.fillText('router', rx, ry + 36)
    g.setLineDash([3, 6]); g.strokeStyle = c.violet; g.globalAlpha = 0.8; g.beginPath(); g.moveTo(rx, ry); g.lineTo(phone.x * w, phone.y * h); g.stroke(); g.setLineDash([]); g.globalAlpha = 1
  }

  const move = (x: number, y: number) => setPhone({ x: Math.min(0.96, Math.max(0.22, x)), y: Math.min(0.88, Math.max(0.12, y)) })
  const drag = (e: React.PointerEvent) => {
    if (!e.currentTarget.hasPointerCapture(e.pointerId)) return
    const rect = box.current!.getBoundingClientRect()
    move((e.clientX - rect.left) / rect.width, (e.clientY - rect.top) / rect.height)
  }
  const nudge: Record<string, [number, number]> = { ArrowLeft: [-0.03, 0], ArrowRight: [0.03, 0], ArrowUp: [0, -0.05], ArrowDown: [0, 0.05] }

  return (
    <div>
      <div ref={box} className={s.room}>
        <Canvas2D draw={draw} animated className={s.canvas} aria-hidden />
        <button type="button" className={s.phone} style={{ left: `${phone.x * 100}%`, top: `${phone.y * 100}%` }}
          aria-label={`Phone. ${metres.toFixed(1)} metres from the router${blocked ? ', behind the wall' : ''}. Signal ${bars} of 4. Use arrow keys to move it.`}
          onPointerDown={(e) => { e.preventDefault(); e.currentTarget.focus(); e.currentTarget.setPointerCapture(e.pointerId) }} onPointerMove={drag}
          onKeyDown={(e) => { const n = nudge[e.key]; if (n) { e.preventDefault(); move(phone.x + n[0], phone.y + n[1]) } }}>
          <span className={s.bars} aria-hidden>{[1, 2, 3, 4].map((b) => <i key={b} data-on={b <= bars} />)}</span>
        </button>
      </div>
      <div className={s.foot}>
        <Segmented label="Band" value={band} onChange={setBand} options={[{ value: '2.4', label: '2.4 GHz' }, { value: '5', label: '5 GHz' }, { value: '6', label: '6 GHz' }]} />
        <output className={s.reading}>
          {mode === 'simple'
            ? <>{metres.toFixed(1)} m away{blocked && ', behind the wall'}. {['', 'Barely hanging on.', 'Slower, but working.', 'A good signal.', 'As strong as it gets.'][bars]}</>
            : <><span className="mono">{loss.toFixed(0)} dB</span> lost over <span className="mono">{metres.toFixed(1)} m</span>{blocked && <>, <span className="mono">{wall} dB</span> of it in the wall</>}</>}
        </output>
      </div>
    </div>
  )
}
