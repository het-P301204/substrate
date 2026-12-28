import { answerText } from '@/learning/cards'
import type { BankQuestion, Given } from '@/learning/types'

/** What somebody answered, in words. */
function said(q: BankQuestion, g?: Given): string {
  if (!g) return ''
  if (g.form === 'pick' && 'answers' in q) return g.picks.map((i) => q.answers[i]?.text).filter(Boolean).join('; ')
  if (g.form === 'flag') return g.value ? 'True' : 'False'
  if (g.form === 'texts') return g.texts.join('; ')
  if (g.form === 'places' && q.form === 'order') return g.places.map((i) => q.items[i]).join(' > ')
  if (g.form === 'places' && q.form === 'match') return q.pairs.map((p, i) => `${p[0]}: ${q.pairs[g.places[i]]?.[1] ?? 'nothing'}`).join('; ')
  return g.form === 'node' && q.form === 'diagram' ? q.diagram.nodes[g.node]?.[0] ?? '' : ''
}
/** The tutor with the question filled in. Nothing is sent before the learner presses the button there. */
export function askTutor(q: BankQuestion, g?: Given) {
  const mine = said(q, g), text = `Question: ${q.prompt}${q.form === 'blanks' ? ` ${q.text}` : ''}\n${mine ? `My answer: ${mine}\n` : ''}The right answer: ${answerText(q).replace(/\*\*/g, '')}\n\nWhy is that right${mine ? ', and where did I go wrong' : ''}?`
  return `/learning/tutor?${new URLSearchParams({ ...(q.lesson ? { about: `/learn/${q.lesson}` } : {}), ask: text.slice(0, 1500) })}`
}
