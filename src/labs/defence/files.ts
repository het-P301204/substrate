/** Files as evidence: fingerprints, ciphers, a tiny program and an invented firmware image. */
import { crc32, sha256 } from '../hardware-security/crypto'

const bytesOf = (text: string) => new TextEncoder().encode(text)
export const hex = (b: Uint8Array | number[]) => [...b].map((x) => x.toString(16).padStart(2, '0')).join('')
const unhex = (t: string) => Uint8Array.from(t.match(/../g) ?? [], (x) => parseInt(x, 16))

/* ---- Fingerprints ---- */
export const files: { name: string; first: string; now: string }[] = [
  { name: 'opening-hours.txt', first: 'Monday to Friday 7 to 18, Saturday 7 to 13.', now: 'Monday to Friday 7 to 18, Saturday 7 to 13.' },
  { name: 'price-list.csv', first: 'rye bread;3.80\ncroissant;1.90\nbaguette;1.70', now: 'rye bread;3.80\ncroissant;1.60\nbaguette;1.70' },
  { name: 'recipe.txt', first: 'Flour 1000 g, water 680 g, salt 20 g, yeast 5 g.', now: 'Flour 1000 g, water 680 g, salt 20 g, yeast 5 g.' },
  { name: 'label-tool.txt', first: 'Label tool 3.1 for the counter. Prints one label at a time.', now: 'Label tool 3.1 for the counter. Prints one label at a time, and tells somebody.' },
  { name: 'staff-rota.txt', first: 'Week 52: early shift A and C, late shift B.', now: 'Week 52: early shift A and C, late shift B.' },
]
export const DOWNLOAD = 'label-tool.txt'
export type Fingerprint = 'sha256' | 'crc32'
const print = (text: string, how: Fingerprint) => (how === 'sha256' ? sha256(text) : crc32(text))
const bits = (a: string, b: string) => [...a].reduce((n, x, i) => n + (parseInt(x, 16) ^ parseInt(b[i], 16)).toString(2).replaceAll('0', '').length, 0)
/** `beside` is the list that lies next to the download. Whoever replaced the download replaced that list too. */
export function fingerprints(how: Fingerprint, list: 'beside' | 'signed', added: string, chosen: string) {
  const rows = files.map((f) => {
    const text = f.name === chosen ? f.now + added : f.now, expected = print(list === 'beside' && f.name === DOWNLOAD ? f.now : f.first, how), found = print(text, how)
    return { name: f.name, text, expected, found, same: expected === found }
  })
  const f = files.find((x) => x.name === chosen)!, plain = print(f.now, how), after = print(f.now + added, how)
  return { rows, plain, after, changed: bits(plain, after), of: plain.length * 4 }
}

/* ---- Encryption, hash, keyed hash ---- */
const roll = (x: number, n: number) => (x << n) | (x >>> (32 - n))
/** ChaCha20 as RFC 8439 describes it. Tested against its examples. Real programs use a proven library, and always with a check for changes. */
export function chacha20(key: Uint8Array, counter: number, nonce: Uint8Array, data: Uint8Array) {
  const k = new DataView(key.buffer, key.byteOffset), n = new DataView(nonce.buffer, nonce.byteOffset), out = new Uint8Array(data.length)
  for (let at = 0; at < data.length; at += 64) {
    const start = Int32Array.from([0x61707865, 0x3320646e, 0x79622d32, 0x6b206574, ...Array.from({ length: 8 }, (_, i) => k.getUint32(i * 4, true)), counter + at / 64, ...[0, 4, 8].map((i) => n.getUint32(i, true))]), x = start.slice()
    const quarter = (a: number, b: number, c: number, d: number) => { x[a] += x[b]; x[d] = roll(x[d] ^ x[a], 16); x[c] += x[d]; x[b] = roll(x[b] ^ x[c], 12); x[a] += x[b]; x[d] = roll(x[d] ^ x[a], 8); x[c] += x[d]; x[b] = roll(x[b] ^ x[c], 7) }
    for (let i = 0; i < 10; i++) { quarter(0, 4, 8, 12); quarter(1, 5, 9, 13); quarter(2, 6, 10, 14); quarter(3, 7, 11, 15); quarter(0, 5, 10, 15); quarter(1, 6, 11, 12); quarter(2, 7, 8, 13); quarter(3, 4, 9, 14) }
    const block = new DataView(new ArrayBuffer(64)); x.forEach((v, i) => block.setInt32(i * 4, v + start[i], true))
    for (let i = 0; i < 64 && at + i < data.length; i++) out[at + i] = data[at + i] ^ block.getUint8(i)
  }
  return out
}
/** HMAC with SHA-256, as in RFC 2104. */
export function hmac(key: Uint8Array, data: Uint8Array) {
  const k = new Uint8Array(64); k.set(key.length > 64 ? unhex(sha256(key)) : key)
  const pad = (x: number, rest: Uint8Array) => Uint8Array.from([...k.map((v) => v ^ x), ...rest])
  return sha256(pad(0x5c, unhex(sha256(pad(0x36, data)))))
}
export const jobs = [
  { id: 'letter', task: 'Send a recipe that only one colleague may read', right: 'encrypt', why: 'It has to be readable again at the other end, and only there.' },
  { id: 'login', task: 'Store the passwords of customers', right: 'password', why: 'Nobody has to read them back, only to compare. A deliberately slow hash with a salt makes guessing expensive.' },
  { id: 'download', task: 'Notice whether a download arrived undamaged', right: 'hash', why: 'A fingerprint from a trusted place is enough. There is nothing to hide.' },
  { id: 'order', task: 'Two shops that share a key check that an order was not altered', right: 'mac', why: 'Only somebody with the key can calculate the stamp. A plain hash could be calculated anew by anybody.' },
  { id: 'update', task: 'Prove to every customer that an update is yours', right: 'signature', why: 'Everybody can check it with the public key, and nobody but you can make it.' },
] as const
export interface CipherSetup { what: 'encrypt' | 'hash' | 'mac'; text: string; key: string; other: string; number: number }
export function cipher(v: CipherSetup) {
  // A real program would stretch the word with a slow function. One hash is enough to show the idea.
  const data = bytesOf(v.text), key = unhex(sha256(v.key)), other = unhex(sha256(v.other)), nonce = new Uint8Array(12); new DataView(nonce.buffer).setUint32(8, v.number)
  if (v.what === 'hash') return { out: sha256(data), length: 64, back: undefined, fits: undefined }
  if (v.what === 'mac') { const out = hmac(key, data); return { out, length: 64, back: undefined, fits: hmac(other, data) === out } }
  const sealed = chacha20(key, 1, nonce, data), opened = chacha20(other, 1, nonce, sealed), back = new TextDecoder().decode(opened)
  return { out: hex(sealed), length: sealed.length * 2, back: v.other === v.key ? back : hex(opened), fits: v.other === v.key }
}

/* ---- A tiny program, byte by byte ---- */
const le = (value: number, size: number) => Array.from({ length: size }, (_, i) => Math.floor(value / 256 ** i) % 256)
const MESSAGE = 'The bread is ready.\n'
export interface Part { id: string; name: string; from: number; bytes: number[]; says: string }
/** A complete program for Linux on x86-64, written by hand: 173 bytes that print one line and stop. */
export const program: Part[] = (() => {
  const code = [...[0xb8, ...le(1, 4)], ...[0xbf, ...le(1, 4)], ...[0x48, 0x8d, 0x35, ...le(16, 4)], ...[0xba, ...le(MESSAGE.length, 4)], 0x0f, 0x05, ...[0xb8, ...le(60, 4)], 0x31, 0xff, 0x0f, 0x05], size = 120 + code.length + MESSAGE.length
  const list: [string, string, number[], string][] = [
    ['magic', 'Magic number', [0x7f, 0x45, 0x4c, 0x46], 'The letters ELF after one special byte. Every compiled program for Linux begins like this.'],
    ['kind', '64 bits, little end first', [2, 1, 1, ...le(0, 9)], 'A program for a 64-bit machine that stores the small end of a number first.'],
    ['machine', 'For which processor', [...le(2, 2), ...le(0x3e, 2), ...le(1, 4)], 'Type 2 is a program that can be started. 0x3e stands for x86-64.'],
    ['entry', 'Where to begin', le(0x400078, 8), 'The address of the first instruction.'],
    ['tables', 'Where the tables are', [...le(64, 8), ...le(0, 8), ...le(0, 4), ...le(64, 2), ...le(56, 2), ...le(1, 2), ...le(0, 6)], 'One table entry follows at byte 64. There is no list of sections, so a tool has fewer names to show.'],
    ['segment', 'What to put into memory', [...le(1, 4), ...le(5, 4), ...le(0, 8), ...le(0x400000, 8), ...le(0x400000, 8), ...le(size, 8), ...le(size, 8), ...le(0x1000, 8)], 'Load the whole file, readable and executable (5), and not writable.'],
    ['code', 'Instructions', code, 'Eight instructions. Two of them ask the kernel for something.'],
    ['text', 'Text', [...bytesOf(MESSAGE)], 'What it prints. Texts are the quickest way to a first idea of a program.'],
  ]
  let from = 0
  return list.map(([id, name, bytes, says]) => { const part = { id, name, from, bytes, says }; from += bytes.length; return part })
})()
export const programBytes = Uint8Array.from(program.flatMap((p) => p.bytes))
/** What a disassembler shows for the code of this program. */
export const instructions: [at: number, bytes: string, text: string, says: string][] = [
  [0x78, 'b8 01 00 00 00', 'mov eax, 1', 'call number 1: write'], [0x7d, 'bf 01 00 00 00', 'mov edi, 1', 'to output 1, the screen'], [0x82, '48 8d 35 10 00 00 00', 'lea rsi, [rip+0x10]', 'the text at 0x99'], [0x89, `ba 14 00 00 00`, 'mov edx, 20', '20 characters'], [0x8e, '0f 05', 'syscall', 'ask the kernel to write'],
  [0x90, 'b8 3c 00 00 00', 'mov eax, 60', 'call number 60: exit'], [0x95, '31 ff', 'xor edi, edi', 'result 0, all is well'], [0x97, '0f 05', 'syscall', 'ask the kernel to end it'],
]
/** Three files whose names promise something. Only the first bytes of the other two are here. */
export const strangers: { name: string; bytes: Uint8Array; whole: boolean }[] = [
  { name: 'bread', bytes: programBytes, whole: true },
  { name: 'invoice.pdf', bytes: Uint8Array.from([0x4d, 0x5a, 0x90, 0, 3, 0, 0, 0, 4, 0, 0, 0, 0xff, 0xff, 0, 0, 0xb8, 0, 0, 0, 0, 0, 0, 0, 0x40, 0, 0, 0, 0, 0, 0, 0, ...bytesOf('This program cannot be run in DOS mode.')]), whole: false },
  { name: 'oven.jpg', bytes: Uint8Array.from([0xff, 0xd8, 0xff, 0xe0, 0, 0x10, 0x4a, 0x46, 0x49, 0x46, 0, 1, 1, 0, 0, 1, 0, 1, 0, 0]), whole: false },
]
const magics: [bytes: number[], kind: string][] = [[[0x7f, 0x45, 0x4c, 0x46], 'ELF program for Linux'], [[0x4d, 0x5a], 'program for Windows (MZ)'], [[0xff, 0xd8, 0xff], 'JPEG picture'], [[0x25, 0x50, 0x44, 0x46], 'PDF document']]
export const kindOf = (b: Uint8Array) => magics.find(([m]) => m.every((x, i) => b[i] === x))?.[1] ?? 'unknown'
/** Rows of readable characters, at least `least` long, as the tool `strings` finds them. */
export function strings(b: Uint8Array, least: number) {
  const found: { at: number; text: string }[] = []; let now = '', from = 0
  for (let i = 0; i <= b.length; i++) { const c = b[i]; if (i < b.length && c >= 32 && c < 127) { if (!now) from = i; now += String.fromCharCode(c) } else { if (now.length >= least) found.push({ at: from, text: now }); now = '' } }
  return found
}
export const dump = (b: Uint8Array, from = 0, count = 64) => Array.from({ length: Math.ceil(Math.min(count, b.length - from) / 16) }, (_, r) => {
  const row = [...b.slice(from + r * 16, Math.min(from + r * 16 + 16, from + count))]
  return `${(from + r * 16).toString(16).padStart(8, '0')}  ${row.map((x) => x.toString(16).padStart(2, '0')).join(' ').padEnd(47)}  ${row.map((x) => (x >= 32 && x < 127 ? String.fromCharCode(x) : '.')).join('')}`
}).join('\n')

/* ---- An invented firmware image ---- */
export const KIB = 1024
/** 0 to 8: how surprising the next byte is. Text has about 4 to 5, packed or encrypted data nearly 8. */
export function entropy(b: Uint8Array) {
  const count = new Array<number>(256).fill(0); for (const x of b) count[x]++
  return count.reduce((sum, n) => (n ? sum + (n / b.length) * Math.log2(b.length / n) : sum), 0)
}
let made: Uint8Array | undefined
/** 64 KiB, always the same: a start program, a packed kernel, a file system, settings and empty space. */
export function image() {
  if (made) return made
  let seed = 20261226; const next = () => { seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0; return seed >>> 24 }
  const b = new Uint8Array(64 * KIB).fill(0xff), put = (at: number, x: ArrayLike<number>) => b.set(x, at)
  for (let i = 0; i < 6 * KIB; i++) b[i] = next() % 3 ? [0, 0x20, 0x46, 0x68, 0x70, 0xbd, 0xb5, 0x4b][next() % 8] : next()
  put(0, bytesOf('NWB-BOOT 1.2 for oven controller\0')); put(3 * KIB, bytesOf('Press any key within 3 s for console\0checksum bad, starting anyway\0'))
  for (let i = 8 * KIB; i < 34 * KIB; i++) b[i] = next()
  put(8 * KIB, [0x1f, 0x8b, 8, 0])
  for (let i = 36 * KIB; i < 54 * KIB; i++) b[i] = next()
  put(36 * KIB, bytesOf('hsqs'))
  const settings = 'device=oven-controller\nversion=2.1.0\nbuilt=2019-03-14\nbroker=mqtt.northwind.example\nuser=oven\npassword=<password>\nupdate=http://updates.northwind.example/oven\n'
  for (let i = 0; i < 4; i++) put(56 * KIB + i * KIB, bytesOf(settings))
  return (made = b)
}
const marks: [bytes: number[], what: string][] = [[[...bytesOf('NWB-BOOT')], 'start program, version 1.2'], [[0x1f, 0x8b, 8], 'gzip, packed data (the kernel)'], [[...bytesOf('hsqs')], 'SquashFS, a packed file system'], [[...bytesOf('device=')], 'settings as plain text']]
export function scan(b = image()) {
  const found: { at: number; what: string }[] = []
  for (let i = 0; i < b.length; i++) for (const [m, what] of marks) if (m.every((x, k) => b[i + k] === x) && !found.some((f) => f.what === what)) found.push({ at: i, what })
  return found
}
/** What lies in the file system once it is unpacked. Invented, and only text. */
export const contents: { path: string; text: string; note?: 'secret' | 'old' | 'open' }[] = [
  { path: '/etc/version', text: 'northwind-oven 2.1.0\nbuilt 2019-03-14' },
  { path: '/etc/cloud.conf', text: 'broker=mqtt.northwind.example\nport=1883\nuser=oven\npassword=<password>      # the same in every oven', note: 'secret' },
  { path: '/etc/init.d/services', text: 'start webserver\nstart telnetd            # for the service team\nstart oven-control', note: 'open' },
  { path: '/usr/lib/components.txt', text: 'linux 4.4\nbusybox 1.26\nopenssl 1.0.2', note: 'old' },
  { path: '/etc/update.conf', text: 'url=http://updates.northwind.example/oven\nverify=md5', note: 'open' },
  { path: '/www/index.html', text: '<h1>Oven 1</h1>\n<p>Temperature: 210 degrees</p>' },
]
