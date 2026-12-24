import { useState } from 'react'
import { Check } from 'lucide-react'
import { useSearchParams } from 'react-router'
import { domain, formatMinutes, getModule, inSentence, modules, paths, pathsWith, strata, type LearningPath, type PathModule } from '@/content'
import { usePage } from '@/lib/hooks'
import { useStore, type ModuleStatus } from '@/lib/store'
import { Meter, Status } from '@/components/ui/blocks'
import { ButtonLink, Segmented } from '@/components/ui/controls'
import { Go } from '@/components/ui/Go'
import { RisingText } from '@/components/ui/TextMotion'
import c from './common.module.css'
import s from './paths.module.css'

const at = (m: PathModule) => ({ x: 150 + m.col * 128, y: 482 - m.row * 49 })

/** Shared stretches run side by side, like lines on a transit map. */
function track(path: LearningPath, lane: number) {
  const shift = (lane - (paths.length - 1) / 2) * 5
  return path.modules.map((id, i) => {
    const { x, y } = at(getModule(id))
    if (!i) return `M${x} ${y + shift}`
    const from = at(getModule(path.modules[i - 1]))
    const half = (x - from.x) / 2
    return `C${from.x + half} ${from.y + shift} ${x - half} ${y + shift} ${x} ${y + shift}`
  }).join('')
}

function PathMap({ path, selected, onSelect }: { path: LearningPath; selected: PathModule; onSelect: (id: string) => void }) {
  const status = useStore((state) => state.modules)
  return (
    <div className={s.mapScroll} tabIndex={0} role="region" aria-label="Map of learning paths">
      <svg viewBox="0 0 1130 524" className={`art ${s.map}`} role="group" aria-label={`${path.name} is highlighted`}>
        {strata.map((layer, i) => <g key={layer.id} data-tone={layer.id}><rect x="0" y={409 - i * 98} width="1130" height="96" className={s.band} /><text x="16" y={409 - i * 98 + 24} className={s.bandName}>{layer.name}</text></g>)}
        {paths.map((p, lane) => <path key={p.id} d={track(p, lane)} className={s.track} data-tone={p.tone} data-on={p.id === path.id} />)}
        <path key={path.id} d={track(path, paths.indexOf(path))} className={s.pulse} pathLength={100} data-tone={path.tone} />
        {modules.map((m) => {
          const { x, y } = at(m)
          const on = path.modules.includes(m.id)
          const near = (step: number) => modules.some((o) => o.col === m.col && o.row === m.row + step)
          const above = near(-1) || (m.row >= 5 && !near(1))
          return (
            <g key={m.id} transform={`translate(${x} ${y})`} className={s.station} data-tone={path.tone} data-on={on} data-status={status[m.id]} role="button" tabIndex={0} aria-pressed={selected.id === m.id} aria-label={`${m.title}${on ? '' : ', on another path'}`}
              onClick={() => onSelect(m.id)} onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onSelect(m.id) } }}>
              <circle r="24" className={s.stationHit} />
              <rect x={-9} y={-15} width={18} height={30} rx={9} />
              {status[m.id] === 'done' && <path d="M-4.5 0l3.5 3.5L5-4" />}
              {status[m.id] === 'started' && <circle r="3.5" className="fill" />}
              <text y={above ? -23 : 31} textAnchor="middle">{m.title}</text>
            </g>
          )
        })}
      </svg>
    </div>
  )
}

export function Component() {
  usePage('Learning paths', [{ label: 'Learning paths' }])
  const [params, setParams] = useSearchParams()
  const path = paths.find((p) => p.id === params.get('path')) ?? paths[0]
  const { modules: status, setModule } = useStore()
  const [picked, setPicked] = useState<string>()
  const suggested = path.modules.find((id) => status[id] !== 'done') ?? path.modules[0]
  const current = getModule(picked ?? suggested)
  const list = path.modules.map(getModule)
  const total = list.reduce((sum, m) => sum + m.minutes, 0)
  const left = list.filter((m) => status[m.id] !== 'done').reduce((sum, m) => sum + m.minutes, 0)

  const choose = (id: string) => {
    setParams({ path: id }, { replace: true, preventScrollReset: true })
    setPicked(undefined)
  }
  const pick = (id: string) => {
    setPicked(id)
    if (!path.modules.includes(id)) setParams({ path: pathsWith(id)[0].id }, { replace: true, preventScrollReset: true })
  }

  return (
    <>
      <header className={`wrap ${c.head}`}>
        <RisingText>Four ways through</RisingText>
        <p className="lead">Each line is a journey across the layers. Where lines meet, one idea serves several goals, so nothing you learn is wasted.</p>
      </header>
      <div className={`wrap ${s.choices}`} role="group" aria-label="Choose a path">
        {paths.map((p) => {
          const done = p.modules.filter((id) => status[id] === 'done').length
          return <button key={p.id} type="button" data-tone={p.tone} aria-pressed={p.id === path.id} onClick={() => choose(p.id)}><i aria-hidden />{p.name}<small>{done}/{p.modules.length}</small></button>
        })}
      </div>
      <PathMap path={path} selected={current} onSelect={pick} />
      <section className={`wrap ${s.detail}`} data-tone={path.tone}>
        <div>
          <h2>{path.name}</h2>
          <p className="lead">{path.promise}</p>
          <div className={s.summary}>
            <Meter label={path.name} steps={list.map((m) => status[m.id] ?? 'todo')} />
            <p className="small muted">{left === total ? `About ${formatMinutes(total)} in all` : left ? `About ${formatMinutes(left)} left of ${formatMinutes(total)}` : 'Complete'}</p>
          </div>
          <ol className={s.modules}>
            {list.map((m) => (
              <li key={m.id} data-status={status[m.id]}>
                <button type="button" aria-pressed={m.id === current.id} onClick={() => setPicked(m.id)}>
                  <span className={s.dot}>{status[m.id] === 'done' && <Check size={13} strokeWidth={2.5} aria-label="Done" />}</span>
                  <span className={s.moduleName}>{m.title}</span>
                  <span className="small muted">{formatMinutes(m.minutes)}</span>
                </button>
              </li>
            ))}
          </ol>
        </div>
        <aside className={s.module} aria-live="polite" data-tone={domain(current.domain).stratum}>
          <Go to={`/explore/${current.domain}`} className="small link">{domain(current.domain).name}</Go>
          <h3>{current.title}</h3>
          <p>{current.outcome}</p>
          <dl>
            <dt>Time</dt><dd>About {formatMinutes(current.minutes)}</dd>
            <dt>Needs</dt><dd>{current.requires.length ? current.requires.map((id, i) => <span key={id}>{i > 0 && ', '}<button type="button" className="link" onClick={() => pick(id)}>{getModule(id).title}</button></span>) : 'Nothing first'}</dd>
          </dl>
          <Segmented<ModuleStatus | 'todo'> label={`Progress on ${current.title}`} value={status[current.id] ?? 'todo'} onChange={(v) => { setPicked(current.id); setModule(current.id, v === 'todo' ? undefined : v) }}
            options={[{ value: 'todo', label: 'Not yet' }, { value: 'started', label: 'Started' }, { value: 'done', label: 'Understood' }]} />
          {current.lesson
            ? <ButtonLink variant="primary" to={`/learn/${current.lesson}`}>Open the lesson</ButtonLink>
            : <div className={s.planned}><Status>Lesson planned for Phase 2</Status><p className="small muted">Until then, the <Go className="link" to={`/explore/${current.domain}`}>{inSentence(domain(current.domain).name)}</Go> page covers the main ideas.</p></div>}
        </aside>
      </section>
      <div className={c.end} />
    </>
  )
}
