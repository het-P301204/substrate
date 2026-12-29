import { BookOpen, Compass, FlaskConical, GraduationCap, House, type LucideIcon } from 'lucide-react'

export interface Way { to: string; label: string; about: string; /** Pages that share this place. They stand as tabs at its top. */ tabs?: { to: string; label: string }[] }
export interface Place { id: PlaceId; to: string; label: string; /** What one does there, in a few words. */ verb: string; icon: LucideIcon; ways: Way[] }
export type PlaceId = 'home' | 'learn' | 'explore' | 'labs' | 'mine'

/** Five places and what lies in each. The sidebar, the bar of a phone, the breadcrumbs, the doors on each front page and the groups of the search all read this list. */
export const places: Place[] = [
  { id: 'home', to: '/', label: 'Home', verb: 'Pick up where you left off', icon: House, ways: [] },
  {
    id: 'learn', to: '/learn', label: 'Learn', verb: 'Study step by step', icon: BookOpen, ways: [
      { to: '/paths', label: 'Learning paths', about: 'Follow one question through several subjects, in an order that works' },
      { to: '/fields', label: 'Engineering fields', about: 'Hardware, computers, networks and security, as a profession sees them' },
      { to: '/learn/lessons', label: 'All lessons', about: 'Every lesson and topic, to filter by level, time and what you know' },
      { to: '/reference', label: 'Reference', about: 'Glossary, handbook, protocols, tools and tables to look things up' },
      { to: '/learn/tutor', label: 'Tutor', about: 'Ask a question, and get an answer from the lessons' },
    ],
  },
  {
    id: 'explore', to: '/explore', label: 'Explore', verb: 'See how things work', icon: Compass, ways: [
      { to: '/how-things-work', label: 'Devices', about: 'Phones, routers, cars and more, taken apart' },
      { to: '/how-things-work/scenarios', label: 'Everyday stories', about: 'One action, followed through every machine it touches' },
      { to: '/how-things-work/case-studies', label: 'Real products', about: 'What is known about them, and how' },
      { to: '/visualizations', label: 'Visualizations', about: 'Moving drawings of ideas, with controls' },
      { to: '/atlas', label: 'Technology atlas', about: 'A map of what depends on what' },
    ],
  },
  {
    id: 'labs', to: '/lab', label: 'Labs', verb: 'Try it yourself', icon: FlaskConical, ways: [
      { to: '/lab/experiments', label: 'Experiments', about: 'Every experiment, with steps, by laboratory and difficulty' },
      { to: '/lab/workspaces', label: 'Workspaces', about: 'Tools and cases to work on: alarms, faults, addresses, risks' },
      { to: '/projects', label: 'Projects', about: 'Things to build for real, with a guide' },
    ],
  },
  {
    id: 'mine', to: '/learning', label: 'My Learning', verb: 'See and plan your own work', icon: GraduationCap, ways: [
      { to: '/learning/paths', label: 'My paths', about: 'What you follow, step by step' },
      { to: '/learning/revision', label: 'Revision', about: 'Cards that come back in time, and questions to test yourself', tabs: [{ to: '/learning/revision', label: 'Cards' }, { to: '/learning/assessments', label: 'Assessments' }] },
      { to: '/learning/notes', label: 'Notes and saved', about: 'What you wrote, what you kept, and where you have been', tabs: [{ to: '/learning/notes', label: 'Notes' }, { to: '/learning/saved', label: 'Saved' }, { to: '/learning/history', label: 'Recently visited' }] },
      { to: '/learning/goals', label: 'Goals and calendar', about: 'What you want to reach, and when', tabs: [{ to: '/learning/goals', label: 'Goals' }, { to: '/learning/calendar', label: 'Calendar' }] },
      { to: '/learning/analytics', label: 'Progress', about: 'Time, skills, topics, achievements and your knowledge graph', tabs: [{ to: '/learning/analytics', label: 'Statistics' }, { to: '/learning/skills', label: 'Skills' }, { to: '/learning/topics', label: 'Topics' }, { to: '/learning/map', label: 'Knowledge graph' }, { to: '/learning/achievements', label: 'Achievements' }] },
      { to: '/learning/portfolio', label: 'My projects', about: 'What you built, with pictures and proof' },
    ],
  },
]
export const place = (id: PlaceId) => places.find((p) => p.id === id)!

/** Every address has one home. The first line that fits decides, so the narrow ones stand first. */
const homes: [at: RegExp, place: PlaceId, way?: string][] = [
  [/^\/$/, 'home'],
  [/^\/paths/, 'learn', '/paths'],
  [/^\/learn\/lessons/, 'learn', '/learn/lessons'],
  [/^\/learn\/tutor/, 'learn', '/learn/tutor'],
  [/^\/(fields|(engineering|systems|networks|security)(\/areas\/.*)?$|engineering\/lifecycle|security\/cases)/, 'learn', '/fields'],
  [/^\/(reference|engineering\/(handbook|references)|systems\/(tables|tools|references)|networks\/(protocols|tables|tools|references)|security\/(tables|toolkit|flaws|references))/, 'learn', '/reference'],
  [/^\/learn(\/|$)/, 'learn'],
  [/^\/how-things-work\/scenarios/, 'explore', '/how-things-work/scenarios'],
  [/^\/how-things-work\/case-studies/, 'explore', '/how-things-work/case-studies'],
  [/^\/how-things-work/, 'explore', '/how-things-work'],
  [/^\/visualizations/, 'explore', '/visualizations'],
  [/^\/atlas/, 'explore', '/atlas'],
  [/^\/explore/, 'explore'],
  [/^\/(projects|(engineering|systems|networks|security)\/projects)/, 'labs', '/projects'],
  [/^\/lab\/experiments/, 'labs', '/lab/experiments'],
  [/^\/(lab\/(workspaces|logic|circuit|signal|cpu|packet|motherboard)$|engineering\/design|networks\/(calculator|troubleshoot)|security\/(soc|threat-model|risk|crypto))/, 'labs', '/lab/workspaces'],
  [/^\/lab(\/|$)/, 'labs'],
  [/^\/learning\/(paths|tracks)/, 'mine', '/learning/paths'],
  [/^\/learning\/(revision|assessments)/, 'mine', '/learning/revision'],
  [/^\/learning\/(notes|saved|history)/, 'mine', '/learning/notes'],
  [/^\/learning\/(goals|calendar)/, 'mine', '/learning/goals'],
  [/^\/learning\/(analytics|reports|skills|topics|map|achievements)/, 'mine', '/learning/analytics'],
  [/^\/learning\/portfolio/, 'mine', '/learning/portfolio'],
  [/^\/learning(\/|$)/, 'mine'],
]
export interface Crumb { label: string; to?: string }

/** Where a page lives: its place, and the way inside it. Settings, the search and the page about the app belong to none. */
export function homeOf(pathname: string): { place?: Place; way?: Way; tab?: { to: string; label: string } } {
  const [, id, to] = homes.find(([at]) => at.test(pathname)) ?? []
  if (!id) return {}
  const p = place(id), way = p.ways.find((w) => w.to === to)
  return { place: p, way, tab: way?.tabs?.find((t) => pathname === t.to || pathname.startsWith(`${t.to}/`)) }
}
/** The way from Home down to a page. `own` is what the page adds below its place in the list, and is empty for a page of the list itself. */
export function trail(pathname: string, own: Crumb[]): Crumb[] {
  const { place: p, way, tab } = homeOf(pathname), home = { label: 'Home', to: '/' }
  if (p?.id === 'home') return [home]
  const all: Crumb[] = [home, ...(p ? [{ label: p.label, to: p.to }] : []), ...(way ? [{ label: way.label, to: way.to }] : []), ...(tab && tab.to !== way?.to ? [{ label: tab.label, to: tab.to }] : []), ...own]
  return all
}
