/** A 32-bit RISC-V processor: the base integer instructions (RV32I) with multiplication and division (M), as the specification describes them.
    One instruction after the other. No pipeline, no privilege levels, no interrupts, no compressed instructions. */

export const SIZE = 4096, CODE = 0, DATA = 0x800, TOP = 0x1000
export const abi = ['zero', 'ra', 'sp', 'gp', 'tp', 't0', 't1', 't2', 's0', 's1', 'a0', 'a1', 'a2', 'a3', 'a4', 'a5', 'a6', 'a7', 's2', 's3', 's4', 's5', 's6', 's7', 's8', 's9', 's10', 's11', 't3', 't4', 't5', 't6']
export const hex = (n: number, digits = 8) => (n >>> 0).toString(16).padStart(digits, '0')
export const address = (n: number) => `0x${hex(n, 4)}`

export type Format = 'R' | 'I' | 'S' | 'B' | 'U' | 'J'
/** How it is written: three registers, a register and a number, memory, and so on. */
type Form = 'rrr' | 'rri' | 'shift' | 'load' | 'store' | 'branch' | 'upper' | 'jal' | 'jalr' | 'system'
export interface Op { name: string; format: Format; form: Form; opcode: number; f3?: number; f7?: number; does: string }
const op = (name: string, format: Format, form: Form, opcode: number, f3: number | undefined, f7: number | undefined, does: string): Op => ({ name, format, form, opcode, f3, f7, does })

/** The whole instruction set. The reference on the page is made from this list. */
export const ops: Op[] = [
  op('add', 'R', 'rrr', 0x33, 0, 0, 'Add two registers.'), op('sub', 'R', 'rrr', 0x33, 0, 0x20, 'Take the second register from the first.'),
  op('sll', 'R', 'rrr', 0x33, 1, 0, 'Shift left. Each step doubles.'), op('slt', 'R', 'rrr', 0x33, 2, 0, '1 if the first is smaller, else 0.'), op('sltu', 'R', 'rrr', 0x33, 3, 0, 'The same, read without a sign.'),
  op('xor', 'R', 'rrr', 0x33, 4, 0, 'Bits that differ.'), op('srl', 'R', 'rrr', 0x33, 5, 0, 'Shift right, filling with zeros.'), op('sra', 'R', 'rrr', 0x33, 5, 0x20, 'Shift right, keeping the sign.'),
  op('or', 'R', 'rrr', 0x33, 6, 0, 'Bits that are 1 in either.'), op('and', 'R', 'rrr', 0x33, 7, 0, 'Bits that are 1 in both.'),
  op('mul', 'R', 'rrr', 0x33, 0, 1, 'Multiply, and keep the lower 32 bits.'), op('mulh', 'R', 'rrr', 0x33, 1, 1, 'The upper 32 bits of the product.'), op('mulhsu', 'R', 'rrr', 0x33, 2, 1, 'The same, with the second number read without a sign.'), op('mulhu', 'R', 'rrr', 0x33, 3, 1, 'The same, both without a sign.'),
  op('div', 'R', 'rrr', 0x33, 4, 1, 'Divide, rounding towards zero. By zero it gives −1.'), op('divu', 'R', 'rrr', 0x33, 5, 1, 'Divide without signs.'), op('rem', 'R', 'rrr', 0x33, 6, 1, 'What is left after dividing.'), op('remu', 'R', 'rrr', 0x33, 7, 1, 'The same, without signs.'),
  op('addi', 'I', 'rri', 0x13, 0, undefined, 'Add a small number.'), op('slti', 'I', 'rri', 0x13, 2, undefined, '1 if smaller than the number, else 0.'), op('sltiu', 'I', 'rri', 0x13, 3, undefined, 'The same, without a sign.'),
  op('xori', 'I', 'rri', 0x13, 4, undefined, 'Bits that differ from the number.'), op('ori', 'I', 'rri', 0x13, 6, undefined, 'Bits that are 1 in either.'), op('andi', 'I', 'rri', 0x13, 7, undefined, 'Bits that are 1 in both.'),
  op('slli', 'I', 'shift', 0x13, 1, 0, 'Shift left by a fixed number of places.'), op('srli', 'I', 'shift', 0x13, 5, 0, 'Shift right, filling with zeros.'), op('srai', 'I', 'shift', 0x13, 5, 0x20, 'Shift right, keeping the sign.'),
  op('lb', 'I', 'load', 0x03, 0, undefined, 'Load one byte, with its sign.'), op('lh', 'I', 'load', 0x03, 1, undefined, 'Load two bytes, with their sign.'), op('lw', 'I', 'load', 0x03, 2, undefined, 'Load a word of four bytes.'), op('lbu', 'I', 'load', 0x03, 4, undefined, 'Load one byte, without a sign.'), op('lhu', 'I', 'load', 0x03, 5, undefined, 'Load two bytes, without a sign.'),
  op('sb', 'S', 'store', 0x23, 0, undefined, 'Store the lowest byte.'), op('sh', 'S', 'store', 0x23, 1, undefined, 'Store the lowest two bytes.'), op('sw', 'S', 'store', 0x23, 2, undefined, 'Store a word of four bytes.'),
  op('beq', 'B', 'branch', 0x63, 0, undefined, 'Go there if both are equal.'), op('bne', 'B', 'branch', 0x63, 1, undefined, 'Go there if they differ.'), op('blt', 'B', 'branch', 0x63, 4, undefined, 'Go there if the first is smaller.'), op('bge', 'B', 'branch', 0x63, 5, undefined, 'Go there if the first is equal or larger.'), op('bltu', 'B', 'branch', 0x63, 6, undefined, 'Smaller, without signs.'), op('bgeu', 'B', 'branch', 0x63, 7, undefined, 'Equal or larger, without signs.'),
  op('lui', 'U', 'upper', 0x37, undefined, undefined, 'Put a number into the upper 20 bits.'), op('auipc', 'U', 'upper', 0x17, undefined, undefined, 'The same, plus the address of this instruction.'),
  op('jal', 'J', 'jal', 0x6f, undefined, undefined, 'Remember the next address, and jump.'), op('jalr', 'I', 'jalr', 0x67, 0, undefined, 'The same, to an address in a register.'),
  op('ecall', 'I', 'system', 0x73, 0, 0, 'Ask the system for something.'), op('ebreak', 'I', 'system', 0x73, 0, 1, 'Stop here, for a debugger.'),
]
const byName = new Map(ops.map((o) => [o.name, o]))
/** Names that the assembler replaces by one or two real instructions. */
export const shorthands: [written: string, becomes: string][] = [
  ['li a0, 5', 'addi a0, zero, 5. A large number needs lui and addi.'], ['la a0, name', 'auipc and addi: the address of a label'], ['mv a0, a1', 'addi a0, a1, 0'], ['not a0, a1', 'xori a0, a1, -1'], ['neg a0, a1', 'sub a0, zero, a1'], ['nop', 'addi zero, zero, 0'],
  ['j name', 'jal zero, name'], ['call name', 'jal ra, name'], ['ret', 'jalr zero, 0(ra)'], ['beqz a0, name', 'beq a0, zero, name. Likewise bnez, bltz, bgez, blez, bgtz.'], ['bgt a0, a1, name', 'blt a1, a0, name. Likewise ble, bgtu, bleu.'], ['seqz a0, a1', 'sltiu a0, a1, 1. Likewise snez.'],
]
export const mnemonics = [...ops.map((o) => o.name), 'li', 'la', 'mv', 'not', 'neg', 'nop', 'j', 'jr', 'call', 'ret', 'beqz', 'bnez', 'bltz', 'bgez', 'blez', 'bgtz', 'bgt', 'ble', 'bgtu', 'bleu', 'seqz', 'snez']

/* ---- Bits ---- */

export function encode(o: Op, { rd = 0, rs1 = 0, rs2 = 0, imm = 0 }: { rd?: number; rs1?: number; rs2?: number; imm?: number }): number {
  const f3 = (o.f3 ?? 0) << 12, a = rs1 << 15, b = rs2 << 20, d = rd << 7
  const word = o.format === 'R' ? ((o.f7 ?? 0) << 25) | b | a | f3 | d
    : o.format === 'I' ? (o.form === 'shift' ? ((o.f7! << 5) | (imm & 31)) << 20 : o.form === 'system' ? o.f7! << 20 : (imm & 0xfff) << 20) | a | f3 | d
    : o.format === 'S' ? (((imm >> 5) & 0x7f) << 25) | b | a | f3 | ((imm & 31) << 7)
    : o.format === 'B' ? (((imm >> 12) & 1) << 31) | (((imm >> 5) & 0x3f) << 25) | b | a | f3 | (((imm >> 1) & 15) << 8) | (((imm >> 11) & 1) << 7)
    : o.format === 'U' ? (imm & 0xfffff) << 12 | d
    : (((imm >> 20) & 1) << 31) | (((imm >> 1) & 0x3ff) << 21) | (((imm >> 11) & 1) << 20) | (((imm >> 12) & 0xff) << 12) | d
  return (word | o.opcode) >>> 0
}
export interface Decoded { op: Op; rd: number; rs1: number; rs2: number; /** For lui and auipc: the 20 bits themselves. */ imm: number }
export function decode(word: number): Decoded | undefined {
  const opcode = word & 0x7f, f3 = (word >>> 12) & 7, f7 = word >>> 25, rd = (word >>> 7) & 31, rs1 = (word >>> 15) & 31, rs2 = (word >>> 20) & 31, s = word | 0
  const found = ops.find((o) => o.opcode === opcode && (o.f3 === undefined || o.f3 === f3) && (o.form === 'system' ? word >>> 20 === o.f7 && !rd && !rs1 : o.f7 === undefined || o.f7 === f7))
  if (!found) return
  const imm = found.format === 'I' ? (found.form === 'shift' ? rs2 : s >> 20) : found.format === 'S' ? ((s >> 25) << 5) | rd : found.format === 'B' ? ((s >> 31) << 12) | ((word >>> 7 & 1) << 11) | (((word >>> 25) & 0x3f) << 5) | (((word >>> 8) & 15) << 1) : found.format === 'U' ? word >>> 12 : found.format === 'J' ? ((s >> 31) << 20) | (((word >>> 12) & 0xff) << 12) | (((word >>> 20) & 1) << 11) | (((word >>> 21) & 0x3ff) << 1) : 0
  return { op: found, rd, rs1, rs2, imm }
}
/** An instruction word as you would write it. `at` turns distances into addresses. */
export function show(word: number, at?: number): string {
  const d = decode(word); if (!d) return 'not an instruction'
  const { op: o, rd, rs1, rs2, imm } = d, r = (n: number) => abi[n], place = at === undefined ? `${imm >= 0 ? '+' : ''}${imm}` : address(at + imm)
  switch (o.form) {
    case 'rrr': return `${o.name} ${r(rd)}, ${r(rs1)}, ${r(rs2)}`
    case 'rri': case 'shift': return `${o.name} ${r(rd)}, ${r(rs1)}, ${imm}`
    case 'load': return `${o.name} ${r(rd)}, ${imm}(${r(rs1)})`
    case 'store': return `${o.name} ${r(rs2)}, ${imm}(${r(rs1)})`
    case 'branch': return `${o.name} ${r(rs1)}, ${r(rs2)}, ${place}`
    case 'upper': return `${o.name} ${r(rd)}, 0x${imm.toString(16)}`
    case 'jal': return `${o.name} ${r(rd)}, ${place}`
    case 'jalr': return `${o.name} ${r(rd)}, ${imm}(${r(rs1)})`
    default: return o.name
  }
}
export interface Field { name: string; high: number; low: number; bits: string; means: string }
/** The parts of an instruction word, from the left. */
export function fields(word: number): Field[] {
  const d = decode(word); if (!d) return []
  const { op: o } = d, f = (name: string, high: number, low: number, means: string): Field => ({ name, high, low, bits: ((word >>> low) & (2 ** (high - low + 1) - 1)).toString(2).padStart(high - low + 1, '0'), means })
  const opcode = f('opcode', 6, 0, `family of ${o.form === 'rrr' ? 'sums with registers' : o.form === 'rri' || o.form === 'shift' ? 'sums with a number' : o.form === 'load' ? 'loads' : o.form === 'store' ? 'stores' : o.form === 'branch' ? 'branches' : o.name}`)
  const rd = f('rd', 11, 7, `result goes to ${abi[d.rd]}${d.rd === 0 ? ', so it is thrown away' : ''}`), f3 = f('funct3', 14, 12, `which one of the family: ${o.name}`), rs1 = f('rs1', 19, 15, `first input: ${abi[d.rs1]}`), rs2 = f('rs2', 24, 20, `second input: ${abi[d.rs2]}`), n = `the number ${d.imm}`
  switch (o.format) {
    case 'R': return [f('funct7', 31, 25, `tells ${o.name} from its relatives`), rs2, rs1, f3, rd, opcode]
    case 'I': return o.form === 'shift' ? [f('funct7', 31, 25, 'kind of shift'), f('shamt', 24, 20, `by ${d.imm} places`), rs1, f3, rd, opcode] : [f('imm[11:0]', 31, 20, o.form === 'system' ? (d.op.name === 'ecall' ? '0: ask the system' : '1: stop for a debugger') : n), rs1, f3, rd, opcode]
    case 'S': return [f('imm[11:5]', 31, 25, `upper part of ${n}`), { ...rs2, means: `the value to store: ${abi[d.rs2]}` }, { ...rs1, means: `address: ${abi[d.rs1]}` }, f3, f('imm[4:0]', 11, 7, 'lower part of the number'), opcode]
    case 'B': return [f('imm[12|10:5]', 31, 25, `part of the distance ${d.imm}`), rs2, rs1, f3, f('imm[4:1|11]', 11, 7, 'the rest of the distance'), opcode]
    case 'U': return [f('imm[31:12]', 31, 12, `the upper 20 bits: 0x${d.imm.toString(16)}`), rd, opcode]
    case 'J': return [f('imm[20|10:1|11|19:12]', 31, 12, `the distance ${d.imm}, with its bits rearranged`), { ...rd, means: `way back goes to ${abi[d.rd]}${d.rd === 0 ? ', so it is forgotten' : ''}` }, opcode]
  }
}

/* ---- Assembler ---- */

export interface Fault { line: number; text: string }
/** One line of the finished program, for the listing. */
export interface Row { at: number; word: number; line: number; /** The first of several instructions made from one line. */ first: boolean }
export interface Assembled { rows: Row[]; data: number[]; labels: Record<string, number>; faults: Fault[] }

const registerOf = (text = ''): number => { const t = text.toLowerCase(); if (t === 'fp') return 8; const i = abi.indexOf(t); if (i >= 0) return i; const m = t.match(/^x(\d{1,2})$/); return m && Number(m[1]) < 32 ? Number(m[1]) : -1 }
function numeral(text: string): number | undefined {
  if (/^-?\d+$/.test(text) || /^-?0x[0-9a-f]+$/i.test(text) || /^-?0b[01]+$/i.test(text)) return text.startsWith('-') ? -Number(text.slice(1)) : Number(text)
  const m = text.match(/^'(\\?.)'$/u); return m ? unescape(m[1]).codePointAt(0) : undefined
}
const unescape = (text: string) => text.replace(/\\(.)/g, (_, c: string) => ({ n: '\n', t: '\t', 0: '\0', '\\': '\\', '"': '"', "'": "'" })[c] ?? c)
/** Cuts a comment off, but not inside quotes. */
const bare = (raw: string) => { let quoted = ''; for (let i = 0; i < raw.length; i++) { const c = raw[i]; if (quoted) { if (c === '\\') i++; else if (c === quoted) quoted = '' } else if (c === '"' || (c === "'" && /^'(\\?.)'/u.test(raw.slice(i)))) quoted = c; else if (c === '#') return raw.slice(0, i) } return raw }
/** The parts between commas. An empty one stays, so that it can be reported. */
const split = (text: string) => (text.trim() ? text.split(/,(?=(?:[^"]*"[^"]*")*[^"]*$)(?!')/).map((a) => a.trim()) : [])

export function assemble(source: string): Assembled {
  const faults: Fault[] = [], labels: Record<string, number> = {}, data: number[] = []
  const lines: { line: number; name: string; args: string[]; at: number; count: number }[] = []
  let inData = false, at = CODE
  const waiting: { offset: number; text: string; line: number }[] = []
  source.split('\n').forEach((raw, i) => {
    const line = i + 1, fault = (text: string) => { faults.push({ line, text }) }
    let text = bare(raw).trim()
    for (let m = text.match(/^([A-Za-z_.][\w.]*)\s*:/); m; m = text.match(/^([A-Za-z_.][\w.]*)\s*:/)) {
      const name = m[1]
      if (registerOf(name) >= 0) fault(`“${name}” is the name of a register. Choose another label.`)
      else if (Object.hasOwn(labels, name)) fault(`The label “${name}” is used twice.`)
      labels[name] = inData ? DATA + data.length : at
      text = text.slice(m[0].length).trim()
    }
    if (!text) return
    if (/;(?=(?:[^"]*"[^"]*")*[^"]*$)(?!')/.test(text)) { fault('Write one instruction on each line. A comment begins with #.'); return }
    const [, name, rest] = text.match(/^(\S+)\s*(.*)$/s)!, args = split(rest), word = name.toLowerCase()
    if (args.length > 1 && args.includes('')) { fault('There is a comma too many.'); if (!inData) { lines.push({ line, name: 'nop', args: [], at, count: 1 }); at += 4 } return }
    if (word.startsWith('.')) {
      const put = (n: number, bytes: number) => { for (let k = 0; k < bytes; k++) data.push((n >>> (8 * k)) & 255) }
      if (word === '.text') inData = false
      else if (word === '.data') inData = true
      else if (word === '.section') inData = !(args[0] ?? '').startsWith('.text')
      else if (['.globl', '.global', '.option'].includes(word)) return
      else if (!['.word', '.half', '.byte', '.asciz', '.string', '.ascii', '.zero', '.space'].includes(word)) fault(`This bench does not know the directive ${word}. It knows .text, .data, .word, .half, .byte, .asciz and .zero.`)
      else if (!inData) fault(`${word} belongs into the data part. Write .data on a line before it.`)
      else if (word === '.word' || word === '.half' || word === '.byte') {
        const bytes = word === '.word' ? 4 : word === '.half' ? 2 : 1
        if (data.length % bytes) fault(`This would lie at ${address(DATA + data.length)}, which cannot be divided by ${bytes}. Put it before the text, or add .zero to fill the gap.`)
        if (!args.length) fault(`${word} needs at least one number.`)
        for (const a of args) { const n = numeral(a); if (n === undefined) { if (bytes === 4 && /^[A-Za-z_]/.test(a)) { waiting.push({ offset: data.length, text: a, line }); put(0, 4) } else fault(`“${a}” is not a number.`) } else if (n < -(2 ** (8 * bytes - 1)) || n >= 2 ** (8 * bytes)) fault(`${n} does not fit into ${bytes === 1 ? 'one byte' : `${bytes} bytes`}.`); else put(n, bytes) }
      } else if (word === '.asciz' || word === '.string' || word === '.ascii') {
        const m = rest.match(/^"((?:\\.|[^"\\])*)"$/)
        if (!m) fault(`${word} needs a text in quotes.`); else { data.push(...new TextEncoder().encode(unescape(m[1]))); if (word !== '.ascii') data.push(0) }
      } else { const n = numeral(args[0] ?? ''); if (n === undefined || n < 0 || n > SIZE) fault(`${word} needs the number of bytes.`); else data.push(...Array<number>(n).fill(0)) }
      return
    }
    if (inData) { fault('Instructions belong into the program part. Write .text on a line before them.'); return }
    let count = 1
    if (word === 'la') count = 2
    if (word === 'li') { const n = numeral(args[1] ?? ''); if (n !== undefined && ((n | 0) < -2048 || (n | 0) > 2047) && (n & 0xfff) !== 0) count = 2 }
    lines.push({ line, name: word, args, at, count }); at += 4 * count
  })
  if (at > DATA) faults.push({ line: lines.find((l) => l.at >= DATA)?.line ?? 1, text: `The program needs ${at} bytes, and there are only ${DATA}.` })
  if (data.length > 1024) faults.push({ line: 1, text: 'The data needs more than 1,024 bytes. The rest is kept for the stack.' })
  for (const w of waiting) { const n = Object.hasOwn(labels, w.text) ? labels[w.text] : undefined; if (n === undefined) faults.push({ line: w.line, text: `There is no label called “${w.text}”.` }); else for (let k = 0; k < 4; k++) data[w.offset + k] = (n >>> (8 * k)) & 255 }

  const rows: Row[] = []
  for (const { line, name, args, at: here, count } of lines) {
    let bad = false
    const fault = (text: string) => { if (!bad) faults.push({ line, text }); bad = true; return 0 }
    const want = (n: number, example: string) => { if (args.length !== n) fault(`${name} is written as “${example}”.`) }
    const reg = (i: number) => { const r = registerOf(args[i]); return r < 0 ? fault(args[i] ? `“${args[i]}” is not a register. Their names are zero, ra, sp, t0 to t6, s0 to s11 and a0 to a7.` : `${name} needs a register here.`) : r }
    const small = (text: string, low = -2048, high = 2047) => { const n = numeral(text); return n === undefined ? fault(`“${text}” is not a number.`) : n < low || n > high ? fault(`${n} does not fit. There is only room for ${low} to ${high} here.${name === 'addi' ? ' Use li to load a large number first.' : ''}`) : n }
    const target = (text = '') => { const n = Object.hasOwn(labels, text) ? labels[text] : numeral(text); return n === undefined ? fault(`There is no label called “${text}”.`) : n - here }
    const memory = (i: number) => { const m = (args[i] ?? '').match(/^(.*)\(\s*(\w+)\s*\)$/); if (!m) { fault(Object.hasOwn(labels, args[i] ?? '') ? `Load the address first: la t0, ${args[i]}. Then use 0(t0).` : `The place in memory is written as a distance and a register, such as ${name} ${args[0] ?? 'a0'}, 0(sp).`); return { imm: 0, rs1: 0 } } const r = registerOf(m[2]); if (r < 0) fault(`“${m[2]}” is not a register.`); return { imm: m[1].trim() ? small(m[1].trim()) : 0, rs1: Math.max(0, r) } }
    const far = (d: number) => { if (d % 2) fault('An instruction cannot begin at an odd address.'); else if (d < -(2 ** 20) || d >= 2 ** 20) fault('That is too far away for a jump.'); return d }
    const near = (d: number) => { if (d % 2) fault('An instruction cannot begin at an odd address.'); else if (d < -4096 || d > 4094) fault('That is too far away for a branch.'); return d }
    const words: number[] = [], add = (n: string, f: Parameters<typeof encode>[1]) => { words.push(encode(byName.get(n)!, f)) }
    const o = byName.get(name)
    if (o) switch (o.form) {
      case 'rrr': want(3, `${name} a0, a1, a2`); add(name, { rd: reg(0), rs1: reg(1), rs2: args[2] && numeral(args[2]) !== undefined ? fault(byName.has(`${name}i`) ? `A number needs the form with an i at the end: ${name}i.` : `${name} works with registers only. Load the number with li first.`) : reg(2) }); break
      case 'rri': want(3, `${name} a0, a1, 5`); add(name, { rd: reg(0), rs1: reg(1), imm: registerOf(args[2]) >= 0 ? fault(`${name} needs a number at the end. For three registers write ${name.replace(/i(u?)$/, '$1')}.`) : small(args[2] ?? '') }); break
      case 'shift': want(3, `${name} a0, a1, 2`); add(name, { rd: reg(0), rs1: reg(1), imm: small(args[2] ?? '', 0, 31) }); break
      case 'load': want(2, `${name} a0, 0(sp)`); add(name, { rd: reg(0), ...memory(1) }); break
      case 'store': want(2, `${name} a0, 0(sp)`); add(name, { rs2: reg(0), ...memory(1) }); break
      case 'branch': want(3, `${name} a0, a1, label`); add(name, { rs1: reg(0), rs2: reg(1), imm: near(target(args[2])) }); break
      case 'upper': want(2, `${name} a0, 0x12345`); add(name, { rd: reg(0), imm: small(args[1] ?? '', 0, 0xfffff) }); break
      case 'jal': if (args.length === 1) add('jal', { rd: 1, imm: far(target(args[0])) }); else { want(2, 'jal ra, label'); add('jal', { rd: reg(0), imm: far(target(args[1])) }) } break
      case 'jalr': if (args.length === 1) add('jalr', { rd: 1, rs1: reg(0) }); else { want(2, 'jalr ra, 0(t0)'); add('jalr', { rd: reg(0), ...memory(1) }) } break
      case 'system': want(0, name); add(name, {})
    } else switch (name) {
      case 'nop': want(0, 'nop'); add('addi', {}); break
      case 'li': { want(2, 'li a0, 5'); const wide = numeral(args[1] ?? ''), rd = reg(0), n = (wide ?? 0) | 0; if (wide === undefined) { fault(Object.hasOwn(labels, args[1] ?? '') ? `For the address of a label write: la ${args[0]}, ${args[1]}.` : `“${args[1] ?? ''}” is not a number.`); break } if (wide < -(2 ** 31) || wide >= 2 ** 32) fault(`${wide} needs more than 32 bits.`); const low = (n << 20) >> 20, high = ((n - low) >>> 12) & 0xfffff; if (n >= -2048 && n <= 2047) add('addi', { rd, imm: n }); else { add('lui', { rd, imm: high }); if (low) add('addi', { rd, rs1: rd, imm: low }) } break }
      case 'la': { want(2, 'la a0, label'); const rd = reg(0), d = target(args[1]), low = (d << 20) >> 20; add('auipc', { rd, imm: ((d - low) >>> 12) & 0xfffff }); add('addi', { rd, rs1: rd, imm: low }); break }
      case 'mv': want(2, 'mv a0, a1'); add('addi', { rd: reg(0), rs1: reg(1) }); break
      case 'not': want(2, 'not a0, a1'); add('xori', { rd: reg(0), rs1: reg(1), imm: -1 }); break
      case 'neg': want(2, 'neg a0, a1'); add('sub', { rd: reg(0), rs2: reg(1) }); break
      case 'seqz': want(2, 'seqz a0, a1'); add('sltiu', { rd: reg(0), rs1: reg(1), imm: 1 }); break
      case 'snez': want(2, 'snez a0, a1'); add('sltu', { rd: reg(0), rs2: reg(1) }); break
      case 'j': want(1, 'j label'); add('jal', { imm: far(target(args[0])) }); break
      case 'call': want(1, 'call label'); add('jal', { rd: 1, imm: far(target(args[0])) }); break
      case 'jr': want(1, 'jr t0'); add('jalr', { rs1: reg(0) }); break
      case 'ret': want(0, 'ret'); add('jalr', { rs1: 1 }); break
      case 'beqz': case 'bnez': case 'bltz': case 'bgez': want(2, `${name} a0, label`); add(name.slice(0, 3), { rs1: reg(0), imm: near(target(args[1])) }); break
      case 'blez': case 'bgtz': want(2, `${name} a0, label`); add(name === 'blez' ? 'bge' : 'blt', { rs2: reg(0), imm: near(target(args[1])) }); break
      case 'bgt': case 'ble': case 'bgtu': case 'bleu': want(3, `${name} a0, a1, label`); add({ bgt: 'blt', ble: 'bge', bgtu: 'bltu', bleu: 'bgeu' }[name], { rs1: reg(1), rs2: reg(0), imm: near(target(args[2])) }); break
      default: fault(`This processor has no instruction called “${name}”.`)
    }
    // A faulty line still takes its room, so that the addresses behind it stay right.
    for (let k = 0; k < count; k++) rows.push({ at: here + 4 * k, word: words[k] ?? 0x13, line, first: k === 0 })
  }
  return { rows, data, labels, faults: faults.sort((a, b) => a.line - b.line) }
}

/* ---- Processor ---- */

export interface Last { at: number; word: number; text: string; effect: string; reads: number[]; wrote?: number; memory?: { at: number; size: number; write: boolean }; jumped?: boolean }
export interface Riscv {
  regs: number[]
  pc: number
  memory: Uint8Array
  /** Where the program ends, and where the data does. */
  codeEnd: number
  dataEnd: number
  halted: boolean
  /** The program ended properly, with this number. */
  exit?: number
  fault?: string
  /** An ebreak was met. */
  paused: boolean
  steps: number
  output: string
  last?: Last
  history: Last[]
  /** Lowest address the stack pointer has had. */
  deepest: number
}
export function power(built: Pick<Assembled, 'rows' | 'data'>): Riscv {
  const memory = new Uint8Array(SIZE), view = new DataView(memory.buffer)
  built.rows.forEach((r) => { if (r.at < DATA) view.setUint32(r.at, r.word, true) })
  memory.set(built.data.slice(0, SIZE - DATA), DATA)
  const regs = Array<number>(32).fill(0); regs[2] = TOP
  return { regs, pc: CODE, memory, codeEnd: built.rows.length * 4, dataEnd: DATA + built.data.length, halted: false, paused: false, steps: 0, output: '', history: [], deepest: TOP }
}
const big = (n: number, unsigned?: boolean) => BigInt(unsigned ? n >>> 0 : n)

/** Carries out one instruction. */
export function step(c: Riscv): Riscv {
  if (c.halted) return c
  const stop = (fault: string): Riscv => ({ ...c, halted: true, fault, paused: false })
  if (c.pc < CODE || c.pc >= c.codeEnd) return stop(c.pc === c.codeEnd ? 'The program has run past its last instruction. End it with li a7, 93 and ecall.' : `There is no program at ${address(c.pc)}. Often the way back in ra has been overwritten.`)
  if (c.pc % 4) return stop(`${address(c.pc)} is not the start of an instruction.`)
  const view = new DataView(c.memory.buffer), word = view.getUint32(c.pc, true), d = decode(word)
  if (!d) return stop(`The word 0x${hex(word)} is not an instruction.`)
  const { op: o, rd, rs1, rs2, imm } = d, a = c.regs[rs1], b = c.regs[rs2], ua = a >>> 0, ub = b >>> 0
  let pc = c.pc + 4, memory = c.memory, value: number | undefined, output = c.output, halted = false, exit: number | undefined, paused = false, effect = '', touched: Last['memory'], jumped: boolean | undefined
  const signed = (n: number) => n | 0
  switch (o.name) {
    case 'add': value = a + b; break; case 'sub': value = a - b; break; case 'sll': value = a << (b & 31); break; case 'slt': value = Number(a < b); break; case 'sltu': value = Number(ua < ub); break
    case 'xor': value = a ^ b; break; case 'srl': value = ua >>> (b & 31); break; case 'sra': value = a >> (b & 31); break; case 'or': value = a | b; break; case 'and': value = a & b; break
    case 'mul': value = Math.imul(a, b); break; case 'mulh': value = Number(BigInt.asIntN(32, (big(a) * big(b)) >> 32n)); break; case 'mulhsu': value = Number(BigInt.asIntN(32, (big(a) * big(b, true)) >> 32n)); break; case 'mulhu': value = Number(BigInt.asIntN(32, (big(a, true) * big(b, true)) >> 32n)); break
    case 'div': value = b === 0 ? -1 : Math.trunc(a / b); break; case 'divu': value = ub === 0 ? -1 : Math.floor(ua / ub); break; case 'rem': value = b === 0 ? a : a % b; break; case 'remu': value = ub === 0 ? a : ua % ub; break
    case 'addi': value = a + imm; break; case 'slti': value = Number(a < imm); break; case 'sltiu': value = Number(ua < imm >>> 0); break; case 'xori': value = a ^ imm; break; case 'ori': value = a | imm; break; case 'andi': value = a & imm; break
    case 'slli': value = a << imm; break; case 'srli': value = ua >>> imm; break; case 'srai': value = a >> imm; break
    case 'lui': value = imm << 12; break; case 'auipc': value = c.pc + (imm << 12); break
    case 'jal': value = c.pc + 4; pc = c.pc + imm; jumped = true; break
    case 'jalr': value = c.pc + 4; pc = (a + imm) & ~1; jumped = true; break
    case 'lb': case 'lh': case 'lw': case 'lbu': case 'lhu': case 'sb': case 'sh': case 'sw': {
      const at = signed(a + imm), size = o.name[1] === 'b' ? 1 : o.name[1] === 'h' ? 2 : 4, write = o.form === 'store'
      if (at < 0 || at + size > SIZE) return stop(at >= SIZE && at < SIZE + 256 && rs1 === 2 ? `${address(at)} lies above the stack. Make room first: addi sp, sp, -16.` : `There is no memory at ${at < 0 ? `0x${hex(at)}` : address(at)}. The last address is ${address(SIZE - 1)}.`)
      if (at % size) return stop(`${address(at)} cannot be divided by ${size}. ${size === 4 ? 'Words' : 'Half words'} have to begin at such an address here.`)
      if (write && rs1 === 2 && at < c.dataEnd) return stop('The stack has grown down into the data. A function probably calls itself without end.')
      if (write && at < DATA) return stop(`${address(at)} belongs to the program, which cannot be changed while it runs.`)
      touched = { at, size, write }
      if (write) { memory = c.memory.slice(); const v = new DataView(memory.buffer); if (size === 4) v.setInt32(at, b, true); else if (size === 2) v.setUint16(at, b & 0xffff, true); else v.setUint8(at, b & 255); effect = `${size === 1 ? 'byte' : size === 2 ? 'half word' : 'word'} at ${address(at)} = ${size === 4 ? b : size === 2 ? b & 0xffff : b & 255}` }
      else value = o.name === 'lw' ? view.getInt32(at, true) : o.name === 'lh' ? view.getInt16(at, true) : o.name === 'lhu' ? view.getUint16(at, true) : o.name === 'lb' ? view.getInt8(at) : view.getUint8(at)
      break
    }
    case 'beq': jumped = a === b; break; case 'bne': jumped = a !== b; break; case 'blt': jumped = a < b; break; case 'bge': jumped = a >= b; break; case 'bltu': jumped = ua < ub; break; case 'bgeu': jumped = ua >= ub; break
    case 'ebreak': paused = true; effect = 'paused'; break
    case 'ecall': {
      const [a0, a1, a2, call] = [c.regs[10], c.regs[11], c.regs[12], c.regs[17]]
      if (call === 1) { output += String(a0); effect = `printed ${a0}` }
      else if (call === 11) { output += String.fromCharCode(a0 & 127); effect = 'printed a character' }
      else if (call === 64) { if (a0 !== 1 && a0 !== 2) return stop(`write goes to file ${a0}, and only 1, the screen, is open here. Put 1 into a0.`); if (a1 < 0 || a2 < 0 || a1 + a2 > SIZE) return stop(`The system refuses: ${a2} bytes from ${address(a1)} are not all in memory.`); output += new TextDecoder().decode(c.memory.slice(a1, a1 + a2)); value = a2; effect = `printed ${a2} bytes` }
      else if (call === 93) { halted = true; exit = a0; effect = `ended with ${a0}` }
      else return stop(`The system of this bench has no call number ${call}. It knows 1, 11, 64 and 93, in a7.`)
    }
  }
  if (o.form === 'branch') { if (jumped) pc = c.pc + imm; effect = jumped ? `yes: go to ${address(pc)}` : 'no: go on' }
  const goal = o.name === 'ecall' ? 10 : rd, regs = value === undefined || goal === 0 ? c.regs : c.regs.with(goal, signed(value))
  if (value !== undefined && o.name !== 'ecall') effect = goal === 0 ? (jumped ? `go to ${address(pc)}` : 'nothing is kept') : `${abi[goal]} = ${o.form === 'jal' || o.form === 'jalr' || o.name === 'auipc' ? address(regs[goal]) : regs[goal]}${jumped ? `, go to ${address(pc)}` : ''}`
  const reads = o.format === 'U' || o.format === 'J' ? [] : o.name === 'ecall' ? [17, 10] : o.form === 'system' ? [] : o.format === 'I' ? [rs1] : [rs1, rs2]
  const last: Last = { at: c.pc, word, text: show(word, c.pc), effect, reads, wrote: value !== undefined && goal ? goal : undefined, memory: touched, jumped }
  return { ...c, regs, pc, memory, output: output.slice(-4000), halted, exit, paused, steps: c.steps + 1, last, history: [...c.history.slice(-99), last], deepest: Math.min(c.deepest, regs[2] >>> 0) }
}
/** Runs until the end, a pause or the limit. */
export function run(c: Riscv, limit = 20000): Riscv { for (let n = 0; n < limit && !c.halted; n++) { c = step(c); if (c.paused) break } return c }
export const wordAt = (c: Pick<Riscv, 'memory'>, at: number) => new DataView(c.memory.buffer).getInt32(at, true)
