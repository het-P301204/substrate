import { lazy, Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Pause, Play, RotateCcw, StepForward, Undo2 } from 'lucide-react'
import { Expand, Loading } from '@/components/ui/blocks'
import { Button, Segmented } from '@/components/ui/controls'
import { BenchFrame, type BenchProps } from '../engine/Bench'
import { abi, address, assemble, DATA, decode, fields, hex, ops, power, shorthands, show, step, TOP, wordAt, type Riscv } from './riscv'
import b from '../engine/bench.module.css'
import c from '../cpu-simulator/cpu.module.css'
import s from './riscv.module.css'

const CodeEditor = lazy(() => import('../code-editor/CodeEditor'))
const job = (n: number) => (n === 0 ? 'always 0' : n === 1 ? 'way back' : n === 2 ? 'stack' : n === 3 || n === 4 ? 'reserved' : n >= 10 && n <= 17 ? (n < 12 ? 'argument, result' : 'argument') : n === 8 || n === 9 || (n >= 18 && n <= 27) ? 'saved' : 'temporary')
const letter = (n: number) => (n >= 32 && n < 127 ? String.fromCharCode(n) : '·')

/** The 32 bits of one instruction, cut into their fields. */
function Bits({ word, at }: { word: number; at: number }) {
  const [open, setOpen] = useState<string>(), parts = fields(word), told = parts.find((f) => f.name === open), d = decode(word)
  return (
    <div className={s.bits}>
      <div role="group" aria-label="Fields of the instruction">{parts.map((f) => <button key={f.name} type="button" aria-pressed={open === f.name} style={{ flexGrow: f.high - f.low + 1 }} onClick={() => setOpen(open === f.name ? undefined : f.name)}><small>{f.high}–{f.low}</small><code>{f.bits}</code><span>{f.name}</span></button>)}</div>
      <p role="status">{told ? <><strong>{told.name}:</strong> {told.means}.</> : d ? <><strong>{show(word, at)}:</strong> {d.op.does} Choose a field to see what it says.</> : null}</p>
    </div>
  )
}

/** Rows of 16 bytes, with the letters they could stand for. */
function Memory({ cpu, from, to, mark }: { cpu: Riscv; from: number; to: number; mark?: number }) {
  const m = cpu.last?.memory
  return <div className={s.memory} role="table" aria-label="Memory">{Array.from({ length: Math.ceil((to - from) / 8) }, (_, r) => { const at = from + r * 8, bytes = [...cpu.memory.slice(at, at + 8)]; return <div key={at} role="row" data-mark={mark !== undefined && mark >= at && mark < at + 8}><span role="rowheader">{hex(at, 4)}</span>{bytes.map((x, k) => <span key={k} role="cell" data-touched={m && at + k >= m.at && at + k < m.at + m.size ? (m.write ? 'write' : 'read') : undefined}>{hex(x, 2)}</span>)}<span role="cell" className={s.letters}>{bytes.map(letter).join('')}</span></div> })}</div>
}
/** The stack, a word in each row, with the newest at the top. */
function Stack({ cpu }: { cpu: Riscv }) {
  const sp = cpu.regs[2] >>> 0, m = cpu.last?.memory, lowest = Math.max(cpu.deepest, DATA), words = Math.min(300, Math.max(0, (TOP - lowest) >> 2))
  if (!words) return <p className={b.note}>Empty. The stack pointer sp stands at {address(TOP)}, just above the end of memory.</p>
  return <ol tabIndex={0} aria-label="Stack" className={`${b.scroll} ${s.stack}`}>{Array.from({ length: words }, (_, k) => { const at = lowest + 4 * k; return <li key={at} data-gone={at < sp} data-touched={m && m.at >= at && m.at < at + 4}><span>{hex(at, 4)}</span><code>{wordAt(cpu, at)}</code><em>{at === sp ? 'sp' : at < sp ? 'given back' : ''}</em></li> })}</ol>
}

export default function RiscvBench({ config, onChange, undo, redo, report, guide }: BenchProps<'riscv'>) {
  const built = useMemo(() => assemble(config.code), [config.code])
  const [cpu, setCpu] = useState<Riscv>(() => power(built)), [past, setPast] = useState<Riscv[]>([])
  const [running, setRunning] = useState(false), [fast, setFast] = useState<'slow' | 'fast'>('slow'), [base, setBase] = useState<'dec' | 'hex'>('dec'), [view, setView] = useState<'data' | 'stack'>('data')
  const [stops, setStops] = useState<number[]>([]), now = useRef(cpu)
  now.current = cpu
  const put = useCallback((next: Riscv) => { now.current = next; setCpu(next); report({ ...next, faults: built.faults.length, words: built.rows.length }) }, [report, built])
  // New text means a new program, from the beginning.
  const restart = useCallback(() => { setRunning(false); setPast([]); put(power(built)) }, [built, put])
  useEffect(restart, [restart])
  const rowAt = (at: number) => built.rows[at >> 2]
  // A mark beside a label or an empty line counts for the next instruction.
  const stopsAt = useMemo(() => new Set(stops.map((line) => built.rows.find((r) => r.line >= line)?.at)), [stops, built])
  const forward = () => { const was = now.current; setPast((old) => [...old.slice(-400), was]); put(step({ ...was, paused: false })) }
  useEffect(() => {
    if (!running) return
    const id = setInterval(() => {
      const from = now.current, kept: Riscv[] = []
      let x = from
      for (let n = fast === 'fast' ? 500 : 1; n > 0; n--) { if (fast === 'slow') kept.push(x); x = step({ ...x, paused: false }); if (x.halted || x.paused || stopsAt.has(x.pc)) { setRunning(false); break }
        // The steps of an experiment look at what happens on the way as well.
        if (fast === 'fast' && x.steps < 3000) report({ ...x, faults: built.faults.length, words: built.rows.length }) }
      if (fast === 'fast') kept.push(from)
      setPast((old) => [...old, ...kept].slice(-400)); put(x)
    }, fast === 'slow' ? 420 : 40)
    return () => clearInterval(id)
  }, [running, fast, put, stopsAt, built, report])

  const ready = !built.faults.length && built.rows.length > 0, next = rowAt(cpu.pc), fault = built.faults[0], last = cpu.last
  // Rows appear as far as the program has written, but not down to the stack.
  const touchedEnd = cpu.history.reduce((end, h) => (h.memory && h.memory.at >= DATA && h.memory.at < cpu.deepest ? Math.max(end, h.memory.at + h.memory.size) : end), 0)
  const number = (n: number) => (base === 'hex' ? hex(n) : String(n))
  return (
    <BenchFrame guide={guide} side={<>
      <section className={b.panel}>
        <div className={b.head}><h3>Registers</h3><Segmented label="Numbers" value={base} onChange={setBase} options={[{ value: 'dec', label: 'Decimal' }, { value: 'hex', label: 'Hex' }]} /></div>
        <dl className={s.registers}>{cpu.regs.map((r, n) => <div key={n} title={`x${n}, ${job(n)}`} data-wrote={last?.wrote === n} data-read={!!last?.reads.includes(n) && n > 0}><dt>{abi[n]}</dt><dd>{number(r)}</dd></div>)}</dl>
        <p className={b.note}>a: arguments and results. t: free to use. s: must be given back unchanged. sp: end of the stack. ra: the way back.</p>
      </section>
      <section className={b.panel}>
        <div className={b.head}><h3>Memory</h3><Segmented label="Part of memory" value={view} onChange={setView} options={[{ value: 'data', label: 'Data' }, { value: 'stack', label: 'Stack' }]} /></div>
        {view === 'data' ? <><div className={b.scroll} style={{ maxHeight: 260 }} tabIndex={0} role="region" aria-label="Data in memory"><Memory cpu={cpu} from={DATA} to={Math.max(DATA + 64, cpu.dataEnd, touchedEnd)} /></div><p className={b.note} style={{ marginTop: 8 }}>Bytes from {address(DATA)}, and the letters they could stand for.</p></> : <Stack cpu={cpu} />}
      </section>
      <section className={b.panel}>
        <h3>What it did</h3>
        {cpu.history.length ? <ol tabIndex={0} aria-label="Finished instructions" className={`${b.scroll} ${s.history}`}>{[...cpu.history].reverse().map((h, n) => <li key={cpu.steps - n}><code>{h.text}</code><em>{h.effect}</em></li>)}</ol> : <p className={b.note}>Every finished instruction is listed here.</p>}
      </section>
    </>}>
      <section className={c.stage}>
        <div className={c.bar}>
          <Button variant="primary" disabled={!ready || cpu.halted || running} onClick={forward}><StepForward size={17} strokeWidth={2} />Next instruction</Button>
          <Button variant="secondary" disabled={!past.length || running} onClick={() => { const before = past.at(-1)!; setPast(past.slice(0, -1)); put(before) }}><Undo2 size={16} strokeWidth={1.75} />Back</Button>
          <Button variant="quiet" disabled={!ready || cpu.halted} onClick={() => setRunning(!running)}>{running ? <><Pause size={17} strokeWidth={1.75} />Pause</> : <><Play size={17} strokeWidth={1.75} />Run</>}</Button>
          <Button variant="quiet" onClick={restart}><RotateCcw size={16} strokeWidth={1.75} />Reset</Button>
          <Segmented label="Pace" value={fast} onChange={setFast} options={[{ value: 'slow', label: 'Slowly' }, { value: 'fast', label: 'Full speed' }]} />
        </div>
        <div className={s.next}>
          {ready && next && !cpu.halted ? <><p className={b.note}>Next, at {address(cpu.pc)}: <code>{hex(next.word)}</code></p><Bits key={next.at} word={next.word} at={next.at} /></> : <p className={b.note}>{cpu.halted ? 'The program has ended.' : fault ? `Correct line ${fault.line} first.` : built.rows.length ? `There is no instruction at ${address(cpu.pc)}.` : 'Write a program first.'}</p>}
        </div>
        <p className={c.says} data-state={cpu.fault ? 'bad' : cpu.halted ? 'ok' : undefined} role="status" style={{ minHeight: '3.6em' }}>{cpu.fault ?? (cpu.exit !== undefined ? `The program ended after ${cpu.steps} instructions and reported ${cpu.exit}.${cpu.exit === 0 ? ' Zero means that all went well.' : ''}` : last ? <>Just done: <code>{last.text}</code>, {last.effect}.</> : 'Nothing has run yet. Every press carries out one instruction.')}</p>
      </section>
      <section className={b.code} aria-label="Program" style={{ height: 'clamp(340px, 52vh, 560px)' }}>
        <div><h3 style={{ fontSize: '1rem', fontWeight: 600 }}>Program</h3><span className={b.state}>{built.rows.length} {built.rows.length === 1 ? 'instruction' : 'instructions'}, {built.data.length} bytes of data</span><span className={b.row} style={{ marginLeft: 'auto' }}><button type="button" className="link small" disabled={!undo} onClick={undo}>Undo</button><button type="button" className="link small" disabled={!redo} onClick={redo}>Redo</button></span></div>
        <Suspense fallback={<Loading label="Opening the editor" />}><CodeEditor value={config.code} onChange={(code) => onChange({ code }, 'code')} language="riscv" label="Assembly program" line={ready && !cpu.halted ? next?.line : undefined} fault={fault?.line} stops={stops} onStop={(n) => setStops((old) => (old.includes(n) ? old.filter((x) => x !== n) : [...old, n]))} /></Suspense>
        <p className={b.message} data-ok={fault ? undefined : ''} role="status">{fault ? <><strong>Line {fault.line}.</strong> {fault.text}</> : 'Assembled without mistakes. Click beside a line number to pause there.'}</p>
      </section>
      <section className={b.panel}>
        <div className={b.head}><h3>Output</h3><span className={b.state}>{cpu.steps} {cpu.steps === 1 ? 'instruction' : 'instructions'}</span></div>
        <pre className={b.console} style={{ minHeight: 54 }} data-empty="What the program prints appears here.">{cpu.output}</pre>
      </section>
      <Expand title="The program as machine code">
        <p>Each instruction is a word of 32 bits. One line of assembly can become two of them.</p>
        <div className={b.scroll} tabIndex={0} role="region" aria-label="Machine code"><table className={b.table} style={{ marginTop: 12 }}><thead><tr><th scope="col">Address</th><th scope="col">Word</th><th scope="col">Instruction</th><th scope="col">Line</th></tr></thead><tbody>{built.rows.map((r) => <tr key={r.at} data-here={r.at === cpu.pc && !cpu.halted}><td>{hex(r.at, 4)}</td><td>{hex(r.word)}</td><td>{show(r.word, r.at)}</td><td>{r.first ? r.line : ''}</td></tr>)}</tbody></table></div>
      </Expand>
      <Expand title="All instructions, shorthands and system calls">
        <p>These are the real names and meanings of RISC-V, for a processor with 32 bits. A program written here also assembles with ordinary tools.</p>
        <table className={b.table} style={{ marginTop: 12 }}><thead><tr><th scope="col">Name</th><th scope="col">Form</th><th scope="col">What it does</th></tr></thead><tbody>{ops.map((o) => <tr key={o.name}><td>{o.name}</td><td>{o.format}</td><td style={{ fontFamily: 'var(--font-ui)' }}>{o.does}</td></tr>)}</tbody></table>
        <p style={{ marginTop: 16 }}>Shorthands, which the assembler replaces:</p>
        <table className={b.table}><tbody>{shorthands.map(([w, x]) => <tr key={w}><td>{w}</td><td style={{ fontFamily: 'var(--font-ui)' }}>{x}</td></tr>)}</tbody></table>
        <p style={{ marginTop: 16 }}>System calls. Put the number into a7, and then write ecall. Calls 64 and 93 have the numbers they have in Linux. Calls 1 and 11 exist only on this bench.</p>
        <table className={b.table}><tbody>{[['1', 'print the number in a0'], ['11', 'print the character in a0'], ['64', 'write a2 bytes from address a1 to the screen, with 1 in a0'], ['93', 'end the program, with a result in a0']].map(([n, x]) => <tr key={n}><td>{n}</td><td style={{ fontFamily: 'var(--font-ui)' }}>{x}</td></tr>)}</tbody></table>
      </Expand>
    </BenchFrame>
  )
}
