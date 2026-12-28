/** The calculations behind the drawings, against results that were worked out another way. */
import { describe, expect, it } from 'vitest'
import { hop } from '@/labs/wireless/model'
import { caching, cellStory, cycle, flash, pipeline, race, storage, translate } from './computer-architecture/models'
import { boardParts, dataTracks, powerTracks } from './computer-architecture/board'
import { adder, addition, choose, clocked } from './digital-logic/models'
import { amplifier, cmos, junction, LOAD, ohm, pair, response, SERIES, SUPPLY, THERMAL, transistor } from './electronics/models'
import { chain as measure, measureChain, pulses, reaction, send } from './embedded-systems/models'
import { watchStory } from './iot/models'
import { addressing, forward, guard, handshake, homeRun, journey, lanRun, table } from './networking/models'
import { learn, LOST } from './emerging/models'
import { control, echo, encoder, motor, park, reach, roll, simulate } from './robotics/models'
import { chain as boot } from './security'
import { drive, link, nearby, share, TIMES, wave } from './wireless/models'

const last = <T,>(list: T[]) => list[list.length - 1]

describe('electronics', () => {
  it('Ohm’s law and power', () => { expect(ohm(12, 600, true)).toMatchObject({ amps: 0.02, watts: 0.24 }); expect(ohm(9, 300, false).amps).toBe(0) })
  it('series shares the voltage, parallel adds the currents', () => {
    const s = pair({ volts: 12, r1: 200, r2: 400, s1: true, s2: true, way: 'series' }); expect([s.total, s.v1, s.v2]).toEqual([0.02, 4, 8])
    const p = pair({ volts: 12, r1: 100, r2: 400, s1: true, s2: true, way: 'parallel' }); expect(p.total).toBeCloseTo(0.15); expect(p.together).toBeCloseTo(80); expect(p.v1).toBe(12)
    expect(pair({ volts: 12, r1: 200, r2: 400, s1: false, s2: true, way: 'series' }).i2).toBe(0); expect(pair({ volts: 12, r1: 200, r2: 400, s1: false, s2: true, way: 'parallel' }).i2).toBeCloseTo(0.03)
  })
  it('a capacitor reaches 63% after one time constant, and a coil keeps its current going', () => {
    expect(response('capacitor', 9, false, 1).v / 9).toBeCloseTo(0.632, 3); expect(response('capacitor', 9, false, 5.1).i).toBeLessThan(0)
    expect(response('inductor', 9, false, 4.99).i).toBeCloseTo(0.009, 3); expect(response('inductor', 9, false, 5.01).i).toBeCloseTo(0.0089, 3); expect(response('inductor', 9, false, 5.01).v).toBeLessThan(-8)
    expect(response('led', 9, false, 1).i).toBeCloseTo(0.007); expect(response('led', 9, true, 1)).toMatchObject({ v: -9, i: 0 })
  })
  it('a junction obeys both its own equation and the loop around it', () => {
    for (const kind of ['silicon', 'red', 'blue'] as const) for (const supply of [1, 3, 5]) { const x = junction(kind, supply); expect(x.v + x.i * SERIES).toBeCloseTo(supply, 6) }
    // Ten times the current needs n × 60 mV more.
    const [a, b] = [junction('silicon', 2), junction('silicon', 5)]; expect((b.v - a.v) / Math.log(b.i / a.i)).toBeCloseTo(1.6 * THERMAL, 3)
    expect(Math.abs(junction('silicon', -5).i)).toBeLessThan(1e-8); expect(junction('blue', 5).glows).toBe(true); expect(junction('red', 1).glows).toBe(false)
    expect(junction('silicon', -5).width).toBeGreaterThan(junction('silicon', 0).width); expect(junction('blue', 0).photon).toBeCloseTo(2.67, 2)
  })
  it('transistors switch as described', () => {
    const x = transistor('npn', 1.6); expect(x.control * 1000).toBeCloseTo(0.191, 2); expect(x.amps / x.control).toBeCloseTo(100); expect(x.region).toBe('between')
    expect(transistor('npn', 0.6).amps).toBe(0); expect(transistor('npn', 4)).toMatchObject({ region: 'on' }); expect(transistor('npn', 4).left).toBeCloseTo(0.2)
    expect(transistor('pnp', 0).region).toBe('on'); expect(transistor('pnp', 5).region).toBe('off'); expect(transistor('mosfet', 1.4).region).toBe('off'); expect(transistor('mosfet', 3.3).region).toBe('on')
    for (const kind of ['npn', 'pnp', 'mosfet'] as const) for (let v = 0; v <= 5; v += 0.5) { const t = transistor(kind, v); expect(t.left + t.amps * LOAD).toBeCloseTo(SUPPLY, 6) }
  })
  it('the amplifier turns the wave round, and clips it', () => { const x = amplifier(200, 10, 4.5, 0.25); expect(x.output).toBeCloseTo(2.5); expect(x.high || x.low).toBe(false); expect(amplifier(200, 30, 4.5, 0)).toMatchObject({ high: true, low: true }); expect(amplifier(200, 20, 2, 0)).toMatchObject({ high: false, low: true }) })
  it('CMOS gates never join supply and ground, and never leave the output open', () => { for (const g of ['not', 'nand', 'nor'] as const) for (const a of [false, true]) for (const b of [false, true]) { const x = cmos(g, a, b); expect(x.up).not.toBe(x.down); expect(x.out).toBe(g === 'not' ? !a : g === 'nand' ? !(a && b) : !(a || b)) } })
})

describe('digital logic', () => {
  it('adds and subtracts every pair correctly', () => {
    for (let a = 0; a < 256; a += 5) for (let b = 0; b < 256; b += 7) for (const minus of [false, true]) { const end = last(addition(a, b, minus)).state; expect(end.sums.reduce<number>((n, s, i) => n + s! * 2 ** i, 0)).toBe(((minus ? a - b : a + b) + 512) % 256); expect(end.exact).toBe(minus ? a - b : a + b) }
  })
  it('adders count ones', () => { for (let n = 0; n < 8; n++) { const x = adder(true, { a: !!(n & 1), b: !!(n & 2), c: !!(n & 4) }); expect(Number(x.carry) * 2 + Number(x.sum)).toBe(x.total) } })
  it('select bits choose', () => { expect(choose('mux', [false, false, true, false], false, true, false).out).toBe(true); expect(choose('demux', [], true, false, true).outs).toEqual([false, true, false, false]) })
  it('stores what waited before the rising edge, and changes at no other time', () => {
    for (const kind of ['flipflop', 'register'] as const) { const f = clocked(kind); for (let n = 1; n < f.length; n++) { const now = last(f[n].state.rows).q, before = last(f[n - 1].state.rows); expect(now).toBe(f[n].state.edge ? before.d : before.q) } }
    expect(clocked('counter').filter((f) => f.state.edge).map((f) => last(f.state.rows).q)).toEqual([1, 2, 3, 4, 5, 6, 7, 8])
  })
})

describe('computers', () => {
  it('the processor really calculates', () => { expect(last(cycle('program', 7, 5)).state.memory[22]).toBe(12); expect(last(cycle('add', -50, 99)).state.registers[0]).toBe(49); expect(last(cycle('store', 0, 9)).state.memory[21]).toBe(9); expect(last(cycle('jump', 0, 0)).state.pc).toBe(1) })
  it('the pipeline takes as long as the textbook says', () => {
    // Six instructions and five stages: ten cycles, one more for the load, two more for a wrong guess.
    expect(pipeline(true, true).cycles).toBe(11); expect(pipeline(true, false).cycles).toBe(13); expect(pipeline(false, true).cycles).toBe(18)
    for (const forward of [true, false]) for (const guess of [true, false]) { const used = new Map<string, number>(); for (const r of pipeline(forward, guess).rows) for (const s of r.slots) { const key = `${s.slot}${s.at}`; used.set(key, (used.get(key) ?? 0) + 1) } expect([...used].filter(([, n]) => n > 1)).toEqual([]) }
  })
  it('the cache hits as often as it should', () => {
    const rate = (p: Parameters<typeof caching>[0], size: number) => { const x = last(caching(p, size)).state; return x.hits / x.count }
    expect(rate('row', 4)).toBe(0.75); expect(rate('jumps', 4)).toBe(0); expect(rate('loop', 4)).toBeCloseTo(45 / 48); expect(rate('loop', 2)).toBe(rate('row', 4)); expect(last(caching('row', 4)).state.ns / 48).toBeCloseTo(1 + 80 / 4)
  })
  it('many cores win only when work can be split', () => { expect(race(8000, 0, 0)).toMatchObject({ cpu: 1000, gpu: 45 }); expect(race(50, 0, 0).cpu).toBeLessThan(race(50, 0, 0).gpu); expect(race(8000, 0.1, 0).gpu).toBeGreaterThan(race(8000, 0.1, 0).cpu) })
  it('drives take the time that their parts add up to', () => { const x = storage('random', 7200, 1, 0); expect(x.wait).toBeCloseTo(4.17, 2); expect(x.hdd).toBeCloseTo(1000 * (8.5 + 4.167 + 0.0205), 0); expect(storage('stream', 7200, 1, 0).nvme).toBeCloseTo(200, 0) })
  it('only volatile memory loses its bit', () => { for (const [kind, kept] of [['sram', false], ['dram', false], ['flash', true], ['rom', true]] as const) expect(last(cellStory(kind, 1)).state.read === 1, kind).toBe(kept) })
  it('an SSD never writes to a used page, and loses no file', () => { const names = (f: ReturnType<typeof flash>[number]) => f.state.blocks.flat().flatMap((p) => (p.kind === 'data' ? [p.name] : [])).sort().join(''); expect(names(last(flash()))).toBe('ABCDEF'); for (const f of flash()) expect(new Set(names(f)).size).toBe(names(f).length) })
  it('addresses are translated page by page', () => { expect(last(translate('music', 1, 100)).state.real).toBe(5 * 4096 + 100); const f = translate('music', 2, 7); expect(f).toHaveLength(5); expect(new Set(last(f).state.frames).size).toBe(6) })
  it('lines on the motherboard end at the parts they name', () => {
    for (const t of [...dataTracks, ...powerTracks]) { const n = t.path.match(/-?\d+/g)!.map(Number), at = (id: string, x: number, y: number) => { const [bx, by, w, h] = boardParts.find((p) => p.id === id)!.box; return x >= bx - 1 && x <= bx + w + 1 && y >= by - 1 && y <= by + h + 1 }; expect(at(t.from, n[0], n[1]), t.label).toBe(true); expect(at(t.to, n.at(-2)!, n.at(-1)!), t.label).toBe(true) }
  })
})

describe('embedded systems', () => {
  it('measures as the converter would', () => { const x = measureChain({ celsius: 24, bits: 6, limit: 26 }); expect([x.code, Number(x.seen.toFixed(1))]).toEqual([14, 22.2]); expect(Math.abs(measureChain({ celsius: 24, bits: 12, limit: 26 }).error)).toBeLessThan(0.1); expect(measure({ celsius: 40, bits: 10, limit: 26 }).some((f) => f.text.includes('switches the fan on'))).toBe(true) })
  it('smoothing keeps the average of the pulses', () => { for (const duty of [25, 50, 75]) for (const smooth of [0.25, 1, 4]) { const x = pulses(duty, 'pwm', smooth, 0), n = 2000, mean = Array.from({ length: n }, (_, i) => x.filtered(i / n)).reduce((a, b) => a + b, 0) / n; expect(mean).toBeCloseTo(x.average, 1); expect(x.filtered(0)).toBeCloseTo(x.filtered(0.9999), 1) } })
  it('polling waits for at most a round, an interrupt not at all', () => { for (let press = 5; press <= 200; press += 5) { const a = reaction('poll', press); expect(a.delay).toBeGreaterThanOrEqual(0); expect(a.delay).toBeLessThan(135); expect(reaction('interrupt', press).delay).toBe(0) } })
  it('bits on the wire spell the letter', () => {
    const data = (wire: 'uart' | 'spi' | 'i2c') => send(wire, 'K').filter((s) => s.kind === 'data').map((s) => s.name).join('')
    expect(parseInt([...data('uart')].reverse().join(''), 2)).toBe(75); expect(parseInt(data('spi'), 2)).toBe(75); expect(parseInt(data('i2c'), 2)).toBe(75)
    // On I²C the data line changes while the clock is high only at start and stop.
    for (const s of send('i2c', 'K')) if (s.lines.SDA[0] !== s.lines.SDA[1]) expect(['start', 'stop']).toContain(s.name)
  })
})

describe('networks', () => {
  it('the most exact route wins', () => { const out = (to: string) => table[last(forward(to, 64)).state.best!].range; expect(out('10.0.2.20')).toBe('10.0.2.0/24'); expect(out('10.0.7.5')).toBe('10.0.0.0/16'); expect(out('198.51.100.10')).toBe('0.0.0.0/0'); expect(last(forward('10.0.2.20', 1)).state.stage).toBe('expired'); expect(last(forward('10.0.2.20', 64)).state.ttl).toBe(63) })
  it('the simulated networks deliver', () => { for (const w of ['dhcp', 'dns', 'web'] as const) expect(homeRun(w).length, w).toBeGreaterThan(6); expect(lanRun(false).length).toBeGreaterThan(lanRun(true).length); expect(last(homeRun('dns')).text).toContain('198.51.100.10') })
  it('a handshake ends with both sides connected, whatever is lost', () => { for (const loss of ['none', 'syn', 'synack', 'ack'] as const) expect(last(handshake('tcp', loss)).state, loss).toMatchObject({ client: 'connected', server: 'connected', done: true }) })
  it('a remembered address and an open connection shorten the way', () => { const n = (cached: boolean, open: boolean) => journey({ cached, open }).length; expect(n(false, false)).toBeGreaterThan(n(true, false)); expect(n(true, false)).toBeGreaterThan(n(false, true)); expect(journey({ cached: true, open: false }).some((f) => f.lit!.includes('dns'))).toBe(false) })
  it('the firewall lets in only what was asked for or allowed', () => { expect(last(guard('answer', false)).state.stage).toBe('pass'); expect(last(guard('uninvited', true)).state.stage).toBe('stop'); expect(last(guard('web', true)).state.stage).toBe('pass'); expect(last(guard('web', false)).state.stage).toBe('stop') })
  it('masks divide networks', () => { expect(addressing(20, 130, 24)).toMatchObject({ same: true, hosts: 254 }); expect(addressing(20, 130, 25)).toMatchObject({ same: false, hosts: 126 }); expect(addressing(20, 130, 30).text).toMatchObject({ network: '192.168.1.20', broadcast: '192.168.1.23', mask: '255.255.255.252' }) })
})

describe('wireless', () => {
  it('wavelength is the speed of light over the frequency', () => { expect(wave(3, 1, 0, 'wifi24', 0).length).toBeCloseTo(0.1249, 4); expect(wave(3, 1, 0, 'fm', 0).length).toBeCloseTo(2.998, 3) })
  it('ten times the distance costs 20 dB, and angles matter', () => { const l = (more: object) => link({ metres: 5, band: '2.4', wall: 'none', tilt: 0, face: 90, ...more }); expect(l({}).power - l({ metres: 50 }).power).toBeCloseTo(20); expect(l({}).power - l({ wall: 'concrete' }).power).toBeCloseTo(14); expect(l({ tilt: 90 }).power).toBeLessThan(l({}).power - 15); expect(l({ face: 0 }).power).toBeLessThan(l({}).power - 25); expect(l({}).power).toBeCloseTo(20 + 2.15 * 2 - 54.03, 0) })
  it('only one device sends at a time, unless there is a clash', () => { for (const count of [1, 2, 3, 4]) for (const hidden of [false, true]) for (const rts of [false, true]) { const { turns, delivered, crashes } = last(share(count, hidden, rts)).state; expect(delivered + crashes).toBe(4); const fine = turns.filter((t) => t.kind !== 'crash').sort((a, b) => a.from - b.from); for (let i = 1; i < fine.length; i++) expect(fine[i].from).toBeGreaterThanOrEqual(fine[i - 1].to); if (!hidden && count === 1) expect(crashes).toBe(0); for (const t of turns) if (t.kind === 'data') expect(t.to - t.from).toBe(TIMES.data) } })
  it('adaptive hopping leaves the busy channels alone', () => expect(hop([{ channel: 6, busy: 0.7 }], true, 60).lost).toBe(0))
  it('a card wakes at about four centimetres and no further', () => { expect(nearby(3.5, 0, false).awake).toBe(true); expect(nearby(6, 0, false).awake).toBe(false); expect(nearby(1, 90, false).awake).toBe(false) })
  it('a margin saves changes of mast', () => expect(drive(0, 3.2).changes).toBeGreaterThan(drive(12, 3.2).changes))
})

describe('robots', () => {
  it('a motor slows down in a straight line, and stalls', () => { const a = motor('forward', 100, 0, 0), b = motor('forward', 100, 50, 0); expect(a.rpm).toBeGreaterThan(5500); expect(b.rpm / a.rpm).toBeCloseTo((8 - 4.16) / (8 - 0.16), 2); expect(motor('forward', 60, 90, 0)).toMatchObject({ stalled: true }); expect(motor('backward', 60, 10, 0).rpm).toBeLessThan(0) })
  it('feedback behaves as its tour says', () => {
    const run = (more: object) => simulate({ way: 'closed', target: 60, kp: 0.02, ki: 0, kd: 0, weight: 0.6, push: false, ...more })
    expect(run({ way: 'open' }).error).toBeGreaterThan(60); expect(run({}).error).toBeGreaterThan(2); expect(run({}).error).toBeLessThan(8)
    expect(run({ kp: 0.1 }).over).toBeGreaterThan(5); expect(run({ kp: 0.1, kd: 0.012 }).over).toBeLessThan(run({ kp: 0.1 }).over / 2)
    const best = run({ kp: 0.06, kd: 0.008, ki: 0.12 }); expect(Math.abs(best.error)).toBeLessThan(0.5); expect(Math.abs(run({ kp: 0.06, kd: 0.008, ki: 0.12, push: true }).error)).toBeLessThan(1)
    // Left over with P alone: the pull of the weight, divided by what one degree of error gives.
    const e = run({}).error; expect(2000 * 0.02 * e).toBeCloseTo(500 * 0.6 * Math.cos(((60 - e) * Math.PI) / 180), 0); expect(control({ way: 'closed', target: 60, kp: 0.02, ki: 0, kd: 0, weight: 0, push: false }, 5).error).toBeCloseTo(0, 1)
  })
  it('the arm gets where it is told to', () => { for (const [x, y] of [[120, 100], [-60, 150], [40, 20], [0, 200]]) for (const up of [false, true]) { const r = reach('place', 0, 0, x, y, up); expect(r.ok).toBe(true); expect(r.hand[0]).toBeCloseTo(x); expect(r.hand[1]).toBeCloseTo(y) } expect(reach('place', 0, 0, 200, 160, false).ok).toBe(false); expect(reach('place', 0, 0, 10, 0, false).ok).toBe(false) })
  it('the encoder counts forwards and backwards', () => { expect(encoder(0.5, 2).count).toBe(48); expect(encoder(-0.5, 2).count).toBe(-48); /* When A rises, B is still off going forwards, and already on going backwards. */ const other = (speed: number) => { let before = encoder(speed, 0.001); for (let t = 0.002; t < 2; t += 0.001) { const now = encoder(speed, t); if (now.a && !before.a) return now.b; before = now } }; expect(other(0.2)).toBe(false); expect(other(-0.2)).toBe(true) })
  it('an echo gives the distance, and cold air a wrong one', () => { expect(echo(120, 20, 0, 0).read).toBeCloseTo(120, 0); expect(echo(120, -20, 0, 0).read).toBeCloseTo(129, 0); expect(echo(120, 20, 35, 0).read).toBeUndefined() })
  it('the rover drives straight, turns, and stops in time', () => { let s = park(); for (let n = 0; n < 50; n++) s = roll(s, { go: 20, turn: 0, guard: true }, 0.02); expect(s.y - park().y).toBeCloseTo(20, 1); expect(s.ticks[0]).toBeCloseTo(80); for (let n = 0; n < 1000; n++) s = roll(s, { go: 30, turn: 0, guard: true }, 0.02); expect(s.bumped).toBe(false); expect(s.held).toBe(true) })
})

describe('a line that learns', () => {
  it('goes through the steps that the lesson calculates by hand', () => { const f = learn(0.05); expect(f.slice(0, 3).map((x) => [x.w, x.b, x.loss].map((v) => Number(v.toFixed(2))))).toEqual([[1, 1, 17], [1.9, 1.4, 3.25], [2.27, 1.58, 0.85]]) })
  it('arrives below the limit of 0.17, and leaves the picture above it', () => { const end = (rate: number) => learn(rate).at(-1)!.loss; expect(end(0.17)).toBeLessThan(17); expect(end(0.18)).toBeGreaterThan(17); expect(end(0.2)).toBeGreaterThanOrEqual(LOST); expect(Math.max(...end(0.05) < 1 ? learn(0.05).at(-1)!.errors.map(Math.abs) : [9])).toBeLessThan(0.6) })
})

describe('stories', () => {
  it('stop where something is missing', () => { const lit = (f: ReturnType<typeof watchStory>) => new Set(f.flatMap((x) => x.lit)); expect(lit(watchStory('pulse', false, true)).has('ble')).toBe(false); expect(lit(watchStory('pulse', true, false)).has('store')).toBe(false); expect(lit(watchStory('pulse', true, true)).has('store')).toBe(true); expect(lit(watchStory('find', true, false)).has('app')).toBe(true) })
  it('a changed stage is refused only when somebody checks', () => { expect(last(boot('kernel', true)).text).toContain('do not match'); expect(boot('kernel', false).some((f) => f.text.includes('Nobody looks'))).toBe(true); expect(last(boot('old', true)).text).toContain('counter'); expect(last(boot('none', true)).text).toContain('chain of trust') })
})
