/** The conversation. It lives in memory: closing or reloading the page forgets it, unless it is saved as a note. */
import { create } from 'zustand'
import type { LessonSummary } from '@/content'
import type { Records } from '../progress'
import { aboutOf, contextFor, progressSummary, relatedLessons, turnFor, type About } from './context'
import { lessonsProvider } from './lessons'
import { checkLinks } from './links'
import { localProvider } from './local'
import { isSession, systemFor, type Plain, type TutorMode } from './modes'
import { sessionFacts } from './sessions'
import { addressOf, changed, defaults, isHere, readSettings, TUTOR, writeSettings, type TutorSettings } from './settings'
import { problemOf, TutorProblem, type ChatMessage, type ProviderId, type TutorAnswer, type TutorModel, type TutorProvider } from './types'

export interface Written { text: string; provider: ProviderId; /** A list from the records of the learner, and not from the lessons. */ records?: true; model: string; stopped?: TutorAnswer['stopped']; /** Links that the app did not know and took out. */ dropped: number }
export interface Turn { id: string; question: string; /** Exactly what went to a model, with the places from the lessons. */ sent?: string; /** What was told about the learner with it. Kept apart: it goes along again only while that is allowed. */ own?: string; about?: Pick<About, 'href' | 'title'>; mode: TutorMode; plain?: Plain; answer?: Written; problem?: string; related: LessonSummary[] }
export interface Asked { question: string; about?: About; mode: TutorMode; plain?: Plain; records: Records }

const real = (turns: Turn[], most = 20) => turns.filter((t) => t.sent && t.answer?.text && t.answer.provider !== 'lessons' && t.answer.stopped !== 'refusal').slice(-most)
const withOwn = (sent: string, own: string | undefined, allowed: boolean) => (own && allowed ? `${sent}\n\n${own}` : sent)
/** What a model is reminded of: earlier questions with answers that it, or another model, really gave. What was told about the learner is left out unless it is allowed now. */
export const historyOf = (turns: Turn[], progress: boolean, most = 20): ChatMessage[] => real(turns, most).flatMap((t) => [{ role: 'user' as const, content: withOwn(t.sent!, t.own, progress) }, { role: 'assistant' as const, content: t.answer!.text }])
/** The label under each answer. */
const nameOf = (model: string, names: TutorModel[] = []) => names.find((m) => m.id === model)?.name ?? model
export const labelOf = (a: Pick<Written, 'provider' | 'model' | 'records'>, names?: TutorModel[]) => (a.records ? 'From your own records, not AI.' : a.provider === 'lessons' ? 'From the lessons, not AI.' : `Written by AI (${nameOf(a.model, names)}). It can be wrong.`)
/** A conversation as the text of a note. It says who wrote what. */
export const asNote = (turns: Turn[], names: TutorModel[] = []) => turns.filter((t) => t.answer?.text).map((t) => `### ${t.question.replace(/\s+/g, ' ').slice(0, 200)}\n\n${t.answer!.text}\n\n*${labelOf(t.answer!, names)}*${t.related.length ? `\n\nRead more: ${t.related.map((l) => `[${l.title}](/learn/${l.id})`).join(', ')}` : ''}`).join('\n\n---\n\n')

/** What leaves this browser, and where it goes. */
export function whatIsSent(s: Pick<TutorSettings, 'provider' | 'address' | 'progress'>): string {
  if (s.provider === 'lessons') return 'Nothing is sent. Answers are quotations from the lessons, found in this browser.'
  const parts = `Your question, this conversation, the parts of the lessons that fit${s.progress ? ', and a summary of what you have done' : ''}`
  return s.provider === 'claude' ? `${parts} are sent to Anthropic, through your own account. Your notes and your name are never sent.` : `${parts} are sent to ${addressOf(s.address) ?? 'the address in the settings'}, ${isHere(s.address) ? 'which is a program on this computer' : 'which is not this computer'}. Your notes and your name are never sent.`
}

type Maker = (s: TutorSettings) => Promise<TutorProvider>
const make: Maker = async (s) => {
  if (s.provider === 'claude') { if (!s.key.trim()) throw new TutorProblem('key', 'There is no key yet. Enter one in the settings, or let the lessons answer.'); let m; try { m = await import('./claude') } catch { throw new TutorProblem('network', 'The part of the app that talks to Claude could not be loaded. Check your connection.') } return m.claudeProvider(s.key.trim()) }
  const a = addressOf(s.address); if (!a) throw new TutorProblem('request', 'The address in the settings is not usable. It begins with http:// or https://.')
  return localProvider(a)
}
interface TutorState {
  settings: TutorSettings
  models: Partial<Record<ProviderId, TutorModel[]>>
  checking: boolean
  /** What the last look at the provider found. */
  found?: { ok: boolean; text: string }
  turns: Turn[]
  busy: boolean
  change: (s: Partial<TutorSettings>) => void
  check: () => Promise<void>
  send: (a: Asked, maker?: Maker) => Promise<void>
  /** Lets the lessons answer a question that a provider could not. */
  instead: (id: string, records: Records) => Promise<void>
  stop: () => void
  clear: () => void
}
const memory = (): Storage => { const m = new Map<string, string>(); return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => void m.set(k, v), removeItem: (k) => void m.delete(k), clear: () => m.clear(), key: () => null, get length() { return m.size } } }
/** A browser may close its storage. Then everything is kept in memory. */
const box = (get: () => Storage) => { try { const s = get(); s.getItem('x'); return s } catch { return memory() } }
const local = box(() => localStorage), session = box(() => sessionStorage)
let now: AbortController | undefined, look = 0

export const useTutor = create<TutorState>()((set, get) => {
  const edit = (id: string, t: Partial<Turn>) => set((s) => ({ turns: s.turns.map((x) => (x.id === id ? { ...x, ...t } : x)) }))
  const written = (provider: ProviderId, a: TutorAnswer): Written => ({ ...(provider === 'lessons' ? { text: a.text, dropped: 0 } : checkLinks(a.text)), provider, model: a.model, ...(a.stopped ? { stopped: a.stopped } : {}) })
  return {
    settings: (() => { try { return readSettings(local, session) } catch { return defaults } })(), models: {}, checking: false, turns: [], busy: false,
    change: (c) => { const settings = changed(get().settings, c, local, session); writeSettings(settings, local, session); if ('key' in c || 'address' in c || 'provider' in c) look++; set({ settings, ...('key' in c || 'address' in c || 'provider' in c ? { found: undefined, checking: false } : {}) }) },
    check: async () => {
      const s = get().settings, mine = ++look; if (s.provider === 'lessons') return
      set({ checking: true, found: undefined })
      try {
        const list = await (await make(s)).models(AbortSignal.timeout(20000)); if (mine !== look) return
        const field = s.provider === 'claude' ? 'claudeModel' : 'localModel', chosen = get().settings[field]
        set((x) => ({ checking: false, models: { ...x.models, [s.provider]: list }, found: { ok: list.length > 0, text: list.length ? `Connected. ${list.length === 1 ? 'One model is' : `${list.length} models are`} available.` : 'Connected, but there is no model yet. Load one in the program first.' } }))
        if (list.length && !list.some((m) => m.id === chosen)) get().change({ [field]: list[0].id })
      } catch (e) { if (mine === look) set({ checking: false, found: { ok: false, text: problemOf(e).message } }) }
    },
    send: async ({ question, about, mode, plain, records }, maker = make) => {
      if (get().busy || !question.trim()) return
      const s = get().settings, id = crypto.randomUUID(), mine = new AbortController(), before = historyOf(get().turns, s.progress); now = mine
      // A page that is drawn again for every word would become slow.
      let shown = 0
      set((x) => ({ busy: true, turns: [...x.turns, { id, question: question.trim(), about: about && { href: about.href, title: about.title }, mode, plain, related: [] }] }))
      try {
        const period = isSession(plain) ? plain : undefined
        if (!period) edit(id, { related: relatedLessons(question, about) })
        // What somebody did today is told to a model only when progress may be sent. Otherwise the list itself is the answer.
        const direct = s.provider === 'lessons' || (!!period && !s.progress), provider = direct ? lessonsProvider({ about, mode, plain, records }) : await maker(s), model = s.provider === 'claude' ? s.claudeModel : s.localModel
        if (!direct && s.provider === 'local' && !model) throw new TutorProblem('model', 'No model is chosen yet. Press “Look for models” in the settings.')
        const sent = direct ? undefined : period ? question.trim() : await turnFor(question.trim(), { about, mode })
        const own = !s.progress ? undefined : period ? `<finished>\n${sessionFacts(records, period)}\n</finished>` : real(get().turns).some((t) => t.own) ? undefined : `<progress>\n${progressSummary(records)}\n</progress>`
        const system = direct ? '' : systemFor(mode, await contextFor(about, mode))
        if (mine.signal.aborted) { edit(id, { problem: 'Stopped before an answer came.' }); return }
        edit(id, { sent, own })
        const a = await provider.ask({ system, messages: [...before, { role: 'user', content: withOwn(sent ?? question.trim(), own, true) }], model, effort: mode.effort, signal: mine.signal, onText: (text) => { const t = Date.now(); if (!direct && t - shown > 60) { shown = t; edit(id, { answer: written(s.provider, { text, model }) }) } } })
        if (a.stopped === 'refusal') edit(id, { answer: undefined, problem: `${nameOf(a.model, get().models[s.provider])} declined to answer this. That can happen with harmless questions about security too.` })
        else if (a.stopped === 'aborted' && !a.text) edit(id, { answer: undefined, problem: 'Stopped before an answer came.' })
        else edit(id, { answer: { ...written(direct ? 'lessons' : s.provider, a), ...(direct && period ? { records: true as const } : {}) } })
      } catch (e) { edit(id, { answer: undefined, problem: problemOf(e).message }) }
      finally { if (now === mine) { now = undefined; set({ busy: false }) } }
    },
    instead: async (id, records) => {
      const t = get().turns.find((x) => x.id === id); if (!t) return
      const a = await lessonsProvider({ about: aboutOf(t.about?.href ?? null), mode: t.mode, plain: t.plain, records }).ask({ system: '', messages: [{ role: 'user', content: t.question }], model: '', effort: 'low', signal: new AbortController().signal, onText: () => {} }).catch(() => undefined)
      edit(id, a ? { answer: { ...written('lessons', a), ...(isSession(t.plain) ? { records: true as const } : {}) } } : { problem: 'The lessons could not be loaded either. Check your connection.' })
    },
    stop: () => now?.abort(),
    clear: () => { now?.abort(); now = undefined; set({ turns: [], busy: false }) },
  }
})

/** Another tab changed the settings, or entered or removed the key. A cleared storage comes without a name. */
export const follow = (e: Pick<StorageEvent, 'key'> & { newValue?: string | null }) => { if (e.key !== null && e.key !== TUTOR) return
  // Deleted elsewhere means deleted here too, also for a key that only this tab holds.
  if (e.key === null || e.newValue === null) try { session?.removeItem(TUTOR) } catch { /* a closed storage holds nothing */ }
  const settings = readSettings(local, session), old = useTutor.getState().settings; if (settings.key !== old.key || settings.address !== old.address || settings.provider !== old.provider) { look++; useTutor.setState({ settings, found: undefined, checking: false }) } else useTutor.setState({ settings }) }
if (typeof addEventListener === 'function') addEventListener('storage', follow)
