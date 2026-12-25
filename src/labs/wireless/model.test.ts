import { describe, expect, it } from 'vitest'
import { bitsText, cityLoss, coilField, dbm, dipole, freeSpace, hop, journey, milliwatts, nfc, noiseFloor, overlap, polarisation, rfid, shannon, textBits, transmit, wavelength, wifiShare, type Scheme } from './model'

/** Chance that a bell curve lands more than x away on one side. */
const q = (x: number) => { let sum = 0; for (let t = x; t < x + 10; t += 0.001) sum += Math.exp((-t * t) / 2) * 0.001; return sum / Math.sqrt(2 * Math.PI) }

describe('radio formulas', () => {
  it('match known values', () => {
    expect(wavelength(2.4e9)).toBeCloseTo(0.1249, 4); expect(freeSpace(1, 2.4e9)).toBeCloseTo(40.05, 2); expect(freeSpace(200, 1e9) - freeSpace(100, 1e9)).toBeCloseTo(6.02, 2)
    expect(noiseFloor(20e6, 0)).toBeCloseTo(-101, 0); expect(shannon(20e6, 30)).toBeCloseTo(199.3e6, -5); expect(milliwatts(20)).toBeCloseTo(100); expect(dbm(100)).toBeCloseTo(20)
    expect(cityLoss(1)).toBeCloseTo(128.1); expect(polarisation(45)).toBeCloseTo(3.01, 2); expect(polarisation(90)).toBe(20)
  })
  it('a dipole sends most to its sides, 2.15 dBi, and nothing along its axis', () => { expect(dipole(90)).toBeCloseTo(2.15, 1); expect(dipole(0)).toBe(-30); expect(dipole(90 - 39)).toBeCloseTo(2.15 - 3, 0) })
  it('a coil’s field falls with the third power of distance, far away', () => { expect(coilField(0)).toBeCloseTo(1, 10); expect(coilField(1) / coilField(2)).toBeCloseTo(8, 1); expect(nfc(2, 0).awake).toBe(true); expect(nfc(10, 0).awake).toBe(false); expect(nfc(1, 90).awake).toBe(false) })
  it('a UHF tag is limited by the power it receives', () => { const at = (m: number) => rfid(m, 35.15); expect(at(3).heard).toBe(true); expect(at(30).wakes).toBe(false); const edge = Array.from({ length: 300 }, (_, n) => n / 10 + 0.1).findLast((m) => at(m).heard)!; expect(edge).toBeGreaterThan(8); expect(edge).toBeLessThan(20) })
})

describe('modulation', () => {
  it('brings text through a clean channel', () => { for (const s of ['ask', 'fsk', 'psk'] as Scheme[]) expect(bitsText(transmit(textBits('Hello'), s, 20).read)).toBe('Hello') })
  it.each([['psk', 4, q(Math.sqrt(2 * 10 ** 0.4))], ['fsk', 6, q(Math.sqrt(10 ** 0.6))], ['ask', 6, q(Math.sqrt(10 ** 0.6))]] as const)('%s makes as many mistakes as theory predicts', (scheme, ebn0, expected) => {
    const bits = Array.from({ length: 12000 }, (_, n) => (n * 7919 + (n >> 3)) % 2)
    const rate = transmit(bits, scheme, ebn0).errors / bits.length
    expect(rate / expected).toBeGreaterThan(0.75); expect(rate / expected).toBeLessThan(1.3)
  })
})

describe('sharing the air', () => {
  it('Wi-Fi channels 1, 6 and 11 do not overlap', () => { expect(overlap(1, 6)).toBe(0); expect(overlap(1, 1)).toBe(1); expect(overlap(1, 3)).toBeCloseTo(0.5) })
  it('sharing a channel costs time, and overlapping costs clarity', () => {
    const near = [{ channel: 6, dbm: -55, busy: 0.5 }]
    expect(wifiShare(1, -50, near).rate).toBeCloseTo(72.2e6, -5); expect(wifiShare(6, -50, near).rate).toBeCloseTo(36.1e6, -5); expect(wifiShare(4, -50, near).sinr).toBeLessThan(15)
  })
  it('a gap between two busy channels is worse than sharing one of them', () => {
    const flats = [{ channel: 1, dbm: -58, busy: 0.5 }, { channel: 6, dbm: -55, busy: 0.4 }, { channel: 11, dbm: -62, busy: 0.2 }], at = (c: number) => wifiShare(c, -55, flats).rate
    expect(at(3)).toBeLessThan(at(1)); expect(at(4)).toBeLessThan(at(6)); expect(Math.max(...Array.from({ length: 13 }, (_, k) => at(k + 1)))).toBe(at(11))
  })
  it('three networks leave too few clear channels, and avoiding still helps', () => { const wifi = [1, 6, 11].map((channel) => ({ channel, busy: 0.8 })); expect(hop(wifi, true, 4000).use).toHaveLength(20); expect(hop(wifi, true, 4000).lost).toBeLessThan(0.2); expect(hop(wifi, false, 4000).lost).toBeGreaterThan(0.55) })
  it('adaptive hopping avoids busy channels', () => { const wifi = [{ channel: 6, busy: 0.8 }]; expect(hop(wifi, false, 4000).lost).toBeCloseTo((21 / 79) * 0.8, 1); expect(hop(wifi, true, 4000).lost).toBe(0) })
  it('a margin stops a phone from jumping between masts', () => { expect(journey(0, 4).changes.length).toBeGreaterThan(journey(6, 4).changes.length); expect(journey(3, 0).changes).toHaveLength(2) })
})
