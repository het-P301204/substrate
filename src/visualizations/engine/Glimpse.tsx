import { useEffect, useMemo, useRef, useState } from 'react'
import { useOnScreen, useReducedMotion } from '@/lib/hooks'
import { DomainArt } from '@/illustrations/DomainArt'
import type { DomainId } from '@/content'
import { loadVisualization, type VisualizationSummary } from '..'
import type { Visualization } from '../types'
import { StageContext, type Stage } from './context'
import { Guard } from './Guard'
import { useSceneState, useSimulation } from './useSimulation'
import s from './glimpse.module.css'
// The colours of all drawings.
import './player.module.css'

/** The drawing itself, running by its own model from beginning to end, and then once more. */
function Running({ v }: { v: Visualization }) {
  const ref = useRef<SVGSVGElement>(null), visible = useOnScreen(ref), still = useReducedMotion()
  const sim = useSimulation(v, { visible, still }), state = useSceneState(sim), latest = useRef(sim)
  latest.current = sim
  useEffect(() => { if (!still) latest.current.explore() }, [still])
  useEffect(() => {
    if (sim.playing || still || !visible) return
    const id = setTimeout(() => latest.current.play(), sim.at ? 2600 : 500)
    return () => clearTimeout(id)
  }, [sim.playing, sim.at, still, visible])
  const names = useMemo(() => Object.fromEntries(v.components.map((c) => [c.id, c.name])), [v])
  const stage: Stage = { lit: sim.frames?.[sim.at].lit ?? [], labels: true, playing: sim.playing || v.model.kind === 'frames', still, names, pick: () => {} }
  return <StageContext value={stage}><svg ref={ref} viewBox={`0 0 ${v.size!.join(' ')}`} className="art"><v.Scene state={state} p={sim.p} set={() => {}} zoom={1} /></svg></StageContext>
}

/** A look at a visualization without its controls. It is fetched when it comes near, and never needed: everything it shows is on its own page. */
export function Glimpse({ of, domain }: { of: VisualizationSummary; domain: DomainId }) {
  const ref = useRef<HTMLDivElement>(null), near = useOnScreen(ref, '100px'), [found, setFound] = useState<Visualization>()
  useEffect(() => {
    if (!near || of.kind === 'model') return
    let here = true
    // Somebody who only passes over a list does not start a download with every line.
    const id = setTimeout(() => loadVisualization(of.id).then((v) => { if (here) setFound(v) }, () => {}), 140)
    return () => { here = false; clearTimeout(id) }
  }, [near, of])
  const ready = found?.id === of.id && found.size
  return <div ref={ref} className={s.glimpse} aria-hidden inert><div key={ready ? found.id : 'still'} data-still={!ready}>{ready ? <Guard><Running v={found} /></Guard> : <DomainArt id={domain} />}</div></div>
}
