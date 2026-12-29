import { usePage, timeAgo } from '@/lib/hooks'
import { useStore } from '@/lib/store'
import { Empty, toast } from '@/components/ui/blocks'
import { Button, ButtonLink } from '@/components/ui/controls'
import { Go } from '@/components/ui/Go'
import { Head } from '@/components/learning/parts'
import { typeLabel } from './Saved'
import s from '@/pages/reference/lists.module.css'

function List() {
  const { history, clearHistory } = useStore()
  if (!history.length) return <Empty title="Your trail starts here" action={<ButtonLink variant="primary" to="/how-things-work">Look inside something</ButtonLink>}>Everything you open is listed here, so you can retrace your steps.</Empty>
  return (
    <section className={s.single}>
      <ul className={s.rows}>
        {history.map((h) => <li key={h.href}><Go to={h.href}>{h.title}</Go><span className="small muted">{typeLabel[h.type]}</span><time className="small muted">{timeAgo(h.at)}</time></li>)}
      </ul>
      <Button variant="quiet" onClick={() => { const before = history; clearHistory(); toast('History cleared', { label: 'Undo', run: () => useStore.setState({ history: before }) }) }}>Clear history</Button>
    </section>
  )
}

export function Component() {
  usePage('Recently visited', [])
  return <><Head title="Recently visited">The last pages you opened, so that you can go back to them.</Head><List /></>
}
