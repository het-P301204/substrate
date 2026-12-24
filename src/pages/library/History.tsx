import { usePage, timeAgo } from '@/lib/hooks'
import { useStore } from '@/lib/store'
import { Empty, toast } from '@/components/ui/blocks'
import { Button, ButtonLink } from '@/components/ui/controls'
import { Go } from '@/components/ui/Go'
import { typeLabel } from './Saved'
import s from './library.module.css'

export function Component() {
  usePage('Explored', [{ label: 'Library', to: '/library' }, { label: 'Explored' }])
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
