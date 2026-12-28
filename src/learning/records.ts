import { useMemo } from 'react'
import { useLab } from '@/labs/persistence/store'
import { useStore } from '@/lib/store'
import type { Records } from './progress'
import { useLearning } from './store'

/** Everything the learner has done, from its three homes. Every page of “My learning” reads this. */
export function useRecords(): Records {
  const learning = useLearning(), runs = useLab((s) => s.runs)
  const lessons = useStore((s) => s.lessons), topics = useStore((s) => s.topics), ticks = useStore((s) => s.projects), notes = useStore((s) => s.notes)
  return useMemo(() => ({ ...learning, lessons, topics, ticks, notes, runs }), [learning, lessons, topics, ticks, notes, runs])
}
export const recordsNow = (): Records => { const s = useStore.getState(); return { ...useLearning.getState(), lessons: s.lessons, topics: s.topics, ticks: s.projects, notes: s.notes, runs: useLab.getState().runs } }
