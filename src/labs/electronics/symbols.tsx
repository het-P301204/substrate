import type { ReactNode } from 'react'
import type { PartReading } from '../circuit-simulator/circuit'
import type { Draw, Drawing } from '../engine/BoardEditor'

/** Schematic symbols. Lines reach the terminals, and anything that glows shows what was calculated. */
type D = Drawing<PartReading>
const draw = (f: (d: D) => ReactNode) => f as Draw
/** A part of the drawing you can press. It works as a switch for keyboards and screen readers too. */
export function Press({ on, label, onPress, hold, children }: { on: boolean; label: string; onPress: (on: boolean) => void; hold?: boolean; children: ReactNode }) {
  return (
    <g className="nodrag" role="switch" aria-checked={on} aria-label={label} tabIndex={0} style={{ cursor: 'pointer' }}
      onClick={hold ? undefined : (e) => { e.stopPropagation(); onPress(!on) }}
      onPointerDown={hold ? (e) => { e.stopPropagation(); e.currentTarget.setPointerCapture(e.pointerId); onPress(true) } : undefined} onPointerUp={hold ? () => onPress(false) : undefined} onPointerCancel={hold ? () => onPress(false) : undefined}
      onKeyDown={(e) => { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); e.stopPropagation(); if (hold) { if (!e.repeat) onPress(true) } else onPress(!on) } }} onKeyUp={(e) => { if (hold && (e.key === ' ' || e.key === 'Enter')) onPress(false) }}>
      <rect x="8" y="-4" width="64" height="44" fill="transparent" stroke="none" />{children}
    </g>
  )
}
export const ledColour: Record<string, string> = { red: '#ff6b6b', yellow: '#ffd166', green: '#5be59a', blue: '#5aa9ff', white: '#f4f7ff' }
const strong = { stroke: 'var(--text)', strokeWidth: 2 }
const zigzag = 'M0 20H14L18 10 26 30 34 10 42 30 50 10 58 30 62 20H80'

export const Led = ({ colour, level = 0, burnt }: { colour: string; level?: number; burnt?: boolean }) => (
  <>
    <circle cx="40" cy="20" r={14 + level * 22} fill={ledColour[colour]} opacity={burnt ? 0 : level * 0.42} stroke="none" />
    <path d="M0 20H28M52 20H80" style={strong} />
    <path d="M28 8V32L52 20ZM52 8V32" style={{ ...strong, fill: ledColour[colour], fillOpacity: burnt ? 0 : 0.12 + level * 0.88 }} />
    <path d="M46 4 53-4M47-4h6v6M56 9l7-8M57 1h6v6" style={{ stroke: ledColour[colour], strokeWidth: 1.5, opacity: 0.3 + level * 0.7 }} />
    {burnt && <path d="M30 4 50 36M50 4 30 36" style={{ stroke: 'var(--rose)', strokeWidth: 2.5 }} />}
  </>
)

export const circuitSymbols: Record<string, Draw> = {
  battery: draw(() => <g data-tone="matter"><path d="M20 0V32M20 48V80" style={strong} /><path d="M6 32H34" className="tone" strokeWidth="2.5" /><path d="M13 48H27" className="tone" strokeWidth="5" /><path d="M2 20h8M6 16v8" /><path d="M2 60h8" /></g>),
  supply: draw(({ set, live }) => <g data-tone="matter"><path d="M20 0V14M20 66V80" style={strong} /><rect x="2" y="14" width="56" height="52" rx="6" className="wash tone" strokeWidth="1.8" /><text x="30" y="37" textAnchor="middle" style={{ fill: 'var(--text)', fontSize: 13 }}>{(live ? live.v : Number(set.volts)).toFixed(1)}</text><text x="30" y="54" textAnchor="middle" style={{ fontSize: 10 }}>{live?.on === false ? 'limit' : 'volts'}</text><path d="M27 7h6M30 4v6" /></g>),
  ac: draw(({ set }) => <g data-tone="matter"><path d="M20 0V14M20 66V80" style={strong} /><rect x="2" y="14" width="56" height="52" rx="6" className="wash tone" strokeWidth="1.8" /><path className="tone" strokeWidth="2.2" d={{ sine: 'M12 40c5-18 13-18 18 0s13 18 18 0', square: 'M12 48V32H24V48H36V32H48V48', triangle: 'M12 40l7-10 12 20 12-20 6 10', sawtooth: 'M12 48 24 32V48L36 32V48L48 32V48' }[set.shape as string]} /><path d="M27 7h6M30 4v6" /></g>),
  ground: draw(() => <path d="M20 0V14M6 14H34M12 21H28M17 28H23" style={strong} />),
  resistor: draw(({ live, set }) => { const heat = live ? Math.min(1, live.p / Number(set.rating)) : 0; return <><path d={zigzag} style={{ ...strong, stroke: heat > 1 ? 'var(--rose)' : `color-mix(in srgb, var(--amber) ${Math.round(heat * 100)}%, var(--text))` }} />{live && live.p > Number(set.rating) && <path d="M30-4c-3-4 3-6 0-10M40-4c-3-4 3-6 0-10M50-4c-3-4 3-6 0-10" style={{ stroke: 'var(--rose)' }} />}</> }),
  capacitor: draw(({ live }) => { const level = live ? Math.min(1, Math.abs(live.v) / 12) : 0; return <><path d="M0 20H35M45 20H80" style={strong} /><path d="M35 6V34M45 6V34" style={{ ...strong, strokeWidth: 3, stroke: `color-mix(in srgb, var(--cyan) ${Math.round(level * 100)}%, var(--text))` }} /></> }),
  inductor: draw(() => <path d="M0 20H12a7 7 0 0 1 14 0a7 7 0 0 1 14 0a7 7 0 0 1 14 0a7 7 0 0 1 14 0H80" style={strong} />),
  pot: draw(({ set }) => { const x = 20 + (40 * Number(set.at)) / 100; return <><path d={zigzag} style={strong} /><path d={`M40 60V46H${x}V32`} style={{ stroke: 'var(--violet)', strokeWidth: 2 }} /><path d={`M${x - 5} 38 ${x} 30 ${x + 5} 38`} style={{ stroke: 'var(--violet)', strokeWidth: 2 }} /></> }),
  lamp: draw(({ live }) => { const level = live?.level ?? 0; return <g data-tone="matter"><circle cx="40" cy="20" r={18 + level * 22} className="fill" opacity={level * 0.4} /><path d="M0 20H24M56 20H80" style={strong} /><circle cx="40" cy="20" r="16" style={{ ...strong, fill: 'var(--amber)', fillOpacity: level }} /><path d="M29 9 51 31M51 9 29 31" style={{ stroke: level > 0.5 ? 'var(--sunken)' : 'var(--text)', strokeWidth: 1.6 }} /></g> }),
  switch: draw(({ item, set, act }) => <Press on={!!set.on} label={`${item.id || 'Switch'}, ${set.on ? 'closed' : 'open'}`} onPress={(on) => act('on', on)}><path d="M0 20H22M58 20H80" style={strong} /><path d={set.on ? 'M22 20H58' : 'M22 20 54 2'} style={{ ...strong, stroke: set.on ? 'var(--mint)' : 'var(--text)', strokeWidth: 3 }} /><circle cx="22" cy="20" r="3.5" fill="var(--text)" stroke="none" /><circle cx="58" cy="20" r="3.5" fill="var(--text)" stroke="none" /></Press>),
  button: draw(({ item, set, act }) => <Press hold on={!!set.on} label={`${item.id || 'Button'}, hold to press`} onPress={(on) => act('on', on)}><path d="M0 20H24M56 20H80" style={strong} /><circle cx="24" cy="20" r="3.5" fill="var(--text)" stroke="none" /><circle cx="56" cy="20" r="3.5" fill="var(--text)" stroke="none" /><g transform={`translate(0 ${set.on ? 9 : 0})`}><path d="M20 10H60M40 10V0" style={{ ...strong, stroke: set.on ? 'var(--mint)' : 'var(--text)', strokeWidth: 3 }} /><rect x="30" y="-6" width="20" height="7" rx="2" fill={set.on ? 'var(--mint)' : 'var(--text-2)'} stroke="none" /></g></Press>),
  relay: draw(({ live }) => <g><rect x="2" y="12" width="116" height="56" rx="6" className="wash" strokeDasharray="4 4" /><path d="M20 0V22M20 58V80" style={strong} /><rect x="8" y="22" width="24" height="36" rx="3" style={{ ...strong, fill: 'var(--amber)', fillOpacity: live?.on ? 0.5 : 0.08 }} /><path d="M8 58 32 22" /><path d="M36 40H78" strokeDasharray="3 4" /><path d="M80 0V24M100 0V24M100 58V80" style={strong} /><path d={live?.on ? 'M100 58 81 26' : 'M100 58 99 26'} style={{ ...strong, stroke: live?.on ? 'var(--mint)' : 'var(--text)', strokeWidth: 3 }} /><circle cx="80" cy="24" r="3" fill="var(--text)" stroke="none" /><circle cx="100" cy="24" r="3" fill="var(--text)" stroke="none" /><circle cx="100" cy="58" r="3" fill="var(--text)" stroke="none" /></g>),
  diode: draw(({ live }) => <><path d="M0 20H28M52 20H80" style={strong} /><path d="M28 8V32L52 20ZM52 8V32" style={{ ...strong, fill: 'var(--amber)', fillOpacity: live?.on ? 0.6 : 0.05 }} /></>),
  led: draw(({ set, live }) => <Led colour={set.colour as string} level={live?.level} burnt={!!live && live.i > 0.03} />),
  npn: draw(({ live }) => <><circle cx="34" cy="40" r="23" fill="var(--amber)" fillOpacity={live?.on ? 0.22 : 0.03} /><path d="M0 40H24M24 26V54M24 34 40 22V0M24 46 40 58V80" style={strong} /><path d="M31 57l9 1-3-8" style={strong} /></>),
  pnp: draw(({ live }) => <><circle cx="34" cy="40" r="23" fill="var(--amber)" fillOpacity={live?.on ? 0.22 : 0.03} /><path d="M0 40H24M24 26V54M24 34 40 22V0M24 46 40 58V80" style={strong} /><path d="M34 21l-7 11 8 1" style={strong} /></>),
  nmos: draw(({ live }) => <><circle cx="34" cy="40" r="23" fill="var(--amber)" fillOpacity={live?.on ? 0.22 : 0.03} /><path d="M0 40H18M18 28V52M25 26V34M25 36V44M25 46V54M25 30H40V0M25 50H40V80M25 40H40V50" style={strong} /><path d="M33 36l-7 4 7 4" style={strong} /></>),
  pmos: draw(({ live }) => <><circle cx="34" cy="40" r="23" fill="var(--amber)" fillOpacity={live?.on ? 0.22 : 0.03} /><path d="M0 40H18M18 28V52M25 26V34M25 36V44M25 46V54M25 30H40V0M25 50H40V80M25 40H40V30" style={strong} /><path d="M32 36l7 4-7 4" style={strong} /></>),
  joint: draw(() => <circle cx="10" cy="10" r="3" fill="var(--text)" stroke="none" />),
}
