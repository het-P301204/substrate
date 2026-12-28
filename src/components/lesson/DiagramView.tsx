import { useEffect, useId, useRef } from 'react'
import type { Diagram } from '@/content'
import { readLink } from './links'
import s from './diagram.module.css'

const CELL = { w: 168, h: 126 }
const BOX = { w: 138, h: 62 }

/** Splits a name into lines that fit a box. */
function lines(name: string) {
  const out: string[] = []
  for (const word of name.split(' ')) {
    if (out.length && `${out.at(-1)} ${word}`.length <= 15) out[out.length - 1] += ` ${word}`
    else out.push(word)
  }
  return out
}

/** Boxes on a grid. `lit` boxes stand out, and links between two lit boxes carry a moving signal. */
export function DiagramView({ diagram, lit, selected, onPick }: { diagram: Diagram; lit?: string[]; selected?: string; onPick?: (id: string) => void }) {
  const marker = useId()
  const frame = useRef<HTMLDivElement>(null)
  const entries = Object.entries(diagram.nodes)
  const columns = Math.max(...entries.map(([, n]) => n[1])) + 1
  const rows = Math.max(...entries.map(([, n]) => n[2])) + 1
  const centre = (id: string) => ({ x: (diagram.nodes[id][1] + 0.5) * CELL.w, y: (diagram.nodes[id][2] + 0.5) * CELL.h })
  // On a narrow screen, keep the boxes being talked about in view.
  const first = lit?.length ? Math.min(...lit.map((id) => diagram.nodes[id][1])) : undefined
  const last = lit?.length ? Math.max(...lit.map((id) => diagram.nodes[id][1])) : undefined
  useEffect(() => {
    const el = frame.current!
    if (first === undefined || last === undefined || el.scrollWidth <= el.clientWidth) return
    el.scrollTo({ left: ((first + last + 1) / 2 / columns) * el.scrollWidth - el.clientWidth / 2, behavior: 'smooth' })
  }, [first, last, columns])
  /** Does a link cross this edge of a frame where its name would stand? */
  const crossed = (f: NonNullable<Diagram['frames']>[number], row: number) => row > 0 && row < rows && diagram.links.some((l) => {
    const { from, to } = readLink(l), [, x1, y1] = diagram.nodes[from], [, x2, y2] = diagram.nodes[to], end = f.from[0] + Math.ceil((f.name.length * 6.4 + 16) / CELL.w)
    return Math.min(y1, y2) < row && Math.max(y1, y2) >= row && [x1, x2].some((x) => x >= f.from[0] && x < end)
  })
  // Names stand above a frame. If a link runs there, below it.
  const frames = diagram.frames?.map((f) => ({ ...f, low: crossed(f, f.from[1]) && !crossed(f, f.to[1] + 1) }))
  const top = frames?.some((f) => f.from[1] === 0) ? 20 : 0, foot = frames?.some((f) => f.low && f.to[1] === rows - 1) ? 18 : 0
  return (
    <div ref={frame} className={s.scroll} tabIndex={columns > 3 ? 0 : undefined} role="group" aria-label={diagram.label}>
      <svg viewBox={`0 ${-top} ${columns * CELL.w} ${rows * CELL.h + top + foot}`} className={`art ${s.diagram}`} style={{ minWidth: columns > 3 ? 400 : 0 }}>
        <defs>
          {['rest', 'on'].map((state) => <marker key={state} id={`${marker}-${state}`} viewBox="0 0 10 10" refX="8.5" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M1 1.5 8.5 5 1 8.5" className={state === 'on' ? s.headOn : s.head} /></marker>)}
        </defs>
        {frames?.map((f) => (
          <g key={f.name} className={s.frame}>
            <rect x={f.from[0] * CELL.w + 5} y={f.from[1] * CELL.h + 5} width={(f.to[0] - f.from[0] + 1) * CELL.w - 10} height={(f.to[1] - f.from[1] + 1) * CELL.h - 10} rx="14" />
            <text x={f.from[0] * CELL.w + 16} y={f.low ? (f.to[1] + 1) * CELL.h + 11 : f.from[1] * CELL.h - 4}>{f.name}</text>
          </g>
        ))}
        {diagram.links.map((text) => {
          const { from, to, both, label } = readLink(text)
          const a = centre(from), b = centre(to)
          const on = !!lit?.includes(from) && lit.includes(to)
          const level = a.y === b.y
          const way = level ? Math.sign(b.x - a.x) : Math.sign(b.y - a.y)
          const start = level ? { x: a.x + (way * BOX.w) / 2, y: a.y } : { x: a.x, y: a.y + (way * BOX.h) / 2 }
          const end = level ? { x: b.x - (way * BOX.w) / 2 - way * 3, y: b.y } : { x: b.x, y: b.y - (way * BOX.h) / 2 - way * 3 }
          const half = (end.y - start.y) / 2
          const d = level || a.x === b.x ? `M${start.x} ${start.y}L${end.x} ${end.y}` : `M${start.x} ${start.y}C${start.x} ${start.y + half} ${end.x} ${end.y - half} ${end.x} ${end.y}`
          const head = `url(#${marker}-${on ? 'on' : 'rest'})`
          return (
            <g key={text} className={s.link} data-on={on} data-dim={!!lit && !on}>
              <path d={d} markerEnd={head} markerStart={both ? head : undefined} />
              {/* The gap between boxes in a row is narrow, so those labels sit just above it. */}
              {label && <text x={(start.x + end.x) / 2} y={level ? start.y - BOX.h / 2 - 8 : (start.y + end.y) / 2 + 4} textAnchor="middle">{label}</text>}
            </g>
          )
        })}
        {entries.map(([id, [name, , , tone]]) => {
          const { x, y } = centre(id)
          const words = lines(name)
          const pick = onPick && {
            role: 'button', tabIndex: 0, 'aria-pressed': selected === id, 'aria-label': name, onClick: () => onPick(id),
            onKeyDown: (e: React.KeyboardEvent) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onPick(id) } },
          }
          return (
            <g key={id} transform={`translate(${x} ${y})`} className={s.node} data-tone={tone} data-pick={!!onPick} data-on={selected === id || !!lit?.includes(id)} data-dim={!!lit && !lit.includes(id)} {...pick}>
              <rect x={-BOX.w / 2} y={-BOX.h / 2} width={BOX.w} height={BOX.h} rx="9" />
              {words.map((line, i) => <text key={i} y={(i - (words.length - 1) / 2) * 17 + 5} textAnchor="middle">{i ? ` ${line}` : line}</text>)}
            </g>
          )
        })}
      </svg>
    </div>
  )
}
