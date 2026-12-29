import { useSearchParams } from 'react-router'
import { topic } from '@/content'
import { handbook, handbookHref, kinds, type HandbookKind } from '@/engineering'
import { usePage, useTyped } from '@/lib/hooks'
import { normalise } from '@/lib/text'
import { Go } from '@/components/ui/Go'
import { Find, IndexHead, Rail } from './frame'
import f from './frame.module.css'
import s from './handbook.module.css'

const words = new Map(handbook.map((x) => [x.id, normalise(`${x.name} ${x.summary} ${x.keywords ?? ''} ${topic(x.topic).name}`)]))
export function Component() {
  usePage('Handbook', [{ label: 'Hardware engineering', to: '/engineering' }, { label: 'Handbook' }], undefined, 'matter')
  const [params, setParams] = useSearchParams()
  const [text, setText] = useTyped(params.get('q') ?? '', (q) => setParams((old) => { if (q) old.set('q', q); else old.delete('q'); return old }, { replace: true, preventScrollReset: true }))
  const asked = normalise(params.get('q') ?? '').split(' ').filter(Boolean), found = handbook.filter((x) => asked.every((w) => words.get(x.id)!.includes(w)))
  const groups = (Object.keys(kinds) as HandbookKind[]).map((k) => ({ k, list: found.filter((x) => x.kind === k) })).filter((g) => g.list.length)
  return (
    <div data-tone="matter">
      <IndexHead title="Look it up"><p>Short pages on parts, chips, sensors, motors, interfaces and instruments. Values come from published datasheets, and each says which.</p></IndexHead>
      <div className={`wrap ${f.body}`}>
        <Rail label="Kinds" groups={[{ items: groups.map((g) => ({ id: g.k, name: kinds[g.k].name, note: g.list.length })) }]} head={<Find label="Find an entry" value={text} onValue={setText} hint="Such as relay" found={asked.length ? `${found.length} of ${handbook.length}` : `${handbook.length} in all`} />} />
        <div>
          {!found.length && <p className="muted">Nothing fits. Try another word.</p>}
          {groups.map((g) => <section key={g.k} id={g.k} className={f.group}><div className={f.groupHead}><h2>{kinds[g.k].name}</h2><p>{kinds[g.k].about}</p></div><ul className={s.entries}>{g.list.map((x) => <li key={x.id}><Go to={handbookHref(x)}><strong>{x.name}</strong><span>{x.summary}</span></Go></li>)}</ul></section>)}
        </div>
      </div>
    </div>
  )
}
