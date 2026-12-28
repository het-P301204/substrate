import { Box, Part, Plot, range, Tag, Wire } from '../shared/kit'
import type { SceneProps, Tone } from '../types'
import { FILES, FULL, HEAD, QUALITIES, type Cell, type Layer, type Medium, type Moment, type Packed, type Streams } from './carry'
import s from './carry.module.css'

const look: Record<Layer, { tone: Tone; name: string; w: number; lines: (x: Packed) => string[] }> = {
  eth: { tone: 'amber', name: 'Ethernet', w: 178, lines: (x) => [x.frame === 1 ? 'to: router' : 'to: server', x.frame === 1 ? 'from: computer' : 'from: router', 'inside: IP'] },
  ip: { tone: 'cyan', name: 'IP', w: 166, lines: (x) => ['to: 203.0.113.80', 'from: 192.0.2.10', `time to live: ${x.ttl}`] },
  tcp: { tone: 'violet', name: 'TCP', w: 150, lines: () => ['to port: 80', 'from port: 50000', 'number: 1001'] },
  data: { tone: 'mint', name: 'Data', w: 170, lines: () => ['GET / HTTP/1.1', 'Host: example.com'] },
}
const stops: [Packed['place'], string, number][] = [['sender', 'Computer', 110], ['wire', '', 265], ['router', 'Router', 420], ['wire2', '', 575], ['server', 'Server', 730]]
export function EnvelopeScene({ state: x }: SceneProps<Packed>) {
  const total = x.layers.reduce((n, l) => n + look[l].w, 0) + (x.layers.includes('eth') ? 62 : 0)
  let at = 420 - total / 2
  const boxes = x.layers.map((l) => { const from = at; at += look[l].w; return { l, from } })
  return <>
    {!x.bits && boxes.map(({ l, from }) => { const k = look[l]; return <Part key={l} id={l}><g data-ink={k.tone} className={s.part}><rect x={from + 2} y={56} width={k.w - 4} height={128} rx="8" /><Tag x={from + 14} y={80} anchor="start" strong tone={k.tone}>{k.name}</Tag>{k.lines(x).map((t, i) => <Tag key={t} x={from + 14} y={106 + i * 22} anchor="start" size={13} mono>{t}</Tag>)}<Tag x={from + k.w - 14} y={80} anchor="end" size={12.5}>{l === 'data' ? '' : l === 'eth' ? '14' : HEAD[l]}</Tag></g></Part> })}
    {!x.bits && x.layers.includes('eth') && <Part id="eth"><g data-ink="amber" className={s.part}><rect x={at + 2} y={56} width={58} height={128} rx="8" /><Tag x={at + 31} y={106} size={13}>check</Tag><Tag x={at + 31} y={80} size={12.5}>4</Tag></g></Part>}
    <Part id="bits" hit={[60, 44, 720, 150]}>{x.bits && <g data-ink="amber" className={s.bits}>{range(60).map((i) => { const on = (i * 7 + (i >> 2) * 3) % 5 > 1; return <rect key={i} x={72 + i * 11.8} y={on ? 92 : 128} width={11.8} height={4} /> })}{range(59).map((i) => { const a = (i * 7 + (i >> 2) * 3) % 5 > 1, b = ((i + 1) * 7 + ((i + 1) >> 2) * 3) % 5 > 1; return a !== b && <rect key={`v${i}`} x={72 + (i + 1) * 11.8 - 2} y={92} width={4} height={40} /> })}</g>}</Part>
    <Tag x={420} y={220} size={14}>{x.bits ? `${(x.size + 20) * 8} bits, with the pause and the beginning of the frame` : `${x.size} bytes`}</Tag>
    <Part id="path" hit={[40, 250, 760, 90]}>
      <Wire d="M185 296L345 296" tone="cyan" on={x.place === 'wire'} /><Wire d="M495 296L655 296" tone="cyan" on={x.place === 'wire2'} />
      {stops.filter((p) => p[1]).map(([id, name, px]) => <Box key={id} x={px} y={296} w={150} h={58} name={name} tone={id === 'router' ? 'amber' : 'violet'} on={x.place === id} />)}
      {x.bits && <circle cx={x.place === 'wire' ? 265 : 575} cy={296} r={9} fill="var(--amber)" stroke="none" />}
    </Part>
  </>
}

const DATA = [1, 0, 1, 1, 0, 0, 1, 0, 1, 1]
const rows: Record<Medium['id'], { name: string; tone: Tone; how: string }> = { copper: { name: 'Twisted pair', tone: 'amber', how: 'voltage' }, glass: { name: 'Single-mode fibre', tone: 'mint', how: 'light' }, air: { name: 'Radio in open air', tone: 'cyan', how: 'wave' } }
/** The same small disturbance every time, so that only the distance changes the picture. */
const noise = (i: number) => (Math.sin(i * 12.9898) * 43758.5453) % 1 * 0.5
export function MediaScene({ state }: SceneProps<Medium[]>) {
  const W = 250, one = W / DATA.length
  const signal = (id: Medium['id'], x0: number, y: number, left: number, rough: number) => {
    if (id === 'glass') return <g>{DATA.map((b, i) => (b ? <rect key={i} x={x0 + i * one} y={y - 14} width={one} height={28} className={s.beam} opacity={Math.max(0.12, left)} /> : null))}</g>
    const points = range(W + 1).map((i) => { const b = DATA[Math.min(DATA.length - 1, Math.floor(i / one))], v = id === 'air' ? Math.sin((i / one) * Math.PI * 4 + (b ? 0 : Math.PI)) : b ? 1 : -1; return `${x0 + i} ${(y - (v * left + noise(i) * rough) * 24).toFixed(1)}` })
    return <path d={`M${points.join('L')}`} className={s.wave} />
  }
  return <>
    <Part id="bits" hit={[150, 8, 270, 44]}>{DATA.map((b, i) => <Tag key={i} x={160 + (i + 0.5) * one} y={36} mono strong>{b}</Tag>)}</Part>
    <Tag x={285} y={64} size={13}>at the beginning</Tag><Tag x={605} y={64} size={13}>at the end</Tag>
    {state.map((m, r) => { const y = 122 + r * 104, k = rows[m.id]; return <Part key={m.id} id={m.id} hit={[10, y - 46, 840, 96]}><g data-ink={k.tone}>
      <Tag x={20} y={y - 6} anchor="start" strong size={14}>{k.name.split(' ')[0]}</Tag><Tag x={20} y={y + 13} anchor="start" size={13}>{k.name.split(' ').slice(1).join(' ')}</Tag>
      <rect x={160} y={y - 40} width={W} height={80} rx="6" className={s.frame} /><rect x={480} y={y - 40} width={W} height={80} rx="6" className={s.frame} />
      {signal(m.id, 160, y, 1, 0)}<Wire d={`M416 ${y}L474 ${y}`} tone={m.ok ? k.tone : 'rose'} on={m.ok} dash={!m.ok} />{signal(m.id, 480, y, m.left, 0.5)}
    </g><Tag x={745} y={y - 6} anchor="start" strong size={14} tone={m.ok ? 'mint' : 'rose'}>{m.ok ? 'readable' : 'lost'}</Tag><Tag x={745} y={y + 14} anchor="start" size={13}>{m.loss > 150 ? 'over 150 dB lost' : `−${m.loss.toFixed(m.loss < 10 ? 1 : 0)} dB`}</Tag></Part> })}
  </>
}

const cellTone: Record<Cell, Tone> = { coming: 'plain', lost: 'rose', waits: 'amber', given: 'mint' }, word: Record<Cell, string> = { coming: '', lost: 'lost', waits: 'waits', given: 'given' }
export function StreamScene({ state: x, p }: SceneProps<Streams>) {
  return <>
    <Part id="line" hit={[20, 20, 810, 60]}><Wire d="M40 52L812 52" tone="cyan" on width={3} /><Tag x={40} y={36} anchor="start" size={13.5}>{p.proto === 'quic' ? 'QUIC, over UDP' : 'TCP'}</Tag>{x.now && <g data-ink={x.now.lost ? 'rose' : x.now.again ? 'amber' : 'cyan'} className={s.cell} data-now="true"><rect x={380} y={34} width={92} height={36} rx="6" /><Tag x={426} y={57} strong size={14}>{FILES[x.now.file]}{x.now.part + 1}{x.now.lost ? ', lost' : x.now.again ? ', again' : ''}</Tag></g>}</Part>
    {FILES.map((f, r) => <Part key={f} id={`file${f}`} hit={[20, 96 + r * 84, 810, 74]}>
      <Tag x={40} y={138 + r * 84} anchor="start" strong>File {f}</Tag>
      {x.cells[r].map((c, i) => <g key={i} data-ink={cellTone[c]} data-state={c} data-now={x.now?.file === r && x.now.part === i} className={s.cell}><rect x={140 + i * 128} y={106 + r * 84} width={114} height={52} rx="7" /><Tag x={197 + i * 128} y={c === 'coming' ? 137 + r * 84 : 129 + r * 84} strong size={14}>{f}{i + 1}</Tag><Tag x={197 + i * 128} y={147 + r * 84} size={12.5}>{word[c]}</Tag></g>)}
      <Tag x={680} y={138 + r * 84} anchor="start" size={14} tone={x.done[r] !== undefined ? 'mint' : undefined}>{x.done[r] !== undefined ? 'complete' : x.cells[r].some((c) => c === 'waits') ? 'has to wait' : 'on its way'}</Tag>
    </Part>)}
  </>
}

export interface Screen { now: Moment; past: Moment[]; end: number }
export function FilmScene({ state: { now, past, end } }: SceneProps<Screen>) {
  const thin = past.filter((_, i) => i % 5 === 0), q = QUALITIES[now.quality], block = [46, 26, 13, 6][now.quality]
  return <>
    <Part id="edge" hit={[16, 30, 150, 90]}><Box x={90} y={76} w={138} h={78} name="Server nearby" note="four qualities" tone="cyan" on={now.loading} /></Part>
    <Part id="line" hit={[166, 30, 130, 90]}><Wire d="M162 76L300 76" tone={now.line < 3 ? 'rose' : 'cyan'} flow={now.loading ? Math.min(1, now.line / 25) : 0} width={3} /><Tag x={230} y={62} size={13.5} strong>{now.line.toFixed(now.line < 10 ? 1 : 0)} Mbit/s</Tag></Part>
    <Part id="buffer" hit={[296, 30, 240, 90]}><g data-ink="amber"><rect x={304} y={50} width={224} height={52} rx="7" className={s.frame} /><rect x={304} y={50} width={Math.max(0, (now.buffer / FULL) * 224)} height={52} rx="7" className={s.fill} /></g><Tag x={416} y={81} strong>{now.buffer.toFixed(0)} s in store</Tag></Part>
    <Part id="player" hit={[556, 14, 270, 140]}><rect x={566} y={20} width={236} height={128} rx="8" className={s.frame} /><g opacity={now.playing ? 1 : 0.25} shapeRendering="crispEdges">{range(Math.ceil(228 / block)).flatMap((i) => range(Math.ceil(120 / block)).map((j) => { const cx = 570 + i * block, cy = 24 + j * block, d = Math.hypot(cx + block / 2 - 740, cy + block / 2 - 56), hill = cy + block / 2 > 108 + 18 * Math.sin((cx + block / 2) / 34); return now.quality < 3 && <rect key={`${i} ${j}`} x={cx} y={cy} width={Math.min(block, 798 - cx) + 0.4} height={Math.min(block, 144 - cy) + 0.4} stroke="none" fill={hill ? 'var(--mint)' : d < 20 ? 'var(--amber)' : 'var(--cyan)'} opacity={hill ? 0.55 : d < 20 ? 0.9 : 0.22} /> }))}{now.quality === 3 && <g stroke="none"><rect x={570} y={24} width={228} height={120} fill="var(--cyan)" opacity={0.22} /><circle cx={740} cy={56} r={20} fill="var(--amber)" opacity={0.9} /><path d={`M570 144L570 ${(108 + 18 * Math.sin(570 / 34)).toFixed(1)}${range(39).map((i) => `L${570 + i * 6} ${(108 + 18 * Math.sin((570 + i * 6) / 34)).toFixed(1)}`).join('')}L798 144Z`} fill="var(--mint)" opacity={0.55} /></g>}</g>
      <Tag x={684} y={172} strong tone={now.playing ? 'mint' : 'rose'}>{now.playing ? q.name : 'stopped, waits for the line'}</Tag></Part>
    <Part id="chart" hit={[60, 184, 750, 170]}><Plot x={70} y={214} w={730} h={126} across={[0, end]} up={[0, 26]} xName="seconds" yName="Seconds in store, and speed of the line in Mbit/s" ticks={[[0, '0'], [12, '12'], [24, '24']]} mark={now.t} curves={[{ points: thin.map((m) => [m.t, m.buffer]), tone: 'amber' }, { points: thin.map((m) => [m.t, m.line]), tone: 'cyan', dash: true }]} /></Part>
  </>
}
