import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { Mode, SectionId } from '@/content'
import { formerDomains, getDomain } from '@/curriculum/domains'

export type ItemType = 'lesson' | 'domain' | 'topic' | 'device' | 'lab' | 'term' | 'diagram' | 'path' | 'visualization' | 'project' | 'handbook' | 'engineering'

/** Anything that can be bookmarked, noted or remembered. `href` is its identity. */
export interface Item {
  href: string
  title: string
  type: ItemType
}
export interface Note {
  id: string
  body: string
  updated: number
  about?: Item
}
/** A topic you are working on, or already understand. Only the learner sets this. */
export type TopicStatus = 'started' | 'done'
export type ThemeChoice = 'dark' | 'light' | 'system'
export interface LessonProgress {
  /** Section to return to. */
  at: string
  seen: string[]
  updated: number
  /** When the learner finished it. */
  done?: number
}

interface State {
  theme: ThemeChoice
  sidebarOpen: boolean
  mode: Mode
  bookmarks: Item[]
  notes: Note[]
  history: (Item & { at: number })[]
  topics: Record<string, TopicStatus>
  lessons: Record<string, LessonProgress>
  answers: Record<string, number>
  /** What has been ticked on a project page, by project. */
  projects: Record<string, string[]>

  setTheme: (theme: ThemeChoice) => void
  toggleSidebar: () => void
  setMode: (mode: Mode) => void
  toggleBookmark: (item: Item) => void
  visit: (item: Item) => void
  clearHistory: () => void
  saveNote: (note: { id?: string; body: string; about?: Item }) => string
  deleteNote: (id: string) => void
  setTopic: (id: string, status?: TopicStatus) => void
  seeSection: (lesson: string, section: string) => void
  finishLesson: (lesson: string, topic: string, done: boolean) => void
  answer: (question: string, option?: number) => void
  tick: (project: string, item: string, on: boolean) => void
}

/** The note dialog, which the header and any page can open. */
export const useNoting = create<{ open: boolean; show: () => void; hide: () => void }>((set) => ({ open: false, show: () => set({ open: true }), hide: () => set({ open: false }) }))

/** Before the curriculum, progress was kept on fifteen path modules. Each becomes the topic it was mostly about. */
const moduleTopic: Record<string, string> = {
  charge: 'voltage-current-resistance', switch: 'diodes-transistors', waves: 'frequency-wavelength', decisions: 'combinational-circuits', processor: 'fetch-decode-execute',
  microcontroller: 'gpio', 'machine-code': 'source-to-machine-code', kernel: 'kernel-architecture', packets: 'networking-fundamentals', wifi: 'wifi-communication',
  cloud: 'data-centres', trust: 'cryptography-basics', 'connected-sensor': 'iot-power', feedback: 'control-systems', perception: 'computer-vision',
}
type SavedItem = Omit<Item, 'type'> & { type: ItemType | 'concept' }
interface SavedV1 {
  modules?: Record<string, TopicStatus>
  bookmarks?: SavedItem[]
  history?: (SavedItem & { at: number })[]
  notes?: (Omit<Note, 'about'> & { about?: SavedItem })[]
}

/** Points a saved link to a former subject or concept at the domain that now holds it. */
function moveItem<T extends SavedItem>(item: T): T & Item {
  const [, id] = item.href.match(/^\/explore\/([^/?]+)/) ?? []
  const home = id && getDomain(formerDomains[id] ?? id)
  return (home ? { ...item, href: `/explore/${home.id}`, title: home.name, type: 'domain' } : item) as T & Item
}
const oncePerPage = <T extends Item>(items: T[]) => items.filter((item, i) => items.findIndex((x) => x.href === item.href) === i)

export function upgrade({ modules = {}, bookmarks = [], history = [], notes = [], ...rest }: SavedV1) {
  return {
    ...rest,
    topics: Object.fromEntries(Object.entries(modules).flatMap(([id, status]) => (moduleTopic[id] ? [[moduleTopic[id], status]] : []))),
    bookmarks: oncePerPage(bookmarks.map(moveItem)),
    history: oncePerPage(history.map(moveItem)),
    notes: notes.map((n) => ({ ...n, about: n.about && moveItem(n.about) })),
  }
}

/** Until Phase 3 there was one lesson, with section names of its own. */
const formerSections: Record<string, SectionId> = { idea: 'simple', 'see-it': 'fundamentals', parts: 'parts', how: 'inside', everyday: 'world', deep: 'deep', words: 'deep', security: 'security', check: 'check', next: 'next' }
interface SavedV2 { lessons?: Record<string, LessonProgress>; answers?: Record<string, number> }
export const upgradeLessons = <T extends SavedV2>({ lessons = {}, ...rest }: T) => ({
  ...rest,
  lessons: Object.fromEntries(Object.entries(lessons).map(([id, l]) => [id, { ...l, at: formerSections[l.at] ?? 'intro', seen: [...new Set(l.seen.flatMap((x) => formerSections[x] ?? []))] }])),
  // The questions were rewritten, so old answers no longer match them.
  answers: {},
})

/** Phase 4 put visualizations into lessons that may have been read before. A lesson that was read to the end stays read. */
const always: SectionId[] = ['intro', 'simple', 'fundamentals', 'inside', 'deep', 'world', 'system', 'takeaways', 'check', 'next']
export const upgradeVisuals = <T extends SavedV2>({ lessons = {}, ...rest }: T) => ({ ...rest, lessons: Object.fromEntries(Object.entries(lessons).map(([id, l]) => [id, always.every((x) => l.seen.includes(x)) && !l.seen.includes('visual') ? { ...l, seen: [...l.seen, 'visual'] } : l])) })

export const useStore = create<State>()(
  persist(
    (set) => ({
      theme: 'dark',
      sidebarOpen: true,
      mode: 'simple',
      bookmarks: [],
      notes: [],
      history: [],
      topics: {},
      lessons: {},
      answers: {},
      projects: {},

      setTheme: (theme) => set({ theme }),
      toggleSidebar: () => set((s) => ({ sidebarOpen: !s.sidebarOpen })),
      setMode: (mode) => set({ mode }),
      toggleBookmark: (item) =>
        set((s) => ({
          bookmarks: s.bookmarks.some((b) => b.href === item.href)
            ? s.bookmarks.filter((b) => b.href !== item.href)
            : [item, ...s.bookmarks],
        })),
      visit: (item) =>
        set((s) => ({
          history: [{ ...item, at: Date.now() }, ...s.history.filter((h) => h.href !== item.href)].slice(0, 60),
        })),
      clearHistory: () => set({ history: [] }),
      saveNote: ({ id = crypto.randomUUID(), body, about }) => {
        set((s) => {
          const existing = s.notes.find((n) => n.id === id)
          const note: Note = { id, body, updated: Date.now(), about: about ?? existing?.about }
          return { notes: [note, ...s.notes.filter((n) => n.id !== id)] }
        })
        return id
      },
      deleteNote: (id) => set((s) => ({ notes: s.notes.filter((n) => n.id !== id) })),
      setTopic: (id, status) =>
        set((s) => {
          const topics = { ...s.topics }
          if (status) topics[id] = status
          else delete topics[id]
          return { topics }
        }),
      seeSection: (lesson, section) =>
        set((s) => {
          const seen = s.lessons[lesson]?.seen ?? []
          return {
            lessons: {
              ...s.lessons,
              [lesson]: { ...s.lessons[lesson], at: section, seen: seen.includes(section) ? seen : [...seen, section], updated: Date.now() },
            },
          }
        }),
      finishLesson: (lesson, topic, done) =>
        set((s) => ({
          lessons: { ...s.lessons, [lesson]: { ...(s.lessons[lesson] ?? { at: 'next', seen: [] }), updated: Date.now(), done: done ? Date.now() : undefined } },
          // One finished lesson starts a topic. Only the learner can say that a topic is understood.
          topics: done && !s.topics[topic] ? { ...s.topics, [topic]: 'started' } : s.topics,
        })),
      answer: (question, option) =>
        set((s) => {
          const answers = { ...s.answers }
          if (option === undefined) delete answers[question]
          else answers[question] = option
          return { answers }
        }),
      tick: (project, item, on) => set((s) => { const others = (s.projects[project] ?? []).filter((x) => x !== item); return { projects: { ...s.projects, [project]: on ? [...others, item] : others } } }),
    }),
    { name: 'substrate', version: 4, migrate: (saved, version) => {
      const topics = version < 2 ? upgrade(saved as SavedV1) : saved
      return upgradeVisuals((version < 3 ? upgradeLessons(topics as SavedV2) : topics) as SavedV2) as unknown as State
    } },
  ),
)
