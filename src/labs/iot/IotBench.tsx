import { useCallback, useEffect, useRef, useState } from 'react'
import { Pause, Play, RotateCcw, Send } from 'lucide-react'
import { useFrameLoop } from '@/lib/hooks'
import { Button, Switch } from '@/components/ui/controls'
import { BenchFrame, Problems, type BenchProps } from '../engine/Bench'
import { BoardEditor, createLive, type WireLook } from '../engine/BoardEditor'
import { wireId } from '../engine/board'
import { TimeChart } from '../engine/Chart'
import { Inspector } from '../engine/Inspector'
import { Iot, type IotReading } from './iot'
import { iotKinds } from './parts'
import { iotSymbols, type IotLive } from './symbols'
import s from '../engine/bench.module.css'

const kindName = { read: 'Measured', hop: 'Carried', hub: 'Broker', store: 'Stored', show: 'Shown', rule: 'Rule', act: 'Done', lost: 'Lost', kept: 'Kept' }

export default function IotBench({ config, onChange, undo, redo, report, palette, guide }: BenchProps<'iot'>) {
  const { board } = config
  const [selected, select] = useState<string>()
  const [running, setRunning] = useState(true)
  const [internet, setInternet] = useState(true)
  const [live] = useState(createLive)
  const iot = useRef<Iot>(null)
  iot.current ??= new Iot(board)
  const [reading, setReading] = useState<IotReading>(() => iot.current!.read())
  const [picked, setPicked] = useState<number>()
  const shown = useRef(0)
  const [command, setCommand] = useState({ topic: '', text: 'on' })

  const show = useCallback(() => {
    const r = iot.current!.read(), last = r.events.at(-1), fresh = last && r.time - last.t < 700 ? last : undefined
    const items: Record<string, IotLive> = {}
    for (const i of iot.current!.board.items) {
      const values = Object.values(r.apps[i.id] ?? {})
      items[i.id] = { at: fresh?.at === i.id, lost: fresh?.kind === 'lost', act: r.acts[i.id], shown: i.kind === 'app' ? values.at(-1) : i.kind === 'db' && r.rows[i.id] ? `${r.rows[i.id].length} rows` : undefined, kept: r.hubs[i.id]?.kept, offline: !r.internet && i.kind === 'cloud' }
    }
    // The last few hops light up, so that quick journeys stay visible.
    const recent = new Map(r.events.filter((e) => e.wire && r.time - e.t < 600).map((e) => [e.wire!, e]))
    const wires: Record<string, WireLook> = Object.fromEntries(iot.current!.board.wires.map((w) => { const e = recent.get(wireId(w)); return [wireId(w), { on: !!e, tone: e ? 'cyan' : undefined, flow: e ? (w[0].startsWith(`${e.from}.`) ? 0.8 : -0.8) : 0 }] }))
    live.setState({ items, wires }, true)
    setReading(r)
    report(r)
  }, [live, report])
  useEffect(() => { iot.current!.edit(board); show() }, [board, show])
  useFrameLoop((_, delta) => { iot.current!.advance(delta * 1000); const now = performance.now(); if (now - shown.current > 120) { shown.current = now; show() } }, running)

  const reset = () => { iot.current = new Iot(board); iot.current.setInternet(internet); show() }
  const apps = board.items.filter((i) => i.kind === 'app')
  const listeners = [...new Set(board.items.filter((i) => ['lamp', 'fan', 'siren'].includes(i.kind)).map((i) => String(i.set?.topic ?? iotKinds[i.kind].props.find((p) => p.key === 'topic')!.value)))]
  const send = (from: string) => { iot.current!.publish(from, (command.topic || listeners[0] || 'home/lamp/set').trim(), command.text.trim() || 'on'); show() }
  const journey = picked === undefined ? undefined : reading.events.filter((e) => e.id === picked)
  const rows = Object.values(reading.rows)[0] ?? [], topics = [...new Set(rows.filter((r) => r.value.trim() !== '' && Number.isFinite(Number(r.value))).map((r) => r.topic))].slice(0, 3)
  const here = selected && board.items.some((i) => i.id === selected) ? selected : undefined
  return (
    <BenchFrame guide={guide} side={<>
      {here
        ? <section className={s.panel}><Inspector board={board} id={here} kinds={iotKinds} onChange={(b, key) => onChange({ board: b }, key)} />
            {reading.hubs[here] && Object.keys(reading.hubs[here].last).length > 0 && <><h3 style={{ marginTop: 16 }}>Latest value of each topic</h3><table className={s.table}><tbody>{Object.entries(reading.hubs[here].last).map(([t, v]) => <tr key={t}><td>{t}</td><td>{v}</td></tr>)}</tbody></table></>}
            {reading.apps[here] && <><h3 style={{ marginTop: 16 }}>On its screen</h3><table className={s.table}><tbody>{Object.entries(reading.apps[here]).map(([t, v]) => <tr key={t}><td>{t}</td><td>{v}</td></tr>)}</tbody></table></>}
          </section>
        : <section className={s.panel}><h3>The selected part</h3><p className={s.note}>Choose a sensor to change what it measures, or a rule to change what it does.</p></section>}
      {apps.length > 0 && listeners.length > 0 && <section className={s.panel}>
        <h3>Send a command from {apps[0].id}</h3>
        <div className={s.stack} style={{ gap: 8, marginTop: 10 }}>
          <label className={s.note}>Topic<input className={s.input} list="iot-topics" value={command.topic || listeners[0] || ''} onChange={(e) => setCommand({ ...command, topic: e.target.value })} spellCheck={false} maxLength={80} /><datalist id="iot-topics">{listeners.map((t) => <option key={t} value={t} />)}</datalist></label>
          <div className={s.row} style={{ flexWrap: 'nowrap' }}><input className={s.input} aria-label="Message" value={command.text} onChange={(e) => setCommand({ ...command, text: e.target.value })} maxLength={30} /><Button onClick={() => send(apps[0].id)}><Send size={15} strokeWidth={2} />Send</Button></div>
        </div>
      </section>}
    </>}>
      <BoardEditor board={board} onChange={(b, key) => onChange({ board: b }, key)} kinds={iotKinds} draw={iotSymbols} live={live} label="Connected system" palette={palette} selected={selected} onSelect={select} undo={undo} redo={redo}>
        <Button variant={running ? 'secondary' : 'primary'} onClick={() => setRunning(!running)}>{running ? <><Pause size={17} strokeWidth={2} />Pause</> : <><Play size={17} strokeWidth={2} />Run</>}</Button>
        <Button variant="quiet" onClick={reset}><RotateCcw size={16} strokeWidth={1.75} />Clear</Button>
        <Switch label="Internet at home" checked={internet} onChange={(on) => { setInternet(on); iot.current!.setInternet(on); show() }} />
        <span className={s.state}>{(reading.time / 1000).toFixed(1)} s, {reading.sent} sent, {reading.lost} lost</span>
      </BoardEditor>
      <Problems list={reading.problems} onPick={select} />
      <div className={topics.length ? s.two : undefined}>
        <section className={s.panel}>
          <div className={s.head}><h3>{journey ? 'One message, from start to end' : 'What happened, latest first'}</h3>{journey && <button type="button" className="link small" onClick={() => setPicked(undefined)}>Show everything</button>}</div>
          {journey
            ? <ol className={s.stack} style={{ gap: 10 }}>{journey.map((e, n) => <li key={n}><p>{e.text} <span className={s.state}>{n ? `+${Math.round(e.t - journey[0].t)} ms` : ''}</span></p><pre className={s.console} style={{ minHeight: 0, padding: '6px 10px' }}>{e.form}</pre></li>)}</ol>
            : reading.events.length
              ? <ol className={s.events}>{[...reading.events].reverse().slice(0, 40).map((e, n) => <li key={`${e.id}-${e.at}-${e.t}-${n}`} data-kind={e.kind}><button type="button" onClick={() => setPicked(e.id)}><span>{(e.t / 1000).toFixed(1)}</span><span><strong>{kindName[e.kind]} </strong>{e.text}</span></button></li>)}</ol>
              : <p className={s.note}>Nothing yet. A microcontroller reads its sensors every few seconds.</p>}
          {!journey && reading.events.length > 0 && <p className={s.note} style={{ marginTop: 8 }}>Choose an entry to follow that message on its own, and to see what the data looks like at each stop.</p>}
        </section>
        {topics.length > 0 && <section className={s.panel}><h3 style={{ marginBottom: 10 }}>What the database knows</h3><TimeChart label="Stored values" seconds={30} gap={2.5 * Math.max(...board.items.filter((i) => i.kind === 'device').map((i) => Number(i.set?.every ?? 2)))} lines={topics.map((t) => ({ name: t, points: rows.filter((r) => r.topic === t).map((r) => ({ t: r.t / 1000, v: Number(r.value) })) }))} /></section>}
      </div>
    </BenchFrame>
  )
}
