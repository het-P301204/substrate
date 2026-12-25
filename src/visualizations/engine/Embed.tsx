import { Component, useEffect, useRef, useState, type ReactNode } from 'react'
import { useOnScreen } from '@/lib/hooks'
import { Loading } from '@/components/ui/blocks'
import { Go } from '@/components/ui/Go'
import { experimentHref, getExperiment } from '@/labs/experiments/catalogue'
import { getVisualization, loadVisualization, visualizationHref, visualsFor } from '..'
import type { Visualization } from '../types'
import { Player } from './Player'
import s from './embed.module.css'

/** One broken drawing must not take the page down. */
export class Guard extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false }
  static getDerivedStateFromError = () => ({ failed: true })
  render() { return this.state.failed ? <p className="muted">This drawing could not be shown. The text around it covers the same idea.</p> : this.props.children }
}

/** A visualization inside another page. Its code and texts are fetched when it comes near. */
export function Visual({ id, link = true }: { id: string; link?: boolean }) {
  const ref = useRef<HTMLDivElement>(null)
  const near = useOnScreen(ref, '500px')
  const [found, setFound] = useState<Visualization>()
  const [failed, setFailed] = useState(false)
  const summary = getVisualization(id)!
  useEffect(() => {
    if (!near || found) return
    let here = true
    loadVisualization(id).then((v) => { if (here && v) setFound(v) }, () => { if (here) setFailed(true) })
    return () => { here = false }
  }, [near, id, found])
  const experiment = summary.experiment ? getExperiment(summary.experiment) : undefined
  return (
    <div ref={ref} className={s.visual} data-waiting={!found && !failed}>
      {found ? <Guard><Player v={found} title={summary.title}>{link && <p className={s.links}><Go className="link" to={visualizationHref(summary)}>Open it on its own page</Go>{experiment && <Go className="link" to={experimentHref(experiment)}>Build it in the lab: {experiment.title}</Go>}</p>}</Player></Guard>
        : failed ? <p className="muted">This drawing could not be loaded. Reload the page to try again.</p> : <Loading label="Preparing the drawing" />}
    </div>
  )
}

/** The section of a lesson that shows its visualizations, one at a time. */
export function LessonVisuals({ lesson }: { lesson: string }) {
  const list = visualsFor(lesson)
  const [id, setId] = useState(list[0].id)
  const now = getVisualization(id)!
  return (
    <div className={s.lesson}>
      <p className={s.how}>Follow the guided tour with Next, or switch to Explore and change things yourself. Choose any part to read what it does. Nothing you do here changes your progress in the lesson.</p>
      {list.length > 1 && <ul className={s.choose} aria-label="Visualizations in this lesson">{list.map((v) => <li key={v.id}><button type="button" aria-pressed={v.id === id} onClick={() => setId(v.id)}><strong>{v.title}</strong><span>{v.question}</span></button></li>)}</ul>}
      {list.length === 1 && <p className={s.title}><strong>{now.title}.</strong> {now.question}</p>}
      <Visual key={id} id={id} />
    </div>
  )
}
