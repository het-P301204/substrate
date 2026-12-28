import { describe, expect, it } from 'vitest'
import { envelopes, film, media, share, streams } from './carry'
import { power } from '../infrastructure/rack'

describe('envelopes', () => {
  it('add up to what a cable carries', () => {
    const f = envelopes(100); expect(f.map((x) => x.state.size)).toEqual([100, 120, 140, 158, 158, 140, 158, 158, 140, 120, 100]); expect(f.filter((x) => x.state.ttl === 63)).toHaveLength(6)
    // 1460 bytes of data in 1538 bytes of cable time: the well-known 949 of 1000 megabits.
    expect(share(1460) * 1000).toBeCloseTo(949.28, 1)
  })
})
describe('media', () => {
  it('reach a room, a region and a street', () => { const ok = (m: number) => media(m).map((x) => x.ok); expect(ok(50)).toEqual([true, true, true]); expect(ok(101)).toEqual([false, true, true]); expect(ok(2000)).toEqual([false, true, false]); expect(ok(80000)).toEqual([false, false, false]) })
})
describe('streams', () => {
  const end = (quic: boolean, lost: number) => streams(quic, lost).at(-1)!.state
  it('give everything in the end, each part once', () => { for (const quic of [true, false]) for (let lost = 0; lost <= 12; lost++) { const s = end(quic, lost); expect(s.given).toBe(12); expect(s.waiting).toBe(0) } })
  it('make every file wait with TCP, and only one with QUIC', () => {
    const most = (quic: boolean) => Math.max(...streams(quic, 5).map((f) => f.state.waiting)); expect(most(false)).toBeGreaterThan(3); expect(most(true)).toBeLessThanOrEqual(2)
    const [tcp, quic] = [end(false, 5), end(true, 5)]; expect(quic.done[0]!).toBeLessThan(tcp.done[0]!); expect(quic.done[1]).toBe(tcp.done[1])
    expect(end(false, 0).done).toEqual(end(true, 0).done)
  })
})
describe('a film', () => {
  it('plays without a stop on a good line, and at the best quality', () => { const f = film('steady', true).at(-1)!; expect(f.stalls).toBe(0); expect(f.quality).toBe(3) })
  it('gets worse instead of stopping, if it may choose', () => { const yes = film('dip', true), no = film('dip', false); expect(yes.at(-1)!.stalls).toBeLessThan(no.at(-1)!.stalls); expect(yes.at(-1)!.stalls).toBe(0); expect(Math.min(...yes.filter((m) => m.t > 45 && m.t < 80).map((m) => m.quality))).toBe(0); expect(no.at(-1)!.stalls).toBeGreaterThan(5) })
  it('never holds more than it may', () => { for (const l of ['steady', 'dip', 'weak'] as const) for (const m of film(l, true)) { expect(m.buffer).toBeLessThanOrEqual(24.01); expect(m.buffer).toBeGreaterThanOrEqual(0) } })
})
describe('a rack', () => {
  it('shares the load, and falls when one feed has to carry too much', () => {
    // 10 × 350 + 500 + 50 + 600 = 4650 on both, and 250 on A alone.
    expect(power(true, true, 350)).toMatchObject({ a: 2575, b: 2325, tripped: false }); expect(power(false, true, 350)).toMatchObject({ b: 4650, on: { old: false, servers: true } })
    expect(power(false, true, 620)).toMatchObject({ tripped: true, a: 0, b: 0, on: { servers: false } }); expect(power(true, true, 620).tripped).toBe(false)
  })
})
