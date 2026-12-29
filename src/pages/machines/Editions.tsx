import { Fragment, useState } from 'react'
import { ArrowRight } from 'lucide-react'
import { caseStudies, evidence, getCase, getDevice, scenarios, type Evidence } from '@/content'
import { EvidenceBadge } from '@/devices/device-explorer/EvidenceBadge'
import { DeviceArt } from '@/illustrations/DeviceArt'
import { Rise } from '@/components/stage/kit'
import { Go } from '@/components/ui/Go'
import s from './editions.module.css'

/** A story is a sequence: a question, and the machines it passes on its way. */
export function Stories() {
  return (
    <section className={`wrap ${s.stories}`} aria-label="Stories">
      <ol>{scenarios.map((x) => (
        <Rise as="li" key={x.id}>
          <Go to={`/how-things-work/scenarios/${x.id}`} data-xray>
            <span className={s.ask}><strong>{x.title}</strong><em className="voice">{x.question}</em><span>{x.summary}</span></span>
            <span className={s.chain} aria-hidden>{x.devices.flatMap((id) => getDevice(id) ?? []).map((d, i) => <Fragment key={d.id}>{i > 0 && <svg className={s.line} viewBox="0 0 100 4" preserveAspectRatio="none"><path className="flow" d="M0 2H100" /></svg>}<span><DeviceArt device={d} xray="hover" /></span></Fragment>)}</span>
            <ArrowRight className={s.go} size={20} strokeWidth={1.7} aria-hidden />
          </Go>
        </Rise>
      ))}</ol>
    </section>
  )
}

/** A product is a dossier: what it is, and how each fact about it is known. */
export function Dossiers() {
  const [id, setId] = useState(caseStudies[0].id), open = getCase(id)!, device = getDevice(open.device)!
  return (
    <section className={s.dossiers} aria-label="Case studies">
      <div className="wrap">
        <div className={s.about}>
          <h2>How each fact is known</h2>
          <div className={s.plate} aria-hidden><DeviceArt key={open.id} device={device} xray="on" /><p className="voice" key={open.question}>{open.question}</p></div>
          <dl className={s.marks}>{(Object.keys(evidence) as Evidence[]).map((x) => <div key={x}><dt><EvidenceBadge is={x} /></dt><dd>{evidence[x].meaning}</dd></div>)}</dl>
        </div>
        <ul className={s.files}>{caseStudies.map((x) => <li key={x.id}><Go to={`/how-things-work/case-studies/${x.id}`} data-open={x.id === id} onPointerEnter={() => setId(x.id)} onFocus={() => setId(x.id)}><strong>{x.name}</strong><span>{x.summary}</span></Go></li>)}</ul>
      </div>
    </section>
  )
}
