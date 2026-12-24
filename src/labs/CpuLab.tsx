import { useEffect, useState } from 'react'
import { Pause, Play, RotateCcw, StepForward } from 'lucide-react'
import { format, initialCpu, program, step, type Unit } from '@/lib/cpu'
import { Figure } from '@/components/ui/blocks'
import { Button } from '@/components/ui/controls'
import s from './labs.module.css'

const units: Record<Exclude<Unit, 'memory' | 'registers'>, { x: number; y: number; w: number; h: number; title: string }> = {
  pc: { x: 30, y: 40, w: 150, h: 70, title: 'Program counter' },
  ir: { x: 30, y: 165, w: 150, h: 70, title: 'Current instruction' },
  decoder: { x: 30, y: 290, w: 150, h: 70, title: 'Decoder' },
  alu: { x: 240, y: 260, w: 150, h: 100, title: 'ALU, last result' },
}
const buses: { d: string; on: [Unit, Unit] }[] = [
  { d: 'M180 62H450', on: ['pc', 'memory'] },
  { d: 'M450 215H180', on: ['memory', 'ir'] },
  { d: 'M105 235V290', on: ['ir', 'decoder'] },
  { d: 'M30 325H14V75H30', on: ['decoder', 'pc'] },
  { d: 'M390 130H450', on: ['registers', 'memory'] },
  { d: 'M315 190V260', on: ['registers', 'alu'] },
]

export default function CpuLab() {
  const [cpu, setCpu] = useState(initialCpu)
  const [running, setRunning] = useState(false)
  useEffect(() => {
    if (!running) return
    const id = setInterval(() => setCpu(step), 850)
    return () => clearInterval(id)
  }, [running])
  useEffect(() => { if (cpu.halted) setRunning(false) }, [cpu.halted])

  const on = (unit: Unit) => cpu.active.includes(unit)
  const value = { pc: String(cpu.pc), ir: cpu.cycles ? format(program[cpu.current].instruction).replace(/\s+/g, ' ') : 'empty', decoder: { fetch: on('decoder') ? 'done' : 'waiting', decode: 'waiting', execute: 'ready' }[cpu.next], alu: cpu.cycles ? (cpu.zero ? 'zero' : 'not zero') : 'idle' }
  const alive = (bus: (typeof buses)[number]) => bus.on.every(on)

  return (
    <div className={s.bench}>
      <Figure className={s.stage} caption="A model with three registers and eleven memory addresses. Real processors overlap these steps, and do several at once.">
        <svg viewBox="0 0 640 400" className={`art ${s.cpu}`} role="img" aria-label={`Processor diagram. ${cpu.says}`}>
          {buses.map((b) => <path key={b.d} d={b.d} className={s.bus} data-on={alive(b)} />)}
          {(Object.keys(units) as (keyof typeof units)[]).map((id) => {
            const u = units[id]
            return <g key={id} className={s.unit} data-on={on(id)}><rect x={u.x} y={u.y} width={u.w} height={u.h} rx="7" /><text className={s.title} x={u.x + 13} y={u.y + 24}>{u.title}</text><text className={s.value} x={u.x + 13} y={u.y + 51}>{value[id]}</text></g>
          })}
          <g className={s.unit} data-on={on('registers')}>
            <rect x="240" y="80" width="150" height="110" rx="7" /><text className={s.title} x="253" y="103">Registers</text>
            {(['A', 'B', 'C'] as const).map((r, i) => <g key={r}>{cpu.touched.register === r && <rect className={s.touched} x="248" y={112 + i * 24} width="134" height="22" rx="4" />}<text x="256" y={128 + i * 24}>{r}</text><text className={s.value} x="372" y={128 + i * 24} textAnchor="end">{cpu.registers[r]}</text></g>)}
          </g>
          <g className={s.unit} data-on={on('memory')}>
            <rect x="450" y="24" width="176" height="352" rx="7" /><text className={s.title} x="463" y="47">Memory</text>
            {Array.from({ length: 11 }, (_, a) => <g key={a}>
              {(cpu.touched.address === a || (cpu.next === 'decode' && cpu.current === a)) && <rect className={s.touched} x="458" y={56 + a * 28} width="160" height="25" rx="4" />}
              <text x="484" y={73 + a * 28} textAnchor="end" opacity="0.7">{a}</text><text x="496" y={73 + a * 28} style={{ fill: 'var(--text)' }}>{a < 8 ? format(program[a].instruction).replace(/\s+/g, ' ') : cpu.memory[a]}</text>
            </g>)}
          </g>
        </svg>
      </Figure>
      <div className={s.controls}>
        <div className={s.row}>
          <Button variant="primary" disabled={cpu.halted || running} onClick={() => setCpu(step)}><StepForward size={17} strokeWidth={1.75} />Step</Button>
          <Button disabled={cpu.halted} onClick={() => setRunning(!running)}>{running ? <><Pause size={17} strokeWidth={1.75} />Pause</> : <><Play size={17} strokeWidth={1.75} />Run</>}</Button>
          <Button variant="quiet" onClick={() => { setCpu(initialCpu); setRunning(false) }}><RotateCcw size={17} strokeWidth={1.75} />Reset</Button>
        </div>
        <p className={s.verdict} data-state={cpu.halted ? 'ok' : undefined} aria-live="polite">{cpu.says}</p>
        <ol className={s.program} aria-label="Program">
          {program.map((line, a) => <li key={a} aria-current={cpu.cycles > 0 && a === cpu.current ? 'step' : undefined}><span>{a}</span><span>{format(line.instruction)}</span><span>{line.note}</span></li>)}
        </ol>
      </div>
    </div>
  )
}
