/** S16: a small teaching processor. Not a model of any product.
    64 cells of memory, each 16 bits wide, hold both the program and its data.
    An instruction fits in one cell: 5 bits of operation, 3 bits of register, 8 bits of operand. */

export const CELLS = 64
export const REGISTERS = ['R0', 'R1', 'R2', 'R3'] as const
const wrap = (n: number) => ((n % 65536) + 65536) % 65536
/** The same 16 bits, read as a number that can be negative. */
export const signed = (n: number) => (n > 32767 ? n - 65536 : n)
export const hex = (n: number, digits = 4) => n.toString(16).toUpperCase().padStart(digits, '0')
export const cell = (n: number) => String(n).padStart(2, '0')

type Form = 'none' | 'reg' | 'address' | 'reg,address' | 'reg,[reg]' | 'reg,reg' | 'reg,value'
interface Op { code: number; name: string; form: Form; does: string }
const op = (code: number, name: string, form: Form, does: string): Op => ({ code, name, form, does })

/** The whole instruction set. The reference on the page is made from this list. */
export const ops: Op[] = [
  op(0, 'HALT', 'none', 'Stop.'),
  op(1, 'LOAD', 'reg,address', 'Copy a memory cell into a register.'),
  op(2, 'LOAD', 'reg,[reg]', 'Copy the cell whose number is in the second register.'),
  op(3, 'STORE', 'reg,address', 'Copy a register into a memory cell.'),
  op(4, 'STORE', 'reg,[reg]', 'Copy a register into the cell whose number is in the second register.'),
  op(5, 'MOV', 'reg,reg', 'Copy the second register into the first.'),
  op(6, 'MOV', 'reg,value', 'Put a number from −128 to 127 into a register.'),
  op(7, 'ADD', 'reg,reg', 'Add the second register to the first.'),
  op(8, 'ADD', 'reg,value', 'Add a number to a register.'),
  op(9, 'SUB', 'reg,reg', 'Take the second register away from the first.'),
  op(10, 'SUB', 'reg,value', 'Take a number away from a register.'),
  op(11, 'AND', 'reg,reg', 'Keep only the bits that are 1 in both.'),
  op(12, 'AND', 'reg,value', 'Keep only the bits that are 1 in both.'),
  op(13, 'OR', 'reg,reg', 'Keep the bits that are 1 in either.'),
  op(14, 'OR', 'reg,value', 'Keep the bits that are 1 in either.'),
  op(15, 'XOR', 'reg,reg', 'Keep the bits that differ.'),
  op(16, 'XOR', 'reg,value', 'Keep the bits that differ.'),
  op(17, 'CMP', 'reg,reg', 'Subtract, keep only the flags, and throw the result away.'),
  op(18, 'CMP', 'reg,value', 'Subtract, keep only the flags, and throw the result away.'),
  op(19, 'JMP', 'address', 'Go on from this cell.'),
  op(20, 'JZ', 'address', 'Go there if the last result was zero, or the two compared numbers were equal.'),
  op(21, 'JNZ', 'address', 'Go there if it was not zero.'),
  op(22, 'JN', 'address', 'Go there if it was negative, or the first compared number was smaller.'),
  op(23, 'OUT', 'reg', 'Print a register.'),
  op(24, 'NOP', 'none', 'Do nothing for one cycle.'),
]
export const opNames = [...new Set(ops.map((o) => o.name)), 'DATA']

export const encode = (code: number, reg: number, operand: number) => (code << 11) | (reg << 8) | (operand & 255)
export function decode(word: number) {
  const o = ops[word >> 11] as Op | undefined
  const reg = (word >> 8) & 7, operand = word & 255
  if (!o || (o.form.startsWith('reg') && reg > 3) || (/reg\]?$/.test(o.form) && o.form.includes(',') && operand > 3)) return
  return { op: o, reg, operand, value: operand > 127 ? operand - 256 : operand }
}
/** An instruction word as you would write it. */
export function show(word: number) {
  const d = decode(word)
  if (!d) return 'not an instruction'
  const { op: o, reg, operand, value } = d
  const ends: Record<Form, string> = { none: '', reg: ` R${reg}`, address: ` ${operand}`, 'reg,address': ` R${reg}, [${operand}]`, 'reg,[reg]': ` R${reg}, [R${operand}]`, 'reg,reg': ` R${reg}, R${operand}`, 'reg,value': ` R${reg}, #${value}` }
  return o.name + ends[o.form]
}

/* ---- Assembler ---- */

export interface Fault { line: number; text: string }
export interface Assembled { words: number[]; /** Source line of each cell, counted from 1. */ lines: number[]; labels: Record<string, number>; faults: Fault[] }

export function assemble(source: string): Assembled {
  const faults: Fault[] = [], labels: Record<string, number> = {}
  const rows: { line: number; name: string; args: string[] }[] = []
  source.split('\n').forEach((raw, i) => {
    const line = i + 1
    let text = raw.split(';')[0].trim()
    const label = text.match(/^([A-Za-z_]\w*)\s*:/)
    if (label) {
      const name = label[1].toLowerCase()
      if (/^r[0-3]$/.test(name) || opNames.includes(name.toUpperCase())) faults.push({ line, text: `“${label[1]}” already means something else. Choose another label.` })
      else if (Object.hasOwn(labels, name)) faults.push({ line, text: `The label “${label[1]}” is used twice.` })
      labels[name] = rows.length
      text = text.slice(label[0].length).trim()
    }
    if (!text) return
    const [, name, rest] = text.match(/^(\S+)\s*(.*)$/)!
    rows.push({ line, name: name.toUpperCase(), args: rest ? rest.split(',').map((a) => a.trim()) : [] })
  })
  if (rows.length > CELLS) faults.push({ line: rows[CELLS].line, text: `The program needs ${rows.length} cells, and there are only ${CELLS}.` })

  const reg = (text = '') => { const m = text.match(/^R([0-3])$/i); return m ? Number(m[1]) : -1 }
  const numeral = (text: string) => (/^-?\d+$/.test(text) ? Number(text) : /^0x[0-9a-f]+$/i.test(text) ? Number(text) : /^0b[01]+$/i.test(text) ? Number(text) : undefined)
  const words = rows.map(({ line, name, args }) => {
    const fault = (text: string) => { faults.push({ line, text }); return 0 }
    const place = (text: string) => { const n = Object.hasOwn(labels, text.toLowerCase()) ? labels[text.toLowerCase()] : numeral(text); return n !== undefined && Number.isInteger(n) && n >= 0 && n < CELLS ? n : undefined }
    if (name === 'DATA') {
      const n = args.length === 1 ? numeral(args[0].replace(/^#/, '')) : undefined
      return n === undefined || n < -32768 || n > 65535 ? fault('DATA needs one number that fits in 16 bits, such as DATA 25.') : wrap(n)
    }
    const forms = ops.filter((o) => o.name === name)
    if (!forms.length) return fault(`This processor has no instruction called “${name}”.`)
    const example = forms.map((o) => `“${show(encode(o.code, 1, o.form === 'reg,value' ? 5 : o.form.includes('address') ? 20 : 2))}”`).join(' or ')
    for (const o of forms) {
      if (o.form === 'none' && !args.length) return encode(o.code, 0, 0)
      if (o.form === 'reg' && args.length === 1 && reg(args[0]) >= 0) return encode(o.code, reg(args[0]), 0)
      if (o.form === 'address' && args.length === 1) {
        const at = place(args[0])
        return at === undefined ? fault(`There is no label or cell called “${args[0]}”.`) : encode(o.code, 0, at)
      }
      if (args.length !== 2 || reg(args[0]) < 0) continue
      const [r, second] = [reg(args[0]), args[1]]
      const inner = second.startsWith('[') && second.endsWith(']') ? second.slice(1, -1).trim() : undefined
      if (o.form === 'reg,[reg]' && inner && reg(inner) >= 0) return encode(o.code, r, reg(inner))
      if (o.form === 'reg,address' && inner && reg(inner) < 0) { const at = place(inner); return at === undefined ? fault(`There is no label or cell called “${inner}”.`) : encode(o.code, r, at) }
      if (o.form === 'reg,reg' && reg(second) >= 0) return encode(o.code, r, reg(second))
      if (o.form === 'reg,value' && second.startsWith('#')) {
        const n = Object.hasOwn(labels, second.slice(1).toLowerCase()) ? labels[second.slice(1).toLowerCase()] : numeral(second.slice(1))
        if (n === undefined) return fault(`“${second}” is not a number.`)
        return n < -128 || n > 127 ? fault(`${n} does not fit. A number inside an instruction has 8 bits, so it goes from −128 to 127. Keep larger ones in memory with DATA.`) : encode(o.code, r, n)
      }
    }
    if (args.some((a) => /^-?\d+$/.test(a)) && !name.startsWith('J')) return fault(`Write a plain number with #, and a memory cell in brackets. For example ${example}.`)
    return fault(`${name} is written as ${example}.`)
  })
  return { words, lines: rows.map((r) => r.line), labels, faults }
}

/* ---- Processor ---- */

export type Unit = 'pc' | 'ir' | 'control' | 'registers' | 'alu' | 'memory' | 'address-bus' | 'data-bus' | 'output'
export type Stage = 'fetch' | 'decode' | 'execute'
export interface Cpu {
  memory: number[]
  registers: number[]
  pc: number
  ir: number
  /** Cell the current instruction came from. */
  at: number
  flags: { zero: boolean; negative: boolean; carry: boolean }
  next: Stage
  halted: boolean
  fault?: string
  cycles: number
  instructions: number
  output: number[]
  /** What the last step used, for the drawing. */
  active: Unit[]
  bus: { address?: number; data?: number; /** Into memory rather than out of it. */ write?: boolean }
  touched: { register?: number; cell?: number }
  says: string
  history: { at: number; text: string; effect: string }[]
}

export const power = (words: number[]): Cpu => ({
  memory: Array.from({ length: CELLS }, (_, n) => words[n] ?? 0), registers: [0, 0, 0, 0], pc: 0, ir: 0, at: 0,
  flags: { zero: false, negative: false, carry: false }, next: 'fetch', halted: false, cycles: 0, instructions: 0, output: [],
  active: [], bus: {}, touched: {}, says: 'Ready. The program counter points at cell 00.', history: [],
})

/** One stage of one instruction. Three of these make a whole one. */
export function step(cpu: Cpu): Cpu {
  if (cpu.halted) return cpu
  const base = { ...cpu, cycles: cpu.cycles + 1, bus: {}, touched: {}, active: [] as Unit[] }

  if (cpu.next === 'fetch') {
    if (cpu.pc >= CELLS) return { ...base, halted: true, fault: 'The program ran past the end of memory. Did you forget HALT?', says: 'Stopped: there is no memory after cell 63.' }
    const word = cpu.memory[cpu.pc]
    return { ...base, ir: word, at: cpu.pc, pc: cpu.pc + 1, next: 'decode', active: ['pc', 'address-bus', 'memory', 'data-bus', 'ir'], bus: { address: cpu.pc, data: word }, touched: { cell: cpu.pc }, says: `Fetch. The program counter puts ${cell(cpu.pc)} on the address bus. Memory answers with ${hex(word)} on the data bus, and it goes into the instruction register. The counter moves on to ${cell(cpu.pc + 1)}.` }
  }
  const d = decode(cpu.ir)
  if (cpu.next === 'decode') {
    if (!d) return { ...base, halted: true, active: ['ir', 'control'], fault: `Cell ${cell(cpu.at)} holds ${hex(cpu.ir)}, which is not an instruction. The program has run into its own data.`, says: 'Stopped: the control unit does not know this pattern.' }
    return { ...base, next: 'execute', active: ['ir', 'control'], says: `Decode. The first five bits of ${hex(cpu.ir)} are ${d.op.code.toString(2).padStart(5, '0')}, which means ${d.op.name}. The whole word reads “${show(cpu.ir)}”. The control unit prepares the parts that it needs.` }
  }

  const { op: o, reg, operand, value } = d!
  const done = { ...base, next: 'fetch' as const, instructions: cpu.instructions + 1 }
  const finish = (change: Partial<Cpu>, effect: string): Cpu => ({ ...done, ...change, history: [...cpu.history, { at: cpu.at, text: show(cpu.ir), effect }].slice(-60) })
  const write = (r: number, n: number) => cpu.registers.map((old, k) => (k === r ? n : old))
  const second = o.form === 'reg,reg' ? cpu.registers[operand] : wrap(value)
  const named = o.form === 'reg,reg' ? `R${operand}` : `the number ${value}`

  switch (o.name) {
    case 'HALT': return finish({ halted: true, active: ['control'], says: 'Halt. The clock still ticks, and the processor no longer fetches.' }, 'stopped')
    case 'NOP': return finish({ active: ['control'], says: 'Execute. Nothing to do.' }, 'nothing')
    case 'OUT': return finish({ active: ['registers', 'output'], output: [...cpu.output, signed(cpu.registers[reg])].slice(-200), touched: { register: reg }, says: `Execute. R${reg} holds ${signed(cpu.registers[reg])}, and it goes to the output.` }, `printed ${signed(cpu.registers[reg])}`)
    case 'LOAD': case 'STORE': {
      const at = o.form === 'reg,[reg]' ? cpu.registers[operand] : operand
      if (at >= CELLS) return { ...done, halted: true, active: ['registers', 'address-bus'], fault: `${show(cpu.ir)} asked for cell ${signed(at)}. This memory ends at 63.`, says: 'Stopped: that cell does not exist.' }
      const via = o.form === 'reg,[reg]' ? `R${operand} holds ${at}, so ${cell(at)} goes onto the address bus.` : `${cell(at)} goes onto the address bus.`
      const units: Unit[] = ['registers', 'address-bus', 'memory', 'data-bus', 'control']
      if (o.name === 'LOAD') return finish({ registers: write(reg, cpu.memory[at]), active: units, bus: { address: at, data: cpu.memory[at] }, touched: { register: reg, cell: at }, says: `Execute. ${via} Memory answers with ${signed(cpu.memory[at])}, and R${reg} keeps it.` }, `R${reg} = ${signed(cpu.memory[at])}`)
      return finish({ memory: cpu.memory.map((old, n) => (n === at ? cpu.registers[reg] : old)), active: units, bus: { address: at, data: cpu.registers[reg], write: true }, touched: { register: reg, cell: at }, says: `Execute. ${via} R${reg} puts ${signed(cpu.registers[reg])} on the data bus, and memory keeps it.` }, `cell ${cell(at)} = ${signed(cpu.registers[reg])}`)
    }
    case 'MOV': return finish({ registers: write(reg, second), active: ['control', 'registers'], touched: { register: reg }, says: `Execute. R${reg} becomes ${signed(second)}, a copy of ${named}.` }, `R${reg} = ${signed(second)}`)
    case 'JMP': case 'JZ': case 'JNZ': case 'JN': {
      const go = { JMP: true, JZ: cpu.flags.zero, JNZ: !cpu.flags.zero, JN: cpu.flags.negative }[o.name]
      const why = { JMP: 'This jump is always taken.', JZ: `The zero flag is ${Number(cpu.flags.zero)}.`, JNZ: `The zero flag is ${Number(cpu.flags.zero)}.`, JN: `The negative flag is ${Number(cpu.flags.negative)}.` }[o.name]
      return finish({ pc: go ? operand : cpu.pc, active: ['control', 'pc'], says: `Execute. ${why} ${go ? `The program counter becomes ${cell(operand)}.` : 'So nothing changes, and the program goes on with the next cell.'}` }, go ? `jumped to ${cell(operand)}` : 'did not jump')
    }
    default: {
      const a = cpu.registers[reg]
      const minus = o.name === 'SUB' || o.name === 'CMP'
      const raw = { ADD: a + second, SUB: a - second, CMP: a - second, AND: a & second, OR: a | second, XOR: a ^ second }[o.name]!
      const result = wrap(raw)
      // Compared as signed numbers, so that −1 is smaller than 1 even when the subtraction overflows.
      const flags = { zero: result === 0, negative: minus ? signed(a) < signed(second) : signed(result) < 0, carry: minus ? a < second : raw > 65535 }
      const sign = { ADD: '+', SUB: '−', CMP: '−', AND: 'AND', OR: 'OR', XOR: 'XOR' }[o.name]
      const bits = ['AND', 'OR', 'XOR'].includes(o.name)
      const text = (n: number) => (bits ? `${hex(n)}` : String(signed(n)))
      const sum = `${text(a)} ${sign} ${text(second)} = ${text(result)}`
      const units: Unit[] = ['control', 'registers', 'alu']
      return o.name === 'CMP'
        ? finish({ flags, active: units, says: `Execute. The ALU works out ${sum}. Only the flags are kept: zero is ${Number(flags.zero)}, negative is ${Number(flags.negative)}.` }, flags.zero ? 'equal' : flags.negative ? 'smaller' : 'larger')
        : finish({ registers: write(reg, result), flags, active: units, touched: { register: reg }, says: `Execute. The ALU works out ${sum}, and R${reg} keeps it.${raw > 65535 && !bits ? ' The result was too large for 16 bits, so the carry flag is set.' : ''}` }, `R${reg} = ${text(result)}`)
    }
  }
}
/** A whole instruction. */
export function instruction(cpu: Cpu): Cpu {
  let now = step(cpu)
  while (!now.halted && now.next !== 'fetch') now = step(now)
  return now
}
