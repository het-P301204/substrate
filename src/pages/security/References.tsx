import { sources } from '@/content/sources'
import { securityReferenceCount, securityReferences } from '@/security/references'
import { usePage } from '@/lib/hooks'
import { RisingText } from '@/components/ui/TextMotion'
import c from '../common.module.css'
import s from '../engineering/engineering.module.css'

export function Component() {
  usePage('References for security', [{ label: 'Security', to: '/security' }, { label: 'References' }], { href: '/security/references', title: 'References for security', type: 'engineering' }, 'connection')
  return (
    <div data-tone="connection">
      <header className={`wrap ${c.head}`}><RisingText>Where it is written down</RisingText><p className="lead">{securityReferenceCount} documents: standards, guides by public bodies, research papers and manuals. Each was opened on 26 December 2026. A standard says what should be done, a guide how, and a paper what was found. None of them says that a product is secure.</p></header>
      {securityReferences.map((g) => (
        <section key={g.id} id={g.id} className={`wrap ${s.rowsHead}`}>
          <div><h2>{g.name}</h2><p>{g.about}</p></div>
          <ul>{g.items.map((x) => { const d = sources[x.source as keyof typeof sources]; return <li key={x.source} className={s.doc}><a className="link" href={d.url} target="_blank" rel="noreferrer">{d.title}<small>{d.publisher}</small></a><p>{x.for}{x.start && <> Begin with: {x.start}.</>}</p></li> })}</ul>
        </section>
      ))}
      <div className={c.end} />
    </div>
  )
}
