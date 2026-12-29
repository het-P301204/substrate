import { useState, type CSSProperties } from 'react'
import { useLoaderData, type LoaderFunctionArgs } from 'react-router'
import { getDevice, topic, topicHref } from '@/content'
import { getCase } from '@/devices/device-case-studies'
import { securityCaseHref, securityCases, type SecurityCase, type SecurityCaseSummary } from '@/security'
import { loadSecurityCase } from '@/security/cases'
import { DeviceArt } from '@/illustrations/DeviceArt'
import { DomainArt } from '@/illustrations/DomainArt'
import { usePage } from '@/lib/hooks'
import { useStore } from '@/lib/store'
import { Blocks } from '@/components/lesson/Blocks'
import { DiagramView } from '@/components/lesson/DiagramView'
import { References } from '@/components/lesson/References'
import { Expand } from '@/components/ui/blocks'
import { ButtonLink, Segmented } from '@/components/ui/controls'
import { Go } from '@/components/ui/Go'
import { Rich } from '@/components/ui/Prose'
import { NotFound } from '../Fallback'
import { Plate, Rail } from '../engineering/frame'
import f from '../engineering/frame.module.css'
import { Grade } from './parts'
import s from './cases.module.css'
import t from './threats.module.css'

export const loader = ({ params }: LoaderFunctionArgs) => loadSecurityCase(params.id!)
const contents = [['intro', 'What it is about'], ['system', 'The whole system'], ['layers', 'Layer by layer'], ['trust', 'Where trust ends'], ['threats', 'What could go wrong'], ['weaknesses', 'Often seen'], ['do', 'Worth doing'], ['on', 'Read on']].map(([id, name]) => ({ id, name }))

/** The data begin with what everything rests on. For a device it is therefore drawn at the foot, and a company is no pile. */
function Layers({ k, pile }: { k: SecurityCase; pile: boolean }) {
  const [at, setAt] = useState(0), layer = k.layers[at], order = k.layers.map((l, i) => ({ l, i }))
  if (pile) order.reverse()
  return (
    <div className={s.layers}>
      <ol style={{ '--n': pile ? order.length - 1 : 0 } as CSSProperties}>{order.map(({ l, i }, n) => <li key={l.name} style={{ '--i': pile ? n : 0 } as CSSProperties}><button type="button" aria-pressed={i === at} onClick={() => setAt(i)}><strong>{l.name}</strong><span>{l.role}</span></button></li>)}</ol>
      <div className={s.layer} aria-live="polite">
        <h3>{layer.name}</h3><p>{layer.role}</p>
        <dl>{([['It protects', layer.protects, ''], ['It relies on', layer.trusts, ''], ['Where it is weak', layer.weak, 'weak'], ['What helps', layer.control, 'control']] as const).map(([a, b, kind]) => <div key={a} data-kind={kind}><dt>{a}</dt><dd><Rich text={b} /></dd></div>)}</dl>
        {layer.to && <p><Go className="link" to={layer.to}>Read more about it</Go></p>}
      </div>
    </div>
  )
}

function Page({ k, about }: { k: SecurityCase; about: SecurityCaseSummary }) {
  usePage(about.title, [{ label: 'Security', to: '/security' }, { label: 'Case studies', to: '/security/cases' }, { label: about.title }], { href: securityCaseHref(about), title: about.title, type: 'engineering' }, 'connection')
  const { mode, setMode } = useStore(), next = securityCases[(securityCases.indexOf(about) + 1) % securityCases.length]
  const device = about.device ? getDevice(about.device) : undefined, study = about.study ? getCase(about.study) : undefined
  const threats = [...k.threats].sort((a, b) => b.likely * b.harm - a.likely * a.harm)
  return (
    <article data-tone="connection">
      <Plate title={about.title} line={about.question} beside={device ? <DeviceArt device={device} xray="on" className={s.thing} /> : <DomainArt id="infrastructure" className={s.thing} />}>
        <p className={s.about}>{about.title}. {about.summary}</p>
        <Segmented label="Explanation level" value={mode} onChange={setMode} options={[{ value: 'simple', label: 'Simple' }, { value: 'technical', label: 'Technical' }]} />
      </Plate>
      <div className={`wrap ${f.body}`}>
        <Rail groups={[{ items: contents }]} />
        <div className={s.parts}>
          <section id="intro"><h2 className="sr-only">What it is about</h2><Blocks mode={mode} blocks={k.intro} /></section>
          <section id="system" className={s.look}><h2>The whole system</h2><div className={s.diagram}><DiagramView diagram={k.diagram} /></div></section>
          <section id="layers"><h2>Layer by layer</h2><Layers k={k} pile={!!device} /></section>
          <section id="trust"><h2>Where trust ends</h2><ul className={s.lines}>{k.boundaries.map((b) => <li key={b.between}><strong>{b.between}</strong><p><Rich text={b.guard} /></p></li>)}</ul></section>
          <section id="threats">
            <h2>What could go wrong</h2>
            <p className={s.hint}>Likelihood and harm go from 1 to 5, for a typical owner. They are an opinion, written down so that you can disagree. Change them, and the order changes too.</p>
            <div className={t.scroll} tabIndex={0} role="region" aria-label="Threats"><table className={t.threats}><thead><tr><th scope="col">Threat</th><th scope="col">Risk</th><th scope="col">Kind</th><th scope="col">Where</th><th scope="col">What helps</th></tr></thead><tbody>{threats.map((x) => <tr key={x.threat}><th scope="row"><Rich text={x.threat} /></th><td data-name="Risk"><Grade n={x.likely * x.harm}>{x.likely} × {x.harm} = {x.likely * x.harm}</Grade></td><td data-name="Kind">{x.kind}</td><td data-name="Where">{x.at}</td><td data-name="What helps"><Rich text={x.control} /></td></tr>)}</tbody></table></div>
          </section>
          <section id="weaknesses"><h2>Weaknesses that are often seen</h2><ul className={s.lines}>{k.weaknesses.map((w) => <li key={w.name}><strong>{w.name}</strong><p><Rich text={w.text} /></p></li>)}</ul></section>
          <section id="do" className={s.look}><h2>What is worth doing</h2><div className={s.do}>{k.recommendations.map((r) => <div key={r.who}><h3>{r.who}</h3><ol>{r.list.map((x) => <li key={x}><Rich text={x} /></li>)}</ol></div>)}</div></section>
          <section id="on">
            <h2>Read on</h2>
            <div className={s.buttons}><ButtonLink variant="primary" to={securityCaseHref(next)}>Next: {next.title}</ButtonLink>{device && <ButtonLink to={`/how-things-work/${device.id}`}>{device.name}, opened up</ButtonLink>}{study && <ButtonLink to={`/how-things-work/case-studies/${study.id}`}>A real one: {study.name}</ButtonLink>}{about.topics.map((x) => <ButtonLink key={x} variant="quiet" to={topicHref(topic(x))}>{topic(x).name}</ButtonLink>)}</div>
            <Expand title="Sources"><References list={k.references} /></Expand>
          </section>
        </div>
      </div>
    </article>
  )
}
export function Component() { const k = useLoaderData<typeof loader>(), about = k && securityCases.find((y) => y.id === k.id); return about ? <Page key={k.id} k={k} about={about} /> : <NotFound /> }
