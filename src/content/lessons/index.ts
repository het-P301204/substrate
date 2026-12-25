import { domains, lessonsOf, topicsIn } from '@/curriculum'
import type { Block, Lesson, LessonSection, LessonSummary, SectionId } from '../types'
import { inLessons } from '@/visualizations/catalogue'
import { catalogue } from './catalogue'

/** Every lesson has these parts, under these names, in this order. */
export const sectionTitles: Record<SectionId, string> = {
  intro: 'Introduction', simple: 'The simple version', fundamentals: 'The fundamentals', inside: 'How it works inside', visual: 'See it work', deep: 'Going deeper', world: 'In the real world',
  parts: 'Part by part', system: 'How it fits together', security: 'Security and failure', takeaways: 'Key takeaways', check: 'Check yourself', next: 'What’s next',
}
const sectionOrder = Object.keys(sectionTitles) as SectionId[]

/** Written lessons in curriculum order, foundations first. Also the order of Previous and Next. */
export const lessons: LessonSummary[] = domains.flatMap((d) => topicsIn(d.id)).flatMap((t) =>
  lessonsOf(t).flatMap((plan) => {
    const entry = plan.content && catalogue[plan.content]
    return entry ? [{ id: plan.content!, title: plan.title, domain: plan.domain, topic: t.id, minutes: plan.minutes, summary: entry.summary, sections: sectionOrder.filter((id) => !entry.without?.includes(id) && (id !== 'visual' || !!inLessons[plan.content!])) }] : []
  }))
const byId = new Map(lessons.map((l) => [l.id, l]))
export const getLesson = (id: string) => byId.get(id)
export const lessonsIn = (topic: string) => lessons.filter((l) => l.topic === topic)

const files = import.meta.glob<Lesson>(['./*/*.ts'], { import: 'default' })
/** Fetches the text of one lesson. */
export async function loadLesson(id: string): Promise<Lesson | undefined> {
  const summary = byId.get(id)
  return summary && files[`./${summary.domain}/${id}.ts`]?.()
}

/** Turns the body of a lesson into sections to show. The last three are drawn from their own fields, and “See it work” from the visualizations. */
export function sectionsOf(lesson: Lesson): LessonSection[] {
  const text = (id: SectionId): Block[] | undefined => (id === 'visual' ? (inLessons[lesson.id] ? [] : undefined) : id === 'intro' || id === 'takeaways' || id === 'check' || id === 'next' ? [] : lesson[id])
  return sectionOrder.flatMap((id) => { const blocks = text(id); return blocks ? [{ id, title: sectionTitles[id], blocks }] : [] })
}
