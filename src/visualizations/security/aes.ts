/** AES with 128 bits, as FIPS 197 describes it, and three ways to use it. For this drawing only, and tested against published examples. Real programs use a library. */
const mul = (a: number, b: number) => { let r = 0; for (; b; b >>= 1) { if (b & 1) r ^= a; a = a & 0x80 ? ((a << 1) ^ 0x11b) & 0xff : a << 1 } return r }
/** The table of the standard, calculated: the inverse in the field of 256 numbers, and then a mixing of the bits. */
const S = (() => { const inverse = (a: number) => { if (!a) return 0; for (let b = 1; b < 256; b++) if (mul(a, b) === 1) return b; return 0 }; return Uint8Array.from({ length: 256 }, (_, a) => { const b = inverse(a); let r = 0x63; for (let k = 0; k < 5; k++) r ^= ((b << k) | (b >> (8 - k))) & 0xff; return r }) })()
function schedule(key: Uint8Array) {
  const w = Array.from({ length: 4 }, (_, i) => [...key.slice(i * 4, i * 4 + 4)]); let round = 1
  for (let i = 4; i < 44; i++) { let t = [...w[i - 1]]; if (i % 4 === 0) { t = [t[1], t[2], t[3], t[0]].map((x) => S[x]); t[0] ^= round; round = mul(round, 2) } w.push(w[i - 4].map((x, k) => x ^ t[k])) }
  return w.flat()
}
export function aes(key: Uint8Array) {
  const k = schedule(key)
  return (block: Uint8Array) => {
    let s = Array.from(block, (x, i) => x ^ k[i])
    for (let r = 1; r <= 10; r++) {
      s = s.map((_, i) => S[s[(i + 4 * (i % 4)) % 16]])
      if (r < 10) s = s.map((_, i) => { const c = i - (i % 4), at = (n: number) => s[c + ((i + n) % 4)]; return mul(at(0), 2) ^ mul(at(1), 3) ^ at(2) ^ at(3) })
      s = s.map((x, i) => x ^ k[r * 16 + i])
    }
    return Uint8Array.from(s)
  }
}
const big = (b: Uint8Array) => b.reduce((n, x) => (n << 8n) | BigInt(x), 0n)
const small = (n: bigint) => Uint8Array.from({ length: 16 }, (_, i) => Number((n >> BigInt(120 - i * 8)) & 0xffn))
const R = 0xe1n << 120n
function times(x: bigint, y: bigint) { let z = 0n; for (let i = 127n; i >= 0n; i--) { if ((x >> i) & 1n) z ^= y; y = y & 1n ? (y >> 1n) ^ R : y >> 1n } return z }
const xor = (a: Uint8Array, b: Uint8Array) => a.map((x, i) => x ^ b[i])

/** Every block by itself. */
export const ecb = (key: Uint8Array, blocks: Uint8Array[]) => { const e = aes(key); return blocks.map(e) }
const counter = (nonce: Uint8Array, n: number) => { const b = new Uint8Array(16); b.set(nonce); new DataView(b.buffer).setUint32(12, n); return b }
/** A counter is encrypted, and the result laid over the text. Opening is the same step. */
export const ctr = (key: Uint8Array, nonce: Uint8Array, blocks: Uint8Array[], first = 2) => { const e = aes(key); return blocks.map((b, i) => xor(b, e(counter(nonce, first + i)))) }
/** The tag of GCM over whole blocks. */
export function tag(key: Uint8Array, nonce: Uint8Array, sealed: Uint8Array[]) {
  const e = aes(key), h = big(e(new Uint8Array(16))); let y = 0n
  for (const c of sealed) y = times(y ^ big(c), h)
  return small(times(y ^ BigInt(sealed.length * 128), h) ^ big(e(counter(nonce, 1))))
}
