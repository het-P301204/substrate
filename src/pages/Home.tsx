import { useMemo, useState } from 'react'
import { Search, Shuffle } from 'lucide-react'
import { AnimatePresence, motion } from 'motion/react'
import { useNavigate } from 'react-router'
import { devices, domain, domains, domainsIn, getLesson, sectionTitles, strata, stratum, topicsIn, type DomainId, type SectionId } from '@/content'
import { usePage, timeAgo } from '@/lib/hooks'
import { gateCircuits } from '@/lib/logic'
import { useStore } from '@/lib/store'
import { recommend } from '@/learning/recommend'
import { useRecords } from '@/learning/records'
import { readyNext } from '@/lib/topics'
import { TopicList } from '@/components/curriculum/TopicRow'
import { ScaleZoom } from '@/components/diagrams/ScaleZoom'
import { hasWebGL, Stage3D } from '@/components/diagrams/Stage3D'
import { usePalette } from '@/components/shell/Search'
import { Meter } from '@/components/ui/blocks'
import { Button, ButtonLink, Slider } from '@/components/ui/controls'
import { Go } from '@/components/ui/Go'
import { ReadingText, RisingText } from '@/components/ui/TextMotion'
import { DeviceArt } from '@/illustrations/DeviceArt'
import { DomainArt } from '@/illustrations/DomainArt'
import { LogicBoard, useLogic } from '@/labs/LogicBoard'
import s from './home.module.css'

function Hero() {
  const [explode, setExplode] = useState(1)
  const showSearch = usePalette((p) => p.show)
  return (
    <section className={s.hero}>
      <div className={s.heroText}>
        <RisingText className={s.headline}>Understand the technology around you.</RisingText>
        <p className="lead">From electrons and silicon to intelligent machines, connected devices and the infrastructure powering our world.</p>
        <button type="button" className={s.ask} onClick={showSearch}>
          <Search size={20} strokeWidth={1.75} aria-hidden />What are you curious about?
        </button>
      </div>
      <div className={s.heroStage}>
        <Stage3D scene="processor" explode={explode} label="A processor, separated into its layers. Drag to turn it." fallback={<DomainArt id="computer-architecture" />} />
        {hasWebGL() && <div className={s.heroSlider}>
          <Slider label="Take it apart" value={explode} min={0} max={1} step={0.01} show={(v) => (v < 0.05 ? 'assembled' : v > 0.95 ? 'in layers' : `${Math.round(v * 100)}%`)} onChange={setExplode} />
        </div>}
      </div>
    </section>
  )
}

function Continue() {
  const { lessons: progress, history } = useStore()
  const latest = Object.entries(progress).filter(([id]) => getLesson(id)).sort((a, b) => b[1].updated - a[1].updated)[0]
  const last = latest && getLesson(latest[0])
  const lesson = latest && !latest[1].done ? last : undefined
  const at = lesson && sectionTitles[latest[1].at as SectionId] ? latest[1].at as SectionId : undefined
  // The same suggestion as in My learning: it follows the path, and never jumps over something that is still needed.
  const records = useRecords(), first = useMemo(() => recommend(records, 1)[0], [records])
  const recent = history.filter((h) => h.type !== 'lesson').slice(0, 5)
  return (
    <section className={`wrap ${s.resume}`}>
      <div className={s.resumeMain}>
        {lesson && at ? (
          <>
            <p className="muted">Continue where you stopped, {timeAgo(latest[1].updated)}</p>
            <h2><Go to={`/learn/${lesson.id}#${at}`}>{lesson.title}: <em>{sectionTitles[at].toLowerCase()}</em></Go></h2>
            <div className={s.resumeMeter}><Meter label={lesson.title} steps={lesson.sections.map((x) => (latest[1].seen.includes(x) ? 'done' : 'todo'))} /></div>
            <ButtonLink variant="primary" to={`/learn/${lesson.id}#${at}`}>Continue reading</ButtonLink>
          </>
        ) : (
          <>
            <p className="muted">{latest ? `You finished ${last!.title}. Next for you` : 'A good place to begin'}</p>
            <h2><Go to={first?.href ?? '/learning'}>{first?.title ?? 'Everything that is written is finished'}</Go></h2>
            <p className="lead">{first?.why ?? 'A project of your own is a good next step.'}</p>
            <ButtonLink variant="primary" to={first?.href ?? '/learning/portfolio'}>{first?.kind === 'lesson' ? 'Start the lesson' : first ? 'Open it' : 'Open the portfolio'}</ButtonLink>
          </>
        )}
      </div>
      <div className={s.recent}>
        <p style={{ marginBottom: 'var(--s5)' }}><Go className="link" to="/learning">Your path, goals and revision</Go></p>
        <h3>Recently explored</h3>
        {recent.length ? (
          <ul>{recent.map((h) => <li key={h.href}><Go to={h.href}><span>{h.title}</span><time>{timeAgo(h.at)}</time></Go></li>)}</ul>
        ) : (
          <p className="muted">Topics, devices and labs you open will wait for you here.</p>
        )}
      </div>
    </section>
  )
}

function Domains() {
  const [shown, setShown] = useState<DomainId>('digital-logic')
  const d = domain(shown)
  return (
    <section className={`wrap ${s.subjects}`}>
      <div>
        <h2>Five layers, twelve domains</h2>
        <ul className={s.index}>
          {[...strata].reverse().map((layer) => (
            <li key={layer.id} data-tone={layer.id}>
              <Go to={`/explore#${layer.id}`} className={s.layerName}>{layer.name}</Go>
              <p>
                {domainsIn(layer.id).map((item) => (
                  <Go key={item.id} to={`/explore/${item.id}`} data-shown={item.id === shown} onPointerEnter={() => setShown(item.id)} onFocus={() => setShown(item.id)}>{item.name}</Go>
                ))}
              </p>
            </li>
          ))}
        </ul>
      </div>
      <div className={s.preview} data-tone={d.stratum}>
        <AnimatePresence mode="wait" initial={false}>
          <motion.div key={shown} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.16 }}>
            <DomainArt id={shown} />
            <h3>{d.question}</h3>
            <p className="muted">{d.summary}</p>
          </motion.div>
        </AnimatePresence>
      </div>
    </section>
  )
}

function KnowledgeUniverse() {
  const navigate = useNavigate()
  const [selected, setSelected] = useState<string>()
  const history = useStore((state) => state.history)
  const known = domains.filter((d) => history.some((h) => h.href.startsWith(`/explore/${d.id}`))).map((d) => d.id)
  const d = domains.find((x) => x.id === selected)
  return (
    <section className={s.universe}>
      <div className={s.universeStage}>
        <Stage3D scene="universe" selected={selected} known={known} onSelect={(id) => (id === selected ? navigate(`/explore/${id}`, { viewTransition: true }) : setSelected(id))}
          label="All twelve domains in five layers, joined by how they depend on each other. Drag to turn, choose one to see its links." fallback={<DomainArt id="networking" />} />
      </div>
      <div className={`wrap ${s.universeText}`}>
        {d ? (
          <div data-tone={d.stratum}>
            <p className="muted">{stratum(d.stratum).name}</p>
            <h2>{d.name}</h2>
            <p className="lead">{d.intro}</p>
            <div className={s.buttons}><ButtonLink variant="primary" to={`/explore/${d.id}`}>Open this domain</ButtonLink><Button variant="quiet" onClick={() => setSelected(undefined)}>Show everything</Button></div>
          </div>
        ) : (
          <div>
            <h2>Nothing here stands alone</h2>
            <p className="lead">Each line is a dependency: one domain making another possible. Drag to look around, and choose a point to trace its connections. The small points are subjects within a domain. Domains you have opened shine brighter.</p>
            <div className={s.buttons}><ButtonLink to="/atlas">Open the technology atlas</ButtonLink></div>
          </div>
        )}
      </div>
    </section>
  )
}

function TryIt() {
  const circuit = gateCircuits.find((c) => c.id === 'XOR')!
  const { signals, set } = useLogic(circuit)
  return (
    <section className={`wrap ${s.try}`}>
      <div>
        <h2>Two switches, one light</h2>
        <p className="lead">It is off when the switches agree, and on when they differ. That small rule is how a computer adds. Try it here, then build something larger in the lab.</p>
        <div className={s.buttons}><ButtonLink variant="primary" to="/lab/digital-logic/binary-adder">Build an adder</ButtonLink><ButtonLink variant="quiet" to="/lab">See the thirteen labs</ButtonLink></div>
      </div>
      <LogicBoard circuit={circuit} signals={signals} onSet={set} />
    </section>
  )
}

function Discover() {
  const [i, setI] = useState(() => Math.floor(Math.random() * devices.length))
  const device = devices[i]
  return (
    <section className={s.discover}>
      <div className={`wrap ${s.discoverInner}`}>
        <Go to={`/how-things-work/${device.id}`} className={s.discoverArt} aria-label={`Look inside: ${device.name}`}>
          <AnimatePresence mode="wait" initial={false}>
            <motion.div key={device.id} initial={{ opacity: 0, rotate: -3 }} animate={{ opacity: 1, rotate: 0 }} exit={{ opacity: 0, rotate: 3 }} transition={{ duration: 0.22 }}><DeviceArt device={device} xray="on" /></motion.div>
          </AnimatePresence>
        </Go>
        <div aria-live="polite">
          <p className="muted">{device.name}</p>
          <h2 className={s.question}>{device.question}</h2>
          <p className="lead">{device.summary}</p>
          <div className={s.buttons}>
            <ButtonLink variant="primary" to={`/how-things-work/${device.id}`}>Look inside</ButtonLink>
            <Button variant="quiet" onClick={() => setI((i + 1 + Math.floor(Math.random() * (devices.length - 1))) % devices.length)}><Shuffle size={17} strokeWidth={1.75} />Ask me another</Button>
          </div>
        </div>
      </div>
    </section>
  )
}

/** Four topics whose prerequisites are met, starting from what the learner already understands. */
function Next() {
  const progress = useStore((state) => state.topics)
  const started = Object.values(progress).some((x) => x === 'done')
  return (
    <section className={`wrap ${s.next}`}>
      <div>
        <h2>{started ? 'Ready to learn next' : 'You can start with any of these'}</h2>
        <p className="muted">{started ? 'Everything these need, you already understand.' : 'They need no earlier knowledge. Mark what you understand and this list will move with you.'}</p>
        <div className={s.buttons}><ButtonLink to="/library/lessons">See the lessons you can read</ButtonLink><ButtonLink variant="quiet" to="/explore?needs=ready#topics">See everything you are ready for</ButtonLink><ButtonLink variant="quiet" to="/paths">Or follow a path</ButtonLink></div>
      </div>
      <TopicList topics={readyNext(progress).slice(0, 4)} showDomain />
    </section>
  )
}

function Progress() {
  const progress = useStore((state) => state.topics)
  return (
    <section className={`wrap ${s.progress}`}>
      <div>
        <h2>What you understand so far</h2>
        <p className="muted">One mark for each topic, filled when you say you understand it. No streaks and no score. It is only a map of where you have been.</p>
      </div>
      <ul>
        {[...strata].reverse().flatMap((layer) => domainsIn(layer.id)).map((d) => {
          const steps = topicsIn(d.id).map((t) => progress[t.id] ?? 'todo')
          return (
            <li key={d.id}>
              <Go to={`/explore/${d.id}`}>{d.name}</Go>
              <Meter label={`${d.name} topics`} steps={steps} />
              <span className="mono small muted">{steps.filter((x) => x === 'done').length}/{steps.length}</span>
            </li>
          )
        })}
      </ul>
    </section>
  )
}

export function Component() {
  usePage('Substrate', [{ label: 'Home' }])
  return (
    <>
      <Hero />
      <Continue />
      <section className={`wrap ${s.zoomIntro}`}>
        <ReadingText className={s.statement}>Every device you own is the same few ideas, stacked. Start at the top, with a tap on a phone, and keep going down until you reach a single moving electron.</ReadingText>
      </section>
      <section className="wrap" aria-label="From a phone to a transistor"><ScaleZoom /></section>
      <Domains />
      <Next />
      <KnowledgeUniverse />
      <TryIt />
      <Discover />
      <Progress />
    </>
  )
}
