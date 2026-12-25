import { cite } from '@/content/sources'
import { board } from '@/labs/experiments/write'
import type { Settings } from '@/labs/engine/types'
import type { Project, ProjectPart } from '../types'

export { board, cite }
type Part = [name: string, x: number, y: number, set?: Settings, turn?: number]
/** A lab board with an Uno in the middle. */
export const uno = (parts: Record<string, Part>, ...wires: string[]) => board({ UNO1: ['uno', 60, 40], ...parts }, ...wires)
export const part = (name: string, count: number, what: string, entry?: string, source?: ProjectPart['source']): ProjectPart => ({ name, count, what, entry, source })
export const block = (id: string, name: string, purpose: string, how: string) => ({ id, name, purpose, how })
export const pin = (name: string, to: string, note: string) => ({ pin: name, to, note })
export const test = (what: string, expect: string) => ({ do: what, expect })
export const bug = (symptom: string, check: string) => ({ symptom, check })
export const sum = (name: string, how: string, result: string) => ({ name, sum: how, result })
/** A program with explained lines. Each note names a piece of the line it belongs to, so it cannot drift when the code changes. */
export function source(title: string, code: string, notes: [piece: string, text: string][] = [], language = 'cpp') {
  const lines = code.split('\n')
  return { language, title, code, notes: notes.map(([piece, text]) => { const at = lines.findIndex((x) => x.includes(piece)); if (at < 0) throw new Error(`${title} has no line with “${piece}”`); return { line: at + 1, text } }) }
}
export const project = (p: Project) => p
/** Parts of every Uno project. */
export const board5v = part('Arduino Uno R3, or a compatible board', 1, 'With its USB cable. It also supplies the circuit.', 'arduino-boards', cite('arduinoUno', 'Pins, supply and limits of the board.'))
export const breadboard = part('Breadboard and jumper wires', 1, 'No soldering is needed.')
export const uploading = ['Connect everything with the USB cable unplugged.', 'Compare each wire with the pin table. Then have a second look at the supply and at ground.', 'Plug in, choose the board and the port in the Arduino software, and upload.']
export const compiledUno = 'Compiled for an ATmega328P with avr-gcc and all warnings on, and run in the microcontroller lab of this app. Not tried on a real board.'
export const esp32 = part('ESP32 development board', 1, 'With an ESP32-WROOM module, USB and a 3.3 V regulator.', 'esp32-family', cite('esp32', 'Pins, supply and radio.'))
export const secrets = source('secrets.h', `// Never share this file, and never put it into version control.
#define WIFI_NAME "your network"
#define WIFI_PASSWORD "your password"
`)
/** What was done with the code, and what was not. */
export const compiledEsp = 'Compiled for an ESP32 with all warnings on, using version 4.0 of the Arduino core for the ESP32. Not run on a real board: treat the first start as a test.'
