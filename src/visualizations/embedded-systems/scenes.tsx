import { useMemo } from 'react'
import { Lamp, Part, Plot, range, Tag } from '../shared/kit'
import type { SceneProps, Tone } from '../types'
import { COUNT, HANDLER, lineNames, pulses, SPAN, type Pulses, type Reaction, type Slot, type Wire } from './models'
import s from './embedded.module.css'

export function PulseScene({ state: x, p }: SceneProps<Pulses>) {
  const span = 4, base = Math.floor(x.t / span) * span, now = x.t - base
  const lines = useMemo(() => { const a = pulses(p.duty as number, p.way as 'pwm', p.smooth as number, 0), at = range(481).map((n) => (n / 480) * span); return { out: at.map((t): [number, number] => [t, a.level(t)]), soft: at.map((t): [number, number] => [t, a.filtered(t)]), saw: at.map((t): [number, number] => [t, Math.floor((t % 1) * COUNT)]) } }, [p.duty, p.way, p.smooth])
  const power = x.average / 3.3, spin = x.t * 360 * power * 2
  return (
    <>
      {x.way === 'pwm' && <Part id="counter" hit={[50, 24, 480, 116]}><Plot x={84} y={44} w={430} h={74} across={[0, span]} up={[0, 17]} xName="" yName="timer counts 0 to 15" curves={[{ tone: 'violet', points: lines.saw }]} mark={now} lines={[{ at: x.limit, name: `limit ${x.limit}`, tone: 'amber' }]} ticks={[[0, '0'], [15, '15']]} /></Part>}
      {x.way === 'dac' && <Part id="counter" hit={[50, 24, 480, 116]}><rect x="84" y="44" width="430" height="74" rx="6" className={s.shelf} /><Tag x={299} y={76} size={14.5}>A DAC needs no timer. The number goes to a ladder of resistors,</Tag><Tag x={299} y={98} size={14.5}>and a steady voltage comes out.</Tag></Part>}
      <Part id="pin" hit={[50, 150, 480, 110]}><Plot x={84} y={166} w={430} h={74} across={[0, span]} up={[0, 3.6]} xName="" yName={x.way === 'pwm' ? 'the pin' : 'the output'} curves={[{ tone: 'amber', points: lines.out }]} mark={now} ticks={[[0, '0 V'], [3.3, '3.3 V']]} /></Part>
      <Part id="average" hit={[50, 272, 480, 118]}><Plot x={84} y={288} w={430} h={74} across={[0, span]} up={[0, 3.6]} xName="four periods" yName="after smoothing" curves={[{ tone: 'mint', points: lines.soft }]} mark={now} ticks={[[0, '0 V'], [3.3, '3.3 V']]} lines={[{ at: x.average, name: `average ${x.average.toFixed(2)} V`, tone: 'mint' }]} /></Part>
      <Part id="led" hit={[590, 40, 180, 130]}>{x.way === 'pwm' ? <><Lamp x={670} y={92} r={30} level={power ** 0.6} /><Tag x={670} y={158} size={14}>LED, as you see it</Tag></> : <><Tag x={670} y={84} size={14}>An LED would stay dark</Tag><Tag x={670} y={104} size={14}>below about 2 volts.</Tag><Tag x={670} y={124} size={14}>Pulses dim it better.</Tag></>}</Part>
      <Part id="motor" hit={[590, 200, 180, 170]}><circle cx="670" cy="272" r="50" className={s.shelf} /><g transform={`rotate(${spin} 670 272)`}>{range(3).map((n) => <path key={n} d="M670 272l-10 -40q10 -12 20 0z" transform={`rotate(${n * 120} 670 272)`} className={s.blade} />)}</g><circle cx="670" cy="272" r="7" className={s.hub} /><Tag x={670} y={350} size={14}>Motor at about {Math.round(power * 100)}%</Tag></Part>
    </>
  )
}

export function ReactionScene({ state: x }: SceneProps<Reaction>) {
  const X = (ms: number) => 60 + (Math.min(ms, SPAN) / SPAN) * 700, seen = x.t >= x.press, done = x.t >= x.answered && x.answered >= 0
  return (
    <>
      <Part id="button" hit={[56, 30, 710, 62]}><Tag x={60} y={50} anchor="start" size={13.5}>button</Tag><path d={`M60 84H${X(x.press)}V60H${X(Math.max(x.press + 20, x.answered + 6))}V84H760`} className={s.signal} data-on={seen} /></Part>
      <Part id="core" hit={[56, 120, 710, 90]}><Tag x={60} y={138} anchor="start" size={13.5}>what the core does</Tag>{x.blocks.filter((k) => k.from < SPAN).map((k, i) => { const w = X(k.to) - X(k.from), past = x.t >= k.from; return <g key={i} data-ink={k.kind === 'handler' ? 'mint' : k.kind === 'check' ? 'amber' : 'violet'} className={s.block} data-past={past}><rect x={X(k.from) + 0.5} y="150" width={Math.max(2, w - 1)} height="48" rx="3" />{w > k.name.length * 6.6 && <text x={X(k.from) + w / 2} y="179" textAnchor="middle">{k.name}</text>}</g> })}</Part>
      <Part id="delay" hit={[56, 214, 710, 92]}>{x.answered >= 0 && x.answered < SPAN && <><path d={`M${X(x.press)} 92V246M${X(x.answered)} 200V246`} className={s.guide} /><path d={`M${X(x.press)} 236H${Math.max(X(x.answered), X(x.press) + 2)}`} data-ink={x.delay > 20 ? 'rose' : 'mint'} className={s.gap} /><Tag x={Math.min(620, X(x.press))} y={268} anchor="start" strong tone={x.delay > 20 ? 'rose' : 'mint'}>{x.delay < 1 ? 'answered at once' : `waited ${Math.round(x.delay)} ms`}</Tag></>}</Part>
      <Lamp x={724} y={266} r={18} level={done && x.t < x.answered + 60 ? 1 : 0} tone="mint" />
      <path d={`M${X(x.t)} 40V214`} className={s.cursor} />
      <Tag x={60} y={322} anchor="start" size={12.5}>0 ms</Tag><Tag x={760} y={322} anchor="end" size={12.5}>{SPAN} ms</Tag><Tag note x={410} y={322} size={12.5}>the handler takes {HANDLER} ms here</Tag>
    </>
  )
}

const kindTone: Record<Slot['kind'], Tone> = { frame: 'plain', address: 'violet', data: 'cyan', ack: 'mint' }
export function SerialScene({ state: x }: SceneProps<{ slots: Slot[]; at: number; wire: Wire; letter: string }>) {
  const names = lineNames[x.wire], n = x.slots.length, W = Math.min(56, 690 / n), X0 = 96, Y = (i: number) => 130 + i * 82
  const wave = (name: string, y: number) => { let d = ''; x.slots.forEach((slot, i) => slot.lines[name].forEach((v, h) => { const px = X0 + (i + h / 2) * W, py = y - v * 36; d += i || h ? `V${py}H${px + W / 2}` : `M${px} ${py}H${px + W / 2}` })); return d }
  return (
    <>
      <rect x={X0 + x.at * W} y="66" width={W} height={names.length * 82 + 6} rx="5" className={s.window} />
      <Part id="slots" hit={[X0, 36, n * W, 32]}>{x.slots.map((slot, i) => <g key={i} data-ink={kindTone[slot.kind]} className={s.block} data-past={i <= x.at}><rect x={X0 + i * W + 1} y="38" width={W - 2} height="26" rx="4" /><text x={X0 + (i + 0.5) * W} y="56" textAnchor="middle" style={{ fontSize: slot.name.length > 3 ? Math.min(12.5, W / 3.6) : 14 }}>{slot.name}</text></g>)}</Part>
      {names.map((name, i) => <Part key={name} id={name === 'TX' || name === 'MOSI' || name === 'SDA' ? 'data' : name === 'CS' ? 'select' : 'clock'} hit={[20, Y(i) - 48, 770, 60]}><Tag x={82} y={Y(i) - 12} anchor="end" strong size={14}>{name}</Tag><path d={wave(name, Y(i))} className={s.line} /><g style={{ clipPath: `inset(0 ${Math.max(0, 100 - ((x.at + 1) / n) * 100)}% 0 0)` }}><path d={wave(name, Y(i))} className={s.line} data-on="true" /></g></Part>)}
      <Tag x={X0} y={Y(names.length - 1) + 40} anchor="start" size={14} mono>“{x.letter}” = {x.letter.charCodeAt(0)} = {x.letter.charCodeAt(0).toString(2).padStart(8, '0')}</Tag>
    </>
  )
}
