import { lazy, Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Pause, Play, RotateCcw, StepForward } from 'lucide-react'
import { useFrameLoop } from '@/lib/hooks'
import { si } from '@/lib/units'
import { Loading } from '@/components/ui/blocks'
import { Button } from '@/components/ui/controls'
import { captionOf, endsOf, factsOf, wireLooks } from '../electronics/CircuitBench'
import { BenchFrame, Problems, type BenchProps } from '../engine/Bench'
import { BoardEditor, createLive } from '../engine/BoardEditor'
import { Inspector } from '../engine/Inspector'
import type { End, Item, Settings } from '../engine/types'
import { PinSelect } from '../instruments/Multimeter'
import { Micro, type MicroReading } from './micro'
import { boards, microKinds } from './parts'
import { microSymbols, type MicroLive } from './symbols'
import s from '../engine/bench.module.css'

const CodeEditor = lazy(() => import('../code-editor/CodeEditor'))
const caption = (item: Item, set: Settings) => captionOf(item, set) ?? (item.kind === 'ldr' ? si(set.lux as number, 'lx') : undefined)
const modeName = { in: 'input', up: 'input with pull-up', out: 'output' }

/** Everything the drawing of each part needs. */
function looks(r: MicroReading, items: Item[]): Record<string, MicroLive> {
  return Object.fromEntries(items.map((i) => [i.id, { ...(r.parts[i.id] ?? { v: 0, i: 0, p: 0 }), gpio: i.kind in boards ? r.gpio : undefined, angle: r.servos[i.id], speed: r.speeds[i.id], hertz: r.buzzers[i.id], lines: r.screens[i.id] }]))
}

export default function MicroBench({ config, onChange, undo, redo, report, palette, guide }: BenchProps<'micro'>) {
  const { board, code } = config
  const [state, setState] = useState<'idle' | 'running' | 'paused'>('idle')
  const [ranWith, setRanWith] = useState(code)
  const [stops, setStops] = useState<number[]>([])
  const [selected, select] = useState<string>()
  const [picking, setPicking] = useState(false)
  const [probe, setProbe] = useState<End>()
  const [live] = useState(createLive)
  const [reading, setReading] = useState<MicroReading>()
  const micro = useRef<Micro>(null)
  micro.current ??= new Micro(board, code)
  const stopsNow = useRef(stops)
  stopsNow.current = stops
  const shown = useRef(0)
  const log = useRef<HTMLPreElement>(null)

  const show = useCallback((running: boolean) => {
    const r = micro.current!.read()
    live.setState({ items: looks(r, boardNow.current.items), wires: wireLooks(r.wires), marks: probeNow.current ? { [probeNow.current]: 'red' } : {} }, true)
    setReading(r)
    report({ ...r, running })
  }, [live, report])
  const boardNow = useRef(board)
  boardNow.current = board
  const probeNow = useRef(probe)
  probeNow.current = probe

  // Before the program starts, the text is compiled on every change, so that mistakes show up while typing.
  useEffect(() => { if (state === 'idle') { micro.current = new Micro(board, code); show(false) } }, [code, state])
  useEffect(() => {
    // Another board, or none, means that the program has to start afresh.
    if (micro.current!.main?.id !== board.items.find((i) => i.kind in boards)?.id) { micro.current = new Micro(board, code); setState('idle') } else micro.current!.edit(board)
    show(state === 'running')
  }, [board, probe, show])

  const start = () => { micro.current = new Micro(board, code); setRanWith(code); setState('running') }
  const step = () => { if (state === 'idle') { micro.current = new Micro(board, code); setRanWith(code) } setState('paused'); micro.current!.stepLine(); show(false) }
  const reset = () => { setState('idle') }
  useFrameLoop((_, delta) => {
    const m = micro.current!
    const hit = m.advance(delta, (line) => stopsNow.current.includes(line), 11)
    const now = performance.now()
    if (hit) { setState('paused'); show(false) }
    else if (now - shown.current > 70) { shown.current = now; show(true); if (m.read().fault) setState('paused') }
  }, state === 'running')
  useEffect(() => { const el = log.current; if (el && el.scrollHeight - el.scrollTop - el.clientHeight < 120) el.scrollTop = el.scrollHeight }, [reading?.serial])

  const fault = state === 'idle' || code === ranWith ? reading?.fault : undefined
  const ends = useMemo(() => endsOf(board, microKinds), [board])
  const spec = boards[board.items.find((i) => i.kind in boards)?.kind ?? 'uno']
  const chosen = board.items.find((i) => i.id === selected)
  return (
    <BenchFrame guide={guide} side={<>
      {chosen
        ? <section className={s.panel}><Inspector board={board} id={chosen.id} kinds={microKinds} facts={chosen.kind in boards ? undefined : factsOf(reading, chosen.id)} onChange={(b, key) => onChange({ ...config, board: b }, key)} /></section>
        : null}
      <section className={s.panel}>
        <div className={s.head}><h3>Serial monitor</h3><button type="button" className="link small" onClick={() => { micro.current!.serial = ''; show(state === 'running') }}>Clear</button></div>
        <pre ref={log} className={s.console} data-empty="What the program prints appears here." tabIndex={0} role="log" aria-live="off" aria-label="Serial monitor">{reading?.serial}</pre>
        <form className={s.row} style={{ marginTop: 8, flexWrap: 'nowrap' }} onSubmit={(e) => { e.preventDefault(); const field = e.currentTarget.elements.namedItem('text') as HTMLInputElement; micro.current!.heard += `${field.value}\n`; field.value = '' }}><input name="text" className={s.input} aria-label="Send to the board" placeholder="Send to the board" maxLength={80} /><button type="submit" className={s.pick}>Send</button></form>
      </section>
      <section className={s.panel}>
        <h3>Pins and variables</h3>
        {reading && Object.keys(reading.gpio).length > 0
          ? <table className={s.table}><thead><tr><th scope="col">Pin</th><th scope="col">Used as</th><th scope="col">Volts</th></tr></thead><tbody>{Object.entries(reading.gpio).map(([n, p]) => <tr key={n}><td>{spec.volts === 5 && Number(n) > 13 ? `A${Number(n) - 14}` : n}</td><td style={{ fontFamily: 'var(--font-ui)' }}>{modeName[p.mode]}{p.hertz ? `, ${p.hertz} Hz` : p.mode === 'out' && p.duty > 0 && p.duty < 1 ? `, PWM ${Math.round(p.duty * 100)}%` : ''}</td><td data-on={p.volts > spec.volts / 2}>{(Math.abs(p.volts) < 0.005 ? 0 : p.volts).toFixed(2)}</td></tr>)}</tbody></table>
          : <p className={s.note}>Pins appear here once the program uses them.</p>}
        {reading && reading.seen.length > 0 && <dl className={s.variables} style={{ marginTop: 12 }}>{reading.seen.slice(0, 14).map((v) => <div key={v.name} style={{ display: 'contents' }}><dt>{v.name}</dt><dd>{Array.isArray(v.value) ? `{${v.value.slice(0, 8).join(', ')}${v.value.length > 8 ? ', …' : ''}}` : v.type === 'float' ? Number(v.value).toFixed(3) : v.type === 'bool' ? (v.value ? 'true' : 'false') : String(v.value)}</dd></div>)}</dl>}
      </section>
      <section className={s.panel}>
        <h3>Voltage at one point</h3>
        <div className={s.probe} style={{ '--probe': 'var(--rose)', marginTop: 10 } as React.CSSProperties}><i aria-hidden /><PinSelect label="Probe" value={probe} ends={ends} onChange={setProbe} /><button type="button" className={s.pick} aria-pressed={picking} onClick={() => setPicking(!picking)}>{picking ? 'Choose' : 'Place'}</button></div>
        {probe && <output className={s.display} style={{ display: 'block', marginTop: 10 }}>{si(Math.abs(reading?.pins[probe] ?? 0) < 1e-4 ? 0 : reading!.pins[probe], 'V')}<small>average, measured from GND</small></output>}
      </section>
    </>}>
      <BoardEditor board={board} onChange={(b, key) => onChange({ ...config, board: b }, key)} kinds={microKinds} draw={microSymbols} live={live} label="Microcontroller board" palette={palette} caption={caption} selected={selected} onSelect={select} undo={undo} redo={redo} onPin={picking ? (end) => { setProbe(end); setPicking(false) } : undefined}>
        {state === 'running'
          ? <Button onClick={() => { setState('paused'); show(false) }}><Pause size={17} strokeWidth={2} />Pause</Button>
          : <Button variant="primary" disabled={!!fault} onClick={() => (state === 'paused' && !reading?.fault ? setState('running') : start())}><Play size={17} strokeWidth={2} />{state === 'paused' ? 'Go on' : 'Run'}</Button>}
        <Button variant="quiet" disabled={state === 'running' || !!fault} onClick={step}><StepForward size={17} strokeWidth={1.75} />One line</Button>
        <Button variant="quiet" disabled={state === 'idle'} onClick={reset}><RotateCcw size={16} strokeWidth={1.75} />Reset</Button>
        <span className={s.state} role="status">{state === 'idle' ? 'Not running' : `${((reading?.millis ?? 0) / 1000).toFixed(1)} s${state === 'paused' ? ', paused' : ''}`}</span>
      </BoardEditor>
      {reading && <Problems list={reading.problems} onPick={select} />}
      <section className={s.code} aria-label="Program">
        <div><h3 style={{ fontSize: '1rem', fontWeight: 600 }}>Program</h3>{state !== 'idle' && code !== ranWith && <><span className={s.state}>Changed since it started.</span><button type="button" className="link small" onClick={start}>Run the new version</button></>}<span className={s.state} style={{ marginLeft: 'auto' }}>Click beside a line number, or press F9, to pause there</span></div>
        <Suspense fallback={<Loading label="Opening the editor" />}><CodeEditor value={code} onChange={(text) => onChange({ ...config, code: text }, 'code')} language="arduino" label="Program for the board" line={state === 'paused' && code === ranWith && !reading?.fault ? reading?.line : undefined} fault={fault?.line} stops={stops} onStop={(line) => setStops((old) => (old.includes(line) ? old.filter((x) => x !== line) : [...old, line]))} /></Suspense>
        <p className={s.message} data-ok={fault ? undefined : ''} role="status">{fault ? <><strong>Line {fault.line}.</strong> {fault.text}</> : state === 'paused' ? `Paused before line ${reading?.line}.` : 'No mistakes found.'}</p>
      </section>
    </BenchFrame>
  )
}
