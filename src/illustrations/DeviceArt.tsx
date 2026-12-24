import type { ReactNode } from 'react'
import type { Device, Part, PartKind } from '@/content'
import s from './art.module.css'

const range = (n: number) => Array.from({ length: n }, (_, i) => i)

/** One drawing per kind of part, sized by the content data. Centred on 0,0. */
const shapes: Record<PartKind, (w: number, h: number) => ReactNode> = {
  chip: (w, h) => <>
    <rect x={-w / 2 - 3} y={-h / 2 - 3} width={w + 6} height={h + 6} strokeDasharray="2 4" strokeWidth={3} strokeLinecap="butt" className="faint" />
    <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={2} className="wash" />
    <rect x={-w / 4} y={-h / 4} width={w / 2} height={h / 2} rx={1} />
  </>,
  board: (w, h) => <>
    <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={5} className="solid" />
    <path className="faint" d={`M${-w / 2 + 8} ${-h / 4}h${w / 3}l6 6h${w / 4} M${-w / 2 + 8} ${h / 4}h${w / 5}l6 -6h${w / 2.4}`} />
  </>,
  battery: (w, h) => <>
    <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={4} className="wash" />
    {w >= h
      ? <><path d={`M${-w / 2 + 12} 0h8 M${w / 2 - 20} 0h8 M${w / 2 - 16} -4v8`} /><path className="faint" d={`M${-w / 6} ${-h / 2 + 5}v${h - 10} M${w / 6} ${-h / 2 + 5}v${h - 10}`} /></>
      : <><path d={`M-4 ${-h / 2 + 10}h8 M0 ${-h / 2 + 6}v8 M-4 ${h / 2 - 9}h8`} /></>}
  </>,
  coil: (w) => <>{[0.5, 0.37, 0.24, 0.11].map((r) => <circle key={r} r={w * r} className={r === 0.5 ? 'wash' : undefined} />)}</>,
  lens: (w) => <>
    <circle r={w / 2} className="solid" /><circle r={w * 0.36} className="wash" /><circle r={w * 0.2} />
    <path d={`M${-w * 0.27} ${-w * 0.05}a${w * 0.27} ${w * 0.27} 0 0 1 ${w * 0.2} ${-w * 0.21}`} />
  </>,
  motor: (w) => <>
    <circle r={w / 2} className="wash" /><circle r={w / 6} />
    {range(6).map((i) => <path key={i} d={`M0 ${-w / 6 - 2}V${-w / 2 + 3}`} transform={`rotate(${i * 60})`} />)}
  </>,
  antenna: (w, h) => {
    const tall = h > w
    const long = tall ? h : w
    const wide = tall ? w : h
    const turns = Math.max(2, Math.round(long / 9))
    const stepSize = long / turns
    const d = range(turns).map((i) => `h${(i % 2 ? -1 : 1) * wide}${i < turns - 1 ? `v${stepSize}` : ''}`).join('')
    return <path d={`M${-wide / 2} ${-long / 2 + stepSize / 2}${d}`} transform={tall ? undefined : 'rotate(-90)'} />
  },
  speaker: (w) => <>
    <circle r={w / 2} className="wash" /><circle r={w * 0.14} />
    {range(8).map((i) => <circle key={i} r={0.8} cx={Math.cos((i * Math.PI) / 4) * w * 0.33} cy={Math.sin((i * Math.PI) / 4) * w * 0.33} />)}
  </>,
  display: (w, h) => <>
    <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={8} strokeDasharray="1 5" />
  </>,
  sensor: (w, h) => <>
    <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={3} className="wash" /><circle r={Math.min(w, h) * 0.2} className="fill" />
  </>,
  fan: (w) => <>
    <circle r={w / 2} className="solid" />
    <g>{range(5).map((i) => <path key={i} d={`M0 0Q${w * 0.2} ${-w * 0.18} ${w * 0.05} ${-w * 0.42}`} transform={`rotate(${i * 72})`} />)}<circle r={w * 0.08} className="wash" /></g>
  </>,
  led: (w) => <>
    <circle r={w * 0.3} className="wash" />
    {range(8).map((i) => <path key={i} d={`M0 ${-w * 0.4}v${-w * 0.12}`} transform={`rotate(${i * 45})`} />)}
  </>,
  port: (w, h) => <>
    <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={3} className="solid" />
    <path d={w >= h ? `M${-w / 2 + 6} 0h${w - 12}` : `M0 ${-h / 2 + 6}v${h - 12}`} />
  </>,
}

const shells: Record<string, ReactNode> = {
  smartwatch: <><path d="M116 82l8-54q2-10 12-10h48q10 0 12 10l8 54M116 238l8 54q2 10 12 10h48q10 0 12-10l8-54" /><rect x="90" y="78" width="140" height="164" rx="40" className="solid" /><rect x="99" y="87" width="122" height="146" rx="32" /><path d="M230 134h7v22h-7" /></>,
  smartphone: <><rect x="105" y="38" width="110" height="244" rx="19" className="solid" /><rect x="111" y="44" width="98" height="232" rx="14" /><path d="M148 54h24M215 96v30M105 90v16M105 114v16" /></>,
  laptop: <><rect x="58" y="48" width="204" height="128" rx="8" className="solid" /><rect x="66" y="56" width="188" height="112" rx="3" /><path d="M50 186h220v78q0 10-10 10H60q-10 0-10-10z" className="solid" /><path className="faint" d="M66 196h188M66 206h188M66 216h188M66 226h188" /><rect x="130" y="240" width="60" height="26" rx="4" className="faint" /></>,
  'desktop-pc': <><rect x="84" y="38" width="152" height="244" rx="7" className="solid" /><path d="M94 282v6h20v-6M206 282v6h20v-6" /><path className="faint" d="M212 52v216M220 52v216M204 52v216" /><circle cx="104" cy="58" r="5" /></>,
  'wifi-router': <><path d="M82 180 70 78M160 180V72M238 180l12-102" /><path d="M70 78l-3-14h6zM160 72l-3-14h6zM250 78l-3-14h6z" /><rect x="50" y="180" width="220" height="64" rx="14" className="solid" /><path d="M66 244v8h22v-8M232 244v8h22v-8" /></>,
  'smart-tv': <><rect x="34" y="62" width="252" height="156" rx="6" className="solid" /><rect x="41" y="69" width="238" height="142" rx="2" /><path d="M104 218l-12 30M216 218l12 30M80 248h26M214 248h26" /></>,
  'wireless-earbuds': <><path d="M72 118a34 34 0 1 1 57 25l-4 72a12 12 0 0 1-24 0l-2-63a34 34 0 0 1-27-34z" className="solid" /><path d="M248 118a34 34 0 1 0-57 25l4 72a12 12 0 0 0 24 0l2-63a34 34 0 0 0 27-34z" className="solid" /><path className="faint" d="M82 106q12-16 28-12M238 106q-12-16-28-12" /></>,
  'smart-bulb': <><path d="M124 184c-22-18-38-38-38-66a74 74 0 0 1 148 0c0 28-16 48-38 66l-6 34h-60z" className="solid" /><path d="M130 218l4 36h52l4-36M136 262h48M140 270h40M150 278h20" /><path className="faint" d="M104 104a56 56 0 0 1 30-36" /></>,
  'security-camera': <><rect x="62" y="96" width="176" height="90" rx="20" className="solid" /><circle cx="104" cy="140" r="33" /><circle cx="104" cy="140" r="16" /><path d="M150 186v28h40v-28M134 214h72l8 26h-88z" /><circle cx="218" cy="116" r="3" /></>,
  drone: <><path d="M134 132 70 70M186 132l64-62M134 188l-64 62M186 188l64 62" strokeWidth="5" className="faint" />{[[70, 70], [250, 70], [70, 250], [250, 250]].map(([x, y]) => <g key={`${x}${y}`}><circle cx={x} cy={y} r="46" strokeDasharray="3 6" /><path d={`M${x - 42} ${y - 6}q42 14 84 12`} /><circle cx={x} cy={y} r="6" /></g>)}<rect x="124" y="96" width="72" height="128" rx="26" className="solid" /></>,
  robot: <><path d="M100 246h120l10 44H90z" className="solid" /><path d="M136 246a24 24 0 0 1 48 0" className="solid" /><path d="M146 232 100 146l32-20 46 88zM110 118l88-46 14 28-84 48z" className="solid" /><circle cx="160" cy="224" r="22" className="solid" /><circle cx="116" cy="136" r="19" className="solid" /><circle cx="206" cy="86" r="15" className="solid" /><path d="M214 98l22 14M232 104l22-2v14M228 118l4 20 14 2" /></>,
  'iot-sensor': <><rect x="92" y="78" width="136" height="164" rx="26" className="solid" /><path className="faint" d="M134 104h52M134 112h52M134 120h52" /><circle cx="160" cy="180" r="24" /><path d="M150 180l7 7 13-14" /></>,
}

export function DeviceArt({ device, xray = 'off', active, onPick, className = '' }: {
  device: Device
  /** `hover` fades the case when an ancestor marked [data-xray] is hovered or focused. */
  xray?: 'off' | 'hover' | 'on'
  active?: string[]
  onPick?: (id: string) => void
  className?: string
}) {
  const interactive = (part: Part) => onPick && {
    role: 'button', tabIndex: 0, 'aria-label': part.name, 'aria-pressed': active?.includes(part.id),
    onClick: () => onPick(part.id),
    onKeyDown: (e: React.KeyboardEvent) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onPick(part.id) } },
  }
  return (
    <svg viewBox="0 0 320 320" className={`art ${s.device} ${className}`} data-xray-mode={xray} role={onPick ? 'group' : 'img'} aria-label={`${device.name}${onPick ? ', parts inside' : ''}`}>
      <g className={s.shell}>{shells[device.id]}</g>
      <g className={s.inside}>
        {device.parts.map((part) => (
          <g key={part.id} transform={`translate(${part.x} ${part.y})`} className={s.part} data-active={active?.includes(part.id)} data-dim={!!active?.length && !active.includes(part.id)} {...interactive(part)}>
            {onPick && part.kind !== 'display' && <rect className={s.hit} x={-Math.max(part.w, 24) / 2} y={-Math.max(part.h, 24) / 2} width={Math.max(part.w, 24)} height={Math.max(part.h, 24)} />}
            {shapes[part.kind](part.w, part.h)}
          </g>
        ))}
      </g>
    </svg>
  )
}
