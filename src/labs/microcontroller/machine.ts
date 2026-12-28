import { fit, type Op, type Program, type Running, type Type, type Val } from './language'

/** Time that one line of the program is taken to last. Real boards need anything from a fraction of a microsecond to several. */
export const LINE_MICROS = 10
const DEEPEST = 60, LARGEST_TEXT = 4000

class Crash extends Error {}

/** Text as Serial.print writes it. */
export function print(value: Val, type: Type, digits?: number): string {
  if (type === 'string') return String(value)
  if (type === 'char') return String.fromCharCode((value as number) & 255)
  if (type === 'float') return Number.isFinite(value) ? (value as number).toFixed(Math.max(0, Math.min(10, digits ?? 2))) : Number.isNaN(value) ? 'nan' : 'inf'
  if (digits === 2 || digits === 8 || digits === 16) return ((value as number) >>> 0).toString(digits).toUpperCase()
  return String(value)
}

interface Frame { fn: number; back: number; slots: Val[]; /** Height of the stack when the function began. */ base: number; cells?: number }
export interface Seen { name: string; type: Type; value: Val }

/** Runs a compiled program a little at a time. It has its own clock, its own stack, and no way out except the functions the board gives it. */
export class Machine implements Running {
  micros = 0
  line = 0
  fault?: { line: number; text: string }
  statements = 0
  private pc = 0
  private stack: Val[] = []
  private frames: Frame[] = []
  /** Cells of all lists of functions that are still running. */
  private cells = 0
  private globals: Val[] = []
  private wake = 0

  constructor(private program: Program & { starts: { slot: number; value: Val }[] }, public host: unknown) {
    for (const { slot, value } of program.starts) this.globals[slot] = value
  }

  wait(micros: number) { this.wake = this.micros + Math.max(0, micros) }
  fail(text: string): never { throw new Crash(text) }
  get waiting() { return this.wake > this.micros }

  /** Runs until the clock reaches `until`, or until it has taken `most` small steps. True when it got there. */
  run(until: number, most = 50000, stopAt?: (line: number) => boolean): boolean {
    // Every round counts, so this always ends, whatever the program does.
    for (let lines = 0; !this.fault; lines++) {
      if (this.waiting) { this.micros = Math.min(until, this.wake); if (this.waiting) return true }
      if (this.micros >= until) return true
      if (lines >= most) return false
      if (this.untilLine() && stopAt?.(this.line)) return false
    }
    return true
  }
  /** One line, and any waiting that it asks for. */
  stepLine() {
    if (this.waiting) this.micros = this.wake
    for (let n = 0; n < 100 && !this.fault && !this.untilLine(); n++) if (this.waiting) this.micros = this.wake
  }

  /** Runs up to the start of the next line. False when it needs to pause first. */
  private untilLine(): boolean {
    try {
      for (let n = 0; n < 5000; n++) {
        const at = this.pc++, op = this.program.code[at]
        if (op.op === 'line') { this.line = op.line; this.micros += LINE_MICROS; this.statements++; return true }
        this.do(op)
        if (this.waiting) return false
        // An empty loop() has no lines, and still takes time.
        if (op.op === 'jump' && op.to <= at) { this.micros += 2; return false }
      }
      this.micros += LINE_MICROS
      return false
    } catch (e) {
      this.fault = { line: this.line, text: e instanceof Crash ? e.message : 'The lab cannot carry out this line.' }
      return false
    }
  }

  private slots(global: boolean) { return global ? this.globals : this.frames.at(-1)!.slots }
  private list(op: { global: boolean; slot: number; name: string }, at: number): number[] {
    const list = this.slots(op.global)[op.slot] as number[]
    if (at < 0 || at >= list.length) this.fail(`${op.name}[${at}] does not exist: the list goes from 0 to ${list.length - 1}. A real board would not stop here. It would read or damage whatever lies next to the list.`)
    return list
  }

  private do(op: Op) {
    const { stack } = this, bits = this.program.intBits
    switch (op.op) {
      case 'push': stack.push(op.value); break
      case 'pop': stack.pop(); break
      case 'dup': stack.push(stack.at(-1)); break
      case 'load': stack.push(this.slots(op.global)[op.slot]); break
      case 'store': this.slots(op.global)[op.slot] = stack.at(-1); break
      case 'loadAt': { const at = stack.pop() as number; stack.push(this.list(op, at)[at]); break }
      case 'storeAt': { const value = stack.pop() as number, at = stack.pop() as number; this.list(op, at)[at] = value; stack.push(value); break }
      case 'step': { const slots = this.slots(op.global), was = slots[op.slot] as number, now = fit(was + op.by, op.type, bits); slots[op.slot] = now; stack.push(op.after ? was : now); break }
      case 'stepAt': { const at = stack.pop() as number, list = this.list(op, at), was = list[at]; list[at] = fit(was + op.by, op.type, bits); stack.push(op.after ? was : list[at]); break }
      case 'array': {
        const given = op.given ? stack.splice(-op.given) : [], frame = this.frames.at(-1)
        if (!op.global && frame && !Array.isArray(frame.slots[op.slot])) { frame.cells = (frame.cells ?? 0) + op.size; this.cells += op.size; if (this.cells > 200000) this.fail('These lists need far more memory than any microcontroller has.') }
        this.slots(op.global)[op.slot] = Array.from({ length: op.size }, (_, n) => given[n] ?? (op.type === 'string' ? '' : 0)); break
      }
      case 'cast': { const v = stack.pop(); stack.push(op.to === 'string' ? print(v, op.from) : fit(v as number, op.to, bits)); break }
      case 'un': {
        const v = stack.pop() as number
        stack.push(op.sign === '!' ? Number(!v) : op.sign === 'bool' ? Number(Boolean(v)) : fit(op.sign === '-' ? -v : op.sign === '~' ? ~v : v, op.type, bits))
        break
      }
      case 'bin': { const b = stack.pop(), a = stack.pop(); stack.push(this.combine(op, a, b)); break }
      case 'jump': this.pc = op.to; break
      case 'jumpIf': if (stack.pop()) this.pc = op.to; break
      case 'jumpUnless': if (!stack.pop()) this.pc = op.to; break
      case 'call': {
        const fn = this.program.fns[op.fn]
        if (this.frames.length >= DEEPEST) this.fail(`${fn.name} keeps calling itself. Every call takes memory, and a real board would run out.`)
        const slots = fn.params.length ? stack.splice(-fn.params.length) : []
        this.frames.push({ fn: op.fn, back: this.pc, slots, base: stack.length })
        this.pc = fn.start
        break
      }
      case 'return': { const frame = this.frames.pop()!; this.cells -= frame.cells ?? 0; const value = stack.pop(); stack.length = frame.base; stack.push(value); this.pc = frame.back; break }
      case 'make': { const args = op.count ? stack.splice(-op.count) : []; stack.push(this.program.library.classes[op.name].make(args as never[])); break }
      case 'native': {
        const args = op.count ? stack.splice(-op.count) : []
        if (op.self) args.unshift(stack.pop())
        const value = op.native.run(this, args as never[], op.types)
        stack.push(typeof value === 'number' && op.ret !== 'void' ? fit(value, op.ret, bits) : value ?? 0)
        break
      }
    }
  }
  private combine({ sign, type, left, right }: Extract<Op, { op: 'bin' }>, a: Val, b: Val): Val {
    if (left === 'string' || right === 'string') {
      if (sign === '+') { const text = print(a, left) + print(b, right); if (text.length > LARGEST_TEXT) this.fail('This text has grown too long for the memory of a small board.'); return text }
      const x = String(a), y = String(b)
      return Number({ '==': x === y, '!=': x !== y, '<': x < y, '>': x > y, '<=': x <= y, '>=': x >= y }[sign]!)
    }
    const x = a as number, y = b as number, bits = this.program.intBits
    switch (sign) {
      case '==': return Number(x === y)
      case '!=': return Number(x !== y)
      case '<': return Number(x < y)
      case '>': return Number(x > y)
      case '<=': return Number(x <= y)
      case '>=': return Number(x >= y)
      case '+': return fit(x + y, type, bits)
      case '-': return fit(x - y, type, bits)
      // Large whole products would lose their last digits in a floating-point number.
      case '*': return fit(type === 'float' ? x * y : Math.imul(x, y), type, bits)
      case '/': if (type === 'float') return fit(x / y, type, bits); if (!y) this.fail('Division by zero has no answer. A real board would go on with a meaningless number.'); return fit(x / y, type, bits)
      case '%': if (!y) this.fail('The remainder of a division by zero has no answer.'); return fit(x % y, type, bits)
      case '&': return fit(x & y, type, bits)
      case '|': return fit(x | y, type, bits)
      case '^': return fit(x ^ y, type, bits)
      case '<<': return fit(x << y, type, bits)
      default: return fit(type === 'ulong' || type === 'uint' ? x >>> y : x >> y, type, bits)
    }
  }

  /** The variables that exist right now, for the panel beside the code. */
  look(): Seen[] {
    const frame = this.frames.at(-1)
    const seen = this.program.globals.map((g, n) => ({ name: g.name, type: g.type, value: this.globals[n] }))
    const local = frame ? this.program.fns[frame.fn].slots.map((name, n) => ({ name: `${name} in ${this.program.fns[frame.fn].name}`, type: 'int' as Type, value: frame.slots[n] })) : []
    return [...seen, ...local].filter((v) => v.value !== undefined && !(typeof v.value === 'object' && !Array.isArray(v.value)))
  }
}
