import { useState } from 'react'
import { useLoaderData, useParams, type LoaderFunctionArgs } from 'react-router'
import { caseStudies, evidence, getCase, getDevice, loadCase, type CaseStudy, type CaseSummary, type Evidence } from '@/content'
import { EvidenceBadge } from '@/devices/device-explorer/EvidenceBadge'
import e from '@/devices/device-explorer/explorer.module.css'
import { usePage } from '@/lib/hooks'
import { useStore } from '@/lib/store'
import { Blocks } from '@/components/lesson/Blocks'
import { DiagramView } from '@/components/lesson/DiagramView'
import { Expand, Figure } from '@/components/ui/blocks'
import { ButtonLink, Segmented } from '@/components/ui/controls'
import { Rich } from '@/components/ui/Prose'
import { References } from '@/components/lesson/References'
import { NotFound } from './Fallback'
import c from './common.module.css'
import l from './lesson.module.css'
import s from './device.module.css'
import k from './case.module.css'

export const loader = async ({ params }: LoaderFunctionArgs) => (await loadCase(params.id!)) ?? null

function Page({ study, about }: { study: CaseStudy; about: CaseSummary }) {
  usePage(about.name, [{ label: 'How things work', to: '/how-things-work' }, { label: 'Case studies', to: '/how-things-work#case-studies' }, { label: about.name }], { href: `/how-things-work/case-studies/${about.id}`, title: about.name, type: 'device' }, 'machines')
  const { mode, setMode } = useStore()
  const [only, setOnly] = useState<Evidence>()
  const device = getDevice(about.device)!
  const next = caseStudies[(caseStudies.indexOf(about) + 1) % caseStudies.length]
  const kinds = (Object.keys(evidence) as Evidence[]).filter((x) => study.facts.some((g) => g.list.some((f) => f.evidence === x)))
  return (
    <article data-tone="machines">
      <header className={`wrap ${s.head}`}>
        <p className="muted">Case study: {about.name}</p>
        <h1>{about.question}</h1>
        <p className="lead">{about.summary}</p>
        <Segmented label="Explanation level" value={mode} onChange={setMode} options={[{ value: 'simple', label: 'Simple' }, { value: 'technical', label: 'Technical' }]} />
      </header>
      <div className="wrap">
        <div className={`${l.sections} ${e.stack}`}>
          <Blocks mode={mode} blocks={study.intro} />
          <h2 className={e.sub}>What is known, and how</h2>
          <div className={e.choices} role="group" aria-label="Show only facts that are">
            <button type="button" aria-pressed={!only} onClick={() => setOnly(undefined)}>All facts</button>
            {kinds.map((x) => <button key={x} type="button" aria-pressed={only === x} onClick={() => setOnly(only === x ? undefined : x)}><EvidenceBadge is={x} /></button>)}
          </div>
          <p className="small muted" aria-live="polite">{only ? evidence[only].meaning : 'The number after a fact leads to its source.'}</p>
          <div className={k.facts}>
            {study.facts.map((group) => {
              const list = group.list.filter((f) => !only || f.evidence === only)
              return list.length > 0 && (
                <section key={group.title}>
                  <h3>{group.title}</h3>
                  <dl>{list.map((f) => <div key={f.name}><dt>{f.name}</dt><dd><Rich text={f.value} />{f.source && <sup><a className="link" href={study.references[f.source - 1].url} target="_blank" rel="noreferrer" aria-label={`Source: ${study.references[f.source - 1].title}`}>{f.source}</a></sup>}{f.note && <small><Rich text={f.note} /></small>}</dd><dd><EvidenceBadge is={f.evidence} /></dd></div>)}</dl>
                </section>
              )
            })}
          </div>
          <Figure caption={<><EvidenceBadge is={study.diagram.evidence} /> {study.diagram.caption}</>}><DiagramView diagram={study.diagram.drawing} /></Figure>
          {study.lessons.map((x) => <section key={x.title} className={e.stack}><h2 className={e.sub}>{x.title}</h2><Blocks mode={mode} blocks={x.blocks} /></section>)}
          <h2 className={e.sub}>What we do not know</h2>
          <ul className={k.unknown}>{study.unknown.map((x) => <li key={x.what}><strong>{x.what}</strong><p><Rich text={x.why} /></p></li>)}</ul>
          <Expand title="Sources" open><div className={k.sources}><References list={study.references} /></div></Expand>
          <div className={c.buttons}><ButtonLink variant="primary" to={`/how-things-work/${device.id}`}>Look inside: {device.name}</ButtonLink><ButtonLink to={`/how-things-work/case-studies/${next.id}`}>Next: {next.name}</ButtonLink></div>
        </div>
      </div>
      <div className={c.end} />
    </article>
  )
}

export function Component() {
  const about = getCase(useParams().id!)
  const study = useLoaderData<typeof loader>()
  return about && study?.id === about.id ? <Page key={about.id} study={study} about={about} /> : <NotFound />
}
