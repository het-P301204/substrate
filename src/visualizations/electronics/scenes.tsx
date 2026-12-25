import { useMemo } from 'react'
import { si } from '@/lib/units'
import { Arrow, Cells, clamp, Lamp, Part, Plot, range, Tag, Toggle, Wire, Zigzag } from '../shared/kit'
import type { SceneProps } from '../types'
import { amplifier, cmos, junctions, RAIL, response, SUPPLY, SWITCHED, transistor, type AmplifierState, type CmosGate, type CmosState, type Flow, type JunctionState, type Ohm, type Pair, type PartKind, type Response, type TransistorState } from './models'
import s from './electronics.module.css'

/** A battery standing upright, with its longer plate, the + side, on top. */
const Battery = ({ x, y }: { x: number; y: number }) => <g className={s.symbol}><path d={`M${x - 24} ${y - 6}h48`} /><path d={`M${x - 13} ${y + 6}h26`} strokeWidth="5" /><text x={x - 34} y={y - 4} textAnchor="middle">+</text><text x={x - 34} y={y + 16} textAnchor="middle">−</text></g>
/** A switch that lies in a wire, from x to x + 70. */
const Blade = ({ x, y, closed }: { x: number; y: number; closed: boolean }) => <g className={s.symbol}><circle cx={x + 6} cy={y} r="4" /><circle cx={x + 64} cy={y} r="4" /><path d={closed ? `M${x + 10} ${y}h50` : `M${x + 9} ${y - 2}l48 -27`} /></g>
const speed = (amps: number, most: number) => Math.sign(amps) * Math.min(1, Math.abs(amps) / most) ** 0.6

export function OhmScene({ state: { volts, ohms, amps, closed, watts }, set }: SceneProps<Ohm>) {
  const flow = speed(amps, 0.24)
  return (
    <>
      <Part id="wire" hit={[70, 300, 380, 40]}>
        <Wire d="M90 187V80H160" tone="amber" flow={flow} /><Wire d="M230 80H320" tone="amber" flow={flow} /><Wire d="M400 80H470V320H310" tone="amber" flow={flow} /><Wire d="M250 320H90V200" tone="amber" flow={flow} />
      </Part>
      <Part id="battery" hit={[36, 160, 108, 70]}><Battery x={90} y={194} /><Tag x={128} y={199} anchor="start" strong tone="amber" mono>{si(volts, 'V')}</Tag><Tag note x={128} y={219} anchor="start" size={13}>battery</Tag></Part>
      <Part id="switch" hit={[150, 36, 92, 62]}><Blade x={160} y={80} closed={closed} /><Tag note x={195} y={closed ? 58 : 40} size={13}>{closed ? 'closed' : 'open'}</Tag></Part>
      <Part id="resistor" hit={[312, 50, 98, 84]}><g style={{ filter: watts > 0.25 ? 'drop-shadow(0 0 6px var(--rose))' : undefined }}><Zigzag x={320} y={80} w={80} /></g><Tag x={360} y={118} strong mono>{si(ohms, 'Ω')}</Tag></Part>
      <Part id="ammeter" hit={[246, 288, 68, 64]}><circle cx="280" cy="320" r="30" className={s.meter} /><Tag x={280} y={317} strong>A</Tag><Tag x={280} y={334} size={12} mono>{si(amps, 'A')}</Tag></Part>
      <Toggle x={195} y={114} on={closed} name="Switch" onChange={(v) => set('closed', v)} />
      {amps > 0 && <><Arrow d="M430 62L466 62" tone="amber" /><Tag note x={448} y={50} size={12.5}>current</Tag></>}
      <Plot x={560} y={70} w={240} h={236} across={[0, 12]} up={[0, 0.12]} xName="voltage, 0 to 12 V" yName="current" ticks={[[0.03, '30 mA'], [0.06, '60 mA'], [0.09, '90 mA'], [0.12, '120 mA']]}
        curves={[{ tone: 'amber', points: range(121).map((n): [number, number] => [n / 10, n / 10 / ohms]).filter(([, i]) => i <= 0.12) }]} />
      {volts / ohms <= 0.12 && <circle cx={560 + (volts / 12) * 240} cy={306 - (amps / 0.12) * 236} r="6" className={s.spot} />}
      <Tag note x={680} y={352} size={13}>steeper line: less resistance</Tag>
    </>
  )
}

export function PairScene({ state: x, set }: SceneProps<Pair>) {
  const most = 0.12, bar = (v: number) => (v / 12) * 150
  const load = (id: string, x0: number, y: number, ohms: number, v: number, i: number, on: boolean, key: string) => <>
    <Part id={id} hit={[x0 - 6, y - 34, 180, 66]}><Blade x={x0} y={y} closed={on} /><Wire d={`M${x0 + 70} ${y}h20`} tone="amber" on={i > 0} /><Zigzag x={x0 + 90} y={y} w={70} /><Tag x={x0 + 125} y={y - 20} strong mono size={14}>{si(ohms, 'Ω')}</Tag><Tag x={x0 + 125} y={y + 30} mono size={13} tone="amber">{si(i, 'A')}</Tag></Part>
    <Toggle x={x0 + 35} y={y + 26} on={on} name={id === 'r1' ? 'Switch of the first resistor' : 'Switch of the second resistor'} onChange={(on) => set(key, on)} />
    <g className={s.symbol}><rect x={620} y={id === 'r1' ? 96 : 206} width="150" height="26" rx="4" className={s.track} /><rect x={620} y={id === 'r1' ? 96 : 206} width={bar(v)} height="26" rx="4" className={s.level} /></g>
    <Tag x={620} y={id === 'r1' ? 86 : 196} anchor="start" size={13.5}>{id === 'r1' ? 'First' : 'Second'} resistor</Tag><Tag x={770} y={id === 'r1' ? 86 : 196} anchor="end" mono size={13.5} strong>{si(v, 'V')}</Tag>
  </>
  return (
    <>
      {x.way === 'series' ? <>
        <Part id="wire" hit={[60, 290, 460, 30]}><Wire d="M80 173V90H110" tone="amber" flow={speed(x.total, most)} /><Wire d="M270 90H330" tone="amber" flow={speed(x.total, most)} /><Wire d="M490 90H530V305H80V187" tone="amber" flow={speed(x.total, most)} /></Part>
        {load('r1', 110, 90, x.r1, x.v1, x.i1, x.s1, 's1')}{load('r2', 330, 90, x.r2, x.v2, x.i2, x.s2, 's2')}
      </> : <>
        <Part id="wire" hit={[60, 325, 460, 30]}><Wire d="M80 173V90H210" tone="amber" flow={speed(x.total, most)} /><Wire d="M210 90H250" tone="amber" flow={speed(x.i1, most)} /><Wire d="M210 90V220H250" tone="amber" flow={speed(x.i2, most)} /><Wire d="M410 90H500V220" tone="amber" flow={speed(x.i1, most)} /><Wire d="M410 220H500" tone="amber" flow={speed(x.i2, most)} /><Wire d="M500 220V340H80V187" tone="amber" flow={speed(x.total, most)} /></Part>
        {load('r1', 250, 90, x.r1, x.v1, x.i1, x.s1, 's1')}{load('r2', 250, 220, x.r2, x.v2, x.i2, x.s2, 's2')}
        <circle cx="210" cy="90" r="4.5" className={s.dot} /><circle cx="500" cy="220" r="4.5" className={s.dot} />
      </>}
      <Part id="battery" hit={[26, 146, 108, 66]}><Battery x={80} y={180} /><Tag x={116} y={185} anchor="start" strong mono tone="amber">{si(x.volts, 'V')}</Tag></Part>
      <Part id="drop" hit={[606, 40, 180, 206]}><Tag x={620} y={56} anchor="start" strong>Voltage across each</Tag></Part>
      <Tag x={620} y={284} anchor="start" size={13.5}>The battery gives</Tag><Tag x={620} y={308} anchor="start" size={20} strong mono tone="amber">{si(x.total, 'A')}</Tag>
      <Tag note x={620} y={334} anchor="start" size={13}>both together: {si(x.together, 'Ω')}</Tag>
    </>
  )
}

const electrons = range(26).map((n) => ({ x: (n * 0.7549) % 1, y: (0.5 + n * 0.5698) % 1 }))
export function FlowScene({ state: { ac, volts, t, level, moved }, p }: SceneProps<Flow>) {
  const way = Math.sign(level), wave = useMemo(() => range(161).map((n): [number, number] => [n / 40, ac ? volts * Math.sin(Math.PI * (n / 40)) : volts]), [ac, volts])
  const seen = p.show !== 'conventional', arrow = p.show !== 'electrons'
  return (
    <>
      <Part id="wire" hit={[60, 60, 640, 130]}><rect x="60" y="76" width="640" height="98" rx="20" className={s.copper} />{range(12).flatMap((c) => range(3).map((r) => <g key={`${c}-${r}`} className={s.atom}><circle cx={90 + c * 53} cy={98 + r * 27} r="9" /><text x={90 + c * 53} y={102 + r * 27} textAnchor="middle">+</text></g>))}</Part>
      {seen && <Part id="electrons">{electrons.map((e, n) => <circle key={n} cx={74 + (((e.x - moved * 0.05) % 1) + 1) % 1 * 612} cy={90 + e.y * 70} r="5.5" className={s.electron} />)}</Part>}
      {seen && way !== 0 && <><Arrow d={way > 0 ? 'M430 212L330 212' : 'M330 212L430 212'} tone="cyan" width={2.5} /><Tag x={380} y={236} tone="cyan">electrons drift this way</Tag></>}
      {arrow && <Part id="conventional" hit={[300, 14, 180, 52]}>{way !== 0 ? <Arrow d={way > 0 ? 'M320 48L440 48' : 'M440 48L320 48'} tone="amber" width={3} /> : <path d="M360 48h40" />}<Tag x={380} y={32} tone="amber">conventional current</Tag></Part>}
      <Part id="source" hit={[16, 250, 270, 150]}><Tag x={42} y={118} strong size={22} tone={way > 0 ? 'amber' : undefined}>{way > 0 ? '+' : way < 0 ? '−' : ''}</Tag><Tag x={720} y={118} strong size={22} tone={way < 0 ? 'amber' : undefined}>{way > 0 ? '−' : way < 0 ? '+' : ''}</Tag>
        <Tag x={42} y={300} anchor="start" strong>{ac ? 'Alternating current' : 'Direct current'}</Tag><Tag x={42} y={326} anchor="start" size={13.5}>{ac ? 'The push changes sides again and again.' : 'The push always has the same direction.'}</Tag></Part>
      <Plot x={360} y={276} w={330} h={110} across={[0, 4]} up={[-6, 6]} xName="time" yName="push from the supply" curves={[{ tone: 'amber', points: wave }]} mark={t % 4} ticks={[[0, '0']]} />
    </>
  )
}

export function PartsScene({ state: x, p }: SceneProps<Response & { t: number }>) {
  const kind = p.kind as PartKind, volts = p.volts as number, reversed = p.reversed as boolean
  const all = useMemo(() => range(201).map((n) => { const t = n / 20, r = response(kind, volts, reversed, t); return { t, v: r.v, i: r.i * 1000 } }), [kind, volts, reversed])
  const flow = speed(x.i, 0.012), polar = kind === 'diode' || kind === 'led', w = Math.min(1, Math.abs(x.v) / Math.max(volts, 0.1))
  return (
    <>
      <Wire d={x.charging ? 'M80 175V80H130' : 'M130 130V300'} tone="amber" flow={x.charging ? flow : -flow} /><Wire d="M80 190V300H400V250" tone="amber" flow={-flow * Number(x.charging)} />{!x.charging && <Wire d="M400 250V300H130" tone="amber" flow={flow} />}
      <Wire d="M190 80H230" tone="amber" flow={flow} /><Wire d="M310 80H400V130" tone="amber" flow={flow} />
      <Part id="source" hit={[24, 150, 104, 60]}><Battery x={80} y={182} /><Tag x={34} y={228} strong mono tone="amber" anchor="start">{si(volts, 'V')}</Tag></Part>
      <Part id="switch" hit={[118, 56, 80, 86]}><g className={s.symbol}><circle cx="130" cy="80" r="4" /><circle cx="130" cy="130" r="4" /><circle cx="190" cy="80" r="4" /><path d={x.charging ? 'M134 80H186' : 'M133 127L186 83'} /></g></Part>
      <Part id="series" hit={[224, 50, 92, 62]}><Zigzag x={230} y={80} w={80} /><Tag x={270} y={112} size={13} mono>1 kΩ</Tag></Part>
      <Part id="part" hit={[340, 126, 120, 128]}>
        <g className={s.symbol} transform={reversed && polar ? 'rotate(180 400 190)' : undefined}>
          {kind === 'resistor' && <g transform="rotate(90 400 190)"><path d="M340 190h20M440 190h20" /><Zigzag x={360} y={190} w={80} /></g>}
          {kind === 'capacitor' && <><path d="M400 130V180M400 200V250M372 180h56M372 200h56" />{range(Math.round(w * 6)).map((n) => <g key={n}><circle cx={377 + n * 9.4} cy="173" r="2.8" className={s.plus} /><circle cx={377 + n * 9.4} cy="207" r="2.8" className={s.minus} /></g>)}</>}
          {kind === 'inductor' && <><path d="M400 130V148c26 0 26 21 0 21c26 0 26 21 0 21c26 0 26 21 0 21c26 0 26 21 0 21V250" />{range(3).map((n) => <ellipse key={n} cx="400" cy="190" rx={22 + n * 13} ry={52 + n * 8} className={s.field} opacity={(x.i / (volts / 1000 || 1)) * (0.7 - n * 0.18)} />)}</>}
          {polar && <><path d="M400 130V172M400 208V250M378 172h44L400 208ZM378 208h44" />{kind === 'led' && <path d="M430 178l16 -14M434 192l16 -14" className={x.i > 1e-4 ? s.glow : undefined} />}</>}
        </g>
        {kind === 'led' && x.i > 1e-4 && <circle cx="400" cy="190" r="34" className={s.shine} style={{ opacity: Math.min(0.5, x.i * 60) }} />}
        <Tag x={462} y={186} anchor="start" mono strong size={14}>{si(x.v, 'V')}</Tag><Tag x={462} y={206} anchor="start" mono size={13} tone="amber">{si(x.i, 'A')}</Tag>
      </Part>
      <Plot x={580} y={54} w={250} h={106} across={[0, 10]} up={polar && reversed ? [-12, 12] : kind === 'inductor' ? [-12, 12] : [0, 12]} xName="" yName="voltage across the part" curves={[{ tone: 'mint', points: all.map((a): [number, number] => [a.t, a.v]) }]} mark={x.t} ticks={[[0, '0'], [volts, `${volts} V`]]} />
      <Plot x={580} y={206} w={250} h={106} across={[0, 10]} up={kind === 'capacitor' ? [-12, 12] : [0, 12]} xName="time constants, 0 to 10" yName="current" curves={[{ tone: 'amber', points: all.map((a): [number, number] => [a.t, a.i]) }]} mark={x.t} ticks={[[0, '0'], [10, '10 mA']]} />
      <Tag note x={705} y={352} size={13}>at {SWITCHED}, the battery is switched away</Tag>
    </>
  )
}

export function JunctionScene({ state: x }: SceneProps<JunctionState>) {
  const wide = clamp(x.width * 34, 9, 100), middle = 330, going = speed(x.i, 0.04), j = junctions[x.kind], colour = { silicon: 'var(--amber)', red: '#ff5b4d', green: '#3ddc84', blue: '#4d8dff' }[x.kind]
  const inside = (left: boolean) => range(18).map((n) => ({ x: left ? 92 + ((n * 47) % 226) : 348 + ((n * 47) % 226), y: 104 + ((n * 29) % 104) })).filter((c) => (left ? c.x < middle - wide - 6 : c.x > middle + wide + 6))
  return (
    <>
      <Part id="p" hit={[80, 86, 250, 140]}><rect x="80" y="86" width="250" height="140" rx="6" className={s.ptype} /><Tag x={104} y={76} anchor="start" strong tone="violet">p-type</Tag>{inside(true).map((c, i) => <circle key={i} cx={c.x} cy={c.y} r="5" className={s.hole} />)}</Part>
      <Part id="n" hit={[330, 86, 250, 140]}><rect x="330" y="86" width="250" height="140" rx="6" className={s.ntype} /><Tag x={556} y={76} anchor="end" strong tone="cyan">n-type</Tag>{inside(false).map((c, i) => <circle key={i} cx={c.x} cy={c.y} r="5" className={s.electron} />)}</Part>
      <Part id="zone" hit={[middle - wide, 86, wide * 2, 140]}><rect x={middle - wide} y="86" width={wide * 2} height="140" className={s.zone} /><Tag x={middle} y={76} size={13}>empty zone</Tag>{wide > 14 && range(4).map((n) => <g key={n} className={s.fixed}><text x={middle - wide / 2} y={112 + n * 30} textAnchor="middle">−</text><text x={middle + wide / 2} y={112 + n * 30} textAnchor="middle">+</text></g>)}</Part>
      {x.i > 1e-5 && <><Wire d="M100 156H560" tone="amber" flow={going} soft /></>}
      {x.glows && <Part id="light" hit={[290, 226, 80, 60]}>{range(5).map((n) => <path key={n} d={`M${290 + n * 20} 232q6 9 0 18t0 18`} stroke={colour} strokeWidth="2.5" opacity={0.35 + Math.min(0.65, x.i * 40)} />)}</Part>}
      <Part id="supply" hit={[200, 300, 260, 70]}>{/* Drawn from the crystal to the supply. The current runs the other way: from + into the p side, and from the n side back to −. */}<Wire d="M80 156H40V330H290M370 330H620V156H580" tone="amber" flow={-going} /><g className={s.symbol} transform={`translate(330 330) rotate(${x.supply < 0 ? 90 : -90})`}><path d="M-24 -6h48M-13 6h26" /></g><Tag x={330} y={378} strong mono tone="amber">{si(x.supply, 'V')}</Tag><Tag x={290} y={318} size={16}>{x.supply < 0 ? '−' : '+'}</Tag><Tag x={370} y={318} size={16}>{x.supply < 0 ? '+' : '−'}</Tag></Part>
      <Part id="limit" hit={[80, 306, 90, 46]}><rect x="94" y="318" width="66" height="24" className={s.cover} /><Zigzag x={92} y={330} w={70} /><Tag note x={127} y={364} size={12.5}>100 Ω</Tag></Part>
      <Plot x={690} y={86} w={170} h={200} across={[-5, 5]} up={[-5, 50]} xName="junction voltage" yName="current" ticks={[[0, '0'], [25, '25 mA'], [50, '50 mA']]} curves={[{ tone: 'amber', points: range(201).map((n): [number, number] => { const v = -5 + n / 20, vt = j.ideal * 0.02585; return [v, Math.min(60, 10 * Math.exp((v - j.at10) / vt))] }).filter(([, i], n, all) => i < 55 || (all[n - 1]?.[1] ?? 0) < 50) }]} />
      <circle cx={690 + ((x.v + 5) / 10) * 170} cy={286 - ((clamp(x.i * 1000, -5, 50) + 5) / 55) * 200} r="5.5" className={s.spot} />
    </>
  )
}

/** The transistor itself, cut open. */
function Inside({ state: x }: { state: TransistorState }) {
  const strength = x.light, on = x.region !== 'off'
  if (x.kind === 'mosfet') return (
    <Part id="inside" hit={[530, 80, 300, 220]}>
      <rect x="540" y="170" width="280" height="120" rx="6" className={s.ptype} /><path d="M556 170h74v26a16 16 0 0 1 -16 16h-42a16 16 0 0 1 -16 -16z" className={s.ntype} /><path d="M730 170h74v26a16 16 0 0 1 -16 16h-42a16 16 0 0 1 -16 -16z" className={s.ntype} />
      <rect x="626" y="162" width="108" height="8" className={s.oxide} /><rect x="626" y="138" width="108" height="24" rx="3" className={s.gate} style={{ fillOpacity: 0.12 + (x.input / 5) * 0.6 }} /><Tag x={680} y={155} size={13} strong>gate</Tag><Tag x={593} y={196} size={13}>source, n</Tag><Tag x={767} y={196} size={13}>drain, n</Tag><Tag x={680} y={268} size={13}>p-type silicon</Tag>
      {on && <><rect x="628" y="171" width="104" height={4 + strength * 9} className={s.channel} /><Wire d="M760 176H600" tone="amber" flow={strength} /><Tag note x={680} y={206} size={12.5} tone="cyan">channel</Tag></>}
    </Part>
  )
  const npn = x.kind === 'npn', outer = npn ? s.ntype : s.ptype, inner = npn ? s.ptype : s.ntype
  return (
    <Part id="inside" hit={[530, 80, 300, 220]}>
      <rect x="600" y="92" width="150" height="86" rx="4" className={outer} /><rect x="600" y="178" width="150" height="20" className={inner} /><rect x="600" y="198" width="150" height="86" rx="4" className={outer} />
      <Tag x={760} y={138} anchor="start" size={13}>{npn ? 'collector, n' : 'emitter, p'}</Tag><Tag x={760} y={193} anchor="start" size={13}>base, thin</Tag><Tag x={760} y={246} anchor="start" size={13}>{npn ? 'emitter, n' : 'collector, p'}</Tag>
      {on && <><Wire d="M675 96V280" tone="amber" flow={strength} width={3 + strength * 5} /><Wire d={npn ? 'M560 188H640' : 'M640 188H560'} tone="violet" flow={clamp(x.control * 900, 0.15, 1)} /></>}
      <Tag note x={556} y={176} size={12.5} tone="violet">{si(x.control, 'A')}</Tag><Tag note x={690} y={120} anchor="start" size={12.5} tone="amber">{si(x.amps, 'A')}</Tag>
    </Part>
  )
}
export function TransistorScene({ state: x }: SceneProps<TransistorState>) {
  const pnp = x.kind === 'pnp', flow = speed(x.amps, 0.05), lampY = pnp ? 288 : 110, y = pnp ? 132 : 262, control = x.kind === 'mosfet' ? 0 : clamp(x.control * 700, 0, 0.8)
  return (
    <>
      <Tag x={330} y={30} strong mono tone="amber">+{SUPPLY} V</Tag>
      <Wire d={pnp ? 'M330 40V104M330 160V256M330 320V370' : 'M330 40V78M330 142V234M330 290V370'} tone="amber" flow={flow} /><path d="M308 370h44M316 378h28M324 386h12" />
      <Part id="lamp" hit={[284, lampY - 44, 150, 88]}><Lamp x={330} y={lampY} r={30} level={x.light} /><Tag note x={376} y={lampY - 4} anchor="start" size={13.5}>lamp, 100 Ω</Tag><Tag x={376} y={lampY + 16} anchor="start" mono size={13.5} tone="amber">{si(x.amps, 'A')}</Tag></Part>
      <Part id="transistor" hit={[262, y - 40, 190, 80]}>
        <circle cx="322" cy={y} r="36" className={s.body} />
        <g className={s.symbol}>{x.kind === 'mosfet' ? <path d={`M296 ${y - 16}v32M304 ${y - 20}v10M304 ${y - 5}v10M304 ${y + 10}v10M304 ${y - 15}h26v-13M304 ${y + 15}h26v13M304 ${y}h26v15M312 ${y - 5}l-7 5l7 5`} /> : <><path d={`M304 ${y - 18}v36`} strokeWidth="4" /><path d={`M304 ${y - 8}l26 -14v-6M304 ${y + 8}l26 14v6`} /><path d={pnp ? `M322 ${y - 11}l-9 -1l5 -7` : `M314 ${y + 20}l10 0l-5 -9`} /></>}</g>
        <Tag x={376} y={y - 4} anchor="start" size={13.5}>{x.region === 'off' ? 'off' : x.region === 'on' ? 'fully on' : 'half open'}</Tag><Tag note x={376} y={y + 16} anchor="start" size={13} mono>{si(x.left, 'V')} left</Tag>
      </Part>
      <Part id="input" hit={[40, y - 30, 226, 60]}><Wire d={pnp ? `M296 ${y}H252M172 ${y}H110` : `M110 ${y}H172M252 ${y}H296`} tone="violet" flow={control} />{x.kind === 'mosfet' ? <Wire d={`M172 ${y}H252`} tone="violet" on={x.input > 1} /> : <><Zigzag x={176} y={y} w={72} /><Tag note x={212} y={y + 32} size={12.5}>4.7 kΩ</Tag></>}<circle cx="104" cy={y} r="6" className={s.pin} /><Tag x={90} y={y - 6} anchor="end" size={13.5}>input</Tag><Tag x={90} y={y + 14} anchor="end" strong mono tone="violet" size={14}>{x.input.toFixed(1)} V</Tag></Part>
      <Tag note x={680} y={52} strong>The transistor, cut open</Tag>
      <Inside state={x} />
    </>
  )
}
/** Lamp current for every input voltage. */
export function TransistorCurve({ state: x }: SceneProps<TransistorState>) {
  const points = useMemo(() => range(101).map((n): [number, number] => [n / 20, transistor(x.kind, n / 20).amps * 1000]), [x.kind])
  return <svg viewBox="0 0 860 190" className="art" style={{ width: '100%', minWidth: 520 }} role="img" aria-label={`Lamp current against input voltage. At ${x.input.toFixed(1)} volts it is ${si(x.amps, 'A')}.`}><Plot x={70} y={28} w={760} h={126} across={[0, 5]} up={[0, 55]} xName="input, 0 to 5 V" yName="current through the lamp" ticks={[[0, '0'], [25, '25 mA'], [50, '50 mA']]} curves={[{ tone: 'amber', points }]} mark={x.input} /></svg>
}

export function AmplifierScene({ state: x }: SceneProps<AmplifierState>) {
  const { input, output, clean } = useMemo(() => { const a = amplifier(x.millivolts, x.gain, x.rest, 0), at = range(241).map((n) => ({ t: n / 80, ...a.at(n / 80) })); return { input: at.map((v): [number, number] => [v.t, v.input * 1000]), output: at.map((v): [number, number] => [v.t, v.output]), clean: at.map((v): [number, number] => [v.t, v.ideal]) } }, [x.millivolts, x.gain, x.rest])
  return (
    <>
      <Part id="input" hit={[20, 40, 250, 200]}><Plot x={64} y={70} w={200} h={150} across={[0, 3]} up={[-600, 600]} xName="time" yName="input" ticks={[[-500, '−500 mV'], [0, '0'], [500, '500 mV']]} curves={[{ tone: 'violet', points: input }]} mark={x.t % 3} /></Part>
      <Wire d="M264 145H330" tone="violet" on /><Wire d="M390 114H548" tone="amber" on />
      <Part id="stage" hit={[326, 30, 128, 262]}><path d="M390 40V62M390 104V126M390 164V188M390 228V256M372 256h36M380 263h20" /><g transform="rotate(90 390 83)"><Zigzag x={369} y={83} w={42} /></g><g transform="rotate(90 390 208)"><Zigzag x={370} y={208} w={40} /></g><circle cx="386" cy="145" r="26" className={s.body} /><g className={s.symbol}><path d="M372 131v28" strokeWidth="4" /><path d="M330 145h42M372 139l18 -11M372 151l18 11" /></g><Tag x={404} y={52} anchor="start" size={13} tone="amber" mono>9 V</Tag><Tag note x={414} y={212} anchor="start" size={12.5}>sets the gain</Tag></Part>
      <Part id="output" hit={[540, 40, 300, 210]}><Plot x={590} y={70} w={240} h={150} across={[0, 3]} up={[0, RAIL]} xName="time" yName="output" ticks={[[0, '0'], [x.rest, `${x.rest} V`], [9, '9 V']]} curves={[{ tone: 'rose', dash: true, points: x.high || x.low ? clean.filter(([, v]) => v > -1 && v < 10) : [] }, { tone: 'amber', points: output }]} mark={x.t % 3} /></Part>
      <Tag x={164} y={262} mono size={14} tone="violet">{si(x.input, 'V')}</Tag><Tag x={710} y={262} mono size={14} tone="amber">{si(x.output, 'V')}</Tag>
    </>
  )
}

/** One switch transistor in a gate. */
function Switch({ id, x, y, on, p, input }: { id: string; x: number; y: number; on: boolean; p?: boolean; input: string }) {
  return <Part id={id} hit={[x - 66, y - 28, 106, 56]}><g className={s.symbol} data-on={on}><path d={`M${x} ${y - 28}v14M${x} ${y + 14}v14`} className={on ? s.live : undefined} /><path d={on ? `M${x} ${y - 14}v28` : `M${x} ${y + 14}l-13 -25`} className={on ? s.live : undefined} /><circle cx={x} cy={y - 14} r="3" /><circle cx={x} cy={y + 14} r="3" /><path d={`M${x - 24} ${y - 13}v26M${x - 52} ${y}h${p ? 18 : 28}`} />{p && <circle cx={x - 29} cy={y} r="5" />}</g><Tag x={x - 58} y={y + 5} anchor="end" size={14} strong>{input}</Tag><Tag note x={x + 14} y={y + 5} anchor="start" size={12.5} tone={on ? 'mint' : undefined}>{on ? 'joined' : 'open'}</Tag></Part>
}
export function CmosScene({ state: x, set, p }: SceneProps<CmosState>) {
  const two = x.gate !== 'not', out = x.out ? 1 : 0, live = (on: boolean) => ({ tone: 'mint' as const, on })
  const rows = [[false, false], [false, true], [true, false], [true, true]].filter(([a]) => two || !a).map(([a, b]) => (two ? { a, b, out: cmos(p.gate as CmosGate, a, b).out } : { a: b, b: false, out: cmos('not', b, false).out }))
  return (
    <>
      <Part id="supply" hit={[250, 14, 200, 34]}><path d="M250 44h200" strokeWidth="3" /><Tag x={350} y={34} strong tone="amber">supply, a 1</Tag></Part>
      <Part id="ground" hit={[250, 384, 200, 34]}><path d="M250 388h200" strokeWidth="3" /><Tag x={350} y={410} strong>ground, a 0</Tag></Part>
      {x.gate === 'not' && <><Wire d="M350 44V92" {...live(x.up)} /><Switch id="p" x={350} y={120} on={x.p1} p input="A" /><Wire d="M350 148V284" {...live(true)} /><Switch id="n" x={350} y={312} on={x.n1} input="A" /><Wire d="M350 340V388" {...live(x.down)} /></>}
      {x.gate === 'nand' && <><Wire d="M280 44V72" {...live(x.p1)} /><Wire d="M430 44V72" {...live(x.p2)} /><Switch id="p" x={280} y={100} on={x.p1} p input="A" /><Switch id="p" x={430} y={100} on={x.p2} p input="B" /><Wire d="M280 128V180H430V128M350 180V222" {...live(true)} /><Switch id="n" x={350} y={250} on={x.n1} input="A" /><Wire d="M350 278V302" {...live(x.down)} /><Switch id="n" x={350} y={330} on={x.n2} input="B" /><Wire d="M350 358V388" {...live(x.down)} /></>}
      {x.gate === 'nor' && <><Wire d="M350 44V62" {...live(x.p1)} /><Switch id="p" x={350} y={90} on={x.p1} p input="A" /><Wire d="M350 118V142" {...live(x.up)} /><Switch id="p" x={350} y={170} on={x.p2} p input="B" /><Wire d="M350 198V240M280 268V240H430V268" {...live(true)} /><Switch id="n" x={280} y={296} on={x.n1} input="A" /><Switch id="n" x={430} y={296} on={x.n2} input="B" /><Wire d="M280 324V388" {...live(x.n1)} /><Wire d="M430 324V388" {...live(x.n2)} /></>}
      <Part id="output" hit={[500, 176, 110, 74]}><Wire d={x.gate === 'nor' ? 'M430 240H540' : x.gate === 'nand' ? 'M430 180H540V212' : 'M350 212H540'} tone={out ? 'mint' : 'plain'} on={!!out} /><Lamp x={562} y={x.gate === 'nor' ? 240 : 212} r={20} level={out} tone="mint" /><Tag x={562} y={x.gate === 'nor' ? 292 : 264} strong>output {out}</Tag></Part>
      <Part id="inputs" hit={[24, 130, 130, two ? 130 : 70]}><Tag x={50} y={170} anchor="start" strong size={17}>A = {Number(x.a)}</Tag>{two && <Tag x={50} y={232} anchor="start" strong size={17}>B = {Number(x.b)}</Tag>}</Part>
      <Toggle x={136} y={164} on={x.a} name="Input A" onChange={(v) => set('a', v)} />{two && <Toggle x={136} y={226} on={x.b} name="Input B" onChange={(v) => set('b', v)} />}
      <Tag x={680} y={66} anchor="start" strong size={14}>{two ? 'A  B  out' : 'A  out'}</Tag>
      {rows.map((r, n) => { const here = r.a === x.a && (!two || r.b === x.b); return <Cells key={n} x={680} y={84 + n * 34} values={two ? [Number(r.a), Number(r.b), Number(r.out)] : [Number(r.a), Number(r.out)]} tones={here ? (two ? ['violet', 'violet', r.out ? 'mint' : 'violet'] : ['violet', r.out ? 'mint' : 'violet']) : undefined} /> })}
    </>
  )
}
