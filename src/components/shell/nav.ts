import { BookOpen, Boxes, Compass, FlaskConical, GraduationCap, House, Layers3, type LucideIcon } from 'lucide-react'

export interface Way { to: string; label: string; about: string }
export interface Place { id: string; to: string; label: string; /** Fits under an icon. */ short: string; icon: LucideIcon; ways: Way[] }

/** Seven places. What lies inside each opens beside it, so nothing has to be learned by heart and nothing crowds the page. */
export const places: Place[] = [
  { id: 'home', to: '/', label: 'Home', short: 'Home', icon: House, ways: [] },
  {
    id: 'learn', to: '/learning', label: 'My learning', short: 'Learn', icon: GraduationCap, ways: [
      { to: '/learning/paths', label: 'Your paths', about: 'What you follow, in your order' },
      { to: '/learning/revision', label: 'Revision', about: 'Cards that come back in time' },
      { to: '/learning/assessments', label: 'Assessments', about: 'Questions, with or without a clock' },
      { to: '/learning/notes', label: 'Notes', about: 'What you wrote down' },
      { to: '/learning/goals', label: 'Goals', about: 'Counted from what you do' },
      { to: '/learning/calendar', label: 'Calendar', about: 'Sessions and dates' },
      { to: '/learning/map', label: 'Knowledge graph', about: 'Every topic and what it needs' },
      { to: '/learning/skills', label: 'Skills', about: 'Each with its proof' },
      { to: '/learning/portfolio', label: 'Portfolio', about: 'What you built' },
      { to: '/learning/analytics', label: 'Analytics', about: 'Time, progress and memory' },
      { to: '/learning/tutor', label: 'Tutor', about: 'Ask about a lesson' },
    ],
  },
  {
    id: 'explore', to: '/explore', label: 'Explore', short: 'Explore', icon: Compass, ways: [
      { to: '/paths', label: 'Learning paths', about: 'Eighteen ways through' },
      { to: '/visualizations', label: 'Visualizations', about: 'Drawings that calculate' },
      { to: '/atlas', label: 'Technology atlas', about: 'How everything is connected' },
      { to: '/explore#topics', label: 'All topics', about: 'Find one by level and time' },
    ],
  },
  {
    id: 'devices', to: '/how-things-work', label: 'How things work', short: 'Devices', icon: Boxes, ways: [
      { to: '/how-things-work#devices', label: 'Devices', about: 'Thirty-three, taken apart' },
      { to: '/how-things-work#scenarios', label: 'Stories', about: 'One event across many devices' },
      { to: '/how-things-work#case-studies', label: 'Real products', about: 'What is known, and how' },
      { to: '/how-things-work/compare', label: 'Compare', about: 'Any two, side by side' },
    ],
  },
  {
    id: 'fields', to: '/explore#fields', label: 'Engineering fields', short: 'Fields', icon: Layers3, ways: [
      { to: '/engineering', label: 'Hardware engineering', about: 'From an idea to a working device' },
      { to: '/systems', label: 'Computers and systems', about: 'From a gate to an application' },
      { to: '/networks', label: 'Networks and internet', about: 'From a cable to the cloud' },
      { to: '/security', label: 'Security', about: 'From silicon to a whole company' },
    ],
  },
  {
    id: 'lab', to: '/lab', label: 'Engineering Lab', short: 'Lab', icon: FlaskConical, ways: [
      { to: '/lab#experiments', label: 'All experiments', about: 'By laboratory and difficulty' },
      { to: '/projects', label: 'Projects', about: 'Things to build for real' },
      { to: '/security/soc', label: 'Watch room', about: 'Nine alarms to investigate' },
      { to: '/networks/troubleshoot', label: 'Find the fault', about: 'Nine calls for help' },
    ],
  },
  {
    id: 'library', to: '/library/saved', label: 'Library', short: 'Library', icon: BookOpen, ways: [
      { to: '/library/saved', label: 'Saved', about: 'What you want to find again' },
      { to: '/library/lessons', label: 'Lessons', about: 'Everything that is written' },
      { to: '/library/glossary', label: 'Glossary', about: 'Words, explained once' },
      { to: '/library/diagrams', label: 'Diagrams', about: 'All drawings of the lessons' },
      { to: '/library/history', label: 'Explored', about: 'Where you have been' },
    ],
  },
]

const fields = ['/engineering', '/systems', '/networks', '/security']
/** The name for a screen reader begins with the word one can see. */
export const nameOf = (p: Place) => (p.label.toLowerCase().split(' ').includes(p.short.toLowerCase()) ? p.label : `${p.short}: ${p.label}`)
/** Which place a page belongs to. The longest match wins, and addresses with a mark in the page count for their own place only. */
export function placeOf(pathname: string): string {
  if (pathname === '/') return 'home'
  if (fields.some((f) => pathname.startsWith(f))) return 'fields'
  if (/^\/(lab|projects)/.test(pathname)) return 'lab'
  if (/^\/(explore|paths|visualizations|atlas|learn\/|search)/.test(pathname)) return 'explore'
  return places.find((p) => p.id !== 'home' && pathname.startsWith(`/${p.to.split('/')[1]}`))?.id ?? ''
}
