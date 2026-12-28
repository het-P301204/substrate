import { useMemo } from 'react'
import { useSearchParams } from 'react-router'
import { getTopic, levels, type Level } from '@/content'
import { usePage } from '@/lib/hooks'
import { builtIn, fieldOf, type BuiltIn } from '@/learning/catalogue'
import { portfolioFields } from '@/learning/portfolio'
import { covered, projectBegun, projectDone } from '@/learning/progress'
import { useRecords } from '@/learning/records'
import type { PortfolioField } from '@/learning/types'
import { Choice } from '@/components/learning/parts'
import { Empty } from '@/components/ui/blocks'
import { Button, ButtonLink } from '@/components/ui/controls'
import { Go } from '@/components/ui/Go'
import { RisingText } from '@/components/ui/TextMotion'
import c from './common.module.css'
import s from './projects.module.css'

const hubs: Record<BuiltIn['hub'], { name: string; to: string; about: string }> = {
  hardware: { name: 'Hardware engineering', to: '/engineering/projects', about: 'Circuits, boards and firmware' },
  systems: { name: 'Computers and systems', to: '/systems/projects', about: 'Programs that show how a computer works inside' },
  networks: { name: 'Networks and internet', to: '/networks/projects', about: 'Networks on a bench, on paper and in code' },
  security: { name: 'Security', to: '/security/projects', about: 'Checks, designs and reports, on what is yours' },
}
const states = { '': 'Any state', ready: 'You know what it needs', begun: 'Begun', done: 'Finished' } as const

/** All projects of the app in one place. Each opens on the page of its own field. */
export function Component() {
  usePage('Projects', [{ label: 'Projects' }], undefined, 'machines')
  const r = useRecords(), [params, setParams] = useSearchParams(), field = params.get('field') ?? '', level = Number(params.get('level')) || 0, state = (params.get('state') ?? '') as keyof typeof states
  const set = (key: string, value: string) => setParams((p) => { const n = new URLSearchParams(p); if (value) n.set(key, value); else n.delete(key); return n }, { replace: true, preventScrollReset: true })
  const all = useMemo(() => builtIn.map((p) => ({ p, field: fieldOf(p), done: projectDone(p.id, r), begun: projectBegun(p.id, r), ready: p.topics.every((t) => covered(getTopic(t)!, r)) })), [r])
  const list = all.filter((x) => (!field || x.field === field) && (!level || x.p.level === level) && (!state || (state === 'done' ? x.done : state === 'begun' ? x.begun && !x.done : x.ready && !x.done)))
  return (
    <div data-tone="machines">
      <header className={`wrap ${c.head}`}>
        <RisingText>Build something, and understand it for good</RisingText>
        <p className="lead">{builtIn.length} projects from every field, from an LED that lights up to a data centre on paper. Each says what it needs, how long it takes, and how it was checked.</p>
        <div className={c.buttons}><ButtonLink to="/learning/portfolio">Your own portfolio</ButtonLink><ButtonLink variant="quiet" to="/lab">Practise in the lab first</ButtonLink></div>
      </header>
      <section className="wrap">
        <div className={s.filters}>
          <Choice label="Field" value={field} onValue={(v) => set('field', v)} options={[{ value: '', label: 'Every field' }, ...(Object.keys(portfolioFields) as PortfolioField[]).filter((f) => all.some((x) => x.field === f)).map((f) => ({ value: f as string, label: portfolioFields[f] }))]} />
          <Choice label="Difficulty" value={String(level || '')} onValue={(v) => set('level', v)} options={[{ value: '', label: 'Every level' }, ...([1, 2, 3] as Level[]).map((l) => ({ value: String(l), label: levels[l].name }))]} />
          <Choice label="State" value={state} onValue={(v) => set('state', v)} options={(Object.keys(states) as (keyof typeof states)[]).map((k) => ({ value: k, label: states[k] }))} />
        </div>
        <p className="muted small" role="status">{list.length === 1 ? 'One project' : `${list.length} projects`}</p>
      </section>
      {!list.length && <div className="wrap"><Empty title="No project fits" action={<Button onClick={() => setParams({}, { replace: true, preventScrollReset: true })}>Show all</Button>}>{state === 'ready' ? 'No open project here rests only on topics that you have covered. The easiest ones need just a few lessons.' : state ? 'You have none in this state yet.' : 'Try another field or level.'}</Empty></div>}
      {(Object.keys(hubs) as BuiltIn['hub'][]).map((h) => { const own = list.filter((x) => x.p.hub === h).sort((a, b) => a.p.level - b.p.level || a.p.hours - b.p.hours); return own.length > 0 && (
        <section key={h} className={`wrap ${s.hub}`} aria-labelledby={`hub-${h}`}>
          <div><h2 id={`hub-${h}`}>{hubs[h].name}</h2><p>{hubs[h].about}.</p><Go className="link small" to={hubs[h].to}>With all its details</Go></div>
          <ul>{own.map(({ p, done, begun }) => <li key={p.id}><Go to={p.href}><strong>{p.title}</strong><span>{p.summary}</span><em>{done ? 'Finished. ' : begun ? 'Begun. ' : ''}{levels[p.level].name}, {p.tool}, about {p.hours} {p.hours === 1 ? 'hour' : 'hours'}</em></Go></li>)}</ul>
        </section>) })}
      <div className={c.end} />
    </div>
  )
}
