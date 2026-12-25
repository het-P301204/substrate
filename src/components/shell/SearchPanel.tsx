import { useEffect, useId, useMemo, useRef, useState, type KeyboardEvent } from 'react'
import { Search as SearchIcon } from 'lucide-react'
import { useNavigate } from 'react-router'
import { stratum } from '@/content'
import { search, searchIndex, type SearchEntry, type SearchKind } from '@/lib/search'
import { useStore } from '@/lib/store'
import s from './search.module.css'

const kinds: { kind?: SearchKind; label: string }[] = [
  { label: 'Everything' }, { kind: 'Domain', label: 'Domains' }, { kind: 'Subject', label: 'Subjects' }, { kind: 'Topic', label: 'Topics' }, { kind: 'Path', label: 'Paths' }, { kind: 'Device', label: 'Devices' }, { kind: 'Experiment', label: 'Experiments' }, { kind: 'Visualization', label: 'Visualizations' }, { kind: 'Project', label: 'Projects' }, { kind: 'Handbook', label: 'Handbook' }, { kind: 'Story', label: 'Stories' }, { kind: 'Component', label: 'Components' },
  { kind: 'Protocol', label: 'Protocols' }, { kind: 'Language', label: 'Languages' }, { kind: 'Term', label: 'Terms' }, { kind: 'Planned lesson', label: 'Planned lessons' },
]
const starters = ['lesson-how-wifi-works', 'experiment-led-circuit', 'device-smartwatch', 'domain-electronics', 'path-computer-from-zero', 'page-atlas'].map((id) => searchIndex.find((e) => e.id === id)!)
const action: Partial<Record<SearchKind, string>> = { Lesson: 'start the lesson', Lab: 'open the lab', Experiment: 'open the experiment', Visualization: 'see it work', Device: 'look inside', Story: 'follow the story', Comparison: 'compare them', Path: 'see the path', Project: 'open the project', Handbook: 'look it up', 'Design exercise': 'calculate it', Engineering: 'open the area', 'Planned lesson': 'see the plan' }

/** One search experience, used by both the palette and the search page. */
export function SearchPanel({ query, onQuery, onOpened, page }: { query: string; onQuery: (q: string) => void; onOpened?: () => void; page?: boolean }) {
  const id = useId()
  const navigate = useNavigate()
  const history = useStore((state) => state.history)
  const [kind, setKind] = useState<SearchKind>()
  const [active, setActive] = useState(0)
  const list = useRef<HTMLDivElement>(null)

  const recent = useMemo(() => history.slice(0, 4).flatMap((h) => searchIndex.find((e) => e.href === h.href) ?? []), [history])
  const idle = !query.trim() && !kind
  const found = useMemo(() => search(query, kind).slice(0, page ? 60 : 30), [query, kind, page])
  const results = idle ? [...recent, ...starters.filter((e) => !recent.includes(e))] : found
  const current = results[Math.min(active, results.length - 1)] as SearchEntry | undefined

  useEffect(() => setActive(0), [query, kind])

  const open = (entry: SearchEntry) => {
    onOpened?.()
    navigate(entry.href, { viewTransition: true })
  }
  const move = (to: number) => {
    const next = (to + results.length) % results.length
    setActive(next)
    list.current?.querySelector(`[data-index="${next}"]`)?.scrollIntoView({ block: 'nearest' })
  }
  const onKeyDown = (e: KeyboardEvent) => {
    if (e.nativeEvent.isComposing || !results.length) return
    const keys: Record<string, () => void> = {
      ArrowDown: () => move(active + 1), ArrowUp: () => move(active - 1),
      Enter: () => current && open(current),
    }
    if (keys[e.key]) { e.preventDefault(); keys[e.key]() }
  }

  return (
    <div className={page ? s.page : undefined}>
      <label className={s.field}>
        <SearchIcon size={20} strokeWidth={1.75} aria-hidden />
        <input autoFocus value={query} onChange={(e) => onQuery(e.target.value)} onKeyDown={onKeyDown} placeholder="A device, a word, a question you have" spellCheck={false}
          role="combobox" aria-label="Search everything" aria-expanded aria-controls={`${id}-list`} aria-autocomplete="list" aria-activedescendant={current && `${id}-${current.id}`} />
      </label>
      <div className={s.filters} role="group" aria-label="Show only">
        {kinds.map((k) => <button key={k.label} type="button" aria-pressed={kind === k.kind} onClick={() => setKind(k.kind)}>{k.label}</button>)}
      </div>
      <div className={s.results}>
        <div ref={list} id={`${id}-list`} className={s.list} role="listbox" aria-label="Results">
          {results.map((entry, i) => (
            <div key={entry.id} role="presentation">
              {idle && i === 0 && recent.length > 0 && <div className={s.heading} role="presentation">Recent</div>}
              {idle && i === recent.length && <div className={s.heading} role="presentation">Good places to start</div>}
              <div id={`${id}-${entry.id}`} data-index={i} role="option" aria-selected={entry === current} className={s.option} onPointerMove={() => setActive(i)} onClick={() => open(entry)}>
                <span>{entry.title}</span><span>{entry.kind}</span>
              </div>
            </div>
          ))}
          {!results.length && <p className={s.none}>Nothing matches “{query}”. Try a shorter word, or choose Everything.</p>}
        </div>
        {current && (
          <div className={s.preview} data-tone={current.tone}>
            <span className="small muted">{current.kind}{current.tone && ` in ${stratum(current.tone).name}`}</span>
            <h3>{current.title}</h3>
            <p>{current.detail}</p>
            <small>Press Enter to {action[current.kind] ?? 'open'}. Arrow keys move.</small>
          </div>
        )}
      </div>
      <p className="sr-only" role="status">{idle ? '' : `${results.length} results`}</p>
    </div>
  )
}
