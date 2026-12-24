import { useState } from 'react'
import { GateShape, gateOutput } from '@/illustrations/Gate'
import { evaluate, truthTable, type LogicCircuit, type Signals } from '@/lib/logic'
import s from './labs.module.css'

const IN_X = 92
const OUT_X = 560

/** Wires leave horizontally, turn once, and arrive horizontally. */
const wire = (x1: number, y1: number, x2: number, y2: number, bend: number) =>
  y1 === y2 ? `M${x1} ${y1}H${x2}` : `M${x1} ${y1}H${bend}V${y2}H${x2}`

export function useLogic(circuit: LogicCircuit) {
  const [state, setState] = useState<{ id: string; inputs: Signals }>({ id: circuit.id, inputs: {} })
  const inputs = state.id === circuit.id ? state.inputs : {}
  return {
    inputs,
    signals: evaluate(circuit, inputs),
    set: (next: Signals) => setState({ id: circuit.id, inputs: { ...inputs, ...next } }),
  }
}

/** A live circuit. Any LogicCircuit can be drawn; inputs are switches. */
export function LogicBoard({ circuit, signals, onSet }: { circuit: LogicCircuit; signals: Signals; onSet: (next: Signals) => void }) {
  const sources = new Map<string, { x: number; y: number }>([
    ...circuit.inputs.map((i) => [i.id, { x: IN_X, y: i.y }] as const),
    ...circuit.gates.map((g) => [g.id, { x: g.x + gateOutput[g.type], y: g.y }] as const),
  ])
  const wires = circuit.gates.flatMap((gate) => gate.in.map((from, pin) => {
    const start = sources.get(from)!
    const y = gate.type === 'NOT' ? gate.y : gate.y + (pin ? 12 : -12)
    const x = gate.x - (gate.type === 'NOT' ? 22 : 27)
    // Each source gets its own vertical lane, so crossing wires never overlap.
    const lane = x - 26 - [...sources.keys()].indexOf(from) * 11
    return { key: `${from}-${gate.id}-${pin}`, from, d: wire(start.x, start.y, x, y, Math.max(start.x + 10, lane)) }
  }))
  return (
    <svg viewBox="0 0 660 340" className={`art ${s.logic}`} role="group" aria-label={`${circuit.name} circuit`}>
      {wires.map((w) => <path key={w.key} d={w.d} className={s.wire} data-on={signals[w.from]} />)}
      {circuit.outputs.map((o) => { const from = sources.get(o.id)!; return <path key={o.id} d={`M${from.x} ${o.y}H${OUT_X - 20}`} className={s.wire} data-on={signals[o.id]} /> })}
      {circuit.gates.map((g) => (
        <g key={g.id} transform={`translate(${g.x} ${g.y})`} className={s.gate} data-on={signals[g.id]}>
          <GateShape type={g.type} />
          <text y="42" textAnchor="middle">{g.type}</text>
        </g>
      ))}
      {circuit.inputs.map((input) => (
        <g key={input.id} transform={`translate(${IN_X - 30} ${input.y})`} className={s.toggle} role="switch" tabIndex={0} aria-checked={signals[input.id]} aria-label={`Input ${input.label}`}
          onClick={() => onSet({ [input.id]: !signals[input.id] })}
          onKeyDown={(e) => { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); onSet({ [input.id]: !signals[input.id] }) } }}>
          <rect x="-34" y="-24" width="68" height="48" className={s.toggleHit} />
          <rect x="-26" y="-14" width="52" height="28" rx="14" className={s.toggleTrack} />
          <circle cx={signals[input.id] ? 12 : -12} r="9" className={s.toggleKnob} />
          <text y="-22" textAnchor="middle">{input.label}</text>
        </g>
      ))}
      {circuit.outputs.map((o) => (
        <g key={o.id} transform={`translate(${OUT_X} ${o.y})`} className={s.lamp} data-on={signals[o.id]}>
          <circle r="28" className={s.halo} /><circle r="18" className={s.bulb} />
          <text x="34" y="4">{o.label}</text>
        </g>
      ))}
      <title>{circuit.name}</title>
    </svg>
  )
}

export function TruthTable({ circuit, inputs, onSet }: { circuit: LogicCircuit; inputs: Signals; onSet: (next: Signals) => void }) {
  return (
    <table className={s.table}>
      <caption>Truth table. Choose a row to set the inputs.</caption>
      <thead><tr>{[...circuit.inputs, ...circuit.outputs].map((c) => <th key={c.label} scope="col">{c.label}</th>)}</tr></thead>
      <tbody>
        {truthTable(circuit).map((row) => {
          const here = circuit.inputs.every((i) => Boolean(inputs[i.id]) === row.inputs[i.id])
          const name = circuit.inputs.map((i) => `${i.label} ${Number(row.inputs[i.id])}`).join(', ')
          return (
            <tr key={name} data-here={here} onClick={() => onSet(row.inputs)}>
              {circuit.inputs.map((i, n) => (
                <td key={i.id}>{n === 0 ? <button type="button" aria-label={`Set ${name}`} aria-pressed={here}>{Number(row.inputs[i.id])}</button> : Number(row.inputs[i.id])}</td>
              ))}
              {circuit.outputs.map((o) => <td key={o.id} data-on={row.signals[o.id]}>{Number(row.signals[o.id])}</td>)}
            </tr>
          )
        })}
      </tbody>
    </table>
  )
}
