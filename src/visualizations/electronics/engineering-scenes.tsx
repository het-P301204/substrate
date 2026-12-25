import { useMemo } from 'react'
import { Arrow, Part, Plot, range, Tag, Wire, Zigzag } from '../shared/kit'
import type { SceneProps } from '../types'
import { amplifier, buckAt, chargeCurve, decibels, FULL, MIDDLE, MINUTES, PERIOD, response, SUPPLY, type Amp, type Buck, type Charging, type Filter, type Slab, type Work } from './engineering-models'
import s from './engineering.module.css'

const Cap = ({ x, y }: { x: number; y: number }) => <path d={`M${x} ${y - 28}V${y - 5}M${x - 18} ${y - 5}h36M${x - 18} ${y + 5}h36M${x} ${y + 5}V${y + 28}`} className={s.drawn} />
const Coil = ({ x, y }: { x: number; y: number }) => <path d={`M${x} ${y}${range(4).map(() => 'a9 9 0 0 1 18 0').join('')}`} className={s.drawn} />
const Ground = ({ x, y }: { x: number; y: number }) => <path d={`M${x} ${y}v8M${x - 13} ${y + 8}h26M${x - 8} ${y + 13}h16M${x - 3} ${y + 18}h6`} className={s.drawn} />

export function FilterScene({ state: x }: SceneProps<Filter>) {
  const points = useMemo(() => {
    // A narrow peak falls between evenly spaced points, so there are more of them around it.
    const peak = Math.log10(x.corner), at = [...range(161).map((n) => 1 + (n / 160) * 5), ...range(41).map((n) => peak + Math.sign(n - 20) * 0.2 * (Math.abs(n - 20) / 20) ** 4)].filter((e) => e >= 1 && e <= 6).sort((a, b) => a - b)
    return at.map((e): [number, number] => [e, Math.max(-60, decibels(response(x.kind, 10 ** e, x.ohms, x.farads, x.henries).gain))])
  }, [x.kind, x.ohms, x.farads, x.henries, x.corner])
  const waves = useMemo(() => ({ into: range(121).map((n): [number, number] => [n / 60, Math.sin((n / 60) * 2 * Math.PI)]), out: range(121).map((n): [number, number] => [n / 60, x.gain * Math.sin((n / 60) * 2 * Math.PI + x.phase)]) }), [x.gain, x.phase])
  return (
    <>
      <Part id="curve" hit={[20, 20, 500, 350]}><Plot x={76} y={46} w={420} h={290} across={[1, 6]} up={[-60, 6]} xName="10 Hz to 1 MHz, each step ten times more" yName="what gets through, in dB" curves={[{ tone: 'mint', points }]} mark={Math.log10(x.hertz)} ticks={[[0, '0'], [-20, '−20'], [-40, '−40'], [-60, '−60']]} lines={[{ at: -3, name: '−3 dB', tone: 'amber' }]} /></Part>
      <Part id="circuit" hit={[540, 20, 310, 150]}>
        <Wire d="M560 66H610" /><Wire d="M700 66H840" /><Tag x={558} y={52} anchor="start" size={13.5}>in</Tag><Tag x={840} y={52} anchor="end" size={13.5}>out</Tag>
        {x.kind === 'low' && <><Zigzag x={610} y={66} w={90} /><Cap x={770} y={96} /><Ground x={770} y={124} /></>}
        {x.kind === 'high' && <><path d="M610 66h38M648 48v36M660 48v36M660 66h40" className={s.drawn} /><g transform="rotate(90 770 68)"><Zigzag x={770} y={68} w={58} /></g><Ground x={770} y={126} /></>}
        {x.kind === 'band' && <><path d="M600 66h10" className={s.drawn} /><Coil x={604} y={66} /><path d="M676 66h8M684 50v32M694 50v32M694 66h8" className={s.drawn} /><g transform="rotate(90 770 68)"><Zigzag x={770} y={68} w={58} /></g><Ground x={770} y={126} /></>}
      </Part>
      <Part id="waves" hit={[540, 180, 310, 190]}><Plot x={582} y={206} w={256} h={130} across={[0, 2]} up={[-1.1, 1.1]} xName="two periods" yName="in and out" curves={[{ tone: 'plain', points: waves.into, dash: true }, { tone: 'cyan', points: waves.out }]} ticks={[[1, '1'], [0, '0'], [-1, '−1']]} /></Part>
    </>
  )
}

export function AmpScene({ state: x, p }: SceneProps<Amp>) {
  const at = useMemo(() => { const list = range(241).map((n) => amplifier(x.kind, p.size as number, p.ratio as number, n / 120)); return { input: list.map((a, n): [number, number] => [n / 120, a.input]), output: list.map((a, n): [number, number] => [n / 120, a.output]), ideal: list.map((a, n): [number, number] => [n / 120, a.ideal]) } }, [x.kind, p.size, p.ratio])
  const plus = x.kind !== 'minus'
  return (
    <>
      <Part id="input" hit={[20, 40, 130, 220]}><Tag x={80} y={plus ? 122 : 200} size={14}>{x.input.toFixed(2)} V</Tag><Wire d={plus ? 'M40 136H250' : 'M40 214H110'} tone="cyan" on />{!plus && <><Zigzag x={110} y={214} w={80} /><Wire d="M190 214H250" /></>}</Part>
      {!plus && <><Wire d="M200 136H250" /><Tag note x={196} y={132} anchor="end" size={13}>2.5 V</Tag></>}
      <Part id="amp" hit={[244, 90, 150, 170]}><path d="M250 100V250L386 175Z" className={s.body} /><Tag x={266} y={141} anchor="start" strong size={18}>+</Tag><Tag x={266} y={220} anchor="start" strong size={20}>−</Tag></Part>
      <Part id="feedback" hit={[150, 262, 300, 90]}>
        {x.kind === 'compare'
          ? <><Wire d="M200 214H250" /><Tag note x={196} y={219} anchor="end" size={13}>2.5 V</Tag><Wire d="M420 175V60H226V136" soft /><Tag note x={322} y={52} size={13}>a little of the output goes back to +</Tag></>
          : <><Wire d="M420 175V300H350M260 300H220V214" /><Zigzag x={260} y={300} w={90} /><Tag note x={305} y={330} size={13}>R₂, {x.kind === 'plus' ? 'and R₁ to 2.5 V' : 'R₁ is at the input'}</Tag>{plus && <><Wire d="M220 214H250" /><Wire d="M220 214H192" /><g><Zigzag x={118} y={214} w={74} /></g><Tag note x={110} y={219} anchor="end" size={13}>2.5 V</Tag></>}</>}
      </Part>
      <Part id="output" hit={[380, 140, 90, 60]}><Wire d="M386 175H470" tone={x.clipped ? 'rose' : 'mint'} on /><Tag x={446} y={162} size={14}>{x.output.toFixed(2)} V</Tag></Part>
      <Part id="chart" hit={[490, 20, 370, 350]}><Plot x={548} y={46} w={296} h={290} across={[0, 2]} up={[0, SUPPLY]} xName="two periods" yName="volts" curves={[{ tone: 'plain', points: x.kind === 'compare' ? [] : at.ideal, dash: true }, { tone: 'cyan', points: at.input }, { tone: x.clipped ? 'rose' : 'mint', points: at.output }]} mark={x.t % 2} ticks={[[0, '0'], [MIDDLE, '2.5'], [5, '5']]} /></Part>
    </>
  )
}

export function BuckScene({ state: x, p }: SceneProps<Buck>) {
  const [input, duty, load] = [p.input as number, (p.duty as number) / 100, p.load as number], span = PERIOD * 3
  const lines = useMemo(() => { const list = range(301).map((n) => buckAt(input, duty, load, (n / 300) * span * 0.9999)); return { node: list.map((b, n): [number, number] => [(n / 300) * span, b.node]), amps: list.map((b, n): [number, number] => [(n / 300) * span, b.amps]) } }, [input, duty, load, span])
  // The dashes keep one speed. If it followed the coil current, they would jump back while the current falls.
  const speed = x.amps > 0.03 ? Math.min(1, x.load / 3) : 0, on = x.path === 'switch', wheel = x.path === 'diode', top = Math.max(1, Math.ceil(x.peak * 1.2))
  return (
    <>
      <Part id="switch" hit={[60, 40, 170, 80]}><Tag x={60} y={74} anchor="end" size={14}>{x.input.toFixed(0)} V</Tag><Wire d="M66 86H128" tone="amber" flow={on ? speed : 0} /><path d={on ? 'M128 86H178' : 'M128 86L172 58'} className={s.drawn} data-on={on} /><circle cx="128" cy="86" r="4" className={s.dot} /><circle cx="180" cy="86" r="4" className={s.dot} /><Tag x={154} y={46} size={13.5}>switch</Tag></Part>
      <Wire d="M184 86H300" tone="amber" flow={speed} />
      <Part id="diode" hit={[206, 100, 80, 120]}><Wire d="M240 86V130" tone="amber" flow={wheel ? -speed : 0} /><path d="M224 158h32L240 130zM224 130h32" className={s.solid} data-on={wheel} /><Wire d="M240 158V216" tone="amber" flow={wheel ? -speed : 0} /><Tag note x={268} y={150} anchor="start" size={13}>diode</Tag></Part>
      <Part id="coil" hit={[296, 50, 90, 60]}><g data-live={speed > 0.03}><path d="M300 86a11 11 0 0 1 22 0a11 11 0 0 1 22 0a11 11 0 0 1 22 0" className={s.drawn} data-on={speed > 0.03} /></g><Tag x={333} y={56} size={14}>{x.amps.toFixed(2)} A</Tag></Part>
      <Wire d="M366 86H440" tone="amber" flow={speed} /><Wire d="M440 86H560" tone="amber" flow={Math.min(1, x.load / 3)} />
      <Part id="capacitor" hit={[410, 100, 70, 120]}><path d="M440 86V146M420 146h40M420 158h40M440 158V216" className={s.drawn} /></Part>
      <Part id="load" hit={[520, 90, 120, 130]}><Wire d="M560 86V126" tone="amber" flow={Math.min(1, x.load / 3)} /><rect x="536" y="126" width="48" height="60" rx="6" className={s.body} /><Wire d="M560 186V216" tone="amber" flow={Math.min(1, x.load / 3)} /><Tag x={600} y={92} anchor="start" strong size={15}>{x.output.toFixed(2)} V</Tag><Tag x={600} y={160} anchor="start" size={14}>{x.load.toFixed(2)} A</Tag></Part>
      <Wire d="M66 216H560" /><Tag x={60} y={221} anchor="end" size={14}>0 V</Tag>
      <Part id="node" hit={[20, 244, 400, 150]}><Plot x={64} y={268} w={336} h={96} across={[0, span]} up={[-2, 26]} xName="three periods" yName="voltage after the switch" curves={[{ tone: 'amber', points: lines.node }]} mark={x.t % span} ticks={[[0, '0'], [12, '12'], [24, '24 V']]} lines={[{ at: x.output, name: 'average', tone: 'mint' }]} /></Part>
      <Part id="ripple" hit={[440, 244, 400, 150]}><Plot x={490} y={268} w={336} h={96} across={[0, span]} up={[0, top]} xName="three periods" yName="current in the coil" curves={[{ tone: 'cyan', points: lines.amps }]} mark={x.t % span} ticks={[[0, '0'], [top, `${top} A`]]} lines={[{ at: x.load, name: 'load', tone: 'mint' }]} /></Part>
    </>
  )
}

const phaseName = { refused: 'not charging', gentle: 'gentle start', current: 'constant current', voltage: 'constant voltage', done: 'finished' }
export function ChargeScene({ state: x, p }: SceneProps<Charging>) {
  const all = useMemo(() => chargeCurve(p.capacity as number, p.rate as number, (p.start as number) / 100, p.celsius as number), [p.capacity, p.rate, p.start, p.celsius])
  const top = Math.max(0.1, (p.capacity as number) * (p.rate as number) * 1.15), volts = all.map((c): [number, number] => [c.minute, c.volts]), amps = all.map((c): [number, number] => [c.minute, c.amps]), full = x.charge * 176
  return (
    <>
      <Part id="cell" hit={[40, 60, 160, 260]}><rect x="96" y="62" width="48" height="14" rx="3" className={s.body} /><rect x="66" y="76" width="108" height="200" rx="12" className={s.body} /><rect x="78" y={88 + (176 - full)} width="84" height={Math.max(0, full)} rx="5" data-ink={x.phase === 'done' ? 'mint' : 'amber'} className={s.fill} /><Tag x={120} y={186} strong size={22}>{Math.round(x.charge * 100)}%</Tag><Tag x={120} y={302} size={14}>{phaseName[x.phase]}</Tag></Part>
      <Part id="charger" hit={[214, 100, 110, 110]}><rect x="226" y="122" width="88" height="66" rx="8" className={s.body} /><Tag x={270} y={150} strong size={14}>Charger</Tag><Tag x={270} y={172} size={14}>{x.amps.toFixed(2)} A</Tag>{x.amps > 0 && <Arrow d="M224 156L182 156" tone="amber" width={2.5} />}</Part>
      <Part id="voltage" hit={[340, 20, 510, 160]}><Plot x={392} y={44} w={444} h={112} across={[0, MINUTES]} up={[2.9, 4.35]} xName="" yName="voltage of the cell" curves={[{ tone: 'cyan', points: volts }]} mark={x.minute} ticks={[[3, '3.0 V'], [3.6, '3.6'], [FULL, '4.2']]} /></Part>
      <Part id="current" hit={[340, 190, 510, 170]}><Plot x={392} y={214} w={444} h={112} across={[0, MINUTES]} up={[0, top]} xName="five hours" yName="charging current" curves={[{ tone: 'amber', points: amps }]} mark={x.minute} ticks={[[0, '0'], [(p.capacity as number) * (p.rate as number), `${((p.capacity as number) * (p.rate as number)).toFixed(2)} A`]]} /></Part>
    </>
  )
}

const names: Record<string, string> = { silicon: 'silicon', oxide: 'gate oxide', gate: 'gate', resist: 'light-sensitive film', mask: 'mask', doped: 'doped', insulator: 'insulator', metal: 'metal', laminate: 'glass fibre and resin', copper: 'copper', via: 'via', finish: 'finish', paste: 'solder', part: 'part' }
/** Layers in cross-section, for chips and for boards. */
export const LayerScene = (title: Record<string, string> = {}) => function LayerScene({ state: x }: SceneProps<Work>) {
  const groups = [...new Set(x.slabs.map((b) => b.id))], label = { ...names, ...title }
  // Each name once, beside the topmost and then leftmost piece, and never two on one line.
  const taken: number[] = [], notes = groups.map((id) => { const first = x.slabs.filter((b) => b.id === id).reduce((a, b) => (b.y < a.y || (b.y === a.y && b.x + b.w > a.x + a.w) ? b : a)); let y = first.y + Math.min(first.h / 2, 60) + 5; while (taken.some((t) => Math.abs(t - y) < 17)) y += taken.some((t) => t > y) ? -17 : 17; taken.push(y); return { id, y, from: first } })
  const draw = (b: Slab, i: number) => <rect key={i} x={b.x} y={b.y} width={b.w} height={b.h} rx={b.round} data-look={b.tone} className={s.slab} />
  return (
    <>
      {x.heat && <g className={s.heat}>{range(9).map((n) => <path key={n} d={`M${140 + n * 65} 386q-8 -9 0 -18t0 -18`} />)}</g>}
      {groups.map((id) => <Part key={id} id={id}>{x.slabs.map((b, i) => b.id === id && draw(b, i))}</Part>)}
      {x.rays?.map((r, i) => <g key={i} className={s.rays}>{range(Math.max(1, Math.floor(r.w / 26))).map((n) => <path key={n} d={`M${r.x + 13 + n * 26} 30V190`} />)}</g>)}
      {x.rays && <Tag x={400} y={22} size={14}>light</Tag>}
      {x.ions && <><g className={s.ions}>{range(22).map((n) => <Arrow key={n} d={`M${118 + n * 27} 120L${118 + n * 27} 170`} tone="cyan" width={1.6} />)}</g><Tag x={400} y={104} size={14}>ions</Tag></>}
      {notes.map((n) => <g key={n.id}><path d={`M${n.from.x + n.from.w} ${n.from.y + Math.min(n.from.h / 2, 60)}L726 ${n.y - 5}`} className={s.guide} /><Tag note x={732} y={n.y} anchor="start" size={13.5}>{label[n.id]}</Tag></g>)}
      {x.result && <Tag x={400} y={x.heat ? 60 : 410} strong size={16} tone={x.bad ? 'rose' : 'mint'}>{x.result}</Tag>}
    </>
  )
}
