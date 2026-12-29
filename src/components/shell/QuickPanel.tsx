import { useMemo } from 'react'
import { Dices, FlaskConical, NotebookPen, Play, RotateCcw } from 'lucide-react'
import { devices } from '@/content'
import { rooms } from '@/labs/experiments'
import { recommend } from '@/learning/recommend'
import { useRecords } from '@/learning/records'
import { isDue } from '@/learning/revision'
import { useNoting } from '@/lib/store'
import { Go } from '../ui/Go'
import s from './header.module.css'

/** The few things a learner does most. It knows the whole curriculum, so it loads only when somebody opens it. */
export function QuickPanel({ onDone }: { onDone: () => void }) {
  const records = useRecords(), next = useMemo(() => recommend(records, 1)[0], [records]), due = records.cards.filter((c) => isDue(c)).length
  const luck = useMemo(() => [devices[Math.floor(Math.random() * devices.length)], rooms[Math.floor(Math.random() * rooms.length)]] as const, []), note = useNoting((x) => x.show)
  return (
    <ul className={s.quick}>
      {next && <li><Go to={next.href} onClick={onDone} data-first><Play size={17} strokeWidth={1.8} aria-hidden /><span><strong>{next.title}</strong><small>{next.why}</small></span></Go></li>}
      <li><Go to="/learning/revision" onClick={onDone}><RotateCcw size={17} strokeWidth={1.8} aria-hidden /><span><strong>Revise</strong><small>{due ? `${due} ${due === 1 ? 'card is' : 'cards are'} due` : 'Nothing is due today'}</small></span></Go></li>
      <li><button type="button" onClick={() => { onDone(); note() }}><NotebookPen size={17} strokeWidth={1.8} aria-hidden /><span><strong>Write a note</strong><small>About this page, or anything else</small></span></button></li>
      <li><Go to={`/lab/${luck[1].id}/bench`} onClick={onDone}><FlaskConical size={17} strokeWidth={1.8} aria-hidden /><span><strong>An open bench</strong><small>{luck[1].name}, without steps</small></span></Go></li>
      <li><Go to={`/how-things-work/${luck[0].id}`} onClick={onDone}><Dices size={17} strokeWidth={1.8} aria-hidden /><span><strong>Surprise me</strong><small>{luck[0].question}</small></span></Go></li>
    </ul>
  )
}
