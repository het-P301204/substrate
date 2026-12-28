import { useState } from 'react'
import { useLoaderData, type LoaderFunctionArgs } from 'react-router'
import { getDevice, topic, topicHref } from '@/content'
import { getCase } from '@/devices/device-case-studies'
import { securityCaseHref, securityCases, type SecurityCase, type SecurityCaseSummary } from '@/security'
import { loadSecurityCase } from '@/security/cases'
import { grade } from '@/security/threats'
import { usePage } from '@/lib/hooks'
import { useStore } from '@/lib/store'
import { Blocks } from '@/components/lesson/Blocks'
import { DiagramView } from '@/components/lesson/DiagramView'
import { References } from '@/components/lesson/References'
import { ButtonLink, Segmented } from '@/components/ui/controls'
import { Go } from '@/components/ui/Go'
import { Rich } from '@/components/ui/Prose'
import { NotFound } from '../Fallback'
import c from '../common.module.css'
import s from '../engineering/engineering.module.css'
import n from '../networks/networks.module.css'
import x from './security.module.css'

export const loader = ({ params }: LoaderFunctionArgs) => loadSecurityCase(params.id!)

function Page({ k, about }: { k: SecurityCase; about: SecurityCaseSummary }) {
  usePage(about.title, [{ label: 'Security', to: '/security' }, { label: 'Case studies', to: '/security/cases' }, { label: about.title }], { href: securityCaseHref(about), title: about.title, type: 'engineering' }, 'connection')
  const { mode, setMode } = useStore(), [at, setAt] = useState(0), layer = k.layers[at], next = securityCases[(securityCases.indexOf(about) + 1) % securityCases.length]
  const device = about.device ? getDevice(about.device) : undefined, study = about.study ? getCase(about.study) : undefined
  const threats = [...k.threats].sort((a, b) => b.likely * b.harm - a.likely * a.harm)
  return (
    <article data-tone="connection">
      <header className={`wrap ${c.head}`}>
        <h1>{about.question}</h1><p className="lead">{about.title}. {about.summary}</p>
        <Segmented label="Explanation level" value={mode} onChange={setMode} options={[{ value: 'simple', label: 'Simple' }, { value: 'technical', label: 'Technical' }]} />
      </header>
      <div className="wrap" style={{ maxWidth: 820 + 48, marginInline: 'auto' }}><Blocks mode={mode} blocks={k.intro} /></div>
      <section className={`wrap ${c.section}`}><h2 className={c.sectionTitle}>The whole system</h2><div className={n.drawing}><DiagramView diagram={k.diagram} /></div></section>
      <section className={`wrap ${c.section}`}>
        <h2 className={c.sectionTitle}>Layer by layer</h2>
        <div className={x.layers}>
          <ol>{k.layers.map((l, i) => <li key={l.name}><button type="button" aria-pressed={i === at} onClick={() => setAt(i)}><strong>{l.name}</strong><span>{l.role}</span></button></li>)}</ol>
          <div className={x.layer} aria-live="polite">
            <h3>{layer.name}</h3><p>{layer.role}</p>
            <dl>{([['It protects', layer.protects], ['It relies on', layer.trusts], ['Where it is weak', layer.weak], ['What helps', layer.control]] as const).map(([a, b]) => <div key={a}><dt>{a}</dt><dd><Rich text={b} /></dd></div>)}</dl>
            {layer.to && <Go className="link" to={layer.to}>Read more about it</Go>}
          </div>
        </div>
      </section>
      <section className={`wrap ${c.section}`}><h2 className={c.sectionTitle}>Where trust ends</h2><ul className={x.lines}>{k.boundaries.map((b) => <li key={b.between}><strong>{b.between}</strong><p><Rich text={b.guard} /></p></li>)}</ul></section>
      <section className={`wrap ${c.section}`}>
        <h2 className={c.sectionTitle}>What could go wrong</h2>
        <p className="muted" style={{ maxWidth: '68ch', marginBottom: 'var(--s4)' }}>Likelihood and harm go from 1 to 5, for a typical owner. They are an opinion, written down so that you can disagree. Change them, and the order changes too.</p>
        <div className={x.scroll} tabIndex={0} role="region" aria-label="Threats"><table className={x.threats}><thead><tr><th scope="col">Threat</th><th scope="col">Kind</th><th scope="col">Where</th><th scope="col">Risk</th><th scope="col">What helps</th></tr></thead><tbody>{threats.map((t) => <tr key={t.threat}><th scope="row"><Rich text={t.threat} /></th><td data-name="Kind">{t.kind}</td><td data-name="Where">{t.at}</td><td data-name="Risk"><span className={x.grade} data-grade={grade(t.likely * t.harm)}>{t.likely} × {t.harm} = {t.likely * t.harm}</span></td><td data-name="What helps"><Rich text={t.control} /></td></tr>)}</tbody></table></div>
      </section>
      <section className={`wrap ${c.section}`}><h2 className={c.sectionTitle}>Weaknesses that are often seen</h2><ul className={x.lines}>{k.weaknesses.map((w) => <li key={w.name}><strong>{w.name}</strong><p><Rich text={w.text} /></p></li>)}</ul></section>
      <section className={`wrap ${c.section}`}><h2 className={c.sectionTitle}>What is worth doing</h2><div className={s.pair}>{k.recommendations.map((r) => <div key={r.who}><h3 style={{ fontSize: '1.25rem' }}>{r.who}</h3><ol className={n.how} style={{ marginTop: 'var(--s3)' }}>{r.list.map((t) => <li key={t}><span><Rich text={t} /></span></li>)}</ol></div>)}</div></section>
      <section className={`wrap ${c.section}`}>
        <h2 className={c.sectionTitle}>Read on</h2>
        <div className={c.buttons}>{device && <ButtonLink to={`/how-things-work/${device.id}`}>{device.name}, opened up</ButtonLink>}{study && <ButtonLink to={`/how-things-work/case-studies/${study.id}`}>A real one: {study.name}</ButtonLink>}{about.topics.map((t) => <ButtonLink key={t} variant="quiet" to={topicHref(topic(t))}>{topic(t).name}</ButtonLink>)}</div>
        <div style={{ marginTop: 'var(--s6)' }}><References list={k.references} /></div>
        <div className={c.buttons} style={{ marginTop: 'var(--s6)' }}><ButtonLink variant="primary" to={securityCaseHref(next)}>Next: {next.title}</ButtonLink></div>
      </section>
      <div className={c.end} />
    </article>
  )
}
export function Component() { const k = useLoaderData<typeof loader>(), about = k && securityCases.find((y) => y.id === k.id); return about ? <Page key={k.id} k={k} about={about} /> : <NotFound /> }
