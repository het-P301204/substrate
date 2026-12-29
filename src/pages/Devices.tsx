import { Search } from 'lucide-react'
import { useSearchParams } from 'react-router'
import { categories, category, devices, getSubject, levels, topic, type CategoryId } from '@/content'
import { recommend, visited } from '@/devices/device-explorer/recommend'
import { DeviceArt } from '@/illustrations/DeviceArt'
import { timeAgo, usePage, useTyped } from '@/lib/hooks'
import { useStore } from '@/lib/store'
import { normalise } from '@/lib/text'
import { Go } from '@/components/ui/Go'
import { Dossiers, Stories } from './machines/Editions'
import { Opening } from './machines/Opening'
import { Found, Vitrines } from './machines/Vitrines'
import s from './devices.module.css'

const haystack = new Map(devices.map((d) => [d.id, normalise([d.name, d.question, d.summary, d.keywords, ...d.parts.map((p) => p.name), ...(d.inner?.parts.map((p) => p.name) ?? []), ...d.topics.map((id) => `${topic(id).name} ${getSubject(topic(id).subject)!.name}`)].join(' '))]))
const levelsUsed = [...new Set(devices.map((d) => d.level))].sort()

/** Three devices with a reason, and the last ones opened. */
function OpenNext() {
  const { history, topics } = useStore(), lately = visited(history).slice(0, 4)
  return (
    <div className={`wrap ${s.next}`} data-lately={lately.length > 0}>
      <section><h2>{lately.length ? 'You might open next' : 'Start with one of these'}</h2><ul className={s.suggest}>{recommend(history, topics).map(({ device: d, why }) => <li key={d.id}><Go to={`/how-things-work/${d.id}`} data-xray><DeviceArt device={d} xray="hover" /><span><strong>{d.name}</strong><span>{why}</span></span></Go></li>)}</ul></section>
      {lately.length > 0 && <section><h2>Recently explored</h2><ul className={s.lately}>{lately.map((d) => <li key={d.id}><Go to={`/how-things-work/${d.id}`}>{d.name}<time>{timeAgo(history.find((h) => h.href === `/how-things-work/${d.id}`)!.at)}</time></Go></li>)}</ul></section>}
    </div>
  )
}

/** Every device. Filters live in the address, and a filtered list is a plain one. */
function Collection() {
  const [params, setParams] = useSearchParams()
  const get = (key: string) => params.get(key) ?? ''
  const set = (key: string, value: string) => setParams((old) => { if (value) old.set(key, value); else old.delete(key); return old }, { replace: true, preventScrollReset: true })
  const [text, setText] = useTyped(get('q'), (q) => set('q', q))
  const words = normalise(get('q')).split(' ').filter(Boolean), active = !!(words.length || get('category') || get('level'))
  const found = devices.filter((d) => (!get('category') || d.category === get('category')) && (!get('level') || d.level === Number(get('level'))) && words.every((w) => haystack.get(d.id)!.includes(w)))
  const shelf = categories.some((x) => x.id === get('category')) ? category(get('category') as CategoryId) : undefined
  return (
    <section id="devices" className={`wrap ${s.collection}`} aria-labelledby="devices-name">
      <div className={s.bar}>
        <h2 id="devices-name">{shelf ? shelf.name : 'The collection'}</h2>
        <p><span role="status">{active ? `${found.length} of ${devices.length} devices` : `All ${devices.length} devices`}</span>{active && <button type="button" className="link" onClick={() => { setText(''); setParams({}, { replace: true, preventScrollReset: true }) }}>Clear filters</button>}</p>
        <div className={s.filters} role="group" aria-label="Filter devices">
          <label className={s.search}><Search size={17} strokeWidth={1.8} aria-hidden /><span className="sr-only">Words</span><input type="search" value={text} onChange={(e) => setText(e.target.value)} placeholder="A device, a part or a topic" /></label>
          <label><span className="sr-only">Category</span><select value={get('category')} onChange={(e) => set('category', e.target.value)}><option value="">All ten categories</option>{categories.map((x) => <option key={x.id} value={x.id}>{x.name}</option>)}</select></label>
          <label><span className="sr-only">Difficulty</span><select value={get('level')} onChange={(e) => set('level', e.target.value)}><option value="">Any level</option>{levelsUsed.map((n) => <option key={n} value={n}>{levels[n].name}</option>)}</select></label>
        </div>
      </div>
      {!active ? <Vitrines /> : found.length ? <Found list={found} /> : <p className={s.none}>No device fits all of these. Try another word, or clear a filter.</p>}
    </section>
  )
}

export function Component() {
  usePage('How things work', [{ label: 'How things work' }])
  const [params] = useSearchParams(), { history, topics } = useStore()
  const filtered = ['q', 'category', 'level'].some((x) => params.has(x))
  return (
    <div data-tone="machines" className={s.page}>
      <Opening first={recommend(history, topics)[0].device.id} />
      {!filtered && <OpenNext />}
      <Collection />
      <Stories />
      <Dossiers />
    </div>
  )
}
