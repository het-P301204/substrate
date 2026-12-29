import { useMemo, useState, type CSSProperties } from 'react'
import { useNavigate, useSearchParams } from 'react-router'
import { getTopic } from '@/content'
import { useMedia, usePage } from '@/lib/hooks'
import { builtIn, fieldOf, type BuiltIn } from '@/learning/catalogue'
import { portfolioFields } from '@/learning/portfolio'
import { covered, projectBegun, projectDone } from '@/learning/progress'
import { useRecords } from '@/learning/records'
import type { PortfolioField } from '@/learning/types'
import { Choice } from '@/components/learning/parts'
import { Empty } from '@/components/ui/blocks'
import { Button, ButtonLink } from '@/components/ui/controls'
import { Go } from '@/components/ui/Go'
import { IndexHead } from './engineering/frame'
import { hard, hoursOf, ProjectLines, type Hard } from './engineering/ProjectList'
import s from './projects.module.css'

type Hub = BuiltIn['hub']
const hubs: Record<Hub, { name: string; to: string; about: string; tone: string }> = {
  hardware: { name: 'Hardware engineering', to: '/engineering/projects', about: 'Circuits, boards and firmware', tone: 'matter' },
  systems: { name: 'Computers and systems', to: '/systems/projects', about: 'Programs that show how a computer works inside', tone: 'logic' },
  networks: { name: 'Networks and internet', to: '/networks/projects', about: 'Networks on a bench, on paper and in code', tone: 'connection' },
  security: { name: 'Security', to: '/security/projects', about: 'Checks, designs and reports, on what is yours', tone: 'machines' },
}
const states = { '': 'Any state', ready: 'You know what it needs', begun: 'Begun', done: 'Finished' } as const
type State = keyof typeof states
interface Item { p: BuiltIn; field: PortfolioField; done: boolean; begun: boolean; ready: boolean }
const order = (a: Item, b: Item) => a.p.level - b.p.level || a.p.hours - b.p.hours

/** All projects at one glance: a column for each, as high as it is long. The list below says the same in words, so this is for the eye and the pointer only. */
function Skyline({ all, shown }: { all: Item[]; shown: Set<string> }) {
  const [at, setAt] = useState<Item>(), navigate = useNavigate()
  return (
    <div className={s.skyline} aria-hidden onPointerLeave={() => setAt(undefined)}>
      <p>{at ? <><strong>{at.p.title}</strong> {hard[at.p.level as Hard]}, {hoursOf(at.p.hours)}</> : 'One column for each project, as high as it takes hours'}</p>
      <div>{(Object.keys(hubs) as Hub[]).map((h) => <span key={h} data-tone={hubs[h].tone}>{all.filter((x) => x.p.hub === h).sort(order).map((x) => <i key={x.p.id} data-off={!shown.has(x.p.id)} data-state={x.done ? 'done' : x.begun ? 'begun' : undefined} style={{ '--h': x.p.hours } as CSSProperties} onPointerEnter={() => setAt(x)} onClick={() => navigate(x.p.href, { viewTransition: true })} />)}<small>{hubs[h].name}</small></span>)}</div>
    </div>
  )
}

/** A choice as lines with their numbers. Arrow keys work, because these are ordinary radio buttons. */
const Pick = ({ label, value, options, onValue }: { label: string; value: string; options: { value: string; label: string; count: number }[]; onValue: (v: string) => void }) => (
  <fieldset className={s.pick}><legend>{label}</legend>{options.map((o) => <label key={o.value} data-none={!o.count}><input type="radio" name={label} checked={value === o.value} onChange={() => onValue(o.value)} /><span>{o.label}</span><small>{o.count}</small></label>)}</fieldset>
)

/** All projects of the app in one place. Each opens on the page of its own field. */
export function Component() {
  usePage('Projects', [{ label: 'Projects' }], undefined, 'machines')
  const r = useRecords(), [params, setParams] = useSearchParams(), field = Object.hasOwn(portfolioFields, params.get('field') ?? '') ? params.get('field')! : '', level = Number(params.get('level')) || 0, state = (params.get('state') ?? '') as State, wide = useMedia('(min-width: 1101px)')
  const set = (key: string, value: string) => setParams((p) => { const n = new URLSearchParams(p); if (value) n.set(key, value); else n.delete(key); return n }, { replace: true, preventScrollReset: true })
  const all = useMemo<Item[]>(() => builtIn.map((p) => ({ p, field: fieldOf(p), done: projectDone(p.id, r), begun: projectBegun(p.id, r), ready: p.topics.every((t) => covered(getTopic(t)!, r)) })), [r])
  const fits = (x: Item, f: string, l: number, st: State) => (!f || x.field === f) && (!l || x.p.level === l) && (!st || (st === 'done' ? x.done : st === 'begun' ? x.begun && !x.done : x.ready && !x.done))
  const list = all.filter((x) => fits(x, field, level, state)), count = (f: string, l: number, st: State) => all.filter((x) => fits(x, f, l, st)).length
  const choices = [
    { label: 'Field', key: 'field', value: field, options: [{ value: '', label: 'Every field' }, ...(Object.keys(portfolioFields) as PortfolioField[]).filter((f) => all.some((x) => x.field === f)).map((f) => ({ value: f as string, label: portfolioFields[f] }))].map((o) => ({ ...o, count: count(o.value, level, state) })) },
    { label: 'Difficulty', key: 'level', value: String(level || ''), options: [{ value: '', label: 'Every level' }, ...([1, 2, 3] as Hard[]).map((l) => ({ value: String(l), label: hard[l] }))].map((o) => ({ ...o, count: count(field, Number(o.value), state) })) },
    { label: 'State', key: 'state', value: state as string, options: (Object.keys(states) as State[]).map((k) => ({ value: k as string, label: states[k], count: count(field, level, k) })) },
  ]
  return (
    <div data-tone="machines">
      <IndexHead title="Build something, and understand it for good" tools={<Skyline all={all} shown={new Set(list.map((x) => x.p.id))} />}>
        <p>{builtIn.length} projects from every field, from an LED that lights up to a data centre on paper. Each says what it needs, how long it takes, and how it was checked.</p>
        <div className={s.buttons}><ButtonLink to="/learning/portfolio">Your own portfolio</ButtonLink><ButtonLink variant="quiet" to="/lab">Practise in the lab first</ButtonLink></div>
      </IndexHead>
      <div className={`wrap ${s.body}`}>
        <div className={s.filters} role="group" aria-label="Choose projects">
          {choices.map((c) => (wide ? <Pick key={c.key} label={c.label} value={c.value} options={c.options} onValue={(v) => set(c.key, v)} /> : <Choice key={c.key} label={c.label} value={c.value} onValue={(v) => set(c.key, v)} options={c.options} />))}
        </div>
        <div className={s.list}>
          <p className={s.found} role="status">{list.length === 1 ? 'One project' : `${list.length} projects`}{list.length > 0 && `, ${hoursOf(list.reduce((n, x) => n + x.p.hours, 0))} in all`}</p>
          {!list.length && <Empty title="No project fits" action={<Button onClick={() => setParams({}, { replace: true, preventScrollReset: true })}>Show all</Button>}>{state === 'ready' ? 'No open project here rests only on topics that you have covered. The easiest ones need just a few lessons.' : state ? 'You have none in this state yet.' : 'Try another field or level.'}</Empty>}
          {(Object.keys(hubs) as Hub[]).map((h) => { const own = list.filter((x) => x.p.hub === h).sort(order); return own.length > 0 && (
            <section key={h} data-tone={hubs[h].tone} className={s.hub} aria-labelledby={`hub-${h}`}>
              <div><h2 id={`hub-${h}`}>{hubs[h].name}</h2><p>{hubs[h].about}.</p><Go to={hubs[h].to}>With all its details</Go></div>
              <ProjectLines list={own.map(({ p, done, begun }) => ({ ...p, level: p.level as Hard, state: done ? 'done' : begun ? 'begun' : undefined }))} />
            </section>) })}
        </div>
      </div>
    </div>
  )
}
