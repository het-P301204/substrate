import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { Mode } from '@/content'

export type ItemType = 'lesson' | 'domain' | 'concept' | 'device' | 'lab' | 'term' | 'diagram' | 'path'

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
export type ModuleStatus = 'started' | 'done'
export type ThemeChoice = 'dark' | 'light' | 'system'
export interface LessonProgress {
  /** Section to return to. */
  at: string
  seen: string[]
  updated: number
}

interface State {
  theme: ThemeChoice
  sidebarOpen: boolean
  mode: Mode
  bookmarks: Item[]
  notes: Note[]
  history: (Item & { at: number })[]
  modules: Record<string, ModuleStatus>
  lessons: Record<string, LessonProgress>
  answers: Record<string, number>

  setTheme: (theme: ThemeChoice) => void
  toggleSidebar: () => void
  setMode: (mode: Mode) => void
  toggleBookmark: (item: Item) => void
  visit: (item: Item) => void
  clearHistory: () => void
  saveNote: (note: { id?: string; body: string; about?: Item }) => string
  deleteNote: (id: string) => void
  setModule: (id: string, status?: ModuleStatus) => void
  seeSection: (lesson: string, section: string) => void
  answer: (question: string, option: number) => void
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
      modules: {},
      lessons: {},
      answers: {},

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
      setModule: (id, status) =>
        set((s) => {
          const modules = { ...s.modules }
          if (status) modules[id] = status
          else delete modules[id]
          return { modules }
        }),
      seeSection: (lesson, section) =>
        set((s) => {
          const seen = s.lessons[lesson]?.seen ?? []
          return {
            lessons: {
              ...s.lessons,
              [lesson]: { at: section, seen: seen.includes(section) ? seen : [...seen, section], updated: Date.now() },
            },
          }
        }),
      answer: (question, option) => set((s) => ({ answers: { ...s.answers, [question]: option } })),
    }),
    { name: 'substrate', version: 1 },
  ),
)
