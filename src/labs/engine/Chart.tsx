import { useTokens } from '@/lib/hooks'
import { Canvas2D, type Draw } from '@/components/diagrams/Canvas2D'
import s from './bench.module.css'

export interface Line { name: string; points: { t: number; v: number }[] }
const nice = (span: number) => { const p = 10 ** Math.floor(Math.log10(span || 1)); return (span / p > 5 ? 2 : span / p > 2 ? 1 : 0.5) * p }

/** A plain line chart of values over time, for numbers that a simulation produces. */
export function TimeChart({ lines, seconds, unit = '', label, low, high, gap }: { lines: Line[]; /** Width of the picture. */ seconds: number; unit?: string; label: string; low?: number; high?: number; /** Seconds without a value after which the line breaks, so that missing data looks missing. */ gap?: number }) {
  const c = useTokens(['series-1', 'series-2', 'series-3', 'line', 'text-3'])
  const colours = [c['series-1'], c['series-2'], c['series-3']]
  const end = Math.max(seconds, ...lines.map((l) => l.points.at(-1)?.t ?? 0)), start = end - seconds
  const shown = lines.map((l) => l.points.filter((p) => p.t >= start - 1))
  const values = shown.flatMap((l) => l.map((p) => p.v))
  let bottom = low ?? Math.min(...values, 0), top = high ?? Math.max(...values, 1)
  if (low === undefined && high === undefined) { const room = (top - bottom) * 0.08 || 1; bottom -= bottom < 0 ? room : 0; top += room }
  const draw: Draw = (g, w, h) => {
    const left = 46, right = 10, up = 12, down = 24
    const x = (t: number) => left + ((t - start) / seconds) * (w - left - right), y = (v: number) => h - down - ((v - bottom) / (top - bottom)) * (h - up - down)
    g.font = '11px "IBM Plex Mono", monospace'; g.fillStyle = c['text-3']; g.strokeStyle = c.line; g.lineWidth = 1
    const step = nice(top - bottom)
    for (let v = Math.ceil(bottom / step) * step; v <= top + 1e-9; v += step) { g.beginPath(); g.moveTo(left, y(v)); g.lineTo(w - right, y(v)); g.stroke(); g.textAlign = 'right'; g.fillText(String(Number(v.toPrecision(3))), left - 7, y(v) + 4) }
    const every = nice(seconds)
    g.textAlign = 'center'
    for (let t = Math.ceil(start / every) * every; t <= end + 1e-9; t += every) g.fillText(`${Number(t.toPrecision(3))} s`, Math.min(w - 16, x(t)), h - 7)
    g.save(); g.beginPath(); g.rect(left, 0, w - left - right, h); g.clip()
    g.lineWidth = 2; g.lineJoin = 'round'
    shown.forEach((points, n) => { g.strokeStyle = colours[n % 3]; g.beginPath(); points.forEach((p, i) => (i && !(gap && p.t - points[i - 1].t > gap) ? g.lineTo(x(p.t), y(p.v)) : g.moveTo(x(p.t), y(p.v)))); g.stroke(); if (gap) { g.fillStyle = colours[n % 3]; for (const p of points) { g.beginPath(); g.arc(x(p.t), y(p.v), 3, 0, 7); g.fill() } } })
    g.restore()
  }
  return (
    <figure style={{ margin: 0, display: 'grid', gap: 8 }}>
      <Canvas2D draw={draw} className={s.chart} role="img" aria-label={`${label}. ${lines.map((l) => `${l.name}: ${l.points.at(-1)?.v.toPrecision(3) ?? 'nothing yet'} ${unit}`).join('. ')}`} />
      <figcaption className={s.row}>{lines.map((l, n) => <span key={l.name} className={s.key} style={{ '--c': colours[n % 3] } as React.CSSProperties}>{l.name} {l.points.length ? `${Number(l.points.at(-1)!.v.toPrecision(3))}${unit && ` ${unit}`}` : ''}</span>)}</figcaption>
    </figure>
  )
}
