import { useEffect, useId, useMemo, useRef, useState, type KeyboardEvent } from 'react'
import { Clock, Search as SearchIcon, X } from 'lucide-react'
import { useNavigate } from 'react-router'
import { didYouMean, placeOf, related, search, searchIndex, whereTo, type SearchEntry, type SearchKind } from '@/lib/search'
import { useStore } from '@/lib/store'
import { useLearning } from '@/learning/store'
import { IconButton } from '../ui/controls'
import { Go } from '../ui/Go'
import { place, places, type PlaceId } from './nav'
import s from './search.module.css'

/** The scopes of the search are the places of the navigation. */
const scopes = places.filter((p) => p.id !== 'home')
const ownKinds = new Set<SearchKind>(['Note', 'Saved', 'My path', 'My project'])
const starters = ['lesson-how-wifi-works', 'experiment-led-circuit', 'device-smartwatch', 'domain-electronics', 'path-computer-from-zero', 'page-/atlas'].map((id) => searchIndex.find((e) => e.id === id)!)
const action: Partial<Record<SearchKind, string>> = { Lesson: 'start the lesson', Lab: 'open the lab', Experiment: 'open the experiment', Visualization: 'see it work', Device: 'look inside', Story: 'follow the story', Comparison: 'compare them', Path: 'see the path', Project: 'open the project', Handbook: 'look it up', 'Design exercise': 'calculate it', Engineering: 'open the area', 'Planned lesson': 'see the plan', Note: 'open the note' }

/** The last line of a group leads to all of it. It is a result like the others, so the keyboard reaches it too. */
const more = (id: PlaceId, all: number): SearchEntry => ({ id: `more-${id}`, title: `Show all ${all} in ${place(id).label}`, kind: 'Page', detail: '', href: '' })
/** What belongs to the learner, in the shape of the index. */
function useMine(): SearchEntry[] {
  const notes = useStore((x) => x.notes), bookmarks = useStore((x) => x.bookmarks), paths = useLearning((x) => x.paths), portfolio = useLearning((x) => x.portfolio)
  return useMemo(() => [
    ...notes.map((n) => { const first = n.body.trim().split('\n')[0].replace(/^#+\s*/, ''); return { id: `note-${n.id}`, title: n.title || first.slice(0, 80) || 'A note', kind: 'Note' as const, detail: n.body.slice(0, 400), href: `/learning/notes?note=${n.id}`, keywords: `${n.tags.join(' ')} ${n.folder} ${n.about?.title ?? ''} ${n.body.slice(400, 4000)}` } }),
    ...paths.filter((p) => p.status !== 'archived').map((p) => ({ id: `mypath-${p.id}`, title: p.name, kind: 'My path' as const, detail: p.about || 'A path of your own.', href: `/learning/paths/${p.id}` })),
    ...portfolio.map((p) => ({ id: `myproject-${p.id}`, title: p.name, kind: 'My project' as const, detail: p.about || 'An entry of your portfolio.', href: `/learning/portfolio/${p.id}`, keywords: [...p.technologies, ...p.hardware, ...p.software].join(' ') })),
    ...bookmarks.map((b) => ({ id: `saved-${b.href}`, title: b.title, kind: 'Saved' as const, detail: 'Saved in My Learning.', href: b.href })),
  ], [notes, bookmarks, paths, portfolio])
}

/** One search experience, used by both the palette and the search page. */
export function SearchPanel({ query, onQuery, onOpened, page }: { query: string; onQuery: (q: string) => void; onOpened?: () => void; page?: boolean }) {
  const id = useId()
  const navigate = useNavigate()
  const history = useStore((state) => state.history), { searches, searched, forgetSearches } = useLearning(), mine = useMine()
  const [scope, setScope] = useState<PlaceId>()
  const [active, setActive] = useState(0)
  const list = useRef<HTMLDivElement>(null), box = useRef<HTMLInputElement>(null)

  const recent = useMemo(() => history.slice(0, 4).flatMap((h) => searchIndex.find((e) => e.href === h.href) ?? []), [history])
  const empty = !query.trim(), idle = empty && !scope
  /** What is shown, in groups. Without words: where one has been and good places to start, or the pages of the chosen place. With words: the best match, then a group for each place. */
  const groups = useMemo((): { name: string; id?: PlaceId; all: number; list: SearchEntry[] }[] => {
    if (empty && !scope) return [{ name: 'Recently visited', all: recent.length, list: recent }, { name: 'Good places to start', all: 6, list: starters.filter((e) => !recent.includes(e)) }].filter((g) => g.list.length)
    if (empty) { const own = scope === 'mine' ? mine.slice(0, 20) : []; return [{ name: `In ${place(scope!).label}`, all: 0, list: searchIndex.filter((e) => e.id.startsWith('page-/') && placeOf(e) === scope) }, { name: 'Yours', all: own.length, list: own }].filter((g) => g.list.length) }
    const at = (e: SearchEntry) => (ownKinds.has(e.kind) ? 'mine' : placeOf(e)), every = search(query, undefined, mine)
    // A saved page is in the index as well. It is shown once.
    const found = every.filter((e, i) => (e.kind !== 'Saved' || (every.findIndex((x) => x.href === e.href) === i && !every.some((x) => x !== e && x.href === e.href))) && (!scope || at(e) === scope))
    if (!found.length) return []
    if (scope) return [{ name: place(scope).label, all: found.length, list: found.slice(0, page ? 60 : 30) }]
    const [best, ...rest] = found, most = page ? 8 : 4
    const by = scopes.map((p) => { const own = rest.filter((e) => at(e) === p.id); return { name: p.label, id: p.id, all: own.length, list: own.slice(0, most), rank: own[0] ? rest.indexOf(own[0]) : Infinity } }).filter((g) => g.all).sort((a, b) => a.rank - b.rank)
    const other = rest.filter((e) => !at(e) || at(e) === 'home')
    return [{ name: 'Best match', all: 1, list: [best] }, ...by, ...(other.length ? [{ name: 'Substrate', all: other.length, list: other.slice(0, most) }] : [])]
  }, [query, scope, page, mine, empty, recent])
  const results = groups.flatMap((g) => (g.id && g.all > g.list.length ? [...g.list, more(g.id, g.all)] : g.list))
  const current = results[Math.min(active, results.length - 1)] as SearchEntry | undefined
  const meant = useMemo(() => (!empty && !groups.length ? didYouMean(query) : undefined), [query, groups, empty]), near = useMemo(() => (current?.href && !empty ? related(current) : []), [current, empty])

  useEffect(() => setActive(0), [query, scope])

  const remember = () => { if (query.trim().length > 1) searched(query.trim().slice(0, 100)) }
  const open = (entry: SearchEntry) => {
    if (entry.id.startsWith('more-')) { setScope(entry.id.slice(5) as PlaceId); box.current?.focus(); return }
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
    if (e.altKey && (e.key === 'ArrowRight' || e.key === 'ArrowLeft')) { e.preventDefault(); const all = [undefined, ...scopes.map((p) => p.id)]; setScope(all[(all.indexOf(scope) + (e.key === 'ArrowRight' ? 1 : -1) + all.length) % all.length]); return }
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
      <div className={s.filters} role="group" aria-label="Search in">
        <button type="button" aria-pressed={!scope} onClick={() => setScope(undefined)}>Everything</button>
        {scopes.map((p) => { const { icon: Icon } = p; return <button key={p.id} type="button" aria-pressed={scope === p.id} onClick={() => { setScope(p.id); box.current?.focus() }}><Icon size={15} strokeWidth={1.8} aria-hidden />{p.label}</button> })}
      </div>
      {idle && searches.length > 0 && <div className={s.past} role="group" aria-label="Recent searches"><Clock size={15} strokeWidth={1.75} aria-hidden />{searches.slice(0, 6).map((x) => <button key={x} type="button" onClick={() => again(x)}>{x}</button>)}<IconButton label="Forget recent searches" onClick={forgetSearches}><X size={15} /></IconButton></div>}
      <div className={s.results}>
        <div ref={list} id={`${id}-list`} className={s.list} role="listbox" aria-label="Results">
          {groups.map((g) => (
            <div key={g.name} role="group" aria-label={g.name}>
              <div className={s.heading} role="presentation">{g.name}</div>
              {(g.id && g.all > g.list.length ? [...g.list, results.find((x) => x.id === `more-${g.id}`)!] : g.list).map((entry) => { const i = results.indexOf(entry); return (
                <div key={entry.id} id={`${id}-${entry.id}`} data-index={i} role="option" aria-selected={entry === current} className={s.option} data-more={!entry.href || undefined} onPointerMove={() => setActive(i)} onClick={() => open(entry)}>
                  <strong>{entry.title}</strong>{entry.href && <><small>{entry.kind}</small><span>{entry.detail}</span></>}
                </div>
              ) })}
            </div>
          ))}
          {!results.length && <p className={s.none}>Nothing matches “{query}”{scope ? ` in ${place(scope).label}` : ''}. {scope ? <button type="button" className="link" onClick={() => setScope(undefined)}>Search everything</button> : meant ? <button type="button" className="link" onClick={() => again(meant)}>Search for “{meant}”</button> : 'Try a shorter word.'}</p>}
        </div>
        {current?.href && (
          <div className={s.preview} data-tone={current.tone}>
            <span className={s.where}>{whereTo(current)}</span>
            <h3>{current.title}</h3>
            <p>{current.detail.length > 260 ? `${current.detail.slice(0, 260)}…` : current.detail}</p>
            {near.length > 0 && <p className={s.near}><span>Close to it</span>{near.map((x) => <Go key={x.href} className="link" to={x.href} onClick={() => { remember(); onOpened?.() }}>{x.title}</Go>)}</p>}
            <small>Enter to {action[current.kind] ?? 'open'}. Up and down to move, Alt with left or right to change the place, Escape to close.</small>
          </div>
        )}
      </div>
      <p className="sr-only" role="status">{idle ? '' : `${results.length} results`}</p>
    </div>
  )
}
