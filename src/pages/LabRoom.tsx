import { ArrowRight } from 'lucide-react'
import { domain } from '@/content'
import { experimentsIn, rooms, type LabRoom } from '@/labs/experiments'
import { useLab } from '@/labs/persistence/store'
import { timeAgo, usePage } from '@/lib/hooks'
import { groundOf } from '@/components/stage/Atmosphere'
import { Connected } from '@/components/connected/Connected'
import { Stage } from '@/components/stage/kit'
import { Meter } from '@/components/ui/blocks'
import { ButtonLink } from '@/components/ui/controls'
import { Go } from '@/components/ui/Go'
import { RisingText } from '@/components/ui/TextMotion'
import { Course } from './lab/Course'
import { RoomArt } from './lab/art'
import s from './room.module.css'

export { RoomArt }

/** One laboratory: what it is for, the experiment that waits, the course of all of them, and the open bench. */
export function RoomPage({ room }: { room: LabRoom }) {
  const d = domain(room.domain), list = experimentsIn(room.id)
  usePage(`${room.name} lab`, [{ label: room.name }], { href: `/lab/${room.id}`, title: `${room.name} lab`, type: 'lab' }, d.stratum)
  const { runs, saves } = useLab()
  const next = list.find((e) => !runs[e.id]?.done) ?? list[0], started = !!runs[next.id], done = list.filter((e) => runs[e.id]?.done).length
  const mine = saves.filter((x) => x.lab === room.id)
  const after = rooms[(rooms.indexOf(room) + 1) % rooms.length]
  return (
    <div data-tone={d.stratum}>
      <Stage ground={groundOf[room.domain]} tone={d.stratum} b={d.stratum === 'connection' ? 'violet' : d.stratum === 'matter' ? 'rose' : 'cyan'} className={s.top}>
        <div className={s.words}>
          <RisingText>{room.name}</RisingText>
          <p className={`voice ${s.question}`}>{room.question}</p>
          <p className={s.intro}>{room.intro}</p>
          <ul aria-label="You will learn to">{room.objectives.map((x) => <li key={x}>{x}</li>)}</ul>
        </div>
        <section className={s.waits} data-glass="contextual" aria-label={started ? 'Go on' : 'Start here'}>
          <div className={s.art}><RoomArt room={room} /></div>
          <p className="data">{started ? 'Go on with' : 'Start with'}</p>
          <h2>{next.title}</h2>
          <p>{next.question}</p>
          <div className={s.buttons}><ButtonLink variant="primary" to={`/lab/${room.id}/${next.id}`}>{started ? 'Go on' : 'Begin'}<ArrowRight size={17} strokeWidth={2} aria-hidden /></ButtonLink><ButtonLink to={`/lab/${room.id}/bench`}>Open bench</ButtonLink></div>
        </section>
      </Stage>
      <div className={`wrap ${s.main}`}>
        <section>
          <div className={s.head}><h2>Experiments</h2><span className="data">{done} of {list.length} finished</span></div>
          <Meter label={`${room.name} experiments`} steps={list.map((e) => (runs[e.id]?.done ? 'done' : runs[e.id]?.steps.length ? 'started' : 'todo'))} />
          <Course list={list} now={next.id} />
        </section>
        <aside className={s.side}>
          {mine.length > 0 && <section><h2>Your saved copies</h2><ul>{mine.slice(0, 6).map((x) => <li key={x.id}><Go to={`/lab/${x.lab}/${x.experiment}?save=${x.id}`}>{x.name}<span>{timeAgo(x.updated)}</span></Go></li>)}</ul></section>}
          <section><h2>What the simulation does, and what it leaves out</h2><p>{room.model}</p></section>
          <section><h2>To read first</h2><p><Go className="link" to={`/learn/${d.id}`}>{d.name}</Go> holds the lessons for this laboratory.</p></section>
        </aside>
      </div>
      <div className={`wrap ${s.connected}`}><Connected title="What belongs to this laboratory" topics={[...new Set(list.flatMap((e) => e.topics))]} self={`/lab/${room.id}`} only={['learn', 'explore']} most={5} /></div>
      <Go to={`/lab/${after.id}`} className={s.after} data-tone={domain(after.domain).stratum}><span className="wrap"><small>Next laboratory</small><strong>{after.name}</strong><em className="voice">{after.question}</em><ArrowRight size={30} strokeWidth={1.4} aria-hidden /></span></Go>
    </div>
  )
}
