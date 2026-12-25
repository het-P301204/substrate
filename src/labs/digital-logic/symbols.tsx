import type { ReactNode } from 'react'
import { GateShape } from '@/illustrations/Gate'
import type { GateType } from '@/lib/logic'
import { Press } from '../electronics/symbols'
import type { Draw, Drawing } from '../engine/BoardEditor'
import { logicKinds } from './parts'

export interface LogicLive { pins: Record<string, boolean>; state?: number }
const draw = (f: (d: Drawing<LogicLive>) => ReactNode) => f as Draw
const lit = (on?: boolean) => (on ? 'var(--mint)' : 'var(--text)')

const gate = (type: GateType) => draw(({ live, item }) => {
  const k = logicKinds[item.kind], on = live?.pins.y
  return <g><path d={type === 'NOT' ? 'M0 30H20M60 30H80' : 'M0 20H18M0 40H18M58 30H80'} style={{ stroke: 'var(--text-2)', strokeWidth: 2 }} /><g transform={`translate(${k.w / 2 - 1} 30) scale(0.86)`} style={{ stroke: lit(on), strokeWidth: 2.2, fill: on ? 'color-mix(in srgb, var(--mint) 22%, transparent)' : 'none' }}><GateShape type={type} /></g></g>
})
/** A box with the names of its terminals. */
const box = (title: string | ((state: number) => string)) => draw((d) => {
  const k = logicKinds[d.item.kind], left = k.ins.length <= k.outs.length
  return (
    <g data-tone="logic">
      <rect x="8" y="4" width={k.w - 16} height={k.h - 8} rx="6" className="wash tone" strokeWidth="1.8" />
      {k.pins.map((p) => { const west = p.side === 'l', on = d.live?.pins[p.id], clock = p.id === k.clock; return <g key={p.id}><path d={west ? `M0 ${p.y}H8` : `M${k.w - 8} ${p.y}H${k.w}`} style={{ stroke: 'var(--text-2)', strokeWidth: 2 }} />{clock ? <path d={`M8 ${p.y - 6}l8 6-8 6`} className="tone" /> : <text x={west ? 13 : k.w - 13} y={p.y + 4} textAnchor={west ? 'start' : 'end'} style={{ fontSize: 10, fill: on ? 'var(--mint)' : undefined }}>{p.name}</text>}</g> })}
      {/* Written under the shorter column of terminals, where there is room. */}
      <text x={left ? 13 : k.w - 13} y={k.h - 14} textAnchor={left ? 'start' : 'end'} style={{ fontSize: 10, fill: 'var(--text)' }}>{typeof title === 'string' ? title : title(d.live?.state ?? 0)}</text>
    </g>
  )
})
/** The seven strokes of a digit, by the hexadecimal digits that use them. */
const strokes: [string, string][] = [['M34 18H54', '02356789ACEF'], ['M56 20V38', '01234789AD'], ['M56 42V60', '013456789ABD'], ['M34 62H54', '0235689BCDE'], ['M32 42V60', '0268ABCDEF'], ['M32 20V38', '045689ABCEF'], ['M34 40H54', '2345689ABDEF']]

export const logicSymbols: Record<string, Draw> = {
  in: draw(({ item, set, act }) => <Press on={!!set.on} label={`${item.id || 'Input'} is ${set.on ? 1 : 0}`} onPress={(on) => act('on', on)}><rect x="4" y="6" width="44" height="28" rx="14" style={{ fill: set.on ? 'color-mix(in srgb, var(--mint) 26%, transparent)' : 'var(--surface)', stroke: set.on ? 'var(--mint)' : 'var(--text-2)', strokeWidth: 2 }} /><circle cx={set.on ? 34 : 18} cy="20" r="9" fill={set.on ? 'var(--mint)' : 'var(--text-2)'} stroke="none" /><text x={set.on ? 17 : 35} y="25" textAnchor="middle" style={{ fill: 'var(--text)', fontSize: 13 }}>{set.on ? 1 : 0}</text><path d="M48 20H60" style={{ stroke: lit(!!set.on), strokeWidth: 2 }} /></Press>),
  clock: draw(({ live }) => <g data-tone="matter"><rect x="4" y="4" width="44" height="32" rx="6" className="wash tone" strokeWidth="1.8" /><path d="M10 26H17V14H27V26H36V14H42" style={{ stroke: live?.pins.y ? 'var(--mint)' : 'var(--amber)', strokeWidth: 2 }} /><path d="M48 20H60" style={{ stroke: lit(live?.pins.y), strokeWidth: 2 }} /></g>),
  out: draw(({ live }) => { const on = live?.pins.a; return <><path d="M0 20H16" style={{ stroke: lit(on), strokeWidth: 2 }} />{on && <circle cx="32" cy="20" r="24" fill="var(--mint)" opacity="0.2" stroke="none" />}<circle cx="32" cy="20" r="15" style={{ fill: on ? 'var(--mint)' : 'var(--surface)', stroke: on ? 'var(--mint)' : 'var(--text-2)', strokeWidth: 2 }} /><text x="32" y="25" textAnchor="middle" style={{ fill: on ? 'var(--on-accent)' : 'var(--text-2)', fontSize: 14 }}>{on ? 1 : 0}</text></> }),
  digit: draw(({ live, item }) => { const k = logicKinds[item.kind], digit = ['d0', 'd1', 'd2', 'd3'].reduce((n, p, i) => n + (live?.pins[p] ? 2 ** i : 0), 0).toString(16).toUpperCase(); return <><rect x="8" y="2" width={k.w - 14} height={k.h - 4} rx="6" fill="var(--sunken)" style={{ stroke: 'var(--text-2)' }} /><g transform="translate(-2 11)">{strokes.map(([d, uses]) => <path key={d} d={d} style={{ stroke: uses.includes(digit) ? 'var(--mint)' : 'var(--line-strong)', strokeWidth: 5 }} />)}</g>{k.pins.map((p) => <g key={p.id}><path d={`M0 ${p.y}H8`} style={{ stroke: 'var(--text-2)', strokeWidth: 2 }} /><text x="12" y={p.y + 4} style={{ fontSize: 9 }}>{p.name}</text></g>)}</> }),
  and: gate('AND'), or: gate('OR'), not: gate('NOT'), nand: gate('NAND'), nor: gate('NOR'), xor: gate('XOR'), xnor: gate('XNOR'),
  half: box(''), full: box('add'), mux: box('2 to 1'), mux4: box('4 to 1'), decoder: box('2 to 4'), encoder: box('4 to 2'),
  dff: box((n) => `holds ${n}`),
  register: box((n) => `holds ${n}`),
  counter: box((n) => `at ${n}`),
}
