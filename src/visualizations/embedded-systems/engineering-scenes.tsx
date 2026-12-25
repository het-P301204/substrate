import { Cells, Part, Plot, range, Tag, Wire } from '../shared/kit'
import type { SceneProps } from '../types'
import { BITS, SPAN, type Arbitration, type Calibration, type Doing, type Race, type Schedule, type TaskName } from './engineering-models'
import s from './engineering.module.css'

const rows: [TaskName, string, string][] = [['high', 'Sampler', 'priority 3'], ['mid', 'Protocol', 'priority 2'], ['low', 'Logger', 'priority 1']]
/** Neighbouring ticks with the same state, drawn as one piece. */
const runs = (list: Doing[]) => list.reduce<{ from: number; to: number; doing: Doing }[]>((out, doing, t) => { const last = out.at(-1); if (last?.doing === doing) last.to = t + 1; else out.push({ from: t, to: t + 1, doing }); return out }, [])
export function ScheduleScene({ state: x }: SceneProps<Schedule & { t: number }>) {
  const X = (t: number) => 130 + t * 11.6, at = Math.min(SPAN - 1, Math.floor(x.t))
  return (
    <>
      {rows.map(([id, name, rank], i) => { const y = 40 + i * 82; return (
        <Part key={id} id={id} hit={[20, y - 6, 820, 62]}>
          <Tag x={118} y={y + 18} anchor="end" strong size={15}>{name}</Tag><Tag x={118} y={y + 37} anchor="end" size={13}>{rank}</Tag>
          {runs(x.doing[id]).filter((r) => r.doing !== 'sleep').map((r) => <rect key={r.from} x={X(r.from)} y={r.doing === 'run' ? y : r.doing === 'ready' ? y + 14 : y + 19} width={(r.to - r.from) * 11.6 - 1} height={r.doing === 'run' ? 44 : r.doing === 'ready' ? 16 : 6} rx="3" data-doing={r.doing} data-past={r.from <= x.t} className={s.block} />)}
          <path d={`M${X(0)} ${y + 46}H${X(SPAN)}`} className={s.base} />
        </Part>) })}
      <Part id="lock" hit={[20, 282, 820, 44]}><Tag x={118} y={300} anchor="end" strong size={15}>Lock</Tag><Tag x={118} y={318} anchor="end" size={13}>{(() => { const who = x.owner[at]; return who ? rows.find(([id]) => id === who)![1] : 'free' })()}</Tag>{range(SPAN).map((t) => x.owner[t] && <rect key={t} x={X(t)} y="292" width="11.8" height="18" className={s.owner} />)}<path d={`M${X(0)} 312H${X(SPAN)}`} className={s.base} /></Part>
      <path d={`M${X(x.t)} 28V318`} className={s.cursor} />
      {range(7).map((n) => <Tag key={n} x={X(n * 10)} y={342} size={12.5}>{n * 10}{n === 6 ? ' ms' : ''}</Tag>)}
      <Part id="cpu" hit={[20, 352, 820, 40]}><Tag x={118} y={378} anchor="end" strong size={15}>Processor</Tag><Tag x={130} y={378} anchor="start" size={15}>{(() => { const now = rows.find(([id]) => x.doing[id][at] === 'run'); return now ? `runs ${now[1]} now` : 'has nothing to do' })()}</Tag></Part>
    </>
  )
}

const program = ['load   r1, count', 'add    r1, 1', 'store  r1, count']
export function RaceScene({ state: x }: SceneProps<Race>) {
  const list = (X: number, at: number, name: string, value: number | null, tone: 'cyan' | 'violet') => <><rect x={X} y="64" width="260" height="190" rx="10" className={s.sheet} data-on={at >= 0} /><Tag x={X + 18} y={92} anchor="start" strong size={15}>{name}</Tag>{program.map((line, i) => <g key={line}>{i === at && <rect x={X + 10} y={104 + i * 30} width="240" height="28" rx="4" data-ink={tone} className={s.line} />}<Tag x={X + 22} y={123 + i * 30} anchor="start" size={14.5} mono>{line}</Tag></g>)}<Tag x={X + 18} y={234} anchor="start" size={14}>register r1</Tag><g><rect x={X + 178} y="212" width="66" height="32" rx="5" data-ink={tone} className={s.value} data-on={value !== null} /><Tag x={X + 211} y={234} strong size={17}>{value ?? '–'}</Tag></g></>
  return (
    <>
      <Part id="main" hit={[30, 64, 260, 190]}>{list(30, x.line < 3 ? x.line : -1, 'Main program', x.mine, 'cyan')}</Part>
      <Part id="isr" hit={[560, 64, 260, 190]}>{list(560, x.isr, 'Interrupt handler', x.theirs, 'violet')}</Part>
      <Part id="memory" hit={[340, 110, 170, 150]}><Tag x={425} y={104} strong size={15}>count, in memory</Tag><rect x="365" y="118" width="120" height="84" rx="10" data-ink={x.done ? (x.memory === 7 ? 'mint' : 'rose') : 'amber'} data-on className={s.value} /><Tag x={425} y={174} strong size={40}>{x.memory}</Tag></Part>
      <Wire d="M290 160H365" on={x.line === 0 || x.line === 2} tone="cyan" /><Wire d="M485 160H560" on={x.isr === 0 || x.isr === 2} tone="violet" />
      <Part id="guard" hit={[30, 282, 790, 56]}><rect x="30" y="286" width="790" height="46" rx="8" className={s.sheet} data-on={x.masked} /><Tag x={48} y={314} anchor="start" size={14.5}>{x.masked ? 'Interrupts are held back' : 'Interrupts are allowed'}</Tag>{x.waiting && <Tag x={800} y={314} anchor="end" size={14.5} tone="violet">one is waiting</Tag>}</Part>
    </>
  )
}

export function ArbitrationScene({ state: x }: SceneProps<Arbitration>) {
  const W = 50, X = 150, Y = (i: number) => 74 + i * 78, heads = ['start', ...range(BITS).map((n) => String(BITS - 1 - n))], names = ['A', 'B', 'C']
  const wave = (bits: (0 | 1)[], y: number) => bits.map((b, i) => `${i ? 'V' : `M${X} `}${y - b * 28}H${X + (i + 1) * W}`).join('')
  return (
    <>
      {heads.map((h, i) => <Tag key={h} x={X + (i + 0.5) * W} y={30} size={13}>{h}</Tag>)}
      <rect x={X + x.at * W} y="38" width={W} height="334" className={s.window} />
      {x.ids.map((id, i) => { const gone = x.out[i], live = x.sent[i].slice(0, gone === undefined ? undefined : gone + 2); return (
        <Part key={i} id={'abc'[i]} hit={[16, Y(i) - 32, 760, 58]}>
          <Tag x={136} y={Y(i) - 16} anchor="end" strong size={16}>{names[i]}</Tag><Tag x={136} y={Y(i) + 3} anchor="end" size={13.5} mono>{id}</Tag>
          <path d={wave(live, Y(i))} data-ink={x.winner === i ? 'mint' : gone === undefined ? 'cyan' : 'plain'} className={s.wave} />
          {gone !== undefined && <><path d={`M${X + (gone + 2) * W} ${Y(i) - 28}H${X + (x.at + 1) * W}`} className={s.quiet} /><Tag x={X + (gone + 2) * W + 8} y={Y(i) - 8} anchor="start" size={13.5} tone="rose">listens only</Tag></>}
        </Part>) })}
      <Part id="bus" hit={[16, 292, 760, 78]}><Tag x={136} y={330} anchor="end" strong size={16}>Bus</Tag><path d={wave(x.bus, 336)} data-ink="amber" className={s.wave} /><Cells x={X + 9} y={346} w={W} h={22} values={x.bus.map(String)} /></Part>
    </>
  )
}

export function CalibrationScene({ state: x }: SceneProps<Calibration>) {
  const P = { x: 76, y: 40, w: 420, h: 300 }, px = (n: number) => P.x + ((n + 10) / 130) * P.w, py = (n: number) => P.y + P.h - ((Math.max(-10, Math.min(120, n)) + 10) / 130) * P.h, top = Math.max(2, Math.ceil(x.worst * 1.1))
  return (
    <>
      <Part id="ideal" hit={[P.x, P.y, P.w, P.h]}><Plot x={P.x} y={P.y} w={P.w} h={P.h} across={[-10, 120]} up={[-10, 120]} xName="true temperature, °C" yName="what the device shows, °C" curves={[{ tone: 'plain', dash: true, points: [[-10, -10], [120, 120]] }]} ticks={[[0, '0'], [50, '50'], [100, '100']]} /></Part>
      <Part id="readings">{x.points.map((p) => <g key={p.real}><circle cx={px(p.real)} cy={py(p.raw)} r="4" className={s.raw} /><circle cx={px(p.real)} cy={py(p.shown)} r="5" data-ink={Math.abs(p.shown - p.real) > 2 ? 'rose' : 'mint'} className={s.shown} /></g>)}</Part>
      <Part id="points">{(x.mode === 'two' ? [0, 100] : x.mode === 'one' ? [25] : [0, 100]).map((n) => <g key={n} className={s.mark} data-on={x.mode !== 'raw'}><circle cx={px(n)} cy={py(n)} r="12" /><text x={px(n) + 17} y={py(n) + 5}>{n} °C</text></g>)}</Part>
      <Part id="error" hit={[520, 30, 330, 330]}><Plot x={574} y={P.y} w={266} h={P.h} across={[0, 100]} up={[-top, top]} xName="true temperature, °C" yName="error, °C" curves={[{ tone: x.worst > 2 ? 'rose' : 'mint', points: x.points.map((p): [number, number] => [p.real, p.shown - p.real]) }]} ticks={[[top, `+${top}`], [0, '0'], [-top, `−${top}`]]} /></Part>
    </>
  )
}
