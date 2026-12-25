import { GateShape, gateOutput } from '@/illustrations/Gate'
import { Cells, Lamp, Part, range, Tag, Toggle, Wire } from '../shared/kit'
import type { SceneProps, Tone } from '../types'
import { bits, WIDTH, type AdderState, type Addition, type ChooseState, type Clocked, type GateState } from './models'
import s from './logic.module.css'

const live = (on: boolean) => ({ tone: 'mint' as const, flow: on ? 0.55 : 0 })
const Gate = ({ x, y, type, on, scale = 1 }: { x: number; y: number; type: GateState['type']; on: boolean; scale?: number }) => <g transform={`translate(${x} ${y}) scale(${scale})`} className={s.gate} data-on={on} data-tone="logic"><GateShape type={type} /></g>

export function GateScene({ state: x, set }: SceneProps<GateState>) {
  const one = x.type === 'NOT', scale = 1.9, left = 330 - (one ? 22 : 27) * scale, right = 330 + gateOutput[x.type] * scale
  return (
    <>
      <Part id="a" hit={[40, one ? 150 : 104, 110, 80]}><Tag x={72} y={one ? 182 : 141} strong size={18}>A</Tag><Tag x={150} y={one ? 164 : 122} mono strong size={17} tone={x.a ? 'mint' : undefined}>{Number(x.a)}</Tag></Part>
      <Toggle x={112} y={one ? 176 : 135} on={x.a} name="Input A" onChange={(v) => set('a', v)} />
      {!one && <><Part id="b" hit={[40, 184, 110, 80]}><Tag x={72} y={223} strong size={18}>B</Tag><Tag x={150} y={246} mono strong size={17} tone={x.b ? 'mint' : undefined}>{Number(x.b)}</Tag></Part><Toggle x={112} y={217} on={x.b} name="Input B" onChange={(v) => set('b', v)} /></>}
      <Wire d={one ? `M138 176H${left}` : `M138 135H210V${176 - 12 * scale}H${left}`} {...live(x.a)} />{!one && <Wire d={`M138 217H210V${176 + 12 * scale}H${left}`} {...live(x.b)} />}
      <Wire d={`M${right} 176H474`} {...live(x.out)} />
      <Part id="gate" hit={[262, 118, 150, 116]}><Gate x={330} y={176} type={x.type} on={x.out} scale={scale} /><Tag x={330} y={254} strong size={17}>{x.type}</Tag></Part>
      <Part id="output" hit={[470, 126, 90, 128]}><Lamp x={500} y={176} r={24} level={Number(x.out)} tone="mint" /><Tag x={500} y={240} strong size={17}>{x.out ? '1, on' : '0, off'}</Tag></Part>
      <Part id="table" hit={[608, 60, 170, 230]}><Tag x={625} y={84} anchor="start" size={13.5}>Truth table</Tag>{x.rows.map((r, n) => { const here = r.inputs[0] === x.a && (one || r.inputs[1] === x.b); return <Cells key={n} x={625} y={118 + n * 38} w={42} h={32} heads={n ? undefined : one ? ['A', 'out'] : ['A', 'B', 'out']} values={[...r.inputs.map(Number), Number(r.out)]} tones={here ? [...r.inputs.map((): Tone => 'violet'), r.out ? 'mint' : 'violet'] : undefined} /> })}</Part>
    </>
  )
}

export function AdditionScene({ state: x }: SceneProps<Addition>) {
  const X = (n: number) => 560 - n * 58, w = 50, top = bits(x.a), low = bits(x.lower)
  const row = (y: number, values: (number | undefined)[], tone: Tone) => values.map((v, n) => <g key={n} data-ink={v ? tone : 'plain'} className={s.digit} data-on={!!v}><rect x={X(n) - w / 2} y={y} width={w} height="44" rx="5" /><text x={X(n)} y={y + 30} textAnchor="middle">{v ?? ''}</text></g>)
  return (
    <>
      {x.column >= 0 && x.column < WIDTH && <Part id="column"><rect x={X(x.column) - 28} y="38" width="56" height="318" rx="8" className={s.column} /></Part>}
      {range(WIDTH).map((n) => <Tag key={n} note x={X(n)} y={32} size={13} mono>{2 ** n}</Tag>)}
      <Part id="carry" hit={[60, 42, 540, 42]}><Tag x={48} y={69} anchor="end" size={13.5}>carried</Tag>{x.carries.map((c, n) => n < WIDTH && c ? <g key={n} data-ink="amber" className={s.carry}><rect x={X(n) - 13} y="50" width="26" height="28" rx="5" /><text x={X(n)} y={70} textAnchor="middle">1</text></g> : null)}</Part>
      <Part id="upper" hit={[60, 92, 540, 52]}><Tag x={48} y={124} anchor="end" strong mono>{x.a}</Tag>{row(96, top, 'violet')}</Part>
      <Part id="lower" hit={[60, 150, 540, 52]}><Tag x={48} y={182} anchor="end" strong mono>{x.subtract ? `−${x.b}` : `+${x.b}`}</Tag>{row(154, low, 'violet')}{x.subtract && <Tag note x={616} y={182} anchor="start" size={13}>bits flipped</Tag>}</Part>
      <path d="M120 218H590" strokeWidth="2" />
      <Part id="sum" hit={[60, 228, 540, 56]}><Tag x={48} y={262} anchor="end" strong mono tone="mint">{x.column === WIDTH ? x.result : ''}</Tag>{row(234, x.sums, 'mint')}</Part>
      {x.column >= 0 && x.column < WIDTH && <Tag x={X(x.column)} y={312} strong mono size={14}>{top[x.column]}+{low[x.column]}{x.carries[x.column] ? '+1' : ''}</Tag>}
      {x.column >= 0 && x.column < WIDTH && <Tag x={X(x.column)} y={336} mono size={14} tone="mint">={x.carries[x.column + 1]}{x.sums[x.column]}</Tag>}
      {x.column === WIDTH && x.carries[WIDTH] === 1 && <Tag x={154} y={312} anchor="start" size={13.5} tone={x.subtract ? undefined : 'rose'}>{x.subtract ? 'The last carry is dropped. That is as it should be.' : 'A last carry falls off the left end.'}</Tag>}
    </>
  )
}

const IN = 116, OUT = 610
export function AdderScene({ state: x, set }: SceneProps<AdderState>) {
  const { circuit, signals } = x
  const from = new Map<string, { x: number; y: number }>([...circuit.inputs.map((i) => [i.id, { x: IN + 28, y: i.y }] as const), ...circuit.gates.map((g) => [g.id, { x: g.x + 60 + gateOutput[g.type], y: g.y }] as const)])
  return (
    <>
      {circuit.gates.flatMap((g) => g.in.map((id, pin) => { const a = from.get(id)!, y = g.y + (pin ? 12 : -12), end = g.x + 33, lane = Math.max(a.x + 12, end - 24 - [...from.keys()].indexOf(id) * 12); return <Wire key={`${id}${g.id}`} d={a.y === y ? `M${a.x} ${y}H${end}` : `M${a.x} ${a.y}H${lane}V${y}H${end}`} {...live(signals[id])} /> }))}
      {circuit.outputs.map((o) => <Wire key={o.id} d={`M${from.get(o.id)!.x} ${o.y}H${OUT - 22}`} {...live(signals[o.id])} />)}
      {circuit.gates.map((g) => <Part key={g.id} id={g.id} hit={[g.x + 24, g.y - 28, 76, 62]}><Gate x={g.x + 60} y={g.y} type={g.type} on={signals[g.id]} /><Tag note x={g.x + 58} y={g.y + 43} size={13}>{g.type}</Tag></Part>)}
      {circuit.inputs.map((i) => <g key={i.id}><Tag x={IN - 34} y={i.y + 6} anchor="end" strong>{i.label}</Tag><Toggle x={IN} y={i.y} on={!!signals[i.id]} name={`Input ${i.label}`} onChange={(v) => set(i.id, v)} /></g>)}
      {circuit.outputs.map((o) => <g key={o.id}><Lamp x={OUT} y={o.y} r={18} level={Number(signals[o.id])} tone="mint" /><Tag x={OUT + 34} y={o.y - 2} anchor="start" strong size={14.5}>{o.label}</Tag><Tag x={OUT + 34} y={o.y + 17} anchor="start" size={13}>worth {o.id === 'carry' ? 2 : 1}</Tag></g>)}
      <Tag x={IN - 60} y={334} anchor="start" size={17} mono>{circuit.inputs.map((i) => Number(signals[i.id])).join(' + ')} = {x.total}</Tag><Tag x={OUT + 100} y={334} anchor="end" size={17} mono tone="mint">binary {Number(x.carry)}{Number(x.sum)}</Tag>
    </>
  )
}

export function ChooseScene({ state: x, set }: SceneProps<ChooseState>) {
  const Y = (n: number) => 70 + n * 66, mux = x.way === 'mux', middle = 169
  return (
    <>
      <Part id="box" hit={[300, 30, 160, 278]}><path d={mux ? 'M300 34L460 84V254L300 304Z' : 'M300 84L460 34V304L300 254Z'} className={s.body} /><path d={mux ? `M306 ${Y(x.at)}H350L420 ${middle}H454` : `M306 ${middle}H340L410 ${Y(x.at)}H454`} className={s.path} data-on={mux ? x.out : x.input} /></Part>
      {range(4).map((n) => mux
        ? <g key={n}><Part id="data" hit={[60, Y(n) - 24, 240, 48]}><Tag x={84} y={Y(n) + 5} anchor="end" strong>D{n}</Tag><Wire d={`M150 ${Y(n)}H300`} {...live(x.data[n])} /></Part><Toggle x={122} y={Y(n)} on={x.data[n]} name={`Data input ${n}`} onChange={(v) => set(`d${n}`, v)} /></g>
        : <Part key={n} id="output" hit={[460, Y(n) - 24, 170, 48]}><Wire d={`M460 ${Y(n)}H560`} {...live(x.outs[n])} /><Lamp x={580} y={Y(n)} r={16} level={Number(x.outs[n])} tone="mint" /><Tag x={612} y={Y(n) + 5} anchor="start" strong>Y{n}</Tag></Part>)}
      {mux ? <Part id="output" hit={[460, 130, 180, 80]}><Wire d={`M460 ${middle}H560`} {...live(x.out)} /><Lamp x={582} y={middle} r={20} level={Number(x.out)} tone="mint" /><Tag x={582} y={middle + 46} strong>out {Number(x.out)}</Tag></Part>
        : <><Part id="data" hit={[60, 140, 240, 58]}><Tag x={84} y={middle + 5} anchor="end" strong>In</Tag><Wire d={`M150 ${middle}H300`} {...live(x.input)} /></Part><Toggle x={122} y={middle} on={x.input} name="Input" onChange={(v) => set('input', v)} /></>}
      <Part id="select" hit={[280, 306, 330, 74]}><Wire d={`M340 352V${mux ? 291 : 267}`} tone="violet" on={x.s1} /><Wire d={`M420 352V${mux ? 267 : 291}`} tone="violet" on={x.s0} /><Tag x={340} y={398} strong>S1</Tag><Tag x={420} y={398} strong>S0</Tag><Tag x={478} y={372} anchor="start" size={14} mono tone="violet">{Number(x.s1)}{Number(x.s0)} means {x.at}</Tag></Part>
      <Toggle x={340} y={366} on={x.s1} name="Select bit 1" onChange={(v) => set('s1', v)} /><Toggle x={420} y={366} on={x.s0} name="Select bit 0" onChange={(v) => set('s0', v)} />
    </>
  )
}

const T0 = 120, STEP = 41
export function ClockedScene({ state: x }: SceneProps<Clocked>) {
  const wide = x.kind !== 'flipflop', n = x.rows.length, at = T0 + n * STEP
  const wave = (y: number, value: (r: Clocked['rows'][number]) => boolean) => `M${T0} ${y - (value(x.rows[0]) ? 26 : 0)}${x.rows.map((r, i) => `V${y - (value(r) ? 26 : 0)}H${T0 + (i + 1) * STEP}`).join('')}`
  const bus = (y: number, key: 'd' | 'q', tone: Tone) => x.rows.map((r, i) => { const starts = !i || x.rows[i - 1][key] !== r[key]; if (!starts) return null; let long = 1; while (x.rows[i + long]?.[key] === r[key]) long++; return <g key={i} data-ink={tone} className={s.bus}><path d={`M${T0 + i * STEP + 1} ${y - 13}l5 -13h${long * STEP - 12}l5 13l-5 13h${-(long * STEP - 12)}Z`} /><text x={T0 + (i + long / 2) * STEP} y={y - 8} textAnchor="middle">{r[key]}</text></g> })
  return (
    <>
      <Part id="input" hit={[70, 50, 180, 110]}><Tag x={90} y={78} anchor="start" size={13.5}>{x.kind === 'counter' ? 'Own value + 1' : wide ? 'Four data inputs' : 'Data input D'}</Tag><Cells x={90} y={94} w={34} h={36} values={[...x.d].reverse().map(Number)} tones={[...x.d].reverse().map((b) => (b ? 'violet' : undefined))} /></Part>
      <Wire d="M240 112H320" tone="violet" on />
      <Part id="store" hit={[320, 40, 170, 130]}><rect x="322" y="46" width="164" height="118" rx="8" className={s.body} /><Tag x={404} y={68} size={13.5}>{x.kind === 'flipflop' ? 'D flip-flop' : x.kind === 'register' ? 'Register' : 'Counter'}</Tag><Cells x={404 - x.q.length * 17} y={82} w={34} h={36} values={[...x.q].reverse().map(Number)} tones={[...x.q].reverse().map((b) => (b ? 'mint' : undefined))} /><path d="M396 164l8 -12l8 12" /></Part>
      <Wire d="M486 112H566" tone="mint" on />
      <Part id="output" hit={[560, 66, 190, 90]}><Tag x={582} y={92} anchor="start" size={13.5}>Output</Tag><Tag x={582} y={124} anchor="start" strong mono size={26} tone="mint">{x.rows.at(-1)!.q}</Tag></Part>
      {x.kind === 'counter' && <><Wire d="M640 130V196H60V112H86" tone="mint" on soft /><Tag note x={250} y={190} size={12.5}>back to the adder</Tag></>}
      <Part id="clock" hit={[380, 164, 250, 46]}><Wire d="M404 186V166" tone="amber" on={x.clock} /><Tag x={418} y={190} anchor="start" size={13.5} tone="amber">{x.edge ? 'clock: rising edge' : 'clock: low'}</Tag></Part>
      <Part id="timing" hit={[40, 220, 760, 176]}>
        {range(16).map((i) => i % 2 === 1 && <path key={i} d={`M${T0 + i * STEP} 236V388`} className={s.edge} data-past={i < n} />)}
        <Tag x={T0 - 14} y={264} anchor="end" size={13.5}>clock</Tag><path d={wave(272, (r) => r.clock)} data-ink="amber" className={s.wave} />
        <Tag x={T0 - 14} y={318} anchor="end" size={13.5}>input</Tag>{wide ? bus(332, 'd', 'violet') : <path d={wave(326, (r) => !!r.d)} data-ink="violet" className={s.wave} />}
        <Tag x={T0 - 14} y={372} anchor="end" size={13.5}>output</Tag>{wide ? bus(386, 'q', 'mint') : <path d={wave(380, (r) => !!r.q)} data-ink="mint" className={s.wave} />}
        <path d={`M${at} 236V388`} className={s.here} />
      </Part>
    </>
  )
}
