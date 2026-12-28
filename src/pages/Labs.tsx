import { useRef } from 'react'
import { useNavigate, useSearchParams } from 'react-router'
import { labs, levels, topic } from '@/content'
import { experimentHref, experiments, experimentsIn, getExperiment, room, rooms } from '@/labs/experiments'
import { ExperimentList } from '@/labs/experiments/List'
import { LogicBoard, useLogic } from '@/labs/LogicBoard'
import { readFile } from '@/labs/persistence/files'
import { useLab } from '@/labs/persistence/store'
import { timeAgo, usePage, useTyped } from '@/lib/hooks'
import { builtCircuits } from '@/lib/logic'
import { normalise } from '@/lib/text'
import { toast } from '@/components/ui/blocks'
import { Button, ButtonLink } from '@/components/ui/controls'
import { Go } from '@/components/ui/Go'
import { RisingText } from '@/components/ui/TextMotion'
import { LabArt } from '@/illustrations/LabArt'
import t from '@/components/curriculum/topics.module.css'
import c from './common.module.css'
import { RoomArt } from './LabRoom'
import s from './labs.module.css'

const haystack = new Map(experiments.map((e) => [e.id, normalise([e.title, e.question, e.summary, room(e.lab).name, ...e.topics.map((id) => `${topic(id).name} ${topic(id).keywords.join(' ')}`)].join(' '))]))

/** What you were doing, and copies you saved. */
function YourWork() {
  const { runs, saves } = useLab()
  const navigate = useNavigate()
  const file = useRef<HTMLInputElement>(null)
  const recent = Object.entries(runs).filter(([, r]) => r.config || r.steps.length).sort((a, b) => b[1].updated - a[1].updated).slice(0, 4).flatMap(([key, r]) => {
    const e = getExperiment(key), bench = key.startsWith('bench/') ? rooms.find((x) => `bench/${x.id}` === key) : undefined
    return e ? [{ to: experimentHref(e), name: e.title, note: r.done ? 'finished' : r.steps.length ? `${r.steps.length} ${r.steps.length === 1 ? 'step' : 'steps'} done` : 'started', at: r.updated }] : bench ? [{ to: `/lab/${bench.id}/bench`, name: `${bench.name}, open bench`, note: '', at: r.updated }] : []
  })
  const read = async (list: FileList | null) => {
    const picked = list?.[0]
    if (!picked) return
    if (picked.size > 1_000_000) { toast('This file is too large for the lab.'); return }
    const result = readFile(await picked.text())
    if ('wrong' in result) { toast(result.wrong); return }
    const { file: f } = result, known = getExperiment(f.experiment), lab = known?.sim === f.sim ? known.lab : rooms.find((x) => x.id === f.lab && x.sim === f.sim)?.id ?? rooms.find((x) => x.sim === f.sim)!.id
    const id = useLab.getState().save({ experiment: known?.sim === f.sim ? known.id : 'bench', lab, sim: f.sim, name: f.name, config: f.config })
    navigate(`/lab/${lab}/${known?.sim === f.sim ? known.id : 'bench'}?save=${id}`, { viewTransition: true })
  }
  return (
    <section className={`wrap ${s.work}`}>
      <div><h2>{recent.length ? 'Go on where you stopped' : 'A good first experiment'}</h2>{recent.length
        ? <ul>{recent.map((r) => <li key={r.to}><Go to={r.to}><strong>{r.name}</strong><span>{r.note ? `${r.note}, ` : ''}{timeAgo(r.at)}</span></Go></li>)}</ul>
        : <ul>{['led-circuit', 'logic-gates', 'simple-lan'].map((id) => getExperiment(id)!).map((e) => <li key={e.id}><Go to={experimentHref(e)}><strong>{e.title}</strong><span>{e.question}</span></Go></li>)}</ul>}</div>
      <div><h2>Your saved copies</h2>{saves.length
        ? <ul>{saves.slice(0, 5).map((x) => <li key={x.id}><Go to={`/lab/${x.lab}/${x.experiment}?save=${x.id}`}><strong>{x.name}</strong><span>{rooms.find((r) => r.id === x.lab)?.name}, {timeAgo(x.updated)}</span></Go></li>)}</ul>
        : <p className="muted">Press Save on any bench to keep a copy with a name. It will be listed here.</p>}
        <div className={c.buttons}><Button variant="quiet" onClick={() => file.current!.click()}>Open an exported file</Button><input ref={file} type="file" accept="application/json,.json" hidden onChange={(e) => { void read(e.target.files); e.target.value = '' }} /></div></div>
    </section>
  )
}

function Library() {
  const [params, setParams] = useSearchParams()
  const runs = useLab((x) => x.runs)
  const get = (key: string) => params.get(key) ?? ''
  const set = (key: string, value: string) => setParams((old) => { if (value) old.set(key, value); else old.delete(key); return old }, { replace: true, preventScrollReset: true })
  const [text, setText] = useTyped(get('q'), (q) => set('q', q))
  const words = normalise(get('q')).split(' ').filter(Boolean)
  const state = (id: string) => (runs[id]?.done ? 'done' : runs[id]?.steps.length || runs[id]?.config ? 'started' : 'new')
  const found = experiments.filter((e) => (!get('lab') || e.lab === get('lab')) && (!get('level') || e.level === Number(get('level'))) && (!get('state') || state(e.id) === get('state')) && words.every((w) => haystack.get(e.id)!.includes(w)))
  const active = !!(words.length || get('lab') || get('level') || get('state'))
  return (
    <section id="experiments" className={`wrap ${c.section} ${t.index}`}>
      <h2>All experiments</h2>
      <div className={`${t.filters} ${s.filters}`} role="group" aria-label="Filter experiments">
        <label className={t.text}><span>Words</span><input type="search" value={text} onChange={(e) => setText(e.target.value)} placeholder="Such as resistor, packet or sensor" /></label>
        <label><span>Laboratory</span><select value={get('lab')} onChange={(e) => set('lab', e.target.value)}><option value="">All fourteen</option>{rooms.map((r) => <option key={r.id} value={r.id}>{r.name}</option>)}</select></label>
        <label><span>Difficulty</span><select value={get('level')} onChange={(e) => set('level', e.target.value)}><option value="">Any level</option>{[...new Set(experiments.map((e) => e.level))].sort().map((n) => <option key={n} value={n}>{levels[n].name}</option>)}</select></label>
        <label><span>Progress</span><select value={get('state')} onChange={(e) => set('state', e.target.value)}><option value="">Everything</option><option value="new">Not tried</option><option value="started">Started</option><option value="done">Finished</option></select></label>
      </div>
      <p className={t.count}><span role="status">{active ? `${found.length} of ${experiments.length} experiments` : `${experiments.length} experiments`}</span>{active && <button type="button" className="link" onClick={() => { setText(''); setParams({}, { replace: true, preventScrollReset: true }) }}>Clear filters</button>}</p>
      {found.length ? <ExperimentList list={found} where /> : <p className={t.none}>No experiment fits all of these. Try another word, or clear a filter.</p>}
    </section>
  )
}

export function Component() {
  usePage('Engineering Lab', [{ label: 'Engineering Lab' }])
  const circuit = builtCircuits[1]
  const { signals, set } = useLogic(circuit)
  const inputs = circuit.inputs.map((i) => Number(signals[i.id]))
  const total = inputs[0] + inputs[1] + inputs[2]
  const runs = useLab((x) => x.runs)
  return (
    <>
      <header className={`wrap ${c.head}`}>
        <RisingText>Turn it on and see</RisingText>
        <p className="lead">Fourteen laboratories with {experiments.length} experiments. Build it, run it, break it, and find out why it behaves that way. Everything here is simulated, so nothing can be damaged, and each lab says what its simulation leaves out.</p>
      </header>
      <YourWork />
      <section className={`wrap ${c.section}`}>
        <h2 className={c.sectionTitle}>The laboratories</h2>
        <ul className={s.rooms}>
          {rooms.map((r) => { const list = experimentsIn(r.id), done = list.filter((e) => runs[e.id]?.done).length; return <li key={r.id}><Go to={`/lab/${r.id}`}><div className={s.screen}><RoomArt room={r} /></div><h3>{r.name}</h3><p>{r.question}</p><small>{list.length} experiments{done > 0 && `, ${done} finished`}</small></Go></li> })}
        </ul>
      </section>
      <Library />
      <section className={s.live}>
        <div className={`wrap ${s.liveInner}`}>
          <LogicBoard circuit={circuit} signals={signals} onSet={set} />
          <div>
            <h2>This circuit is adding</h2>
            <p className={s.sum} aria-live="polite">{inputs.join(' + ')} = {total}<small>in binary, {Number(signals.carry)}{Number(signals.sum)}</small></p>
            <p className="muted">Flip any switch. Five gates work out the answer, and that is all a calculator does, repeated once for each digit.</p>
            <div className={c.buttons}><ButtonLink variant="primary" to="/lab/digital-logic/binary-adder">Build it yourself</ButtonLink></div>
          </div>
        </div>
      </section>
      <section className={`wrap ${c.section}`}>
        <h2 className={c.sectionTitle}>Quick instruments</h2>
        <p className="lead" style={{ marginBottom: 'var(--s6)' }}>Six small ones, each built around one question. No steps, just a few controls.</p>
        <ul className={s.instruments}>
          {labs.map((lab) => (
            <li key={lab.id}>
              <Go to={`/lab/${lab.id}`}>
                <div className={s.screen}><LabArt id={lab.id} /></div>
                <h3>{lab.name}</h3>
                <p>{lab.question}</p>
              </Go>
            </li>
          ))}
        </ul>
      </section>
      <div className={c.end} />
    </>
  )
}
