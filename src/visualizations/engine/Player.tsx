import { useMemo, useRef, useState, type ReactNode } from 'react'
import { ArrowLeft, ArrowRight, Minus, Pause, Play, Plus, RotateCcw, X } from 'lucide-react'
import { getTopic, lessonsIn, topicHref } from '@/content'
import { useOnScreen, useReducedMotion } from '@/lib/hooks'
import { useStore } from '@/lib/store'
import { Button, IconButton, Segmented, Slider, Switch } from '@/components/ui/controls'
import { Go } from '@/components/ui/Go'
import { Rich, TermLink } from '@/components/ui/Prose'
import { lengthOf, type ComponentMetadata, type LegendEntry, type SimulationParameter, type Value, type Values, type Visualization } from '../types'
import { StageContext, type Stage } from './context'
import { useSceneState, useSceneTime, useSimulation, type Simulation } from './useSimulation'
import { Viewport } from './Viewport'
import s from './player.module.css'

/** One setting, with the control that fits it. */
function Parameter({ x, value, onChange }: { x: SimulationParameter; value: Value; onChange: (v: Value) => void }) {
  if (x.type === 'range') return <Slider label={x.name} value={value as number} min={x.min} max={x.max} step={x.step} show={x.show} onChange={onChange} />
  if (x.type === 'switch') return <Switch label={x.name} checked={value as boolean} onChange={onChange} />
  // What does not fit side by side becomes a list.
  return x.options.length > 4 || x.options.reduce((sum, [, name]) => sum + name.length + 4, 0) > 38
    ? <label className={s.select}><span>{x.name}</span><select value={value as string} onChange={(e) => onChange(e.target.value)}>{x.options.map(([v, name]) => <option key={v} value={v}>{name}</option>)}</select></label>
    : <div className={s.choice}><span aria-hidden>{x.name}</span><Segmented label={x.name} value={value as string} onChange={onChange} options={x.options.map(([v, name]) => ({ value: v, label: name }))} /></div>
}

function Mark({ mark, tone }: Pick<LegendEntry, 'mark' | 'tone'>) {
  return <svg width="22" height="12" viewBox="0 0 22 12" aria-hidden data-ink={tone} className={s.mark}>{mark === 'line' ? <path d="M1 6h20" /> : mark === 'dash' ? <path d="M1 6h20" strokeDasharray="4 4" /> : mark === 'dot' ? <circle cx="11" cy="6" r="4.5" /> : <rect x="4" y="1" width="14" height="10" rx="2" />}</svg>
}

/** What a chosen part is for. */
function Explain({ x, sim, onClose }: { x: ComponentMetadata; sim: Simulation; onClose: () => void }) {
  const state = useSceneState(sim, true)
  const t = x.topic ? getTopic(x.topic) : undefined, lesson = t && lessonsIn(t.id)[0]
  return (
    <div className={s.explain}>
      <div className={s.explainHead}><h4>{x.name}</h4><IconButton label={`Close ${x.name}`} onClick={onClose}><X size={17} strokeWidth={1.75} /></IconButton></div>
      <p>{x.purpose}</p>
      <p><Rich text={x.how} /></p>
      <dl>
        {x.now && <><dt>Right now</dt><dd>{x.now(state, sim.p)}</dd></>}
        {x.connects && <><dt>Works with</dt><dd><Rich text={x.connects} /></dd></>}
        {x.fails && <><dt>When it fails</dt><dd><Rich text={x.fails} /></dd></>}
        {x.security && <><dt>Security</dt><dd><Rich text={x.security} /></dd></>}
      </dl>
      {(x.term || t) && <p className={s.more}>{x.term && <span>In the glossary: <TermLink id={x.term} /></span>}{t && <Go className="link" to={lesson ? `/learn/${lesson.id}` : topicHref(t)}>{lesson ? `Lesson: ${lesson.title}` : `Topic: ${t.name}`}</Go>}</p>}
    </div>
  )
}

/** Values and one sentence, a few times a second. */
function Now({ sim }: { sim: Simulation }) {
  const state = useSceneState(sim, true)
  const { v, p, frames, at } = sim
  const said = v.says?.(state, p), list = v.readings?.(state, p)
  return <>
    {frames && <p className={s.moment} role={sim.playing ? undefined : 'status'}>{frames[at].text}</p>}
    {list && list.length > 0 && <dl className={s.readings}>{list.map(([name, value]) => <div key={name}><dt>{name}</dt><dd>{value}</dd></div>)}</dl>}
    {said && <p className={s.says} role={sim.playing && v.model.kind !== 'still' ? undefined : 'status'}>{said}</p>}
  </>
}

function Scene({ sim, zoom, label }: { sim: Simulation; zoom: number; label: string }) {
  const state = useSceneState(sim)
  const { v, p } = sim
  const scene = <v.Scene state={state} p={p} set={sim.change} zoom={zoom} />
  return v.size ? <Viewport size={v.size} zoom={zoom} label={label}>{scene}</Viewport> : scene
}
function Beside({ sim }: { sim: Simulation }) {
  const state = useSceneState(sim, true)
  const { Beside: View } = sim.v
  return View ? <div className={s.beside}><View state={state} p={sim.p} set={sim.change} zoom={1} /></div> : null
}

/** A place in time that can be dragged. */
function Track({ sim }: { sim: Simulation }) {
  const t = useSceneTime(sim), { model } = sim.v
  if (sim.frames) return sim.last > 0 ? <label className={s.track}><span>{sim.at + 1} of {sim.last + 1}</span><input type="range" aria-label="Moment" min={0} max={sim.last} value={sim.at} style={{ '--fill': `${(sim.at / sim.last) * 100}%` } as React.CSSProperties} onChange={(e) => sim.jump(e.target.valueAsNumber)} /></label> : null
  const end = model.kind === 'clock' ? lengthOf(model, sim.p) : 0
  if (model.kind === 'clock') return <label className={s.track}><span>{model.show(t)}</span><input type="range" aria-label="Time" aria-valuetext={model.show(t)} min={0} max={end} step={end / 400} value={t} style={{ '--fill': `${Math.min(100, (t / end) * 100)}%` } as React.CSSProperties} onChange={(e) => sim.jump(e.target.valueAsNumber)} /></label>
  return null
}

/** The same frame and the same controls around every visualization. */
export function Player({ v, title, children }: { v: Visualization; title: string; /** Links and the like, below the controls. */ children?: ReactNode }) {
  const root = useRef<HTMLDivElement>(null)
  const told = useRef<HTMLDivElement>(null)
  const visible = useOnScreen(root), still = useReducedMotion()
  // Chosen in the list below the drawing, the explanation may be out of sight.
  const show = () => requestAnimationFrame(() => told.current?.scrollIntoView({ block: 'nearest', behavior: still ? 'instant' : 'smooth' }))
  const technical = useStore((state) => state.mode) === 'technical'
  const sim = useSimulation(v, { visible, still })
  const [labels, setLabels] = useState(true)
  const [zoom, setZoom] = useState(1)
  const { mode, step, p, picked, playing, frames, at, range } = sim
  const guided = mode === 'guided', stop = v.steps[step], kind = v.model.kind
  const names = useMemo(() => Object.fromEntries(v.components.map((c) => [c.id, c.name])), [v])
  const lit = picked ? [picked] : guided && stop.lit && !(frames && (stop.frames?.[1] ?? 0) !== (stop.frames?.[0] ?? 0)) ? stop.lit : frames?.[at].lit ?? []
  const stage: Stage = { picked, lit, labels, playing: playing || kind === 'frames', still, names, pick: (id) => { if (names[id]) sim.pick(id === picked ? undefined : id) } }
  const part = v.components.find((c) => c.id === picked)
  const offered = v.parameters.filter((x) => (guided ? stop.offer?.includes(x.key) : true) && (x.when?.(p) ?? true))
  const more = frames ? at < range.to : true
  const canPlay = frames ? range.to > range.from : !v.calm
  return (
    <div ref={root} className={s.player}>
      <div className={s.top}>
        <Segmented label="How to look at it" value={mode} onChange={(m) => (m === 'guided' ? sim.go(step) : sim.explore())} options={[{ value: 'guided', label: 'Guided' }, { value: 'free', label: 'Explore' }]} />
        <div className={s.view}>
          <Switch label="Labels" checked={labels} onChange={setLabels} />
          <IconButton label="Make it smaller" disabled={zoom <= 1} onClick={() => setZoom((z) => Math.max(1, Math.round((z - 0.4) * 10) / 10))}><Minus size={17} strokeWidth={1.75} /></IconButton>
          <IconButton label="Make it larger" disabled={zoom >= 3} onClick={() => setZoom((z) => Math.min(3, Math.round((z + 0.4) * 10) / 10))}><Plus size={17} strokeWidth={1.75} /></IconButton>
        </div>
      </div>
      <div className={s.body}>
        <div className={s.left}>
          <div className={s.stage} data-model={!v.size}>
            <StageContext value={stage}><Scene sim={sim} zoom={zoom} label={`${title}. ${v.look}`} /></StageContext>
          </div>
          <div className={s.transport} role="group" aria-label="Playback">
            <IconButton label={guided ? 'Start the tour again' : 'Reset'} onClick={() => { sim.reset(); setZoom(1) }}><RotateCcw size={17} strokeWidth={1.75} /></IconButton>
            {(frames || kind === 'clock') && !guided && <IconButton label="Step back" disabled={!!frames && at === 0} onClick={() => sim.nudge(-1)}><ArrowLeft size={18} strokeWidth={1.75} /></IconButton>}
            {canPlay && <Button variant={guided ? 'secondary' : 'primary'} onClick={sim.play}>{playing ? <Pause size={16} strokeWidth={2} /> : <Play size={16} strokeWidth={2} />}{playing ? 'Pause' : frames && !more ? 'Play again' : 'Play'}</Button>}
            {kind !== 'still' && !guided && <IconButton label="Step forward" disabled={!!frames && at === sim.last} onClick={() => sim.nudge(1)}><ArrowRight size={18} strokeWidth={1.75} /></IconButton>}
            {!guided && <Track sim={sim} />}
          </div>
          <Legend list={v.legend} />
        </div>
        <div className={s.side}>
          <div ref={told} className={s.told}>{part && <Explain x={part} sim={sim} onClose={() => { sim.pick(undefined); root.current?.querySelector<HTMLElement>(`[data-choose="${part.id}"]`)?.focus({ preventScroll: true }) }} />}</div>
          <span className="sr-only" role="status">{part && `${part.name}. ${part.purpose}`}</span>
          {guided && (
            <div className={s.tour}>
              <i className={s.far} style={{ scale: `${(step + 1) / v.steps.length} 1` }} aria-hidden />
              <h3>{stop.title}</h3>
              <p><Rich text={(technical && stop.technical) || stop.text} /></p>
              <div className={s.turn}>
                <span>{step + 1} of {v.steps.length}</span>
                <Button aria-label="Previous stop" disabled={!step} onClick={() => sim.go(step - 1)}><ArrowLeft size={17} strokeWidth={1.75} /></Button>
                {step < v.steps.length - 1 ? <Button key="next" variant="primary" onClick={() => sim.go(step + 1)}>Next<ArrowRight size={17} strokeWidth={1.75} /></Button> : <Button key="explore" variant="primary" onClick={() => { sim.explore(); requestAnimationFrame(() => root.current?.querySelector<HTMLElement>('input[type=radio]:checked')?.focus({ preventScroll: true })) }}>Explore it yourself</Button>}
              </div>
            </div>
          )}
          {offered.length > 0 && <div className={s.parameters} role="group" aria-label="Settings">{offered.map((x) => <Parameter key={x.key} x={x} value={p[x.key]} onChange={(value) => sim.change(x.key, value)} />)}</div>}
          <div className={s.now}><Now sim={sim} /></div>
        </div>
        <div className={s.parts}>
          <h4>Choose a part to see what it does</h4>
          <ul>{v.components.map((c) => <li key={c.id}><button type="button" data-choose={c.id} aria-pressed={c === part} onClick={() => { sim.pick(c === part ? undefined : c.id); show() }}>{c.name}</button></li>)}</ul>
        </div>
      </div>
      <Beside sim={sim} />
      {children}
    </div>
  )
}
const Legend = ({ list }: { list: LegendEntry[] }) => <ul className={s.legend} aria-label="Legend">{list.map((x) => <li key={x.text}><Mark {...x} />{x.text}</li>)}</ul>
export type { Values }
