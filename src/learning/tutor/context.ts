/** What a model gets to read besides the question. Kept small, and only from the app itself. */
import { getLesson, getTopic, lessonsIn, loadLesson, sectionTitles, topicHref, unlocks, type LessonSummary, type Topic } from '@/content'
import { searchIndex } from '@/lib/search'
import { loadProject } from '@/engineering/projects'
import { loadExperiment } from '@/labs/experiments'
import { loadNetworkProject } from '@/networks/projects'
import { loadSecurityProject } from '@/security/projects'
import { loadSystemProject } from '@/systems/projects'
import { experimentsWith, getBuiltIn, itemOf, projectsWith } from '../catalogue'
import { lessonStates, weakTopics, type Records } from '../progress'
import { skillLevels, skillLevelsNow, skills } from '../skills'
import { isPage } from './links'
import type { TutorMode } from './modes'
import { bare, connections, find, passageHref, passagesOf, rankLessons, type Passage } from './passages'

export interface About { href: string; title: string; lesson?: LessonSummary; topic?: Topic; /** A project or an experiment of the app. */ work?: { kind: 'project' | 'experiment'; id: string; lab?: string }; detail: string }
/** `?about=/learn/ipv6`, a topic, or any other page of the app. */
export function aboutOf(href: string | null): About | undefined {
  if (!href || !isPage(href)) return
  const path = href.split(/[?#]/)[0], l = /^\/learn\/([^/]+)$/.exec(path), lesson = l ? getLesson(l[1]) : undefined
  if (lesson) return { href: path, title: lesson.title, lesson, topic: getTopic(lesson.topic), detail: lesson.summary }
  const t = /^\/explore\/[^/]+\/([^/]+)$/.exec(path), topic = t ? getTopic(t[1]) : undefined
  if (topic) return { href: path, title: topic.name, topic, detail: topic.summary }
  const e = searchIndex.find((x) => x.href.split(/[?#]/)[0] === path); if (!e) return
  const x = /^\/lab\/([^/]+)\/([^/]+)$/.exec(path), p = /\/projects\/([^/]+)$/.exec(path), lab = x ? itemOf('experiment', x[2]) : undefined, built = p ? itemOf('project', p[1]) : undefined, first = lab ?? built
  return { href: path, title: first?.title ?? e.title, topic: first && getTopic(first.topics[0]), detail: first?.about ?? e.detail, ...(lab ? { work: { kind: 'experiment' as const, id: lab.ref, lab: x![1] } } : built ? { work: { kind: 'project' as const, id: built.ref } } : {}) }
}

export const MOST = 24000
/** Whole paragraphs, the parts that suit the mode first, given back in the order of the lesson. */
export function excerpt(all: Passage[], mode: Pick<TutorMode, 'sections' | 'text'>, most = MOST): string {
  const fits = all.map((p, i) => ({ p, i })).filter(({ p }) => !p.in || p.in === mode.text), at = (p: Passage) => { const n = mode.sections.indexOf(p.section); return n < 0 ? 99 : n }
  let room = most
  const taken = [...fits].sort((a, b) => at(a.p) - at(b.p) || a.i - b.i).filter(({ p }) => { if (p.text.length > room) return false; room -= p.text.length + 2; return true }).sort((a, b) => a.i - b.i)
  let last = ''
  return taken.map(({ p }) => { const head = p.section === last ? '' : `### ${sectionTitles[p.section]}\n`; last = p.section; return head + p.text }).join('\n\n')
}
/** The text of a project or an experiment, so that help can begin from what should happen. */
export async function workText({ kind, id, lab }: NonNullable<About['work']>, most = MOST): Promise<string> {
  const parts: string[] = [], add = (title: string, l: (string | undefined)[]) => { const all = l.filter(Boolean); if (all.length) parts.push(`### ${title}\n${all.join('\n')}`) }, code = (c: { title: string; language: string; code: string }) => `${c.title}:\n\`\`\`${c.language}\n${c.code.length > 5000 ? `${c.code.slice(0, 5000)}\n(cut here)` : c.code}\n\`\`\``, tests = (l: { do: string; expect: string }[]) => l.map((t) => `- ${t.do} Expected: ${t.expect}`)
  if (kind === 'experiment') {
    const e = await loadExperiment(lab ?? '', id); if (!e) return ''
    add('What it is about', [e.intro, ...e.background]); add('Steps', e.steps.map((x, i) => `${i + 1}. ${x.text}${x.hint ? ` Hint: ${x.hint}` : ''}`)); add('Why it happens', e.explanation.map((x) => (typeof x === 'string' ? x : `$${x.tex}$`))); add('What the bench leaves out', [e.simplified])
  } else {
    const hub = getBuiltIn(id)?.hub
    if (hub === 'hardware') { const p = await loadProject(id); if (p) { add('Goal', [p.objective, p.safety && `Safety: ${p.safety}`]); add('Requirements', p.requirements.map((x) => `- ${x}`)); add('Common faults', p.debugging.map((d) => `- ${d.symptom}: ${d.check}`)); add('Tests', tests(p.tests)); add('Connections', p.pins.map((x) => `- ${x.pin} to ${x.to}. ${x.note}`)); add('Circuit', [...p.circuit, ...connections(p.diagram).map((x) => `- ${x}`)]); add('Assembly', p.assembly.map((x, i) => `${i + 1}. ${x}`)); add('Program', p.code.map(code)) } }
    else { const p = await (hub === 'systems' ? loadSystemProject : hub === 'networks' ? loadNetworkProject : loadSecurityProject)(id); if (p) { add('Goal', [p.objective, p.safety && `Safety: ${p.safety}`]); if ('requirements' in p) add('Requirements', (p.requirements as string[]).map((x) => `- ${x}`)); add('Before you start', p.setup.map((x) => `- ${x}`)); add('Tests', tests(p.tests)); add('Result', [p.result]); add('Steps', p.steps.map((x, i) => `${i + 1}. ${x.title}: ${x.text}${x.code ? `\n${code(x.code)}` : ''}${x.output ? `\nExample of what appears:\n\`\`\`text\n${x.output.slice(0, 1500)}\n\`\`\`` : ''}`)); add('Why it works', p.explanation) } }
  }
  let room = most; return bare(parts.map((x) => { const t = x.length > room ? `${x.slice(0, Math.max(0, room))}\n(cut here)` : x; if (room <= 0) return ''; room -= t.length; return t }).filter(Boolean).join('\n\n'))
}
const link = (href: string, title: string) => `- [${title}](${href})`
/** Pages around a topic: what it needs, what it opens, and where it is practised. */
export function pagesAround(t: Topic): string[] {
  const one = (x: Topic) => { const l = lessonsIn(x.id)[0]; return l ? link(`/learn/${l.id}`, l.title) : link(topicHref(x), x.name) }
  return [...new Set([...lessonsIn(t.id).map((l) => link(`/learn/${l.id}`, l.title)), ...t.prerequisites.map((p) => one(getTopic(p.topic)!)), ...unlocks(t.id).slice(0, 4).map(one), ...experimentsWith(t.id).slice(0, 4).map((e) => link(itemOf('experiment', e.id)!.href, `Experiment: ${e.title}`)), ...projectsWith(t.id).slice(0, 4).map((p) => link(p.href, `Project: ${p.title}`))])]
}
/** The fixed part of a conversation about one page. It does not change from message to message, so a provider can keep it ready. */
export async function contextFor(about: About | undefined, mode: TutorMode): Promise<string> {
  if (!about) return ''
  const full = about.lesson && await loadLesson(about.lesson.id), t = about.topic
  const work = about.work && await workText(about.work)
  const text = work ? work : full ? excerpt(passagesOf(full, about.title), mode) : [about.detail, t && `Practical use: ${t.application}`, t && `Security: ${t.security}`].filter(Boolean).join('\n')
  const needs = t?.prerequisites.map((p) => `- ${getTopic(p.topic)!.name}: ${p.why}`) ?? []
  return [`The learner ${about.work ? 'is working on the ' + about.work.kind : 'is reading'} “${about.title}” (${about.href}).`, `<material>\n${text}\n</material>`, needs.length ? `It builds on:\n${needs.join('\n')}` : '', t ? `Pages of the app:\n${pagesAround(t).join('\n')}` : ''].filter(Boolean).join('\n\n')
}
/** Titles and counts only. No name, no notes, no answers, and no titles that the learner wrote. */
export function progressSummary(r: Records): string {
  const states = lessonStates(r), of = (...s: string[]) => [...states].filter(([, x]) => s.includes(x)).map(([id]) => getLesson(id)!), done = of('done', 'mastered', 'revise').sort((a, b) => r.lessons[b.id].done! - r.lessons[a.id].done!), names = (l: LessonSummary[]) => l.slice(0, 12).map((x) => x.title).join('; ')
  const levels = skillLevelsNow(r), able = skills.filter((s) => levels.get(s.id) !== 'none').map((s) => `${s.name} (${skillLevels[levels.get(s.id)!].name.toLowerCase()})`), weak = weakTopics(r).slice(0, 8).map((t) => getTopic(t)!.name)
  return [`Lessons finished: ${done.length}${done.length ? `, most recently ${names(done)}` : ''}.`, of('started').length ? `Begun: ${names(of('started'))}.` : '', weak.length ? `Weak in assessments or revision: ${weak.join(', ')}.` : '', able.length ? `Skills: ${able.join(', ')}.` : ''].filter(Boolean).join('\n')
}
/** The question with the places that were found for it. Kept as it was sent, so that the conversation stays the same from turn to turn. Nothing personal is in it. */
export async function turnFor(question: string, o: { about?: About; mode: TutorMode }): Promise<string> {
  const parts = [question]
  if (!o.about?.lesson && !o.about?.work) {
    const f = await find(question, { sections: o.mode.sections, text: o.mode.text, most: 6, topic: o.about?.topic?.id })
    const pages = [...new Set([...f.lessons.map((l) => link(`/learn/${l.id}`, l.title)), ...f.topics.map((t) => link(topicHref(t), t.name))])]
    if (f.passages.length) parts.push(`<material>\n${f.passages.map((p) => `From [${p.title}](${passageHref(p)}):\n${p.text}`).join('\n\n')}\n</material>`)
    if (pages.length) parts.push(`Pages of the app:\n${pages.join('\n')}`)
  }
  return parts.join('\n\n')
}
/** Lessons to read next to an answer. Chosen by the app, not by the model. */
export function relatedLessons(question: string, about?: About, most = 3): LessonSummary[] {
  const ranked = rankLessons(question), top = ranked[0]?.score ?? 0
  return [...new Set([...(about?.lesson ? [about.lesson] : about?.topic ? lessonsIn(about.topic.id) : []), ...ranked.filter((x) => x.score >= top * 0.5).map((x) => x.of)])].slice(0, most)
}
