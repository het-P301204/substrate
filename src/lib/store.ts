import { create } from 'zustand'
import { createJSONStorage, persist } from 'zustand/middleware'
import { mainStorage } from '@/labs/persistence/storage'
import { isObject, readPlain } from '@/learning/read'
import type { Mode, SectionId } from '@/content'
import { toast } from '@/components/ui/blocks'
import { formerDomains, getDomain } from '@/curriculum/domains'
import { moved } from './moved'

export type ItemType = 'lesson' | 'domain' | 'topic' | 'device' | 'lab' | 'term' | 'diagram' | 'path' | 'visualization' | 'project' | 'handbook' | 'engineering' | 'experiment' | 'note' | 'learning'

/** Anything that can be bookmarked, noted or remembered. `href` is its identity. */
export interface Item {
  href: string
  title: string
  type: ItemType
}
export type NoteKind = 'quick' | 'explanation' | 'formula' | 'code' | 'research' | 'troubleshooting' | 'project' | 'revision'
export interface Note {
  id: string
  /** Empty: the first line of the text stands for it. */
  title: string
  kind: NoteKind
  body: string
  created: number
  updated: number
  /** The page it was written on. */
  about?: Item
  /** More pages, projects and other notes that it is connected to. */
  links: Item[]
  /** Folders are written as 'Work/Boards'. Empty: none. */
  folder: string
  tags: string[]
  pinned?: boolean
  /** Ids of pictures in `src/learning/images.ts`. */
  images: string[]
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
  /** Changes the parts that are given, or makes a new note. */
  saveNote: (note: Partial<Omit<Note, 'created' | 'updated'>>) => string
  deleteNote: (id: string) => void
  setTopic: (id: string, status?: TopicStatus) => void
  seeSection: (lesson: string, section: string) => void
  finishLesson: (lesson: string, topic: string, done: boolean) => void
  /** Forgets how far a lesson was read, and its answers. Assessments, cards and notes stay. */
  resetLesson: (lesson: string) => void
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
  notes?: (Pick<Note, 'id' | 'body' | 'updated'> & { about?: SavedItem })[]
}

/** Points a saved link to a former subject or concept at the domain that now holds it. */
function moveItem<T extends SavedItem>(item: T): T & Item {
  const [, id] = item.href.match(/^\/explore\/([^/?]+)/) ?? []
  const home = id && getDomain(formerDomains[id] ?? id)
  return (home ? { ...item, href: `/learn/${home.id}`, title: home.name, type: 'domain' } : item) as T & Item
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
/** A damaged record must not take the others down. */
const seenIn = (l?: LessonProgress) => (Array.isArray(l?.seen) ? l.seen : [])
export const upgradeLessons = <T extends SavedV2>({ lessons = {}, ...rest }: T) => ({
  ...rest,
  lessons: Object.fromEntries(Object.entries(lessons).map(([id, l]) => [id, { ...l, at: formerSections[l?.at] ?? 'intro', seen: [...new Set(seenIn(l).flatMap((x) => formerSections[x] ?? []))] }])),
  // The questions were rewritten, so old answers no longer match them.
  answers: {},
})

/** Phase 4 put visualizations into lessons that may have been read before. A lesson that was read to the end stays read. */
const always: SectionId[] = ['intro', 'simple', 'fundamentals', 'inside', 'deep', 'world', 'system', 'takeaways', 'check', 'next']
export const upgradeVisuals = <T extends SavedV2>({ lessons = {}, ...rest }: T) => ({ ...rest, lessons: Object.fromEntries(Object.entries(lessons).map(([id, l]) => [id, always.every((x) => seenIn(l).includes(x)) && !seenIn(l).includes('visual') ? { ...l, seen: [...seenIn(l), 'visual'] } : l])) })

/** Phase 11 gave notes a kind, folders, tags and links. Older notes keep their text and their page. */
const emptyNote: Omit<Note, 'id' | 'created' | 'updated'> = { title: '', kind: 'quick', body: '', links: [], folder: '', tags: [], images: [] }
export const upgradeNotes = <T extends { notes?: Partial<Note>[] }>({ notes = [], ...rest }: T) => ({ ...rest, notes: (Array.isArray(notes) ? notes : []).filter((n) => isObject(n) && typeof n.body === 'string').map((n) => ({ ...emptyNote, created: n.updated ?? 0, ...n }) as Note) })

/** Version 2.1 gave every page one home, and some a new address. What was saved, visited or noted under the old one is found under the new one. */
const follow = <T,>(x: T): T => (isObject(x) && typeof x.href === 'string' ? { ...x, href: moved(x.href) } : x)
export const upgradePlaces = <T extends object>(all: T): T => {
  const { bookmarks, history, notes } = all as { bookmarks?: unknown; history?: unknown; notes?: unknown }, each = (list: unknown) => (Array.isArray(list) ? list.map(follow) : list)
  return { ...all, bookmarks: each(bookmarks), history: each(history), notes: Array.isArray(notes) ? notes.map((n) => (isObject(n) ? { ...n, about: follow(n.about), links: each(n.links) } : n)) : notes }
}

/** Text that could not be read any more. The page “Your data” gives it out as a file. */
export const DAMAGED = 'substrate-damaged'
function keepDamaged() {
  try {
    const raw = localStorage.getItem('substrate'); if (!raw) return
    const before = localStorage.getItem(DAMAGED); if (before !== raw) localStorage.setItem(before === null ? DAMAGED : `${DAMAGED}-${Date.now()}`, raw)
    toast('Your earlier progress could not be read. It is kept as it was, under “Your data”.')
  } catch { /* A browser that gives no access has nothing to lose here. */ }
}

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
      saveNote: ({ id = crypto.randomUUID(), ...change }) => {
        set((s) => {
          const now = Date.now(), note: Note = { ...emptyNote, created: now, ...s.notes.find((n) => n.id === id), ...change, id, updated: now }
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
      resetLesson: (lesson) => set((s) => { const lessons = { ...s.lessons }; delete lessons[lesson]; return { lessons, answers: Object.fromEntries(Object.entries(s.answers).filter(([k]) => !k.startsWith(`${lesson}.`))) } }),
      answer: (question, option) =>
        set((s) => {
          const answers = { ...s.answers }
          if (option === undefined) delete answers[question]
          else answers[question] = option
          return { answers }
        }),
      tick: (project, item, on) => set((s) => { const others = (s.projects[project] ?? []).filter((x) => x !== item); return { projects: { ...s.projects, [project]: on ? [...others, item] : others } } }),
    }),
    { name: 'substrate', version: 7, storage: createJSONStorage(() => mainStorage), migrate: (saved, version) => {
      const topics = version < 2 ? upgrade(saved as SavedV1) : saved
      // Version 7: five places in a sidebar with words, for everybody. Whoever likes the narrow one folds it again.
      if (isObject(saved)) saved.sidebarOpen = true
      return upgradePlaces(upgradeNotes(upgradeVisuals((version < 3 ? upgradeLessons(topics as SavedV2) : topics) as SavedV2) as { notes?: Partial<Note>[] })) as unknown as State
    },
    merge: (saved, now) => (isObject(saved) ? { ...now, ...readPlain(saved), sidebarOpen: saved.sidebarOpen !== false } : now),
    // Nothing could be read at all. The app begins empty, and what was there is kept under another name before anything is written over it.
    onRehydrateStorage: () => (_, error) => { if (error) keepDamaged() } },
  ),
)
