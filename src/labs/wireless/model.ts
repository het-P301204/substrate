/** Radio models. Each one is a formula that engineers use for a first estimate, not a measurement. */
import { dice } from '../microcontroller/basics'

export const LIGHT = 299_792_458
/** Metres. */
export const wavelength = (hertz: number) => LIGHT / hertz
/** Loss in free space between two simple antennas, in dB. */
export const freeSpace = (metres: number, hertz: number) => 20 * Math.log10((4 * Math.PI * Math.max(metres, 0.01) * hertz) / LIGHT)
export const milliwatts = (dbm: number) => 10 ** (dbm / 10)
export const dbm = (mw: number) => 10 * Math.log10(Math.max(mw, 1e-30))
/** Heat noise in a receiver of this bandwidth, with a noise figure in dB. */
export const noiseFloor = (hertz: number, figure = 7) => -174 + 10 * Math.log10(hertz) + figure
/** Most bits per second that any method could carry. */
export const shannon = (hertz: number, snrDb: number) => hertz * Math.log2(1 + 10 ** (snrDb / 10))

/** Typical loss of one wall, in dB. Real walls differ a lot. */
export const walls: Record<string, { name: string; loss: Record<string, number> }> = {
  plaster: { name: 'Plasterboard', loss: { '0.9': 2, '2.4': 3, '5': 4, '60': 10 } },
  brick: { name: 'Brick', loss: { '0.9': 4, '2.4': 8, '5': 13, '60': 60 } },
  concrete: { name: 'Concrete', loss: { '0.9': 8, '2.4': 14, '5': 24, '60': 100 } },
}
/** Loss when two straight antennas are turned against each other. Reflections indoors keep it from growing beyond about 20 dB. */
export const polarisation = (degrees: number) => Math.min(20, -20 * Math.log10(Math.max(1e-6, Math.abs(Math.cos((degrees * Math.PI) / 180)))))
/** Gain of a half-wave dipole in dBi, by the angle from its own axis. */
export function dipole(degrees: number) {
  const a = (degrees * Math.PI) / 180, s = Math.sin(a)
  if (Math.abs(s) < 1e-6) return -30
  return Math.max(-30, 10 * Math.log10(1.64 * (Math.cos((Math.PI / 2) * Math.cos(a)) / s) ** 2))
}

/* ---- Modulation ---- */

export type Scheme = 'ask' | 'fsk' | 'psk'
export const PER_BIT = 64
const CYCLES = 4
/** Two independent numbers from a bell curve. */
function bell(random: () => number) { const r = Math.sqrt(-2 * Math.log(1 - random())), a = 2 * Math.PI * random(); return [r * Math.cos(a), r * Math.sin(a)] }
/** Wave for one bit, with the same average energy for every scheme. */
export function symbol(scheme: Scheme, bit: number, n: number) {
  const turn = (2 * Math.PI * n) / PER_BIT
  if (scheme === 'ask') return bit ? Math.SQRT2 * Math.sin(CYCLES * turn) : 0
  if (scheme === 'fsk') return Math.sin((bit ? CYCLES + 1 : CYCLES - 1) * turn)
  return (bit ? 1 : -1) * Math.sin(CYCLES * turn)
}
/** Sends bits through a noisy channel, and reads them back by comparing the wave with what each bit should look like. `ebn0` is the energy of a bit against the noise, in dB. */
export function transmit(bits: number[], scheme: Scheme, ebn0: number, seed = 5) {
  const random = dice(seed)
  // The energy of one bit is PER_BIT / 2, so this spread gives the wanted ratio.
  const spread = Math.sqrt(PER_BIT / 2 / 10 ** (ebn0 / 10) / 2)
  const sent: number[] = [], heard: number[] = [], read: number[] = []
  for (const bit of bits) {
    let one = 0, zero = 0
    for (let n = 0; n < PER_BIT; n += 2) {
      const noise = bell(random)
      for (let k = 0; k < 2; k++) {
        const s = symbol(scheme, bit, n + k), h = s + noise[k] * spread
        sent.push(s); heard.push(h)
        one += h * symbol(scheme, 1, n + k); zero += h * symbol(scheme, 0, n + k)
      }
    }
    // On-off keying has nothing to compare a silent bit with, so it uses half the energy of a full one.
    read.push(Number(scheme === 'ask' ? one > PER_BIT / 2 : one > zero))
  }
  return { sent, heard, read, errors: read.filter((b, n) => b !== bits[n]).length }
}
export const textBits = (text: string) => [...new TextEncoder().encode(text)].flatMap((c) => Array.from({ length: 8 }, (_, k) => (c >> (7 - k)) & 1))
export const bitsText = (bits: number[]) => Array.from({ length: bits.length / 8 }, (_, n) => { const c = bits.slice(n * 8, n * 8 + 8).reduce((a, b) => a * 2 + b, 0); return c > 31 && c < 127 ? String.fromCharCode(c) : '·' }).join('')

/* ---- Sharing the air ---- */

export const channelCentre = (channel: number) => 2407 + 5 * channel
/** Share of a 20 MHz Wi-Fi channel that another one covers. */
export const overlap = (a: number, b: number) => Math.max(0, 1 - Math.abs(channelCentre(a) - channelCentre(b)) / 20)
export interface Neighbour { channel: number; dbm: number; /** Share of the time it is sending. */ busy: number }
/** What is left for you. Networks on your own channel hear you, and take turns. Networks that overlap only partly cannot understand you: they do not wait, and what you send meanwhile is damaged. */
export function wifiShare(mine: number, signal: number, others: Neighbour[], hertz = 20e6) {
  const heat = milliwatts(noiseFloor(hertz))
  const free = Math.max(0.1, 1 - others.filter((o) => o.channel === mine && o.dbm > -82).reduce((sum, o) => sum + o.busy, 0))
  const partly = others.filter((o) => o.channel !== mine && overlap(mine, o.channel) > 0).map((o) => ({ ...o, power: milliwatts(o.dbm) * overlap(mine, o.channel) }))
  // A message needs about 25 dB to arrive at full speed, and is lost below about 10. Sending it again costs half as much time on top.
  const clean = partly.reduce((left, o) => left * (1 - Math.min(1, 1.5 * o.busy * Math.max(0, Math.min(1, (25 - (signal - dbm(heat + o.power))) / 15)))), 1)
  // Real links reach roughly 60% of the theoretical limit, and Wi-Fi 4 on one antenna and 20 MHz ends at 72 Mbit/s.
  const rate = Math.min(72.2e6, 0.6 * shannon(hertz, signal - dbm(heat))) * free * clean
  return { free, /** While everyone who overlaps is sending. */ sinr: signal - dbm(heat + partly.reduce((sum, o) => sum + o.power, 0)), rate }
}
/** Bluetooth Classic: 1,600 hops a second over 79 channels of 1 MHz, from 2402 MHz. A packet is lost when Wi-Fi is sending on the same frequency. */
export function hop(wifi: { channel: number; busy: number }[], adaptive: boolean, count: number, seed = 11) {
  const random = dice(seed), hit = (c: number) => wifi.filter((w) => Math.abs(2402 + c - channelCentre(w.channel)) <= 10)
  const all = Array.from({ length: 79 }, (_, c) => c), clear = all.filter((c) => !hit(c).length)
  // The standard keeps at least 20 channels in use. If fewer are clear, some busy ones have to stay.
  const use = adaptive ? [...clear, ...all.filter((c) => !clear.includes(c)).slice(0, Math.max(0, 20 - clear.length))] : all
  const hops = Array.from({ length: count }, () => { const channel = use[Math.floor(random() * use.length)]; return { channel, lost: hit(channel).some((w) => random() < w.busy) } })
  return { hops, use, lost: hops.filter((h) => h.lost).length / count }
}

/* ---- Near field and tags ---- */

/** Magnetic field on the axis of a round coil, compared with its centre. */
export const coilField = (metres: number, radius = 0.03) => radius ** 3 / (radius ** 2 + metres ** 2) ** 1.5
/** The field that reaches a card in front of an NFC reader, as a share of the field at its centre. The card wakes above a threshold chosen to give a typical range of about 4 cm. */
export function nfc(cm: number, tilt: number) { const field = coilField(cm / 100) * Math.abs(Math.cos((tilt * Math.PI) / 180)); return { field, awake: field > 0.2, volts: 15 * field } }
/** A UHF tag without a battery. `eirp` in dBm. The tag needs enough power to wake, and the reader must still hear the faint echo. */
export function rfid(metres: number, eirp: number, tilt = 0, hertz = 866e6) {
  const way = freeSpace(metres, hertz), tag = 2, needs = -18, hears = -80
  const arrives = eirp - way + tag - polarisation(tilt)
  // The tag reflects about a quarter of what it receives.
  const back = arrives - 6 + tag - polarisation(tilt) - way + 6
  return { arrives, back, wakes: arrives >= needs, heard: arrives >= needs && back >= hears, needs, hears }
}

/* ---- Mobile networks ---- */

/** Loss between a mast and a phone in a city at 2 GHz, a model from 3GPP. Distance in kilometres. */
export const cityLoss = (km: number) => 128.1 + 37.6 * Math.log10(Math.max(km, 0.035))
export const MASTS = [{ name: 'North', x: 0.4 }, { name: 'Middle', x: 1.6 }, { name: 'South', x: 2.8 }]
/** Signal from each mast at a point on a straight road, in dBm. A few dB of shadow come from buildings, always in the same places. */
export function masts(km: number, shadow: number) { return MASTS.map((m, n) => 46 + 15 - cityLoss(Math.hypot(km - m.x, 0.05)) + shadow * Math.sin(km * (60 + n * 17) + n * 2)) }
/** Drives along the road, and counts how often the phone changes mast. It changes only when another one is better by the margin. */
export function journey(margin: number, shadow: number, from = 0, to = 3.2, steps = 640) {
  let on = 0
  const changes: { km: number; to: number }[] = [], points: { km: number; levels: number[]; on: number }[] = []
  for (let n = 0; n <= steps; n++) {
    const km = from + ((to - from) * n) / steps, levels = masts(km, shadow), best = levels.indexOf(Math.max(...levels))
    if (n === 0) on = best
    else if (best !== on && levels[best] > levels[on] + margin) { on = best; changes.push({ km, to: best }) }
    points.push({ km, levels, on })
  }
  return { points, changes }
}
