import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Power } from 'lucide-react'
import { useFrameLoop } from '@/lib/hooks'
import { si } from '@/lib/units'
import { Button } from '@/components/ui/controls'
import { Circuit, type CircuitReading, type Meter } from '../circuit-simulator/circuit'
import { BenchFrame, Problems, type BenchProps } from '../engine/Bench'
import { BoardEditor, createLive, type Live, type WireLook } from '../engine/BoardEditor'
import { Inspector } from '../engine/Inspector'
import type { Board, End, Item, Kinds, Settings } from '../engine/types'
import { Multimeter } from '../instruments/Multimeter'
import { Oscilloscope } from '../instruments/Oscilloscope'
import { Recorder, SQUARES, type ScopeReading, type ScopeSetup } from '../instruments/scope'
import { measure, type Sample } from '../instruments/waveforms'
import { circuitKinds } from './parts'
import { circuitSymbols } from './symbols'
import s from '../engine/bench.module.css'

/** Current as a speed: 10 µA barely creeps, 100 mA races. */
export const flowOf = (amps: number) => (Math.abs(amps) < 2e-6 ? 0 : Math.sign(amps) * Math.max(0.06, Math.min(1, (Math.log10(Math.abs(amps)) + 5) / 4)))
export const wireLooks = (wires: Record<string, number>): Record<string, WireLook> => Object.fromEntries(Object.entries(wires).map(([id, amps]) => [id, { flow: flowOf(amps), title: si(Math.abs(amps) < 1e-9 ? 0 : Math.abs(amps), 'A') }]))
export const endsOf = (board: Board, kinds: Kinds): [End, string][] => board.items.flatMap((i) => kinds[i.kind].pins.map((p): [End, string] => [`${i.id}.${p.id}`, kinds[i.kind].pins.length === 1 ? i.id : `${i.id}, ${p.name}`]))
export const captionOf = (item: Item, set: Settings) => {
  switch (item.kind) {
    case 'battery': return si(set.volts as number, 'V')
    case 'supply': return `${si(set.limit as number, 'A')} at most`
    case 'ac': return si(set.hertz as number, 'Hz')
    case 'resistor': case 'pot': case 'lamp': return si(set.ohms as number, 'Ω')
    case 'capacitor': return si(set.farads as number, 'F')
    case 'inductor': return si(set.henries as number, 'H')
  }
}
export const factsOf = (r: CircuitReading | undefined, id: string): [string, string][] | undefined => { const p = r?.parts[id]; return p && [['Voltage', si(tidy(p.v), 'V')], ['Current', si(tidy(p.i), 'A')], [p.p < -1e-6 ? 'Power it supplies' : 'Power it takes', si(tidy(Math.abs(p.p)), 'W')]] }
const tidy = (n: number) => (Math.abs(n) < 1e-7 ? 0 : n)
const STEPS_A_FRAME = 400

export default function CircuitBench({ config, onChange, undo, redo, report, palette, guide }: BenchProps<'circuit'>) {
  const { board } = config
  const meter: Meter = config.meter ?? { mode: 'volts' }
  const scope: ScopeSetup = config.scope ?? { time: 1e-3, volts: [2, 2] }
  const [on, setOn] = useState(false)
  const [selected, select] = useState<string>()
  const [picking, setPicking] = useState<'red' | 'black' | 'one' | 'two'>()
  const [reading, setReading] = useState<CircuitReading & { scope?: ScopeReading }>()
  const [live] = useState(createLive)
  const circuit = useRef<Circuit>(null)
  circuit.current ??= new Circuit(board)
  const recorder = useRef(new Recorder())
  const probe = useRef<Sample[]>([])
  const shown = useRef(0)
  const [slow, setSlow] = useState(1)
  const moving = circuit.current.moving
  const showScope = !palette || palette.includes('ac') || palette.includes('capacitor') || moving || !!config.scope

  const show = useCallback((powered: boolean) => {
    const c = circuit.current!, r = c.read(powered)
    // A meter shows an average, since no eye could follow a thousand changes a second.
    if (powered && c.moving && r.meter?.value !== undefined && c.meter.mode !== 'beep' && c.meter.mode !== 'ohms') { const m = measure(probe.current); if (m) r.meter.value = c.meter.mode === 'ac' ? m.ac : m.mean }
    else if (c.meter.mode === 'ac' && r.meter?.value !== undefined) r.meter.value = 0
    const full = { ...r, scope: powered ? recorder.current.read(scopeNow.current) : undefined, meterMode: c.meter.mode }
    const marks: Live['marks'] = {}
    if (c.meter.red) marks[c.meter.red] = 'red'
    if (c.meter.black) marks[c.meter.black] = 'black'
    if (scopeNow.current.one) marks[scopeNow.current.one] = 'one'
    if (scopeNow.current.two) marks[scopeNow.current.two] = 'two'
    live.setState({ items: r.parts, wires: wireLooks(r.wires), marks }, true)
    setReading(full)
    report(full)
  }, [live, report])
  const was = useRef(false)
  const scopeNow = useRef(scope)
  scopeNow.current = scope

  // A change to the board, the meter or the power. Steady circuits need nothing more than this.
  useEffect(() => {
    const c = circuit.current!
    if (c.board !== board) c.edit(board)
    c.setMeter(meter)
    if (!on) { c.reset(); recorder.current.clear(); probe.current = []; c.settle(false) }
    else {
      // An ohmmeter may have charged a capacitor. Power-on begins with empty parts.
      if (!was.current) c.reset()
      if (!c.moving) c.settle()
    }
    was.current = on
    // A moving circuit shows itself with its next step, once the new wiring has been worked out.
    if (!on || !c.moving) show(on)
  }, [board, on, meter.mode, meter.red, meter.black, scope.one, scope.two, show])

  useFrameLoop((_, delta) => {
    const c = circuit.current!, { time, one, two } = scopeNow.current
    const span = time * SQUARES.across
    const dt = Math.min(span / 800, 1e-3, c.fastest ? 1 / (c.fastest * 120) : Infinity)
    const wanted = delta * Math.min(1, span / 0.7), steps = Math.max(1, Math.min(STEPS_A_FRAME, Math.round(wanted / dt)))
    for (let n = 0; n < steps; n++) {
      c.advance(dt)
      recorder.current.add(c.time, one ? c.volts(one) : 0, two ? c.volts(two) : 0, span * 2.2)
      if (c.meter.red && c.meter.black) probe.current.push({ t: c.time, v: c.meter.mode === 'amps' ? c.solution!.into['#meter']?.[0] ?? 0 : c.volts(c.meter.red) - c.volts(c.meter.black) })
    }
    if (probe.current.length > 3000) probe.current.splice(0, probe.current.length - 2400)
    const now = performance.now()
    if (now - shown.current > 90) { shown.current = now; setSlow(delta / (steps * dt)); show(true) }
  }, on && moving)

  const ends = useMemo(() => endsOf(board, circuitKinds), [board])
  const onPin = picking && ((end: End) => {
    if (picking === 'red' || picking === 'black') onChange({ ...config, meter: { ...meter, [picking]: end } }, 'meter')
    else onChange({ ...config, scope: { ...scope, [picking]: end } }, 'scope')
    setPicking(picking === 'red' && !meter.black ? 'black' : undefined)
  })
  return (
    <BenchFrame guide={guide} side={
      selected && board.items.some((i) => i.id === selected)
        ? <section className={s.panel}><Inspector board={board} id={selected} kinds={circuitKinds} facts={factsOf(reading, selected)} onChange={(b, key) => onChange({ ...config, board: b }, key)} /></section>
        : <section className={s.panel}><h3>The selected part</h3><p className={s.note}>Choose a part to change its value and read its voltage, current and power. Drag from one terminal to another to join them, or press one and then the other.</p></section>
    }>
      <BoardEditor board={board} onChange={(b, key) => onChange({ ...config, board: b }, key)} kinds={circuitKinds} draw={circuitSymbols} live={live} label="Circuit board" palette={palette} caption={captionOf} selected={selected} onSelect={select} onPin={onPin} undo={undo} redo={redo}>
        <Button variant={on ? 'secondary' : 'primary'} aria-pressed={on} onClick={() => setOn(!on)}><Power size={17} strokeWidth={2} />{on ? 'Switch off' : 'Switch on'}</Button>
        <span className={s.state} role="status">{on ? (moving ? `Running, ${si(reading?.time ?? 0, 's')}` : 'On') : 'The power is off'}</span>
      </BoardEditor>
      {reading && <Problems list={reading.problems} onPick={select} />}
      <div className={showScope ? s.stack : undefined}>
        {showScope && <Oscilloscope recorder={recorder.current} setup={scope} onChange={(x) => onChange({ ...config, scope: x }, 'scope')} reading={reading?.scope} ends={ends} picking={picking} onPick={setPicking} running={on} slow={slow} />}
        <Multimeter meter={meter} onChange={(m) => onChange({ ...config, meter: m }, 'meter')} reading={reading?.meter} ends={ends} picking={picking} onPick={setPicking} />
      </div>
    </BenchFrame>
  )
}
