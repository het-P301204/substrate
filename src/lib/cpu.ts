/** A deliberately tiny processor: three registers, a zero flag, eleven memory cells. */
export type Register = 'A' | 'B' | 'C'
export type Instruction =
  | { op: 'LOAD'; reg: Register; address: number }
  | { op: 'STORE'; reg: Register; address: number }
  | { op: 'ADD' | 'SUB'; reg: Register; with: Register }
  | { op: 'JNZ'; address: number }
  | { op: 'HALT' }

export const program: { instruction: Instruction; note: string }[] = [
  { instruction: { op: 'LOAD', reg: 'A', address: 8 }, note: 'A = the number to count down from' },
  { instruction: { op: 'LOAD', reg: 'B', address: 9 }, note: 'B = 1' },
  { instruction: { op: 'LOAD', reg: 'C', address: 10 }, note: 'C = the running total' },
  { instruction: { op: 'ADD', reg: 'C', with: 'A' }, note: 'add the count to the total' },
  { instruction: { op: 'SUB', reg: 'A', with: 'B' }, note: 'count down by one' },
  { instruction: { op: 'JNZ', address: 3 }, note: 'not zero yet? go back to 3' },
  { instruction: { op: 'STORE', reg: 'C', address: 10 }, note: 'save the total' },
  { instruction: { op: 'HALT' }, note: 'stop' },
]

export type Unit = 'pc' | 'memory' | 'ir' | 'decoder' | 'registers' | 'alu'
export type Stage = 'fetch' | 'decode' | 'execute'

export interface Cpu {
  pc: number
  /** Address of the instruction being worked on. */
  current: number
  registers: Record<Register, number>
  zero: boolean
  memory: Record<number, number>
  next: Stage
  halted: boolean
  cycles: number
  active: Unit[]
  touched: { register?: Register; address?: number }
  says: string
}

export const initialCpu: Cpu = {
  pc: 0, current: 0, registers: { A: 0, B: 0, C: 0 }, zero: false, memory: { 8: 3, 9: 1, 10: 0 },
  next: 'fetch', halted: false, cycles: 0, active: [], touched: {},
  says: 'Ready. This program adds 3 + 2 + 1, one step at a time.',
}

export const format = (i: Instruction) =>
  i.op === 'HALT' ? 'HALT'
    : i.op === 'JNZ' ? `JNZ  ${i.address}`
      : 'with' in i ? `${i.op}  ${i.reg}, ${i.with}`
        : `${i.op}  ${i.reg}, [${i.address}]`

export function step(cpu: Cpu): Cpu {
  if (cpu.halted) return cpu
  const base = { ...cpu, cycles: cpu.cycles + 1, touched: {} }

  if (cpu.next === 'fetch')
    return { ...base, current: cpu.pc, pc: cpu.pc + 1, next: 'decode', active: ['pc', 'memory', 'ir'], says: `Fetch: read the instruction at address ${cpu.pc}, then point the counter at ${cpu.pc + 1}.` }

  const { instruction } = program[cpu.current]
  if (cpu.next === 'decode')
    return { ...base, next: 'execute', active: ['ir', 'decoder'], says: `Decode: work out which parts “${format(instruction).replace(/\s+/g, ' ')}” needs, and connect them.` }

  const done = { ...base, next: 'fetch' as const }
  switch (instruction.op) {
    case 'LOAD': {
      const value = cpu.memory[instruction.address]
      return { ...done, registers: { ...cpu.registers, [instruction.reg]: value }, active: ['memory', 'registers'], touched: { register: instruction.reg, address: instruction.address }, says: `Execute: copy ${value} from memory address ${instruction.address} into register ${instruction.reg}.` }
    }
    case 'STORE': {
      const value = cpu.registers[instruction.reg]
      return { ...done, memory: { ...cpu.memory, [instruction.address]: value }, active: ['registers', 'memory'], touched: { register: instruction.reg, address: instruction.address }, says: `Execute: copy ${value} from register ${instruction.reg} into memory address ${instruction.address}.` }
    }
    case 'ADD':
    case 'SUB': {
      const a = cpu.registers[instruction.reg]
      const b = cpu.registers[instruction.with]
      const result = instruction.op === 'ADD' ? a + b : a - b
      return { ...done, registers: { ...cpu.registers, [instruction.reg]: result }, zero: result === 0, active: ['registers', 'alu'], touched: { register: instruction.reg }, says: `Execute: the ALU works out ${a} ${instruction.op === 'ADD' ? '+' : '−'} ${b} = ${result} and writes it to ${instruction.reg}.` }
    }
    case 'JNZ':
      return cpu.zero
        ? { ...done, active: ['decoder', 'pc'], says: 'Execute: the last result was zero, so carry on to the next instruction.' }
        : { ...done, pc: instruction.address, active: ['decoder', 'pc'], says: `Execute: the last result was not zero, so set the counter back to ${instruction.address}.` }
    case 'HALT':
      return { ...done, halted: true, active: ['decoder'], says: `Halt. Memory address 10 holds ${cpu.memory[10]}, which is 3 + 2 + 1.` }
  }
}
