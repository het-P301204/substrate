/** An assessment while it is running. Free of React, and kept for the length of the visit, so a reload loses nothing. */
import { judge, secondsFor } from '@/learning/assess'
import { isObject } from '@/learning/read'
import type { AssessmentAttempt, BankQuestion, Given, QuestionResponse, Scope, Sure } from '@/learning/types'
import { complete } from './mix'

export interface Step { given?: Given; sure?: Sure; /** Practice: the result has been shown. */ checked?: boolean; /** A written answer has been compared by the learner. */ self?: boolean; seconds: number }
export interface Run { id: string; scope: Scope; mode: 'practice' | 'timed'; seed: number; ids: string[]; at: number; steps: Step[]; started: number; /** When this question came on screen. */ since: number; /** Seconds allowed. */ limit?: number; /** Timed: no more answers after this moment. */ ended?: number }
export const MOST = 40
/** Somebody who walks away does not think for an hour. */
const LONGEST = 900

export const newRun = (scope: Scope, mode: Run['mode'], questions: BankQuestion[], now: number, id: string, seed: number): Run => ({ id, scope, mode, seed, ids: questions.map((q) => q.id), at: 0, steps: questions.map(() => ({ seconds: 0 })), started: now, since: now, ...(mode === 'timed' ? { limit: questions.reduce((n, q) => n + secondsFor(q), 0) } : {}) })
const change = (r: Run, i: number, by: Partial<Step>): Run => ({ ...r, steps: r.steps.map((s, n) => (n === i ? { ...s, ...by } : s)) })
/** Adds the time on the question in front, unless its result is already shown or time is over. */
export function settle(r: Run, now: number): Run {
  const step = r.steps[r.at]; if (!step || step.checked || r.ended !== undefined) return { ...r, since: now }
  const end = r.limit ? Math.min(now, r.started + r.limit * 1000) : now
  return { ...change(r, r.at, { seconds: Math.min(LONGEST, step.seconds + Math.max(0, end - r.since) / 1000) }), since: now }
}
/** After the result is shown, only the learner's own judgement of a written answer still counts. */
export function give(r: Run, i: number, given: Given): Run {
  const step = r.steps[i], over = step.checked || r.ended !== undefined
  if (!over) return change(r, i, { given })
  return given.form === 'judged' && step.given?.form === 'judged' ? change(r, i, { given: { ...given, text: step.given.text }, self: true }) : r
}
/** In practice, saying how sure you are shows the result. In timed mode it is only noted. */
export function certain(r: Run, sure: Sure, now: number): Run { if (r.ended !== undefined || r.steps[r.at].checked) return r; return r.mode === 'practice' ? change(settle(r, now), r.at, { sure, checked: true }) : change(r, r.at, { sure }) }
/** "I do not know" is an answer that costs nothing but the point. */
export const pass = (r: Run, now: number): Run => (r.ended !== undefined || r.steps[r.at].checked ? r : change(settle(r, now), r.at, { given: undefined, sure: 'unsure', checked: true }))
export const go = (r: Run, to: number, now: number): Run => ({ ...settle(r, now), at: Math.max(0, Math.min(r.ids.length - 1, to)) })
export const left = (r: Run, now: number) => (r.limit === undefined ? Infinity : Math.max(0, r.started + r.limit * 1000 - now) / 1000)
export const over = (r: Run, now: number) => r.ended === undefined && left(r, now) <= 0
export const end = (r: Run, now: number): Run => (r.ended !== undefined ? r : { ...settle(r, now), ended: r.limit === undefined ? now : Math.min(now, r.started + r.limit * 1000) })
/** Written answers that wait for their comparison after a timed assessment. */
export const waiting = (r: Run, questions: BankQuestion[]) => questions.flatMap((q, i) => (q.form === 'short' && complete(q, r.steps[i].given) && !r.steps[i].self ? [i] : []))
/** May the learner go on? A written answer has to be compared first. */
export const settled = (r: Run, q: BankQuestion) => { const s = r.steps[r.at]; return !!s.checked && (q.form !== 'short' || !complete(q, s.given) || !!s.self) }
export const answered = (r: Run, questions: BankQuestion[]) => questions.filter((q, i) => (r.mode === 'practice' ? r.steps[i].checked : complete(q, r.steps[i].given))).length

/** What is kept. Practice that ends early keeps only what was answered. Timed: what is open counts as not known. */
export function attemptOf(r: Run, questions: BankQuestion[], now: number, bench: (experiment: string) => boolean): AssessmentAttempt | undefined {
  const responses = questions.flatMap((q, i): QuestionResponse[] => {
    const s = r.steps[i]; if (r.mode === 'practice' && !s.checked) return []
    const done = complete(q, s.given)
    return [{ question: q.id, topic: q.topic, ...(q.lesson ? { lesson: q.lesson } : {}), score: done || q.form === 'match' || q.form === 'blanks' ? judge(q, s.given, bench) : 0, sure: s.given ? s.sure ?? 'unsure' : 'unsure', seconds: Math.round(s.seconds) }]
  })
  if (!responses.length) return
  const seconds = r.limit === undefined ? responses.reduce((n, x) => n + x.seconds, 0) : Math.round((Math.min(r.ended ?? now, r.started + r.limit * 1000) - r.started) / 1000)
  return { id: r.id, at: now, scope: r.scope, mode: r.mode, ...(r.limit === undefined ? {} : { limit: r.limit }), seconds: Math.max(0, seconds), responses }
}

const numbers = (x: unknown): x is number[] => Array.isArray(x) && x.length <= 60 && x.every((n) => Number.isInteger(n))
function readGiven(x: unknown): Given | undefined {
  if (!isObject(x)) return
  if (x.form === 'pick' && numbers(x.picks)) return { form: 'pick', picks: x.picks }
  if (x.form === 'flag' && typeof x.value === 'boolean') return { form: 'flag', value: x.value }
  if (x.form === 'texts' && Array.isArray(x.texts) && x.texts.every((t) => typeof t === 'string')) return { form: 'texts', texts: x.texts }
  if (x.form === 'places' && numbers(x.places)) return { form: 'places', places: x.places }
  if (x.form === 'judged' && typeof x.text === 'string' && (x.score === 0 || x.score === 0.5 || x.score === 1)) return { form: 'judged', text: x.text, score: x.score }
  if (x.form === 'node' && typeof x.node === 'string') return { form: 'node', node: x.node }
  return x.form === 'bench' ? { form: 'bench' } : undefined
}
/** A run from storage, or nothing when any part of it is broken. */
export function readRun(raw: string | null): Run | undefined {
  let x: unknown; try { x = JSON.parse(raw ?? 'null') } catch { return }
  if (!isObject(x) || !isObject(x.scope) || !Array.isArray(x.ids) || !Array.isArray(x.steps)) return
  const { id, scope, mode, seed, ids, at, steps, started, since, limit, ended } = x, num = (n: unknown): n is number => typeof n === 'number' && Number.isFinite(n), kinds = ['topic', 'chapter', 'domain', 'path', 'weak', 'lesson']
  if (typeof id !== 'string' || (mode !== 'practice' && mode !== 'timed') || !num(seed) || !num(at) || !num(started) || !num(since) || !kinds.includes(scope.kind as string) || typeof scope.ref !== 'string' || typeof scope.title !== 'string') return
  if (!ids.length || ids.length > MOST || ids.length !== steps.length || !ids.every((i) => typeof i === 'string') || !Number.isInteger(at) || at < 0 || at >= ids.length || (mode === 'timed') !== num(limit) || (ended !== undefined && !num(ended))) return
  return {
    id, scope: { kind: scope.kind as Scope['kind'], ref: scope.ref, title: scope.title }, mode, seed, ids: ids as string[], at, started, since, ...(num(limit) ? { limit } : {}), ...(num(ended) ? { ended } : {}),
    steps: steps.map((s): Step => { const o = isObject(s) ? s : {}, given = readGiven(o.given); return { seconds: num(o.seconds) ? Math.max(0, o.seconds) : 0, ...(given ? { given } : {}), ...(o.sure === 'sure' || o.sure === 'unsure' || o.sure === 'guess' ? { sure: o.sure } : {}), ...(o.checked === true ? { checked: true } : {}), ...(o.self === true ? { self: true } : {}) } }),
  }
}
const KEY = 'substrate-assessment'
export const restore = () => { try { return readRun(sessionStorage.getItem(KEY)) } catch { return undefined } }
export const remember = (r?: Run) => { try { if (r) sessionStorage.setItem(KEY, JSON.stringify(r)); else sessionStorage.removeItem(KEY) } catch { /* Without storage it runs all the same, only a reload would end it. */ } }
