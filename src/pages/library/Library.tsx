import { Outlet } from 'react-router'
import { useStore } from '@/lib/store'
import { glossary } from '@/content'
import { Tabs } from '@/components/ui/blocks'
import s from './library.module.css'

export function Component() {
  const { bookmarks, notes, history } = useStore()
  return (
    <div className={`wrap ${s.library}`}>
      <h1>Your library</h1>
      <Tabs label="Library sections" items={[
        { to: '/library/saved', label: 'Saved', count: bookmarks.length },
        { to: '/library/notes', label: 'Notes', count: notes.length },
        { to: '/library/glossary', label: 'Glossary', count: glossary.length },
        { to: '/library/diagrams', label: 'Diagrams' },
        { to: '/library/history', label: 'Explored', count: history.length },
      ]} />
      <Outlet />
    </div>
  )
}
