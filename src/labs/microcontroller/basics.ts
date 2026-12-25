import { common, type Library, type Native, type Type } from './language'
import { print } from './machine'

/** What every board can do, whatever is connected to it. */
export interface Talker { serial: string; heard: string; random: () => number }

const wide = (given: Type[]) => given.slice(1).reduce((t, x) => common(t, x), common(given[0], given[0]))
const f = (least: number, most: number, ret: Native['ret'], run: Native['run']): Native => ({ args: [least, most], ret, run })
const real = (g: (x: number) => number): Native => f(1, 1, 'float', (_, [x]) => g(x))
const talker = (host: unknown) => host as Talker
const LONGEST = 12000
const say = (host: unknown, text: string) => { const t = talker(host); t.serial = (t.serial + text).slice(-LONGEST) }

export const basicFunctions: Library['functions'] = {
  delay: f(1, 1, 'void', (vm, [ms]) => vm.wait((ms as number) * 1000)),
  delayMicroseconds: f(1, 1, 'void', (vm, [us]) => vm.wait(us as number)),
  millis: f(0, 0, 'ulong', (vm) => Math.floor(vm.micros / 1000)),
  micros: f(0, 0, 'ulong', (vm) => vm.micros),
  map: f(5, 5, 'long', (vm, [x, a, b, c, d]: number[]) => { if (a === b) vm.fail('map() needs two different numbers for the range it reads from.'); return Math.trunc(((Math.trunc(x) - Math.trunc(a)) * (Math.trunc(d) - Math.trunc(c))) / (Math.trunc(b) - Math.trunc(a))) + Math.trunc(c) }),
  constrain: f(3, 3, wide, (_, [x, a, b]: number[]) => Math.min(b, Math.max(a, x))),
  min: f(2, 2, wide, (_, [a, b]: number[]) => Math.min(a, b)),
  max: f(2, 2, wide, (_, [a, b]: number[]) => Math.max(a, b)),
  abs: f(1, 1, wide, (_, [a]: number[]) => Math.abs(a)),
  round: f(1, 1, 'long', (_, [a]: number[]) => Math.sign(a) * Math.round(Math.abs(a))),
  floor: real(Math.floor), ceil: real(Math.ceil), sqrt: real(Math.sqrt), sin: real(Math.sin), cos: real(Math.cos), tan: real(Math.tan),
  pow: f(2, 2, 'float', (_, [a, b]: number[]) => a ** b),
  random: f(1, 2, 'long', (vm, [a, b]: number[]) => { const low = b === undefined ? 0 : a, high = b ?? a; return high <= low ? low : low + Math.floor(talker(vm.host).random() * (high - low)) }),
}
export const serial: Library['objects'][string] = {
  begin: f(1, 1, 'void', () => {}),
  print: { takes: ['any'], ...f(1, 2, 'void', (vm, [v, digits], [type]) => say(vm.host, print(v, type, digits))) },
  println: { takes: ['any'], ...f(0, 2, 'void', (vm, [v, digits], [type]) => say(vm.host, (type ? print(v, type, digits) : '') + '\n')) },
  available: f(0, 0, 'int', (vm) => talker(vm.host).heard.length),
  read: f(0, 0, 'int', (vm) => { const t = talker(vm.host), c = t.heard; t.heard = c.slice(1); return c ? c.charCodeAt(0) : -1 }),
  readString: f(0, 0, 'string', (vm) => { const t = talker(vm.host), c = t.heard; t.heard = ''; return c.trim() }),
}
/** The same numbers every time, so that a run can be repeated. */
export function dice(seed = 7) {
  let n = seed
  return () => { n = (Math.imul(n, 1664525) + 1013904223) >>> 0; return n / 4294967296 }
}
