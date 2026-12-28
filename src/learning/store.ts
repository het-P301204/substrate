import { create } from 'zustand'
import { createJSONStorage, persist } from 'zustand/middleware'
import { labStorage } from '@/labs/persistence/storage'
import { dayOf } from './days'
import { defaults, isObject, readAttempts, readCards, readEvidence, readGoals, readPaths, readPortfolio, readPreferences, readProfile, readSessions, readTime } from './read'
import { fresh, review } from './revision'
import type { AssessmentAttempt, Grade, LearningGoal, LearningSession, PersonalPath, PortfolioProject, RevisionCard, SkillEvidence, TimeRecord, UserPreferences, UserProfile } from './types'

/** What the learner makes and does, apart from reading and experimenting. See `types.ts` for who keeps what. */
export interface LearningData {
  profile: UserProfile
  preferences: UserPreferences
  paths: PersonalPath[]
  /** The path that recommendations follow. */
  current?: string
  /** Topics whose prerequisites the learner chose to skip, or says to know. Kept apart from "understood", which is a stronger word. */
  skipped: string[]
  /** Lessons marked by hand for another look. */
  revisit: string[]
  goals: LearningGoal[]
  sessions: LearningSession[]
  time: TimeRecord
  cards: RevisionCard[]
  attempts: AssessmentAttempt[]
  evidence: SkillEvidence[]
  portfolio: PortfolioProject[]
  /** Last searches, newest first. */
  searches: string[]
}
interface Kept { id: string }
type Listed = 'paths' | 'goals' | 'sessions' | 'evidence' | 'portfolio' | 'attempts' | 'cards'
interface LearningState extends LearningData {
  setProfile: (p: Partial<UserProfile>) => void
  prefer: (p: Partial<UserPreferences>) => void
  follow: (id?: string) => void
  /** Adds an entry, or takes the place of the one with the same id. */
  put: <K extends Listed>(key: K, entry: LearningData[K][number]) => void
  /** Takes entries away and gives them back, for an undo. */
  drop: <K extends Listed>(key: K, id: string) => LearningData[K][number] | undefined
  skip: (topic: string, on: boolean) => void
  mark: (lesson: string, on: boolean) => void
  /** Adds cards that are not there yet. Returns how many were new. */
  learn: (cards: Pick<RevisionCard, 'id' | 'topic' | 'front' | 'back' | 'hard'>[]) => number
  grade: (id: string, grade: Grade, at?: number) => void
  spend: (key: string, seconds: number, at?: number) => void
  searched: (text: string) => void
  forgetSearches: () => void
}
export const emptyLearning = (): LearningData => ({ profile: { name: '', started: Date.now() }, preferences: defaults, paths: [], skipped: [], revisit: [], goals: [], sessions: [], time: {}, cards: [], attempts: [], evidence: [], portfolio: [], searches: [] })
const words = (x: unknown, most: number) => (Array.isArray(x) ? [...new Set(x.filter((y): y is string => typeof y === 'string' && y.length <= 200))].slice(0, most) : [])
const once = <T extends Kept>(all: T[]) => [...new Map(all.map((x) => [x.id, x])).values()]
export function readLearning(raw: unknown): LearningData {
  const x = isObject(raw) ? raw : {}, paths = once(readPaths(x.paths))
  return { profile: readProfile(x.profile), preferences: readPreferences(x.preferences), paths, current: paths.some((p) => p.id === x.current) ? (x.current as string) : undefined, skipped: words(x.skipped, 2000), revisit: words(x.revisit, 2000), goals: once(readGoals(x.goals)), sessions: once(readSessions(x.sessions)), time: readTime(x.time), cards: once(readCards(x.cards)), attempts: once(readAttempts(x.attempts)), evidence: once(readEvidence(x.evidence)), portfolio: once(readPortfolio(x.portfolio)), searches: words(x.searches, 12) }
}
export const newId = () => crypto.randomUUID()

export const LEARNING = 'substrate-learning'
export const useLearning = create<LearningState>()(persist((set, get) => ({
  ...emptyLearning(),
  setProfile: (p) => set((s) => ({ profile: { ...s.profile, ...p } })),
  prefer: (p) => set((s) => ({ preferences: { ...s.preferences, ...p } })),
  follow: (current) => set({ current }),
  put: (key, entry) => set((s) => { const all = s[key] as Kept[], i = all.findIndex((x) => x.id === entry.id); return { [key]: i < 0 ? [entry, ...all] : all.map((x, n) => (n === i ? entry : x)) } as never }),
  drop: (key, id) => { const all = get()[key] as Kept[], gone = all.find((x) => x.id === id); if (gone) set({ [key]: all.filter((x) => x.id !== id), ...(key === 'paths' && get().current === id ? { current: undefined } : {}) } as never); return gone as never },
  skip: (topic, on) => set((s) => ({ skipped: on ? [...new Set([...s.skipped, topic])] : s.skipped.filter((x) => x !== topic) })),
  mark: (lesson, on) => set((s) => ({ revisit: on ? [...new Set([...s.revisit, lesson])] : s.revisit.filter((x) => x !== lesson) })),
  learn: (cards) => { const have = new Set(get().cards.map((c) => c.id)), now = Date.now(), add = cards.filter((c, i) => !have.has(c.id) && cards.findIndex((x) => x.id === c.id) === i).map((c): RevisionCard => ({ ...c, created: now, schedule: fresh(dayOf(now)), history: [] })); if (add.length) set((s) => ({ cards: [...s.cards, ...add] })); return add.length },
  grade: (id, grade, at = Date.now()) => set((s) => ({ cards: s.cards.map((c) => (c.id === id ? review(c, grade, at, s.preferences.revision.pace) : c)) })),
  spend: (key, seconds, at = Date.now()) => set((s) => { const day = dayOf(at), all = s.time[day] ?? {}; return { time: { ...s.time, [day]: { ...all, [key]: Math.min(86400, Math.round((all[key] ?? 0) + seconds)) } } } }),
  searched: (text) => set((s) => ({ searches: [text, ...s.searches.filter((x) => x.toLowerCase() !== text.toLowerCase())].slice(0, 12) })),
  forgetSearches: () => set({ searches: [] }),
}), {
  name: LEARNING, version: 1, storage: createJSONStorage(() => labStorage),
  // A later version changes old data here, before it is checked.
  migrate: (saved) => saved as LearningState,
  merge: (saved, now) => ({ ...now, ...readLearning(saved) }),
}))
