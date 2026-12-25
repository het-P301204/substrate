import { describe, expect, it } from 'vitest'
import { abi, assemble, decode, encode, fields, hex, power, run, show, step, wordAt, type Riscv } from './riscv'

/** Every instruction and shorthand once, and the words that the LLVM assembler makes of it (riscv32, rv32im, without relaxing). */
const reference = `start:
add a0, a1, a2
sub t0, t1, t2
sll s0, s1, s2
slt x5, x6, x7
sltu a3, a4, a5
xor a0, a0, a0
srl s11, t6, t5
sra t3, t4, a7
or a0, zero, a1
and s3, s4, s5
mul a0, a1, a2
mulh a0, a1, a2
mulhsu a0, a1, a2
mulhu a0, a1, a2
div a0, a1, a2
divu a0, a1, a2
rem a0, a1, a2
remu a0, a1, a2
addi sp, sp, -16
slti a0, a1, 2047
sltiu a0, a1, -2048
xori a0, a1, 255
ori a0, a1, 1
andi a0, a1, 15
slli a0, a1, 31
srli a0, a1, 1
srai a0, a1, 7
lb a0, -1(s0)
lh a0, 2(sp)
lw ra, 12(sp)
lbu a0, 0(a1)
lhu a0, 6(a1)
sb a0, -1(s0)
sh a0, 2(sp)
sw ra, 12(sp)
beq a0, a1, start
bne a0, a1, end
blt a0, a1, start
bge a0, a1, end
bltu a0, a1, start
bgeu a0, a1, end
lui a0, 0x12345
auipc a0, 0xfffff
jal ra, start
jal zero, end
jalr ra, 4(t0)
ecall
ebreak
li a0, 5
li a0, -2048
li a0, 4096
li a0, 0x12345678
li a0, -1
li a0, 0xdeadbeef
mv a0, a1
not a0, a1
neg a0, a1
seqz a0, a1
snez a0, a1
nop
j start
jr t0
ret
beqz a0, end
bnez a0, end
bltz a0, end
bgez a0, end
blez a0, end
bgtz a0, end
bgt a0, a1, end
ble a0, a1, end
bgtu a0, a1, end
bleu a0, a1, end
end:`
const words = '00c58533 407302b3 01249433 007322b3 00f736b3 00a54533 01efddb3 411ede33 00b06533 015a79b3 02c58533 02c59533 02c5a533 02c5b533 02c5c533 02c5d533 02c5e533 02c5f533 ff010113 7ff5a513 8005b513 0ff5c513 0015e513 00f5f513 01f59513 0015d513 4075d513 fff40503 00211503 00c12083 0005c503 0065d503 fea40fa3 00a11123 00112623 f6b50ae3 08b51e63 f6b546e3 08b55a63 f6b562e3 08b57663 12345537 fffff517 f55ff0ef 07c0006f 004280e7 00000073 00100073 00500513 80000513 00001537 12345537 67850513 fff00513 deadc537 eef50513 00058513 fff5c513 40b00533 0015b513 00b03533 00000013 f09ff06f 00028067 00008067 02050463 02051263 02054063 00055e63 00a05c63 00a04a63 00a5c863 00a5d663 00a5e463 00a5f263'
const go = (source: string, limit?: number) => { const a = assemble(source); expect(a.faults).toEqual([]); return run(power(a), limit) }
const reg = (c: Riscv, name: string) => c.regs[abi.indexOf(name)]

describe('the assembler', () => {
  it('makes the same machine code as a real one', () => {
    const a = assemble(reference); expect(a.faults).toEqual([])
    const lines = reference.split('\n'), wanted = words.split(' ')
    expect(a.rows.map((r) => `${lines[r.line - 1]} ${hex(r.word)}`)).toEqual(a.rows.map((r, i) => `${lines[r.line - 1]} ${wanted[i]}`)); expect(a.rows).toHaveLength(wanted.length)
  })
  it('can read back what it wrote, and explains all 32 bits', () => {
    for (const r of assemble(reference).rows) { const d = decode(r.word)!; expect(encode(d.op, d), show(r.word)).toBe(r.word); expect(fields(r.word).map((f) => f.bits).join(''), show(r.word)).toBe(r.word.toString(2).padStart(32, '0')) }
    expect(show(0x00c58533)).toBe('add a0, a1, a2'); expect(show(0x00c12083)).toBe('lw ra, 12(sp)'); expect(show(0)).toBe('not an instruction'); expect(decode(0xffffffff)).toBeUndefined()
  })
  it('puts data in order, with the smallest byte first', () => {
    const a = assemble('.data\nn: .word 0x12345678, -1\nh: .half 7\nb: .byte 1, \'A\'\nt: .asciz "Hi\\n"\np: .zero 3\n.text\nnop')
    expect(a.faults).toEqual([]); expect(a.data).toEqual([0x78, 0x56, 0x34, 0x12, 255, 255, 255, 255, 7, 0, 1, 65, 72, 105, 10, 0, 0, 0, 0]); expect(a.labels).toMatchObject({ n: 0x800, h: 0x808, t: 0x80c })
    expect(assemble('.data\n.asciz "a # b, c"\n.text\n li a0, \'#\' # comment').data).toEqual([...new TextEncoder().encode('a # b, c'), 0])
  })
  it('uses one instruction where one is enough, and knows sections', () => {
    expect(assemble('li a0, 0xffffffff').rows.map((r) => show(r.word))).toEqual(['addi a0, zero, -1']); expect(assemble('li a0, 0x80000000').rows).toHaveLength(1)
    const a = assemble(".section .rodata\nc: .byte ',', ';', '#'\ns: .asciz \"a;b,c\"\n.section .text\nli a0, ','"); expect(a.faults).toEqual([]); expect(a.data).toEqual([44, 59, 35, 97, 59, 98, 44, 99, 0]); expect(a.rows).toHaveLength(1)
  })
  it.each([
    ['add a0, a1, 5', 'addi'], ['addi a0, a1, a2', 'write add'], ['addi a0, a0, 5000', 'li'], ['lw a0, name\n.data\nname: .word 1', 'la t0, name'], ['lw a0, 4', 'distance and a register'], ['jump x', 'no instruction called'], ['j nowhere', 'no label'], ['add a0, a1, b9', 'not a register'],
    ['x: nop\nx: nop', 'used twice'], ['a0: nop', 'name of a register'], ['.word 1', '.data'], ['.data\nadd a0, a0, a0', '.text'], ['.data\n.byte 1\n.word 2', 'divided by 4'], ['.data\n.byte 300', 'does not fit'], ['li a0, 5000000000', '32 bits'], ['slli a0, a0, 32', '0 to 31'], ['.align 2', 'does not know'], ['add a0,,a1, a2', 'comma too many'], ['add a0, a1, a2,', 'comma too many'], ['nop 5', 'written as'], ['li a0, 5 ; li a1, 6', 'one instruction on each line'], ['j 3', 'odd address'], ['j 0x10000000', 'too far'], ['.data\n.word toString', 'no label'],
  ])('explains the mistake in “%s”', (source, says) => { const { faults } = assemble(source); expect(faults).toHaveLength(1); expect(faults[0].text).toContain(says) })
})

describe('the processor', () => {
  it('calculates as the specification says, also at the edges', () => {
    const two = (name: string, a: number, b: number) => reg(run(power(assemble(`li a1, ${a}\nli a2, ${b}\n${name} a0, a1, a2\nebreak`))), 'a0')
    const low = -(2 ** 31), high = 2 ** 31 - 1
    for (const [name, a, b, want] of [['add', high, 1, low], ['sub', low, 1, high], ['sll', 1, 33, 2], ['srl', -1, 28, 15], ['sra', -16, 2, -4], ['slt', -1, 1, 1], ['sltu', -1, 1, 0], ['mul', 65536, 65536, 0], ['mulh', -1, -1, 0], ['mulhu', -1, -1, -2], ['mulhsu', -1, -1, -1],
      ['div', -7, 2, -3], ['rem', -7, 2, -1], ['div', 5, 0, -1], ['rem', 5, 0, 5], ['div', low, -1, low], ['rem', low, -1, 0], ['divu', -1, 2, high], ['remu', -1, 10, 5], ['divu', 5, 0, -1], ['remu', 5, 0, 5]] as const) expect(two(name, a, b), `${name} ${a} ${b}`).toBe(want)
    expect(Object.is(two('rem', -4, 2), -0)).toBe(false)
  })
  it('loads bytes with and without a sign, and never changes zero', () => {
    const c = go('.data\nn: .word 0x800000ff\n.text\nla t0, n\nlb a0, 0(t0)\nlbu a1, 0(t0)\nlh a2, 2(t0)\nlhu a3, 2(t0)\nli zero, 5\nebreak')
    expect(['a0', 'a1', 'a2', 'a3', 'zero'].map((r) => reg(c, r))).toEqual([-1, 255, -32768, 32768, 0])
  })
  it('calls functions, uses the stack and ends properly', () => {
    const c = go('main:\nli a0, 5\ncall fact\nmv s0, a0\nli a7, 1\necall\nli a0, 0\nli a7, 93\necall\nfact:\naddi sp, sp, -16\nsw ra, 12(sp)\nsw s0, 8(sp)\nmv s0, a0\nli a0, 1\nblez s0, done\naddi a0, s0, -1\ncall fact\nmul a0, a0, s0\ndone:\nlw s0, 8(sp)\nlw ra, 12(sp)\naddi sp, sp, 16\nret')
    expect(c).toMatchObject({ output: '120', exit: 0, halted: true, deepest: 0x1000 - 6 * 16 }); expect(reg(c, 's0')).toBe(120); expect(reg(c, 'sp')).toBe(0x1000)
  })
  it('prints through the system', () => { expect(go('.data\nt: .ascii "Hello\\n"\n.text\nli a0, 1\nla a1, t\nli a2, 6\nli a7, 64\necall\nmv s1, a0\nli a7, 93\nli a0, 3\necall')).toMatchObject({ output: 'Hello\n', exit: 3 }) })
  it.each([
    ['nop', 'last instruction'], ['li t0, 2\nlw a0, 0(t0)', 'divided by 4'], ['li t0, 0x2000\nlw a0, 0(t0)', 'no memory'], ['sw a0, 0(zero)', 'belongs to the program'], ['sw a0, 0(sp)', 'above the stack'], ['f: addi sp, sp, -16\nsw ra, 12(sp)\ncall f', 'grown down into the data'], ['li a7, 99\necall', 'no call number 99'], ['li t0, 0x400\njr t0', 'no program at'],
  ])('stops with a reason: “%s”', (source, says) => { const c = go(source); expect(c.halted).toBe(true); expect(c.fault).toContain(says) })
  it('leaves earlier states alone, so that one can go back', () => { const first = power(assemble('li t0, 0x900\nli a0, 7\nsw a0, 0(t0)\nebreak')), late = run(first); expect(wordAt(late, 0x900)).toBe(7); expect(wordAt(first, 0x900)).toBe(0); expect(step(first).regs).not.toBe(first.regs) })
})
