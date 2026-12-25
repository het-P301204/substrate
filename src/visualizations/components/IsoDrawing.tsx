import { finishes } from '@/three/finishes'
import type { Body3D, Solid } from '@/three/types'
import { StageContext, useStage } from '../engine/context'
import { Part, Tag } from '../shared/kit'
import s from './model.module.css'

/** The same model as a flat drawing, seen from a corner. It needs no 3D graphics, and every part can still be chosen. */
export function IsoDrawing({ body, explode, only, picked }: { body: Body3D; explode: number; only?: string; picked?: string }) {
  const stage = useStage(), { names } = stage
  const layers = body.layers?.length ?? 1, gap = (body.gap ?? 0.9) * explode, U = 760 / (body.fit[0] * 2.05)
  const at = (x: number, y: number, z: number, n: number): [number, number] => [(x - z) * 0.82 * U, (x + z) * 0.42 * U - (y + (n - (layers - 1) / 2) * gap) * U]
  const colour = (x: Solid) => { const raw = finishes[x.finish][0]; return raw.startsWith('#') ? raw : `var(--${raw})` }
  const path = (points: [number, number][]) => `M${points.map((q) => q.map((v) => v.toFixed(1)).join(' ')).join('L')}Z`
  // What stands higher is drawn later, and on the same height what is nearer. Bodies without layers are listed in the order they are drawn.
  const bottom = (x: Solid) => x.at[1] - (x.shape === 'box' || (x.shape === 'disc' && !x.along) ? x.size[1] / 2 : x.size[0])
  const depth = (x: Solid) => (x.layer ?? 0) * 1e6 + Math.round(bottom(x) * 100) * 1000 + x.at[0] + x.at[2]
  const draw = (x: Solid, i: number) => {
    const n = x.layer ?? 0, [cx, cy, cz] = x.at, fill = colour(x), soft = x.clear || (only && body.layers?.[n] !== only)
    let inside
    if (x.shape === 'box') {
      const [w, h, d] = x.size.map((v) => v / 2), p = (a: number, b: number, c: number) => at(cx + a * w, cy + b * h, cz + c * d, n)
      inside = <><path d={path([p(-1, 1, -1), p(1, 1, -1), p(1, 1, 1), p(-1, 1, 1)])} className={s.top} /><path d={path([p(-1, 1, 1), p(1, 1, 1), p(1, -1, 1), p(-1, -1, 1)])} className={s.left} /><path d={path([p(1, 1, 1), p(1, 1, -1), p(1, -1, -1), p(1, -1, 1)])} className={s.right} /></>
    } else {
      const [r, h] = x.size, [ox, oy] = at(cx, cy, cz, n), rx = r * 1.16 * U, ry = r * 0.6 * U
      if (x.shape === 'ball') inside = <circle cx={ox} cy={oy} r={r * U} className={s.top} />
      else if (x.shape === 'ring') inside = x.along ? <ellipse cx={ox} cy={oy} rx={r * 0.55 * U} ry={r * U} className={s.ring} style={{ strokeWidth: h * 2 * U }} /> : <ellipse cx={ox} cy={oy} rx={rx} ry={ry} className={s.ring} style={{ strokeWidth: h * 2 * U }} />
      else if (x.along) { const [ax, ay] = x.along === 'x' ? at(cx - h / 2, cy, cz, n) : at(cx, cy, cz - h / 2, n), [bx, by] = x.along === 'x' ? at(cx + h / 2, cy, cz, n) : at(cx, cy, cz + h / 2, n); inside = <path d={`M${ax.toFixed(1)} ${ay.toFixed(1)}L${bx.toFixed(1)} ${by.toFixed(1)}`} className={s.rod} style={{ strokeWidth: r * 2 * U }} /> }
      else { const up = (h / 2) * U; inside = <><path d={`M${ox - rx} ${oy - up}v${2 * up}a${rx} ${ry} 0 0 0 ${2 * rx} 0v${-2 * up}`} className={s.left} /><ellipse cx={ox} cy={oy - up} rx={rx} ry={ry} className={s.top} /></> }
    }
    return <g key={i} style={{ '--c': fill, opacity: soft ? 0.32 : 1 } as React.CSSProperties} className={s.solid} data-on={picked === x.part}>{inside}</g>
  }
  const list = body.layers ? [...body.solids].sort((a, b) => depth(a) - depth(b)) : body.solids
  const spot = picked && list.findLast((x) => x.part === picked), [tx, ty] = spot ? at(spot.at[0], spot.at[1], spot.at[2], spot.layer ?? 0) : [0, 0]
  // Neighbours in the drawing order that belong together become one part to choose.
  const groups: { part: string; items: Solid[] }[] = []
  for (const x of list) { const last = groups.at(-1); if (last?.part === x.part) last.items.push(x); else groups.push({ part: x.part, items: [x] }) }
  // Fading the other parts would let what lies behind them shine through, so the outline alone marks the chosen one.
  return (
    <StageContext value={{ ...stage, lit: [] }}><g transform="translate(430 300)">
      {groups.map((g, i) => <Part key={i} id={g.part}>{g.items.map(draw)}</Part>)}
      {spot && <g pointerEvents="none"><Tag x={tx} y={ty - 34} strong>{names[picked!] ?? picked}</Tag></g>}
      {body.layers && explode > 0.45 && body.layers.map((name, n) => { const [, y] = at(0, 0, 0, n); return <Tag key={name} note x={-420} y={y + 5} anchor="start" size={14}>{name}</Tag> })}
    </g></StageContext>
  )
}
