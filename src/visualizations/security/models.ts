import { ctr, ecb, tag } from './aes'

/* ---- One cipher, three modes ---- */
/** A loaf of bread, 24 blocks wide and 15 high. */
const loaf = ['........................', '........................', '.......aaaaaaaaa........', '.....aaaaaaaaaaaaaa.....', '...aaabaaaabaaaabaaaa...', '..aaaabaaaabaaaabaaaaa..', '..aaabaaaabaaaabaaaaaa..', '.aaaabaaaabaaaabaaaaaaa.', '.aaaaaaaaaaaaaaaaaaaaaa.', '.cccccccccccccccccccccc.', '.cccccccccccccccccccccc.', '..cccccccccccccccccccc..', '...cccccccccccccccccc...', '........................', '........................']
export const WIDE = loaf[0].length, HIGH = loaf.length
const shade: Record<string, number> = { '.': 240, a: 150, b: 90, c: 190 }
export const picture = loaf.flatMap((r) => [...r].map((c) => shade[c]))
const key = Uint8Array.from({ length: 16 }, (_, i) => (i * 37 + 11) % 256), nonce = Uint8Array.from({ length: 12 }, (_, i) => i + 1)
export type Mode = 'ecb' | 'ctr' | 'gcm'
/** The block that somebody changes on its way: in the middle of the crust. */
export const HIT = 7 * WIDE + 11
export function modes(mode: Mode, touched: boolean) {
  const plain = picture.map((x) => new Uint8Array(16).fill(x)), sealed = mode === 'ecb' ? ecb(key, plain) : ctr(key, nonce, plain), made = mode === 'gcm' ? tag(key, nonce, sealed) : undefined
  // One bit is turned over, in every byte of one block, so that it can be seen.
  const arrived = sealed.map((b, i) => (touched && i === HIT ? b.map((x) => x ^ 0x40) : b))
  const fits = made && tag(key, nonce, arrived).every((x, i) => x === made[i]), refused = mode === 'gcm' && !fits
  // Without the inverse cipher, a changed block of ECB opens to something that depends on all its bits. Encrypting it once more shows noise of the same kind.
  const opened = refused ? undefined : mode === 'ecb' ? arrived.map((b, i) => (touched && i === HIT ? ecb(key, [b])[0] : plain[i])) : ctr(key, nonce, arrived)
  return { sealed: sealed.map((b) => b[0]), kinds: new Set(sealed.map((b) => b.join())).size, blocks: plain.length, opened: opened?.map((b) => (b[0] + b[5] + b[10]) / 3), refused, tag: made && [...made.slice(0, 4)].map((x) => x.toString(16).padStart(2, '0')).join('') }
}

/* ---- How long does a password hold? ---- */
export const letterSets: Record<string, [name: string, size: number, example: (n: number) => string]> = { digits: ['digits', 10, (n) => '4829157306482915730648291'.slice(0, n)], small: ['small letters', 26, (n) => 'kqzvmwtrhbxjplgndfycsaeou'.slice(0, n)], all: ['letters, digits and signs', 94, (n) => 'v7#Kq!2mW%tR9z&Xb4^Lp8*Gd'.slice(0, n)], words: ['whole words from a list', 7776, (n) => ['ladder', 'onion', 'violin', 'harbour', 'pebble', 'mustard', 'lantern', 'gravel', 'socket', 'meadow'].slice(0, n).join(' ')] }
/** `speed` is the power of ten of guesses each second. On average, half of all possibilities are tried. */
export function hold(set: string, length: number, speed: number) { const bits = length * Math.log2(letterSets[set][1]), exponent = length * Math.log10(letterSets[set][1]) - Math.log10(2) - speed; return { bits, exponent } }
export const spans: [power: number, name: string][] = [[0, 'a second'], [3.556, 'an hour'], [4.937, 'a day'], [7.499, 'a year'], [9.499, 'a century'], [14, '3 million years'], [17.64, 'age of the universe']]
export const inWords = (e: number) => { if (e < 0) return 'less than a second'; const s = 10 ** e; return s < 120 ? `${Math.round(s)} seconds` : s < 7200 ? `${Math.round(s / 60)} minutes` : s < 172800 ? `${Math.round(s / 3600)} hours` : s < 3.156e7 ? `${Math.round(s / 86400)} days` : e < 10.5 ? `${Math.round(s / 3.156e7).toLocaleString('en')} years` : e < 13.5 ? `${Math.round(s / 3.156e10).toLocaleString('en')} thousand years` : e < 16.5 ? `${Math.round(s / 3.156e13).toLocaleString('en')} million years` : e < 17.64 ? `${(s / 3.156e16).toFixed(1)} thousand million years` : 'longer than the universe exists' }

/* ---- Quantum computers ---- */
export interface Method { id: string; name: string; work: string; now: number; then: number; by: 'Shor' | 'Grover' | 'none' }
/** Strength in bits: how many steps the best known attack needs, as a power of two. `then` counts the steps of a large, error-free quantum computer. */
export const methods: Method[] = [
  { id: 'rsa', name: 'RSA, 2,048 bits', work: 'signs, exchanges keys', now: 112, then: 0, by: 'Shor' }, { id: 'ecdh', name: 'X25519', work: 'exchanges keys', now: 128, then: 0, by: 'Shor' }, { id: 'ed', name: 'Ed25519', work: 'signs', now: 128, then: 0, by: 'Shor' },
  { id: 'aes128', name: 'AES-128', work: 'encrypts', now: 128, then: 64, by: 'Grover' }, { id: 'aes256', name: 'AES-256', work: 'encrypts', now: 256, then: 128, by: 'Grover' }, { id: 'mlkem', name: 'ML-KEM-768', work: 'exchanges keys', now: 192, then: 192, by: 'none' }, { id: 'mldsa', name: 'ML-DSA-65', work: 'signs', now: 192, then: 192, by: 'none' },
]
/** The rule of Mosca: if keeping and changing together take longer than the machine, some secrets will be read. */
export const late = (keep: number, change: number, machine: number) => Math.max(0, keep + change - machine)

/* ---- A guess that leaves a trace ---- */
export const LINES = 16, SECRET = 11
export const publicValues = [3, 7, 1, 9, 4, 14, 6, 2]
export interface SpeculationState { stage: string; index: number; guess?: string; loaded?: number; register?: string; warm: number[]; times?: number[]; undone?: boolean }
export function speculate(inside: boolean, fence: boolean): { text: string; lit: string[]; state: SpeculationState }[] {
  const index = inside ? 5 : 9, value = inside ? publicValues[5] : SECRET, base = { index, warm: [] as number[] }
  const f = [{ text: 'A list has eight public numbers. The program asks for number five or nine, and first checks: is it below eight? The size of the list has to come from slow memory.', lit: ['check'], state: { ...base, stage: 'waits for the size' } }]
  const out = f as { text: string; lit: string[]; state: SpeculationState }[]
  if (fence) {
    out.push({ text: 'Here stands a barrier. The processor waits until the check is decided, although it has nothing else to do.', lit: ['check', 'guess'], state: { ...base, stage: 'waits at the barrier' } })
    if (!inside) { out.push({ text: 'Nine is too large. The program goes the other way. Nothing was read, and nothing was left behind.', lit: ['check', 'cache'], state: { ...base, stage: 'refused', times: Array(LINES).fill(200) } }); return out }
  } else out.push({ text: 'Waiting would waste a hundred steps. The last thousand times the answer was yes, so the processor guesses yes and goes on.', lit: ['guess'], state: { ...base, stage: 'guesses', guess: 'yes' } })
  out.push({ text: inside ? `It loads number five of the list: ${value}.` : `It loads number nine. The list ends at eight. What lies behind it belongs to somebody else: ${value}.`, lit: ['list', 'register'], state: { ...base, stage: fence ? 'works' : 'works ahead', guess: fence ? undefined : 'yes', loaded: index, register: String(value) } })
  out.push({ text: `The program uses this number to look something up in a table. So line ${value} of the table is brought into the cache.`, lit: ['register', 'cache'], state: { ...base, stage: fence ? 'works' : 'works ahead', guess: fence ? undefined : 'yes', loaded: index, register: String(value), warm: [value] } })
  if (!inside) out.push({ text: 'The size arrives. The guess was wrong. The processor takes everything back: the register is empty, as if nothing had happened. But the cache is only there for speed, and nobody tidies it up.', lit: ['check', 'register', 'cache'], state: { ...base, stage: 'takes it back', undone: true, warm: [value] } })
  else out.push({ text: fence ? 'The work is done. The result is the same, only later. That is the price of the barrier.' : 'The size arrives. The guess was right, and time was saved. This is why processors do it.', lit: ['check', 'guess'], state: { ...base, stage: 'done', register: String(value), warm: [value] } })
  const times = Array.from({ length: LINES }, (_, i) => (i === value ? 40 : 200))
  out.push({ text: inside ? 'One line of the table is now fast. That is no secret, because the number was public.' : `Another program on the same core can now measure how long each line takes. Fifteen are slow, and one is fast: number ${value}. A number that was never handed out is known.`, lit: ['cache', 'watch'], state: { ...base, stage: inside ? 'done' : 'takes it back', undone: !inside, register: inside ? String(value) : undefined, warm: [value], times } })
  return out
}

/* ---- Rows that disturb each other ---- */
export const CELLS = 24, WORD = 8
/** How many openings of a neighbour each cell of the row in the middle can stand, in thousands, within one refresh. Most stand everything. Made up, with the weakest as found by Kim and others in 2014. */
export const weak: Record<number, number> = { 2: 139, 9: 310, 12: 420, 17: 560, 20: 800, 21: 980 }
export interface RowSetup { opens: number; twice: boolean; watch: boolean; ecc: boolean }
export function rows(v: RowSetup) {
  // Two refreshes in the same time leave half of the openings between them. A watcher refreshes the neighbours after 100,000.
  const between = Math.min(v.opens / (v.twice ? 2 : 1), v.watch ? 100 : Infinity), flipped = Object.entries(weak).filter(([, limit]) => between >= limit).map(([c]) => Number(c))
  const words = Array.from({ length: CELLS / WORD }, (_, w) => flipped.filter((c) => Math.floor(c / WORD) === w).length)
  const seen = words.map((n) => (n === 0 ? 'right' : !v.ecc ? 'wrong' : n === 1 ? 'repaired' : n === 2 ? 'noticed' : 'wrong')) as ('right' | 'wrong' | 'repaired' | 'noticed')[]
  return { between, flipped, words: seen, bad: seen.includes('wrong') }
}

/* ---- What power gives away ---- */
export type Remedy = 'none' | 'same' | 'noise'
export interface TraceSetup { secret: number; remedy: Remedy; runs: number }
const wave = (n: number) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x) }
/** A made-up chip works through eight bits. For a 0 it squares, and for a 1 it squares and multiplies. `same` always does both. */
export function power(v: TraceSetup) {
  const bits = v.secret.toString(2).padStart(8, '0').split('').map(Number), SLOT = 14, points: number[] = [], spread = v.remedy === 'noise' ? 2.2 / Math.sqrt(v.runs) : 0.05
  bits.forEach((bit, b) => { for (let i = 0; i < SLOT; i++) { const work = i >= 1 && i < 6 ? 1 : i >= 8 && i < 13 && (bit === 1 || v.remedy === 'same') ? 1.45 : 0.25; points.push(work + (wave(b * SLOT + i + (v.remedy === 'noise' ? v.runs * 1000 + 3 : 0)) - 0.5) * 2 * spread) } })
  // Somebody who watches compares the second half of each slot with a fixed level.
  const read = bits.map((_, b) => { const part = points.slice(b * SLOT + 8, b * SLOT + 13); return part.reduce((x, y) => x + y, 0) / part.length > 0.85 ? 1 : 0 })
  return { bits, points, read, slot: SLOT, right: read.filter((x, i) => x === bits[i]).length, known: read.every((x, i) => x === bits[i]) }
}

/* ---- Who guards what? ---- */
export type Rent = 'own' | 'iaas' | 'paas' | 'saas'
export const rents: Record<Rent, string> = { own: 'Your own cellar', iaas: 'Rented machines', paas: 'Rented platform', saas: 'Finished software' }
export const duties: { id: string; name: string; who: Record<Rent, 'you' | 'they' | 'both'> }[] = (
  [['data', 'Data, and who may see it', 'yyyy'], ['settings', 'Settings', 'yyyy'], ['accounts', 'Accounts and people', 'yyyy'], ['devices', 'Laptops and phones', 'yyyb'], ['app', 'Application', 'yybb'], ['net', 'Network rules', 'yybt'], ['os', 'Operating system', 'yytt'], ['host', 'Machines and drives', 'yttt'], ['room', 'Building, power, guards', 'yttt']] as const
).map(([id, name, code]) => ({ id, name, who: Object.fromEntries((['own', 'iaas', 'paas', 'saas'] as const).map((r, i) => [r, ({ y: 'you', t: 'they', b: 'both' } as const)[code[i] as 'y']])) as Record<Rent, 'you' | 'they' | 'both'> }))
