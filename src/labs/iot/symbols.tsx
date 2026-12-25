import type { ReactNode } from 'react'
import type { Draw, Drawing } from '../engine/BoardEditor'
import { techs } from './parts'

export interface IotLive { at?: boolean; act?: string; shown?: string; lost?: boolean; kept?: number; offline?: boolean }
const strong = { stroke: 'var(--text)', strokeWidth: 2 }
type D = Drawing<IotLive>

/** Every part is a card with a picture on top and one line of text below. */
const card = (tone: string, picture: (d: D) => ReactNode, text: (d: D) => string) => ((d: D) => (
  <g data-tone={tone}>
    {d.live?.at && <rect x="-5" y="-5" width="130" height="90" rx="14" style={{ stroke: d.live.lost ? 'var(--rose)' : 'var(--violet)', strokeWidth: 2.5 }} />}
    <rect x="2" y="2" width="116" height="76" rx="10" className="wash tone" strokeWidth="1.6" style={{ opacity: d.live?.offline ? 0.35 : 1 }} />
    <g transform="translate(60 30)">{picture(d)}</g>
    <text x="60" y="69" textAnchor="middle" style={{ fontSize: 11, fill: 'var(--text)' }}>{text(d).slice(0, 18)}</text>
  </g>
)) as Draw
const on = (d: D) => (['on', 'open', 'true', '1'].includes(d.live?.act ?? ''))

export const iotSymbols: Record<string, Draw> = {
  thermometer: card('matter', () => <path d="M-4 8V-16a4 4 0 0 1 8 0V8a8 8 0 1 1-8 0zM0 12V-6" style={strong} />, (d) => `${d.set.value} °C`),
  air: card('matter', () => <path d="M-20-8h26a6 6 0 1 0-6-6M-20 2h34a6 6 0 1 1-6 6M-20 12h16" style={strong} />, (d) => `${d.set.value} ppm`),
  lightmeter: card('matter', () => <><circle r="8" style={strong} /><path d="M0-18v5M0 13v5M-18 0h5M13 0h5M-13-13l4 4M9 9l4 4M13-13l-4 4M-9 9l-4 4" style={strong} /></>, (d) => `${d.set.value} lx`),
  motion: card('matter', ({ set }) => <><circle cx="-6" cy="-12" r="4" style={strong} /><path d="M-6-8v12l-6 12M-6 4l7 10M-6-4l9 5M-6-4l-8 6" style={strong} />{!!set.value && <path d="M10-12a14 14 0 0 1 0 22M17-17a22 22 0 0 1 0 32" className="tone" strokeWidth="2" />}</>, (d) => (d.set.value ? 'motion' : 'still')),
  door: card('matter', ({ set }) => <><rect x="-14" y="-20" width="28" height="38" style={strong} /><path d={set.value ? 'M-14-20 4-14V24L-14 18Z' : 'M-14-20H14V18H-14Z'} style={{ ...strong, fill: 'color-mix(in srgb, var(--amber) 25%, transparent)' }} /><circle cx={set.value ? 0 : 9} cy="2" r="1.6" fill="var(--text)" /></>, (d) => (d.set.value ? 'open' : 'closed')),
  device: card('code', () => <><rect x="-14" y="-14" width="28" height="28" rx="3" style={strong} /><path d="M-6-14v-6M6-14v-6M-6 14v6M6 14v6M-14-6h-6M-14 6h-6M14-6h6M14 6h6" style={strong} /></>, (d) => String(d.set.topic)),
  radio: card('connection', () => <path d="M0 18V-2M-8 18H8M-10-12a14 14 0 0 1 20 0M-16-18a22 22 0 0 1 32 0M0-6v.1" style={strong} />, (d) => techs[String(d.set.tech)].name),
  lamp: card('machines', (d) => <>{on(d) && <circle r="24" fill="var(--amber)" opacity="0.3" stroke="none" />}<path d="M-6 8c0-6-7-8-7-16a13 13 0 0 1 26 0c0 8-7 10-7 16zM-5 13h10M-3 18h6" style={{ ...strong, fill: on(d) ? 'var(--amber)' : 'none' }} /></>, (d) => d.live?.act ?? 'waiting'),
  fan: card('machines', (d) => <g style={{ transformOrigin: '0 0', animation: on(d) ? 'spin 0.9s linear infinite' : undefined }}><circle r="3" fill="var(--text)" /><path d="M0-3c-9-5-9-16 0-16s7 10 0 16M3 0c5-9 16-9 16 0s-10 7-16 0M0 3c9 5 9 16 0 16S-7 9 0 3M-3 0c-5 9-16 9-16 0s10-7 16 0" style={strong} /></g>, (d) => d.live?.act ?? 'waiting'),
  siren: card('machines', (d) => <><path d="M-12 14V0a12 12 0 0 1 24 0v14zM-17 14h34" style={{ ...strong, fill: on(d) ? 'var(--rose)' : 'none' }} />{on(d) && <path d="M-20-14l6 5M20-14l-6 5M0-24v7" style={{ stroke: 'var(--rose)', strokeWidth: 2.5 }} />}</>, (d) => d.live?.act ?? 'waiting'),
  gateway: card('connection', () => <path d="M-20 2H20V16H-20zM-12 2V-14M12 2V-14M-12 9h.1M-4 9h.1" style={strong} />, (d) => (d.live?.kept ? `keeps ${d.live.kept}` : d.set.broker ? 'with a broker' : 'passes on')),
  cloud: card('connection', () => <path d="M-14 12a10 10 0 0 1 0-20 14 14 0 0 1 27-3 9 9 0 0 1 1 23z" style={strong} />, (d) => (d.live?.offline ? 'out of reach' : 'broker')),
  db: card('code', () => <><ellipse cy="-12" rx="16" ry="6" style={strong} /><path d="M-16-12V10c0 8 32 8 32 0V-12M-16-1c0 8 32 8 32 0" style={strong} /></>, (d) => d.live?.shown ?? String(d.set.filter)),
  app: card('logic', () => <><rect x="-11" y="-20" width="22" height="40" rx="4" style={strong} /><path d="M-3 15h6M-6-10H6M-6-2H6M-6 6H2" style={strong} /></>, (d) => d.live?.shown ?? String(d.set.filter)),
  rule: card('logic', () => <path d="M0-20 16-2 0 16-16-2zM16-2h10M-16-2h-10M-4-2h8M0-6v8" style={strong} />, (d) => `${{ '>': 'above', '<': 'below', '=': 'is' }[String(d.set.when)]} ${d.set.limit}`),
}
