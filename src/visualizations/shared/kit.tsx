/** The few pieces that every drawing is made of. */
import { Fragment, type KeyboardEvent, type ReactNode } from 'react'
import { useStage } from '../engine/context'
import type { Tone } from '../types'
import s from './kit.module.css'

/** A part that can be chosen. Its name and explanation come from the visualization's own list. */
export function Part({ id, children, hit }: { id: string; children: ReactNode; /** Extra area that reacts, for thin things. */ hit?: [x: number, y: number, w: number, h: number] }) {
  const { picked, lit, names, pick } = useStage()
  const on = picked === id || lit.includes(id)
  return (
    <g className={s.part} data-part={id} data-on={on} data-picked={picked === id} data-dim={lit.length > 0 && !on} role="button" tabIndex={0} aria-pressed={picked === id} aria-label={names[id] ?? id} onClick={() => pick(id)}
      onKeyDown={(e: KeyboardEvent) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pick(id) } }}>
      {hit && <rect x={hit[0]} y={hit[1]} width={hit[2]} height={hit[3]} className={s.hit} />}
      {children}
    </g>
  )
}

/** Text. `note` marks it as a label, which can be switched off. */
export function Tag({ x, y, children, anchor = 'middle', size = 15, strong, tone, note, mono }: { x: number; y: number; children: ReactNode; anchor?: 'start' | 'middle' | 'end'; size?: number; strong?: boolean; tone?: Tone; note?: boolean; mono?: boolean }) {
  const { labels } = useStage()
  if (note && !labels) return null
  return <text x={x} y={y} textAnchor={anchor} data-ink={tone} className={`${s.tag} ${strong ? s.strong : ''} ${mono ? s.mono : ''}`} style={{ fontSize: size }}>{children}</text>
}

/** Splits a name into lines of at most `most` letters. */
export function lines(text: string, most: number) {
  const out: string[] = []
  for (const word of text.split(' ')) { if (out.length && `${out.at(-1)} ${word}`.length <= most) out[out.length - 1] += ` ${word}`; else out.push(word) }
  return out
}

/** A labelled box, centred on x, y. */
export function Box({ x, y, w = 130, h = 58, name, note, tone = 'plain', on, value, children }: { x: number; y: number; w?: number; h?: number; name: string; note?: string; tone?: Tone; on?: boolean; value?: string; children?: ReactNode }) {
  const words = lines(name, Math.floor(w / 8.4)), under = [value, note].filter(Boolean) as string[]
  const top = y - ((words.length + under.length - 1) * 17) / 2 + 5
  return (
    <g data-ink={tone} data-live={on} className={s.box}>
      <rect x={x - w / 2} y={y - h / 2} width={w} height={h} rx="8" />
      {words.map((line, i) => <text key={i} x={x} y={top + i * 17} textAnchor="middle" className={s.name}>{line}</text>)}
      {under.map((line, i) => <text key={`u${i}`} x={x} y={top + (words.length + i) * 17} textAnchor="middle" className={line === value ? s.value : s.under}>{line}</text>)}
      {children}
    </g>
  )
}

/** A line. `flow` is a speed from −1 to 1, and its sign the direction. */
export function Wire({ d, tone = 'plain', flow = 0, on, width = 2.5, dash, soft }: { d: string; tone?: Tone; flow?: number; on?: boolean; width?: number; dash?: boolean; soft?: boolean }) {
  const { still } = useStage(), speed = Math.min(1, Math.abs(flow))
  return <g data-ink={tone} className={s.wire} data-on={on || speed > 0} data-soft={soft}>
    <path d={d} strokeWidth={width} strokeDasharray={dash ? '4 6' : undefined} />
    {speed > 0.004 && !still && <path d={d} className={s.stream} strokeWidth={width + 1.5} style={{ animationDuration: `${(0.35 + 3.2 * (1 - speed) ** 3).toFixed(2)}s`, animationDirection: flow < 0 ? 'reverse' : 'normal' }} />}
  </g>
}

/** Something travelling along a path once. A new `run` starts it again. */
export function Traveller({ d, run, tone = 'cyan', label, lost, time = 0.9, aside }: { d: string; run: string | number; tone?: Tone; label?: string; lost?: boolean; time?: number; /** How far below the way a label goes that has no room on it. */ aside?: number }) {
  const { still } = useStage(), w = label ? Math.max(34, label.length * 8.2 + 16) : 0
  // A label stops before the box it goes to, so that both names stay readable. On a very short way it stops in the middle.
  const n = d.match(/-?\d+(\.\d+)?/g)!.map(Number), last = Math.hypot(n.at(-2)! - n.at(-4)!, n.at(-1)! - n.at(-3)!), long = n.slice(2).reduce((sum, _, i) => (i % 2 ? sum : sum + Math.hypot(n[i + 2] - n[i], n[i + 3] - n[i + 1])), 0)
  const upright = Math.abs(n.at(-1)! - n.at(-3)!) > Math.abs(n.at(-2)! - n.at(-4)!), short = !!label && !upright && long < w + 8
  if (short && aside) return <><Traveller d={d} run={run} tone={tone} lost={lost} time={time} /><g data-ink={lost ? 'rose' : tone} className={s.beside} transform={`translate(${(n[0] + n.at(-2)!) / 2} ${n[1] + aside})`}><rect x={-w / 2} y="-13" width={w} height="26" rx="6" /><text y="5" textAnchor="middle">{label}</text></g></>
  const room = label ? (upright ? 17 : w / 2 + 4) : 0, end = !label ? '100%' : last < room * 2 && long < room * 2.4 ? '50%' : `calc(100% - ${room}px)`
  const style: Record<string, string> = { offsetPath: `path("${d}")`, '--end': end, ...(still ? { offsetDistance: lost ? '55%' : end } : { animationDuration: `${time}s` }) }
  return (
    <g key={run} data-ink={lost ? 'rose' : tone} className={s.traveller} data-lost={lost} style={style}>
      {label ? <><rect x={-w / 2} y="-13" width={w} height="26" rx="6" /><text y="5" textAnchor="middle">{label}</text></> : <circle r="7" />}
    </g>
  )
}
export const Arrow = ({ d, tone = 'plain', width = 2 }: { d: string; tone?: Tone; width?: number }) => {
  const n = d.match(/-?\d+(\.\d+)?/g)!.map(Number), [x1, y1, x2, y2] = n.slice(-4), a = Math.atan2(y2 - y1, x2 - x1), at = (turn: number) => `${(x2 - 9 * Math.cos(a + turn)).toFixed(1)} ${(y2 - 9 * Math.sin(a + turn)).toFixed(1)}`
  return <g data-ink={tone} className={s.arrow}><path d={d} strokeWidth={width} /><path d={`M${at(0.45)}L${x2} ${y2}L${at(-0.45)}`} strokeWidth={width} /></g>
}

/** Glows as brightly as `level`, from 0 to 1. */
export function Lamp({ x, y, r = 24, level, tone = 'amber' }: { x: number; y: number; r?: number; level: number; tone?: Tone }) {
  const l = Math.max(0, Math.min(1, level))
  return <g data-ink={tone} className={s.lamp}><circle cx={x} cy={y} r={r * 1.75} className={s.halo} opacity={l * 0.28} /><circle cx={x} cy={y} r={r} className={s.bulb} style={{ fillOpacity: 0.06 + l * 0.86 }} /><path d={`M${x - r * 0.45} ${y - r * 0.45}l${r * 0.9} ${r * 0.9}M${x + r * 0.45} ${y - r * 0.45}l${-r * 0.9} ${r * 0.9}`} /></g>
}
/** A zigzag resistor from (x, y) to the right. */
export const Zigzag = ({ x, y, w = 70 }: { x: number; y: number; w?: number }) => { const n = 6, dx = w / n; return <path d={`M${x} ${y}l${dx / 2} -11${Array.from({ length: n - 1 }, (_, i) => `l${dx} ${i % 2 ? -22 : 22}`).join('')}l${dx / 2} ${n % 2 ? -11 : -11}`} className={s.drawn} /> }

export interface Curve { points: [x: number, y: number][]; tone: Tone; name?: string; dash?: boolean }
/** A small chart with its own axes. `mark` is where we are now. */
export function Plot({ x, y, w, h, across, up, curves, mark, xName, yName, ticks = [], lines: levels = [] }: { x: number; y: number; w: number; h: number; across: [number, number]; up: [number, number]; curves: Curve[]; mark?: number; xName: string; yName: string; /** Labelled places on the left axis. */ ticks?: [at: number, name: string][]; lines?: { at: number; name: string; tone: Tone }[] }) {
  const px = (n: number) => x + ((n - across[0]) / (across[1] - across[0])) * w, py = (n: number) => y + h - (Math.max(up[0], Math.min(up[1], n)) - up[0]) / (up[1] - up[0]) * h
  return (
    <g className={s.plot}>
      <rect x={x} y={y} width={w} height={h} rx="4" />
      {ticks.map(([at, name]) => <Fragment key={name}><path d={`M${x} ${py(at).toFixed(1)}h${w}`} className={s.grid} /><text x={x - 7} y={py(at) + 4} textAnchor="end">{name}</text></Fragment>)}
      {levels.map((l) => <g key={l.name} data-ink={l.tone}><path d={`M${x} ${py(l.at).toFixed(1)}h${w}`} className={s.level} /><text x={x + w - 6} y={py(l.at) - 6} textAnchor="end" className={s.inkText}>{l.name}</text></g>)}
      {curves.map((c, i) => c.points.length > 1 && <path key={i} data-ink={c.tone} className={s.curve} strokeDasharray={c.dash ? '5 5' : undefined} d={`M${c.points.map(([a, b]) => `${px(a).toFixed(1)} ${py(b).toFixed(1)}`).join('L')}`} />)}
      {mark !== undefined && <><path d={`M${px(mark).toFixed(1)} ${y}v${h}`} className={s.now} />{curves.map((c, i) => { const near = c.points.reduce((a, b) => (Math.abs(b[0] - mark) < Math.abs(a[0] - mark) ? b : a), c.points[0]); return near && <circle key={i} data-ink={c.tone} cx={px(mark)} cy={py(near[1])} r="4.5" className={s.spot} /> })}</>}
      <text x={x + w} y={y + h + 18} textAnchor="end">{xName}</text>
      <text x={x} y={y - 8}>{yName}</text>
    </g>
  )
}
/** A row of cells, such as the bits of a number. */
export function Cells({ x, y, values, w = 26, h = 28, tones, heads }: { x: number; y: number; values: (string | number)[]; w?: number; h?: number; tones?: (Tone | undefined)[]; heads?: string[] }) {
  return <g className={s.cells}>{values.map((v, i) => <g key={i} data-ink={tones?.[i] ?? 'plain'} data-toned={!!tones?.[i]}><rect x={x + i * w} y={y} width={w - 3} height={h} rx="3" /><text x={x + i * w + (w - 3) / 2} y={y + h / 2 + 5} textAnchor="middle">{v}</text>{heads && <text x={x + i * w + (w - 3) / 2} y={y - 6} textAnchor="middle" className={s.under}>{heads[i]}</text>}</g>)}</g>
}
/** A switch inside a drawing. */
export function Toggle({ x, y, on, name, onChange }: { x: number; y: number; on: boolean; name: string; onChange: (on: boolean) => void }) {
  const flip = () => onChange(!on)
  return <g className={s.toggle} role="switch" tabIndex={0} aria-checked={on} aria-label={name} data-ink="mint" onClick={flip} onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); flip() } }}>
    <rect x={x - 28} y={y - 22} width="56" height="44" className={s.hit} /><rect x={x - 22} y={y - 13} width="44" height="26" rx="13" /><circle cx={x + (on ? 9 : -9)} cy={y} r="8" />
  </g>
}
export const clamp = (n: number, low: number, high: number) => Math.max(low, Math.min(high, n))
export const range = (n: number) => Array.from({ length: n }, (_, i) => i)
