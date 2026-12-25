import { formatHours, getLesson } from '@/content'
import { areaHref, areas, designs, handbook, kinds, projectHref, projects, type HandbookKind } from '@/engineering'
import { referenceCount } from '@/engineering/references'
import { usePage } from '@/lib/hooks'
import { useStore } from '@/lib/store'
import { Meter } from '@/components/ui/blocks'
import { ButtonLink } from '@/components/ui/controls'
import { Go } from '@/components/ui/Go'
import { RisingText } from '@/components/ui/TextMotion'
import c from '../common.module.css'
import s from './engineering.module.css'

const count = (kind: HandbookKind) => handbook.filter((x) => x.kind === kind).length
const first = ['button-led', 'digital-thermometer', 'wifi-sensor', 'sensor-pcb', 'secure-update', 'rtos-application'].map((id) => projects.find((p) => p.id === id)!)

export function Component() {
  usePage('Hardware engineering', [{ label: 'Hardware engineering' }], undefined, 'matter')
  const read = useStore((state) => state.lessons), ticked = useStore((state) => state.projects)
  const lessons = [...new Set(areas.flatMap((a) => a.lessons))].map((id) => getLesson(id)!)
  const begun = projects.filter((p) => ticked[p.id]?.length)
  return (
    <div data-tone="matter">
      <header className={`wrap ${c.head}`}>
        <RisingText>From an idea to a device that works</RisingText>
        <p className="lead">How electronic things are designed, laid out, programmed, tested and protected. This page joins what you find across the domains into one craft, and adds what an engineer needs beside it.</p>
        <div className={c.buttons}><ButtonLink variant="primary" to="/engineering/lifecycle">Follow one product through</ButtonLink><ButtonLink to="/engineering/projects">Build something</ButtonLink><ButtonLink variant="quiet" to="/paths?path=hardware-engineer">The learning path</ButtonLink></div>
      </header>
      <section className={`wrap ${c.section}`}>
        <h2 className={c.sectionTitle}>Sixteen areas</h2>
        <p className="muted" style={{ marginBottom: 'var(--s4)', maxWidth: '64ch' }}>{lessons.length} lessons are written for them, about {formatHours(lessons.reduce((sum, l) => sum + l.minutes, 0))} of reading. Take the areas in this order, or open the one you came for.</p>
        <div style={{ maxWidth: 420, marginBottom: 'var(--s5)' }}><Meter label="Lessons of this domain" steps={lessons.map((l) => (read[l.id]?.done ? 'done' : read[l.id] ? 'started' : 'todo'))} /></div>
        <ul className={s.areas}>{areas.map((a) => <li key={a.id}><Go to={areaHref(a)}><strong>{a.name}</strong><em>{a.lessons.length ? `${a.lessons.length} ${a.lessons.length === 1 ? 'lesson' : 'lessons'}` : `${projects.length} projects`}</em><span>{a.question}</span></Go></li>)}</ul>
      </section>
      <section className={`wrap ${c.section}`}>
        <div className={s.pair}>
          <div>
            <h2>Twenty projects</h2>
            <p>Each with requirements, circuit, program, tests, and a guide for when it does not work. {begun.length > 0 ? `You have begun ${begun.length}.` : 'Eight of them can be tried in the lab before you buy anything.'}</p>
            <ul className={`${s.rows} ${s.single}`} style={{ marginTop: 'var(--s4)' }}>{first.map((p) => <li key={p.id}><Go to={projectHref(p)}><strong>{p.title}</strong><span>{p.summary}</span></Go></li>)}</ul>
            <Go to="/engineering/projects" className="link">See all projects</Go>
          </div>
          <div>
            <h2>A handbook to look things up</h2>
            <p>{handbook.length} short pages. What is inside, which numbers matter, and how each thing fails.</p>
            <ul className={`${s.rows} ${s.single}`} style={{ marginTop: 'var(--s4)' }}>{(Object.keys(kinds) as HandbookKind[]).map((k) => <li key={k}><Go to={`/engineering/handbook#${k}`}><strong>{kinds[k].name}, {count(k)}</strong><span>{kinds[k].about}</span></Go></li>)}</ul>
            <Go to="/engineering/handbook" className="link">Open the handbook</Go>
          </div>
          <div>
            <h2>Exercises that calculate with you</h2>
            <p>Move a slider, and see every step of the sum change: {designs.map((d) => d.title.toLowerCase().replace('led', 'LED')).slice(0, 3).join(', ')}, and {designs.length - 3} more.</p>
            <Go to="/engineering/design" className="link">Design something</Go>
          </div>
          <div>
            <h2>Documents worth knowing</h2>
            <p>{referenceCount} datasheets, manuals and standards from those who write them, each with a hint where to begin.</p>
            <Go to="/engineering/references" className="link">See the references</Go>
          </div>
        </div>
      </section>
      <div className={c.end} />
    </div>
  )
}
