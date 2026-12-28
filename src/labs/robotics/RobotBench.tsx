import { lazy, Suspense, useCallback, useEffect, useRef, useState } from 'react'
import { Pause, Play, RotateCcw, StepForward } from 'lucide-react'
import { useFrameLoop, useTheme, useTokens } from '@/lib/hooks'
import { Canvas2D, type Draw } from '@/components/diagrams/Canvas2D'
import { Expand, Loading } from '@/components/ui/blocks'
import { Button, Slider } from '@/components/ui/controls'
import { BenchFrame, Problems, Readout, type BenchProps } from '../engine/Bench'
import { TimeChart } from '../engine/Chart'
import { BODY, EYES, Robot, turnRadius, type RobotReading } from './robot'
import { ray, worlds } from './world'
import s from '../engine/bench.module.css'
import r from './robot.module.css'

const CodeEditor = lazy(() => import('../code-editor/CodeEditor'))
const commands: [string, string][] = [
  ['robot.drive(left, right)', 'Power of each wheel, from −255 to 255. Below 30 a wheel does not move.'], ['robot.stop()', 'Both wheels off.'], ['robot.distance()', 'Centimetres to the next thing ahead. With an angle, such as robot.distance(90), it looks to the left; −90 is right.'],
  ['robot.line(n)', 'Darkness under line sensor 0 to 4, from left to right. 0 is floor, 1000 is line.'], ['robot.linePosition()', 'Where the line is: −100 is far left, 0 in the middle, 100 far right.'], ['robot.heading()', 'Direction in degrees. It grows when turning left.'],
  ['robot.leftTicks(), robot.rightTicks()', `Wheel turns counted in steps of 1/${BODY.slots}. robot.resetTicks() starts again at 0.`], ['robot.plot("name", value)', 'Draws a value on the chart. Up to three names.'],
]

export default function RobotBench({ config, onChange, undo, redo, report, guide }: BenchProps<'robot'>) {
  const { code, world, balance, knobs } = config
  const [state, setState] = useState<'idle' | 'running' | 'paused'>('idle')
  const [ranWith, setRanWith] = useState(code)
  const robot = useRef<Robot>(null)
  robot.current ??= new Robot(config)
  const [reading, setReading] = useState<RobotReading>(() => robot.current!.read())
  const shown = useRef(0), best = useRef({ laps: 0, bumps: 0 })
  const c = useTokens(['text', 'text-2', 'text-3', 'line', 'line-strong', 'surface', 'raised', 'violet', 'cyan', 'mint', 'amber', 'rose', 'sunken'])

  const show = useCallback((running: boolean) => { const x = robot.current!.read(); best.current = { laps: Math.max(best.current.laps, x.laps), bumps: x.bumps }; setReading(x); report({ ...x, running, best: best.current }) }, [report])
  const fresh = useCallback(() => { robot.current = new Robot({ code, world, balance, knobs }); best.current = { laps: 0, bumps: 0 } }, [code, world, balance, knobs])
  // Sliders act at once. Another floor or another program starts from the beginning.
  useEffect(() => { robot.current!.setup = { ...robot.current!.setup, balance, knobs } }, [balance, knobs])
  useEffect(() => { fresh(); setState('idle'); show(false) }, [world])
  useEffect(() => { if (state === 'idle') { fresh(); show(false) } }, [code, state])
  useFrameLoop((_, delta) => {
    robot.current!.advance(delta, 11)
    const now = performance.now()
    if (now - shown.current > 90) { shown.current = now; show(true); if (robot.current!.stopped) setState('paused') }
  }, state === 'running')

  // The line is always darker than the floor, whatever the theme, because the sensors look for darkness.
  const night = useTheme() === 'dark'
  const draw: Draw = (g, w, h) => {
    const bot = robot.current!, floor = bot.world, k = Math.min((w - 20) / floor.w, (h - 20) / floor.h), ox = (w - floor.w * k) / 2, oy = (h - floor.h * k) / 2
    const X = (x: number) => ox + x * k, Y = (y: number) => h - oy - y * k
    g.fillStyle = floor.line && night ? c['text-2'] : c.surface; g.fillRect(X(0), Y(floor.h), floor.w * k, floor.h * k)
    g.strokeStyle = c.line; g.lineWidth = 1
    for (let x = 20; x < floor.w; x += 20) { g.beginPath(); g.moveTo(X(x), Y(0)); g.lineTo(X(x), Y(floor.h)); g.stroke() }
    for (let y = 20; y < floor.h; y += 20) { g.beginPath(); g.moveTo(X(0), Y(y)); g.lineTo(X(floor.w), Y(y)); g.stroke() }
    g.strokeStyle = c['line-strong']; g.lineWidth = 2; g.strokeRect(X(0), Y(floor.h), floor.w * k, floor.h * k)
    if (floor.goal) { const a = floor.goal; g.fillStyle = c.mint; g.globalAlpha = 0.18; g.fillRect(X(a.x), Y(a.y + a.h), a.w * k, a.h * k); g.globalAlpha = 1; g.fillStyle = c.mint; g.font = '12px "Instrument Sans Variable", sans-serif'; g.fillText('goal', X(a.x) + 6, Y(a.y + a.h) + 16) }
    for (const a of floor.walls) { g.fillStyle = c['text-3']; g.fillRect(X(a.x), Y(a.y + a.h), a.w * k, a.h * k) }
    if (floor.line) { g.strokeStyle = night ? c.sunken : c.text; g.lineWidth = 2.4 * k; g.lineJoin = 'round'; g.beginPath(); floor.line.forEach(([x, y], n) => (n ? g.lineTo(X(x), Y(y)) : g.moveTo(X(x), Y(y)))); g.closePath(); g.stroke() }
    const { trail } = bot.read()
    g.strokeStyle = c.violet; g.globalAlpha = 0.55; g.lineWidth = 2; g.beginPath(); trail.forEach(([x, y], n) => (n ? g.lineTo(X(x), Y(y)) : g.moveTo(X(x), Y(y)))); g.stroke(); g.globalAlpha = 1
    // The circle that these two wheel speeds lead to.
    const radius = turnRadius(...bot.speeds)
    if (Math.abs(radius) < 150 && Math.abs(bot.speeds[0] - bot.speeds[1]) > 2) { const cx = bot.x - radius * Math.sin(bot.a), cy = bot.y + radius * Math.cos(bot.a); g.strokeStyle = c.cyan; g.globalAlpha = 0.4; g.setLineDash([4, 6]); g.lineWidth = 1.5; g.beginPath(); g.arc(X(cx), Y(cy), Math.abs(radius) * k, 0, 7); g.stroke(); g.setLineDash([]); g.globalAlpha = 1; g.fillStyle = c.cyan; g.beginPath(); g.arc(X(cx), Y(cy), 3, 0, 7); g.fill() }
    if (!floor.line) { g.fillStyle = c.cyan; g.globalAlpha = 0.13; g.beginPath(); g.moveTo(X(bot.x), Y(bot.y)); for (const d of [-0.2, -0.1, 0, 0.1, 0.2]) { const far = Math.min(200, ray(floor, bot.x, bot.y, bot.a + d)); g.lineTo(X(bot.x + far * Math.cos(bot.a + d)), Y(bot.y + far * Math.sin(bot.a + d))) } g.closePath(); g.fill(); g.globalAlpha = 1 }
    g.save(); g.translate(X(bot.x), Y(bot.y)); g.rotate(-bot.a); g.scale(k, k)
    g.fillStyle = c.raised; g.strokeStyle = c.violet; g.lineWidth = 0.9; g.beginPath(); g.arc(0, 0, BODY.radius, 0, 7); g.fill(); g.stroke()
    g.fillStyle = c.text; for (const side of [-1, 1]) g.fillRect(-BODY.wheel, side * (BODY.base / 2) - 0.9, BODY.wheel * 2, 1.8)
    g.fillStyle = c.cyan; g.beginPath(); g.moveTo(BODY.radius - 1.2, 0); g.lineTo(BODY.radius - 4.4, 2.2); g.lineTo(BODY.radius - 4.4, -2.2); g.fill()
    if (floor.line) bot.darkness().forEach((d, n) => { g.fillStyle = d > 400 ? c.amber : c['text-3']; g.beginPath(); g.arc(EYES[n].ahead, -EYES[n].side, 0.65, 0, 7); g.fill() })
    g.restore()
  }

  const start = () => { fresh(); setRanWith(code); setState('running') }
  const step = () => { if (state === 'idle') { fresh(); setRanWith(code) } setState('paused'); robot.current!.stepLine(); show(false) }
  const fault = state === 'idle' || code === ranWith ? reading.fault : undefined
  const plots = Object.entries(reading.plots)
  return (
    <BenchFrame guide={guide} side={<>
      <section className={s.panel}>
        <h3 style={{ marginBottom: 12 }}>What the robot measures</h3>
        <Readout items={[['Left wheel', `${reading.speeds[0].toFixed(0)} cm/s`], ['Right wheel', `${reading.speeds[1].toFixed(0)} cm/s`], ['Ahead', `${reading.distance.toFixed(0)} cm`], ['Heading', `${Math.round(reading.a)}°`], ['Wheel counts', `${reading.ticks[0]}, ${reading.ticks[1]}`], ['Driven', `${reading.travelled.toFixed(0)} cm`], ...(robot.current.world.line ? [['Off the line', `${reading.offLine.toFixed(1)} cm`], ['Laps', reading.laps.toFixed(1)]] as [string, string][] : [['Bumps', String(reading.bumps)]] as [string, string][])]} />
        {robot.current.world.line && <div className={r.eyes} role="img" aria-label={`Line sensors: ${reading.line.join(', ')}`}>{reading.line.map((d, n) => <i key={n} style={{ '--d': d / 1000 } as React.CSSProperties} />)}</div>}
      </section>
      <section className={s.panel}>
        <h3 style={{ marginBottom: 12 }}>Settings</h3>
        <div className={s.stack}>
          {Object.entries(knobs).map(([name, k]) => <Slider key={name} label={`${name}, ${k.name}`} value={k.value} min={k.min} max={k.max} step={k.step} show={(v) => String(Number(v.toFixed(3)))} onChange={(value) => onChange({ ...config, knobs: { ...knobs, [name]: { ...k, value } } }, `knob-${name}`)} />)}
          <Slider label="Strength of the right motor" value={balance} min={70} max={100} show={(v) => `${v}%`} onChange={(v) => onChange({ ...config, balance: v }, 'balance')} />
          <label className={s.note}>Floor<select className={s.select} value={world} onChange={(e) => onChange({ ...config, world: e.target.value })}>{worlds.map((w) => <option key={w.id} value={w.id}>{w.name}</option>)}</select></label>
        </div>
      </section>
      <section className={s.panel}><h3>Printed by the program</h3><pre className={s.console} style={{ minHeight: 70, marginTop: 8 }} data-empty="Use Serial.println(…).">{reading.serial.slice(-1500)}</pre></section>
    </>}>
      <section className={r.stage}>
        <div className={r.bar}>
          {state === 'running' ? <Button onClick={() => { setState('paused'); show(false) }}><Pause size={17} strokeWidth={2} />Pause</Button> : <Button variant="primary" disabled={!!fault && state === 'idle'} onClick={() => (state === 'paused' && !reading.fault ? setState('running') : start())}><Play size={17} strokeWidth={2} />{state === 'paused' && !reading.fault ? 'Go on' : 'Run'}</Button>}
          <Button variant="quiet" disabled={state === 'running' || !!fault} onClick={step}><StepForward size={17} strokeWidth={1.75} />One line</Button>
          <Button variant="quiet" onClick={() => { setState('idle'); fresh(); show(false) }}><RotateCcw size={16} strokeWidth={1.75} />Back to the start</Button>
          <span className={s.state} role="status">{reading.time.toFixed(1)} s</span>
          {reading.arrived && <span className={r.goal}>It reached the goal</span>}
        </div>
        <Canvas2D draw={draw} animated={state === 'running'} className={r.floor} role="img" aria-label={`The floor from above, ${robot.current.world.name.toLowerCase()}. The robot is at ${reading.x.toFixed(0)}, ${reading.y.toFixed(0)} centimetres and faces ${Math.round(reading.a)} degrees.`} />
      </section>
      <Problems list={reading.problems} />
      {plots.length > 0 && <section className={s.panel}><h3 style={{ marginBottom: 10 }}>Values over time</h3><TimeChart label="Plotted values" seconds={12} lines={plots.map(([name, points]) => ({ name, points }))} /></section>}
      <section className={s.code} aria-label="Program">
        <div><h3 style={{ fontSize: '1rem', fontWeight: 600 }}>Program</h3>{state !== 'idle' && code !== ranWith && <><span className={s.state}>Changed since it started.</span><button type="button" className="link small" onClick={start}>Run the new version</button></>}<span className={s.row} style={{ marginLeft: 'auto' }}><button type="button" className="link small" disabled={!undo} onClick={undo}>Undo</button><button type="button" className="link small" disabled={!redo} onClick={redo}>Redo</button></span></div>
        <Suspense fallback={<Loading label="Opening the editor" />}><CodeEditor value={code} onChange={(text) => onChange({ ...config, code: text }, 'code')} language="arduino" label="Program for the robot" line={state === 'paused' && code === ranWith && !reading.fault ? reading.lineNumber : undefined} fault={fault?.line} /></Suspense>
        <p className={s.message} data-ok={fault ? undefined : ''} role="status">{fault ? <><strong>Line {fault.line}.</strong> {fault.text}</> : 'No mistakes found.'}</p>
      </section>
      <Expand title="What the robot understands"><dl className={r.commands}>{commands.map(([name, what]) => <div key={name}><dt>{name}</dt><dd>{what}</dd></div>)}</dl></Expand>
    </BenchFrame>
  )
}
