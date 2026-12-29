import { useState } from 'react'
import { Shuffle } from 'lucide-react'
import { useNavigate } from 'react-router'
import { devices, domain, domains, domainsIn, strata, stratum, topics, topicsIn } from '@/content'
import { features } from '@/content/featured'
import { DeviceArt } from '@/illustrations/DeviceArt'
import { DomainArt } from '@/illustrations/DomainArt'
import { experimentsIn, rooms } from '@/labs/experiments'
import { LogicBoard, useLogic } from '@/labs/LogicBoard'
import { useLab } from '@/labs/persistence/store'
import type { Recommendation } from '@/learning/types'
import { hours } from '@/learning/days'
import { timeAgo, useReducedMotion } from '@/lib/hooks'
import { gateCircuits } from '@/lib/logic'
import { useStore } from '@/lib/store'
import { ScaleZoom } from '@/components/diagrams/ScaleZoom'
import { Stage3D } from '@/components/diagrams/Stage3D'
import { inkOf, Lit, Near, Rise, SectionHead, Strip } from '@/components/stage/kit'
import { optional } from '@/components/stage/optional'
import { Meter } from '@/components/ui/blocks'
import { Button, ButtonLink } from '@/components/ui/controls'
import { Go } from '@/components/ui/Go'
import { RoomArt } from '@/pages/LabRoom'
import PixelTransition from '@/reactbits/PixelTransition/PixelTransition'
import s from './home.module.css'

const statement = 'Every device you own is the same few ideas, stacked. Start at the top, with a tap on a phone, and keep going down until you reach a single moving electron.'
const Statement = () => <h2 className="voice">{statement}</h2>, Alone = () => <h2>Nothing here stands alone</h2>
const ScrollVelocity = optional(() => import('@/reactbits/ScrollVelocity/ScrollVelocity')), SplitText = optional(() => import('@/reactbits/SplitText/SplitText'), Alone)
const ScrollReveal = optional(() => import('@/reactbits/ScrollReveal/ScrollReveal'), Statement)
const kindName: Record<Recommendation['kind'], string> = { lesson: 'Lesson', topic: 'Topic', revision: 'Revision', experiment: 'Experiment', project: 'Project' }

/** What could come next, and where the learner has just been. Two lists of different weight side by side. */
export function Onward({ list }: { list: Recommendation[] }) {
  const recent = useStore((x) => x.history).filter((h) => h.type !== 'lesson').slice(0, 6), [first, ...rest] = list
  return (
    <section className={`wrap ${s.onward}`}>
      <div>
        <SectionHead title="Also worth your time" to="/library/lessons" more="Everything you can read" />
        <div className={s.next}>
          {first && <Lit to={first.href} ink="cyan" className={s.nextLead}><p className="data">{kindName[first.kind]}, {hours(first.minutes)}</p><h3>{first.title}</h3><p>{first.why}</p></Lit>}
          <ul>{rest.map((x) => <li key={`${x.kind}:${x.id}`}><Go to={x.href}><strong>{x.title}</strong><span>{x.why}</span><small className="data">{kindName[x.kind]}, {hours(x.minutes)}</small></Go></li>)}</ul>
        </div>
      </div>
      <aside className={s.recent}>
        <h2>Recently explored</h2>
        {recent.length ? <ol>{recent.map((h) => <li key={h.href}><Go to={h.href}><span>{h.title}</span><time>{timeAgo(h.at)}</time></Go></li>)}</ol> : <p>Topics, devices and labs you open will wait for you here.</p>}
      </aside>
    </section>
  )
}

/** One device a day, or as many as somebody likes. It dissolves from its case into what is inside. */
export function Spotlight() {
  const [i, setI] = useState(() => Math.floor(Math.random() * devices.length)), device = devices[i]
  return (
    <section className={s.spotlight} aria-label="A device to open">
      <div className="wrap">
        <PixelTransition key={device.id} className={s.case} aspectRatio="100%" gridSize={14} pixelColor="var(--raised)" animationStepDuration={0.45} trigger="hover"
          firstContent={<div className={s.drawing}><DeviceArt device={device} xray="off" /></div>} secondContent={<div className={s.drawing}><DeviceArt device={device} xray="on" /></div>} />
        <div aria-live="polite">
          <p className="data">{device.name}</p>
          <h2 className="voice">{device.question}</h2>
          <p>{device.summary}</p>
          <div className={s.buttons}><ButtonLink variant="primary" to={`/how-things-work/${device.id}`}>Take it apart</ButtonLink><Button variant="quiet" onClick={() => setI((i + 1 + Math.floor(Math.random() * (devices.length - 1))) % devices.length)}><Shuffle size={17} strokeWidth={1.75} aria-hidden />Another one</Button></div>
        </div>
      </div>
    </section>
  )
}

export function Descent() {
  return (
    <>
      <section className={`wrap ${s.statement}`}><Near plain={<Statement />}><ScrollReveal baseOpacity={0.42} baseRotation={0} blurStrength={2} enableBlur containerClassName={`voice ${s.reveal}`}>{statement}</ScrollReveal></Near></section>
      <section className="wrap" aria-label="From a phone to a transistor"><ScaleZoom /></section>
    </>
  )
}

/** A circuit that works right here, and the doors of all laboratories behind it. */
export function Workshops() {
  const circuit = gateCircuits.find((c) => c.id === 'XOR')!, { signals, set } = useLogic(circuit), runs = useLab((x) => x.runs)
  return (
    <section className={s.workshops}>
      <div className={`wrap ${s.try}`}>
        <div className={s.board}><LogicBoard circuit={circuit} signals={signals} onSet={set} /></div>
        <div>
          <h2>Two switches, one light</h2>
          <p>It is off when the switches agree, and on when they differ. That small rule is how a computer adds. Press them, then build something larger.</p>
          <div className={s.buttons}><ButtonLink variant="primary" to="/lab/digital-logic/binary-adder">Build an adder</ButtonLink><ButtonLink variant="quiet" to="/lab">All laboratories</ButtonLink></div>
        </div>
      </div>
      <div className="wrap">
        <Strip label="Laboratories" className={s.rooms}>
          {rooms.map((r) => { const list = experimentsIn(r.id), done = list.filter((e) => runs[e.id]?.done).length; return <li key={r.id}><Lit to={`/lab/${r.id}`} ink={inkOf[domain(r.domain).stratum]} className={s.room}><RoomArt room={r} /><h3>{r.name}</h3><p>{r.question}</p><small className="data">{done ? `${done} of ${list.length} done` : `${list.length} experiments`}</small></Lit></li> })}
        </Strip>
      </div>
    </section>
  )
}

const names = topics.map((t) => t.name), half = names.length >> 1
/** All topics pass by, and faster when somebody scrolls faster. It says how much there is, and nobody has to read it. */
export function Multitude() {
  const still = useReducedMotion()
  return still ? null : <div className={s.multitude} aria-hidden><Near><ScrollVelocity texts={[names.slice(0, half), names.slice(half)].map((part) => part.filter((_, i) => i % 6 === 0).map((name) => `${name}  ·  `).join(''))} velocity={26} numCopies={3} fadeEdges className={s.name} /></Near></div>
}

export function Universe() {
  const navigate = useNavigate(), [selected, setSelected] = useState<string>(), history = useStore((state) => state.history)
  const known = domains.filter((d) => history.some((h) => h.href.startsWith(`/explore/${d.id}`))).map((d) => d.id), d = domains.find((x) => x.id === selected)
  return (
    <section className={s.universe}>
      <div className={s.universeStage}>
        <Stage3D scene="universe" selected={selected} known={known} onSelect={(id) => (id === selected ? navigate(`/explore/${id}`, { viewTransition: true }) : setSelected(id))}
          label="All twelve domains in five layers, joined by how they depend on each other. Drag to turn, choose one to see its links." fallback={<DomainArt id="networking" />} />
      </div>
      <div className={`wrap ${s.universeText}`}>
        {d ? (
          <div data-tone={d.stratum}><p className="data">{stratum(d.stratum).name}</p><h2>{d.name}</h2><p>{d.intro}</p><div className={s.buttons}><ButtonLink variant="primary" to={`/explore/${d.id}`}>Open this domain</ButtonLink><Button variant="quiet" onClick={() => setSelected(undefined)}>Show everything</Button></div></div>
        ) : (
          <div><Near plain={<Alone />}><SplitText tag="h2" text="Nothing here stands alone" splitType="words" delay={70} duration={0.9} textAlign="left" /></Near><p>Each line is a dependency: one domain making another possible. Drag to look around, and choose a point to trace its connections. Domains you have opened shine brighter.</p><div className={s.buttons}><ButtonLink to="/learning/map">Your knowledge graph</ButtonLink><ButtonLink variant="quiet" to="/atlas">The atlas</ButtonLink></div></div>
        )}
      </div>
    </section>
  )
}

export function Features() {
  const [lead, ...rest] = features
  return (
    <section className={`wrap ${s.features}`}>
      <Rise className={s.lead}><Lit to={lead.to} ink={inkOf[lead.tone]} className={s.leadCard}><DomainArt id="networking" /><p className="data">{lead.kind}</p><h2>{lead.title}</h2><p>{lead.about}</p></Lit></Rise>
      <div>
        <h2 className={s.small}>Worth an evening</h2>
        <ul>{rest.map((f, i) => <Rise as="li" key={f.to} order={i}><Go to={f.to} data-tone={f.tone}><i aria-hidden /><span><strong>{f.title}</strong><span>{f.about}</span></span><small className="data">{f.kind}</small></Go></Rise>)}</ul>
      </div>
    </section>
  )
}

/** The whole curriculum as five layers. Each domain carries its own small measure, so this is a map and a mirror at once. */
export function Layers() {
  const progress = useStore((state) => state.topics)
  return (
    <section className={`wrap ${s.layers}`}>
      <SectionHead title="Five layers, twelve domains" to="/explore" more="Explore">One mark for each topic, filled when you say that you understand it.</SectionHead>
      <ol>{[...strata].reverse().map((layer) => (
        <li key={layer.id} data-tone={layer.id}>
          <Go to={`/explore#${layer.id}`} className={s.layer}><i aria-hidden />{layer.name}</Go>
          <ul>{domainsIn(layer.id).map((d) => { const steps = topicsIn(d.id).map((t) => progress[t.id] ?? 'todo'); return <li key={d.id}><Go to={`/explore/${d.id}`}>{d.name}</Go><Meter label={`${d.name} topics`} steps={steps} /><span className="data">{steps.filter((x) => x === 'done').length} of {steps.length}</span></li> })}</ul>
        </li>
      ))}</ol>
    </section>
  )
}
