import { useState } from 'react'
import { useLoaderData, useParams, type LoaderFunctionArgs } from 'react-router'
import { caseStudies, evidence, getCase, getDevice, loadCase, type CaseStudy, type CaseSummary, type Evidence } from '@/content'
import { EvidenceBadge } from '@/devices/device-explorer/EvidenceBadge'
import { usePage } from '@/lib/hooks'
import { useStore } from '@/lib/store'
import { Connected } from '@/components/connected/Connected'
import { Blocks } from '@/components/lesson/Blocks'
import { DiagramView } from '@/components/lesson/DiagramView'
import { References } from '@/components/lesson/References'
import { Expand, Figure } from '@/components/ui/blocks'
import { ButtonLink, Segmented } from '@/components/ui/controls'
import { Rich } from '@/components/ui/Prose'
import { DeviceArt } from '@/illustrations/DeviceArt'
import { NotFound } from './Fallback'
import s from './case.module.css'

export const loader = async ({ params }: LoaderFunctionArgs) => (await loadCase(params.id!)) ?? null

/** All facts of the dossier as one bar, divided by how they are known. Each part of it is a filter. */
function Scale({ study, only, setOnly }: { study: CaseStudy; only?: Evidence; setOnly: (x?: Evidence) => void }) {
  const facts = study.facts.flatMap((g) => g.list), kinds = (Object.keys(evidence) as Evidence[]).map((x) => [x, facts.filter((f) => f.evidence === x).length] as const).filter(([, n]) => n)
  return (
    <div className={s.scale}>
      <h2 id="known">What is known, and how</h2>
      <div role="group" aria-label="Show only facts that are">
        <button type="button" aria-pressed={!only} onClick={() => setOnly(undefined)}>All facts <b>{facts.length}</b></button>
        {kinds.map(([x, n]) => <button key={x} type="button" aria-pressed={only === x} data-is={x} style={{ flexGrow: n }} onClick={() => setOnly(only === x ? undefined : x)}><EvidenceBadge is={x} /> <b>{n}</b></button>)}
      </div>
      <p aria-live="polite">{only ? evidence[only].meaning : 'The number after a fact leads to its source.'}</p>
    </div>
  )
}

function Page({ study, about }: { study: CaseStudy; about: CaseSummary }) {
  usePage(about.name, [{ label: about.name }], { href: `/how-things-work/case-studies/${about.id}`, title: about.name, type: 'device' }, 'machines')
  const { mode, setMode } = useStore()
  const [only, setOnly] = useState<Evidence>()
  const device = getDevice(about.device)!
  const next = caseStudies[(caseStudies.indexOf(about) + 1) % caseStudies.length]
  return (
    <article data-tone="machines">
      <div className={s.head}>
        <div className="wrap">
          <div>
            <h1>{about.name}</h1>
            <p className={`voice ${s.question}`}>{about.question}</p>
            <p className={s.summary}>{about.summary}</p>
            <Segmented label="Explanation level" value={mode} onChange={setMode} options={[{ value: 'simple', label: 'Simple' }, { value: 'technical', label: 'Technical' }]} />
          </div>
          <DeviceArt device={device} xray="on" />
          <Scale study={study} only={only} setOnly={setOnly} />
        </div>
      </div>
      <div className={`wrap ${s.file}`}>
        {study.facts.map((group) => {
          const list = group.list.filter((f) => !only || f.evidence === only)
          return list.length > 0 && (
            <section key={group.title} className={s.entry}>
              <h3>{group.title}</h3>
              <dl>{list.map((f) => <div key={f.name}><dt>{f.name}</dt><dd><Rich text={f.value} />{f.source && <sup><a className="link" href={study.references[f.source - 1].url} target="_blank" rel="noreferrer" aria-label={`${f.source}, source: ${study.references[f.source - 1].title}`}>{f.source}</a></sup>}{f.note && <small><Rich text={f.note} /></small>}</dd><dd><EvidenceBadge is={f.evidence} /></dd></div>)}</dl>
            </section>
          )
        })}
        <div className={s.intro}><Blocks mode={mode} blocks={study.intro} /><Figure caption={<><EvidenceBadge is={study.diagram.evidence} /> {study.diagram.caption}</>}><DiagramView diagram={study.diagram.drawing} /></Figure></div>
        {study.lessons.map((x) => <section key={x.title} className={s.entry}><h2>{x.title}</h2><div><Blocks mode={mode} blocks={x.blocks} /></div></section>)}
        <section className={s.entry}><h2>What we do not know</h2><ul className={s.unknown}>{study.unknown.map((x) => <li key={x.what}><strong>{x.what}</strong><p><Rich text={x.why} /></p></li>)}</ul></section>
        <Connected topics={device.topics} devices={[device.id]} self={`/how-things-work/case-studies/${about.id}`} />
        <Expand title="Sources" open><div className={s.sources}><References list={study.references} /></div></Expand>
        <div className={s.buttons}><ButtonLink variant="primary" to={`/how-things-work/${device.id}`}>Look inside: {device.name}</ButtonLink><ButtonLink to={`/how-things-work/case-studies/${next.id}`}>Next: {next.name}</ButtonLink></div>
      </div>
    </article>
  )
}

export function Component() {
  const about = getCase(useParams().id!)
  const study = useLoaderData<typeof loader>()
  return about && study?.id === about.id ? <Page key={about.id} study={study} about={about} /> : <NotFound />
}
