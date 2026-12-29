/** Records the time somebody really spends with a page: it is in front, and something was moved, typed or scrolled in the last two minutes. */
import { useEffect } from 'react'
import { useLocation } from 'react-router'
import { getLesson } from '@/content'
import { useLearning } from './store'

const projects = /^\/(?:engineering|systems|networks|security)\/projects\/([a-z0-9-]+)/
/** The key under which the time on a page is kept. */
export function keyOf(path: string): string {
  const m = (p: RegExp) => p.exec(path)?.[1]
  const topic = m(/^\/learn\/[a-z-]+\/([a-z0-9-]+)/); if (topic) return `topic:${topic}`
  const lesson = m(/^\/learn\/([a-z0-9-]+)/); if (lesson && getLesson(lesson)) return `lesson:${lesson}`
  const experiment = m(/^\/lab\/[a-z-]+\/([a-z0-9-]+)/); if (experiment) return experiment === 'bench' ? 'page:lab' : `experiment:${experiment}`
  const project = m(projects); if (project) return `project:${project}`
  const drawing = m(/^\/visualizations\/([a-z0-9-]+)/); if (drawing) return `visualization:${drawing}`
  if (path.startsWith('/learning/revision')) return 'revision:cards'
  if (path.startsWith('/learning/assessments')) return 'assessment:questions'
  return `page:${path.split('/')[1] || 'home'}`
}
const EVERY = 15, QUIET = 120
export function useStudyTime() {
  const { pathname } = useLocation(), on = useLearning((s) => s.preferences.time), spend = useLearning((s) => s.spend)
  useEffect(() => {
    if (!on) return
    let last = Date.now(), mark = Date.now()
    const awake = () => { last = Date.now() }, kinds = ['pointerdown', 'pointermove', 'keydown', 'scroll', 'touchstart'] as const
    // Counts the time since the last mark, but never more than the timer allows: after the computer slept, nothing is added.
    const count = (leaving = false) => { const now = Date.now(), passed = (now - mark) / 1000; mark = now; if ((leaving || document.visibilityState === 'visible') && now - last < QUIET * 1000 && passed >= 1 && passed < EVERY * 2) spend(keyOf(pathname), passed) }
    const turn = () => { if (document.visibilityState === 'visible') { mark = Date.now(); awake() } else count(true) }
    kinds.forEach((k) => addEventListener(k, awake, { passive: true, capture: true })); document.addEventListener('visibilitychange', turn)
    const timer = setInterval(() => count(), EVERY * 1000)
    return () => { count(); clearInterval(timer); kinds.forEach((k) => removeEventListener(k, awake, { capture: true })); document.removeEventListener('visibilitychange', turn) }
  }, [pathname, on, spend])
}
