import { useEffect, useId, useMemo, useRef, useState, type KeyboardEvent } from 'react'
import { Clock, Search as SearchIcon, X } from 'lucide-react'
import { useNavigate } from 'react-router'
import { stratum } from '@/content'
import { didYouMean, related, search, searchIndex, type SearchEntry, type SearchKind } from '@/lib/search'
import { useStore } from '@/lib/store'
import { useLearning } from '@/learning/store'
import { IconButton } from '../ui/controls'
import { Go } from '../ui/Go'
import s from './search.module.css'

/** One filter may stand for several kinds, so that what belongs to the learner is found next to what came with the app. */
const kinds: { kind?: SearchKind; also?: SearchKind[]; label: string }[] = [
  { label: 'Everything' }, { kind: 'Lesson', label: 'Lessons' }, { kind: 'Note', label: 'Notes' }, { kind: 'Saved', label: 'Saved' }, { kind: 'Domain', label: 'Domains' }, { kind: 'Subject', label: 'Subjects' }, { kind: 'Chapter', label: 'Chapters' }, { kind: 'Topic', label: 'Topics' }, { kind: 'Path', also: ['My path'], label: 'Paths' }, { kind: 'Device', label: 'Devices' }, { kind: 'Lab', label: 'Labs' }, { kind: 'Experiment', label: 'Experiments' }, { kind: 'Visualization', label: 'Visualizations' }, { kind: 'Project', also: ['My project'], label: 'Projects' }, { kind: 'Handbook', label: 'Handbook' }, { kind: 'Story', label: 'Stories' }, { kind: 'Component', label: 'Components' },
  { kind: 'Protocol', label: 'Protocols' }, { kind: 'Language', label: 'Languages' }, { kind: 'Term', label: 'Terms' }, { kind: 'Planned lesson', label: 'Planned lessons' },
]
const starters = ['lesson-how-wifi-works', 'experiment-led-circuit', 'device-smartwatch', 'domain-electronics', 'path-computer-from-zero', 'page-atlas'].map((id) => searchIndex.find((e) => e.id === id)!)
const action: Partial<Record<SearchKind, string>> = { Lesson: 'start the lesson', Lab: 'open the lab', Experiment: 'open the experiment', Visualization: 'see it work', Device: 'look inside', Story: 'follow the story', Comparison: 'compare them', Path: 'see the path', Project: 'open the project', Handbook: 'look it up', 'Design exercise': 'calculate it', Engineering: 'open the area', 'Planned lesson': 'see the plan', Note: 'open the note' }

/** What belongs to the learner, in the shape of the index. */
function useMine(): SearchEntry[] {
  const notes = useStore((x) => x.notes), bookmarks = useStore((x) => x.bookmarks), paths = useLearning((x) => x.paths), portfolio = useLearning((x) => x.portfolio)
  return useMemo(() => [
    ...notes.map((n) => { const first = n.body.trim().split('\n')[0].replace(/^#+\s*/, ''); return { id: `note-${n.id}`, title: n.title || first.slice(0, 80) || 'A note', kind: 'Note' as const, detail: n.body.slice(0, 400), href: `/learning/notes?note=${n.id}`, keywords: `${n.tags.join(' ')} ${n.folder} ${n.about?.title ?? ''} ${n.body.slice(400, 4000)}` } }),
    ...paths.filter((p) => p.status !== 'archived').map((p) => ({ id: `mypath-${p.id}`, title: p.name, kind: 'My path' as const, detail: p.about || 'A path of your own.', href: `/learning/paths/${p.id}` })),
    ...portfolio.map((p) => ({ id: `myproject-${p.id}`, title: p.name, kind: 'My project' as const, detail: p.about || 'An entry of your portfolio.', href: `/learning/portfolio/${p.id}`, keywords: [...p.technologies, ...p.hardware, ...p.software].join(' ') })),
    ...bookmarks.map((b) => ({ id: `saved-${b.href}`, title: b.title, kind: 'Saved' as const, detail: 'Saved in your library.', href: b.href })),
  ], [notes, bookmarks, paths, portfolio])
}

/** One search experience, used by both the palette and the search page. */
export function SearchPanel({ query, onQuery, onOpened, page }: { query: string; onQuery: (q: string) => void; onOpened?: () => void; page?: boolean }) {
  const id = useId()
  const navigate = useNavigate()
  const history = useStore((state) => state.history), { searches, searched, forgetSearches } = useLearning(), mine = useMine()
  const [kind, setKind] = useState<SearchKind>()
  const [active, setActive] = useState(0)
  const list = useRef<HTMLDivElement>(null), box = useRef<HTMLInputElement>(null)

  const recent = useMemo(() => history.slice(0, 4).flatMap((h) => searchIndex.find((e) => e.href === h.href) ?? []), [history])
  const idle = !query.trim() && !kind
  const found = useMemo(() => {
    const also = kinds.find((k) => k.kind === kind)?.also ?? [], all = kind ? [...also.flatMap((k) => search(query, k, mine)), ...search(query, kind, mine)] : search(query, undefined, mine)
    // A saved page is also in the index. Without the filter it is shown once.
    return (kind === 'Saved' ? all : all.filter((e, i) => e.kind !== 'Saved' || all.findIndex((x) => x.href === e.href) === i && !all.some((x) => x !== e && x.href === e.href))).slice(0, page ? 60 : 30)
  }, [query, kind, page, mine])
  const results = idle ? [...recent, ...starters.filter((e) => !recent.includes(e))] : found
  const current = results[Math.min(active, results.length - 1)] as SearchEntry | undefined
  const meant = useMemo(() => (query.trim() && !found.length ? didYouMean(query) : undefined), [query, found]), near = useMemo(() => (current && !idle ? related(current) : []), [current, idle])

  useEffect(() => setActive(0), [query, kind])

  const remember = () => { if (query.trim().length > 1) searched(query.trim().slice(0, 100)) }
  const open = (entry: SearchEntry) => {
    remember()
    onOpened?.()
    navigate(entry.href, { viewTransition: true })
  }
  const move = (to: number) => {
    const next = (to + results.length) % results.length
    setActive(next)
    list.current?.querySelector(`[data-index="${next}"]`)?.scrollIntoView({ block: 'nearest' })
  }
  const onKeyDown = (e: KeyboardEvent) => {
    if (e.nativeEvent.isComposing) return
    if (e.altKey && (e.key === 'ArrowRight' || e.key === 'ArrowLeft')) { e.preventDefault(); const at = kinds.findIndex((k) => k.kind === kind); setKind(kinds[(at + (e.key === 'ArrowRight' ? 1 : -1) + kinds.length) % kinds.length].kind); return }
    if (!results.length) return
    const keys: Record<string, () => void> = {
      ArrowDown: () => move(active + 1), ArrowUp: () => move(active - 1),
      Enter: () => current && open(current),
    }
    if (keys[e.key] && !e.altKey) { e.preventDefault(); keys[e.key]() }
  }
  const again = (text: string) => { onQuery(text); box.current?.focus() }

  return (
    <div className={page ? s.page : undefined}>
      <label className={s.field}>
        <SearchIcon size={20} strokeWidth={1.75} aria-hidden />
        <input ref={box} autoFocus value={query} onChange={(e) => onQuery(e.target.value)} onKeyDown={onKeyDown} placeholder="A device, a word, a question you have" spellCheck={false}
          role="combobox" aria-label="Search everything" aria-expanded aria-controls={`${id}-list`} aria-autocomplete="list" aria-activedescendant={current && `${id}-${current.id}`} />
      </label>
      <div className={s.filters} role="group" aria-label="Show only">
        {kinds.map((k) => <button key={k.label} type="button" aria-pressed={kind === k.kind} onClick={() => setKind(k.kind)}>{k.label}</button>)}
      </div>
      {idle && searches.length > 0 && <div className={s.past} role="group" aria-label="Recent searches"><Clock size={15} strokeWidth={1.75} aria-hidden />{searches.slice(0, 6).map((x) => <button key={x} type="button" onClick={() => again(x)}>{x}</button>)}<IconButton label="Forget recent searches" onClick={forgetSearches}><X size={15} /></IconButton></div>}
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
          {!results.length && <p className={s.none}>{kind && !query.trim() ? (kind === 'Note' ? 'You have not written a note yet.' : kind === 'Saved' ? 'Nothing is saved yet. The bookmark at the top of a page saves it.' : 'Nothing here.') : <>Nothing matches “{query}”{kind ? ' here' : ''}. {meant ? <button type="button" className="link" onClick={() => again(meant)}>Search for “{meant}”</button> : 'Try a shorter word, or choose Everything.'}</>}</p>}
        </div>
        {current && (
          <div className={s.preview} data-tone={current.tone}>
            <span className="small muted">{current.kind}{current.tone && ` in ${stratum(current.tone).name}`}</span>
            <h3>{current.title}</h3>
            <p>{current.detail.length > 260 ? `${current.detail.slice(0, 260)}…` : current.detail}</p>
            {near.length > 0 && <p className={s.near}><span>Close to it</span>{near.map((x) => <Go key={x.href} className="link" to={x.href} onClick={() => { remember(); onOpened?.() }}>{x.title}</Go>)}</p>}
            <small>Enter to {action[current.kind] ?? 'open'}. Up and down move, Alt with left or right changes the filter.</small>
          </div>
        )}
      </div>
      <p className="sr-only" role="status">{idle ? '' : `${results.length} results`}</p>
    </div>
  )
}
