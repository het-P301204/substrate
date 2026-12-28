import type { BankQuestion, Given } from '@/learning/types'

/** A number from text, the same on every visit (FNV-1a). */
const hash = (text: string) => { let h = 0x811c9dc5; for (let i = 0; i < text.length; i++) h = Math.imul(h ^ text.charCodeAt(i), 0x01000193); return h >>> 0 }
/** Random numbers that repeat for the same seed (mulberry32). */
export function seeded(seed: number, text: string) {
  let a = (hash(text) ^ Math.imul(seed | 0, 0x9e3779b1)) >>> 0
  return () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296 }
}
/** The order in which `count` things are shown, as original indices. Stays the same for one question and one seed. */
export function mixed(count: number, seed: number, id: string): number[] {
  const random = seeded(seed, id), a = Array.from({ length: count }, (_, i) => i)
  for (let i = count - 1; i > 0; i--) { const j = Math.floor(random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]] }
  return a
}
/** The same, but never already right: a list that has to be put in order must not begin in order. */
export const muddled = (count: number, seed: number, id: string): number[] => { const a = mixed(count, seed, id); return count > 1 && a.every((x, i) => x === i) ? [...a.slice(1), a[0]] : a }

/** Whether an answer can be judged. Half-filled gaps and pairs still wait. */
export function complete(q: BankQuestion, g: Given | undefined): boolean {
  if (!g) return false
  switch (g.form) {
    case 'pick': return g.picks.length > 0
    case 'flag': case 'bench': return true
    case 'texts': return q.form === 'blanks' && q.gaps.every((_, i) => !!g.texts[i]?.trim())
    case 'places': return q.form === 'match' ? q.pairs.every((_, i) => (g.places[i] ?? -1) >= 0) : q.form === 'order' && g.places.length === q.items.length
    case 'judged': return g.text.trim() !== ''
    case 'node': return g.node !== ''
  }
}
