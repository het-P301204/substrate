import { sources } from '@/content/sources'
import { systemReferenceCount, systemReferences } from '@/systems/references'
import { usePage } from '@/lib/hooks'
import { RisingText } from '@/components/ui/TextMotion'
import c from '../common.module.css'
import s from '../engineering/engineering.module.css'

export function Component() {
  usePage('References for computers and systems', [{ label: 'Computers and systems', to: '/systems' }, { label: 'References' }], { href: '/systems/references', title: 'References for computers and systems', type: 'engineering' }, 'code')
  return (
    <div data-tone="code">
      <header className={`wrap ${c.head}`}><RisingText>Where it is written down</RisingText><p className="lead">{systemReferenceCount} documents: free books, manuals, standards and the makers’ own descriptions. Each was opened on 25 December 2026. Systems change, so look at the version before you rely on a detail.</p></header>
      {systemReferences.map((g) => (
        <section key={g.id} id={g.id} className={`wrap ${s.rowsHead}`}>
          <div><h2>{g.name}</h2><p>{g.about}</p></div>
          <ul>{g.items.map((x) => { const d = sources[x.source as keyof typeof sources]; return <li key={x.source} className={s.doc}><a className="link" href={d.url} target="_blank" rel="noreferrer">{d.title}<small>{d.publisher}</small></a><p>{x.for}{x.start && <> Begin with: {x.start}.</>}</p></li> })}</ul>
        </section>
      ))}
      <div className={c.end} />
    </div>
  )
}
