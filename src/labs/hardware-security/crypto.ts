/** Real hashing, and signatures with a key that is far too small to be safe. For demonstrations only. */

const K = Array.from({ length: 64 }, (_, n) => {
  // The constants of SHA-256 are the first bits of the cube roots of the first 64 primes.
  let count = -1, p = 1
  while (count < n) { p++; let prime = true; for (let d = 2; d * d <= p; d++) if (p % d === 0) { prime = false; break } if (prime) count++ }
  const root = Math.cbrt(p)
  return Math.floor((root - Math.floor(root)) * 2 ** 32)
})
const START = [0x6a09e667, 0xbb67ae85, 0x3c6ef372, 0xa54ff53a, 0x510e527f, 0x9b05688c, 0x1f83d9ab, 0x5be0cd19]
const turn = (x: number, n: number) => (x >>> n) | (x << (32 - n))

/** SHA-256 of a text or of bytes, as 64 hexadecimal digits. */
export function sha256(text: string | Uint8Array): string {
  const bytes = typeof text === 'string' ? new TextEncoder().encode(text) : text, length = Math.ceil((bytes.length + 9) / 64) * 64
  const data = new Uint8Array(length)
  data.set(bytes); data[bytes.length] = 0x80
  new DataView(data.buffer).setUint32(length - 4, bytes.length * 8)
  const h = [...START], w = new Array<number>(64)
  for (let at = 0; at < length; at += 64) {
    const view = new DataView(data.buffer, at)
    for (let n = 0; n < 64; n++) {
      if (n < 16) { w[n] = view.getInt32(n * 4); continue }
      const a = w[n - 15], b = w[n - 2]
      w[n] = (w[n - 16] + w[n - 7] + (turn(a, 7) ^ turn(a, 18) ^ (a >>> 3)) + (turn(b, 17) ^ turn(b, 19) ^ (b >>> 10))) | 0
    }
    let [a, b, c, d, e, f, g, x] = h
    for (let n = 0; n < 64; n++) {
      const one = (x + (turn(e, 6) ^ turn(e, 11) ^ turn(e, 25)) + ((e & f) ^ (~e & g)) + K[n] + w[n]) | 0
      const two = ((turn(a, 2) ^ turn(a, 13) ^ turn(a, 22)) + ((a & b) ^ (a & c) ^ (b & c))) | 0
      x = g; g = f; f = e; e = (d + one) | 0; d = c; c = b; b = a; a = (one + two) | 0
    }
    for (const [n, v] of [a, b, c, d, e, f, g, x].entries()) h[n] = (h[n] + v) | 0
  }
  return h.map((n) => (n >>> 0).toString(16).padStart(8, '0')).join('')
}

function power(base: bigint, exponent: bigint, modulus: bigint) {
  let result = 1n
  for (base %= modulus; exponent; exponent >>= 1n) { if (exponent & 1n) result = (result * base) % modulus; base = (base * base) % modulus }
  return result
}
function inverse(a: bigint, m: bigint) {
  let [r, next, s, after] = [m, a, 0n, 1n]
  while (next) { const q = r / next; [r, next] = [next, r - q * next]; [s, after] = [after, s - q * after] }
  return ((s % m) + m) % m
}
export interface Key { owner: string; /** Anyone may know this half. */ n: bigint; e: bigint; /** Only the owner holds this half. */ d: bigint }
const make = (owner: string, p: bigint, q: bigint): Key => ({ owner, n: p * q, e: 65537n, d: inverse(65537n, (p - 1n) * (q - 1n)) })
/** 64-bit RSA. Real keys have at least 2,048 bits. This one could be broken in moments. */
export const maker = make('the maker', 4294967291n, 4294967279n)
export const stranger = make('someone else', 4294967231n, 4294967197n)

const digest = (text: string, n: bigint) => BigInt(`0x${sha256(text)}`) % n
export const sign = (text: string, key: Key) => power(digest(text, key.n), key.d, key.n).toString(16).padStart(16, '0')
export const verify = (text: string, signature: string, key: Pick<Key, 'n' | 'e'>) => /^[0-9a-f]{1,17}$/.test(signature) && power(BigInt(`0x${signature}`), key.e, key.n) === digest(text, key.n)
/** Short name of a public key: its hash. */
export const keyPrint = (key: Pick<Key, 'n' | 'e'>) => sha256(`${key.n.toString(16)}:${key.e}`)
/** Proves knowledge of a secret without sending it. */
export const answerTo = (challenge: string, secret: string) => sha256(`${secret}|${challenge}|${secret}`)
/** CRC-32: finds accidents, and stops nobody. */
export function crc32(text: string) {
  let c = 0xffffffff
  for (const b of new TextEncoder().encode(text)) { c ^= b; for (let k = 0; k < 8; k++) c = c & 1 ? (c >>> 1) ^ 0xedb88320 : c >>> 1 }
  return ((c ^ 0xffffffff) >>> 0).toString(16).padStart(8, '0')
}
