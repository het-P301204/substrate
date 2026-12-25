import { dice } from '@/labs/microcontroller/basics'
import { coilField, dipole, freeSpace, hop, masts, MASTS, nfc, noiseFloor, polarisation, textBits, transmit, walls, wavelength, type Scheme } from '@/labs/wireless/model'
import type { Frame } from '../types'

/* ---- One wave ---- */

export const services: [id: string, name: string, hertz: number][] = [['fm', 'FM radio, 100 MHz', 100e6], ['phone', 'Mobile phone, 800 MHz', 800e6], ['wifi24', 'Wi-Fi and Bluetooth, 2.4 GHz', 2.4e9], ['wifi5', 'Wi-Fi, 5 GHz', 5e9], ['mm', '5G millimetre waves, 26 GHz', 26e9]]
/** The drawing shows `cycles` waves across. The real frequency and length are worked out beside it. */
export function wave(cycles: number, height: number, turn: number, service: string, t: number) {
  const hertz = services.find((x) => x[0] === service)![2]
  return { cycles, height, turn, hertz, length: wavelength(hertz), quarter: wavelength(hertz) / 4, at: (x: number) => height * Math.sin(2 * Math.PI * (cycles * x - t) + (turn * Math.PI) / 180), second: (x: number) => Math.sin(2 * Math.PI * (cycles * x - t)), t }
}
export type Wave = ReturnType<typeof wave>

/* ---- Bits on a wave ---- */

export function carry(letter: string, scheme: Scheme, ebn0: number) { const bits = textBits(letter); return { bits, scheme, ebn0, ...transmit(bits, scheme, ebn0, 9) } }
export type Carried = ReturnType<typeof carry>

/* ---- From antenna to antenna ---- */

export const POWER = 20
/** Received power in dBm: what is sent, minus spreading, wall and wrong angles. */
export function link({ metres, band, wall, tilt, face }: { metres: number; band: '2.4' | '5'; wall: string; tilt: number; face: number }) {
  const hertz = Number(band) * 1e9, spread = freeSpace(metres, hertz), blocked = wall === 'none' ? 0 : walls[wall].loss[band], twisted = polarisation(tilt)
  // `face` is the angle between the axis of the antenna and the way to the other one. 90° is broadside.
  const gain = dipole(face), power = POWER + gain + 2.15 - spread - blocked - twisted, noise = noiseFloor(20e6)
  return { metres, band, wall, tilt, face, hertz, spread, blocked, twisted, gain, power, noise, room: power - noise, bars: power > -55 ? 4 : power > -65 ? 3 : power > -75 ? 2 : power > -85 ? 1 : 0 }
}
export type Link = ReturnType<typeof link>

/* ---- Wi-Fi: joining, and sharing the air ---- */

export interface Turn { who: number; kind: 'data' | 'ack' | 'crash' | 'rts' | 'cts' | 'wait'; from: number; to: number }
export interface Air { part: 'join' | 'share'; count: number; hidden: boolean; step: string; counters: (number | undefined)[]; turns: Turn[]; sending: number[]; message?: { from: 'phone' | 'ap'; text: string }; joined: boolean; delivered: number; crashes: number; now: number }
/** Microseconds, rounded from the standard. */
export const TIMES = { gap: 34, slot: 9, data: 420, ack: 44, rts: 40 }
const nobody = { counters: [], turns: [], sending: [], delivered: 0, crashes: 0, now: 0 }
export function join(): Frame<Air>[] {
  const at = (text: string, step: string, message?: Air['message'], joined = false, lit = ['ap', 'd0']): Frame<Air> => ({ text, lit, state: { part: 'join', count: 1, hidden: false, step, message, joined, ...nobody } })
  return [
    at('About ten times a second the access point calls out its name and what it can do. This call is a beacon.', 'beacon', { from: 'ap', text: 'I am “Home”' }), at('The phone knows this network and asks to join.', 'ask', { from: 'phone', text: 'may I join?' }), at('The access point agrees and gives it a number. The phone is now associated, but not yet trusted.', 'agree', { from: 'ap', text: 'yes, you are 1' }),
    at('Both know the password, and nobody says it aloud. The access point sends a random number.', 'key 1', { from: 'ap', text: 'random number A' }), at('The phone sends one too, with a proof that only someone with the password can make.', 'key 2', { from: 'phone', text: 'number B + proof' }), at('The access point proves the same, and hands over the key for messages to everyone.', 'key 3', { from: 'ap', text: 'proof + group key' }),
    at('The phone confirms. Both have worked out the same fresh key from the password and the two numbers. From now on, everything is encrypted.', 'key 4', { from: 'phone', text: 'confirmed' }, true),
  ]
}
/** Everyone has something to send. Whoever draws the shortest wait goes first. Two devices that cannot hear each other may talk at the same time. */
export function share(count: number, hidden: boolean, rts: boolean, rounds = 4): Frame<Air>[] {
  const random = dice(count * 7 + (hidden ? 3 : 0) + 1), frames: Frame<Air>[] = [], turns: Turn[] = [], windows = Array(count).fill(16)
  let counters: number[] = windows.map((w) => Math.floor(random() * w)), now = 0, delivered = 0, crashes = 0
  const all = Array.from({ length: count }, (_, n) => n), names = (list: number[]) => list.map((n) => `Device ${n + 1}`).join(' and ')
  const push = (text: string, step: string, lit: string[], sending: number[]) => frames.push({ text, lit, state: { part: 'share', count, hidden, step, counters: [...counters], turns: turns.map((t) => ({ ...t })), sending, joined: true, delivered, crashes, now } })
  push(`${count === 1 ? 'One device has' : `${count} devices have`} something to send, on the same channel. First everyone listens.`, 'listen', all.map((n) => `d${n}`), [])
  for (let r = 0; r < rounds; r++) {
    const least = Math.min(...counters), first = all.filter((n) => counters[n] === least), lead = first[0]
    now += TIMES.gap + least * TIMES.slot
    // Only the first two devices are out of each other's hearing.
    const other = hidden && count > 1 && lead < 2 ? 1 - lead : -1, risk = rts ? TIMES.rts : TIMES.data
    const late = other >= 0 && counters[other] > least && (counters[other] - least) * TIMES.slot < risk ? other : -1, clash = [...first, ...(late >= 0 ? [late] : [])]
    counters = counters.map((c) => c - least)
    push(clash.length > 1 && late < 0 ? `The channel is free. After a short gap everyone counts down. ${names(first)} reach zero in the same instant.` : `The channel is free. After a short gap everyone counts down from the number they drew. Device ${lead + 1} is at zero first.`, 'count', clash.map((n) => `d${n}`), [])
    if (clash.length > 1) {
      const long = rts ? TIMES.rts : TIMES.data, start = now, end = now + long + (late >= 0 ? (counters[late] || 0) * TIMES.slot : 0)
      clash.forEach((n) => { const from = start + (n === late ? counters[n] * TIMES.slot : 0); turns.push({ who: n, kind: 'crash', from, to: from + long }) })
      now = end; crashes++
      push(late >= 0 ? `Device ${late + 1} cannot hear device ${lead + 1}, believes the channel is free, and starts too. At the access point both signals mix, and neither can be understood.${rts ? ' But only the short requests are lost, not the data.' : ''}` : `${names(clash)} send at the same time. The signals mix, and nobody gets through.`, 'crash', [...clash.map((n) => `d${n}`), 'ap'], clash)
      clash.forEach((n) => { windows[n] = Math.min(1024, windows[n] * 2); counters[n] = Math.floor(random() * windows[n]) })
      push('No confirmation comes, so both know that it failed. They draw again, from a larger range, so that another clash is less likely.', 'again', clash.map((n) => `d${n}`), [])
      continue
    }
    if (rts) { turns.push({ who: lead, kind: 'rts', from: now, to: now + TIMES.rts }); now += TIMES.rts; turns.push({ who: -1, kind: 'cts', from: now, to: now + TIMES.rts }); now += TIMES.rts; push(`Device ${lead + 1} first sends a very short request. The access point answers: “go ahead, all others wait”. Everybody hears the access point.`, 'ask', [`d${lead}`, 'ap'], [lead, -1]) }
    turns.push({ who: lead, kind: 'data', from: now, to: now + TIMES.data }); now += TIMES.data
    push(other < 0 ? `Device ${lead + 1} sends.${count > 1 ? ' The others notice it and stop counting.' : ''}` : rts ? `Device ${lead + 1} sends. Device ${other + 1} cannot hear it, but it heard the “go ahead”, and waits.` : `Device ${lead + 1} sends. Device ${other + 1} cannot hear it. This time its number is high enough that nothing goes wrong.`, 'data', [`d${lead}`, 'ap'], [lead])
    turns.push({ who: -1, kind: 'ack', from: now, to: now + TIMES.ack }); now += TIMES.ack; delivered++
    windows[lead] = 16; counters[lead] = Math.floor(random() * 16) + 1
    push('The access point confirms at once. Without this confirmation, the device would send again.', 'ack', ['ap', `d${lead}`], [-1])
  }
  return frames
}

/* ---- Bluetooth beside Wi-Fi ---- */

export const HOPS = 60
export function hopping(channel: number, busy: number, adaptive: boolean) { const x = hop([{ channel, busy: busy / 100 }], adaptive, HOPS); return Array.from({ length: HOPS + 1 }, (_, n): Frame<Hops> => ({ text: n === 0 ? `Bluetooth has 79 channels${adaptive ? `, and leaves out those that Wi-Fi uses. ${x.use.length} remain` : ' and uses them all'}. It changes channel 1,600 times a second.` : x.hops[n - 1].lost ? `Hop ${n}: channel ${x.hops[n - 1].channel}. Wi-Fi is sending there at this moment, so the packet is lost and must be repeated.` : `Hop ${n}: channel ${x.hops[n - 1].channel}. The packet gets through.`, lit: n === 0 ? [] : ['hops'], state: { hops: x.hops.slice(0, n), use: x.use, channel, adaptive, busy, total: x.lost } })) }
export interface Hops { hops: { channel: number; lost: boolean }[]; use: number[]; channel: number; adaptive: boolean; busy: number; total: number }

/* ---- Close by ---- */

export const nearby = (cm: number, tilt: number, metal: boolean) => { const x = nfc(cm, tilt), field = metal ? x.field * 0.25 : x.field; return { cm, tilt, metal, field, volts: 15 * field, awake: field > 0.2, line: Array.from({ length: 81 }, (_, n): [number, number] => [n / 8, coilField(n / 800) * (metal ? 0.25 : 1) * Math.abs(Math.cos((tilt * Math.PI) / 180))]) } }
export type Nearby = ReturnType<typeof nearby>

/* ---- From mast to mast ---- */

export const ROAD = 3.2
/** The phone keeps its mast until another one is better by the margin. */
export function drive(margin: number, km: number) {
  let on = 0, changes = 0
  const curve = Array.from({ length: 161 }, (_, n) => { const at = (n / 160) * ROAD; return { at, levels: masts(at, 5) } })
  for (let n = 0; n <= Math.round((km / ROAD) * 640); n++) { const levels = masts((n / 640) * ROAD, 5), best = levels.indexOf(Math.max(...levels)); if (n === 0) on = best; else if (best !== on && levels[best] > levels[on] + margin) { on = best; changes++ } }
  return { km, margin, on, changes, levels: masts(km, 5), curve, masts: MASTS }
}
export type Drive = ReturnType<typeof drive>
