import { sources } from '@/content/sources'
import { networkReferenceCount, networkReferences } from '@/networks/references'
import { usePage } from '@/lib/hooks'
import { RisingText } from '@/components/ui/TextMotion'
import c from '../common.module.css'
import s from '../engineering/engineering.module.css'

export function Component() {
  usePage('References for networks', [{ label: 'Networks and internet', to: '/networks' }, { label: 'References' }], { href: '/networks/references', title: 'References for networks', type: 'engineering' }, 'connection')
  return (
    <div data-tone="connection">
      <header className={`wrap ${c.head}`}><RisingText>Where it is written down</RisingText><p className="lead">{networkReferenceCount} documents: standards of the internet, manuals, and descriptions by those who run networks. Each was opened on 25 December 2026. A standard says how something should work. What a device really does is in its own manual.</p></header>
      {networkReferences.map((g) => (
        <section key={g.id} id={g.id} className={`wrap ${s.rowsHead}`}>
          <div><h2>{g.name}</h2><p>{g.about}</p></div>
          <ul>{g.items.map((x) => { const d = sources[x.source as keyof typeof sources]; return <li key={x.source} className={s.doc}><a className="link" href={d.url} target="_blank" rel="noreferrer">{d.title}<small>{d.publisher}</small></a><p>{x.for}{x.start && <> Begin with: {x.start}.</>}</p></li> })}</ul>
        </section>
      ))}
      <div className={c.end} />
    </div>
  )
}
