import { domain, domainsIn, strata, subjectsIn, topics, topicsIn, type Domain } from '@/content'
import { fields } from '@/content/fields'
import { usePage } from '@/lib/hooks'
import { TopicIndex } from '@/components/curriculum/TopicIndex'
import { ButtonLink } from '@/components/ui/controls'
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
        <ul className={s.concepts} aria-label="Subjects">
          {subjectsIn(d.id).map((subject) => <li key={subject.id}><Go to={`/explore/${d.id}?subject=${subject.id}`}>{subject.name}</Go></li>)}
        </ul>
        <p className={s.needs}>
          {topicsIn(d.id).length} topics. {d.prerequisites.length ? <>Helps to know: {d.prerequisites.map((id, i) => <span key={id}>{i > 0 && ', '}<Go to={`/explore/${id}`} className="link">{domain(id).name}</Go></span>)}</> : 'No earlier domain needed. Start here.'}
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
        <p className="lead">Twelve domains, in the order nature and engineers built them. Read upwards from matter if you like foundations, or start with a machine that interests you and follow it down.</p>
        <div className={c.buttons}><ButtonLink to="/explore#topics">Find one of {topics.length} topics</ButtonLink><ButtonLink variant="quiet" to="/paths">Follow a learning path</ButtonLink></div>
      </header>
      <section className={`wrap ${s.fields}`} aria-labelledby="fields-name">
        <h2 id="fields-name">Look for a field</h2>
        <ul>{fields.map((f) => <li key={f.name}><Go to={f.to}><strong>{f.name}</strong><span>{f.about}</span></Go>{f.also && <p>{f.also.map((x) => <Go key={x.to} to={x.to} className="link" aria-label={`${f.name}: ${x.label}`}>{x.label}</Go>)}</p>}</li>)}</ul>
      </section>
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
      <section id="topics" className={`wrap ${s.topics}`} aria-labelledby="topics-name">
        <h2 id="topics-name">Find a topic</h2>
        <p className="lead">Narrow it down by level, by the time you have, or by what you already understand.</p>
        <TopicIndex />
      </section>
      <div className={c.end} />
    </>
  )
}
