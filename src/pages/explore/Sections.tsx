import { useState } from 'react'
import { Shuffle } from 'lucide-react'
import { useNavigate } from 'react-router'
import { devices, domains, stratum } from '@/content'
import { features } from '@/content/featured'
import { DeviceArt } from '@/illustrations/DeviceArt'
import { DomainArt } from '@/illustrations/DomainArt'
import { useStore } from '@/lib/store'
import { ScaleZoom } from '@/components/diagrams/ScaleZoom'
import { Stage3D } from '@/components/diagrams/Stage3D'
import { inkOf, Lit, Near, Rise } from '@/components/stage/kit'
import { optional } from '@/components/stage/optional'
import { Button, ButtonLink } from '@/components/ui/controls'
import { Go } from '@/components/ui/Go'
import PixelTransition from '@/reactbits/PixelTransition/PixelTransition'
import s from './sections.module.css'

const statement = 'Every device you own is the same few ideas, stacked. Start at the top, with a tap on a phone, and keep going down until you reach a single moving electron.'
const Statement = () => <h2 className="voice">{statement}</h2>, Alone = () => <h2>Nothing here stands alone</h2>
const SplitText = optional(() => import('@/reactbits/SplitText/SplitText'), Alone), ScrollReveal = optional(() => import('@/reactbits/ScrollReveal/ScrollReveal'), Statement)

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

export function Descent() {
  return (
    <>
      <section className={`wrap ${s.statement}`}><Near plain={<Statement />}><ScrollReveal baseOpacity={0.42} baseRotation={0} blurStrength={2} enableBlur containerClassName={`voice ${s.reveal}`}>{statement}</ScrollReveal></Near></section>
      <section className="wrap" aria-label="From a phone to a transistor"><ScaleZoom /></section>
    </>
  )
}

export function Universe() {
  const navigate = useNavigate(), [selected, setSelected] = useState<string>(), history = useStore((state) => state.history)
  const known = domains.filter((d) => history.some((h) => h.href.startsWith(`/learn/${d.id}`))).map((d) => d.id), d = domains.find((x) => x.id === selected)
  return (
    <section className={s.universe}>
      <div className={s.universeStage}>
        <Stage3D scene="universe" selected={selected} known={known} onSelect={(id) => (id === selected ? navigate(`/learn/${id}`, { viewTransition: true }) : setSelected(id))}
          label="All twelve domains in five layers, joined by how they depend on each other. Drag to turn, choose one to see its links." fallback={<DomainArt id="networking" />} />
      </div>
      <div className={`wrap ${s.universeText}`}>
        {d ? (
          <div data-tone={d.stratum}><p className="data">{stratum(d.stratum).name}</p><h2>{d.name}</h2><p>{d.intro}</p><div className={s.buttons}><ButtonLink variant="primary" to={`/learn/${d.id}`}>Open this domain</ButtonLink><Button variant="quiet" onClick={() => setSelected(undefined)}>Show everything</Button></div></div>
        ) : (
          <div><Near plain={<Alone />}><SplitText tag="h2" text="Nothing here stands alone" splitType="words" delay={70} duration={0.9} textAlign="left" /></Near><p>Each line is a dependency: one domain making another possible. Drag to look around, and choose a point to trace its connections. Domains you have opened shine brighter.</p><div className={s.buttons}><ButtonLink to="/learning/map">Your knowledge graph</ButtonLink><ButtonLink variant="quiet" to="/atlas">The atlas</ButtonLink></div></div>
        )}
      </div>
    </section>
  )
}
