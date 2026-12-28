import { Outlet } from 'react-router'
import { useStore } from '@/lib/store'
import { glossary, lessons } from '@/content'
import { Tabs } from '@/components/ui/blocks'
import s from './library.module.css'

export function Component() {
  const { bookmarks, notes, history, topics } = useStore()
  return (
    <div className={`wrap ${s.library}`}>
      <h1>Your library</h1>
      <Tabs label="Library sections" items={[
        { to: '/library/saved', label: 'Saved', count: bookmarks.length },
        { to: '/library/lessons', label: 'Lessons', count: lessons.length },
        { to: '/library/topics', label: 'Topics', count: Object.keys(topics).length },
        { to: '/learning/notes', label: 'Notes', count: notes.length },
        { to: '/library/glossary', label: 'Glossary', count: glossary.length },
        { to: '/library/diagrams', label: 'Diagrams' },
        { to: '/library/history', label: 'Explored', count: history.length },
      ]} />
      <Outlet />
    </div>
  )
}
