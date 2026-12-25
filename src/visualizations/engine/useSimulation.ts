import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { createStore, useStore } from 'zustand'
import { useFrameLoop } from '@/lib/hooks'
import { defaults, lengthOf, type Frame, type Value, type Values, type Visualization } from '../types'

export type PlayMode = 'guided' | 'free'
/** `slow` follows `state` a few times a second, for text that should stay readable. */
interface Moving { t: number; state: unknown; slow: unknown; slowT: number }

/** Everything a visualization does: its settings, its place in time, the tour, and what is chosen. No drawing here. */
export function useSimulation(v: Visualization, { visible, still }: { visible: boolean; still: boolean }) {
  const start = useMemo(() => defaults(v), [v])
  const model = v.model
  const [mode, setMode] = useState<PlayMode>('guided')
  const [step, setStep] = useState(0)
  const [p, setP] = useState<Values>(() => ({ ...start, ...v.steps[0].set }))
  const moves = model.kind !== 'frames'
  const [frame, setFrame] = useState(() => place(v, 0, { ...start, ...v.steps[0].set })[still ? 'to' : 'from'])
  const [playing, setPlaying] = useState(moves && !still)
  const [picked, setPicked] = useState<string>()

  const frames = useMemo(() => (model.kind === 'frames' ? model.frames(p) : undefined), [model, p])
  const first = useRef<{ settings: Values; t: number }>({ settings: p, t: begin(v, v.steps[0].time, p, still) })
  const [moving] = useState(() => createStore<Moving>(() => { const s = model.kind === 'live' ? model.start(first.current.settings) : model.kind === 'clock' ? model.state(first.current.settings, first.current.t) : undefined; return { t: first.current.t, state: s, slow: s, slowT: first.current.t } }))
  const now = useRef(p)
  now.current = p

  /** Puts the clock, or a steered simulation, at a point in time. */
  const seek = useCallback((t: number, settings: Values = now.current) => {
    const s = model.kind === 'clock' ? model.state(settings, t) : model.kind === 'live' ? model.start(settings) : undefined
    moving.setState({ t, state: s, slow: s, slowT: t })
  }, [model, moving])
  // A formula shows a new setting at once, whether it runs or not.
  useEffect(() => { if (model.kind === 'clock') seek(model.loop ? moving.getState().t : Math.min(moving.getState().t, lengthOf(model, p)), p) }, [p, model, seek, moving])

  const last = frames ? frames.length - 1 : 0
  const range = frames && mode === 'guided' ? place(v, step, p, frames.length) : { from: 0, to: last }
  const at = Math.min(frame, last)

  // Frames: one after the other, until the end of this part of the tour.
  const running = playing && visible
  useEffect(() => {
    if (!frames || !running) return
    if (at >= range.to) { setPlaying(false); return }
    const id = setTimeout(() => setFrame(at + 1), (model as { pace?: number }).pace ?? 1500)
    return () => clearTimeout(id)
  }, [running, at, range.to, frames, model])

  const spoken = useRef(0)
  useFrameLoop((seconds, delta) => {
    const old = moving.getState()
    let t = old.t, state = old.state
    if (model.kind === 'clock') {
      t += delta * model.rate
      const end = lengthOf(model, now.current)
      if (t > end) { if (model.loop) t %= end; else { t = end; setPlaying(false) } }
      state = model.state(now.current, t)
    } else if (model.kind === 'live') { t += delta; state = model.next(old.state, now.current, delta) }
    const speak = seconds - spoken.current > 0.16
    if (speak) spoken.current = seconds
    moving.setState(speak ? { t, state, slow: state, slowT: t } : { t, state })
  }, running && (model.kind === 'clock' || model.kind === 'live'))

  // Once it stands still, text and drawing must say the same.
  useEffect(() => { if (!running) moving.setState((m) => ({ slow: m.state, slowT: m.t })) }, [running, moving])

  /** Goes to a stop of the tour, with its settings, and plays what belongs to it. */
  const go = (n: number) => {
    const stop = v.steps[n], settings = { ...start, ...stop.set }
    setMode('guided'); setStep(n); setP(settings); setPicked(undefined)
    now.current = settings
    if (model.kind === 'frames') {
      const { from, to } = place(v, n, settings)
      setFrame(still ? to : from); setPlaying(!still && to > from)
    } else { seek(begin(v, stop.time, settings, still), settings); setPlaying(!still) }
  }
  const change = (key: string, value: Value) => {
    const next = { ...now.current, [key]: value }
    // A run that was over stays over, and shows the whole of the new one.
    if (model.kind === 'clock' && !model.loop && moving.getState().t >= lengthOf(model, now.current)) seek(lengthOf(model, next), next)
    now.current = next
    setP(next)
    // Another setting makes another story, so it begins again.
    if (model.kind === 'frames') { setFrame(mode === 'guided' ? place(v, step, next).from : 0); setPlaying(false) }
    // Steering something that stands still would seem broken.
    if (model.kind === 'live') setPlaying(true)
  }
  const explore = () => { setMode('free'); setPicked(undefined); if (model.kind === 'frames') setPlaying(false) }
  const reset = () => {
    if (mode === 'guided') { go(0); return }
    now.current = start
    setP(start); setPicked(undefined); setFrame(0); seek(0, start); setPlaying(moves && !still)
  }
  const play = () => {
    if (!playing && frames && at >= range.to) setFrame(range.from)
    if (!playing && model.kind === 'clock' && !model.loop && moving.getState().t >= lengthOf(model, now.current)) seek(0)
    setPlaying(!playing)
  }
  const nudge = (way: 1 | -1) => {
    setPlaying(false)
    if (frames) setFrame(Math.max(0, Math.min(last, at + way)))
    else if (model.kind === 'clock') { const t = moving.getState().t + way * model.step, end = lengthOf(model, now.current); seek(model.loop ? (t + end) % end : Math.max(0, Math.min(end, t))) }
    else if (model.kind === 'live') { const old = moving.getState(); let s = old.state; for (let n = 0; n < 5; n++) s = model.next(s, now.current, 0.04); moving.setState({ t: old.t + 0.2, state: s, slow: s, slowT: old.t + 0.2 }) }
  }
  const jump = (n: number) => { setPlaying(false); if (frames) setFrame(n); else seek(n) }
  return { v, mode, step, p, frames, at, range, last, playing, picked, moving, go, change, explore, reset, play, nudge, jump, pick: setPicked }
}
export type Simulation = ReturnType<typeof useSimulation>

/** Where a stop begins in time. Without movement, a run with an end is shown finished. */
const begin = (v: Visualization, time: number | undefined, p: Values, still: boolean) => time ?? (still && v.model.kind === 'clock' && !v.model.loop ? lengthOf(v.model, p) : 0)

/** First and last moment that a stop of the tour covers. */
function place(v: Visualization, step: number, p: Values, count?: number) {
  if (v.model.kind !== 'frames') return { from: 0, to: 0 }
  const end = (count ?? v.model.frames(p).length) - 1, [from, to] = v.steps[step].frames ?? [0, 0]
  const real = (n: number) => Math.max(0, Math.min(end, n < 0 ? end + 1 + n : n))
  return { from: real(from), to: real(to) }
}

/** The state to draw. Only the component that asks is drawn again when time moves. */
export function useSceneState(sim: Simulation, slow = false) {
  const { model } = sim.v
  const moved = useStore(sim.moving, (m) => (slow ? m.slow : m.state))
  const still = useMemo(() => (model.kind === 'still' ? model.state(sim.p) : undefined), [model, sim.p])
  return model.kind === 'still' ? still : model.kind === 'frames' ? (sim.frames![sim.at] as Frame<unknown>).state : moved
}
export const useSceneTime = (sim: Simulation) => useStore(sim.moving, (m) => m.slowT)
