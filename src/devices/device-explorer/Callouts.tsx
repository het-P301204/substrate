import type { Part, Plan } from '@/content'
import s from './callouts.module.css'

const GAP = 33
/** Splits a name into lines that fit beside a drawing. */
const lines = (name: string) => name.split(' ').reduce<string[]>((out, word) => { if (out.length && `${out.at(-1)} ${word}`.length <= 15) out[out.length - 1] += ` ${word}`; else out.push(word); return out }, [])
/** The parts worth a name: the largest of each kind first, never the board or the screen that hold the others. */
function telling(plan: Plan, count: number) {
  const size = (p: Part) => p.w * p.h, list = plan.parts.filter((p) => p.kind !== 'board' && p.kind !== 'display').sort((a, b) => size(b) - size(a))
  const first = list.filter((p, i) => list.findIndex((x) => x.kind === p.kind) === i)
  return [...first, ...list.filter((p) => !first.includes(p))].slice(0, count)
}
/** Names follow the height of their parts, and keep a distance from each other. */
function spread(parts: Part[]) {
  const list = [...parts].sort((a, b) => a.y - b.y), ys = list.map((p) => p.y)
  for (let i = 1; i < ys.length; i++) ys[i] = Math.max(ys[i], ys[i - 1] + GAP)
  const over = Math.max(0, (ys.at(-1) ?? 0) - 296)
  return list.map((part, i) => ({ part, y: Math.max(20 + i * GAP, ys[i] - over) }))
}

/** Names with a line to their part, as in a technical drawing. Lies over a DeviceArt of the same size, and reaches past its sides. */
export function Callouts({ plan, count = 6, active }: { plan: Plan; count?: number; active?: string }) {
  const chosen = telling(plan, count).sort((a, b) => a.x - b.x), half = Math.ceil(chosen.length / 2)
  // Without the measures of a case, the names stand outside of the whole drawing.
  const edge = plan.cases?.length ? { left: Math.min(...plan.cases.map(([x]) => x)) - 16, right: Math.max(...plan.cases.map(([x, , w]) => x + w)) + 16 } : { left: 8, right: 312 }
  return (
    <svg viewBox="0 0 320 320" className={s.callouts} aria-hidden>
      {(['left', 'right'] as const).flatMap((side) => spread(side === 'left' ? chosen.slice(0, half) : chosen.slice(half)).map(({ part, y }, i) => {
        const x = edge[side], out = side === 'left' ? -1 : 1, words = lines(part.name)
        return (
          <g key={part.id} style={{ animationDelay: `${200 + i * 90}ms` }} data-active={part.id === active}>
            <path d={`M${x + out * 12} ${y}H${x}L${part.x} ${part.y}`} /><circle cx={part.x} cy={part.y} r="2.4" />
            {words.map((line, k) => <text key={k} x={x + out * 17} y={y + 3 + (k - (words.length - 1) / 2) * 11} textAnchor={side === 'left' ? 'end' : 'start'}>{line}</text>)}
          </g>
        )
      }))}
    </svg>
  )
}
