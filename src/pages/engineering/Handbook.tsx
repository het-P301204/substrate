import { useSearchParams } from 'react-router'
import { topic } from '@/content'
import { handbook, handbookHref, kinds, type HandbookKind } from '@/engineering'
import { usePage, useTyped } from '@/lib/hooks'
import { normalise } from '@/lib/text'
import { Go } from '@/components/ui/Go'
import { RisingText } from '@/components/ui/TextMotion'
import c from '../common.module.css'
import s from './engineering.module.css'

const words = new Map(handbook.map((x) => [x.id, normalise(`${x.name} ${x.summary} ${x.keywords ?? ''} ${topic(x.topic).name}`)]))
export function Component() {
  usePage('Handbook', [{ label: 'Hardware engineering', to: '/engineering' }, { label: 'Handbook' }], undefined, 'matter')
  const [params, setParams] = useSearchParams()
  const [text, setText] = useTyped(params.get('q') ?? '', (q) => setParams((old) => { if (q) old.set('q', q); else old.delete('q'); return old }, { replace: true, preventScrollReset: true }))
  const asked = normalise(params.get('q') ?? '').split(' ').filter(Boolean), found = handbook.filter((x) => asked.every((w) => words.get(x.id)!.includes(w)))
  return (
    <div data-tone="matter">
      <header className={`wrap ${c.head}`}><RisingText>Look it up</RisingText><p className="lead">Short pages on parts, chips, sensors, motors, interfaces and instruments. Values come from published datasheets, and each says which.</p></header>
      <section className="wrap">
        <div className={s.find}><label><span>Find an entry</span><input type="search" value={text} onChange={(e) => setText(e.target.value)} placeholder="Such as compass, relay or RP2040" /></label><p role="status">{asked.length ? `${found.length} of ${handbook.length}` : `${handbook.length} in all`}</p></div>
        {!found.length && <p className="muted">Nothing fits. Try another word.</p>}
      </section>
      {(Object.keys(kinds) as HandbookKind[]).map((k) => { const list = found.filter((x) => x.kind === k); return list.length ? (
        <section key={k} id={k} className={`wrap ${s.rowsHead}`}><div><h2>{kinds[k].name}</h2><p>{kinds[k].about}</p></div><ul className={s.rows}>{list.map((x) => <li key={x.id}><Go to={handbookHref(x)}><strong>{x.name}</strong><span>{x.summary}</span></Go></li>)}</ul></section>) : null })}
      <div className={c.end} />
    </div>
  )
}
