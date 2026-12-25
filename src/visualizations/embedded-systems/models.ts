import { adcCode, tmp36 } from '@/lib/physics'
import { tell, type Moment, type SystemState } from '../diagrams/SystemScene'
import type { Frame } from '../types'

/* ---- What happens inside a microcontroller ---- */

export type Task = 'blink' | 'sensor' | 'motor' | 'wifi' | 'i2c'
const stories: Record<Task, Moment[]> = {
  blink: [
    { text: 'The program should switch an LED on. The core fetches the next instruction from flash.', flows: ['violet cpu>bus: address', 'violet bus>flash: address'] },
    { text: 'The instruction comes back over the bus. It says: write a 1 to the register of pin 2.', flows: ['flash>bus: code', 'bus>cpu: code'] },
    { text: 'The core writes to an address that belongs to the pin controller, not to memory. To the core, both look the same.', flows: ['cpu>bus: 1', 'bus>gpio: 1'] },
    { text: 'The pin controller joins pin 2 to 3.3 volts. Current flows through the LED, and it lights.', flows: ['amber gpio>led: 3.3 V'], values: { led: 'on' } },
    { text: 'The core sets a timer and goes to sleep. When the time is up, the timer will wake it with an interrupt.', flows: ['cpu>bus: 500 ms', 'bus>timer: 500 ms'], values: { cpu: 'asleep' } },
    { text: 'Half a second later the timer raises an interrupt. The core wakes and switches the pin off again.', flows: ['amber timer>cpu: wake'], values: { cpu: undefined, led: 'off' } },
  ],
  sensor: [
    { text: 'The program wants to know the temperature. The core tells the converter to measure pin 34.', flows: ['cpu>bus: start', 'bus>adc: start'] },
    { text: 'The sensor puts a voltage on the pin. It rises by 10 millivolts for every degree.', flows: ['amber sensor>adc: 0.74 V'], values: { sensor: '24 °C' } },
    { text: 'The converter compares the voltage with its reference and gives a number with 12 bits.', at: ['adc'], values: { adc: '918' } },
    { text: 'The number is ready. The converter raises an interrupt, and the core fetches it over the bus.', flows: ['amber adc>cpu: ready'] },
    { text: 'The core reads the number into a register and works out the temperature.', flows: ['adc>bus: 918', 'bus>cpu: 918'], values: { cpu: '24.0 °C' } },
    { text: 'It keeps the result in RAM, so that other parts of the program can use it.', flows: ['mint cpu>bus: 24.0', 'mint bus>ram: 24.0'], values: { ram: 'temp 24.0' } },
  ],
  motor: [
    { text: 'The program wants a motor to run at 60%. The core writes that into the PWM unit.', flows: ['cpu>bus: 60%', 'bus>pwm: 60%'], values: { pwm: '60%' } },
    { text: 'From now on the PWM unit switches its pin thousands of times a second, on for 60% of the time. The core has nothing more to do.', at: ['pwm'] },
    { text: 'A pin can give only a few milliamps. It controls a driver, and the driver switches the current of the motor.', flows: ['amber pwm>driver: pulses'], values: { driver: 'switching' } },
    { text: 'The motor is far too slow to follow the pulses. It feels their average, and turns at about 60%.', at: ['driver'], values: { driver: 'motor at 60%' } },
  ],
  wifi: [
    { text: 'The program has a message ready in RAM. The core tells the radio where it is.', flows: ['cpu>bus: send', 'bus>radio: send'], values: { ram: '“24.0 °C”' } },
    { text: 'The radio unit fetches the message from RAM by itself. This is direct memory access, DMA. The core can go on with other work.', flows: ['ram>bus: 24.0', 'bus>radio: 24.0'] },
    { text: 'The radio encrypts the message, wraps it into a Wi-Fi frame, waits until the channel is free, and sends it.', flows: ['radio>router: frame'], values: { radio: 'sending' } },
    { text: 'The router confirms that it arrived.', flows: ['mint router>radio: ACK'], values: { radio: 'done' } },
    { text: 'The radio raises an interrupt. The core learns that the message is delivered, and can switch the radio off to save energy.', flows: ['amber radio>cpu: done'], values: { radio: 'off' } },
  ],
  i2c: [
    { text: 'A display is joined by only two wires. The core hands a letter to the I²C unit.', flows: ['cpu>bus: “A”', 'bus>i2c: “A”'], values: { i2c: '“A”' } },
    { text: 'The unit calls the address of the display, bit by bit. Every chip on the two wires listens.', flows: ['violet i2c>display: 0x3C'] },
    { text: 'The display recognises its address and pulls the data line low: “I am here”.', flows: ['mint display>i2c: ACK'] },
    { text: 'The letter follows, again bit by bit, and is confirmed.', flows: ['i2c>display: “A”'], values: { display: 'shows A' } },
    { text: 'The unit tells the core that it is free again.', flows: ['amber i2c>cpu: done'], values: { i2c: undefined } },
  ],
}
export const inside = (task: Task): Frame<SystemState>[] => tell(stories[task])

/* ---- From warmth to a decision ---- */

export const REFERENCE = 3.3
export interface Chain { celsius: number; bits: number; limit: number }
/** Every number on the way from a warm room to a message. */
export function measureChain({ celsius, bits, limit }: Chain) {
  const volts = tmp36(celsius), code = adcCode(volts, REFERENCE, bits), step = REFERENCE / 2 ** bits, back = code * step, seen = (back - 0.5) * 100
  return { volts, code, step, back, seen, error: seen - celsius, degrees: step * 100, high: seen > limit, clipped: volts > REFERENCE || volts < 0 }
}
export function chain(c: Chain): Frame<SystemState>[] {
  const x = measureChain(c), mv = `${(x.volts * 1000).toFixed(0)} mV`, seen = `${x.seen.toFixed(1)} °C`, bits = x.code.toString(2).padStart(c.bits, '0')
  return tell([
    { text: `The room is at ${c.celsius.toFixed(1)} °C. Warmth is not something a computer can read, so a sensor has to translate it.`, at: ['room', 'sensor'], flows: ['amber room>sensor: heat'], values: { room: `${c.celsius.toFixed(1)} °C` } },
    { text: `The sensor turns the temperature into a voltage: 500 mV at 0 °C, and 10 mV more for each degree. That makes ${mv}.`, flows: [`amber sensor>adc: ${mv}`], values: { sensor: mv } },
    { text: `The converter divides 3.3 V into ${(2 ** c.bits).toLocaleString('en-GB')} steps and counts how many fit: ${x.code}. Each step is ${(x.step * 1000).toFixed(x.step > 0.01 ? 0 : 2)} mV.`, at: ['adc'], values: { adc: String(x.code) } },
    { text: `The number goes over the bus as ${bits}.`, flows: [`adc>cpu: ${x.code}`], values: {} },
    { text: `The program turns it back: ${x.code} × ${(x.step * 1000).toFixed(2)} mV = ${(x.back * 1000).toFixed(0)} mV, which means ${seen}. The rounding cost ${Math.abs(x.error).toFixed(x.degrees > 1 ? 1 : 2)} °C.`, at: ['cpu'], values: { cpu: seen } },
    { text: x.high ? `${seen} is above the limit of ${c.limit} °C, so the program switches the fan on.` : `${seen} is not above the limit of ${c.limit} °C, so the fan stays off.`, flows: [`${x.high ? 'amber' : 'cyan'} cpu>fan: ${x.high ? 'on' : 'off'}`], values: { fan: x.high ? 'on' : 'off' } },
    { text: `It also sends the value over Wi-Fi. The app shows ${x.seen.toFixed(1)}, a few characters of text.`, flows: [`cpu>radio: ${x.seen.toFixed(1)}`, `radio>app: ${x.seen.toFixed(1)}`], values: { app: seen } },
  ])
}

/* ---- PWM and DAC ---- */

export const COUNT = 16
/** A counter runs from 0 to 15 again and again. The pin is on while it is below the limit. A real DAC gives the level directly. */
export function pulses(duty: number, way: 'pwm' | 'dac', smooth: number, t: number) {
  const limit = Math.round((duty / 100) * COUNT), share = limit / COUNT
  const level = (time: number) => (way === 'dac' ? share * 3.3 : (((time % 1) + 1) % 1) * COUNT < limit ? 3.3 : 0)
  // First-order smoothing, solved for the repeating pattern. `smooth` is the time constant in periods.
  const filtered = (time: number) => {
    if (way === 'dac' || share === 0 || share === 1) return share * 3.3
    if (smooth < 0.01) return level(time)
    const k = 1 / smooth, now = ((time % 1) + 1) % 1, top = (3.3 * (1 - Math.exp(-share * k))) / (1 - Math.exp(-k)), low = top * Math.exp(-(1 - share) * k)
    return now < share ? 3.3 + (low - 3.3) * Math.exp(-now * k) : top * Math.exp(-(now - share) * k)
  }
  return { t, limit, share, way, counter: Math.floor((t % 1) * COUNT), out: level(t), level, filtered, soft: filtered(t), average: share * 3.3 }
}
export type Pulses = ReturnType<typeof pulses>

/* ---- Ask, or be told ---- */

/** Milliseconds. The main loop does three things in turn. */
export const JOBS = [{ name: 'read sensor', ms: 30 }, { name: 'calculate', ms: 50 }, { name: 'draw', ms: 40 }]
export const ROUND = 120
export const HANDLER = 8
export const SPAN = 360
export interface Block { name: string; from: number; to: number; kind: 'job' | 'check' | 'handler' }
/** The same button press, noticed by asking once in every round, or by an interrupt. */
export function reaction(way: 'poll' | 'interrupt', press: number) {
  const blocks: Block[] = []
  let t = 0, answered = -1
  while (t < SPAN) {
    if (way === 'poll') { blocks.push({ name: '?', from: t, to: t + 4, kind: 'check' }); t += 4; if (answered < 0 && t - 4 >= press) { blocks.push({ name: 'react', from: t, to: t + HANDLER, kind: 'handler' }); answered = t; t += HANDLER } }
    for (const job of JOBS) {
      let left = job.ms
      if (way === 'interrupt' && answered < 0 && press >= t && press < t + left) { if (press > t) blocks.push({ name: job.name, from: t, to: press, kind: 'job' }); blocks.push({ name: 'react', from: press, to: press + HANDLER, kind: 'handler' }); answered = press; left -= press - t; t = press + HANDLER }
      blocks.push({ name: job.name, from: t, to: t + left, kind: 'job' }); t += left
    }
  }
  return { way, press, blocks, answered, delay: answered - press }
}
export type Reaction = ReturnType<typeof reaction> & { t: number }

/* ---- Three ways to send a byte ---- */

export type Wire = 'uart' | 'spi' | 'i2c'
/** One bit time, in two halves, for each line. */
export interface Slot { name: string; kind: 'frame' | 'data' | 'address' | 'ack'; lines: Record<string, [number, number]>; text: string }
export const lineNames: Record<Wire, string[]> = { uart: ['TX'], spi: ['CS', 'SCK', 'MOSI'], i2c: ['SCL', 'SDA'] }
export const ADDRESS = 0x3c
export function send(wire: Wire, letter: string): Slot[] {
  const code = letter.charCodeAt(0), bit = (n: number, k: number) => (n >> k) & 1, both = (v: number): [number, number] => [v, v]
  if (wire === 'uart') return [
    { name: 'idle', kind: 'frame', lines: { TX: both(1) }, text: 'The line rests at 1. There is no clock wire, so both sides must have agreed on the speed.' }, { name: 'start', kind: 'frame', lines: { TX: both(0) }, text: 'The line falls to 0 for one bit: “a byte is coming”. From this edge on, the receiver counts time by itself.' },
    ...Array.from({ length: 8 }, (_, k): Slot => ({ name: String(bit(code, k)), kind: 'data', lines: { TX: both(bit(code, k)) }, text: `Bit ${k}, worth ${2 ** k}, is ${bit(code, k)}. UART sends the lowest bit first.` })),
    { name: 'stop', kind: 'frame', lines: { TX: both(1) }, text: 'The line goes back to 1 for at least one bit. If the receiver sees a 0 here, something went wrong.' },
  ]
  if (wire === 'spi') return [
    { name: 'select', kind: 'frame', lines: { CS: [1, 0], SCK: both(0), MOSI: both(0) }, text: 'The select line of one chip goes low. Only that chip will listen.' },
    ...Array.from({ length: 8 }, (_, i): Slot => { const v = bit(code, 7 - i); return { name: String(v), kind: 'data', lines: { CS: both(0), SCK: [0, 1], MOSI: both(v) }, text: `Bit ${7 - i} is ${v}. It is put on the line first, and read when the clock rises. SPI usually sends the highest bit first.` } }),
    { name: 'release', kind: 'frame', lines: { CS: [0, 1], SCK: both(0), MOSI: both(0) }, text: 'The select line goes high again. The exchange is over.' },
  ]
  const byte = (n: number, kind: Slot['kind'], what: (k: number) => string) => Array.from({ length: 8 }, (_, i): Slot => { const v = bit(n, 7 - i); return { name: String(v), kind, lines: { SCL: [0, 1], SDA: both(v) }, text: what(7 - i) } })
  const ack = (text: string): Slot => ({ name: 'ACK', kind: 'ack', lines: { SCL: [0, 1], SDA: both(0) }, text })
  return [
    { name: 'start', kind: 'frame', lines: { SCL: both(1), SDA: [1, 0] }, text: 'The data line falls while the clock is high. That happens at no other time, so every chip knows: a message begins.' },
    ...byte(ADDRESS << 1, 'address', (k) => (k ? `Bit ${k - 1} of the address 0x3C. All chips on the bus compare it with their own.` : 'The last bit says what is wanted: 0 for writing.')), ack('Now the sender lets go of the data line, and the chip with this address pulls it low: “that is me”.'),
    ...byte(code, 'data', (k) => `Bit ${k} of “${letter}” is ${bit(code, k)}. The data line may change only while the clock is low.`), ack('The receiver confirms the byte.'),
    { name: '–', kind: 'frame', lines: { SCL: [0, 1], SDA: both(0) }, text: 'The data line is held low while the clock goes low and high once more. That prepares the end.' },
    { name: 'stop', kind: 'frame', lines: { SCL: both(1), SDA: [0, 1] }, text: 'The data line rises while the clock is high. The message is over, and the bus is free.' },
  ]
}
