import { sources } from '@/content/sources'
import { referenceCount, referenceGroups } from '@/engineering/references'
import { usePage } from '@/lib/hooks'
import { RisingText } from '@/components/ui/TextMotion'
import c from '../common.module.css'
import s from './engineering.module.css'

export function Component() {
  usePage('Technical references', [{ label: 'Hardware engineering', to: '/engineering' }, { label: 'References' }], { href: '/engineering/references', title: 'Technical references', type: 'engineering' }, 'matter')
  return (
    <div data-tone="matter">
      <header className={`wrap ${c.head}`}><RisingText>Read what the makers wrote</RisingText><p className="lead">{referenceCount} documents. Nearly all come from those who make the chip, the tool or the standard. Each was opened on 25 December 2026. Documents change, so look at the date before you trust a number.</p></header>
      {referenceGroups.map((g) => (
        <section key={g.id} id={g.id} className={`wrap ${s.rowsHead}`}>
          <div><h2>{g.name}</h2>{g.about && <p>{g.about}</p>}</div>
          <ul>{g.items.map((x) => { const d = sources[x.source as keyof typeof sources]; return <li key={x.source} className={s.doc}><a className="link" href={d.url} target="_blank" rel="noreferrer">{d.title}<small>{d.publisher}</small></a><p>{x.for}{x.start && <> Begin with: {x.start}.</>}</p></li> })}</ul>
        </section>
      ))}
      <div className={c.end} />
    </div>
  )
}
