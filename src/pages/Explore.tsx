import { domain, domainsIn, strata, type Domain } from '@/content'
import { usePage } from '@/lib/hooks'
import { Go } from '@/components/ui/Go'
import { RisingText } from '@/components/ui/TextMotion'
import { DomainArt } from '@/illustrations/DomainArt'
import c from './common.module.css'
import s from './explore.module.css'

function Entry({ d, lead }: { d: Domain; lead: boolean }) {
  return (
    <article className={lead ? s.lead : s.entry}>
      <Go to={`/explore/${d.id}`} className={s.art} tabIndex={-1} aria-hidden><DomainArt id={d.id} /></Go>
      <div className={s.text}>
        <h3><Go to={`/explore/${d.id}`}>{d.name}</Go></h3>
        <p>{lead ? d.intro : d.summary}</p>
        <ul className={s.concepts} aria-label="Concepts">
          {d.concepts.map((concept) => <li key={concept.id}><Go to={`/explore/${d.id}?concept=${concept.id}`}>{concept.name}</Go></li>)}
        </ul>
        <p className={s.needs}>
          {d.prerequisites.length ? <>Helps to know: {d.prerequisites.map((id, i) => <span key={id}>{i > 0 && ', '}<Go to={`/explore/${id}`} className="link">{domain(id).name}</Go></span>)}</> : 'No earlier subject needed. Start here.'}
        </p>
      </div>
    </article>
  )
}

export function Component() {
  usePage('Explore', [{ label: 'Explore' }])
  return (
    <>
      <header className={`wrap ${c.head}`}>
        <RisingText>Everything rests on something simpler</RisingText>
        <p className="lead">These are the subjects in the order nature and engineers built them. Read upwards from matter if you like foundations, or start with a machine that interests you and follow it down.</p>
      </header>
      {strata.map((layer) => (
        <section key={layer.id} id={layer.id} className={s.stratum} data-tone={layer.id} aria-labelledby={`${layer.id}-name`}>
          <div className={`wrap ${s.inner}`}>
            <div className={s.name}>
              <h2 id={`${layer.id}-name`}>{layer.name}</h2>
              <p>{layer.summary}</p>
            </div>
            <div className={s.entries}>{domainsIn(layer.id).map((d, i) => <Entry key={d.id} d={d} lead={i === 0} />)}</div>
          </div>
        </section>
      ))}
      <div className={c.end} />
    </>
  )
}
