import { Box, clamp, Part, Plot, range, Tag, Wire } from '../shared/kit'
import type { SceneProps } from '../types'
import { BASE, LINKS, RADIUS, RUN, SLOTS, type ControlState, type Echo, type EncoderState, type MotorState, type Reach, type Rover } from './models'
import s from './robotics.module.css'

const rad = Math.PI / 180

export function MotorScene({ state: x }: SceneProps<MotorState>) {
  const on = (n: number) => x.closed.includes(n), flow = Math.sign(x.volts) * clamp(x.amps / 5, 0.12, 1) * Number(x.amps > 0), L = 190, R = 510
  const sw = (n: number, cx: number, cy: number) => <Part key={n} id="switches" hit={[cx - 34, cy - 34, 68, 68]}><g className={s.switch} data-on={on(n)}><circle cx={cx} cy={cy - 24} r="4" /><circle cx={cx} cy={cy + 24} r="4" /><path d={on(n) ? `M${cx} ${cy - 20}V${cy + 20}` : `M${cx} ${cy + 20}L${cx - 20} ${cy - 16}`} /></g><Tag x={cx + 16} y={cy + 5} anchor="start" size={13.5}>{n}</Tag></Part>
  const fw = x.drive === 'forward', bw = x.drive === 'backward', live = (yes: boolean, back = false) => ({ tone: 'amber' as const, flow: yes ? (back ? -1 : 1) * Math.abs(flow) : 0 })
  return (
    <>
      <Part id="supply" hit={[110, 14, 480, 36]}><path d="M130 44H570" strokeWidth="3" /><Tag x={350} y={34} strong tone="amber">12 V</Tag></Part><path d="M130 386H570" strokeWidth="3" /><Tag x={350} y={406} size={13.5}>ground</Tag>
      <Wire d={`M${L} 44V86`} {...live(fw)} /><Wire d={`M${R} 44V86`} {...live(bw)} /><Wire d={`M${L} 134V215`} {...live(fw)} /><Wire d={`M${R} 134V215`} {...live(bw)} />
      <Wire d={`M${L} 215V296`} {...live(bw)} /><Wire d={`M${R} 215V296`} {...live(fw)} /><Wire d={`M${L} 344V386`} {...live(bw)} /><Wire d={`M${R} 344V386`} {...live(fw)} />
      <Wire d={`M${L} 215H290`} {...live(fw || bw, bw)} /><Wire d={`M410 215H${R}`} {...live(fw || bw, bw)} />
      {sw(1, L, 110)}{sw(2, R, 110)}{sw(3, L, 320)}{sw(4, R, 320)}
      <Part id="motor" hit={[286, 150, 128, 130]}><circle cx="350" cy="215" r="60" className={s.body} /><g transform={`rotate(${x.angle % 360} 350 215)`}>{range(3).map((n) => <path key={n} d="M350 215l-11 -42q11 -13 22 0z" transform={`rotate(${n * 120} 350 215)`} className={s.blade} />)}</g><circle cx="350" cy="215" r="8" className={s.hub} /></Part>
      <Part id="behaviour" hit={[640, 40, 200, 330]}><Tag x={650} y={64} anchor="start" size={13.5}>Speed against load</Tag><Plot x={668} y={92} w={160} h={150} across={[0, 100]} up={[0, 6000]} xName="load" yName="turns a minute" ticks={[[0, '0'], [3000, '3,000']]} curves={[{ tone: 'mint', points: range(101).map((n): [number, number] => [n, Math.max(0, ((Math.abs(x.volts) - Math.min(0.16 + (n / 100) * 8, Math.abs(x.volts) / 1.5) * 1.5) / 0.02) * 9.549)]) }]} mark={x.load} /><Tag x={650} y={296} anchor="start" strong mono size={18}>{Math.round(Math.abs(x.rpm)).toLocaleString('en-GB')} /min</Tag><Tag x={650} y={322} anchor="start" size={14} tone={x.stalled ? 'rose' : undefined}>{x.stalled ? 'stalled, and getting hot' : `${x.amps.toFixed(1)} A`}</Tag></Part>
    </>
  )
}

export function ControlScene({ state: x }: SceneProps<ControlState>) {
  const cx = 190, cy = 210, long = 120, at = (deg: number, r: number): [number, number] => [cx + r * Math.cos(deg * rad), cy - r * Math.sin(deg * rad)], [hx, hy] = at(x.angle, long), [tx, ty] = at(x.target, long + 22), closed = x.way === 'closed'
  return (
    <>
      <Part id="goal" hit={[tx - 40, ty - 24, 80, 44]}><path d={`M${cx} ${cy}L${tx} ${ty}`} className={s.goal} /><Tag x={tx + 4} y={ty - 6} size={13.5} tone="violet">goal {x.target}°</Tag></Part>
      <Part id="arm" hit={[60, 60, 270, 250]}><path d={`M${cx - 44} 300H${cx + 44}M${cx} 300V${cy}`} className={s.stand} /><path d={`M${cx} ${cy}L${hx} ${hy}`} className={s.arm} /><circle cx={hx} cy={hy} r={9 + x.weight * 12} className={s.weight} /></Part>
      <Part id="motor" hit={[cx - 30, cy - 30, 60, 60]}><circle cx={cx} cy={cy} r="21" className={s.body} /><path d={`M${cx - 12} ${cy}a12 12 0 0 1 24 0`} className={s.spin} data-ink={x.drive > 0 ? 'amber' : 'cyan'} style={{ opacity: clamp(Math.abs(x.drive) * 1.4, 0.15, 1) }} transform={x.drive < 0 ? `scale(-1 1) translate(${-2 * cx} 0)` : undefined} /></Part>
      <Part id="controller" hit={[36, 318, 160, 62]}><Box x={112} y={350} w={140} h={50} name="Controller" value={`${Math.round(x.drive * 100)}% drive`} tone="violet" on={closed} /></Part>
      <Part id="sensor" hit={[210, 318, 160, 62]}><Box x={290} y={350} w={140} h={50} name="Angle sensor" value={closed ? `${x.angle.toFixed(1)}°` : 'not used'} tone={closed ? 'cyan' : 'plain'} on={closed} /></Part>
      {closed && <Wire d="M220 350H182" tone="cyan" flow={0.6} />}
      <Part id="curve" hit={[400, 40, 450, 200]}><Plot x={440} y={60} w={400} h={170} across={[0, RUN]} up={[-90, 170]} xName={`${RUN} seconds`} yName="angle" ticks={[[0, '0°'], [90, '90°']]} lines={[{ at: x.target, name: 'goal', tone: 'violet' }]} curves={[{ tone: 'mint', points: x.run.points.filter((_, n) => n % 2 === 0).map((q): [number, number] => [q.t, q.angle]) }]} mark={x.t} /></Part>
      <Part id="drive" hit={[400, 260, 450, 120]}><Plot x={440} y={284} w={400} h={76} across={[0, RUN]} up={[-1.05, 1.05]} xName="" yName="drive of the motor" ticks={[[0, '0'], [1, 'full']]} curves={[{ tone: 'amber', points: x.run.points.filter((_, n) => n % 2 === 0).map((q): [number, number] => [q.t, q.drive]) }]} mark={x.t} /></Part>
    </>
  )
}

export function RoverScene({ state: x, p, set }: SceneProps<Rover>) {
  const K = 2.3, X = (v: number) => 20 + v * K, Y = (v: number) => 20 + (x.world.h - v) * K, eyes = [35, 0, -35], pad = (cx: number, cy: number, name: string, d: string, go: number, turn: number) => <g key={name} role="button" tabIndex={0} aria-label={name} className={s.pad} data-on={p.go === go && p.turn === turn} onClick={() => { set('go', go); set('turn', turn) }} onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); set('go', go); set('turn', turn) } }}><rect x={cx - 25} y={cy - 25} width="50" height="50" rx="10" /><path d={d} transform={`translate(${cx} ${cy})`} /></g>
  return (
    <>
      <rect x="20" y="20" width={x.world.w * K} height={x.world.h * K} rx="8" className={s.floor} />{x.world.goal && <rect x={X(x.world.goal.x)} y={Y(x.world.goal.y + x.world.goal.h)} width={x.world.goal.w * K} height={x.world.goal.h * K} className={s.home} />}
      {x.world.walls.map((w) => <rect key={`${w.x}${w.y}`} x={X(w.x)} y={Y(w.y + w.h)} width={w.w * K} height={w.h * K} rx="3" className={s.wall} />)}
      <path d={`M${x.trail.map(([a, b]) => `${X(a).toFixed(1)} ${Y(b).toFixed(1)}`).join('L')}`} className={s.trail} />
      <Part id="distance">{x.see.map((d, n) => { const a = (x.a + eyes[n]) * rad, r = d + RADIUS; return <g key={n} className={s.beam} data-near={d < 12}><path d={`M${X(x.x)} ${Y(x.y)}L${X(x.x + r * Math.cos(a))} ${Y(x.y + r * Math.sin(a))}`} /><circle cx={X(x.x + r * Math.cos(a))} cy={Y(x.y + r * Math.sin(a))} r="4" /></g> })}</Part>
      <Part id="robot"><g transform={`translate(${X(x.x)} ${Y(x.y)}) rotate(${-x.a})`}><circle r={RADIUS * K} className={s.rover} data-hit={x.bumped} /><path d={`M${RADIUS * K - 9} -7l9 7l-9 7`} className={s.nose} /></g></Part>
      <Part id="wheels"><g transform={`translate(${X(x.x)} ${Y(x.y)}) rotate(${-x.a})`}>{[-1, 1].map((side) => <rect key={side} x="-9" y={side * (BASE / 2) * K - 4} width="18" height="8" rx="2" className={s.wheel} />)}</g></Part>
      {pad(690, 74, 'Forward', 'M-10 6L0 -8L10 6', 25, 0)}{pad(690, 194, 'Back', 'M-10 -6L0 8L10 -6', -20, 0)}{pad(628, 134, 'Turn left', 'M6 -10L-8 0L6 10', 0, 60)}{pad(752, 134, 'Turn right', 'M-6 -10L8 0L-6 10', 0, -60)}{pad(690, 134, 'Stop', 'M-7 -7h14v14h-14z', 0, 0)}
      <Part id="encoders" hit={[590, 240, 230, 64]}><Tag x={600} y={262} anchor="start" size={13.5}>Encoders</Tag><Tag x={600} y={288} anchor="start" strong mono size={15}>L {Math.round(x.ticks[0])}</Tag><Tag x={710} y={288} anchor="start" strong mono size={15}>R {Math.round(x.ticks[1])}</Tag></Part>
      <Tag x={600} y={328} anchor="start" size={13.5}>Free space ahead</Tag><Tag x={600} y={354} anchor="start" strong mono size={15} tone={x.see[1] < 12 ? 'rose' : 'mint'}>{Math.round(x.see[1])} cm</Tag>
      {(x.held || x.bumped) && <Tag x={600} y={382} anchor="start" strong size={14} tone="rose">{x.bumped ? 'touching something' : 'stopped by its sensors'}</Tag>}
    </>
  )
}

export function ReachScene({ state: x, set }: SceneProps<Reach>) {
  const cx = 300, cy = 226, P = ([a, b]: [number, number]): [number, number] => [cx + a, cy - b], [ex, ey] = P(x.elbow), [hx, hy] = P(x.hand)
  const grab = (e: React.PointerEvent<SVGRectElement>) => { if (e.type === 'pointermove' && !e.buttons) return; const box = e.currentTarget.getBoundingClientRect(), px = ((e.clientX - box.left) / box.width) * 460 - 230, py = 230 - ((e.clientY - box.top) / box.height) * 380; if (x.way === 'place') { set('px', Math.round(clamp(px, -220, 220))); set('py', Math.round(clamp(py, -140, 220))) } }
  return (
    <>
      <Part id="area"><circle cx={cx} cy={cy} r={x.far} className={s.area} /><circle cx={cx} cy={cy} r={x.near} className={s.hole} /></Part>
      {x.way === 'place' && <rect x={cx - 230} y={cy - 230} width="460" height="380" className={s.touch} onPointerDown={(e) => { e.stopPropagation(); e.currentTarget.setPointerCapture(e.pointerId); grab(e) }} onPointerMove={grab} />}
      <path d={`M${cx - 40} ${cy + 46}h80M${cx} ${cy + 46}V${cy}`} className={s.stand} />
      <Part id="shoulder"><path d={`M${cx} ${cy}L${ex} ${ey}`} className={s.arm} /><circle cx={cx} cy={cy} r="14" className={s.body} /></Part>
      <Part id="elbow"><path d={`M${ex} ${ey}L${hx} ${hy}`} className={s.arm} data-thin="true" /><circle cx={ex} cy={ey} r="11" className={s.body} /></Part>
      <Part id="hand"><circle cx={hx} cy={hy} r="9" className={s.weight} /></Part>
      {x.aim && <g className={s.aim} data-ok={x.ok} pointerEvents="none"><circle cx={P(x.aim)[0]} cy={P(x.aim)[1]} r="15" /><path d={`M${P(x.aim)[0] - 22} ${P(x.aim)[1]}h44M${P(x.aim)[0]} ${P(x.aim)[1] - 22}v44`} /></g>}
      <Tag note x={cx + 22} y={cy + 24} anchor="start" size={14}>{Math.round(x.q1)}°</Tag><Tag note x={ex + 16} y={ey - 12} anchor="start" size={14}>{Math.round(x.q2)}°</Tag>
      <Part id="sums" hit={[570, 90, 260, 190]}><Tag x={580} y={114} anchor="start" size={13.5}>Where the hand is</Tag><Tag x={580} y={142} anchor="start" mono size={14}>x = 120·cos({Math.round(x.q1)}°) + 90·cos({Math.round(x.q1 + x.q2)}°)</Tag><Tag x={580} y={166} anchor="start" mono size={14}>y = 120·sin({Math.round(x.q1)}°) + 90·sin({Math.round(x.q1 + x.q2)}°)</Tag><Tag x={580} y={202} anchor="start" strong mono size={18} tone={x.ok ? 'mint' : 'rose'}>{Math.round(x.hand[0])}, {Math.round(x.hand[1])}</Tag>{!x.ok && <Tag x={580} y={230} anchor="start" size={14} tone="rose">out of reach</Tag>}</Part>
      {x.way === 'place' && <Tag note x={580} y={300} anchor="start" size={13}>press or drag in the drawing to choose a place</Tag>}
      <Tag note x={580} y={266} anchor="start" size={12.5}>links: {LINKS.join(' and ')} mm</Tag>
    </>
  )
}

export function EncoderScene({ state: x }: SceneProps<EncoderState>) {
  const cx = 160, cy = 180, step = 360 / SLOTS, line = (key: 'a' | 'b', y: number) => { let d = ''; x.wave.forEach((w, i) => { const px = 360 + w.x * 210, py = y - (w[key] ? 40 : 0); d += i ? `V${py}H${px.toFixed(1)}` : `M${px} ${py}` }); return d }
  return (
    <>
      <Part id="disc" hit={[40, 60, 240, 240]}><circle cx={cx} cy={cy} r="112" className={s.body} /><g transform={`rotate(${x.turn * 360} ${cx} ${cy})`}>{range(SLOTS).map((n) => <path key={n} d={`M${cx + 104 * Math.cos(-n * step * rad)} ${cy + 104 * Math.sin(-n * step * rad)}A104 104 0 0 0 ${cx + 104 * Math.cos(-(n + 0.5) * step * rad)} ${cy + 104 * Math.sin(-(n + 0.5) * step * rad)}L${cx + 72 * Math.cos(-(n + 0.5) * step * rad)} ${cy + 72 * Math.sin(-(n + 0.5) * step * rad)}A72 72 0 0 1 ${cx + 72 * Math.cos(-n * step * rad)} ${cy + 72 * Math.sin(-n * step * rad)}Z`} className={s.slot} />)}<path d={`M${cx} ${cy}h40`} className={s.stand} /></g><circle cx={cx} cy={cy} r="12" className={s.hub} /></Part>
      <Part id="eyes" hit={[240, 130, 70, 100]}>{[['a', 0], ['b', -0.25 * step]].map(([k, deg]) => { const a = -(deg as number) * rad, on = x[k as 'a']; return <g key={k as string}><circle cx={cx + 88 * Math.cos(a)} cy={cy + 88 * Math.sin(a)} r="6" className={s.eye} data-ink={k === 'a' ? 'violet' : 'amber'} data-on={on} /><Tag x={cx + 128 * Math.cos(a) + 6} y={cy + 128 * Math.sin(a) * 1.5 + (k === 'a' ? -4 : 14)} anchor="start" size={14} strong tone={k === 'a' ? 'violet' : 'amber'}>{(k as string).toUpperCase()} {Number(on)}</Tag></g> })}</Part>
      <Part id="signals" hit={[340, 50, 460, 170]}><path d={line('a', 116)} data-ink="violet" className={s.wave} /><path d={line('b', 200)} data-ink="amber" className={s.wave} /><Tag x={350} y={106} anchor="end" strong tone="violet">A</Tag><Tag x={350} y={190} anchor="end" strong tone="amber">B</Tag><Tag note x={780} y={228} anchor="end" size={12.5}>the last two seconds</Tag></Part>
      <Part id="count" hit={[340, 250, 460, 80]}><Tag x={360} y={278} anchor="start" size={13.5}>Counter</Tag><Tag x={360} y={308} anchor="start" strong mono size={22} tone="mint">{x.count}</Tag><Tag x={520} y={278} anchor="start" size={13.5}>Turned by</Tag><Tag x={520} y={308} anchor="start" strong mono size={22}>{((x.count / (SLOTS * 4)) * 360).toFixed(1)}°</Tag></Part>
    </>
  )
}

export function EchoScene({ state: x }: SceneProps<Echo>) {
  const X = (cm: number) => 130 + cm * 2.9, wall = X(x.cm), out = x.home === undefined, at = X(out ? x.out : x.home!), missed = !out && !x.heard
  return (
    <>
      <Part id="sensor" hit={[30, 110, 110, 100]}><rect x="40" y="116" width="84" height="88" rx="8" className={s.body} /><circle cx="106" cy="140" r="15" className={s.eye} data-ink="cyan" data-on={out && x.t > 0} /><circle cx="106" cy="180" r="15" className={s.eye} data-ink="mint" data-on={x.done && x.heard} /><Tag x={70} y={145} size={12}>out</Tag><Tag x={70} y={185} size={12}>in</Tag></Part>
      <Part id="wall" hit={[wall - 6, 70, 40, 190]}><g transform={`rotate(${x.tilt} ${wall} 160)`}><rect x={wall} y="82" width="16" height="156" rx="3" className={s.wall} /></g><Tag x={wall + 8} y={276} strong size={14}>{x.cm} cm</Tag></Part>
      <Part id="sound">{x.t > 0 && !x.done && range(4).map((n) => { const r = 16 + n * 11, dir = out ? 1 : -1, px = at - dir * n * 9, py = missed ? 160 - (x.cm - (x.home ?? 0)) * 1.6 : 160; return <path key={n} d={`M${px} ${py - r}Q${px + dir * 15} ${py} ${px} ${py + r}`} data-ink={out ? 'cyan' : missed ? 'rose' : 'mint'} className={s.wave} style={{ opacity: 1 - n * 0.22 }} /> })}</Part>
      <Part id="time" hit={[120, 300, 640, 70]}><path d="M130 340H720" className={s.stand} style={{ strokeWidth: 2 }} /><path d={`M130 340H${130 + Math.min(1, x.t / 12) * 590}`} data-ink="cyan" className={s.wave} /><path d={`M${130 + (x.back / 12) * 590} 328v24`} data-ink="mint" className={s.wave} /><Tag x={130 + (x.back / 12) * 590} y={318} size={13.5} tone={x.heard ? 'mint' : 'rose'}>{x.heard ? `echo after ${x.back.toFixed(2)} ms` : 'no echo comes back'}</Tag><Tag x={130} y={366} anchor="start" size={12.5}>0 ms</Tag><Tag x={720} y={366} anchor="end" size={12.5}>12 ms</Tag></Part>
    </>
  )
}
