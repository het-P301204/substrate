import { useEffect, useState } from 'react'
import { ArrowRight } from 'lucide-react'
import { formatHours, getLesson } from '@/content'
import { areaHref, areas, designHref, designs, handbook, kinds, loadDesign, projectHref, projects, type AreaId, type DesignExercise, type HandbookKind } from '@/engineering'
import { referenceCount } from '@/engineering/references'
import { usePage } from '@/lib/hooks'
import { useStore } from '@/lib/store'
import { Rise, SectionHead, Stage } from '@/components/stage/kit'
import { Meter } from '@/components/ui/blocks'
import { ButtonLink } from '@/components/ui/controls'
import { Go } from '@/components/ui/Go'
import { RisingText } from '@/components/ui/TextMotion'
import { Bench } from './Bench'
import { hardOf, ProjectLines } from './ProjectList'
import { Way } from './Way'
import s from './hub.module.css'

/** The drawers of the workbench, from the material to the finished thing. */
const drawers: { name: string; areas: AreaId[] }[] = [
  { name: 'Physics and parts', areas: ['hardware-foundations', 'electronics', 'semiconductors', 'power-electronics'] },
  { name: 'Circuits and boards', areas: ['circuit-design', 'pcb-engineering', 'sensors', 'actuators'] },
  { name: 'Programs', areas: ['microcontrollers', 'embedded-programming', 'firmware', 'embedded-linux'] },
  { name: 'A device that lasts', areas: ['communication-protocols', 'debugging', 'hardware-security', 'engineering-projects'] },
]
const byId = new Map(areas.map((a) => [a.id, a]))
const first = ['button-led', 'digital-thermometer', 'wifi-sensor', 'sensor-pcb', 'secure-update', 'rtos-application'].map((id) => projects.find((p) => p.id === id)!)
const count = (kind: HandbookKind) => handbook.filter((x) => x.kind === kind).length

/** One exercise lies open on the bench, and works. */
function Exercise() {
  const [x, setX] = useState<DesignExercise>()
  useEffect(() => { let on = true; void loadDesign(designs[0].id).then((d) => { if (on) setX(d) }); return () => { on = false } }, [])
  return (
    <section className={s.exercise} aria-labelledby="exercises">
      <div className="wrap">
        <SectionHead id="exercises" title="Exercises that calculate with you" to="/engineering/design" more={`All ${designs.length}`}>Move a slider, and see every step of the sum change.</SectionHead>
        <div className={s.desk}>
          <div className={s.live}>{x && <Bench x={x} small />}</div>
          <ul>{designs.map((d, i) => <li key={d.id} data-open={!i}><Go to={designHref(d)}><span className="voice">{d.question}</span><small>{d.title}{!i && ', open here'}</small></Go></li>)}</ul>
        </div>
      </div>
    </section>
  )
}

export function Component() {
  usePage('Hardware engineering', [{ label: 'Hardware engineering' }], undefined, 'matter')
  const read = useStore((state) => state.lessons), ticked = useStore((state) => state.projects), begun = projects.filter((p) => ticked[p.id]?.length)
  const lessons = [...new Set(areas.flatMap((a) => a.lessons))].map((id) => getLesson(id)!)
  return (
    <div data-tone="matter">
      <Stage ground="pins" tone="matter" b="rose" read="all" className={s.top}>
        <div className={s.name}><RisingText>Hardware engineering</RisingText><p className={`voice ${s.line}`}>From an idea to a device that works</p></div>
        <div>
          <p>How electronic things are designed, laid out, programmed, tested and protected. This page joins what you find across the domains into one craft, and adds what an engineer needs beside it.</p>
          <div className={s.buttons}><ButtonLink variant="primary" to="/engineering/lifecycle">Follow one product through</ButtonLink><ButtonLink to="/engineering/projects">Build something</ButtonLink><ButtonLink variant="quiet" to="/paths?path=hardware-engineer">The learning path</ButtonLink></div>
        </div>
        <Way />
      </Stage>

      <section className={`wrap ${s.areas}`} aria-labelledby="areas">
        <div className={s.areasHead}>
          <h2 id="areas">Sixteen areas</h2>
          <p>Read down a drawer, or open the one you came for. {lessons.length} lessons are written for them, about {formatHours(lessons.reduce((sum, l) => sum + l.minutes, 0))} of reading.</p>
          <Meter label="Lessons of this domain" steps={lessons.map((l) => (read[l.id]?.done ? 'done' : read[l.id] ? 'started' : 'todo'))} />
        </div>
        <Rise className={s.cabinet}>{drawers.map((d) => (
          <section key={d.name}><h3>{d.name}</h3><ul>{d.areas.map((id) => { const a = byId.get(id)!; return <li key={id}><Go to={areaHref(a)}><strong>{a.name}</strong><span>{a.question}</span><small className="data">{a.lessons.length ? `${a.lessons.length} ${a.lessons.length === 1 ? 'lesson' : 'lessons'}` : `${projects.length} projects`}</small></Go></li> })}</ul></section>
        ))}</Rise>
      </section>

      <Exercise />

      <section className={`wrap ${s.projects}`} aria-labelledby="projects">
        <div>
          <h2 id="projects">Twenty projects</h2>
          <p>Each with requirements, circuit, program, tests, and a guide for when it does not work. {begun.length > 0 ? `You have begun ${begun.length}.` : 'Eight of them can be tried in the lab before you buy anything.'}</p>
          <ButtonLink to="/engineering/projects">See all projects<ArrowRight size={16} strokeWidth={1.9} aria-hidden /></ButtonLink>
        </div>
        <ProjectLines list={first.map((p) => ({ ...p, href: projectHref(p), level: hardOf[p.level], tool: p.board, state: ticked[p.id]?.length ? 'begun' : undefined }))} />
      </section>

      <section className={s.shelf} aria-labelledby="handbook">
        <div className="wrap">
          <SectionHead id="handbook" title="A handbook to look things up" to="/engineering/handbook" more="Open the handbook">{handbook.length} short pages. What is inside, which numbers matter, and how each thing fails.</SectionHead>
          <ul>{(Object.keys(kinds) as HandbookKind[]).map((k) => <li key={k}><Go to={`/engineering/handbook#${k}`}><b>{count(k)}</b><strong>{kinds[k].name}</strong><span>{kinds[k].about}</span></Go></li>)}</ul>
          <p className={s.papers}><strong>Documents worth knowing.</strong> {referenceCount} datasheets, manuals and standards from those who write them, each with a hint where to begin. <Go to="/engineering/references" className="link">See the references</Go></p>
        </div>
      </section>
    </div>
  )
}
