/** Everything that belongs to the learner, apart from what belongs to the subject.
 *
 *  Who keeps what:
 *  - `substrate` (src/lib/store.ts): lesson progress, topics, answers, ticks on projects, bookmarks, notes, history.
 *  - `substrate-lab` (src/labs/persistence/store.ts): experiments.
 *  - `substrate-learning` (src/learning/store.ts): everything below that says "kept".
 *  - IndexedDB `substrate-files`: pictures.
 *  What can be worked out from these records is worked out each time (progress, mastery, achievements, events), and never kept twice.
 *  Ids point at the curriculum and never at a title. Times are milliseconds, days are local dates as text. */
import type { DomainId, Level, StratumId } from '@/content'

/** A local date: '2026-12-26'. */
export type Day = string
export type ItemKind = 'lesson' | 'topic' | 'experiment' | 'project'
/** Something in the curriculum, as 'lesson:what-is-a-cpu'. Projects of all four hubs share one space of ids. */
export type ItemKey = `${ItemKind}:${string}`

/* ---- The learner (kept) ---- */
export interface UserProfile { name: string; started: number }
export type Pace = 'gentle' | 'steady' | 'steep'
export interface UserPreferences {
  /** How far ahead a recommendation may reach, and how hard questions are chosen. */
  difficulty: Pace
  density: 'comfortable' | 'compact'
  motion: 'system' | 'less'
  contrast: 'normal' | 'more'
  text: 1 | 1.125 | 1.25
  /** Weekdays on which the learner likes to study, 0 is Sunday. Empty: no plan. */
  days: number[]
  /** Minutes on such a day. */
  minutes: number
  revision: { /** Most cards a day. */ most: number; /** Above 1, intervals grow faster. */ pace: number; /** Finishing a lesson adds its cards. */ auto: boolean }
  /** Whether time on a page is recorded. */
  time: boolean
  notify: { revision: boolean; sessions: boolean }
  /** Parts of the front page of My Learning that are hidden, and the order in which the others stand. Parts that are not named follow in the usual order. */
  hidden: string[]
  order: string[]
  /** Paths the learner likes to see first. */
  paths: string[]
}

/* ---- Paths (kept) ---- */
export interface LearningPathItem { id: string; kind: ItemKind; ref: string; /** May be left out without leaving a hole. */ optional?: boolean }
export interface Milestone { id: string; title: string; /** Reached when this item and all before it are done. */ after: string; due?: Day }
export interface PersonalPath {
  id: string
  /** The track or path of the curriculum that it began as. */
  from?: string
  name: string
  about: string
  status: 'active' | 'paused' | 'finished' | 'archived'
  difficulty: Pace
  created: number
  target?: Day
  items: LearningPathItem[]
  milestones: Milestone[]
}
/** A path that comes with the app. */
export interface Track {
  id: string
  name: string
  tone: StratumId
  about: string
  objectives: string[]
  completion: string[]
  modules: { title: string; objective: string; topics: string[] }[]
}

/* ---- Goals and calendar (kept) ---- */
export type Span = 'day' | 'week' | 'month' | 'long'
export type GoalKind = 'lessons' | 'experiments' | 'projects' | 'minutes' | 'revisions' | 'questions' | 'path' | 'skill' | 'steps'
export interface LearningGoal {
  id: string
  title: string
  why: string
  span: Span
  kind: GoalKind
  /** How many. For a path or a skill: 1. For steps: the number of steps. */
  target: number
  /** Counts only what belongs here. */
  domain?: DomainId
  /** A personal path. */
  path?: string
  skill?: string
  steps: { id: string; text: string; done?: number }[]
  /** An entry of the portfolio, for a goal made of steps. */
  project?: string
  from: Day
  until?: Day
  status: 'active' | 'paused' | 'archived'
  created: number
}
export type SessionKind = 'study' | 'revision' | 'assessment' | 'deadline' | 'milestone'
/** Something in the calendar. What really happened is recorded elsewhere. */
export interface LearningSession { id: string; day: Day; /** '18:30' */ at?: string; minutes: number; kind: SessionKind; title: string; /** Page inside the app. */ href?: string; done?: number }

/* ---- Time (kept): seconds with the page in front and somebody at it ---- */
export type TimeRecord = Record<Day, Partial<Record<string, number>>>

/* ---- Revision (kept) ---- */
export type Grade = 'again' | 'hard' | 'good' | 'easy'
export interface RevisionSchedule { due: Day; /** Days until the next time. */ interval: number; ease: number; reps: number; lapses: number }
export interface Review { at: number; grade: Grade; /** Days since the last time. */ after: number; /** Looked at before it was due. Such a look does not use up the daily limit. */ early?: true }
/** `term:adc`, `question:<question id>` and `own:<id>`. The first two hold no text: it stays with the lesson. */
export interface RevisionCard {
  id: string
  topic: string
  /** Only for own cards. */
  front?: string
  back?: string
  created: number
  schedule: RevisionSchedule
  history: Review[]
  /** Saved because it was difficult. */
  hard?: boolean
  paused?: boolean
}

/* ---- Assessment ---- */
export type QuestionForm = 'single' | 'multi' | 'truefalse' | 'blanks' | 'match' | 'order' | 'short' | 'diagram' | 'scenario' | 'trouble' | 'lab'
interface Ask { /** Unique in all of the bank. */ id: string; topic: string; level: Level; prompt: string; /** Why the right answer is right. Shown after every answer. */ why: string; /** Lesson that explains it. */ lesson?: string }
export interface Choice { text: string; why: string; right?: true }
export type BankQuestion = Ask & (
  | { form: 'single' | 'scenario'; answers: Choice[] }
  | { form: 'multi'; answers: Choice[] }
  | { form: 'truefalse'; right: boolean }
  /** `text` has a gap `___` for each entry of `gaps`. An entry lists every spelling that counts. */
  | { form: 'blanks'; text: string; gaps: string[][] }
  | { form: 'match'; pairs: [left: string, right: string][] }
  /** In the right order. */
  | { form: 'order'; items: string[] }
  /** Compared with a model answer by the learner. `must` are ideas that belong in it. */
  | { form: 'short'; model: string; must: string[] }
  | { form: 'diagram'; diagram: import('@/content').Diagram; /** Box to find. */ right: string }
  /** Tests that can be looked at, and then one cause. */
  | { form: 'trouble'; tests: { do: string; shows: string }[]; answers: Choice[] }
  /** Counts when this experiment has been finished on the bench. */
  | { form: 'lab'; experiment: string }
)
export type Given = { form: 'pick'; picks: number[] } | { form: 'flag'; value: boolean } | { form: 'texts'; texts: string[] } | { form: 'places'; places: number[] } | { form: 'judged'; text: string; score: 0 | 0.5 | 1 } | { form: 'node'; node: string } | { form: 'bench' }
export type Sure = 'sure' | 'unsure' | 'guess'
export interface QuestionResponse { question: string; topic: string; lesson?: string; /** 0 to 1. */ score: number; sure: Sure; seconds: number }
export type ScopeKind = 'topic' | 'chapter' | 'domain' | 'path' | 'weak' | 'lesson'
export interface Scope { kind: ScopeKind; ref: string; title: string }
/** One finished assessment (kept). */
export interface AssessmentAttempt { id: string; at: number; scope: Scope; mode: 'practice' | 'timed'; /** Seconds allowed. */ limit?: number; seconds: number; responses: QuestionResponse[] }

/* ---- Skills ---- */
export type SkillLevel = 'none' | 'learning' | 'practising' | 'independent' | 'demonstrated'
export interface Skill { id: string; name: string; group: SkillGroup; about: string; topics: string[]; experiments: string[]; /** What somebody does who can do this alone. */ alone: string }
export type SkillGroup = 'electronics' | 'computers' | 'embedded' | 'networking' | 'security' | 'infrastructure'
/** Something that was really done (kept). Lessons, experiments and assessments are read from their own records. */
export interface SkillEvidence { id: string; skill: string; at: number; /** What was done, without a guide. */ text: string; /** An entry of the portfolio. */ project?: string }

/* ---- Portfolio (kept) ---- */
export type PortfolioField = 'electronics' | 'pcb' | 'embedded' | 'architecture' | 'systems' | 'networking' | 'iot' | 'robotics' | 'hardware-security' | 'cybersecurity' | 'cloud'
export interface PortfolioProject {
  id: string
  name: string
  about: string
  field: PortfolioField
  difficulty: Level
  /** Free words, one after the other. */
  technologies: string[]
  hardware: string[]
  software: string[]
  objectives: string
  notes: string
  challenges: string
  results: string
  /** Ids of pictures. */
  images: string[]
  links: { label: string; url: string }[]
  status: 'idea' | 'building' | 'paused' | 'done'
  created: number
  started?: Day
  finished?: Day
  /** A project of the app. Its completion is kept here, and only here. */
  project?: string
  lessons: string[]
  skills: string[]
}

/* ---- Worked out, never kept ---- */
export type LessonState = 'none' | 'started' | 'done' | 'revise' | 'mastered'
export interface Share { done: number; total: number }
export interface GroupProgress { lessons: Share; experiments: Share; topics: Share; /** Lessons with proof that they stayed. */ mastered: number; /** Recorded minutes. */ minutes: number }
export type DomainProgress = GroupProgress & { id: DomainId }
export type EventKind = 'achievement' | 'lesson' | 'experiment' | 'project' | 'assessment' | 'review' | 'note' | 'skill' | 'topic'
/** One line of the timeline. */
export interface LearningEvent { at: number; kind: EventKind; ref: string; title: string; href: string; domain?: DomainId; detail?: string }
export interface Achievement { id: string; name: string; about: string; /** When it was reached. */ at?: number; now: number; goal: number }
export interface Recommendation { kind: 'lesson' | 'topic' | 'revision' | 'experiment' | 'project'; id: string; title: string; href: string; minutes: number; /** One or two sentences. */ why: string; from: 'path' | 'goal' | 'weak' | 'revision' | 'project' | 'curriculum' | 'prerequisite'; /** Topics the learner may say they know, to go on without them. */ skip?: string[] }
