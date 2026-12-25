import { domain, lessons } from '@/content'
import { experimentsIn, rooms, type LabRoom } from '@/labs/experiments'
import { ExperimentList } from '@/labs/experiments/List'
import { useLab } from '@/labs/persistence/store'
import { timeAgo, usePage } from '@/lib/hooks'
import { Meter } from '@/components/ui/blocks'
import { ButtonLink } from '@/components/ui/controls'
import { Go } from '@/components/ui/Go'
import { RisingText } from '@/components/ui/TextMotion'
import { DomainArt } from '@/illustrations/DomainArt'
import { LabArt } from '@/illustrations/LabArt'
import c from './common.module.css'
import s from './room.module.css'

export const RoomArt = ({ room }: { room: LabRoom }) => (room.id === 'circuit-design' ? <LabArt id="circuit" /> : <DomainArt id={room.domain} />)

/** One laboratory: what it is for, its experiments, and the open bench. */
export function RoomPage({ room }: { room: LabRoom }) {
  const d = domain(room.domain), list = experimentsIn(room.id)
  usePage(`${room.name} lab`, [{ label: 'Engineering Lab', to: '/lab' }, { label: room.name }], { href: `/lab/${room.id}`, title: `${room.name} lab`, type: 'lab' }, d.stratum)
  const { runs, saves } = useLab()
  const next = list.find((e) => !runs[e.id]?.done) ?? list[0], started = !!runs[next.id]
  const mine = saves.filter((x) => x.lab === room.id)
  const reading = lessons.filter((l) => l.domain === room.domain)
  const after = rooms[(rooms.indexOf(room) + 1) % rooms.length]
  return (
    <div data-tone={d.stratum}>
      <header className={`wrap ${c.split} ${s.head}`}>
        <div>
          <RisingText>{room.name}</RisingText>
          <p className={s.question}>{room.question}</p>
          <p className="lead">{room.intro}</p>
          <div className={c.buttons}><ButtonLink variant="primary" to={`/lab/${room.id}/${next.id}`}>{started ? 'Go on with' : 'Start with'}: {next.title}</ButtonLink><ButtonLink to={`/lab/${room.id}/bench`}>Open bench</ButtonLink></div>
        </div>
        <RoomArt room={room} />
      </header>
      <section className={`wrap ${s.main}`}>
        <div className={s.list}><h2>Experiments</h2><Meter label={`${room.name} experiments`} steps={list.map((e) => (runs[e.id]?.done ? 'done' : runs[e.id]?.steps.length ? 'started' : 'todo'))} /><ExperimentList list={list} /></div>
        <aside className={s.side}>
          <section><h3>You will learn to</h3><ul>{room.objectives.map((x) => <li key={x}>{x}</li>)}</ul></section>
          {mine.length > 0 && <section><h3>Your saved copies</h3><ul className={s.links}>{mine.slice(0, 6).map((x) => <li key={x.id}><Go to={`/lab/${x.lab}/${x.experiment}?save=${x.id}`}>{x.name}<span>{timeAgo(x.updated)}</span></Go></li>)}</ul></section>}
          {reading.length > 0 && <section><h3>Lessons for this lab</h3><ul className={s.links}>{reading.map((l) => <li key={l.id}><Go to={`/learn/${l.id}`}>{l.title}</Go></li>)}</ul></section>}
          <section><h3>What the simulation does, and what it leaves out</h3><p>{room.model}</p></section>
        </aside>
      </section>
      <section className={`wrap ${s.after}`}><span className="muted">Next laboratory</span><Go to={`/lab/${after.id}`}>{after.name}</Go></section>
      <div className={c.end} />
    </div>
  )
}
