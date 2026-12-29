import { Trash2 } from 'lucide-react'
import { usePage } from '@/lib/hooks'
import { useStore, type ItemType } from '@/lib/store'
import { Empty, toast } from '@/components/ui/blocks'
import { ButtonLink, IconButton } from '@/components/ui/controls'
import { Go } from '@/components/ui/Go'
import { Head } from '@/components/learning/parts'
import s from '@/pages/reference/lists.module.css'

export const typeLabel: Record<ItemType, string> = { lesson: 'Lessons', domain: 'Domains', topic: 'Topics', device: 'Devices', lab: 'Labs', term: 'Words', diagram: 'Diagrams', path: 'Paths', visualization: 'Visualizations', project: 'Projects', handbook: 'Handbook', engineering: 'Engineering', experiment: 'Experiments', note: 'Notes', learning: 'My Learning' }

function List() {
  const { bookmarks, toggleBookmark } = useStore()
  if (!bookmarks.length)
    return <Empty title="Nothing saved yet" action={<ButtonLink variant="primary" to="/explore">Find something to save</ButtonLink>}>Use the bookmark at the top of any lesson, topic, device or lab, and it will be here when you come back.</Empty>
  const types = (Object.keys(typeLabel) as ItemType[]).filter((t) => bookmarks.some((b) => b.type === t))
  return (
    <div className={s.groups}>
      {types.map((type) => (
        <section key={type}>
          <h2>{typeLabel[type]}</h2>
          <ul className={s.rows}>
            {bookmarks.filter((b) => b.type === type).map((b) => (
              <li key={b.href}><Go to={b.href}>{b.title}</Go><IconButton label={`Remove ${b.title}`} onClick={() => { toggleBookmark(b); toast(`Removed ${b.title}`, { label: 'Undo', run: () => toggleBookmark(b) }) }}><Trash2 size={17} strokeWidth={1.6} /></IconButton></li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  )
}

export function Component() {
  usePage('Saved', [])
  return <><Head title="Saved">What you marked with the bookmark at the top of a page.</Head><List /></>
}
