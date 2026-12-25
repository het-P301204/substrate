import type { HandbookEntry, HandbookKind } from '../types'
import { getHandbook } from './catalogue'

export * from './catalogue'
const files = import.meta.glob<HandbookEntry[]>(['./component.ts', './platform.ts', './sensor.ts', './actuator.ts', './interface.ts', './instrument.ts'], { import: 'default' })
/** The texts of one kind are one file, fetched when an entry opens. */
export const loadHandbook = (kind: HandbookKind) => files[`./${kind}.ts`]()
export async function loadHandbookEntry(id: string): Promise<HandbookEntry | undefined> {
  const summary = getHandbook(id)
  return summary && (await loadHandbook(summary.kind)).find((x) => x.id === id)
}
