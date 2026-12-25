import { circuitSymbols } from '../electronics/symbols'
import type { Draw, Drawing } from '../engine/BoardEditor'
import type { MicroReading, PinState } from './micro'
import { microKinds } from './parts'
import type { PartReading } from '../circuit-simulator/circuit'

export interface MicroLive extends PartReading { gpio?: MicroReading['gpio']; angle?: number; speed?: number; hertz?: number; lines?: [string, string]; pins?: Record<number, string> }
const strong = { stroke: 'var(--text)', strokeWidth: 2 }
const colour = (p?: PinState) => (!p ? 'var(--line-strong)' : p.mode !== 'out' ? 'var(--cyan)' : p.duty > 0 ? 'var(--mint)' : 'var(--text-3)')

/** The board with the name of each pin beside it. Pins in use light up: green for a high output, blue for an input. */
const board = (name: string) => (({ live, item }: Drawing<MicroLive>) => {
  const k = microKinds[item.kind]
  const number = (pin: string) => (item.kind === 'uno' ? (pin[0] === 'd' ? Number(pin.slice(1)) : pin[0] === 'a' ? 14 + Number(pin.slice(1)) : -1) : pin[0] === 'g' && pin !== 'gnd' && pin !== 'gnd2' ? Number(pin.slice(1)) : -1)
  return (
    <g data-tone="code">
      <rect x="6" y="6" width={k.w - 12} height={k.h - 12} rx="12" className="wash tone" strokeWidth="1.8" />
      <rect x={k.w / 2 - 24} y="-2" width="48" height="18" rx="3" className="solid" />
      <rect x={k.w / 2 - 22} y={k.h / 2 - 34} width="44" height="68" rx="4" fill="var(--sunken)" />
      <text x={k.w / 2} y={k.h - 18} textAnchor="middle" style={{ fontSize: 10.5 }}>{name}</text>
      {k.pins.map((p) => {
        const n = number(p.id), state = live?.gpio?.[n], left = p.side === 'l'
        return <g key={p.id}><rect x={left ? 8 : k.w - 17} y={p.y - 5} width="9" height="10" rx="2" stroke="none" fill={n < 0 ? (p.id.startsWith('gnd') ? 'var(--text-3)' : 'var(--amber)') : colour(state)} opacity={state?.mode === 'out' && state.duty > 0 && state.duty < 1 ? 0.35 + state.duty * 0.65 : 1} /><text x={left ? 22 : k.w - 22} y={p.y + 4} textAnchor={left ? 'start' : 'end'} style={{ fontSize: 11, fill: state ? 'var(--text)' : undefined }}>{p.name}</text></g>
      })}
    </g>
  )
}) as Draw
const draw = (f: (d: Drawing<MicroLive>) => React.ReactNode) => f as Draw

export const microSymbols: Record<string, Draw> = {
  ...circuitSymbols,
  uno: board('Arduino style'),
  esp32: board('ESP32 style'),
  tmp36: draw(({ set }) => <g data-tone="matter"><path d="M20 60V44M50 60V44M80 60V44" style={strong} /><path d="M10 44V20A18 18 0 0 1 28 2H72A18 18 0 0 1 90 20V44Z" className="wash tone" strokeWidth="1.8" /><text x="50" y="30" textAnchor="middle" style={{ fill: 'var(--text)', fontSize: 14 }}>{Number(set.celsius)} °C</text></g>),
  ldr: draw(({ set }) => <g data-tone="matter"><circle cx="40" cy="20" r="18" className="wash tone" style={{ fillOpacity: 0.2 + 0.2 * Math.log10(Number(set.lux)) }} /><path d="M0 20H20L23 12 29 28 35 12 41 28 47 12 53 28 57 20H80" style={strong} /><path d="M12-8 22 4M22-3v7h-7M24-10 34 2M34-5v7h-7" className="tone" /></g>),
  pir: draw(({ set }) => <g data-tone="machines"><path d="M20 60V48M50 60V48M80 60V48" style={strong} /><rect x="6" y="34" width="88" height="14" rx="3" className="solid" /><path d="M22 34A28 28 0 0 1 78 34Z" className="wash tone" strokeWidth="1.8" /><path d="M36 34 42 10M64 34 58 10M27 22H73" className="faint" />{!!set.motion && <circle cx="50" cy="22" r="5" className="fill" />}</g>),
  servo: draw(({ live }) => <g data-tone="machines"><path d="M0 20H16M0 40H16M0 60H16" style={strong} /><rect x="16" y="14" width="80" height="52" rx="5" className="wash tone" strokeWidth="1.8" /><g transform={`translate(66 40) rotate(${90 - (live?.angle ?? 90)})`}><rect x="-6" y="-40" width="12" height="48" rx="6" fill="var(--text)" stroke="none" /></g><circle cx="66" cy="40" r="5" fill="var(--sunken)" /><text x="22" y="58" style={{ fontSize: 11 }}>{Math.round(live?.angle ?? 90)}°</text></g>),
  motor: draw(({ live }) => <g data-tone="machines"><path d="M0 20H18M62 20H80" style={strong} /><circle cx="40" cy="20" r="21" className="wash tone" strokeWidth="1.8" /><g style={{ transformOrigin: '40px 20px', animation: live?.speed ? `spin ${(2.4 / Math.min(12, Math.abs(live.speed))).toFixed(2)}s linear infinite ${live.speed < 0 ? 'reverse' : ''}` : undefined }}><path d="M40 4V36M24 20H56" style={{ stroke: 'var(--text)', strokeWidth: 3 }} /></g></g>),
  buzzer: draw(({ live }) => <g data-tone="connection"><path d="M0 20H22M58 20H80" style={strong} /><circle cx="40" cy="20" r="18" className="wash tone" strokeWidth="1.8" /><circle cx="40" cy="20" r="4" className="fill" />{live?.hertz && <><circle cx="40" cy="20" r="26" className="tone breathe" /><circle cx="40" cy="20" r="33" className="tone breathe" /></>}</g>),
  lcd: draw(({ live }) => <g data-tone="machines"><path d="M40 68V80M80 68V80M120 68V80M160 68V80" style={strong} /><rect x="2" y="2" width="196" height="66" rx="6" className="solid" /><rect x="12" y="11" width="176" height="48" rx="3" fill={live?.lines ? 'color-mix(in srgb, var(--mint) 26%, var(--sunken))' : 'var(--sunken)'} />{live?.lines?.map((l, n) => <text key={n} x="17" y={30 + n * 20} style={{ fill: 'var(--text)', fontSize: 16, whiteSpace: 'pre' }} textLength={166} lengthAdjust="spacing">{l.padEnd(16)}</text>)}</g>),
}
