/** Which provider answers, and with what. The key stays in this tab unless the learner asks for more.
 *  Both places use the name `substrate-tutor`. It is no part of a backup, an export or a report. */
import type { ProviderId } from './types'

export const TUTOR = 'substrate-tutor'
export const DEFAULT_MODEL = 'claude-opus-5-6', DEFAULT_ADDRESS = 'http://localhost:11434/v1'
export interface TutorSettings { provider: ProviderId; claudeModel: string; localModel: string; address: string; /** A summary of the progress goes along. */ progress: boolean; key: string; remember: boolean }
export const defaults: TutorSettings = { provider: 'lessons', claudeModel: DEFAULT_MODEL, localModel: '', address: DEFAULT_ADDRESS, progress: false, key: '', remember: false }

type Store = Pick<Storage, 'getItem' | 'setItem' | 'removeItem'>
const parse = (raw: string | null): Record<string, unknown> => { try { const x = JSON.parse(raw ?? '{}'); return typeof x === 'object' && x && !Array.isArray(x) ? x : {} } catch { return {} } }
const word = (x: unknown, most: number): x is string => typeof x === 'string' && x.length <= most

export function readSettings(local: Store, session: Store): TutorSettings {
  const x = parse(local.getItem(TUTOR)), kept = word(x.key, 400) && x.key !== '', key = kept ? (x.key as string) : parse(session.getItem(TUTOR)).key
  return {
    provider: x.provider === 'claude' || x.provider === 'local' ? x.provider : 'lessons', claudeModel: word(x.claudeModel, 200) && x.claudeModel ? x.claudeModel : DEFAULT_MODEL, localModel: word(x.localModel, 200) ? x.localModel : '',
    address: word(x.address, 300) && addressOf(x.address) ? x.address : DEFAULT_ADDRESS, progress: x.progress === true, key: word(key, 400) ? key : '', remember: kept,
  }
}
/** The key is written to one place only, and taken away from the other. */
export function writeSettings({ key, remember, ...rest }: TutorSettings, local: Store, session: Store) {
  try { local.setItem(TUTOR, JSON.stringify(remember && key ? { ...rest, key } : rest)) } catch { /* A full or closed storage only means that nothing is remembered. */ }
  try { if (key && !remember) session.setItem(TUTOR, JSON.stringify({ key })); else session.removeItem(TUTOR) } catch { /* the same */ }
}

/** A change in this tab, on top of what the storage says now. Another tab may have entered or removed the key in the meantime, and only a change about the key may touch it. */
export function changed(now: TutorSettings, change: Partial<TutorSettings>, local: Store, session: Store): TutorSettings {
  if ('key' in change || 'remember' in change) return { ...now, ...change }
  const kept = readSettings(local, session); return { ...now, key: kept.key, remember: kept.key ? kept.remember : now.remember, ...change }
}
/** Only http and https, and no name or password inside. Undefined when it is not usable. */
export function addressOf(raw: string): string | undefined {
  try { const u = new URL(raw.trim()); return (u.protocol === 'http:' || u.protocol === 'https:') && !u.username && !u.password && !u.search && !u.hash ? `${u.origin}${u.pathname.replace(/\/+$/, '')}` : undefined } catch { return undefined }
}
/** Does what is sent there stay on this computer? */
export const isHere = (address: string) => { try { const h = new URL(address).hostname; return h === 'localhost' || h.endsWith('.localhost') || h === '[::1]' || /^127(\.\d{1,3}){3}$/.test(h) } catch { return false } }
