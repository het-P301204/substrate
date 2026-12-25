import { circuitKinds } from '../electronics/parts'
import type { Kind, Kinds, Pin } from '../engine/types'

const pin = (id: string, name: string, x: number, y: number, side: Pin['side']): Pin => ({ id, name, x, y, side })
const column = (x: number, side: Pin['side'], from: number, names: [string, string][]) => names.map(([id, name], n) => pin(id, name, x, from + n * 20, side))

export interface BoardSpec { volts: number; /** ADC steps. */ steps: number; pins: Record<number, string>; analog: number[]; pwm: number[]; inputOnly: number[]; led: number; sda: number; scl: number; /** Amps one pin can take without damage. */ most: number; intBits: 16 | 32 }
const range = (from: number, to: number) => Array.from({ length: to - from + 1 }, (_, n) => from + n)

/** The numbers a program uses, and the terminal each one means. */
export const boards: Record<string, BoardSpec> = {
  uno: { volts: 5, steps: 1024, pins: { ...Object.fromEntries(range(2, 13).map((n) => [n, `d${n}`])), ...Object.fromEntries(range(0, 5).map((n) => [14 + n, `a${n}`])) }, analog: range(14, 19), pwm: [3, 5, 6, 9, 10, 11], inputOnly: [], led: 13, sda: 18, scl: 19, most: 0.04, intBits: 16 },
  esp32: { volts: 3.3, steps: 4096, pins: Object.fromEntries([2, 4, 16, 17, 18, 19, 21, 22, 23, 25, 26, 27, 32, 33, 34, 35].map((n) => [n, `g${n}`])), analog: [32, 33, 34, 35], pwm: [2, 4, 16, 17, 18, 19, 21, 22, 23, 25, 26, 27, 32, 33], inputOnly: [34, 35], led: 2, sda: 21, scl: 22, most: 0.04, intBits: 32 },
}

const list: Kind[] = [
  { id: 'uno', name: 'Arduino-style board', group: 'Boards', prefix: 'UNO', w: 180, h: 300, turns: false, about: 'A 5 V board with twelve digital and six analog pins. Pins 0 and 1 are left out, because they carry the serial connection.', props: [],
    pins: [...column(0, 'l', 40, [['5v', '5V'], ['3v3', '3.3V'], ['gnd', 'GND']]), ...column(0, 'l', 160, range(0, 5).map((n) => [`a${n}`, `A${n}`])), pin('gnd2', 'GND', 180, 40, 'r'), ...column(180, 'r', 60, range(2, 13).reverse().map((n) => [`d${n}`, String(n) + ([3, 5, 6, 9, 10, 11].includes(n) ? '~' : '')]))] },
  { id: 'esp32', name: 'ESP32-style board', group: 'Boards', prefix: 'ESP', w: 180, h: 260, turns: false, about: 'A 3.3 V board. Its pins must never see 5 V. Wi-Fi is not simulated here.', props: [],
    pins: [...column(0, 'l', 40, [['3v3', '3V3'], ['gnd', 'GND']]), ...column(0, 'l', 100, [['g34', '34'], ['g35', '35'], ['g32', '32'], ['g33', '33'], ['g25', '25'], ['g26', '26'], ['g27', '27']]), ...column(180, 'r', 40, [['5v', '5V'], ['gnd2', 'GND']]), ...column(180, 'r', 80, [['g23', '23'], ['g22', '22 SCL'], ['g21', '21 SDA'], ['g19', '19'], ['g18', '18'], ['g17', '17'], ['g16', '16'], ['g4', '4'], ['g2', '2']])] },
  { id: 'tmp36', name: 'Temperature sensor', group: 'Sensors', prefix: 'TMP', w: 100, h: 60, turns: false, about: 'Gives 0.5 V at 0 °C, and 10 mV more for every degree.', pins: [pin('vcc', '+', 20, 60, 'b'), pin('out', 'out', 50, 60, 'b'), pin('gnd', '−', 80, 60, 'b')], props: [{ key: 'celsius', name: 'Temperature', type: 'number', unit: '°C', value: 21, min: -40, max: 125, step: 0.5, live: true }] },
  { id: 'ldr', name: 'Light sensor', group: 'Sensors', prefix: 'LDR', w: 80, h: 40, about: 'A resistor that conducts better in the light. It needs a second resistor to turn that into a voltage.', pins: [pin('a', 'left', 0, 20, 'l'), pin('b', 'right', 80, 20, 'r')], props: [{ key: 'lux', name: 'Light', type: 'number', unit: 'lx', value: 300, min: 1, max: 10000, log: true, live: true }] },
  { id: 'pir', name: 'Motion sensor', group: 'Sensors', prefix: 'PIR', w: 100, h: 60, turns: false, about: 'Its output goes high while something warm moves in front of it.', pins: [pin('vcc', '+', 20, 60, 'b'), pin('out', 'out', 50, 60, 'b'), pin('gnd', '−', 80, 60, 'b')], props: [{ key: 'motion', name: 'Someone is moving', type: 'toggle', value: false, live: true }] },
  { id: 'servo', name: 'Servo motor', group: 'Outputs', prefix: 'SV', w: 100, h: 80, turns: false, about: 'Turns its arm to an angle from 0° to 180°, and holds it there.', pins: [pin('sig', 'signal', 0, 20, 'l'), pin('vcc', '+', 0, 40, 'l'), pin('gnd', '−', 0, 60, 'l')], props: [] },
  { id: 'motor', name: 'DC motor', group: 'Outputs', prefix: 'MOT', w: 80, h: 40, about: 'Turns faster with more voltage. It needs more current than a pin can give.', pins: [pin('a', 'left', 0, 20, 'l'), pin('b', 'right', 80, 20, 'r')], props: [] },
  { id: 'buzzer', name: 'Buzzer', group: 'Outputs', prefix: 'BZ', w: 80, h: 40, about: 'Sounds at the frequency it receives from tone().', pins: [pin('a', 'signal', 0, 20, 'l'), pin('b', 'ground', 80, 20, 'r')], props: [] },
  { id: 'lcd', name: 'LCD, 2 lines', group: 'Outputs', prefix: 'LCD', w: 200, h: 80, turns: false, about: 'Shows two lines of sixteen characters. It listens on the two I²C wires, SDA and SCL.', pins: [pin('gnd', 'GND', 40, 80, 'b'), pin('vcc', 'VCC', 80, 80, 'b'), pin('sda', 'SDA', 120, 80, 'b'), pin('scl', 'SCL', 160, 80, 'b')], props: [] },
]
const shared = ['resistor', 'led', 'button', 'switch', 'pot', 'npn', 'nmos', 'diode', 'battery', 'joint']
export const microKinds: Kinds = Object.fromEntries([...list, ...shared.map((id) => circuitKinds[id])].map((k) => [k.id, k]))
