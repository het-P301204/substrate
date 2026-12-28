/** What loss, distance and full buffers do to data on its way. */

/** The same numbers every time, so that two protocols meet the same bad luck. */
export function dice(seed: number) { let s = seed >>> 0; return () => { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return s / 4294967296 } }

export interface Parcel { n: number; sent: number; /** When it reached the computer. */ arrived?: number; /** When the program got it. */ handed?: number; lost: number; state: 'fine' | 'late' | 'missing' }
export interface SendSetup { proto: 'tcp' | 'udp'; use: 'file' | 'call'; loss: number; delay: number; luck: number }
/** A call plays each piece of sound at its time. What comes later than this is useless. */
export const DEADLINE = 150
export const PARCELS = 24
/** One parcel every 20 ms, as in a call. TCP repeats what is lost after about one more round trip, and hands everything over in order. */
export function deliver({ proto, use, loss, delay, luck }: SendSetup) {
  const next = dice(luck * 7919 + 13), parcels: Parcel[] = []
  // The first drop of the dice belongs to the parcel, so both protocols lose the same ones.
  for (let n = 0; n < PARCELS; n++) {
    const sent = n * 20, rolls = [next(), next(), next(), next()], bad = (k: number) => rolls[Math.min(k, 3)] * 100 < loss
    let lost = 0
    if (proto === 'udp') { if (bad(0)) lost = 1; parcels.push({ n: n + 1, sent, lost, state: 'fine', ...(lost ? {} : { arrived: sent + delay }) }); continue }
    while (lost < 4 && bad(lost)) lost++
    // Three later parcels tell the sender about the gap. A second loss has to wait for the clock.
    const wait = lost === 0 ? 0 : 2 * delay + 60 + (2 ** (lost - 1) - 1) * Math.max(200, 2 * delay + 100)
    parcels.push({ n: n + 1, sent, lost, arrived: sent + wait + delay, state: 'fine' })
  }
  let ready = 0
  for (const p of parcels) {
    if (p.arrived === undefined) { p.state = 'missing'; continue }
    ready = proto === 'tcp' ? Math.max(ready, p.arrived) : p.arrived
    p.handed = ready
    if (use === 'call' && p.handed - p.sent > DEADLINE) p.state = 'late'
  }
  const count = (s: Parcel['state']) => parcels.filter((p) => p.state === s).length
  const waits = parcels.flatMap((p) => (p.handed === undefined ? [] : [p.handed - p.sent]))
  const good = use === 'file' ? count('missing') === 0 : count('fine') / PARCELS >= 0.95
  return { parcels, fine: count('fine'), late: count('late'), missing: count('missing'), repeats: proto === 'tcp' ? parcels.reduce((s, p) => s + p.lost, 0) : 0, worst: waits.length ? Math.max(...waits) : 0, good }
}

export interface LineSetup { km: number; mbit: number; loss: number; buffer: number; busy: boolean; scaling: boolean; megabytes: number }
export const MSS = 1460
/** Light in glass covers about 200 km in a millisecond. 4 ms stand for the equipment on the way. */
export function line({ km, mbit, loss, buffer, busy, scaling, megabytes }: LineSetup) {
  const travel = (2 * km) / 200 + 4, queue = busy ? buffer : 0, rtt = travel + queue, seconds = rtt / 1000
  const wire = mbit * 1e6
  const window = scaling ? 8e6 : 65535
  const byWindow = (window * 8) / seconds
  // The estimate of Mathis and others for the classic way to control congestion.
  const byLoss = loss > 0 ? ((MSS * 8) / seconds) * (1.22 / Math.sqrt(loss / 100)) : Infinity
  const rate = Math.min(wire, byWindow, byLoss)
  const limit = rate === wire ? 'the line' : rate === byWindow ? 'the window' : 'the loss'
  const file = (megabytes * 8e6) / rate + 3 * seconds
  // A page: name, connection, encryption, request. Then 500 kB of data.
  const page = 4 * seconds + (500e3 * 8) / rate
  return { travel, queue, rtt, rate, limit, file, page, inFlight: (wire * seconds) / 8, use: rate / wire, call: rtt / 2 <= 150 && loss <= 2 }
}
