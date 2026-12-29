import { useState } from 'react'
import { ArrowRight } from 'lucide-react'
import { domain } from '@/content'
import { experimentsIn, rooms, type LabRoom } from '@/labs/experiments'
import { useLab } from '@/labs/persistence/store'
import { Meter } from '@/components/ui/blocks'
import { Go } from '@/components/ui/Go'
import { RoomArt } from './art'
import s from './directory.module.css'

/** A look through the door of the room one points at. Everything in it stands on the page of the room as well. */
function Window({ room }: { room: LabRoom }) {
  const runs = useLab((x) => x.runs), list = experimentsIn(room.id)
  return (
    <div className={s.window} data-tone={domain(room.domain).stratum} aria-hidden>
      <div key={room.id}>
        <div className={s.art}><RoomArt room={room} /></div>
        <p>{room.intro}</p>
        <Meter label={`${room.name} experiments`} steps={list.map((e) => (runs[e.id]?.done ? 'done' : runs[e.id]?.steps.length ? 'started' : 'todo'))} />
      </div>
    </div>
  )
}

/** The fourteen laboratories like the board in a hall, from a single part to a whole system. */
export function Directory() {
  const [at, setAt] = useState(rooms[0]), runs = useLab((x) => x.runs)
  return (
    <section className={`wrap ${s.directory}`}>
      <h2>The laboratories</h2>
      <ul>{rooms.map((r) => {
        const list = experimentsIn(r.id), done = list.filter((e) => runs[e.id]?.done).length
        return (
          <li key={r.id} data-tone={domain(r.domain).stratum} data-at={r === at}>
            <Go to={`/lab/${r.id}`} onPointerEnter={() => setAt(r)} onFocus={() => setAt(r)}>
              <i aria-hidden /><strong>{r.name}</strong><span>{r.question}</span><small className="data">{list.length} experiments{done > 0 && `, ${done} finished`}</small><ArrowRight size={18} strokeWidth={1.7} aria-hidden />
            </Go>
          </li>
        )
      })}</ul>
      <Window room={at} />
    </section>
  )
}
