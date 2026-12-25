import type { DomainId, LessonPlan, Subject, Topic } from '../types'
import computerArchitecture from './computer-architecture'
import digitalLogic from './digital-logic'
import electronics from './electronics'
import embedded from './embedded'
import emerging from './emerging'
import infrastructure from './infrastructure'
import iot from './iot'
import networking from './networking'
import operatingSystems from './operating-systems'
import robotics from './robotics'
import security from './security'
import wireless from './wireless'

export const subjects: Subject[] = [
  ...electronics, ...digitalLogic, ...computerArchitecture, ...embedded, ...operatingSystems, ...networking,
  ...iot, ...robotics, ...wireless, ...security, ...infrastructure, ...emerging,
]
export const topics: Topic[] = subjects.flatMap((s) => s.chapters.flatMap((c) => c.topics))
export const lessonPlans: LessonPlan[] = topics.flatMap((t) => t.subtopics.flatMap((s) => s.lessons))

const subjectById = new Map(subjects.map((s) => [s.id, s]))
const topicById = new Map(topics.map((t) => [t.id, t]))
export const getSubject = (id: string) => subjectById.get(id)
export const getTopic = (id: string) => topicById.get(id)
/** For ids that come from the curriculum itself. */
export const topic = (id: string) => topicById.get(id)!

export const subjectsIn = (domain: DomainId) => subjects.filter((s) => s.domain === domain)
export const topicsIn = (domain: DomainId) => topics.filter((t) => t.domain === domain)
export const topicsOf = (subject: Subject) => subject.chapters.flatMap((c) => c.topics)
export const lessonsOf = (t: Topic) => t.subtopics.flatMap((s) => s.lessons)
export const topicHref = (t: Topic) => `/explore/${t.domain}/${t.id}`
export const availableIn = (t: Topic) => lessonsOf(t).filter((l) => l.status === 'available')
export const topicOfLesson = (contentId: string) => topics.find((t) => lessonsOf(t).some((l) => l.content === contentId))

// A topic's first lesson follows the last lesson of every topic it builds on.
for (const t of topics)
  lessonsOf(t)[0].prerequisites = t.prerequisites.map((p) => lessonsOf(topic(p.topic)).at(-1)!.id)
