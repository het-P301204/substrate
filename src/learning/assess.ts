/** Choosing questions, and judging answers. */
import { lessonsIn, topicsIn, getTopic, type DomainId, type Level } from '@/content'
import { chapterTopics, itemOf } from './catalogue'
import { counts, topicScores, weakTopics, type Records } from './progress'
import type { AssessmentAttempt, BankQuestion, Given, Pace, QuestionForm, QuestionResponse, Scope } from './types'

export const formNames: Record<QuestionForm, string> = { single: 'Choose one', multi: 'Choose all that are right', truefalse: 'True or false', blanks: 'Fill the gaps', match: 'Match the pairs', order: 'Put in order', short: 'Explain it', diagram: 'Find it in the drawing', scenario: 'A real situation', trouble: 'Find the fault', lab: 'Do it on the bench' }

/** Same words in another spelling are the same answer: capitals, spaces, a full stop, or a comma instead of a point. */
export const plain = (x: string) => x.normalize('NFKC').replace(/[−–]/g, '-').trim().toLowerCase().replace(/[’']/g, '').replace(/\s+/g, ' ').replace(/^[“"]|[.!;”"]+$/g, '').replace(/(\d),(\d)/g, '$1.$2')
/** '.5' and '0.50' are 0.5, and 'nine' is 9. A comma may part thousands or decimals, so numbers with one are compared as text only. */
const named = new Map('zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen twenty'.split(' ').map((w, i) => [w, i])); for (const [i, w] of ['thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety', 'hundred'].entries()) named.set(w, 30 + i * 10)
const value = (x: string) => (/^-?\d*\.?\d+$/.test(x) ? Number(x) : named.get(x.toLowerCase().replace(/^(a|one) (?=hundred$)/, '')))
const sameNumber = (a: string, b: string) => value(a) !== undefined && value(a) === value(b)
/** A hyphen inside words does not matter. In front of a number it is a minus. */
const loose = (x: string) => plain(x).replace(/\s/g, '').replace(/(?<=\S)-/g, '')
export const sameText = (given: string, right: string[]) => plain(given) !== '' && right.some((r) => plain(r) === plain(given) || loose(r) === loose(given) || sameNumber(given.trim().replace(/[−–]/g, '-'), r.trim()))

/** 0 to 1. Picking everything, or a random order, earns nothing. */
export function judge(q: BankQuestion, g: Given | undefined, bench: (experiment: string) => boolean = () => false): number {
  if (!g) return 0
  const part = (n: number) => Math.round(Math.max(0, Math.min(1, n)) * 100) / 100
  if ((q.form === 'single' || q.form === 'scenario' || q.form === 'trouble') && g.form === 'pick') return g.picks.length === 1 && q.answers[g.picks[0]]?.right ? 1 : 0
  if (q.form === 'multi' && g.form === 'pick') { const right = q.answers.filter((a) => a.right).length, hit = g.picks.filter((i) => q.answers[i]?.right).length; return part((hit - (g.picks.length - hit)) / right) }
  if (q.form === 'truefalse' && g.form === 'flag') return g.value === q.right ? 1 : 0
  if (q.form === 'blanks' && g.form === 'texts') return part(q.gaps.filter((ok, i) => sameText(g.texts[i] ?? '', ok)).length / q.gaps.length)
  // `places[i]` is the right-hand side given to the left one i.
  if (q.form === 'match' && g.form === 'places') return part(q.pairs.filter((p, i) => q.pairs[g.places[i]]?.[1] === p[1]).length / q.pairs.length)
  // `places` lists the items in the order of the learner. Counted by pairs that stand the right way round, so half right is worth nothing.
  if (q.form === 'order' && g.form === 'places') { let ok = 0, all = 0; for (let i = 0; i < g.places.length; i++) for (let j = i + 1; j < g.places.length; j++) { all++; if (g.places[i] < g.places[j]) ok++ } return g.places.length === q.items.length && all ? part((ok / all) * 2 - 1) : 0 }
  if (q.form === 'short' && g.form === 'judged') return g.score
  if (q.form === 'diagram' && g.form === 'node') return g.node === q.right ? 1 : 0
  if (q.form === 'lab' && g.form === 'bench') return bench(q.experiment) ? 1 : 0
  return 0
}

export type Random = () => number
export const shuffle = <T>(list: T[], random: Random = Math.random): T[] => { const a = [...list]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]] } return a }

/** The topics of a scope. */
export function topicsOfScope(scope: Pick<Scope, 'kind' | 'ref'>, r: Records): string[] {
  if (scope.kind === 'topic') return getTopic(scope.ref) ? [scope.ref] : []
  if (scope.kind === 'domain') return topicsIn(scope.ref as DomainId).map((t) => t.id)
  if (scope.kind === 'chapter') return chapterTopics(scope.ref).map((t) => t.id)
  if (scope.kind === 'weak') return weakTopics(r)
  if (scope.kind === 'lesson') { const i = itemOf('lesson', scope.ref); return i ? i.topics : [] }
  const p = r.paths.find((x) => x.id === scope.ref); return p ? [...new Set(p.items.filter((i) => i.kind === 'lesson' || i.kind === 'topic').flatMap((i) => itemOf(i.kind, i.ref)?.topics ?? []))] : []
}
export const pace: Record<Pace, Level[]> = { gentle: [1, 2], steady: [1, 2, 3], steep: [2, 3, 4] }
/** Chooses questions: first those that went wrong, then new ones, then old ones, spread over topics and kinds. */
export function choose(all: BankQuestion[], count: number, r: Pick<Records, 'attempts'>, options: { levels?: Level[]; forms?: QuestionForm[] } = {}, random: Random = Math.random): BankQuestion[] {
  const last = new Map<string, { at: number; score: number }>(); for (const a of [...r.attempts].sort((x, y) => x.at - y.at)) for (const x of a.responses) last.set(x.question, { at: a.at, score: counts(x) })
  const fits = all.filter((q) => (!options.levels?.length || options.levels.includes(q.level)) && (!options.forms?.length || options.forms.includes(q.form)))
  const rank = (q: BankQuestion) => { const l = last.get(q.id); return !l ? 1 : l.score < 0.6 ? 0 : 2 + l.at / 1e13 }
  const left = shuffle(fits, random).sort((a, b) => rank(a) - rank(b)), out: BankQuestion[] = [], topics = new Map<string, number>(), forms = new Map<string, number>()
  while (out.length < count && left.length) {
    // Among the next dozen, the one whose topic and kind have been asked least.
    const near = left.slice(0, 12), cost = (q: BankQuestion) => (topics.get(q.topic) ?? 0) * 2 + (forms.get(q.form) ?? 0) + Math.floor(rank(q)) * 1.5, q = near.reduce((a, b) => (cost(b) < cost(a) ? b : a))
    left.splice(left.indexOf(q), 1); out.push(q); topics.set(q.topic, (topics.get(q.topic) ?? 0) + 1); forms.set(q.form, (forms.get(q.form) ?? 0) + 1)
  }
  return out
}
/** Seconds that a question may take in timed mode. */
export const secondsFor = (q: BankQuestion) => ({ single: 45, truefalse: 30, multi: 60, scenario: 75, blanks: 60, match: 90, order: 90, short: 180, diagram: 45, trouble: 150, lab: 60 })[q.form]

export interface Result { score: number; /** Without guesses. */ known: number; questions: number; guesses: number; seconds: number; topics: { topic: string; score: number; answers: number }[] }
export function result(a: AssessmentAttempt): Result {
  const n = Math.max(1, a.responses.length)
  return { score: a.responses.reduce((x, y) => x + y.score, 0) / n, known: a.responses.reduce((x, y) => x + counts(y), 0) / n, questions: a.responses.length, guesses: a.responses.filter((x) => x.sure === 'guess').length, seconds: a.seconds, topics: topicScores({ attempts: [a] }) }
}
/** Compares with the attempts at the same thing before. */
export const before = (a: AssessmentAttempt, r: Pick<Records, 'attempts'>) => r.attempts.filter((x) => x.at < a.at && x.scope.kind === a.scope.kind && x.scope.ref === a.scope.ref).sort((x, y) => y.at - x.at)[0]
export const wrongOnes = (a: AssessmentAttempt): QuestionResponse[] => a.responses.filter((x) => counts(x) < 0.6)
export const hasQuestions = (topic: string) => lessonsIn(topic).length > 0
