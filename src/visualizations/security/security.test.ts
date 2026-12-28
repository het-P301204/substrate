import { describe, expect, it } from 'vitest'
import { aes, ctr, tag } from './aes'
import { boardParts, nets, weaknesses } from './board'
import { duties, hold, inWords, late, methods, modes, power, publicValues, rows, SECRET, speculate } from './models'
import { attempt, booting, factory, injection, intrusion, life, question, rooms, signing, tickets, type Company, type Layers } from './stories'

const hex = (b: Uint8Array) => [...b].map((x) => x.toString(16).padStart(2, '0')).join(''), un = (t: string) => Uint8Array.from(t.match(/../g)!, (x) => parseInt(x, 16)), blocks = (t: string) => t.match(/.{32}/g)!.map(un)
const switches = <T extends object>(keys: (keyof T)[]): T[] => Array.from({ length: 2 ** keys.length }, (_, n) => Object.fromEntries(keys.map((k, i) => [k, !!(n & (1 << i))])) as T)
describe('AES', () => {
  it('agrees with FIPS 197 and with the examples for GCM', () => {
    expect(hex(aes(un('000102030405060708090a0b0c0d0e0f'))(un('00112233445566778899aabbccddeeff')))).toBe('69c4e0d86a7b0430d8cdb78070b4c55a')
    expect(hex(aes(un('2b7e151628aed2a6abf7158809cf4f3c'))(un('3243f6a8885a308d313198a2e0370734')))).toBe('3925841d02dc09fbdc118597196a0b32')
    const zero = new Uint8Array(16), nonce = new Uint8Array(12), c = ctr(zero, nonce, [zero]); expect(hex(c[0])).toBe('0388dace60b6a392f328c2b971b2fe78'); expect(hex(tag(zero, nonce, c))).toBe('ab6e47d42cec13bdf53a67b21257bddf')
    const key = un('feffe9928665731c6d6a8f9467308308'), iv = un('cafebabefacedbaddecaf888'), sealed = ctr(key, iv, blocks('d9313225f88406e5a55909c5aff5269a86a7a9531534f7da2e4c303d8a318a721c3c0c95956809532fcf0e2449a6b525b16aedf5aa0de657ba637b391aafd255'))
    expect(sealed.map(hex).join('')).toBe('42831ec2217774244b7221b784d0d49ce3aa212f2c02a4e035c17e2329aca12e21d514b25466931c7d8f6a5aac84aa051ba30b396a0aac973d58e091473f5985'); expect(hex(tag(key, iv, sealed))).toBe('4d5c2af327cd64a62cf35abd2ba6fab4')
  })
  it('hides the loaf only with a counter, and notices a change only with a tag', () => {
    expect(modes('ecb', false).kinds).toBe(4); expect(modes('ctr', false).kinds).toBe(360); expect(modes('gcm', false).refused).toBe(false); expect(modes('gcm', true).refused).toBe(true); expect(modes('ctr', true).opened!.filter((x, i) => x !== modes('ctr', false).opened![i])).toHaveLength(1)
  })
})
describe('numbers', () => {
  it('passwords: one more letter, or a slower hash', () => { expect(hold('small', 8, 10).bits).toBeCloseTo(37.6, 1); expect(inWords(hold('small', 8, 10).exponent)).toBe('10 seconds'); expect(hold('words', 5, 6).bits).toBeCloseTo(64.6, 1); expect(hold('small', 9, 10).exponent - hold('small', 8, 10).exponent).toBeCloseTo(Math.log10(26)); expect(inWords(30)).toContain('universe') })
  it('quantum: three fall, two are halved, two stay', () => { expect(methods.filter((m) => m.then === 0).map((m) => m.by)).toEqual(['Shor', 'Shor', 'Shor']); expect(methods.filter((m) => m.by === 'Grover').every((m) => m.then * 2 === m.now)).toBe(true); expect(late(30, 7, 15)).toBe(22); expect(late(3, 2, 15)).toBe(0) })
  it('rows: nothing below 139,000, and each remedy helps', () => {
    const v = { opens: 600, twice: false, watch: false, ecc: false }; expect(rows({ ...v, opens: 138 }).flipped).toEqual([]); expect(rows(v).flipped).toEqual([2, 9, 12, 17]); expect(rows({ ...v, twice: true }).flipped).toEqual([2]); expect(rows({ ...v, watch: true }).flipped).toEqual([]); expect(rows({ ...v, ecc: true }).words).toEqual(['repaired', 'noticed', 'repaired']); expect(rows(v).bad).toBe(true)
  })
  it('power: read at once, never with equal work, and again after averaging', () => {
    for (let n = 1; n < 256; n++) { expect(power({ secret: n, remedy: 'none', runs: 1 }).known, String(n)).toBe(true); expect(power({ secret: n, remedy: 'noise', runs: 200 }).known, String(n)).toBe(true); expect(new Set(power({ secret: n, remedy: 'same', runs: 1 }).read).size).toBe(1) }
    expect(Array.from({ length: 255 }, (_, n) => power({ secret: n + 1, remedy: 'noise', runs: 1 }).known).filter(Boolean).length).toBeLessThan(120)
  })
  it('a guess leaves a trace, unless there is a barrier', () => {
    const last = (a: boolean, b: boolean) => speculate(a, b).at(-1)!.state; expect(last(false, false)).toMatchObject({ undone: true, warm: [SECRET] }); expect(last(false, false).register).toBeUndefined(); expect(last(false, false).times!.indexOf(40)).toBe(SECRET); expect(last(false, true).warm).toEqual([]); expect(new Set(last(false, true).times).size).toBe(1); expect(last(true, false).warm).toEqual([publicValues[5]]); expect(last(true, true).warm).toEqual([publicValues[5]])
  })
  it('duties only ever move to the provider', () => { const order = { you: 0, both: 1, they: 2 }; for (const d of duties) { const l = (['own', 'iaas', 'paas', 'saas'] as const).map((r) => order[d.who[r]]); expect([...l].sort()).toEqual(l) } expect(duties.filter((d) => d.who.saas === 'you')).toHaveLength(3) })
})
describe('stories', () => {
  it('more layers never make it worse', () => {
    const rank = { stopped: 0, limited: 1, noticed: 2, lost: 3 }, keys: (keyof Layers)[] = ['filter', 'factor', 'rights', 'watch', 'copies']
    for (const kind of ['mass', 'made', 'session'] as const) for (const l of switches<Layers>(keys)) for (const k of keys) if (!l[k]) expect(rank[attempt(kind, { ...l, [k]: true }).end], `${kind} ${JSON.stringify(l)} + ${k}`).toBeLessThanOrEqual(rank[attempt(kind, l).end])
  })
  it('each protection of the company breaks the chain, and none makes it longer', () => {
    const rank = ['account only', 'one laptop', 'files read', 'files lost for a day', 'everything lost'], keys: (keyof Company)[] = ['factor', 'tiers', 'zones', 'watch', 'offline'], none = Object.fromEntries(keys.map((k) => [k, false])) as unknown as Company
    expect(intrusion(none).outcome).toBe('everything lost'); expect(intrusion({ ...none, factor: true }).outcome).toBe('account only'); expect(intrusion({ ...none, zones: true, watch: true }).outcome).toBe('one laptop'); expect(intrusion({ ...none, offline: true }).outcome).toBe('files lost for a day')
    for (const c of switches<Company>(keys)) for (const k of keys) if (!c[k]) expect(rank.indexOf(intrusion({ ...c, [k]: true }).outcome), `${JSON.stringify(c)} + ${k}`).toBeLessThanOrEqual(rank.indexOf(intrusion(c).outcome))
  })
  it('signatures fail for a changed file, and not for a false key', () => { const end = (x: 'none' | 'file' | 'signer' | 'key') => signing(x).at(-1)!.state.values.check; expect([end('none'), end('file'), end('signer'), end('key')]).toEqual(['fits', 'does not fit', 'does not fit', 'fits, wrongly']) })
  it('secure boot refuses, measured boot remembers', () => { expect(booting('secure', 'loader').started).toBe(false); expect(booting('measured', 'loader')).toMatchObject({ started: true, key: false }); expect(booting('measured', 'none').key).toBe(true); expect(booting('none', 'loader')).toMatchObject({ started: true, key: true }); expect(booting('measured', 'loader').register).not.toBe(booting('measured', 'none').register) })
  it('a bound value never changes the question', () => { for (const i of ['plain', 'name', 'crafted'] as const) expect(question(i, true)).toBe(question('plain', true)); expect(question('crafted', false)).toContain("OR '1'='1'"); expect(injection('crafted', false, true).at(-2)!.text).toContain('ends here') })
  it('protections catch every way into the factory', () => { for (const e of ['account', 'package', 'build', 'store'] as const) { expect(factory(e, true).reached).toBe(false); expect(factory(e, false).reached).toBe(true) } expect(factory('none', true).reached).toBe(false) })
  it('the other stories have a beginning and an end', () => { for (const s of ['make', 'identity', 'prove', 'install', 'talk', 'watch', 'update', 'end', 'none'] as const) expect(life(s).length).toBeGreaterThan(8); for (const t of ['first', 'second', 'clock', 'down'] as const) expect(tickets(t).length).toBeGreaterThan(2); expect(rooms('diary', false, false).some((f) => f.state.flows.some((x) => x.lost))).toBe(true) })
})
describe('the board', () => {
  it('has fourteen parts, traces that end at them, and three weak points', () => {
    expect(boardParts).toHaveLength(14); expect(Object.keys(weaknesses)).toEqual(['uart', 'swd', 'flash'])
    const touches = (x: number, y: number, id: string) => { const [a, b, w, h] = boardParts.find((p) => p.id === id)!.box; return x >= a - 1 && x <= a + w + 1 && y >= b - 1 && y <= b + h + 1 }
    for (const [id, n] of Object.entries(nets)) for (const d of n.ways) { const c = d.match(/\d+/g)!.map(Number), ends = [[c[0], c[1]], [c.at(-2)!, c.at(-1)!]]; for (const [x, y] of ends) expect(n.parts.some((p) => touches(x, y, p)), `${id} ${d}`).toBe(true); for (let i = 0; i + 3 < c.length; i += 2) expect(c[i] === c[i + 2] || c[i + 1] === c[i + 3], `${id} ${d}`).toBe(true) }
    for (const p of boardParts) expect(Object.values(nets).some((n) => n.parts.includes(p.id)), p.id).toBe(true)
  })
})
