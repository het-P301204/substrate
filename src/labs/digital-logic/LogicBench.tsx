import { useCallback, useEffect, useRef, useState } from 'react'
import { Pause, Play, RotateCcw, StepForward } from 'lucide-react'
import { useTokens } from '@/lib/hooks'
import { Canvas2D, type Draw } from '@/components/diagrams/Canvas2D'
import { Button } from '@/components/ui/controls'
import { BenchFrame, Problems, type BenchProps } from '../engine/Bench'
import { BoardEditor, createLive, type WireLook } from '../engine/BoardEditor'
import { setValue, wireId } from '../engine/board'
import { Inspector } from '../engine/Inspector'
import type { Board, Item } from '../engine/types'
import { Logic, type LogicReading } from './logic'
import { logicKinds } from './parts'
import { logicSymbols, type LogicLive } from './symbols'
import b from '../engine/board.module.css'
import s from '../engine/bench.module.css'

/** One row for each signal, one column for each beat. */
function Timing({ trace }: { trace: LogicReading['trace'] }) {
  const c = useTokens(['mint', 'text-2', 'line'])
  const row = 30, height = trace.names.length * row + 8
  const draw: Draw = (g, w) => {
    const left = 86, count = 32, step = (w - left - 8) / count
    g.font = '11px "IBM Plex Mono", monospace'
    trace.names.forEach((name, n) => {
      const low = n * row + 26, high = low - 16
      g.fillStyle = c['text-2']; g.fillText(name.replace(/\.(y|a)$/, '').replace('.', ' '), 4, low - 3)
      g.strokeStyle = c.line; g.lineWidth = 1; g.beginPath(); g.moveTo(left, low + 3); g.lineTo(w - 8, low + 3); g.stroke()
      g.strokeStyle = c.mint; g.lineWidth = 2; g.beginPath()
      trace.rows.slice(-count).forEach((r, k) => { const y = r[n] ? high : low; if (k) g.lineTo(left + k * step, y); else g.moveTo(left, y); g.lineTo(left + (k + 1) * step, y) })
      g.stroke()
    })
  }
  return <Canvas2D draw={draw} style={{ width: '100%', height, display: 'block' }} role="img" aria-label={`Signals over time. Now: ${trace.names.map((n, i) => `${n} is ${Number(trace.rows.at(-1)?.[i])}`).join(', ')}`} />
}

const sameParts = (a: Board, z: Board) => a.wires === z.wires && a.items.length === z.items.length && a.items.every((i, n) => i.id === z.items[n].id && i.kind === z.items[n].kind)

export default function LogicBench({ config, onChange, undo, redo, report, palette, guide }: BenchProps<'logic'>) {
  const { board } = config
  const [selected, select] = useState<string>()
  const [running, setRunning] = useState(false)
  const [pace, setPace] = useState(2)
  const [live] = useState(createLive)
  const [reading, setReading] = useState<LogicReading>()
  const logic = useRef<Logic>(null)
  logic.current ??= new Logic(board)
  const clocked = board.items.some((i) => i.kind === 'clock')

  const show = useCallback(() => {
    const l = logic.current!, r = l.read()
    const items: Record<string, LogicLive> = {}
    for (const i of l.board.items) items[i.id] = { pins: Object.fromEntries(logicKinds[i.kind].pins.map((p) => [p.id, !!r.at[`${i.id}.${p.id}`]])), state: r.state[i.id] ?? 0 }
    const wires: Record<string, WireLook> = Object.fromEntries(l.board.wires.map((w) => { const on = w.some((e) => r.at[e]); return [wireId(w), { on, tone: on ? 'mint' : undefined, title: on ? '1' : '0' }] }))
    live.setState({ items, wires }, true)
    setReading(r)
    report(r)
  }, [live, report])
  useEffect(() => {
    const l = logic.current!
    // Flipping a switch is an event in the running circuit. Moving or joining parts builds a new one.
    if (l.board !== board) { if (sameParts(l.board, board)) l.flip(board); else l.edit(board) }
    show()
  }, [board, show])
  useEffect(() => { if (!running) return; const id = setInterval(() => { logic.current!.step(); show() }, 500 / pace); return () => clearInterval(id) }, [running, pace, show])
  useEffect(() => { if (!clocked) setRunning(false) }, [clocked])

  const ins = board.items.filter((i) => i.kind === 'in'), outs = board.items.filter((i) => i.kind === 'out')
  const row = (inputs: boolean[]) => { let next = board; ins.forEach((i, n) => { next = setValue(next, i.id, 'on', inputs[n]) }); onChange({ board: next }, 'row') }
  const now = ins.map((i: Item) => Boolean(i.set?.on))
  return (
    <BenchFrame guide={guide} side={<>
      <section className={s.panel}>{selected && board.items.some((i) => i.id === selected)
        ? <><Inspector board={board} id={selected} kinds={logicKinds} onChange={(x, key) => onChange({ board: x }, key)} facts={logicKinds[board.items.find((i) => i.id === selected)!.kind].pins.map((p) => [p.name, reading?.at[`${selected}.${p.id}`] ? '1' : '0'])} /><p className={b.about} style={{ marginTop: 12 }}>{logicKinds[board.items.find((i) => i.id === selected)!.kind].rule}</p></>
        : <><h3>The selected part</h3><p className={s.note}>Choose a part to read the value at each of its terminals. Click an input switch to flip it.</p></>}</section>
      {reading?.table && (
        <section className={s.panel}>
          <h3>Truth table</h3>
          <div className={s.scroll} tabIndex={0} role="region" aria-label="Truth table"><table className={s.table}><thead><tr>{[...ins, ...outs].map((i) => <th key={i.id} scope="col">{i.id}</th>)}</tr></thead><tbody>
            {reading.table.map((r) => { const here = r.inputs.every((v, n) => v === now[n]); return <tr key={r.inputs.map(Number).join('')} data-here={here} style={{ cursor: 'pointer' }} onClick={() => row(r.inputs)}>{r.inputs.map((v, n) => <td key={n}>{n === 0 ? <button type="button" aria-label={`Set the inputs to ${r.inputs.map(Number).join(' ')}`} aria-pressed={here}>{Number(v)}</button> : Number(v)}</td>)}{r.outputs.map((v, n) => <td key={`o${n}`} data-on={v}>{Number(v)}</td>)}</tr> })}
          </tbody></table></div>
        </section>
      )}
    </>}>
      <BoardEditor board={board} onChange={(x, key) => onChange({ board: x }, key)} kinds={logicKinds} draw={logicSymbols} live={live} label="Logic circuit" palette={palette} selected={selected} onSelect={select} undo={undo} redo={redo} tall>
        {clocked ? <>
          <Button variant={running ? 'secondary' : 'primary'} onClick={() => setRunning(!running)}>{running ? <><Pause size={17} strokeWidth={2} />Pause</> : <><Play size={17} strokeWidth={2} />Run the clock</>}</Button>
          <Button variant="quiet" disabled={running} onClick={() => { logic.current!.step(); show() }}><StepForward size={17} strokeWidth={1.75} />Half a beat</Button>
          <Button variant="quiet" onClick={() => { setRunning(false); logic.current!.reset(); show() }}><RotateCcw size={16} strokeWidth={1.75} />Clear memory</Button>
          <label className={s.row}><span className={s.state}>Beats each second</span><select className={s.select} style={{ width: 70 }} value={pace} onChange={(e) => setPace(Number(e.target.value))}>{[1, 2, 4, 8].map((n) => <option key={n}>{n}</option>)}</select></label>
          <span className={s.state} role="status">{reading?.ticks ?? 0} beats</span>
        </> : <span className={s.state}>Signals settle at once. Add a clock for parts that remember.</span>}
      </BoardEditor>
      {reading && <Problems list={reading.problems} onPick={select} />}
      {reading && clocked && reading.trace.names.length > 0 && <section className={s.panel}><h3>Signals over time</h3><Timing trace={reading.trace} /></section>}
    </BenchFrame>
  )
}
