/** Models for firmware, scheduling, buses and measuring. No React here. */
import { tell, type Moment, type SystemState } from '../diagrams/SystemScene'
import type { Frame } from '../types'

/* ---- A scheduler with three tasks. One tick is a millisecond ---- */
export type Scenario = 'normal' | 'inversion' | 'inherit' | 'greedy'
export type TaskName = 'high' | 'mid' | 'low'
export type Doing = 'run' | 'ready' | 'blocked' | 'sleep'
export const SPAN = 60, DEADLINE = 10
interface Job { from: number; work: string }
/** r is one tick of work, L one tick of work that needs the lock. */
const plans: Record<Scenario, Record<TaskName, Job[]>> = {
  normal: { high: [2, 12, 22, 32, 42, 52].map((from) => ({ from, work: 'rr' })), mid: [5, 25, 45].map((from) => ({ from, work: 'rrrrr' })), low: [{ from: 0, work: 'r'.repeat(60) }] },
  greedy: { high: [2, 12, 22, 32, 42, 52].map((from) => ({ from, work: from === 12 ? 'r'.repeat(18) : 'rr' })), mid: [5, 25, 45].map((from) => ({ from, work: 'rrrrr' })), low: [{ from: 0, work: 'r'.repeat(60) }] },
  inversion: { high: [{ from: 8, work: 'rLLr' }, { from: 42, work: 'rr' }], mid: [{ from: 10, work: 'r'.repeat(18) }], low: [{ from: 4, work: 'LLLLLLLL' + 'r'.repeat(40) }] },
  inherit: { high: [{ from: 8, work: 'rLLr' }, { from: 42, work: 'rr' }], mid: [{ from: 10, work: 'r'.repeat(18) }], low: [{ from: 4, work: 'LLLLLLLL' + 'r'.repeat(40) }] },
}
const order: TaskName[] = ['high', 'mid', 'low']
export interface Schedule { doing: Record<TaskName, Doing[]>; owner: (TaskName | undefined)[]; /** Longest time from being called to being finished, for the urgent task. */ worst: number; late: boolean; load: number }
export function schedule(scenario: Scenario): Schedule {
  const queue = Object.fromEntries(order.map((n) => [n, plans[scenario][n].map((j) => ({ ...j, at: 0, done: -1 }))])) as Record<TaskName, (Job & { at: number; done: number })[]>
  const doing: Schedule['doing'] = { high: [], mid: [], low: [] }, owner: Schedule['owner'] = []
  let lock: TaskName | undefined, idle = 0
  for (let t = 0; t < SPAN; t++) {
    const job = (n: TaskName) => queue[n].find((j) => j.from <= t && j.done < 0), wants = (n: TaskName) => { const j = job(n); return !!j && j.work[j.at] === 'L' }
    const stuck = (n: TaskName) => wants(n) && !!lock && lock !== n
    const rank = (n: TaskName) => { const own = order.indexOf(n); return scenario === 'inherit' && lock === n ? Math.min(own, ...order.filter((o) => stuck(o)).map((o) => order.indexOf(o))) : own }
    const able = order.filter((n) => job(n) && !stuck(n)), now = able.sort((a, b) => rank(a) - rank(b) || order.indexOf(b) - order.indexOf(a))[0]
    if (now && wants(now)) lock = now
    owner.push(lock)
    for (const n of order) doing[n].push(n === now ? 'run' : !job(n) ? 'sleep' : stuck(n) ? 'blocked' : 'ready')
    if (!now) { idle++; continue }
    const j = job(now)!; j.at++
    if (lock === now && j.work[j.at] !== 'L') lock = undefined
    if (j.at >= j.work.length) j.done = t + 1
  }
  const worst = Math.max(...queue.high.map((j) => (j.done < 0 ? SPAN : j.done) - j.from))
  return { doing, owner, worst, late: worst > DEADLINE, load: 1 - idle / SPAN }
}

/* ---- Two programs, one number ---- */
export interface Race { memory: number; mine: number | null; theirs: number | null; line: number; isr: number; masked: boolean; done: boolean; waiting: boolean }
/** `moment` is the instruction of the main program after which the interrupt arrives. */
export function race(moment: number, guard: boolean): Frame<Race>[] {
  const s: Race = { memory: 5, mine: null, theirs: null, line: -1, isr: -1, masked: false, done: false, waiting: false }, out: Frame<Race>[] = []
  const put = (text: string, lit: string[], change: Partial<Race>) => { Object.assign(s, change); out.push({ text, lit, state: { ...s } }) }
  const interrupt = () => {
    put('An interrupt arrives. The main program stops where it is, and the handler runs. It also wants to count one up.', ['isr'], { isr: 0 })
    put(`The handler reads the counter from memory: ${s.memory}.`, ['isr', 'memory'], { theirs: s.memory, isr: 0 }); put(`It adds one, in its own register: ${s.theirs! + 1}.`, ['isr'], { theirs: s.theirs! + 1, isr: 1 }); put(`It writes ${s.theirs} back to memory, and returns.`, ['isr', 'memory'], { memory: s.theirs!, isr: 2 })
    put('The main program goes on exactly where it was. Its register still holds what it held before.', ['main'], { isr: -1 })
  }
  put('The counter in memory holds 5. In C the line reads “count = count + 1”. The processor needs three instructions for it.', ['memory', 'main'], {})
  if (guard) put('First the main program switches interrupts off, for a few instructions only.', ['guard'], { masked: true })
  let pending = false
  const after = (n: number) => { if (n !== moment) return; if (guard) { pending = true; put('An interrupt arrives, but it is not let in. The hardware remembers it.', ['guard', 'isr'], { waiting: true }) } else interrupt() }
  after(0)
  put(`Load: the main program copies ${s.memory} into a register.`, ['main', 'memory'], { line: 0, mine: s.memory }); after(1)
  put(`Add: the register now holds ${s.mine! + 1}. Memory is unchanged.`, ['main'], { line: 1, mine: s.mine! + 1 }); after(2)
  put(`Store: ${s.mine} is written to memory.`, ['main', 'memory'], { line: 2, memory: s.mine! }); after(3)
  if (guard) { put('Interrupts are allowed again.', ['guard'], { masked: false, line: 3, waiting: false }); if (pending) interrupt() }
  put(s.memory === 7 ? 'Two events, and the counter went from 5 to 7. Correct.' : `Two events, but the counter shows ${s.memory}. One of them is lost, and nothing reports it.`, ['memory'], { line: -1, done: true })
  return out
}

/* ---- From text to a running chip ---- */
export type Mistake = 'none' | 'typo' | 'missing' | 'large' | 'volatile'
export function build(mistake: Mistake): Frame<SystemState>[] {
  const start: Moment[] = [
    { text: 'You wrote two files. main.c decides when the light blinks, and led.c knows the pin. Each is translated on its own.', at: ['main', 'led'], values: { main: 'blink()', led: 'pin 5' } },
    { text: 'First the preprocessor works through the lines with a #. It copies in headers and replaces names. The result is one long text for each file.', flows: ['main>compiler: main.c', 'led>compiler: led.c'], values: { compiler: 'preprocessing' } },
  ]
  if (mistake === 'typo') return tell([...start, { text: 'The compiler reads “digitalWrte” and has never heard of it. It stops, and names the file and the line. No file is made.', at: ['compiler'], values: { compiler: 'error, line 12' } }, { text: 'This is the kindest kind of mistake: it is found in a second, and at the right place.', at: ['main', 'compiler'] }])
  start.push({ text: 'The compiler turns each file into instructions for this one kind of processor, and leaves out what is not needed.', at: ['compiler'], values: { compiler: mistake === 'volatile' ? 'reads only once' : 'instructions' } }, { text: 'Each file becomes an object file. The addresses are still open: main.o knows that it wants to call “led_on”, but not where that is.', flows: ['compiler>objects: main.o, led.o'], values: { objects: 'led_on = ?' } })
  if (mistake === 'missing') return tell([...start, { text: 'The linker looks for “led_on” in all pieces and finds nothing, because led.c was not listed in the build. “Undefined reference to led_on.”', flows: ['objects>linker: main.o'], values: { linker: 'Undefined reference' } }, { text: 'Every file by itself was correct. Only the whole is not. The compiler could not know that, because it sees one file at a time.', at: ['linker', 'objects'] }])
  start.push({ text: 'The linker joins the pieces. A script tells it what memory the chip has: flash from here, RAM from there.', flows: ['objects>linker: pieces', 'violet script>linker: memory map'], values: { linker: 'led_on = 0x9C' } })
  if (mistake === 'large') return tell([...start, { text: 'The program needs 35 KB, and the chip has 32. The linker refuses, and says by how much it is too large.', at: ['linker', 'script'], values: { linker: '3 KB too large' } }, { text: 'The map file shows who uses the space. Often it is one large library, or text and tables.', at: ['linker'] }])
  return tell([...start,
    { text: 'The result is an ELF file. It holds the program, and also names and line numbers, so that a debugger can find its way.', flows: ['linker>elf'], values: { elf: 'code + names' } },
    { text: 'The chip needs only the bytes. A small tool takes them out and writes a HEX or BIN file.', flows: ['elf>hex: bytes only'], values: { hex: '1.2 KB' } },
    { text: 'A programmer or a bootloader writes the file into the flash of the chip, and reads it back to compare.', flows: ['hex>flash: over a cable'], values: { flash: 'verified' } },
    ...(mistake === 'volatile' ? [{ text: 'The program starts, and hangs. The compiler saw a loop waiting for a variable that nobody in this file changes, and simplified it. It did not know about the interrupt.', at: ['flash', 'light'], values: { light: 'stays dark' } }, { text: 'No tool complained, because by the rules of the language everything was right. The word “volatile” would have told the compiler that the variable can change by itself.', at: ['compiler', 'light'] }]
      : [{ text: 'After a reset the chip starts at a fixed address. Start-up code prepares memory, then calls main, and the light blinks.', flows: ['mint flash>light: runs'], values: { light: 'blinks' } }]),
  ])
}

/* ---- CAN arbitration ---- */
export const BITS = 11
export interface Arbitration { ids: number[]; at: number; /** What each node puts on the bus. 1 lets go, 0 pulls. */ sent: (0 | 1)[][]; bus: (0 | 1)[]; /** Bit at which each node gave up. */ out: (number | undefined)[]; winner?: number }
const bit = (id: number, n: number) => ((id >> (BITS - 1 - n)) & 1) as 0 | 1
export function arbitrate(ids: number[]): Frame<Arbitration>[] {
  const names = ['A', 'B', 'C'], out: (number | undefined)[] = ids.map(() => undefined), sent: (0 | 1)[][] = ids.map(() => [0]), bus: (0 | 1)[] = [0], frames: Frame<Arbitration>[] = [], parts = ['a', 'b', 'c']
  const keep = (text: string, lit: string[], at: number, winner?: number) => frames.push({ text, lit, state: { ids, at, sent: sent.map((x) => [...x]), bus: [...bus], out: [...out], winner } })
  keep('The bus is free, and all three want to send. They begin at the same moment, with the same start bit. Nobody notices the others yet.', ['a', 'b', 'c', 'bus'], 0)
  for (let n = 0; n < BITS; n++) {
    const alive = ids.map((_, i) => out[i] === undefined), own = ids.map((id, i): 0 | 1 => (alive[i] ? bit(id, n) : 1)), line = own.includes(0) ? 0 : 1
    own.forEach((x, i) => sent[i].push(x)); bus.push(line)
    const beaten = ids.flatMap((_, i) => (alive[i] && own[i] === 1 && line === 0 ? [i] : [])); beaten.forEach((i) => { out[i] = n })
    const left = ids.flatMap((_, i) => (out[i] === undefined ? [i] : []))
    keep(beaten.length ? `Bit ${BITS - 1 - n}: ${beaten.map((i) => names[i]).join(' and ')} let${beaten.length > 1 ? '' : 's'} go of the bus for a 1, but read${beaten.length > 1 ? '' : 's'} a 0. Somebody more important is sending. ${beaten.length > 1 ? 'They stop' : 'It stops'} and listen${beaten.length > 1 ? '' : 's'}.` : left.length > 1 ? `Bit ${BITS - 1 - n}: all who are left send a ${line}. Still no decision.` : `Bit ${BITS - 1 - n}: only ${names[left[0]]} is left, and sends a ${line}.`, [...left.map((i) => parts[i]), ...beaten.map((i) => parts[i]), 'bus'], n + 1)
  }
  const left = ids.flatMap((_, i) => (out[i] === undefined ? [i] : []))
  keep(left.length === 1 ? `${names[left[0]]} has won, with the lowest number. Its message was never disturbed, and goes on. The others try again as soon as the bus is free.` : `${left.map((i) => names[i]).join(' and ')} used the same number, and nobody noticed. Now they send different data at the same time, and an error follows. Every identifier may have only one sender.`, [...left.map((i) => parts[i]), 'bus'], BITS, left.length === 1 ? left[0] : undefined)
  return frames
}

/* ---- Calibration ---- */
const LOW = 0, HIGH = 100
/** Repeats exactly, so that a drawing does not dance: a fixed list of values with a spread of about one. */
export const wobble = (n: number) => { const u = ((Math.sin(n * 12.9898) * 43758.5453) % 1 + 1) % 1, w = ((Math.sin(n * 78.233 + 4) * 12543.123) % 1 + 1) % 1; return Math.sqrt(-2 * Math.log(Math.max(1e-6, u))) * Math.cos(2 * Math.PI * w) }
export interface Calibration { points: { real: number; raw: number; shown: number }[]; offset: number; slope: number; correct: (raw: number) => number; worst: number; average: number; spread: number; mode: string }
export function calibrate({ offset, slope, noise, bend, readings, mode }: { offset: number; slope: number; noise: number; bend: number; readings: number; mode: 'raw' | 'one' | 'two' }): Calibration {
  const ideal = (real: number) => offset + slope * real + bend * 4 * ((real - LOW) / (HIGH - LOW)) * (1 - (real - LOW) / (HIGH - LOW))
  const read = (real: number, seed: number) => { let sum = 0; for (let n = 0; n < readings; n++) sum += ideal(real) + noise * wobble(seed * 101 + n * 7 + 1); return sum / readings }
  const atLow = read(LOW, 900), atHigh = read(HIGH, 901), atOne = read(25, 902)
  const correct = mode === 'two' ? (raw: number) => LOW + ((raw - atLow) * (HIGH - LOW)) / (atHigh - atLow) : mode === 'one' ? (raw: number) => raw - (atOne - 25) : (raw: number) => raw
  const points = Array.from({ length: 21 }, (_, i) => { const real = LOW + i * 5, raw = read(real, i); return { real, raw, shown: correct(raw) } }), errors = points.map((p) => p.shown - p.real), average = errors.reduce((a, b) => a + b, 0) / errors.length
  return { points, offset, slope, correct, worst: Math.max(...errors.map(Math.abs)), average, spread: noise / Math.sqrt(readings), mode }
}
