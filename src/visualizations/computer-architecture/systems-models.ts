/** Instructions, bytes, addresses and caches, as plain calculations. */
import type { Frame } from '../types'

/* ---- Instructions of three processors ---- */
export type Isa = 'riscv' | 'arm64' | 'x86'
export type Deed = 'add' | 'number' | 'and' | 'load' | 'store' | 'branch' | 'call'
/** One piece of the instruction, from the left: its bits, its name, and what it says. */
export interface Piece { name: string; bits: string; means: string }
export interface Instruction { asm: string; /** As they lie in memory. */ bytes: string; pieces: Piece[]; /** What the processor does, in order. */ does: string[] }
const p = (name: string, bits: string, means: string): Piece => ({ name, bits: bits.replace(/ /g, ''), means })
const small = (n: number, width: number) => (n < 0 ? n + 2 ** width : n).toString(2).padStart(width, '0')

/** Every line was assembled with LLVM, and its bytes copied from the object file. A test puts the pieces back together. */
export const instructions: Record<Isa, Record<Deed, Instruction>> = {
  riscv: {
    add: { asm: 'add a0, a1, a2', bytes: '33 85 c5 00', pieces: [p('funct7', '0000000', 'add, and not sub'), p('rs2', small(12, 5), 'second input: a2'), p('rs1', small(11, 5), 'first input: a1'), p('funct3', '000', 'add or sub'), p('rd', small(10, 5), 'result: a0'), p('opcode', '0110011', 'a sum with registers')], does: ['Read a1 and a2.', 'Add them in the ALU.', 'Write the sum to a0. No flags: RISC-V has none.'] },
    number: { asm: 'addi a0, a1, 5', bytes: '13 85 55 00', pieces: [p('imm', small(5, 12), 'the number 5'), p('rs1', small(11, 5), 'input: a1'), p('funct3', '000', 'add'), p('rd', small(10, 5), 'result: a0'), p('opcode', '0010011', 'a sum with a number')], does: ['Read a1, and take the 5 out of the instruction.', 'Add them.', 'Write the sum to a0.'] },
    and: { asm: 'and a0, a1, a2', bytes: '33 f5 c5 00', pieces: [p('funct7', '0000000', 'the plain form'), p('rs2', small(12, 5), 'second input: a2'), p('rs1', small(11, 5), 'first input: a1'), p('funct3', '111', 'and'), p('rd', small(10, 5), 'result: a0'), p('opcode', '0110011', 'a sum with registers')], does: ['Read a1 and a2.', 'Keep the bits that are 1 in both.', 'Write the result to a0.'] },
    load: { asm: 'lw a0, 8(a1)', bytes: '03 a5 85 00', pieces: [p('imm', small(8, 12), 'distance: 8 bytes'), p('rs1', small(11, 5), 'address: a1'), p('funct3', '010', 'four bytes'), p('rd', small(10, 5), 'goes to a0'), p('opcode', '0000011', 'load')], does: ['Read a1 and add 8. That is the address.', 'Fetch four bytes from memory.', 'Write them to a0.'] },
    store: { asm: 'sw a0, 8(a1)', bytes: '23 a4 a5 00', pieces: [p('imm, upper part', '0000000', 'distance, first part'), p('rs2', small(10, 5), 'what to store: a0'), p('rs1', small(11, 5), 'address: a1'), p('funct3', '010', 'four bytes'), p('imm, lower part', '01000', 'distance, second part: 8'), p('opcode', '0100011', 'store')], does: ['Read a1 and add 8. That is the address.', 'Read a0.', 'Write its four bytes to memory. No register changes.'] },
    branch: { asm: 'beq a0, a1, 16 bytes on', bytes: '63 08 b5 00', pieces: [p('imm, upper part', '0000000', 'distance, first part'), p('rs2', small(11, 5), 'second: a1'), p('rs1', small(10, 5), 'first: a0'), p('funct3', '000', 'if equal'), p('imm, lower part', '10000', 'distance, second part: 16'), p('opcode', '1100011', 'branch')], does: ['Read a0 and a1, and compare them.', 'Equal: add 16 to the program counter.', 'Not equal: add 4, as always.'] },
    call: { asm: 'jal ra, 16 bytes on', bytes: 'ef 00 00 01', pieces: [p('imm, with its bits rearranged', '00000001000000000000', 'distance: 16'), p('rd', '00001', 'way back: ra'), p('opcode', '1101111', 'jump and link')], does: ['Write the address of the next instruction to ra.', 'Add 16 to the program counter.', 'A ret will later jump to the address in ra.'] },
  },
  arm64: {
    add: { asm: 'add x0, x1, x2', bytes: '20 00 02 8b', pieces: [p('sf', '1', '64 bits'), p('opcode', '00 01011 00 0', 'add registers'), p('Rm', small(2, 5), 'second input: x2'), p('shift', '000000', 'not shifted'), p('Rn', small(1, 5), 'first input: x1'), p('Rd', small(0, 5), 'result: x0')], does: ['Read x1 and x2. The second could be shifted on the way.', 'Add them in the ALU.', 'Write the sum to x0. Flags change only with adds.'] },
    number: { asm: 'add x0, x1, #5', bytes: '20 14 00 91', pieces: [p('sf', '1', '64 bits'), p('opcode', '00 100010 0', 'add a number'), p('imm12', small(5, 12), 'the number 5'), p('Rn', small(1, 5), 'input: x1'), p('Rd', small(0, 5), 'result: x0')], does: ['Read x1, and take the 5 out of the instruction.', 'Add them.', 'Write the sum to x0.'] },
    and: { asm: 'and x0, x1, x2', bytes: '20 00 02 8a', pieces: [p('sf', '1', '64 bits'), p('opcode', '00 01010 00 0', 'and'), p('Rm', small(2, 5), 'second input: x2'), p('shift', '000000', 'not shifted'), p('Rn', small(1, 5), 'first input: x1'), p('Rd', small(0, 5), 'result: x0')], does: ['Read x1 and x2.', 'Keep the bits that are 1 in both.', 'Write the result to x0.'] },
    load: { asm: 'ldr w0, [x1, #8]', bytes: '20 08 40 b9', pieces: [p('size', '10', 'four bytes'), p('opcode', '111001 01', 'load'), p('imm12', small(2, 12), 'distance: 2 × 4 bytes'), p('Rn', small(1, 5), 'address: x1'), p('Rt', small(0, 5), 'goes to w0')], does: ['Read x1 and add 8. That is the address.', 'Fetch four bytes from memory.', 'Write them to w0, the lower half of x0.'] },
    store: { asm: 'str w0, [x1, #8]', bytes: '20 08 00 b9', pieces: [p('size', '10', 'four bytes'), p('opcode', '111001 00', 'store'), p('imm12', small(2, 12), 'distance: 2 × 4 bytes'), p('Rn', small(1, 5), 'address: x1'), p('Rt', small(0, 5), 'what to store: w0')], does: ['Read x1 and add 8. That is the address.', 'Read w0.', 'Write its four bytes to memory. No register changes.'] },
    branch: { asm: 'b.eq 16 bytes on', bytes: '80 00 00 54', pieces: [p('opcode', '01010100', 'branch on a condition'), p('imm19', small(4, 19), 'distance: 4 × 4 bytes'), p('fixed', '0', 'always 0 here'), p('cond', '0000', 'if equal')], does: ['Look at the zero flag. An earlier cmp has set it.', 'Set: add 16 to the program counter.', 'Not set: add 4, as always.'] },
    call: { asm: 'bl 16 bytes on', bytes: '04 00 00 94', pieces: [p('opcode', '100101', 'branch with link'), p('imm26', small(4, 26), 'distance: 4 × 4 bytes')], does: ['Write the address of the next instruction to x30.', 'Add 16 to the program counter.', 'A ret will later jump to the address in x30.'] },
  },
  x86: {
    add: { asm: 'add rax, rbx', bytes: '48 01 d8', pieces: [p('REX', '01001000', 'use 64 bits'), p('opcode', '00000001', 'add a register to a register or memory'), p('mod', '11', 'both are registers'), p('reg', '011', 'second input: rbx'), p('r/m', '000', 'first input and result: rax')], does: ['Read rax and rbx.', 'Add them in the ALU.', 'Write the sum over rax, and set the flags.'] },
    number: { asm: 'add rax, 5', bytes: '48 83 c0 05', pieces: [p('REX', '01001000', 'use 64 bits'), p('opcode', '10000011', 'a sum with a small number'), p('mod', '11', 'the input is a register'), p('opcode, more', '000', 'the sum is: add'), p('r/m', '000', 'input and result: rax'), p('imm8', small(5, 8), 'the number 5')], does: ['Read rax, and take the 5 out of the instruction.', 'Add them.', 'Write the sum over rax, and set the flags.'] },
    and: { asm: 'and rax, rbx', bytes: '48 21 d8', pieces: [p('REX', '01001000', 'use 64 bits'), p('opcode', '00100001', 'and'), p('mod', '11', 'both are registers'), p('reg', '011', 'second input: rbx'), p('r/m', '000', 'first input and result: rax')], does: ['Read rax and rbx.', 'Keep the bits that are 1 in both.', 'Write the result over rax, and set the flags.'] },
    load: { asm: 'mov eax, [rbx + 8]', bytes: '8b 43 08', pieces: [p('opcode', '10001011', 'move into a register'), p('mod', '01', 'memory, with a short distance'), p('reg', '000', 'goes to eax'), p('r/m', '011', 'address: rbx'), p('disp8', small(8, 8), 'distance: 8 bytes')], does: ['Read rbx and add 8. That is the address.', 'Fetch four bytes from memory.', 'Write them to eax. The upper half of rax becomes 0.'] },
    store: { asm: 'mov [rbx + 8], eax', bytes: '89 43 08', pieces: [p('opcode', '10001001', 'move out of a register'), p('mod', '01', 'memory, with a short distance'), p('reg', '000', 'what to store: eax'), p('r/m', '011', 'address: rbx'), p('disp8', small(8, 8), 'distance: 8 bytes')], does: ['Read rbx and add 8. That is the address.', 'Read eax.', 'Write its four bytes to memory. No register changes.'] },
    branch: { asm: 'je 16 bytes on', bytes: '74 0e', pieces: [p('opcode', '01110100', 'jump if equal, short'), p('rel8', small(14, 8), '14 from the next instruction')], does: ['Look at the zero flag. An earlier cmp has set it.', 'Set: add the distance to the address of the next instruction.', 'Not set: simply go on there.'] },
    call: { asm: 'call 16 bytes on', bytes: 'e8 0b 00 00 00', pieces: [p('opcode', '11101000', 'call, near'), p('rel32', '00001011 00000000 00000000 00000000', '11 from the next instruction, low byte first')], does: ['Make room on the stack, and write the address of the next instruction there.', 'Add the distance to the instruction pointer.', 'A ret will later take the address from the stack.'] },
  },
}
/** The pieces, joined. For RISC-V and ARM64 that is the word, for x86 the row of bytes. */
export const joined = (x: Instruction) => x.pieces.map((y) => y.bits).join('')

/* ---- Bytes in memory ---- */
export type Kind = 'number' | 'text' | 'record' | 'list'
export interface Cell { byte: number; owner: string; /** Nobody uses it: only there to keep addresses even. */ gap?: boolean }
export const START = 0x1000
export function layout(kind: Kind, big: boolean, n = 0x12345678) {
  const put = (value: number, size: number, owner: string): Cell[] => { const b = Array.from({ length: size }, (_, i) => ({ byte: Math.floor((value < 0 ? value + 2 ** (8 * size) : value) / 256 ** i) & 255, owner })); return big ? b.reverse() : b }
  const gap = (size: number): Cell[] => Array.from({ length: size }, () => ({ byte: 0, owner: 'gap', gap: true }))
  const cells = kind === 'number' ? put(n, 4, 'number')
    : kind === 'text' ? [...new TextEncoder().encode('Hé 👋')].map((byte, i): Cell => ({ byte, owner: i === 0 ? 'H' : i < 3 ? 'é' : i === 3 ? 'space' : '👋' })).concat({ byte: 0, owner: 'end' })
    : kind === 'record' ? [...put(65, 1, 'grade'), ...gap(3), ...put(1000, 4, 'points'), ...put(7, 2, 'level'), ...gap(2)]
    : [1, 2, 3].flatMap((v, i) => put(v, 4, `item ${i}`))
  return { kind, big, cells }
}
export type LayoutState = ReturnType<typeof layout>

/* ---- Address translation ---- */
/** A small machine: 16-bit addresses, pages of 256 bytes, and a table in two levels of 16 entries. */
export interface Entry { frame: number; write: boolean; /** On the drive, not in memory. */ away?: boolean }
export const tables: Record<number, Record<number, Entry>> = {
  0: { 0: { frame: 0x2a, write: false }, 1: { frame: 0x2b, write: false } },
  1: { 0: { frame: 0x07, write: true }, 1: { frame: 0x31, write: true }, 2: { frame: 0, write: true, away: true } },
  15: { 14: { frame: 0x12, write: true }, 15: { frame: 0x13, write: true } },
}
export const areaOf = (v: number) => (v >> 12 === 0 ? 'program' : v >> 12 === 1 ? 'data' : v >> 12 === 15 ? 'stack' : 'nothing')
export interface Translation { v: number; first: number; second: number; offset: number; stage: 'split' | 'tlb' | 'first' | 'second' | 'fill' | 'done' | 'fault'; hit?: boolean; entry?: Entry; physical?: number; reads: number; why?: string }
export function translate(v: number, write: boolean, warm: boolean): Frame<Translation>[] {
  const first = v >> 12, second = (v >> 8) & 15, offset = v & 255, table = tables[first], entry = table?.[second], h = (n: number, w = 2) => n.toString(16).toUpperCase().padStart(w, '0')
  const base: Translation = { v, first, second, offset, stage: 'split', reads: 0 }, out: Frame<Translation>[] = []
  const add = (text: string, lit: string[], change: Partial<Translation>) => out.push({ text, lit, state: { ...(out.at(-1)?.state ?? base), ...change } })
  add(`The program wants to ${write ? 'write to' : 'read'} address ${h(v, 4)}. The last two digits, ${h(offset)}, say where inside the page. They will not change. The first two say which page.`, ['address'], {})
  const known = warm && entry && !entry.away
  add(known ? `The TLB remembers page ${h(v >> 8)}. No table has to be read.` : `The TLB does not know page ${h(v >> 8)}. The processor has to look into the tables in memory.`, ['address', 'tlb'], { stage: 'tlb', hit: !!known, entry: known ? entry : undefined })
  const refuse = (why: string, text: string, lit: string[]) => add(text, [...lit, 'fault'], { stage: 'fault', why })
  if (!known) {
    if (!table) { add(`Entry ${h(first, 1)} of the first table is empty. Nothing belongs there.`, ['first'], { stage: 'first', reads: 1 }); refuse('not mapped', 'The processor raises a page fault. The kernel finds no reason for this address, and ends the program. On Linux it says “segmentation fault”.', []); return out }
    add(`Entry ${h(first, 1)} of the first table leads to a second table.`, ['first', 'second'], { stage: 'first', reads: 1 })
    if (!entry) { add(`Entry ${h(second, 1)} of the second table is empty.`, ['second'], { stage: 'second', reads: 2 }); refuse('not mapped', 'A page fault. The kernel finds no reason for this address, and ends the program.', []); return out }
    add(entry.away ? `Entry ${h(second, 1)} says: this page is not in memory now.` : `Entry ${h(second, 1)} holds the answer: frame ${h(entry.frame)}${entry.write ? '' : ', read only'}.`, ['second'], { stage: 'second', reads: 2, entry })
    if (entry.away) { refuse('on the drive', 'A page fault. The kernel brings the page from the drive, writes its place into the table, and lets the program try the same instruction again. The program notices nothing but the time.', ['memory']); return out }
    add('The TLB keeps the answer for next time. The one that was not used for longest is dropped.', ['tlb', 'second'], { stage: 'fill' })
  }
  if (write && !entry!.write) { refuse('not allowed', `The page may only be read. The processor raises a page fault, and the kernel ends the program. That is how the program’s own code is protected.`, []); return out }
  const physical = (entry!.frame << 8) | offset
  add(`Frame ${h(entry!.frame)} and place ${h(offset)} make the physical address ${h(physical, 4)}. Only now does the request go to memory.`, ['memory', 'address'], { stage: 'done', physical, reads: out.at(-1)!.state.reads + 1 })
  return out
}

/* ---- Cache coherence, MESI ---- */
export type Mesi = 'M' | 'E' | 'S' | 'I'
export interface Copy { state: Mesi; /** One number, or the two neighbours of the last story. */ value?: number[] }
export interface Coherence { copies: [Copy, Copy]; memory: number[]; bus?: string; who?: 0 | 1; op?: string; messages: number; from?: 'memory' | 'other' }
export type Story = 'share' | 'fight' | 'alone' | 'false'
/** Core, and what it does: r reads, w writes the next number. */
export const stories: Record<Story, [core: 0 | 1, deed: 'r' | 'w'][]> = { share: [[0, 'r'], [1, 'r'], [0, 'r'], [1, 'r'], [0, 'w'], [1, 'r']], fight: [[0, 'w'], [1, 'w'], [0, 'w'], [1, 'w'], [0, 'w'], [1, 'w']], alone: [[0, 'r'], [0, 'w'], [0, 'w'], [0, 'r'], [0, 'w'], [0, 'r']], false: [[0, 'w'], [1, 'w'], [0, 'w'], [1, 'w'], [0, 'r'], [1, 'r']] }
export function coherence(story: Story): Frame<Coherence>[] {
  const names = ['Core A', 'Core B'], parts = ['a', 'b'], shared = story !== 'false', same = (a: number[]) => [...a]
  let x: Coherence = { copies: [{ state: 'I' }, { state: 'I' }], memory: shared ? [5] : [5, 5], messages: 0 }, last = 5
  const out: Frame<Coherence>[] = [{ text: shared ? 'One number lies in memory: 5. Neither cache has a copy yet.' : 'Two different numbers lie side by side, in the same line of 64 bytes. Core A uses only the first, core B only the second.', lit: ['memory'], state: x }]
  for (const [who, deed] of stories[story]) {
    const other = (1 - who) as 0 | 1, mine = x.copies[who], theirs = x.copies[other], copies: [Copy, Copy] = [{ ...x.copies[0] }, { ...x.copies[1] }], me = names[who], them = names[other]
    let text = '', bus: string | undefined, memory = x.memory, from: Coherence['from']
    if (deed === 'r') {
      if (mine.state !== 'I') text = `${me} reads. It has a valid copy, so nobody else has to be asked.`
      else if (theirs.state === 'I') { copies[who] = { state: 'E', value: same(memory) }; bus = 'read'; from = 'memory'; text = `${me} reads. Nobody else has the line, so it comes from memory. ${me} holds it exclusively.` }
      else { const dirty = theirs.state === 'M'; if (dirty) memory = theirs.value!; copies[other].state = 'S'; copies[who] = { state: 'S', value: same(theirs.value!) }; bus = 'read'; from = 'other'; text = `${me} reads. ${them} hears the request${dirty ? ', hands over its newer value, and memory is brought up to date' : ' and answers'}. Now both share the line.` }
    } else {
      last += 1
      if (mine.state === 'M' || mine.state === 'E') text = `${me} writes ${last}. ${mine.state === 'E' ? 'Nobody else has a copy, so it can write without asking.' : 'The line is already its own.'} Memory still holds the old value.`
      else { bus = mine.state === 'S' ? 'invalidate' : 'read to write'; if (theirs.state === 'M') memory = theirs.value!; from = mine.state === 'S' ? undefined : theirs.state !== 'I' ? 'other' : 'memory'; text = `${me} wants to write ${last}. It ${mine.state === 'S' ? 'tells the other cache to forget its copy' : `asks for the line${theirs.state === 'I' ? '' : `, and ${them} has to hand it over`}`}. Then it writes.` }
      const line = same(mine.state !== 'I' ? mine.value! : theirs.state === 'M' ? theirs.value! : memory)
      line[shared ? 0 : who] = last; copies[who] = { state: 'M', value: line }; copies[other] = { state: 'I', value: copies[other].value }
      if (!shared) text += ' The two numbers have nothing to do with each other, but the caches know only lines.'
    }
    x = { copies, memory, bus, who, op: deed === 'r' ? 'reads' : `writes ${last}`, messages: x.messages + (bus ? 1 : 0), from }
    out.push({ text, lit: [parts[who], ...(bus ? ['bus', ...(from === 'memory' ? ['memory'] : [parts[other]])] : [])], state: x })
  }
  return out
}
