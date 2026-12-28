/** A small part of Arduino-style C++, compiled to instructions for the virtual machine in `machine.ts`.
    The text is never handed to JavaScript: only the instructions listed here can ever run. */

export type Type = 'void' | 'bool' | 'char' | 'byte' | 'int' | 'uint' | 'long' | 'ulong' | 'float' | 'string' | `class:${string}`
export type Val = number | string | boolean | object | undefined
export interface Fault { line: number; text: string }

/** A function that the board provides. */
export interface Native { args: [least: number, most: number]; /** What each value must be. A number, unless it says otherwise. */ takes?: ('text' | 'any')[]; ret: Type | ((given: Type[]) => Type); run: (vm: Running, args: never[], types: Type[]) => Val | void }
/** The part of the machine that native functions may use. */
export interface Running { micros: number; wait: (micros: number) => void; fail: (text: string) => never; /** Any object of the board. */ host: unknown }
export interface Library {
  functions: Record<string, Native>
  /** Things that always exist, such as Serial. */
  objects: Record<string, Record<string, Native>>
  /** Types you can make variables of, such as Servo. */
  classes: Record<string, { args: [number, number]; make: (args: never[]) => object; methods: Record<string, Native> }>
  constants: Record<string, [Type, number]>
  headers: string[]
  /** Names whose value can change from outside while the program runs, such as a slider. */
  live?: Record<string, Native>
  /** Bits in an int: 16 on an Uno, 32 on an ESP32. */
  intBits: 16 | 32
}

export type Op =
  | { op: 'line'; line: number }
  | { op: 'push'; value: Val } | { op: 'pop' } | { op: 'dup' }
  | { op: 'load' | 'store'; global: boolean; slot: number; type: Type }
  | { op: 'loadAt' | 'storeAt'; global: boolean; slot: number; type: Type; name: string }
  | { op: 'step'; global: boolean; slot: number; type: Type; by: number; after: boolean }
  | { op: 'stepAt'; global: boolean; slot: number; type: Type; by: number; after: boolean; name: string }
  | { op: 'array'; global: boolean; slot: number; type: Type; size: number; given: number }
  | { op: 'bin'; sign: string; type: Type; left: Type; right: Type }
  | { op: 'un'; sign: string; type: Type }
  | { op: 'cast'; from: Type; to: Type }
  | { op: 'jump' | 'jumpIf' | 'jumpUnless'; to: number }
  | { op: 'call'; fn: number } | { op: 'return'; value: boolean }
  | { op: 'native'; native: Native; name: string; count: number; types: Type[]; self: boolean; ret: Type }
  | { op: 'make'; name: string; count: number }

export interface Fn { name: string; ret: Type; params: Type[]; start: number; slots: string[] }
export interface Program { code: Op[]; fns: Fn[]; globals: { name: string; type: Type }[]; intBits: 16 | 32; library: Library }

/** Keeps a number inside what its type can hold, as the real chip would. */
export function fit(value: number, type: Type, intBits: 16 | 32): number {
  switch (type) {
    case 'bool': return value ? 1 : 0
    case 'float': return Math.fround(value)
    case 'byte': return Math.trunc(value) & 255
    case 'char': return (Math.trunc(value) << 24) >> 24
    case 'int': return intBits === 16 ? (Math.trunc(value) << 16) >> 16 : Math.trunc(value) | 0
    case 'uint': return intBits === 16 ? Math.trunc(value) & 65535 : Math.trunc(value) >>> 0
    case 'long': return Math.trunc(value) | 0
    case 'ulong': return Math.trunc(value) >>> 0
    default: return value
  }
}
/* ---- Reading ---- */

interface Token { kind: 'name' | 'number' | 'string' | 'char' | 'sign' | 'end'; text: string; line: number; value?: number; type?: Type }
class Stop extends Error { constructor(public line: number, text: string) { super(text) } }

const signs = ['<<=', '>>=', '++', '--', '+=', '-=', '*=', '/=', '%=', '&=', '|=', '^=', '==', '!=', '<=', '>=', '&&', '||', '<<', '>>', '->', '::', '+', '-', '*', '/', '%', '=', '<', '>', '!', '~', '&', '|', '^', '?', ':', ';', ',', '.', '(', ')', '{', '}', '[', ']']
const escapes: Record<string, string> = { n: '\n', t: '\t', r: '\r', '0': '\0', '\\': '\\', "'": "'", '"': '"' }

function tokenise(source: string, intBits: number, headers: string[]): Token[] {
  const out: Token[] = [], macros = new Map<string, Token[]>()
  let i = 0, line = 1
  const scan = (stopAtLine: boolean): Token | undefined => {
    for (;;) {
      const c = source[i]
      if (c === undefined) return
      if (c === '\n') { if (stopAtLine) return; line++; i++; continue }
      if (/\s/.test(c)) { i++; continue }
      if (source.startsWith('//', i)) { while (i < source.length && source[i] !== '\n') i++; continue }
      if (source.startsWith('/*', i)) {
        const end = source.indexOf('*/', i + 2)
        if (end < 0) throw new Stop(line, 'This comment is never closed. End it with */.')
        line += source.slice(i, end).split('\n').length - 1; i = end + 2; continue
      }
      break
    }
    const rest = source.slice(i), at = line
    const name = rest.match(/^[A-Za-z_]\w*/)
    if (name) { i += name[0].length; return { kind: 'name', text: name[0], line: at } }
    const number = rest.match(/^(0[xX][0-9a-fA-F]+|0[bB][01]+|\d+\.\d*(?:[eE][+-]?\d+)?|\.\d+(?:[eE][+-]?\d+)?|\d+[eE][+-]?\d+|\d+)([uUlLfF]*)/)
    if (number) {
      i += number[0].length
      if (/^[A-Za-z_]/.test(source[i] ?? '')) throw new Stop(at, `“${number[0]}${source.slice(i).match(/^\w+/)![0]}” is neither a number nor a name. Names cannot begin with a digit.`)
      const float = /[.]|^\d+[eE]/.test(number[1]) || /[fF]/.test(number[2])
      const value = Number(number[1]), suffix = number[2].toLowerCase()
      const small = value <= (intBits === 16 ? 32767 : 2147483647)
      return { kind: 'number', text: number[0], line: at, value, type: float ? 'float' : suffix.includes('u') ? (suffix.includes('l') || !small ? 'ulong' : 'uint') : suffix.includes('l') || !small ? (value > 2147483647 ? 'ulong' : 'long') : 'int' }
    }
    if (source[i] === '"' || source[i] === "'") {
      const quote = source[i++]
      let text = ''
      while (source[i] !== quote) {
        if (source[i] === undefined || source[i] === '\n') throw new Stop(at, `This text is never closed. It needs another ${quote === '"' ? 'double quote' : 'single quote'} on the same line.`)
        if (source[i] === '\\') { text += escapes[source[i + 1]] ?? source[i + 1]; i += 2 } else text += source[i++]
      }
      i++
      if (quote === '"') return { kind: 'string', text, line: at }
      if (text.length !== 1) throw new Stop(at, 'Single quotes hold exactly one character. Use double quotes for text.')
      return { kind: 'char', text, line: at, value: text.charCodeAt(0) }
    }
    const sign = signs.find((s) => rest.startsWith(s))
    if (!sign) throw new Stop(at, `“${source[i]}” has no meaning here.`)
    i += sign.length
    return { kind: 'sign', text: sign, line: at }
  }
  // Definitions that name each other several times grow without end, even when nothing comes out of them. So every step counts, not only the result.
  let work = 0
  const push = (token: Token, depth = 0) => {
    if (++work > 60000) throw new Stop(token.line, 'This program is longer than the lab accepts once its definitions are filled in.')
    const body = token.kind === 'name' ? macros.get(token.text) : undefined
    if (!body) {
      if (out.length > 20000) throw new Stop(token.line, 'This program is longer than the lab accepts once its definitions are filled in.')
      out.push(token)
      return
    }
    if (depth > 20) throw new Stop(token.line, `The definition of ${token.text} refers to itself.`)
    for (const t of body) push({ ...t, line: token.line }, depth + 1)
  }
  /** Moves past spaces, empty lines and comments. True when a new line began on the way. */
  const skip = () => {
    let begins = i === 0 || source[i - 1] === '\n'
    for (;;) {
      const c = source[i]
      if (c === '\n') { line++; i++; begins = true }
      else if (c === ' ' || c === '\t' || c === '\r') i++
      else if (c === '/' && source[i + 1] === '/') { while (i < source.length && source[i] !== '\n') i++ }
      else if (c === '/' && source[i + 1] === '*') {
        const end = source.indexOf('*/', i + 2)
        if (end < 0) throw new Stop(line, 'This comment is never closed. End it with */.')
        line += source.slice(i, end).split('\n').length - 1; i = end + 2
      } else return begins
    }
  }
  while (i < source.length) {
    const begins = skip()
    if (source[i] === '#' && begins) {
      const text = source.slice(i, source.indexOf('\n', i) < 0 ? undefined : source.indexOf('\n', i))
      const include = text.match(/^#\s*include\s*[<"]([^>"]+)[>"]/), define = text.match(/^#\s*define\s+([A-Za-z_]\w*)(\()?/)
      if (include) {
        if (!headers.includes(include[1])) throw new Stop(line, `This lab has no library called “${include[1]}”. It knows ${headers.join(', ')}.`)
        i += text.length
      } else if (define) {
        if (define[2]) throw new Stop(line, 'A #define with brackets works like a function, and this lab does not read those. Write a function instead.')
        i += define[0].length
        const body: Token[] = []
        for (let t = scan(true); t; t = scan(true)) body.push(t)
        macros.set(define[1], body)
      } else throw new Stop(line, `This lab reads #include and #define, but not “${text.split(/\s/)[0]}”.`)
      continue
    }
    const token = scan(false)
    if (token) push(token)
  }
  out.push({ kind: 'end', text: 'the end', line })
  return out
}

/* ---- Tree ---- */

type Expr = { line: number } & (
  | { k: 'value'; value: Val; type: Type }
  | { k: 'var'; name: string }
  | { k: 'at'; name: string; index: Expr }
  | { k: 'un'; sign: string; a: Expr }
  | { k: 'bin'; sign: string; a: Expr; b: Expr }
  | { k: 'cond'; test: Expr; a: Expr; b: Expr }
  | { k: 'set'; sign: string; to: Expr; value: Expr }
  | { k: 'step'; by: number; after: boolean; to: Expr }
  | { k: 'call'; name: string; args: Expr[] }
  | { k: 'method'; on: Expr; name: string; args: Expr[] }
  | { k: 'cast'; to: Type; a: Expr }
)
interface Var { name: string; type: Type; line: number; constant: boolean; fixed: boolean; size?: number | Expr; list?: Expr[]; init?: Expr; args?: Expr[] }
type Stmt = { line: number } & (
  | { k: 'vars'; vars: Var[] }
  | { k: 'expr'; e: Expr }
  | { k: 'if'; test: Expr; yes: Stmt; no?: Stmt }
  | { k: 'loop'; first?: Stmt; test?: Expr; after?: Expr; body: Stmt; testLast?: boolean }
  | { k: 'switch'; on: Expr; cases: { value?: Expr; body: Stmt[]; line: number }[] }
  | { k: 'break' | 'continue' }
  | { k: 'return'; e?: Expr }
  | { k: 'block'; body: Stmt[] }
)
interface Func { name: string; ret: Type; params: { name: string; type: Type }[]; body: Stmt[]; line: number }

const words: Record<string, Type> = { void: 'void', bool: 'bool', boolean: 'bool', char: 'char', byte: 'byte', uint8_t: 'byte', int: 'int', short: 'int', word: 'uint', int16_t: 'int', uint16_t: 'uint', long: 'long', int32_t: 'long', uint32_t: 'ulong', float: 'float', double: 'float', String: 'string' }
const missing: Record<string, string> = {
  struct: 'Structures are', class: 'Classes of your own are', template: 'Templates are', enum: 'Enumerations are', typedef: 'New type names are', union: 'Unions are', goto: 'goto is', new: 'Memory taken with new is', delete: 'delete is', try: 'Exceptions are', using: 'Namespaces are', namespace: 'Namespaces are', auto: 'auto is', extern: 'extern is', volatile: 'volatile is', sizeof: 'sizeof is',
}
const levels: string[][] = [['||'], ['&&'], ['|'], ['^'], ['&'], ['==', '!='], ['<', '>', '<=', '>='], ['<<', '>>'], ['+', '-'], ['*', '/', '%']]

class Reader {
  private p = 0
  constructor(private tokens: Token[], private library: Library) {}
  private get atEnd() { return this.now.kind === 'end' }
  private get now() { return this.tokens[this.p] }
  private is(text: string) { return this.now.kind === 'sign' && this.now.text === text }
  private word(text: string) { return this.now.kind === 'name' && this.now.text === text }
  private take(text: string) { if (!this.is(text)) return false; this.p++; return true }
  private seen(t = this.now) { return t.kind === 'end' ? 'the end of the program' : t.kind === 'string' ? `"${t.text}"` : `“${t.text}”` }
  private need(text: string, where: string) {
    if (this.take(text)) return
    // A missing semicolon belongs to the line before.
    const line = text === ';' && this.p ? this.tokens[this.p - 1].line : this.now.line
    throw new Stop(line, text === ';' ? `A semicolon is missing at the end of this line.` : `Expected “${text}” ${where}, and found ${this.seen()}.`)
  }
  private name(what: string) {
    if (this.now.kind !== 'name') throw new Stop(this.now.line, `Expected ${what}, and found ${this.seen()}.`)
    this.refuse()
    return this.tokens[this.p++].text
  }
  private refuse() {
    const no = Object.hasOwn(missing, this.now.text) ? missing[this.now.text] : undefined
    if (this.now.kind === 'name' && no) throw new Stop(this.now.line, `${no} real C++, and not part of the small language this lab understands.`)
  }

  /** Reads a type if there is one here. */
  private type(): { type: Type; constant: boolean; fixed: boolean } | undefined {
    const start = this.p
    let constant = false, fixed = false, unsigned = false, type: Type | undefined
    this.refuse()
    for (; this.now.kind === 'name'; this.p++) {
      const t = this.now.text
      if (t === 'const' || t === 'constexpr') constant = true
      else if (t === 'static') fixed = true
      else if (t === 'unsigned') unsigned = true
      else if (t === 'signed') continue
      else if (!type && Object.hasOwn(words, t)) type = words[t]
      else if (type === 'long' && (t === 'int' || t === 'long')) continue
      else if (!type && !unsigned && Object.hasOwn(this.library.classes, t)) type = `class:${t}`
      else break
    }
    if (unsigned) type = !type || type === 'int' ? 'uint' : type === 'long' ? 'ulong' : type === 'char' ? 'byte' : type
    if (!type) { this.p = start; return }
    if (this.is('*') || this.is('&')) throw new Stop(this.now.line, 'Pointers and references are real C++, and not part of the small language this lab understands. For text, use String.')
    return { type, constant, fixed }
  }

  program() {
    const vars: Stmt[] = [], fns: Func[] = []
    while (this.now.kind !== 'end') {
      if (this.take(';')) continue
      const line = this.now.line, t = this.type()
      if (!t) throw new Stop(line, `Outside a function there can only be variables and functions, and ${this.seen()} starts neither. Is there a “}” too many above?`)
      const name = this.name('a name')
      if (!this.is('(') || t.type.startsWith('class:')) { vars.push(this.vars(t, name, line)); continue }
      this.p++
      const params: Func['params'] = []
      if (this.word('void') && this.tokens[this.p + 1].text === ')') this.p++
      while (!this.is(')')) {
        const at = this.type()
        if (!at) throw new Stop(this.now.line, `Each value a function takes needs a type and a name, such as “int pin”.`)
        params.push({ type: at.type, name: this.name('a name') })
        if (this.is('[')) throw new Stop(this.now.line, 'This lab cannot pass a list to a function. Make the list global instead.')
        if (!this.take(',')) break
      }
      this.need(')', 'after the values of the function')
      // A line that only announces a function. The function itself follows later.
      if (this.take(';')) continue
      if (fns.some((f) => f.name === name)) throw new Stop(line, `There are two functions called ${name}.`)
      fns.push({ name, ret: t.type, params, line, body: this.block() })
    }
    return { vars, fns }
  }
  private vars(t: { type: Type; constant: boolean; fixed: boolean }, first: string | undefined, line: number): Stmt {
    if (t.type === 'void') throw new Stop(line, 'void means “nothing”, so a variable cannot have that type.')
    const vars: Var[] = []
    do {
      const v: Var = { ...t, name: first ?? this.name('a name for the variable'), line }
      first = undefined
      if (this.take('[')) {
        v.size = this.is(']') ? 0 : this.expr()
        this.need(']', 'after the size of the list')
        if (this.is('[')) throw new Stop(line, 'Lists of lists are not part of the small language this lab understands.')
        if (this.take('=')) {
          this.need('{', 'before the values of the list')
          v.list = []
          while (!this.is('}')) { v.list.push(this.expr()); if (!this.take(',')) break }
          this.need('}', 'after the values of the list')
        }
      } else if (this.take('=')) v.init = this.expr()
      else if (this.is('(')) { this.p++; v.args = this.args() }
      vars.push(v)
    } while (this.take(','))
    this.need(';', '')
    return { k: 'vars', vars, line }
  }
  private block(): Stmt[] {
    const open = this.now.line
    this.need('{', 'to begin a block')
    const body: Stmt[] = []
    while (!this.is('}')) {
      if (this.now.kind === 'end') throw new Stop(open, 'This “{” is never closed. A “}” is missing somewhere below.')
      body.push(this.statement())
    }
    this.p++
    return body
  }
  private inBrackets(where: string) { this.need('(', where); const e = this.expr(); this.need(')', 'after the condition'); return e }
  private statement(): Stmt {
    const line = this.now.line
    if (this.is('{')) return { k: 'block', body: this.block(), line }
    if (this.take(';')) return { k: 'block', body: [], line }
    if (this.now.kind === 'name') switch (this.now.text) {
      case 'if': {
        this.p++
        const test = this.inBrackets('after if')
        if (this.is(';')) throw new Stop(line, 'The semicolon after if (…) ends it at once, so the lines below always run. Remove it.')
        const yes = this.statement()
        const no = this.word('else') ? (this.p++, this.statement()) : undefined
        return { k: 'if', test, yes, no, line }
      }
      case 'else': throw new Stop(line, 'This else has no if. Check the brackets above it.')
      case 'while': { this.p++; const test = this.inBrackets('after while'); return { k: 'loop', test, body: this.statement(), line } }
      case 'do': {
        this.p++
        const body = this.statement()
        if (!this.word('while')) throw new Stop(this.now.line, 'A do block ends with while (…).')
        this.p++
        const test = this.inBrackets('after while')
        this.need(';', '')
        return { k: 'loop', test, body, testLast: true, line }
      }
      case 'for': {
        this.p++
        this.need('(', 'after for')
        const at = this.now.line, t = this.type()
        const first = t ? this.vars(t, undefined, at) : this.take(';') ? undefined : this.simple()
        const test = this.is(';') ? undefined : this.expr()
        this.need(';', '')
        const after = this.is(')') ? undefined : this.list()
        this.need(')', 'after the three parts of for')
        return { k: 'loop', first, test, after, body: this.statement(), line }
      }
      case 'switch': {
        this.p++
        const on = this.inBrackets('after switch')
        this.need('{', 'after switch (…)')
        const cases: Extract<Stmt, { k: 'switch' }>['cases'] = []
        while (!this.take('}')) {
          const at = this.now.line
          if (this.word('case')) { this.p++; cases.push({ value: this.expr(), body: [], line: at }); this.need(':', 'after the value of case') }
          else if (this.word('default')) { this.p++; cases.push({ body: [], line: at }); this.need(':', 'after default') }
          else if (!cases.length || this.atEnd) throw new Stop(at, `Inside switch, lines belong to a case. Found ${this.seen()}.`)
          else cases.at(-1)!.body.push(this.statement())
        }
        return { k: 'switch', on, cases, line }
      }
      case 'break': case 'continue': { const k = this.now.text as 'break'; this.p++; this.need(';', ''); return { k, line } }
      case 'return': { this.p++; const e = this.is(';') ? undefined : this.expr(); this.need(';', ''); return { k: 'return', e, line } }
    }
    const t = this.type()
    // “String(x)” is a value, “String x” a variable.
    if (t && this.now.kind === 'name') return this.vars(t, undefined, line)
    if (t) throw new Stop(line, `Expected a name after the type, and found ${this.seen()}.`)
    return this.simple()
  }
  private simple(): Stmt { const line = this.now.line, e = this.list(); this.need(';', ''); return { k: 'expr', e, line } }
  /** Several expressions with commas, as the last part of a for loop may have. */
  private list(): Expr { let e = this.expr(); while (this.take(',')) e = { k: 'bin', sign: ',', a: e, b: this.expr(), line: e.line }; return e }

  expr(): Expr {
    const a = this.choice(), line = this.now.line
    const sign = this.now.kind === 'sign' && /^(=|[-+*/%&|^]=|<<=|>>=)$/.test(this.now.text) ? this.now.text : undefined
    if (!sign) return a
    this.p++
    if (a.k !== 'var' && a.k !== 'at') throw new Stop(line, 'Only a variable can be given a value. To compare, use two signs: ==.')
    return { k: 'set', sign: sign.slice(0, -1), to: a, value: this.expr(), line }
  }
  private choice(): Expr {
    const test = this.binary(0)
    if (!this.is('?')) return test
    this.p++
    const a = this.expr()
    this.need(':', 'between the two choices')
    return { k: 'cond', test, a, b: this.choice(), line: test.line }
  }
  private binary(level: number): Expr {
    if (level === levels.length) return this.unary()
    let a = this.binary(level + 1)
    while (this.now.kind === 'sign' && levels[level].includes(this.now.text)) { const { text: sign, line } = this.now; this.p++; a = { k: 'bin', sign, a, b: this.binary(level + 1), line } }
    return a
  }
  private unary(): Expr {
    const { text, line, kind } = this.now
    if (kind === 'sign' && ['-', '+', '!', '~'].includes(text)) { this.p++; return { k: 'un', sign: text, a: this.unary(), line } }
    if (kind === 'sign' && (text === '++' || text === '--')) { this.p++; const to = this.unary(); this.variable(to); return { k: 'step', by: text === '++' ? 1 : -1, after: false, to, line } }
    if (kind === 'sign' && (text === '*' || text === '&')) throw new Stop(line, 'Pointers are real C++, and not part of the small language this lab understands.')
    if (this.is('(')) {
      const start = this.p++
      const t = this.type()
      if (t && this.take(')')) return { k: 'cast', to: t.type, a: this.unary(), line }
      this.p = start
    }
    let e = this.primary()
    for (;;) {
      if (this.is('++') || this.is('--')) { this.variable(e); e = { k: 'step', by: this.is('++') ? 1 : -1, after: true, to: e, line }; this.p++ }
      else if (this.take('.')) { const name = this.name('the name of what to do'); this.need('(', `after ${name}`); e = { k: 'method', on: e, name, args: this.args(), line } }
      else if (this.is('->') || this.is('::')) throw new Stop(line, `“${this.now.text}” is real C++, and not part of the small language this lab understands.`)
      else return e
    }
  }
  private variable(e: Expr) { if (e.k !== 'var' && e.k !== 'at') throw new Stop(e.line, '++ and -- only work on a variable.') }
  private args(): Expr[] {
    const args: Expr[] = []
    while (!this.is(')')) { args.push(this.expr()); if (!this.take(',')) break }
    this.need(')', 'after the values in brackets')
    return args
  }
  private primary(): Expr {
    const t = this.now, line = t.line
    if (t.kind === 'number') { this.p++; return { k: 'value', value: t.value!, type: t.type!, line } }
    if (t.kind === 'string') { this.p++; let text = t.text; while (this.now.kind === 'string') text += this.tokens[this.p++].text; return { k: 'value', value: text, type: 'string', line } }
    if (t.kind === 'char') { this.p++; return { k: 'value', value: t.value!, type: 'char', line } }
    if (this.take('(')) { const e = this.expr(); this.need(')', 'to close the bracket'); return e }
    if (t.kind === 'name') {
      if (t.text === 'true' || t.text === 'false') { this.p++; return { k: 'value', value: t.text === 'true' ? 1 : 0, type: 'bool', line } }
      const type = this.type()
      if (type) { this.need('(', 'after the type'); const a = this.expr(); this.need(')', 'after the value'); return { k: 'cast', to: type.type, a, line } }
      const name = this.name('a value')
      if (this.take('(')) { const args = this.args(); return name === 'F' && args.length === 1 ? args[0] : { k: 'call', name, args, line } }
      if (this.take('[')) { const index = this.expr(); this.need(']', 'after the position in the list'); return { k: 'at', name, index, line } }
      return { k: 'var', name, line }
    }
    throw new Stop(line, `Expected a value, and found ${this.seen()}.`)
  }
}

/* ---- Compiler ---- */

interface Place { global: boolean; slot: number; type: Type; constant: boolean; list: boolean; size?: number; value?: number }
const isNumber = (t: Type) => t !== 'string' && t !== 'void' && !t.startsWith('class:')
const rank: Type[] = ['int', 'uint', 'long', 'ulong', 'float']
const promote = (t: Type): Type => (t === 'bool' || t === 'char' || t === 'byte' ? 'int' : t)
export const common = (a: Type, b: Type): Type => rank[Math.max(rank.indexOf(promote(a)), rank.indexOf(promote(b)))]
export const typeName = (t: Type) => ({ string: 'String', uint: 'unsigned int', ulong: 'unsigned long' } as Record<string, string>)[t] ?? t.replace('class:', '')

class Compiler {
  code: Op[] = []
  globals: { name: string; type: Type }[] = []
  fns: Fn[] = []
  private top = new Map<string, Place>()
  private scopes: Map<string, Place>[] = []
  private slots: string[] = []
  private leaves: { breaks: number[]; continues: number[]; loop: boolean }[] = []
  private ret: Type = 'void'
  constructor(private library: Library, private tree: { vars: Stmt[]; fns: Func[] }) {}

  private emit(op: Op) { return this.code.push(op) - 1 }
  private jump(op: 'jump' | 'jumpIf' | 'jumpUnless', to = -1) { return this.emit({ op, to }) }
  private land(at: number) { (this.code[at] as { to: number }).to = this.code.length }

  compile(): Program {
    for (const name of ['setup', 'loop']) if (!this.tree.fns.some((f) => f.name === name)) throw new Stop(1, `Every program needs void ${name}() { }, even when it is empty.`)
    for (const f of this.tree.fns) {
      if (Object.hasOwn(this.library.functions, f.name)) throw new Stop(f.line, `The board already has a function called ${f.name}. Choose another name.`)
      if ((f.name === 'setup' || f.name === 'loop') && f.params.length) throw new Stop(f.line, `${f.name}() is called by the board, so it cannot take any values.`)
      this.fns.push({ name: f.name, ret: f.ret, params: f.params.map((p) => p.type), start: 0, slots: [] })
    }
    // Values that keep their place inside a function are prepared before the program starts, together with the global ones.
    for (const v of this.tree.vars) this.statement(v)
    const begin = this.jump('jump')
    this.tree.fns.forEach((f, n) => this.fn(f, this.fns[n]))
    this.land(begin)
    this.emit({ op: 'call', fn: this.fns.findIndex((f) => f.name === 'setup') }); this.emit({ op: 'pop' })
    const again = this.emit({ op: 'call', fn: this.fns.findIndex((f) => f.name === 'loop') }); this.emit({ op: 'pop' })
    this.jump('jump', again)
    return { code: this.code, fns: this.fns, globals: this.globals, intBits: this.library.intBits, library: this.library }
  }
  private fn(f: Func, info: Fn) {
    info.start = this.code.length
    this.slots = info.slots
    this.ret = f.ret
    this.scopes = [new Map()]
    for (const p of f.params) this.declare(p.name, p.type, f.line, false, false)
    this.scopes.push(new Map())
    for (const s of f.body) this.statement(s)
    this.scopes = []
    this.emit({ op: 'push', value: f.ret === 'string' ? '' : 0 }); this.emit({ op: 'return', value: true })
  }
  private declare(name: string, type: Type, line: number, constant: boolean, list: boolean, keep = false): Place {
    const scope = this.scopes.at(-1) ?? this.top
    if (scope.has(name)) throw new Stop(line, `There is already a variable called ${name} here.`)
    if (Object.hasOwn(this.library.constants, name) || Object.hasOwn(this.library.objects, name) || Object.hasOwn(this.library.live ?? {}, name)) throw new Stop(line, `${name} already has a meaning on this board. Choose another name.`)
    const global = !this.scopes.length || keep
    const slot = global ? this.globals.push({ name, type }) - 1 : this.slots.push(name) - 1
    const place = { global, slot, type, constant, list }
    scope.set(name, place)
    return place
  }
  private find(name: string, line: number): Place {
    for (const scope of [...this.scopes].reverse()) if (scope.has(name)) return scope.get(name)!
    const place = this.top.get(name)
    if (place) return place
    if (this.fns.some((f) => f.name === name) || Object.hasOwn(this.library.functions, name)) throw new Stop(line, `${name} is a function. To run it, add brackets: ${name}().`)
    const near = [...this.scopes.flatMap((s) => [...s.keys()]), ...this.top.keys(), ...Object.keys(this.library.constants)].find((other) => other.toLowerCase() === name.toLowerCase())
    throw new Stop(line, `Nothing is called ${name} here.${near ? ` Did you mean ${near}? Capital letters matter.` : ' Declare it first, for example with “int ' + name + ' = 0;”.'}`)
  }

  private statement(s: Stmt) {
    if (s.k !== 'block' && s.k !== 'vars') this.emit({ op: 'line', line: s.line })
    switch (s.k) {
      case 'vars': for (const v of s.vars) this.variable(v); break
      case 'expr': this.expr(s.e); this.emit({ op: 'pop' }); break
      case 'block': this.scopes.push(new Map()); for (const x of s.body) this.statement(x); this.scopes.pop(); break
      case 'if': {
        this.test(s.test)
        const no = this.jump('jumpUnless')
        this.statement(s.yes)
        if (s.no) { const end = this.jump('jump'); this.land(no); this.statement(s.no); this.land(end) } else this.land(no)
        break
      }
      case 'loop': {
        this.scopes.push(new Map())
        if (s.first) this.statement(s.first)
        const leave = { breaks: [] as number[], continues: [] as number[], loop: true }
        const again = this.code.length
        if (s.test && !s.testLast) { this.emit({ op: 'line', line: s.line }); this.test(s.test); leave.breaks.push(this.jump('jumpUnless')) }
        this.leaves.push(leave)
        this.statement(s.body)
        this.leaves.pop()
        for (const at of leave.continues) this.land(at)
        if (s.after) { this.expr(s.after); this.emit({ op: 'pop' }) }
        if (s.testLast) { this.emit({ op: 'line', line: s.line }); this.test(s.test!); this.jump('jumpIf', again) }
        else { if (!s.test) this.emit({ op: 'line', line: s.line }); this.jump('jump', again) }
        for (const at of leave.breaks) this.land(at)
        this.scopes.pop()
        break
      }
      case 'switch': {
        const type = this.expr(s.on)
        if (!isNumber(type) || type === 'float') throw new Stop(s.line, 'switch works on whole numbers only.')
        const leave = { breaks: [] as number[], continues: [] as number[], loop: false }
        this.leaves.push(leave)
        const starts = s.cases.map((c) => {
          if (!c.value) return -1
          this.emit({ op: 'dup' })
          const t = this.expr(c.value)
          this.emit({ op: 'bin', sign: '==', type: 'bool', left: type, right: t })
          return this.jump('jumpIf')
        })
        const other = this.jump('jump')
        this.scopes.push(new Map())
        s.cases.forEach((c, n) => { this.land(starts[n] < 0 ? other : starts[n]); for (const x of c.body) this.statement(x) })
        this.scopes.pop()
        if (!starts.includes(-1)) this.land(other)
        this.leaves.pop()
        for (const at of leave.breaks) this.land(at)
        this.emit({ op: 'pop' })
        break
      }
      case 'break': { const at = this.leaves.at(-1); if (!at) throw new Stop(s.line, 'break only works inside a loop or a switch.'); at.breaks.push(this.jump('jump')); break }
      case 'continue': {
        const at = this.leaves.findLast((l) => l.loop)
        if (!at) throw new Stop(s.line, 'continue only works inside a loop.')
        // Leaving a switch on the way out also drops the value it was looking at.
        for (const l of this.leaves.slice(this.leaves.indexOf(at) + 1)) if (!l.loop) this.emit({ op: 'pop' })
        at.continues.push(this.jump('jump'))
        break
      }
      case 'return': {
        if (this.ret === 'void') { if (s.e) throw new Stop(s.line, 'This function is void, so it gives nothing back. Change void to the type of the value.'); this.emit({ op: 'push', value: 0 }) }
        else { if (!s.e) throw new Stop(s.line, `This function promises a ${typeName(this.ret)}, so return needs a value.`); this.convert(this.expr(s.e), this.ret, s.line) }
        this.emit({ op: 'return', value: true })
        break
      }
    }
  }
  private variable(v: Var) {
    const list = v.size !== undefined
    if (v.fixed && this.scopes.length) {
      // A static variable keeps its value between calls, so it is prepared once, before setup().
      if ((v.init && this.fixedValue(v.init) === undefined) || list || v.type.startsWith('class:')) throw new Stop(v.line, 'In this lab a static variable must start from a plain number.')
      const place = this.declare(v.name, v.type, v.line, v.constant, false, true)
      this.starts.push({ slot: place.slot, value: v.type === 'string' ? '' : fit(v.init ? this.fixedValue(v.init)! : 0, v.type, this.library.intBits) })
      return
    }
    if (this.scopes.length) this.emit({ op: 'line', line: v.line })
    if (v.type.startsWith('class:')) {
      if (list || v.init) throw new Stop(v.line, `A ${typeName(v.type)} is declared alone, such as “${typeName(v.type)} name;”.`)
      const { args } = this.library.classes[v.type.slice(6)], given = v.args ?? []
      if (given.length < args[0] || given.length > args[1]) throw new Stop(v.line, args[0] ? `A ${typeName(v.type)} needs ${args[0]} values in brackets.` : `A ${typeName(v.type)} takes no values here.`)
      for (const a of given) this.expr(a)
      this.emit({ op: 'make', name: v.type.slice(6), count: given.length })
    } else if (list) {
      const said = v.size === 0 ? v.list?.length : this.fixedValue(v.size as Expr)
      if (said === undefined || !Number.isInteger(said) || said < 1 || said > 1000) throw new Stop(v.line, 'The size of a list must be a fixed whole number from 1 to 1000.')
      if ((v.list?.length ?? 0) > said) throw new Stop(v.line, `This list has room for ${said}, and ${v.list!.length} values are given.`)
      for (const e of v.list ?? []) this.convert(this.expr(e), v.type, v.line)
      const place = this.declare(v.name, v.type, v.line, v.constant, true)
      place.size = said
      this.emit({ op: 'array', global: place.global, slot: place.slot, type: v.type, size: said, given: v.list?.length ?? 0 })
      return
    } else if (v.args) { if (v.args.length !== 1) throw new Stop(v.line, 'A variable starts from one value.'); this.convert(this.expr(v.args[0]), v.type, v.line) }
    else if (v.init) this.convert(this.expr(v.init), v.type, v.line)
    else { if (v.constant) throw new Stop(v.line, `${v.name} is const, so it needs its value straight away.`); this.emit({ op: 'push', value: v.type === 'string' ? '' : 0 }) }
    const place = this.declare(v.name, v.type, v.line, v.constant, false)
    if (v.constant && v.init) place.value = this.fixedValue(v.init)
    this.emit({ op: 'store', global: place.global, slot: place.slot, type: v.type }); this.emit({ op: 'pop' })
  }
  starts: { slot: number; value: Val }[] = []

  /** The value of an expression that is known before the program runs. */
  private fixedValue(e: Expr): number | undefined {
    if (e.k === 'value') return typeof e.value === 'number' ? e.value : undefined
    if (e.k === 'un' && e.sign === '-') { const a = this.fixedValue(e.a); return a === undefined ? undefined : -a }
    if (e.k === 'var') { if (Object.hasOwn(this.library.constants, e.name)) return this.library.constants[e.name][1]; for (const scope of [...this.scopes].reverse()) if (scope.has(e.name)) return scope.get(e.name)!.value; return this.top.get(e.name)?.value }
    if (e.k === 'bin' && ['+', '-', '*'].includes(e.sign)) { const a = this.fixedValue(e.a), b = this.fixedValue(e.b); return a === undefined || b === undefined ? undefined : e.sign === '+' ? a + b : e.sign === '-' ? a - b : a * b }
  }
  private test(e: Expr) {
    if (e.k === 'set' && !e.sign) throw new Stop(e.line, 'A single = gives a value, and does not compare. Use == here.')
    const type = this.expr(e)
    if (!isNumber(type)) throw new Stop(e.line, `A condition must be true or false, and this is a ${typeName(type)}.`)
  }
  private convert(from: Type, to: Type, line: number) {
    if (from === to) return
    if (from === 'void') throw new Stop(line, 'This function gives nothing back, so there is no value to use.')
    if (isNumber(from) && isNumber(to)) { this.emit({ op: 'cast', from, to }); return }
    throw new Stop(line, to === 'string' ? `This is a ${typeName(from)}, and a String is needed. Convert it with String(…).` : `This is a ${typeName(from)}, and a ${typeName(to)} is needed.`)
  }

  /** Emits code that leaves one value, and says what type it has. */
  private expr(e: Expr): Type {
    switch (e.k) {
      case 'value': this.emit({ op: 'push', value: e.value }); return e.type
      case 'var': {
        if (Object.hasOwn(this.library.constants, e.name)) { const [type, value] = this.library.constants[e.name]; this.emit({ op: 'push', value }); return type }
        if (this.library.live && Object.hasOwn(this.library.live, e.name)) return this.native(this.library.live[e.name], e.name, [], e.line, false)
        if (Object.hasOwn(this.library.objects, e.name)) throw new Stop(e.line, `${e.name} needs something to do, such as ${e.name}.${Object.keys(this.library.objects[e.name])[0]}(…).`)
        const p = this.find(e.name, e.line)
        if (p.list) throw new Stop(e.line, `${e.name} is a list. Choose one of its values, such as ${e.name}[0].`)
        this.emit({ op: 'load', global: p.global, slot: p.slot, type: p.type })
        return p.type
      }
      case 'at': { const p = this.index(e); this.emit({ op: 'loadAt', global: p.global, slot: p.slot, type: p.type, name: e.name }); return p.type }
      case 'un': {
        const t = this.expr(e.a)
        if (!isNumber(t)) throw new Stop(e.line, `“${e.sign}” needs a number.`)
        if (e.sign === '~' && t === 'float') throw new Stop(e.line, '~ works on whole numbers only.')
        const type = e.sign === '!' ? 'bool' : promote(t)
        this.emit({ op: 'un', sign: e.sign, type })
        return type
      }
      case 'bin': {
        if (e.sign === ',') { this.expr(e.a); this.emit({ op: 'pop' }); return this.expr(e.b) }
        if (e.sign === '&&' || e.sign === '||') {
          this.test(e.a)
          const out = this.jump(e.sign === '&&' ? 'jumpUnless' : 'jumpIf')
          this.test(e.b); this.emit({ op: 'un', sign: 'bool', type: 'bool' })
          const end = this.jump('jump')
          this.land(out); this.emit({ op: 'push', value: e.sign === '&&' ? 0 : 1 })
          this.land(end)
          return 'bool'
        }
        const left = this.expr(e.a), right = this.expr(e.b)
        return this.combine(e.sign, left, right, e.line)
      }
      case 'cond': {
        this.test(e.test)
        const no = this.jump('jumpUnless'), a = this.expr(e.a), end = this.jump('jump')
        this.land(no)
        const b = this.expr(e.b)
        this.land(end)
        if (isNumber(a) !== isNumber(b)) throw new Stop(e.line, 'Both choices of ? must have the same type.')
        return isNumber(a) ? (a === b ? a : common(a, b)) : a
      }
      case 'set': {
        const list = e.to.k === 'at'
        const p = e.to.k === 'at' ? this.index(e.to) : this.find((e.to as { name: string }).name, e.line)
        const name = (e.to as { name: string }).name
        if (p.constant) throw new Stop(e.line, `${name} is const, so it cannot change.`)
        if (p.list && !list) throw new Stop(e.line, `${name} is a list. Change one value at a time, such as ${name}[0] = 1.`)
        if (p.type.startsWith('class:')) throw new Stop(e.line, `${name} is a ${typeName(p.type)}, and cannot be given a value.`)
        if (e.sign) {
          if (list) { this.emit({ op: 'dup' }); this.emit({ op: 'loadAt', global: p.global, slot: p.slot, type: p.type, name }) } else this.emit({ op: 'load', global: p.global, slot: p.slot, type: p.type })
          const right = this.expr(e.value)
          this.convert(this.combine(e.sign, p.type, right, e.line), p.type, e.line)
        } else this.convert(this.expr(e.value), p.type, e.line)
        this.emit(list ? { op: 'storeAt', global: p.global, slot: p.slot, type: p.type, name } : { op: 'store', global: p.global, slot: p.slot, type: p.type })
        return p.type
      }
      case 'step': {
        const name = (e.to as { name: string }).name
        const p = e.to.k === 'at' ? this.index(e.to) : this.find(name, e.line)
        if (p.constant) throw new Stop(e.line, `${name} is const, so it cannot change.`)
        if (!isNumber(p.type) || (p.list && e.to.k !== 'at')) throw new Stop(e.line, '++ and -- only work on numbers.')
        this.emit(e.to.k === 'at' ? { op: 'stepAt', global: p.global, slot: p.slot, type: p.type, by: e.by, after: e.after, name } : { op: 'step', global: p.global, slot: p.slot, type: p.type, by: e.by, after: e.after })
        return p.type
      }
      case 'cast': {
        const from = this.expr(e.a)
        if (e.to === 'void' || e.to.startsWith('class:') || from === 'void' || from.startsWith('class:') || (from === 'string' && e.to !== 'string')) throw new Stop(e.line, `A ${typeName(from)} cannot become a ${typeName(e.to)} this way.${from === 'string' ? ' Use .toInt() or .toFloat().' : ''}`)
        if (from !== e.to) this.emit({ op: 'cast', from, to: e.to })
        return e.to
      }
      case 'call': {
        const n = this.fns.findIndex((f) => f.name === e.name)
        if (n >= 0) {
          const f = this.fns[n]
          if (f.params.length !== e.args.length) throw new Stop(e.line, `${e.name} takes ${f.params.length} ${f.params.length === 1 ? 'value' : 'values'}, and ${e.args.length} ${e.args.length === 1 ? 'is' : 'are'} given.`)
          e.args.forEach((a, k) => this.convert(this.expr(a), f.params[k], a.line))
          this.emit({ op: 'call', fn: n })
          return f.ret
        }
        if (!Object.hasOwn(this.library.functions, e.name)) {
          const near = [...this.fns.map((f) => f.name), ...Object.keys(this.library.functions)].find((other) => other.toLowerCase() === e.name.toLowerCase())
          throw new Stop(e.line, `There is no function called ${e.name}.${near ? ` Did you mean ${near}? Capital letters matter.` : ''}`)
        }
        return this.native(this.library.functions[e.name], e.name, e.args, e.line, false)
      }
      case 'method': {
        if (e.on.k === 'var' && Object.hasOwn(this.library.objects, e.on.name)) return this.native(this.pick(this.library.objects[e.on.name], e.name, e.on.name, e.line), `${e.on.name}.${e.name}`, e.args, e.line, false)
        const type = this.expr(e.on)
        const methods = type === 'string' ? textMethods : type.startsWith('class:') ? this.library.classes[type.slice(6)].methods : undefined
        if (!methods) throw new Stop(e.line, `A ${typeName(type)} has nothing called ${e.name}.`)
        return this.native(this.pick(methods, e.name, typeName(type), e.line), `${typeName(type)}.${e.name}`, e.args, e.line, true)
      }
    }
  }
  private pick(methods: Record<string, Native>, name: string, owner: string, line: number) {
    if (!Object.hasOwn(methods, name)) throw new Stop(line, `${owner} has nothing called ${name} in this lab. It knows ${Object.keys(methods).join(', ')}.`)
    return methods[name]
  }
  private native(native: Native, name: string, args: Expr[], line: number, self: boolean): Type {
    const [least, most] = native.args
    if (args.length < least || args.length > most) throw new Stop(line, `${name} takes ${least === most ? least || 'no' : `${least} to ${most}`} ${most === 1 ? 'value' : 'values'}, and ${args.length} ${args.length === 1 ? 'is' : 'are'} given.`)
    const types = args.map((a) => { const t = this.expr(a); if (t === 'void') throw new Stop(line, 'This function gives nothing back, so there is no value to use.'); return t })
    types.forEach((t, k) => {
      const wants = native.takes?.[k] ?? 'number'
      if (wants === 'any' ? t.startsWith('class:') : wants === 'text' ? t !== 'string' : !isNumber(t)) throw new Stop(args[k].line, `${name} needs ${wants === 'text' ? 'text' : wants === 'any' ? 'text or a number' : 'a number'} ${args.length > 1 ? `as value ${k + 1}` : 'here'}, and this is a ${typeName(t)}.`)
    })
    const ret = typeof native.ret === 'function' ? native.ret(types) : native.ret
    this.emit({ op: 'native', native, name, count: args.length, types, self, ret })
    return ret
  }
  private index(e: Extract<Expr, { k: 'at' }>): Place {
    const p = this.find(e.name, e.line)
    if (!p.list) throw new Stop(e.line, `${e.name} is not a list, so it has no numbered values.`)
    const t = this.expr(e.index)
    if (!isNumber(t) || t === 'float') throw new Stop(e.line, 'The position in a list must be a whole number.')
    return p
  }
  private combine(sign: string, left: Type, right: Type, line: number): Type {
    const compare = ['==', '!=', '<', '>', '<=', '>='].includes(sign)
    let type: Type
    if (left === 'void' || right === 'void') throw new Stop(line, 'This function gives nothing back, so there is no value to use.')
    if (left === 'string' || right === 'string') {
      if (sign === '+') type = 'string'
      else if (compare && left === right) type = 'bool'
      else throw new Stop(line, compare ? `This compares a ${typeName(left)} with a ${typeName(right)}. They must be of the same kind.` : `Text cannot be used with “${sign}”.`)
    } else if (!isNumber(left) || !isNumber(right)) throw new Stop(line, `“${sign}” needs numbers.`)
    else if (compare) type = 'bool'
    else if (sign === '<<' || sign === '>>') type = promote(left)
    else type = common(left, right)
    if (['%', '&', '|', '^', '<<', '>>'].includes(sign) && (left === 'float' || right === 'float')) throw new Stop(line, `“${sign}” works on whole numbers only.`)
    this.emit({ op: 'bin', sign, type, left, right })
    return type
  }
}

const text = (args: [number, number], ret: Type, run: (self: string, ...more: never[]) => Val, takes?: Native['takes']): Native => ({ args, ret, takes, run: (_, given) => run(...(given as unknown as [string])) })
const textMethods: Record<string, Native> = {
  length: text([0, 0], 'int', (s) => s.length),
  charAt: text([1, 1], 'char', (s, n: number) => s.charCodeAt(n) || 0),
  indexOf: text([1, 1], 'int', (s, part: string | number) => s.indexOf(typeof part === 'number' ? String.fromCharCode(part) : part), ['any']),
  substring: text([1, 2], 'string', (s, from: number, to?: number) => s.substring(from, to)),
  toInt: text([0, 0], 'long', (s) => parseInt(s, 10) || 0),
  toFloat: text([0, 0], 'float', (s) => parseFloat(s) || 0),
}

export function compile(source: string, library: Library): { program: Program & { starts: { slot: number; value: Val }[] } } | { fault: Fault } {
  if (source.length > 20000) return { fault: { line: 1, text: 'This program is longer than the lab accepts.' } }
  try {
    const compiler = new Compiler(library, new Reader(tokenise(source, library.intBits, library.headers), library).program())
    return { program: { ...compiler.compile(), starts: compiler.starts } }
  } catch (e) {
    if (e instanceof Stop) return { fault: { line: e.line, text: e.message } }
    if (e instanceof RangeError) return { fault: { line: 1, text: 'This program is nested too deeply for the lab.' } }
    // A gap in the compiler must never take the page down with it.
    return { fault: { line: 1, text: 'The lab cannot make sense of this program. Take back the last change, and try it another way.' } }
  }
}
