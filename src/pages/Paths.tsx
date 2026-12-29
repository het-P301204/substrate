import { useState, useSyncExternalStore } from 'react'
import { Check } from 'lucide-react'
import { useSearchParams } from 'react-router'
import { assumedBy, domain, domainsIn, formatHours, formatMinutes, levels, lessonsOf, minutesOf, pathGroups, paths, strata, topic, topicHref, topicsInPath, type LearningPath, type PathModule } from '@/content'
import { usePage, useTokens } from '@/lib/hooks'
import { useStore } from '@/lib/store'
import { moduleStatus } from '@/lib/topics'
import { Meter } from '@/components/ui/blocks'
import { Stage } from '@/components/stage/kit'
import { Button, ButtonLink } from '@/components/ui/controls'
import { Go } from '@/components/ui/Go'
import OptionWheel from '@/reactbits/OptionWheel/OptionWheel'
import s from './paths.module.css'

/** Modules run left to right. Height shows the layer, with two tracks in each so that neighbours do not collide. */
function layout(path: LearningPath) {
  const step = 850 / (path.modules.length - 1)
  return path.modules.map((m, i) => {
    const layer = domain(m.domain).stratum
    const track = domainsIn(layer).findIndex((d) => d.id === m.domain) % 2
    return { m, x: 150 + i * step, y: 409 - strata.findIndex((x) => x.id === layer) * 98 + (track ? 30 : 64), above: i % 2 === 1 }
  })
}

function PathMap({ path, selected, onSelect }: { path: LearningPath; selected: PathModule; onSelect: (id: string) => void }) {
  const progress = useStore((state) => state.topics)
  const stops = layout(path)
  const track = stops.map(({ x, y }, i) => {
    if (!i) return `M${x} ${y}`
    const from = stops[i - 1]
    const half = (x - from.x) / 2
    return `C${from.x + half} ${from.y} ${x - half} ${y} ${x} ${y}`
  }).join('')
  return (
    <div className={s.mapScroll} tabIndex={0} role="region" aria-label="Map of this path">
      <svg viewBox="0 0 1130 524" className={`art ${s.map}`} role="group" aria-label={`${path.name}, ${stops.length} modules`}>
        {strata.map((layer, i) => <g key={layer.id} data-tone={layer.id}><rect x="0" y={409 - i * 98} width="1130" height="96" className={s.band} /><text x="16" y={409 - i * 98 + 24} className={s.bandName}>{layer.name}</text></g>)}
        <path d={track} className={s.track} data-tone={path.tone} data-on />
        <path key={path.id} d={track} className={s.pulse} pathLength={100} data-tone={path.tone} />
        {stops.map(({ m, x, y, above }) => {
          const status = moduleStatus(m.topics, progress)
          return (
            <g key={m.id} transform={`translate(${x} ${y})`} className={s.station} data-tone={path.tone} data-on data-status={status} role="button" tabIndex={0} aria-pressed={selected.id === m.id} aria-label={m.title}
              onClick={() => onSelect(m.id)} onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onSelect(m.id) } }}>
              <circle r="24" className={s.stationHit} />
              <rect x={-9} y={-15} width={18} height={30} rx={9} />
              {status === 'done' && <path d="M-4.5 0l3.5 3.5L5-4" />}
              {status === 'started' && <circle r="3.5" className="fill" />}
              <text y={above ? -23 : 31} textAnchor="middle">{m.title}</text>
            </g>
          )
        })}
      </svg>
    </div>
  )
}

/** The wheel needs a mouse and room. Elsewhere the list of the browser is better. */
const roomy = typeof matchMedia === 'undefined' ? undefined : matchMedia('(min-width: 1240px) and (hover: hover)')
const useWheel = () => useSyncExternalStore((f) => { roomy?.addEventListener('change', f); return () => roomy?.removeEventListener('change', f) }, () => !!roomy?.matches, () => false)

export function Component() {
  const wheel = useWheel(), ink = useTokens(['text', 'text-2'])
  const [params, setParams] = useSearchParams()
  const path = paths.find((p) => p.id === params.get('path')) ?? paths[0]
  usePage(params.has('path') ? path.name : 'Learning paths', [{ label: 'Learning paths', to: '/paths' }, ...(params.has('path') ? [{ label: path.name }] : [])], params.has('path') ? { href: `/paths?path=${path.id}`, title: path.name, type: 'path' } : undefined, path.tone)
  const { topics: progress, setTopic } = useStore()
  const [picked, setPicked] = useState<string>()
  const wanted = picked ?? params.get('module')
  const current = path.modules.find((m) => m.id === wanted) ?? path.modules.find((m) => moduleStatus(m.topics, progress) !== 'done') ?? path.modules[0]
  const done = (id: string) => progress[id] === 'done'

  const all = topicsInPath(path)
  const total = minutesOf(all)
  const left = minutesOf(all.filter((id) => !done(id)))
  const range = all.map((id) => topic(id).level)
  const [low, high] = [Math.min(...range), Math.max(...range)] as (1 | 2 | 3 | 4)[]
  const before = assumedBy(path)
  const ready = current.topics.flatMap((id) => lessonsOf(topic(id))).filter((l) => l.content)
  const finished = current.topics.every(done)

  const choose = (id: string) => {
    setParams({ path: id }, { replace: true, preventScrollReset: true })
    setPicked(undefined)
  }

  return (
    <>
      <Stage ground="strings" read="all" tone={path.tone} className={s.top}>
        <div className={s.choose} ref={(box) => box?.querySelector('[role=listbox]')?.setAttribute('aria-label', 'Learning paths')}>
          <p id="choose-path" className={s.hint}>{paths.length} paths. Each crosses several domains to answer one question.</p>
          {wheel ? <OptionWheel items={paths.map((p) => p.name)} defaultSelected={paths.indexOf(path)} onChange={(i) => { if (paths[i].id !== path.id) choose(paths[i].id) }} side="left" textColor={ink['text-2']} activeColor={ink.text} fontSize={1.4} spacing={1.8} curve={0.5} tilt={2.2} blur={0} fade={0.13} inset={14} minOpacity={0.3} loop className={s.wheel} />
            : <label className={s.pick}><span className="sr-only">Path</span><select value={path.id} onChange={(e) => choose(e.target.value)}>{(Object.keys(pathGroups) as LearningPath['group'][]).map((g) => <optgroup key={g} label={pathGroups[g]}>{paths.filter((p) => p.group === g).map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}</optgroup>)}</select></label>}
        </div>
        <div className={s.about} aria-live="polite">
          <p className="data">{pathGroups[path.group]}</p>
          <h1>{path.name}</h1>
          <p className="voice">{path.promise}</p>
          <dl className={s.facts}>
            <div><dt>{left === total ? 'In all' : 'Left'}</dt><dd>{left ? formatHours(left) : 'Complete'}</dd></div>
            <div><dt>Stops</dt><dd>{path.modules.filter((m) => moduleStatus(m.topics, progress) === 'done').length} of {path.modules.length}</dd></div>
            <div><dt>Topics</dt><dd>{all.length}</dd></div>
            <div><dt>Level</dt><dd>{low === high ? levels[low].name : `${levels[low].name} to ${levels[high].name.toLowerCase()}`}</dd></div>
          </dl>
          <div className={s.go}><ButtonLink variant="primary" to={`/learning/tracks/${path.id}`}>Follow it</ButtonLink><p className="small muted">With its experiments, dates and an order of your own.</p></div>
        </div>
      </Stage>
      <PathMap path={path} selected={current} onSelect={setPicked} />
      <section className={`wrap ${s.detail}`} data-tone={path.tone}>
        <div>
          <h2>Stop by stop</h2>
          <Meter label={path.name} steps={path.modules.map((m) => moduleStatus(m.topics, progress) ?? 'todo')} />
          <div className={s.before}>
            <h3>Before you start</h3>
            {before.length
              ? <p>You should already understand {before.map((t, i) => <span key={t.id}>{i > 0 && (i === before.length - 1 ? ' and ' : ', ')}<Go className="link" to={topicHref(t)}>{t.name}</Go>{done(t.id) && <Check size={14} strokeWidth={2.5} aria-label="(understood)" />}</span>)}, along with what they build on.</p>
              : <p>Nothing. This path teaches everything it uses.</p>}
          </div>
          <ol className={s.modules}>
            {path.modules.map((m) => {
              const status = moduleStatus(m.topics, progress)
              return (
                <li key={m.id} data-status={status}>
                  <button type="button" aria-pressed={m.id === current.id} onClick={() => setPicked(m.id)}>
                    <span className={s.dot}>{status === 'done' && <Check size={13} strokeWidth={2.5} aria-label="Done" />}</span>
                    <span className={s.moduleName}>{m.title}</span>
                    <span className="small muted">{formatMinutes(minutesOf(m.topics))}</span>
                  </button>
                </li>
              )
            })}
          </ol>
        </div>
        <aside className={s.module} aria-live="polite" data-tone={domain(current.domain).stratum}>
          <Go to={`/explore/${current.domain}`} className="small link">{domain(current.domain).name}</Go>
          <h3>{current.title}</h3>
          <p>{current.objective}.</p>
          <fieldset className={s.topics}>
            <legend>Tick what you understand</legend>
            <ul>
              {current.topics.map((id) => (
                <li key={id}>
                  <input type="checkbox" checked={done(id)} onChange={(e) => { setPicked(current.id); setTopic(id, e.target.checked ? 'done' : undefined) }} aria-label={`I understand ${topic(id).name}`} />
                  <Go to={topicHref(topic(id))}>{topic(id).name}</Go>
                  <span className="small muted">{formatMinutes(topic(id).minutes)}</span>
                </li>
              ))}
            </ul>
          </fieldset>
          {ready.length > 0 && <ul className={s.ready}>{ready.map((l) => <li key={l.id}><Go to={`/learn/${l.content}`} className="link">Read: {l.title}</Go></li>)}</ul>}
          <p className="small muted">{ready.length ? 'The other lessons here are' : 'The lessons here are'} planned, not written yet. Each topic page shows what they will teach.</p>
          {finished && current !== path.modules.at(-1) && <Button onClick={() => setPicked(path.modules[path.modules.indexOf(current) + 1].id)}>Next: {path.modules[path.modules.indexOf(current) + 1].title}</Button>}
        </aside>
      </section>
      <section className={`wrap ${s.outcomes}`} data-tone={path.tone}>
        <div><h2>What you will be able to do</h2><ul>{path.objectives.map((x) => <li key={x}>{x}</li>)}</ul></div>
        <div><h2>You have finished when you can</h2><ul>{path.completion.map((x) => <li key={x}>{x}</li>)}</ul></div>
      </section>
    </>
  )
}
