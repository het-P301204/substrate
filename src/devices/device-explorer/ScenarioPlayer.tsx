import { useEffect, useState } from 'react'
import { ArrowLeft, ArrowRight, Pause, Play } from 'lucide-react'
import type { DeviceScenario, Mode } from '@/content'
import { DiagramView } from '@/components/lesson/DiagramView'
import { Figure } from '@/components/ui/blocks'
import { Button, Switch } from '@/components/ui/controls'
import { Rich } from '@/components/ui/Prose'
import { isLocal, placeNames } from '../device-architecture'
import { play } from './play'
import s from './explorer.module.css'

/** A story across several devices. Step through it, let it run, or switch something off and see where it stops. */
export function ScenarioPlayer({ scenario, mode }: { scenario: DeviceScenario; mode: Mode }) {
  const [at, setAt] = useState(0)
  const [running, setRunning] = useState(false)
  const [off, setOff] = useState<string[]>([])
  const stages = play(scenario, off)
  const stop = stages.findIndex((x) => x.state === 'stops')
  const last = stop < 0 ? stages.length - 1 : stop
  const now = stages[at]
  useEffect(() => {
    if (!running) return
    if (at >= last) { setRunning(false); return }
    const timer = setTimeout(() => setAt(at + 1), 4200)
    return () => clearTimeout(timer)
  }, [running, at, last])
  const go = (i: number) => { setRunning(false); setAt(i) }
  const flip = (id: string, on: boolean) => {
    const next = on ? off.filter((x) => x !== id) : [...off, id]
    setOff(next)
    // Go to the first place where it makes a difference.
    const hit = play(scenario, next).findIndex((x) => x.state === 'stops' || x.state === 'changed')
    setRunning(false)
    if (!on && hit >= 0) setAt(hit)
  }
  return (
    <div className={s.stack}>
      <div className={s.switches} role="group" aria-label="Switch something off">{scenario.switches.map((x) => <Switch key={x.id} label={x.name} checked={!off.includes(x.id)} onChange={(on) => flip(x.id, on)} />)}</div>
      <Figure>
        <div className={s.player}>
          <DiagramView diagram={scenario.diagram} lit={now.state === 'never' ? [] : now.stage.at} />
          <div className={s.say}>
            <div aria-live="polite">
              <span className={s.place} data-local={isLocal(now.stage.place)}><i aria-hidden />{placeNames[now.stage.place]}</span>
              <h3>{now.stage.title}</h3>
              {now.state === 'never' ? <p data-changed>The story never gets this far. It stopped at “{stages[stop].stage.title}”.</p>
                : now.state === 'stops' ? <p data-changed><strong>It stops here.</strong> <Rich text={now.instead!} /></p>
                  : <><p><Rich text={(mode === 'technical' && now.stage.technical) || now.stage.body} /></p>{now.state === 'changed' && <p data-changed><Rich text={now.instead!} /></p>}</>}
              {now.stage.protocols && now.state !== 'never' && <p className="small">Spoken here: {now.stage.protocols.join(', ')}</p>}
            </div>
            <div className={s.turn}>
              <span className="small muted">Stage {at + 1} of {stages.length}</span>
              <div>
                <Button aria-label={running ? 'Pause' : 'Play'} onClick={() => { if (!running && at >= last) setAt(0); setRunning(!running) }}>{running ? <Pause size={17} strokeWidth={1.75} /> : <Play size={17} strokeWidth={1.75} />}</Button>
                <Button aria-label="Previous stage" disabled={!at} onClick={() => go(at - 1)}><ArrowLeft size={17} strokeWidth={1.75} /></Button>
                {at < stages.length - 1 ? <Button variant="primary" onClick={() => go(at + 1)}>Next<ArrowRight size={17} strokeWidth={1.75} /></Button> : <Button onClick={() => go(0)}>Start again</Button>}
              </div>
            </div>
          </div>
        </div>
      </Figure>
      <ol className={s.track}>
        {stages.map((x, i) => (
          <li key={x.stage.title} data-here={i === at} data-state={x.state}>
            <button type="button" aria-current={i === at ? 'step' : undefined} onClick={() => go(i)}>
              <span>{i + 1}</span>
              <strong>{x.stage.title}{x.state === 'never' && <span className="sr-only"> (not reached)</span>}{x.state === 'stops' && <em> Stops here</em>}{x.state === 'changed' && <em> Works differently</em>}</strong>
              <span className={s.place} data-local={isLocal(x.stage.place)}><i aria-hidden />{placeNames[x.stage.place]}</span>
            </button>
          </li>
        ))}
      </ol>
    </div>
  )
}
