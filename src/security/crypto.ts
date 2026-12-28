/** Real cryptography from the browser itself (Web Crypto API). Keys are made for one visit, cannot be exported, and are never stored. */
const bytes = (t: string) => new TextEncoder().encode(t) as Uint8Array<ArrayBuffer>
export const hex = (b: ArrayBuffer | Uint8Array) => [...new Uint8Array(b)].map((x) => x.toString(16).padStart(2, '0')).join('')
export const chance = (n: number) => crypto.getRandomValues(new Uint8Array(n))
/** False on a page without HTTPS, except on this computer itself. */
export const ready = () => typeof crypto !== 'undefined' && !!crypto.subtle

export const digest = async (name: 'SHA-256' | 'SHA-384' | 'SHA-512', data: string | ArrayBuffer) => hex(await crypto.subtle.digest(name, typeof data === 'string' ? bytes(data) : data))

export interface Sealed { salt: Uint8Array<ArrayBuffer>; nonce: Uint8Array<ArrayBuffer>; box: Uint8Array<ArrayBuffer>; rounds: number; ms: number }
async function stretch(password: string, salt: Uint8Array<ArrayBuffer>, rounds: number) {
  const base = await crypto.subtle.importKey('raw', bytes(password), 'PBKDF2', false, ['deriveKey'])
  return crypto.subtle.deriveKey({ name: 'PBKDF2', hash: 'SHA-256', salt, iterations: rounds }, base, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt'])
}
/** AES-256-GCM with a key from a password. A new salt and a new nonce each time. */
export async function seal(text: string, password: string, rounds: number): Promise<Sealed> {
  const salt = chance(16), nonce = chance(12), from = performance.now(), key = await stretch(password, salt, rounds), ms = performance.now() - from
  return { salt, nonce, rounds, ms, box: new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv: nonce }, key, bytes(text))) }
}
/** Undefined if the password is wrong or a single bit was changed. The two cannot be told apart, and need not be. */
export async function open(s: Sealed, password: string): Promise<string | undefined> {
  try { return new TextDecoder().decode(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: s.nonce }, await stretch(password, s.salt, s.rounds), s.box)) } catch { return undefined }
}
export const spoil = (b: Uint8Array<ArrayBuffer>, at = 0) => { const c = b.slice(); c[at] ^= 1; return c }

export async function stamp(text: string, secret: string) {
  const key = await crypto.subtle.importKey('raw', bytes(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']); return hex(await crypto.subtle.sign('HMAC', key, bytes(text)))
}
const curve = { name: 'ECDSA', namedCurve: 'P-256' }, how = { name: 'ECDSA', hash: 'SHA-256' }
export const signer = () => crypto.subtle.generateKey(curve, false, ['sign', 'verify'])
export const sign = async (text: string, pair: CryptoKeyPair) => new Uint8Array(await crypto.subtle.sign(how, pair.privateKey, bytes(text)))
export const check = (text: string, signature: Uint8Array<ArrayBuffer>, publicKey: CryptoKey) => crypto.subtle.verify(how, publicKey, signature, bytes(text))
export const shown = async (publicKey: CryptoKey) => hex(await crypto.subtle.exportKey('raw', publicKey))

/** Two sides make a pair each, exchange the public halves, and arrive at the same secret. HKDF turns it into a key. */
export async function agree() {
  const make = () => crypto.subtle.generateKey({ name: 'ECDH', namedCurve: 'P-256' }, false, ['deriveBits']), [a, b] = await Promise.all([make(), make()])
  const meet = async (mine: CryptoKeyPair, theirs: CryptoKeyPair) => {
    const raw = await crypto.subtle.deriveBits({ name: 'ECDH', public: theirs.publicKey }, mine.privateKey, 256), base = await crypto.subtle.importKey('raw', raw, 'HKDF', false, ['deriveBits'])
    return hex(await crypto.subtle.deriveBits({ name: 'HKDF', hash: 'SHA-256', salt: new Uint8Array(32), info: bytes('a lesson about keys') }, base, 256))
  }
  const [left, right] = await Promise.all([meet(a, b), meet(b, a)])
  return { a: await shown(a.publicKey), b: await shown(b.publicKey), left, right }
}
