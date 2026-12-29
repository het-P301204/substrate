import { levels } from '@/content'
import { networkAreaHref, networkAreas, type NetworkAreaId } from '@/networks'
import { Go } from '@/components/ui/Go'
import s from './hub.module.css'

/** From the cable at your desk to those who run it all. Every part rests on the ones before it. */
export const lines: { id: string; name: string; tone: 'machines' | 'connection' | 'code' | 'logic' | 'matter'; about: string; areas: NetworkAreaId[] }[] = [
  { id: 'close', name: 'Close to you', tone: 'matter', about: 'Cables, radio, switches, and the devices at both ends.', areas: ['fundamentals', 'models', 'physical-layer', 'ethernet-switching', 'wireless', 'home-networks', 'iot-networks', 'industrial-networks'] },
  { id: 'between', name: 'Between networks', tone: 'connection', about: 'Addresses, routers, and the internet as a whole.', areas: ['ip-addressing', 'routing', 'internet-infrastructure'] },
  { id: 'conversations', name: 'Conversations', tone: 'connection', about: 'Names, ports, order, and the languages of programs.', areas: ['transport', 'application-protocols', 'dns'] },
  { id: 'protection', name: 'Protection', tone: 'logic', about: 'Who is there, who may pass, who can read it.', areas: ['tls-certificates', 'network-security', 'vpn-tunnels'] },
  { id: 'services', name: 'Services', tone: 'code', about: 'What people use, and the machines behind it.', areas: ['web-infrastructure', 'cdn-streaming', 'cloud', 'distributed-systems', 'data-centres'] },
  { id: 'run', name: 'Run and extend', tone: 'machines', about: 'Watch it, repair it, let programs do the work.', areas: ['troubleshooting', 'automation', 'advanced', 'projects'] },
]
const byId = new Map(networkAreas.map((a) => [a.id, a]))

/** What stands at each stop of the way, drawn around the point where the line passes. */
const places = [
  <><rect x="-46" y="-34" width="58" height="38" rx="4" className="solid" /><path d="M-54 10h74l-7-6h-60Z" className="solid" /><path d="M-36-22h24M-36-13h36" className="faint" /></>,
  <><circle cx="-26" cy="-30" r="9" className="solid" /><circle cx="26" cy="-40" r="9" className="solid" /><circle cy="0" r="13" className="wash tone" /><path d="M-20-23-9-9M20-33 8-10M-17-32l34-6" /><path d="M-5 0h10m-4-4 4 4-4 4" /></>,
  <><path d="M-46-42h50v26h-30l-12 11v-11h-8Z" className="solid" /><path d="M-2-14h48v24H32v11L20 10H-2Z" className="wash tone" /><path d="M-36-33h28M-36-25h18M10-4h26M10 3h16" className="faint" /></>,
  <><path d="M-60-20h120M-60 20h120" className="faint" strokeDasharray="4 6" /><rect x="-17" y="-8" width="34" height="27" rx="5" className="wash tone" /><path d="M-10-8v-9a10 10 0 0 1 20 0v9M0 3v7" /></>,
  <>{[-34, 0, 34].map((x) => <g key={x} transform={`translate(${x} ${x ? -6 : -12})`}><rect x="-14" y="-32" width="28" height="62" rx="3" className="solid" />{[-24, -13, -2, 9, 20].map((y) => <path key={y} d={`M-8 ${y}h10`} className="faint" />)}{[-24, -2, 20].map((y) => <circle key={y} cx="8" cy={y} r="1.8" className="fill" />)}</g>)}</>,
  <><rect x="-44" y="-40" width="88" height="56" rx="6" className="solid" /><path className="tone" d="M-34-8h14l7-20 11 34 9-24 6 10h21" /><path d="M-14 24h28" /></>,
]

/** The way of one message, across the whole window. Its stops are the parts of this page. */
export const Route = () => (
  <nav className={s.route} aria-label="From the cable to the cloud">
    <svg viewBox="0 0 1300 150" className="art" aria-hidden preserveAspectRatio="xMidYMid meet">
      <path className={s.path} d="M-400 112H60C190 112 210 62 330 62S470 104 590 104 720 78 830 78 960 96 1050 96s140-20 190-20H1700" />
      <path className={`${s.path} ${s.pulse}`} d="M-400 112H60C190 112 210 62 330 62S470 104 590 104 720 78 830 78 960 96 1050 96s140-20 190-20H1700" />
      {places.map((x, i) => <g key={i} data-tone={lines[i].tone} transform={`translate(${[108, 325, 542, 758, 975, 1192][i]} ${[100, 62, 100, 82, 92, 84][i]})`}>{x}</g>)}
    </svg>
    <ol>{lines.map((l) => <li key={l.id} data-tone={l.tone}><Go to={`#${l.id}`}><strong>{l.name}</strong><small className="data">{l.areas.length} areas</small></Go></li>)}</ol>
  </nav>
)

/** The areas as stations on lines, like the map of a city. */
export const Lines = () => (
  <ol className={s.lines}>{lines.map((l) => (
    <li key={l.id} id={l.id} data-tone={l.tone}>
      <div><h3>{l.name}</h3><p>{l.about}</p></div>
      <ul>{l.areas.map((id) => { const a = byId.get(id)!; return <li key={id}><Go to={networkAreaHref(a)}><i aria-hidden /><strong>{a.name}</strong><span>{a.question}</span><small className="data">{levels[a.level].name}{a.lessons.length > 0 && `, ${a.lessons.length} ${a.lessons.length === 1 ? 'lesson' : 'lessons'}`}</small></Go></li> })}</ul>
    </li>
  ))}</ol>
)
