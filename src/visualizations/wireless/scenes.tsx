import { useMemo } from 'react'
import { PER_BIT } from '@/labs/wireless/model'
import { useStage } from '../engine/context'
import { Arrow, Box, clamp, Part, Plot, range, Tag, Traveller, Wire } from '../shared/kit'
import type { SceneProps, Tone } from '../types'
import { drive, ROAD, TIMES, type Air, type Carried, type Drive, type Hops, type Link, type Nearby, type Wave } from './models'
import s from './wireless.module.css'

const line = (x0: number, w: number, y: number, up: number, f: (n: number) => number, points = 240) => `M${range(points + 1).map((i) => `${(x0 + (i / points) * w).toFixed(1)} ${(y - f(i / points) * up).toFixed(1)}`).join('L')}`
export const metres = (m: number) => (m >= 1 ? `${m.toFixed(m < 10 ? 2 : 0)} m` : m >= 0.01 ? `${(m * 100).toFixed(1)} cm` : `${(m * 1000).toFixed(1)} mm`)

export function WaveScene({ state: x, p }: SceneProps<Wave>) {
  const X = 90, W = 660, one = W / x.cycles, y = 170, up = 84
  // The first crest that lies far enough inside the picture.
  const crest = ((((x.t + 0.25 - x.turn / 360) % 1) + 1) % 1) * one + X, from = crest < X + 6 ? crest + one : crest
  return (
    <>
      <path d={`M${X} ${y}H${X + W}`} className={s.axis} /><Tag x={X - 14} y={y + 5} anchor="end" size={13}>0</Tag>
      {!!p.compare && <Part id="second"><path d={line(X, W, y, up, x.second)} data-ink="amber" className={s.wave} /></Part>}
      <Part id="wave" hit={[X, 70, W, 200]}><path d={line(X, W, y, up, x.at)} data-ink="cyan" className={s.wave} /></Part>
      {from + one <= X + W + 2 && <Part id="length" hit={[from, 26, one, 44]}><Arrow d={`M${from + one / 2} 52L${from + 2} 52`} tone="violet" /><Arrow d={`M${from + one / 2} 52L${from + one - 2} 52`} tone="violet" /><path d={`M${from} 46V${y - x.height * up}M${from + one} 46V${y - x.height * up}`} className={s.guide} /><Tag x={from + one / 2} y={40} strong size={14} tone="violet">one wavelength: {metres(x.length)}</Tag></Part>}
      <Part id="height" hit={[760, 80, 90, 100]}><Arrow d={`M776 ${y}L776 ${y - x.height * up}`} tone="mint" /><Tag x={788} y={y - (x.height * up) / 2 + 5} anchor="start" size={13} tone="mint">amplitude</Tag></Part>
      <Part id="antenna" hit={[X, 290, 330, 60]}><path d={`M${X + 4} 340v-44M${X - 10} 296h28`} className={s.metal} /><Tag x={X + 30} y={314} anchor="start" size={14}>A quarter-wave antenna for this frequency</Tag><Tag x={X + 30} y={336} anchor="start" size={14} strong mono>{metres(x.quarter)}</Tag></Part>
      <Tag note x={X + W} y={286} size={13} anchor="end">moving to the right, at the speed of light</Tag>
    </>
  )
}

export function CarryScene({ state: x }: SceneProps<Carried>) {
  const X = 104, W = 680, n = x.bits.length, one = W / n, path = (data: number[], y: number, up: number) => `M${data.map((v, i) => `${(X + (i / data.length) * W).toFixed(1)} ${(y - clamp(v, -2.6, 2.6) * up).toFixed(1)}`).join('L')}`
  const sent = useMemo(() => path(x.sent, 150, 26), [x.sent]), heard = useMemo(() => path(x.heard, 262, 24), [x.heard])
  return (
    <>
      <Part id="bits" hit={[20, 28, 770, 50]}><Tag x={92} y={62} anchor="end" size={13.5}>Bits to send</Tag>{x.bits.map((b, i) => <g key={i} data-ink={b ? 'violet' : 'plain'} className={s.bit} data-on={!!b}><rect x={X + i * one + 2} y="42" width={one - 4} height="30" rx="4" /><text x={X + (i + 0.5) * one} y="62" textAnchor="middle">{b}</text></g>)}</Part>
      {range(n + 1).map((i) => <path key={i} d={`M${X + i * one} 82V320`} className={s.guide} />)}
      <Part id="sent" hit={[20, 100, 770, 100]}><Tag x={92} y={154} anchor="end" size={13.5}>Sent</Tag><path d={sent} data-ink="cyan" className={s.wave} /></Part>
      <Part id="heard" hit={[20, 206, 770, 110]}><Tag x={92} y={266} anchor="end" size={13.5}>Received</Tag><path d={heard} data-ink="amber" className={s.thin} /></Part>
      <Part id="read" hit={[20, 326, 770, 44]}><Tag x={92} y={354} anchor="end" size={13.5}>Understood</Tag>{x.read.map((b, i) => { const ok = b === x.bits[i]; return <g key={i} data-ink={ok ? 'mint' : 'rose'} className={s.bit} data-on="true"><rect x={X + i * one + 2} y="334" width={one - 4} height="30" rx="4" /><text x={X + (i + 0.5) * one} y="354" textAnchor="middle">{b}</text></g> })}</Part>
      <Tag note x={X + W} y={394} anchor="end" size={12.5}>{PER_BIT} measurements for each bit</Tag>
    </>
  )
}

export function LinkScene({ state: x, p }: SceneProps<Link>) {
  const { still, playing } = useStage(), A = 120, B = 200 + (Math.log10(x.metres) / 2) * 480, y = 190, strong = clamp((x.power + 90) / 60, 0.05, 1)
  return (
    <>
      <Part id="pattern" hit={[40, 100, 160, 180]}><g transform={`rotate(${90 - x.face} ${A} ${y})`}><path d={`M${range(73).map((n) => { const a = (n / 72) * 2 * Math.PI, r = 74 * 10 ** ((dipoleAt(a) - 2.15) / 20); return `${(A + Math.cos(a) * r).toFixed(1)} ${(y - Math.sin(a) * r).toFixed(1)}` }).join('L')}Z`} className={s.lobe} /></g></Part>
      {range(4).map((n) => { const r = 40 + ((B - A - 40) / 4) * (n + 1); return <path key={n} d={`M${A + r * 0.94} ${y - r * 0.34}A${r} ${r} 0 0 1 ${A + r * 0.94} ${y + r * 0.34}`} data-ink="cyan" className={playing && !still ? s.ripple : s.ring} style={{ opacity: clamp(1 - n * 0.22, 0.2, 1), animationDelay: `${n * 0.22}s` }} /> })}
      <Part id="sender" hit={[80, 110, 80, 200]}><g transform={`rotate(${90 - x.face} ${A} ${y})`}><path d={`M${A} ${y - 44}V${y + 44}`} className={s.metal} /></g><circle cx={A} cy={y} r="5" className={s.feed} /><Tag x={A} y={302} strong size={14}>sender, 0.1 W</Tag></Part>
      {p.wall !== 'none' && <Part id="wall" hit={[(A + B) / 2 - 20, 70, 40, 240]}><rect x={(A + B) / 2 - 8} y="76" width="16" height="228" className={s.wall} /><Tag x={(A + B) / 2} y={324} size={13}>−{x.blocked} dB</Tag></Part>}
      <Part id="receiver" hit={[B - 40, 110, 100, 200]}><g transform={`rotate(${x.tilt} ${B} ${y})`}><path d={`M${B} ${y - 44}V${y + 44}`} className={s.metal} /></g><circle cx={B} cy={y} r={5 + strong * 7} className={s.got} style={{ fillOpacity: strong }} /><Tag x={B} y={302} strong size={14}>receiver</Tag></Part>
      <Tag x={(A + B) / 2} y={54} size={14}>{x.metres.toFixed(x.metres < 10 ? 1 : 0)} m, drawn in tenfold steps</Tag>
      <Part id="budget" hit={[40, 338, 780, 80]}>{([['sent', 20, 'mint'], ['spreading', -x.spread, 'amber'], ['antennas', x.gain + 2.15, 'violet'], ['wall', -x.blocked, 'amber'], ['turned', -x.twisted, 'violet'], ['arrives', x.power, x.bars > 1 ? 'mint' : 'rose']] as [string, number, Tone][]).map(([name, v, tone], n) => <g key={name}><Tag x={106 + n * 128} y={362} size={13}>{name}</Tag><Tag x={106 + n * 128} y={388} size={16} strong mono tone={tone}>{v > 0 && n ? '+' : ''}{v.toFixed(0)}{n === 0 || n === 5 ? ' dBm' : ' dB'}</Tag></g>)}</Part>
    </>
  )
  function dipoleAt(a: number) { const c = Math.sin(a), q = Math.cos(a); return Math.abs(q) < 1e-3 ? -30 : Math.max(-30, 10 * Math.log10(1.64 * (Math.cos((Math.PI / 2) * c) / q) ** 2)) }
}

const spots: [number, number][] = [[140, 96], [660, 96], [250, 236], [550, 236]]
const kindOf: Record<string, [Tone, string]> = { data: ['cyan', 'data'], crash: ['rose', 'clash'], rts: ['violet', 'ask'], cts: ['mint', 'go'], ack: ['mint', ''] }
export function AirScene({ state: x }: SceneProps<Air>) {
  const { still } = useStage(), T = (t: number) => 130 + (Math.max(0, t - shift) / 2400) * 660, shift = Math.max(0, x.now - 2400), lanes = x.part === 'share' ? x.count + 1 : 0
  const ring = (cx: number, cy: number, tone: Tone) => range(3).map((n) => <circle key={n} cx={cx} cy={cy} r={34 + n * 26} data-ink={tone} className={still ? s.ring : s.pulse} style={{ animationDelay: `${n * 0.25}s`, opacity: still ? 0.6 - n * 0.18 : undefined }} />)
  return (
    <>
      {x.sending.map((n) => { const [cx, cy] = n < 0 ? [400, 130] : spots[n]; return <g key={n}>{ring(cx, cy, x.step === 'crash' ? 'rose' : n < 0 ? 'mint' : 'cyan')}</g> })}
      {x.message && ring(x.message.from === 'ap' ? 400 : 140, x.message.from === 'ap' ? 130 : 96, x.message.from === 'ap' ? 'mint' : 'cyan')}
      <Part id="ap" hit={[330, 90, 140, 80]}><Box x={400} y={130} w={132} h={58} name="Access point" tone="mint" on={x.sending.includes(-1) || x.message?.from === 'ap'} /></Part>
      {range(x.count).map((n) => <Part key={n} id={`d${n}`} hit={[spots[n][0] - 64, spots[n][1] - 32, 128, 64]}><Box x={spots[n][0]} y={spots[n][1]} w={118} h={56} name={x.part === 'join' ? 'Phone' : `Device ${n + 1}`} value={x.part === 'join' ? (x.joined ? 'trusted' : ' ') : x.counters[n] !== undefined ? `waits ${x.counters[n]}` : ' '} tone={x.step === 'crash' && x.sending.includes(n) ? 'rose' : 'violet'} on={x.sending.includes(n) || x.message?.from === 'phone'} /></Part>)}
      {x.message && <Traveller d={x.message.from === 'ap' ? 'M330 120L204 104' : 'M204 104L330 120'} run={x.step} tone={x.message.from === 'ap' ? 'mint' : 'cyan'} />}
      {x.message && <Tag x={268} y={78} strong size={14} tone={x.message.from === 'ap' ? 'mint' : 'cyan'}>{x.message.text}</Tag>}
      {x.hidden && x.count > 1 && x.part === 'share' && <Part id="hidden" hit={[280, 28, 240, 40]}><path d="M206 68Q400 16 594 68" className={s.deaf} /><Tag x={400} y={34} size={13} tone="rose">1 and 2 cannot hear each other</Tag></Part>}
      {lanes > 0 && <Part id="time" hit={[20, 290, 790, 34 + lanes * 28]}>{range(lanes).map((n) => <g key={n}><Tag x={118} y={318 + n * 28} anchor="end" size={12.5}>{n < x.count ? `Device ${n + 1}` : 'Access point'}</Tag><path d={`M130 ${324 + n * 28}H790`} className={s.lane} /></g>)}{x.turns.filter((t) => t.to > shift).map((t, i) => { const lane = t.who < 0 ? x.count : t.who, [tone, name] = kindOf[t.kind], w = T(t.to) - T(t.from); return <g key={i} data-ink={tone} className={s.block}><rect x={T(t.from)} y={302 + lane * 28} width={Math.max(3, w - 1)} height="20" rx="3" />{w > 38 && <text x={T(t.from) + w / 2} y={316 + lane * 28} textAnchor="middle">{name}</text>}</g> })}</Part>}
      {x.part === 'join' && [['Find', ['beacon', 'ask', 'agree']], ['Prove the password, and make a key', ['key 1', 'key 2', 'key 3', 'key 4']]].map(([title, list], row) => <g key={title as string}><Tag x={130} y={272 + row * 84} anchor="start" size={14}>{title}</Tag>{(list as string[]).map((step, n) => { const order = ['beacon', 'ask', 'agree', 'key 1', 'key 2', 'key 3', 'key 4'], done = order.indexOf(step) <= order.indexOf(x.step), by = ['ask', 'key 2', 'key 4'].includes(step); return <g key={step} data-ink={by ? 'cyan' : 'mint'} className={s.bit} data-on={done}><rect x={130 + n * 134} y={284 + row * 84} width="122" height="40" rx="6" /><text x={191 + n * 134} y={309 + row * 84} textAnchor="middle">{step}</text></g> })}</g>)}
      {x.part === 'join' && x.joined && <Tag x={130} y={438} anchor="start" size={14} strong tone="mint">Key agreed. The password never went through the air.</Tag>}
      {x.part === 'share' && <Tag note x={790} y={318 + lanes * 28} anchor="end" size={12.5}>a data block lasts about {TIMES.data} µs here</Tag>}
    </>
  )
}

export function HopScene({ state: x }: SceneProps<Hops>) {
  const X = (c: number) => 70 + c * 8.8, width = 20 * 8.8, left = X(2412 + (x.channel - 1) * 5 - 10 - 2402)
  return (
    <>
      <Part id="wifi" hit={[left, 40, width, 280]}><rect x={left} y="44" width={width} height="272" rx="8" className={s.busy} style={{ fillOpacity: 0.08 + (x.busy / 100) * 0.3 }} /><Tag x={left + width / 2} y={36} size={13.5} tone="amber">Wi-Fi channel {x.channel}</Tag></Part>
      <Part id="channels" hit={[66, 318, 712, 34]}>{range(79).map((c) => <rect key={c} x={X(c)} y="322" width="7" height="12" rx="1.5" className={s.channel} data-use={x.use.includes(c)} />)}<Tag x={70} y={354} anchor="start" size={12.5}>2,402 MHz</Tag><Tag x={770} y={354} anchor="end" size={12.5}>2,480 MHz</Tag><Tag x={420} y={354} size={12.5}>79 channels of Bluetooth</Tag></Part>
      <Part id="hops" hit={[66, 44, 712, 270]}>{x.hops.map((h, n) => <rect key={n} x={X(h.channel) - 1} y={52 + n * 4.3} width="10" height="4" rx="1" className={s.hop} data-lost={h.lost} data-now={n === x.hops.length - 1} />)}</Part>
      <Tag note x={58} y={64} anchor="end" size={12.5}>time</Tag><path d="M50 74V296M44 288l6 10l6 -10" />
    </>
  )
}

export function NearScene({ state: x }: SceneProps<Nearby>) {
  const D = 200 + x.cm * 26, y = 170
  return (
    <>
      {range(5).map((n) => <ellipse key={n} cx={160 + n * 22} cy={y} rx={30 + n * 34} ry={40 + n * 22} className={s.field} style={{ opacity: clamp(0.9 - n * 0.17, 0.1, 1) * (x.metal ? 0.35 : 1) }} />)}
      <Part id="reader" hit={[90, 70, 80, 210]}><rect x="104" y="80" width="42" height="180" rx="8" className={s.device} />{range(4).map((n) => <path key={n} d={`M${146 + n * 3} ${110 + n * 6}V${230 - n * 6}`} className={s.coil} />)}<Tag x={126} y={286} strong size={14}>reader</Tag></Part>
      {x.metal && <Part id="metal" hit={[D - 30, 80, 24, 180]}><rect x={D - 26} y="92" width="9" height="156" className={s.plate} /><Tag x={D - 22} y={82} size={12.5}>metal</Tag></Part>}
      <Part id="card" hit={[D - 14, 70, 70, 210]}><g transform={`rotate(${x.tilt} ${D + 8} ${y})`}><rect x={D} y="104" width="14" height="132" rx="4" className={s.device} />{range(3).map((n) => <path key={n} d={`M${D - 3 - n * 3} ${122 + n * 6}V${218 - n * 6}`} className={s.coil} />)}<circle cx={D + 7} cy={y} r="8" className={s.chip} data-on={x.awake} /></g><Tag x={D + 8} y={286} strong size={14} tone={x.awake ? 'mint' : undefined}>{x.awake ? 'awake' : 'asleep'}</Tag></Part>
      {x.awake && <Traveller d={`M${D} 140L150 140`} run={`${x.cm}${x.tilt}`} tone="mint" label="number" />}
      <Part id="power" hit={[560, 60, 250, 230]}><Plot x={590} y={84} w={206} h={150} across={[0, 10]} up={[0, 1]} xName="distance, 0 to 10 cm" yName="field that reaches the card" curves={[{ tone: 'violet', points: x.line }]} mark={x.cm} lines={[{ at: 0.2, name: 'needed to wake up', tone: 'mint' }]} /></Part>
    </>
  )
}

export function DriveScene({ state: x, p }: SceneProps<Drive>) {
  const X = (km: number) => 60 + (km / ROAD) * 720, all = useMemo(() => drive(p.margin as number, ROAD), [p.margin]), tones: Tone[] = ['violet', 'amber', 'cyan'], car = X(x.km)
  return (
    <>
      {x.masts.map((m, n) => <Part key={m.name} id="mast" hit={[X(m.x) - 40, 20, 80, 130]}><path d={`M${X(m.x)} 140V56M${X(m.x) - 14} 140L${X(m.x)} 70L${X(m.x) + 14} 140`} className={s.metal} data-ink={tones[n]} />{x.on === n && range(3).map((k) => <path key={k} d={`M${X(m.x) - 14 - k * 11} ${50 - k * 5}a${20 + k * 12} ${20 + k * 12} 0 0 1 ${28 + k * 22} 0`} data-ink={tones[n]} className={s.wave} />)}<Tag x={X(m.x) + 24} y={112} anchor="start" size={13.5} tone={tones[n]}>{m.name}</Tag></Part>)}
      <path d="M50 172H790" className={s.road} /><Part id="phone" hit={[car - 34, 140, 68, 50]}><rect x={car - 24} y="152" width="48" height="18" rx="6" className={s.car} /><circle cx={car - 12} cy="172" r="6" className={s.wheel} /><circle cx={car + 12} cy="172" r="6" className={s.wheel} /></Part>
      <Wire d={`M${car} 150L${X(x.masts[x.on].x)} 62`} tone={tones[x.on]} flow={0.6} />
      <Part id="levels" hit={[40, 196, 770, 170]}><Plot x={60} y={220} w={720} h={126} across={[0, ROAD]} up={[-90, -20]} xName="the road" yName="signal of each mast" curves={x.masts.map((m, n) => ({ tone: tones[n], name: m.name, points: x.curve.map((c): [number, number] => [c.at, c.levels[n]]) }))} mark={x.km} ticks={[[-80, '−80'], [-40, '−40']]} /></Part>
      <Tag x={60} y={382} anchor="start" size={13.5}>Changes so far: {x.changes}, on the whole road {all.changes}</Tag>
    </>
  )
}
