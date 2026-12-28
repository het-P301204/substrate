import { lazy, Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Pause, Play, RotateCcw, SkipForward, StepForward } from 'lucide-react'
import { Expand, Loading } from '@/components/ui/blocks'
import { Button, Segmented } from '@/components/ui/controls'
import { BenchFrame, type BenchProps } from '../engine/Bench'
import { assemble, cell, CELLS, encode, hex, instruction, ops, power, show, signed, step, type Cpu, type Unit } from './cpu'
import b from '../engine/bench.module.css'
import s from './cpu.module.css'

const CodeEditor = lazy(() => import('../code-editor/CodeEditor'))

/** The parts of the processor, joined by its two buses. What the last step used is lit. */
function Drawing({ cpu }: { cpu: Cpu }) {
  const on = (u: Unit) => cpu.active.includes(u)
  const unit = (id: Unit, x: number, y: number, w: number, h: number, name: string, value: string) => <g className={s.unit} data-on={on(id)}><rect x={x} y={y} width={w} height={h} rx="7" /><text x={x + 12} y={y + 21} className={s.name}>{name}</text><text x={x + 12} y={y + 45} className={s.value}>{value}</text></g>
  const address = on('address-bus'), data = on('data-bus')
  const flags = `Z ${Number(cpu.flags.zero)}  N ${Number(cpu.flags.negative)}  C ${Number(cpu.flags.carry)}`
  return (
    <svg viewBox="0 0 660 356" className={`art ${s.drawing}`} role="img" aria-label={`The processor. ${cpu.says}`}>
      <g className={s.bus} data-on={address}><path d="M14 40H646" /><text x="18" y="29">address bus</text><text x="642" y="29" textAnchor="end" className={s.carried}>{address && cpu.bus.address !== undefined ? cell(cpu.bus.address) : ''}</text></g>
      <g className={s.bus} data-on={data}><path d="M14 322H646" /><text x="18" y="342">data bus</text><text x="642" y="342" textAnchor="end" className={s.carried}>{data && cpu.bus.data !== undefined ? `${hex(cpu.bus.data)}${cpu.bus.write ? ' into memory' : ' from memory'}` : ''}</text></g>
      <g className={s.link}>
        <path d="M80 72V40" data-on={address && on('pc')} /><path d="M270 72V40" data-on={address && on('registers')} /><path d="M578 72V40" data-on={address} />
        <path d="M80 286V322" data-on={data && on('ir')} /><path d="M270 238V322" data-on={data && on('registers')} /><path d="M578 290V322" data-on={data} />
        <path d="M80 224V196" data-on={on('ir') && on('control')} /><path d="M146 160H180" data-on={on('control') && on('registers')} /><path d="M80 140V128" data-on={on('control') && on('pc')} />
        <path d="M340 150H374" data-on={on('registers') && on('alu')} />
      </g>
      {unit('pc', 14, 72, 132, 56, 'Program counter', cell(cpu.pc))}
      {unit('control', 14, 140, 132, 56, 'Control unit', cpu.halted ? 'halted' : `next: ${cpu.next}`)}
      {unit('ir', 14, 224, 132, 62, 'Instruction', cpu.cycles ? show(cpu.ir).slice(0, 15) : 'empty')}
      <g className={s.unit} data-on={on('registers')}>
        <rect x="180" y="72" width="160" height="166" rx="7" /><text x="192" y="93" className={s.name}>Registers</text>
        {cpu.registers.map((r, n) => <g key={n}>{cpu.touched.register === n && <rect x="188" y={104 + n * 32} width="144" height="27" rx="4" className={s.touched} />}<text x="198" y={123 + n * 32}>R{n}</text><text x="322" y={123 + n * 32} textAnchor="end" className={s.value}>{signed(r)}</text></g>)}
      </g>
      {unit('alu', 374, 98, 116, 62, 'ALU', on('alu') ? (cpu.history.at(-1)?.effect ?? '').replace(/^R\d = /, '= ') : 'idle')}
      <g className={s.unit} data-on={on('alu')}><rect x="374" y="176" width="116" height="46" rx="7" /><text x="386" y="193" className={s.name}>Flags</text><text x="386" y="212" style={{ fontSize: 12, whiteSpace: 'pre' }}>{flags}</text></g>
      {unit('output', 374, 238, 116, 52, 'Output', cpu.output.length ? String(cpu.output.at(-1)) : '–')}
      <g className={s.unit} data-on={on('memory')}>
        <rect x="514" y="72" width="132" height="218" rx="7" /><text x="526" y="93" className={s.name}>Memory</text>
        {Array.from({ length: 6 }, (_, k) => { const from = Math.max(0, Math.min(CELLS - 6, (cpu.touched.cell ?? cpu.at) - 2)), n = from + k; return <g key={k}>{cpu.touched.cell === n && <rect x="520" y={102 + k * 30} width="120" height="25" rx="4" className={s.touched} />}<text x="528" y={119 + k * 30} opacity="0.7">{cell(n)}</text><text x="634" y={119 + k * 30} textAnchor="end" className={s.value}>{hex(cpu.memory[n])}</text></g> })}
      </g>
    </svg>
  )
}

export default function CpuBench({ config, onChange, undo, redo, report, guide }: BenchProps<'cpu'>) {
  const built = useMemo(() => assemble(config.code), [config.code])
  const [cpu, setCpu] = useState<Cpu>(() => power(built.words))
  const [running, setRunning] = useState(false)
  const [pace, setPace] = useState<'slow' | 'fast' | 'flat'>('slow')
  const [stops, setStops] = useState<number[]>([])
  const now = useRef(cpu)
  now.current = cpu

  const put = useCallback((next: Cpu) => { now.current = next; setCpu(next); report({ ...next, faults: built.faults.length, words: built.words.length }) }, [report, built])
  // New text means a new program, from the beginning.
  useEffect(() => { setRunning(false); put(power(built.words)) }, [built, put])
  const lineAt = (at: number) => built.lines[at]
  const stopped = (c: Cpu) => c.next === 'fetch' && stops.includes(lineAt(c.pc))
  useEffect(() => {
    if (!running) return
    const id = setInterval(() => {
      let c = now.current
      for (let n = pace === 'flat' ? 200 : 1; n > 0; n--) { c = pace === 'slow' ? step(c) : instruction(c); if (c.halted || stopped(c)) { setRunning(false); break } }
      put(c)
    }, pace === 'slow' ? 700 : pace === 'fast' ? 120 : 30)
    return () => clearInterval(id)
  }, [running, pace, put, stops])

  const ready = !built.faults.length && built.words.length > 0
  const line = cpu.cycles && !cpu.halted ? lineAt(cpu.next === 'fetch' ? cpu.pc : cpu.at) : undefined
  const fault = built.faults[0]
  return (
    <BenchFrame guide={guide} side={<>
      <section className={b.panel}>
        <h3>Memory</h3>
        <p className={b.note}>64 cells. Program first, then its data. Cell numbers run from left to right.</p>
        <div className={s.grid} role="table" aria-label="Memory">
          {Array.from({ length: CELLS / 4 }, (_, r) => <div key={r} role="row"><span role="rowheader">{cell(r * 4)}</span>{cpu.memory.slice(r * 4, r * 4 + 4).map((w, k) => { const n = r * 4 + k; return <span key={n} role="cell" title={`Cell ${cell(n)}: ${signed(w)}${n < built.words.length ? `, or “${show(w)}”` : ''}`} data-now={cpu.cycles > 0 && n === cpu.at} data-touched={cpu.touched.cell === n} data-used={n < built.words.length}>{hex(w)}</span> })}</div>)}
        </div>
      </section>
      <section className={b.panel}>
        <h3>What it did</h3>
        {cpu.history.length ? <ol tabIndex={0} aria-label="Finished instructions" className={`${b.scroll} ${s.history}`} style={{ maxHeight: 220 }}>{[...cpu.history].reverse().map((h, n) => <li key={cpu.history.length - n}><span>{cell(h.at)}</span><code>{h.text}</code><em>{h.effect}</em></li>)}</ol> : <p className={b.note}>Every finished instruction is listed here.</p>}
      </section>
    </>}>
      <section className={s.stage}>
        <div className={s.bar}>
          <Button variant="primary" disabled={!ready || cpu.halted || running} onClick={() => put(step(cpu))}><StepForward size={17} strokeWidth={2} />One stage</Button>
          <Button variant="secondary" disabled={!ready || cpu.halted || running} onClick={() => put(instruction(cpu))}><SkipForward size={17} strokeWidth={1.75} />One instruction</Button>
          <Button variant="quiet" disabled={!ready || cpu.halted} onClick={() => setRunning(!running)}>{running ? <><Pause size={17} strokeWidth={1.75} />Pause</> : <><Play size={17} strokeWidth={1.75} />Run</>}</Button>
          <Button variant="quiet" onClick={() => { setRunning(false); put(power(built.words)) }}><RotateCcw size={16} strokeWidth={1.75} />Reset</Button>
          <Segmented label="Pace" value={pace} onChange={setPace} options={[{ value: 'slow', label: 'By stage' }, { value: 'fast', label: 'Faster' }, { value: 'flat', label: 'Full speed' }]} />
        </div>
        <Drawing cpu={cpu} />
        <p className={s.says} data-state={cpu.fault ? 'bad' : cpu.halted ? 'ok' : undefined} role="status">{cpu.fault ?? cpu.says}</p>
      </section>
      <section className={b.code} aria-label="Program">
        <div><h3 style={{ fontSize: '1rem', fontWeight: 600 }}>Program</h3><span className={b.state}>{built.words.length} of {CELLS} cells</span><span className={b.row} style={{ marginLeft: 'auto' }}><button type="button" className="link small" disabled={!undo} onClick={undo}>Undo</button><button type="button" className="link small" disabled={!redo} onClick={redo}>Redo</button></span></div>
        <Suspense fallback={<Loading label="Opening the editor" />}><CodeEditor value={config.code} onChange={(code) => onChange({ code }, 'code')} language="assembly" label="Program for the processor" line={line} fault={fault?.line} stops={stops} onStop={(n) => setStops((old) => (old.includes(n) ? old.filter((x) => x !== n) : [...old, n]))} /></Suspense>
        <p className={b.message} data-ok={fault ? undefined : ''} role="status">{fault ? <><strong>Line {fault.line}.</strong> {fault.text}</> : 'Assembled without mistakes. Click beside a line number to pause there.'}</p>
      </section>
      <section className={b.panel}>
        <div className={b.head}><h3>Output</h3><span className={b.state}>{cpu.instructions} instructions in {cpu.cycles} stages</span></div>
        <pre className={b.console} style={{ minHeight: 54 }} data-empty="Numbers printed with OUT appear here.">{cpu.output.join('  ')}</pre>
      </section>
      <Expand title="The instruction set of S16">
        <p>Every instruction fits in one cell of 16 bits: five say what to do, three name a register, and eight hold a number, a cell or a second register. Registers and cells hold 16 bits. Read as signed numbers, that is −32,768 to 32,767. A name followed by a colon is a label for the cell that comes next.</p>
        <table className={b.table} style={{ marginTop: 12 }}><thead><tr><th scope="col">Written as</th><th scope="col">Bits</th><th scope="col">What it does</th></tr></thead><tbody>{ops.map((o) => <tr key={o.code}><td>{show(encode(o.code, 1, o.form === 'reg,value' ? 5 : o.form.includes('address') ? 20 : o.form.includes(',') ? 2 : 0))}</td><td>{o.code.toString(2).padStart(5, '0')}</td><td style={{ fontFamily: 'var(--font-ui)' }}>{o.does}</td></tr>)}<tr><td>DATA 25</td><td>–</td><td style={{ fontFamily: 'var(--font-ui)' }}>Not an instruction. It puts a number into this cell before the program starts.</td></tr></tbody></table>
      </Expand>
    </BenchFrame>
  )
}
