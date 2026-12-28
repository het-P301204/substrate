import { checkBoard } from '../engine/board'
import type { Board, Kinds, SimId } from '../engine/types'
import type { Configs } from '../experiments/types'
import { circuitKinds } from '../electronics/parts'
import { logicKinds } from '../digital-logic/parts'
import { iotKinds } from '../iot/parts'
import { microKinds } from '../microcontroller/parts'
import { networkKinds } from '../networking/parts'
import { worlds } from '../robotics/world'

export const kindsOf: Partial<Record<SimId, Kinds>> = { circuit: circuitKinds, micro: microKinds, logic: logicKinds, network: networkKinds, iot: iotKinds }
/** Longest program that is kept. */
export const LONGEST = 20000
const isText = (x: unknown, most = LONGEST) => typeof x === 'string' && x.length <= most
const isObject = (x: unknown): x is Record<string, unknown> => typeof x === 'object' && x !== null && !Array.isArray(x)

/** A whole number from 1, or nothing at all. */
const whole = (x: unknown, most: number) => x === undefined || (Number.isInteger(x) && (x as number) >= 1 && (x as number) <= most)

/** Checks anything that did not come straight from the bench: a file, or something saved long ago. Returns what is wrong, or nothing. */
export function checkConfig(sim: SimId, raw: unknown): string | undefined {
  if (!isObject(raw)) return 'It holds no experiment.'
  const kinds = kindsOf[sim]
  if (kinds) { const wrong = checkBoard(raw.board as Board, kinds); if (wrong) return wrong }
  switch (sim) {
    case 'micro': case 'cpu': case 'riscv': return isText(raw.code) ? undefined : 'Its program is missing.'
    case 'circuit': {
      const s = raw.scope
      if (s !== undefined && !(isObject(s) && typeof s.time === 'number' && s.time > 0 && s.time <= 1 && Array.isArray(s.volts) && s.volts.length === 2 && s.volts.every((v) => typeof v === 'number' && v > 0))) return 'Its oscilloscope settings are not valid.'
      const m = raw.meter
      return m === undefined || (isObject(m) && ['volts', 'ac', 'amps', 'ohms', 'beep'].includes(String(m.mode))) ? undefined : 'Its multimeter settings are not valid.'
    }
    case 'network': return isObject(raw.action) && ['ping', 'web', 'udp', 'dns', 'dhcp'].includes(String(raw.action.do)) && isText(raw.action.from, 24) && (raw.action.do === 'dhcp' || isText(raw.action.to, 80)) && whole(raw.action.count, 9) && whole(raw.action.port, 65535) && whole(raw.lose, 100) ? undefined : 'It does not say what to send.'
    case 'robot': return isText(raw.code) && worlds.some((w) => w.id === raw.world) && typeof raw.balance === 'number' && raw.balance >= 50 && raw.balance <= 100 && isObject(raw.knobs) && Object.entries(raw.knobs).every(([name, k]) => /^[A-Z]\w{0,15}$/.test(name) && isObject(k) && isText(k.name, 60) && [k.value, k.min, k.max, k.step].every((n) => typeof n === 'number' && Number.isFinite(n))) ? undefined : 'Its robot settings are not valid.'
    case 'wireless': case 'security': case 'internet': case 'defence': case 'system': return isText(raw.scene, 40) && isObject(raw.set) && Object.values(raw.set).every((v) => ['string', 'number', 'boolean'].includes(typeof v) && String(v).length < 400) ? undefined : 'Its settings are not valid.'
  }
}

export interface LabFile { format: 'substrate-lab'; version: 1; name: string; lab: string; experiment: string; sim: SimId; config: Configs[SimId] }
export function download(file: Omit<LabFile, 'format' | 'version'>) {
  const text = JSON.stringify({ format: 'substrate-lab', version: 1, ...file } satisfies LabFile, null, 2)
  const url = URL.createObjectURL(new Blob([text], { type: 'application/json' }))
  const a = document.createElement('a')
  a.href = url
  a.download = `${file.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'experiment'}.json`
  a.click()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}
/** Reads an exported file. Every part is checked before any of it is used. */
export function readFile(text: string): { file: LabFile } | { wrong: string } {
  let raw: unknown
  try { raw = JSON.parse(text) } catch { return { wrong: 'This is not a file from this lab.' } }
  if (!isObject(raw) || raw.format !== 'substrate-lab') return { wrong: 'This is not a file from this lab.' }
  if (raw.version !== 1) return { wrong: 'This file comes from a newer version of the lab.' }
  if (!isText(raw.name, 200) || !isText(raw.lab, 40) || !isText(raw.experiment, 60) || !['circuit', 'micro', 'logic', 'cpu', 'riscv', 'network', 'internet', 'wireless', 'iot', 'robot', 'security', 'defence', 'system'].includes(String(raw.sim))) return { wrong: 'This file is incomplete.' }
  const wrong = checkConfig(raw.sim as SimId, raw.config)
  return wrong ? { wrong: `This file cannot be opened. ${wrong}` } : { file: raw as unknown as LabFile }
}
