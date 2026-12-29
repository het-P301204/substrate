import { Check } from 'lucide-react'
import { useSearchParams } from 'react-router'
import { domain, levels, topic } from '@/content'
import { experimentHref, experiments, experimentsIn, room, rooms } from '@/labs/experiments'
import { ExperimentList } from '@/labs/experiments/List'
import { useLab } from '@/labs/persistence/store'
import { useMedia, useTyped } from '@/lib/hooks'
import { normalise } from '@/lib/text'
import { Go } from '@/components/ui/Go'
import s from './index.module.css'

const haystack = new Map(experiments.map((e) => [e.id, normalise([e.title, e.question, e.summary, room(e.lab).name, ...e.topics.map((id) => `${topic(id).name} ${topic(id).keywords.join(' ')}`)].join(' '))]))
type State = 'done' | 'started' | 'new'
const said: Record<State, string> = { done: 'finished', started: 'started', new: 'not tried' }

/** All experiments at once, like the index of a book. */
function Everything({ state }: { state: (id: string) => State }) {
  const narrow = useMedia('(max-width: 720px)')
  return (
    <div className={s.book}>
      {rooms.map((r) => (
        <details key={`${r.id}${narrow}`} open={!narrow} data-tone={domain(r.domain).stratum}>
          <summary tabIndex={narrow ? 0 : -1} onClick={(e) => { if (!narrow) e.preventDefault() }}><h3>{r.name}</h3><small className="data">{experimentsIn(r.id).length}</small></summary>
          <ul>{experimentsIn(r.id).map((e) => { const is = state(e.id); return <li key={e.id}><Go to={experimentHref(e)}><i data-state={is} aria-hidden>{is === 'done' && <Check size={10} strokeWidth={3.4} />}</i><span>{e.title}</span><small className="data">{e.minutes} min<span className="sr-only">, {said[is]}</span></small></Go></li> })}</ul>
        </details>
      ))}
    </div>
  )
}

/** Everything there is to do. A filter turns the index into a list with details. The filters live in the address. */
export function Index() {
  const [params, setParams] = useSearchParams()
  const runs = useLab((x) => x.runs)
  const get = (key: string) => params.get(key) ?? ''
  const set = (key: string, value: string) => setParams((old) => { if (value) old.set(key, value); else old.delete(key); return old }, { replace: true, preventScrollReset: true })
  const [text, setText] = useTyped(get('q'), (q) => set('q', q))
  const words = normalise(get('q')).split(' ').filter(Boolean)
  const state = (id: string): State => (runs[id]?.done ? 'done' : runs[id]?.steps.length || runs[id]?.config ? 'started' : 'new')
  const found = experiments.filter((e) => (!get('lab') || e.lab === get('lab')) && (!get('level') || e.level === Number(get('level'))) && (!get('state') || state(e.id) === get('state')) && words.every((w) => haystack.get(e.id)!.includes(w)))
  const active = !!(words.length || get('lab') || get('level') || get('state'))
  return (
    <section id="experiments" className={s.index}>
      <div className="wrap">
        <div className={s.head}><h2>All experiments</h2><p><span role="status">{active ? `${found.length} of ${experiments.length} experiments` : `${experiments.length} experiments`}</span>{active && <button type="button" className="link" onClick={() => { setText(''); setParams({}, { replace: true, preventScrollReset: true }) }}>Clear filters</button>}</p></div>
        <div className={s.filters} role="group" aria-label="Filter experiments">
          <label><span>Words</span><input type="search" value={text} onChange={(e) => setText(e.target.value)} placeholder="Such as resistor, packet or sensor" /></label>
          <label><span>Laboratory</span><select value={get('lab')} onChange={(e) => set('lab', e.target.value)}><option value="">All fourteen</option>{rooms.map((r) => <option key={r.id} value={r.id}>{r.name}</option>)}</select></label>
          <label><span>Difficulty</span><select value={get('level')} onChange={(e) => set('level', e.target.value)}><option value="">Any level</option>{[...new Set(experiments.map((e) => e.level))].sort().map((n) => <option key={n} value={n}>{levels[n].name}</option>)}</select></label>
          <label><span>Progress</span><select value={get('state')} onChange={(e) => set('state', e.target.value)}><option value="">Everything</option><option value="new">Not tried</option><option value="started">Started</option><option value="done">Finished</option></select></label>
        </div>
        {!active ? <Everything state={state} /> : found.length ? <ExperimentList list={found} where /> : <p className={s.none}>No experiment fits all of these. Try another word, or clear a filter.</p>}
      </div>
    </section>
  )
}
