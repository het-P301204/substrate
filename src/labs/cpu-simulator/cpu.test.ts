import { describe, expect, it } from 'vitest'
import { assemble, CELLS, decode, encode, instruction, ops, power, show, signed, step, type Cpu } from './cpu'

const run = (source: string, most = 5000): Cpu => {
  const { words, faults } = assemble(source)
  expect(faults).toEqual([])
  let cpu = power(words)
  for (let n = 0; n < most && !cpu.halted; n++) cpu = step(cpu)
  return cpu
}
const faultsOf = (source: string) => assemble(source).faults.map((f) => f.text).join(' ')

describe('assembler', () => {
  it('writes every instruction as one word, and reads it back', () => {
    for (const o of ops) {
      const word = encode(o.code, o.form.startsWith('reg') ? 2 : 0, o.form === 'none' || o.form === 'reg' ? 0 : 3)
      expect(word).toBeLessThan(65536)
      expect(decode(word)!.op).toBe(o)
      expect(assemble(show(word)), show(word)).toMatchObject({ words: [word], faults: [] })
    }
  })
  it('understands labels, comments, hexadecimal and data', () => {
    const a = assemble('start: LOAD R1, [value] ; read it\n\n JMP start\nvalue: DATA 0x1F\n DATA -1')
    expect(a.faults).toEqual([]); expect(a.labels).toEqual({ start: 0, value: 2 }); expect(a.words.slice(2)).toEqual([31, 65535]); expect(a.lines).toEqual([1, 3, 4, 5])
  })
  it('explains mistakes, with their line', () => {
    expect(assemble('MOV R1, #1\nJUMP 3').faults).toEqual([{ line: 2, text: 'This processor has no instruction called “JUMP”.' }])
    expect(faultsOf('MOV R1, 5')).toContain('Write a plain number with #')
    expect(faultsOf('MOV R1, #300')).toContain('does not fit')
    expect(faultsOf('JMP nowhere')).toContain('nowhere')
    expect(faultsOf('LOAD R9, [3]')).toContain('LOAD is written as')
    expect(faultsOf('a: HALT\na: HALT')).toContain('used twice')
    expect(faultsOf('NOP\n'.repeat(CELLS + 1))).toContain('cells')
  })
})

describe('processor', () => {
  it('does arithmetic in 16 bits', () => {
    expect(run('MOV R0, #7\nMOV R1, #5\nADD R0, R1\nHALT').registers[0]).toBe(12)
    expect(signed(run('MOV R0, #5\nSUB R0, #7\nHALT').registers[0])).toBe(-2)
    const over = run('LOAD R0, [big]\nADD R0, #1\nHALT\nbig: DATA 65535')
    expect(over.registers[0]).toBe(0); expect(over.flags).toEqual({ zero: true, negative: false, carry: true })
  })
  it('does logic on every bit', () => {
    const cpu = run('MOV R0, #0b1100\nMOV R1, R0\nMOV R2, R0\nAND R0, #0b1010\nOR R1, #0b1010\nXOR R2, #0b1010\nHALT')
    expect(cpu.registers.slice(0, 3)).toEqual([0b1000, 0b1110, 0b0110])
  })
  it('compares signed numbers', () => {
    for (const [a, b, zero, negative] of [[3, 3, true, false], [-1, 1, false, true], [1, -1, false, false], [-128, 127, false, true]] as const) expect(run(`MOV R0, #${a}\nCMP R0, #${b}\nHALT`).flags).toMatchObject({ zero, negative })
    expect(run('LOAD R0, [low]\nCMP R0, #1\nHALT\nlow: DATA -32768').flags.negative).toBe(true)
  })
  it('jumps only when it should', () => {
    for (const [jump, a, taken] of [['JZ', 0, true], ['JZ', 1, false], ['JNZ', 1, true], ['JNZ', 0, false], ['JN', -1, true], ['JN', 1, false], ['JMP', 0, true]] as const) expect(run(`MOV R0, #${a}\nCMP R0, #0\n${jump} yes\nMOV R3, #9\nyes: HALT`).registers[3], `${jump} ${a}`).toBe(taken ? 0 : 9)
  })
  it('reads and writes memory, directly and through a register', () => {
    const cpu = run('MOV R1, #20\nMOV R0, #42\nSTORE R0, [R1]\nLOAD R2, [20]\nSTORE R2, [21]\nLOAD R3, [R1]\nHALT')
    expect(cpu.memory.slice(20, 22)).toEqual([42, 42]); expect(cpu.registers[3]).toBe(42)
  })
  it('multiplies by repeated addition, and finds the largest number in a list', () => {
    expect(run('MOV R0, #6\nMOV R1, #7\nMOV R2, #0\nagain: ADD R2, R0\nSUB R1, #1\nJNZ again\nOUT R2\nHALT').output).toEqual([42])
    expect(run('MOV R1, #list\nLOAD R0, [R1]\nMOV R3, #4\nnext: ADD R1, #1\nLOAD R2, [R1]\nCMP R0, R2\nJN bigger\nJMP on\nbigger: MOV R0, R2\non: SUB R3, #1\nJNZ next\nOUT R0\nHALT\nlist: DATA 5\nDATA -9\nDATA 88\nDATA 12\nDATA 60').output).toEqual([88])
  })
  it('takes three stages for every instruction, and counts them', () => {
    const cpu = run('MOV R0, #1\nNOP\nHALT')
    expect([cpu.instructions, cpu.cycles]).toEqual([3, 9])
    expect(instruction(power(assemble('MOV R0, #1\nHALT').words)).registers[0]).toBe(1)
  })
  it('stops with a reason instead of crashing', () => {
    expect(run('MOV R0, #1\n' + 'NOP\n'.repeat(62) + 'NOP').fault).toContain('HALT')
    expect(run('JMP d\nd: DATA 65535').fault).toContain('not an instruction')
    expect(run('MOV R1, #99\nLOAD R0, [R1]\nHALT').fault).toContain('ends at 63')
    expect(run('a: JMP a', 100).halted).toBe(false)
  })
})
