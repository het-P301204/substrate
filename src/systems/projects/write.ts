import type { SystemProjectCode } from '../types'

/** A program with explained lines. Each note names a piece of the line it belongs to, so it cannot drift when the code changes. */
export function source(title: string, code: string, notes: [piece: string, text: string][] = [], language = 'python'): SystemProjectCode {
  const lines = code.split('\n')
  return { language, title, code, notes: notes.map(([piece, text]) => { const at = lines.findIndex((x) => x.includes(piece)); if (at < 0) throw new Error(`${title} has no line with “${piece}”`); return { line: at + 1, text } }) }
}
/** Commands for a terminal. */
export const shell = (title: string, code: string, notes: [piece: string, text: string][] = []) => source(title, code, notes, 'bash')
export const test = (what: string, expect: string) => ({ do: what, expect })
export const need = (label: string, to: string) => ({ label, to })
