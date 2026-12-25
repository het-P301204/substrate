import { useState } from 'react'
import { useSearchParams } from 'react-router'
import { domains, domainsIn, levels, strata, topics, type DomainId, type Level } from '@/content'
import { useTyped } from '@/lib/hooks'
import { useStore } from '@/lib/store'
import { filterTopics, lengths, type Availability, type Length } from '@/lib/topics'
import { Button } from '@/components/ui/controls'
import { TopicList } from './TopicRow'
import s from './topics.module.css'

const keys = ['q', 'domain', 'level', 'time', 'needs', 'status'] as const
type Key = (typeof keys)[number]
const PAGE = 24

/** Every topic, narrowed by what you want and what you already know. Filters live in the address, so a view can be saved. */
export function TopicIndex() {
  const [params, setParams] = useSearchParams()
  const progress = useStore((state) => state.topics)
  const [all, setAll] = useState(false)
  const get = (key: Key) => params.get(key) ?? ''
  const set = (key: Key, value: string) => {
    setAll(false)
    setParams((old) => { if (value) old.set(key, value); else old.delete(key); return old }, { replace: true, preventScrollReset: true })
  }
  const [text, setText] = useTyped(get('q'), (q) => set('q', q))
  const found = filterTopics({
    text: get('q'), domain: domains.find((d) => d.id === get('domain'))?.id as DomainId | undefined, level: (Number(get('level')) in levels ? Number(get('level')) : undefined) as Level | undefined,
    length: get('time') in lengths ? get('time') as Length : undefined, needs: (['none', 'ready'] as const).find((x) => x === get('needs')),
    status: (['planned', 'available', 'completed'] as Availability[]).find((x) => x === get('status')),
  }, progress)
  const active = keys.some(get)
  const select = (key: Key, label: string, any: string, options: [string, string][]) => (
    <label><span>{label}</span>
      <select value={get(key)} onChange={(e) => set(key, e.target.value)}><option value="">{any}</option>{options.map(([value, name]) => <option key={value} value={value}>{name}</option>)}</select>
    </label>
  )
  return (
    <div className={s.index}>
      <div className={s.filters} role="group" aria-label="Filter topics">
        <label className={s.text}><span>Words</span><input type="search" value={text} onChange={(e) => setText(e.target.value)} placeholder="Such as battery or encryption" /></label>
        <label><span>Domain</span>
          <select value={get('domain')} onChange={(e) => set('domain', e.target.value)}><option value="">All twelve</option>{strata.map((layer) => <optgroup key={layer.id} label={layer.name}>{domainsIn(layer.id).map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}</optgroup>)}</select>
        </label>
        {select('level', 'Difficulty', 'Any level', Object.entries(levels).map(([n, l]) => [n, l.name]))}
        {select('time', 'Time', 'Any length', Object.entries(lengths).map(([id, l]) => [id, l.label]))}
        {select('needs', 'Needs first', 'Anything', [['none', 'Nothing at all'], ['ready', 'Only what I know']])}
        {select('status', 'Status', 'Any status', [['available', 'Something to read'], ['planned', 'Planned'], ['completed', 'Understood']])}
      </div>
      <p className={s.count}><span role="status">{found.length === topics.length ? `All ${topics.length} topics` : `${found.length} of ${topics.length} topics`}</span>{active && <button type="button" className="link" onClick={() => { setAll(false); setParams({}, { replace: true, preventScrollReset: true }) }}>Clear filters</button>}</p>
      {get('level') && levels[Number(get('level')) as Level] && <p className="small muted">{levels[Number(get('level')) as Level].name}: {levels[Number(get('level')) as Level].meaning.toLowerCase()}</p>}
      {found.length ? <TopicList topics={all ? found : found.slice(0, PAGE)} showDomain={!get('domain')} /> : (
        <p className={s.none}>{get('status') === 'completed' ? 'You have not marked any topic as understood yet. You can do that on any topic page.' : 'No topic fits all of these. Loosen one of the filters.'}</p>
      )}
      {!all && found.length > PAGE && <div><Button onClick={() => setAll(true)}>Show all {found.length}</Button></div>}
    </div>
  )
}
