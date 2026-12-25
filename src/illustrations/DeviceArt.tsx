import type { ReactNode } from 'react'
import type { Part, PartKind, Plan } from '@/content'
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
  sink: (w, h) => <>
    <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={2} className="wash" />
    <path d={range(Math.max(3, Math.round(w / 7))).map((i, _, all) => `M${-w / 2 + ((i + 0.5) * w) / all.length} ${-h / 2 + 3}v${h - 6}`).join('')} />
  </>,
  stick: (w, h) => <>
    <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={1.5} className="wash" />
    {range(4).map((i) => (w >= h
      ? <rect key={i} x={-w / 2 + (w / 4) * i + w / 20} y={-h * 0.28} width={w / 6.5} height={h * 0.5} />
      : <rect key={i} x={-w * 0.28} y={-h / 2 + (h / 4) * i + h / 20} width={w * 0.5} height={h / 6.5} />))}
  </>,
  drive: (w, h) => <>
    <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={3} className="wash" />
    <path d={w >= h ? `M${-w / 2 + 5} 0h${w * 0.35}` : `M0 ${-h / 2 + 5}v${h * 0.35}`} /><circle cx={w >= h ? w / 2 - 7 : 0} cy={w >= h ? 0 : h / 2 - 7} r={2} className="fill" />
  </>,
  wheel: (w, h) => <>
    <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={Math.min(w, h) * 0.3} className="wash" />
    <path className="faint" d={w >= h ? range(5).map((i) => `M${-w / 2 + ((i + 1) * w) / 6} ${-h / 2 + 2}v${h - 4}`).join('') : range(5).map((i) => `M${-w / 2 + 2} ${-h / 2 + ((i + 1) * h) / 6}h${w - 4}`).join('')} />
  </>,
}

/** Outlines, by device id. Some devices have a second one for the back or for a board of their own. */
const shells: Record<string, ReactNode> = {
  'fitness-tracker': <><path d="M134 84 142 22q2-8 10-8h16q8 0 10 8l8 62M134 236l8 62q2 8 10 8h16q8 0 10-8l8-62" /><rect x="130" y="70" width="60" height="180" rx="30" className="solid" /><rect x="136" y="78" width="48" height="140" rx="24" /><circle cx="160" cy="234" r="5" className="faint" /></>,
  'smart-speaker': <><rect x="90" y="50" width="140" height="220" rx="50" className="solid" /><path d="M96 82q64 22 128 0" /><path className="faint" d="M104 104v132M118 108v140M132 111v146M146 112v148M160 113v148M174 112v148M188 111v146M202 108v140M216 104v132" strokeDasharray="1 5" /><path d="M146 66h8M166 66h8M170 62v8" /></>,
  'smart-plug': <><rect x="85" y="75" width="150" height="160" rx="26" className="solid" /><circle cx="160" cy="142" r="44" /><circle cx="143" cy="142" r="5" /><circle cx="177" cy="142" r="5" /><path d="M160 98v10M160 176v10" /><circle cx="160" cy="214" r="7" /><path className="faint" d="M85 110h10M225 110h10" /></>,
  'smart-lock': <><rect x="110" y="40" width="100" height="240" rx="20" className="solid" /><rect x="122" y="52" width="76" height="66" rx="10" />{[0, 1, 2].flatMap((i) => [0, 1, 2].map((j) => <circle key={`${i}${j}`} cx={138 + i * 22} cy={66 + j * 19} r="4" />))}<path d="M160 186h64q8 0 8 8t-8 8h-64" /><circle cx="160" cy="194" r="19" className="solid" /><rect x="152" y="250" width="16" height="18" rx="4" /></>,
  'smart-thermostat': <><circle cx="160" cy="160" r="90" className="solid" /><circle cx="160" cy="160" r="70" /><path d="M160 80v8M200 91l-4 7M229 120l-7 4M120 91l4 7M91 120l7 4M80 160h8M232 160h8" /><path className="faint" d="M112 212a70 70 0 0 0 96 0" strokeWidth="5" /></>,
  'smart-display': <><rect x="40" y="80" width="240" height="150" rx="14" className="solid" /><rect x="50" y="90" width="220" height="130" rx="6" /><path d="M96 230l-14 26h156l-14-26" /><circle cx="160" cy="85" r="2" /></>,
  'smart-home-hub': <><rect x="75" y="90" width="170" height="140" rx="30" className="solid" /><circle cx="160" cy="152" r="18" /><path d="M148 152a12 12 0 0 1 24 0M154 156a6 6 0 0 1 12 0" /><path className="faint" d="M90 230v7h18v-7M212 230v7h18v-7" /></>,
  'access-point': <><circle cx="160" cy="160" r="100" className="solid" /><circle cx="160" cy="160" r="84" className="faint" /><path d="M136 150a34 34 0 0 1 48 0M145 160a21 21 0 0 1 30 0M154 170a8 8 0 0 1 12 0" /><circle cx="160" cy="82" r="3" /></>,
  'network-switch': <><rect x="30" y="110" width="260" height="110" rx="8" className="solid" /><path d="M30 186h260" />{Array.from({ length: 8 }, (_, i) => <rect key={i} x={42 + i * 20} y="196" width="15" height="13" rx="1.5" />)}<rect x="212" y="196" width="18" height="13" rx="1.5" /><rect x="236" y="196" width="18" height="13" rx="1.5" /><circle cx="272" cy="203" r="3" /><path className="faint" d="M44 124h70M44 132h70M44 140h70" /></>,
  modem: <><rect x="100" y="60" width="120" height="200" rx="16" className="solid" /><path className="faint" d="M118 200h84M118 210h84M118 220h84M118 230h84" />{[0, 1, 2, 3].map((i) => <circle key={i} cx="122" cy={84 + i * 18} r="3" />)}<path d="M134 84h22M134 102h30M134 120h18M134 138h26M112 260v8h96v-8" /></>,
  firewall: <><rect x="40" y="90" width="240" height="150" rx="6" className="solid" /><path d="M40 206h240M28 214h12v18H28zM280 214h12v18h-12z" />{Array.from({ length: 8 }, (_, i) => <rect key={i} x={70 + i * 19} y="216" width="14" height="13" rx="1.5" />)}<path d="M240 222h24M240 228h16" /><path className="faint" d="M56 104h40M56 112h40M224 104h40M224 112h40" /></>,
  'enterprise-router': <><rect x="36" y="60" width="248" height="210" rx="6" className="solid" /><path d="M36 234h248M24 240h12v24H24zM284 240h12v24h-12z" />{Array.from({ length: 10 }, (_, i) => <rect key={i} x={54 + i * 18} y="244" width="13" height="15" rx="1.5" />)}<rect x="244" y="244" width="28" height="15" rx="2" /><path className="faint" d="M50 74h220M50 82h220" /></>,
  'streaming-box': <><rect x="80" y="100" width="160" height="120" rx="22" className="solid" /><path d="M148 150v20l18-10z" /><circle cx="226" cy="160" r="2.5" /><path className="faint" d="M96 112h128" /></>,
  'mobile-robot': <><circle cx="160" cy="160" r="110" className="solid" /><path d="M58 132a106 106 0 0 1 204 0" /><circle cx="160" cy="120" r="26" /><path d="M148 200h24M160 194v12" /><path className="faint" d="M100 238q60 26 120 0" /></>,
  'autonomous-robot': <><rect x="60" y="40" width="200" height="240" rx="24" className="solid" /><rect x="84" y="66" width="152" height="188" rx="12" className="faint" /><path d="M54 66h12v48H54zM254 66h12v48h-12zM54 206h12v48H54zM254 206h12v48h-12z" /><circle cx="160" cy="70" r="20" /></>,
  'electric-car': <><path d="M116 60q4-36 44-36t44 36l10 50v120l-8 44q-4 22-46 22t-46-22l-8-44V110z" className="solid" /><path d="M118 112q42-22 84 0l-6 30h-72zM122 226h76l6 22q-44 16-88 0z" /><path className="faint" d="M106 122v96M214 122v96M160 24v18" /><path d="M108 92l-12 8 10 6M212 92l12 8-10 6" /></>,
  'rack-server': <><rect x="60" y="20" width="200" height="280" rx="4" className="solid" /><path d="M60 58h200M48 24h12v30H48zM260 24h12v30h-12z" />{Array.from({ length: 8 }, (_, i) => <rect key={i} x={68 + i * 23.4} y="26" width="20" height="26" rx="1.5" />)}<path className="faint" d="M72 288h84M190 288h60" /></>,
  'storage-array': <><rect x="40" y="50" width="240" height="220" rx="6" className="solid" />{Array.from({ length: 12 }, (_, i) => <rect key={i} x={50 + i * 18.4} y="60" width="15" height="96" rx="1.5" />)}<path d="M40 166h240M160 166v104M28 60h12v30H28zM280 60h12v30h-12z" /></>,
  'data-centre-rack': <><rect x="90" y="20" width="140" height="280" rx="6" className="solid" /><path d="M100 30v260M220 30v260M96 300v6h16v-6M208 300v6h16v-6" /><path className="faint" d="M100 72h120M100 128h120M100 190h120M100 238h120" /></>,
  'single-board-computer': <><rect x="60" y="92" width="200" height="136" rx="10" className="solid" />{[[70, 102], [218, 102], [70, 218], [218, 218]].map(([x, y]) => <circle key={`${x}${y}`} cx={x} cy={y} r="4" />)}</>,
  plc: <><rect x="40" y="80" width="240" height="160" rx="8" className="solid" /><path d="M98 80v160M158 80v160M212 80v160" /><path className="faint" d="M28 156h12M280 156h12M28 164h12M280 164h12" />{[0, 1, 2, 3, 4].map((i) => <circle key={i} cx="128" cy={98 + i * 11} r="2.5" />)}{[166, 220].flatMap((x) => [0, 1, 2, 3].map((i) => <rect key={`${x}${i}`} x={x + i * 11} y="90" width="8" height="12" />))}</>,
  'smartwatch-back': <><path d="M116 82l8-54q2-10 12-10h48q10 0 12 10l8 54M116 238l8 54q2 10 12 10h48q10 0 12-10l8-54" /><rect x="90" y="78" width="140" height="164" rx="40" className="solid" /><circle cx="160" cy="160" r="52" /><circle cx="160" cy="160" r="44" strokeDasharray="1 5" /><circle cx="160" cy="160" r="26" className="wash" />{[0, 1, 2, 3].map((i) => <circle key={i} cx={160 + Math.cos(i * 1.571) * 14} cy={160 + Math.sin(i * 1.571) * 14} r="4" />)}<path d="M226 168v3M226 174v3M226 180v3M136 88h48M136 232h48" /></>,
  'smartphone-back': <><rect x="105" y="38" width="110" height="244" rx="19" className="solid" /><rect x="114" y="47" width="56" height="58" rx="14" /><circle cx="131" cy="64" r="11" /><circle cx="131" cy="64" r="5" /><circle cx="153" cy="88" r="11" /><circle cx="153" cy="88" r="5" /><circle cx="154" cy="62" r="4" className="wash" /><circle cx="131" cy="89" r="2" /><path className="faint" d="M105 122h110M105 262h110" /><circle cx="160" cy="180" r="30" strokeDasharray="2 6" className="faint" /><path d="M150 282h20" /></>,
  'laptop-board': <><rect x="30" y="72" width="260" height="146" rx="8" className="faint" /><path className="faint" d="M66 72v-6M254 72v-6" /></>,
  'laptop-side': <><path d="M40 176 78 60q2-6 9-6h150q7 0 6 6" className="faint" /><rect x="34" y="176" width="252" height="26" rx="7" className="solid" /><rect x="50" y="184" width="22" height="9" rx="4" /><rect x="84" y="184" width="22" height="9" rx="4" /><path d="M118 183h26l-3 11h-20z" /><circle cx="162" cy="189" r="5" /><path d="M200 183v12M207 183v12M214 183v12M221 183v12M228 183v12M235 183v12M242 183v12M249 183v12M256 183v12" /><path d="M56 202v5h22v-5M242 202v5h22v-5" /></>,
  'router-board': <><rect x="30" y="84" width="260" height="172" rx="10" className="faint" /></>,
  'wifi-router-back': <><path d="M82 150 70 48M160 150V42M238 150l12-102" /><rect x="50" y="150" width="220" height="80" rx="14" className="solid" /><circle cx="72" cy="196" r="7" /><circle cx="72" cy="196" r="2.5" /><rect x="88" y="184" width="24" height="22" rx="2" className="wash" />{[124, 152, 180, 208].map((x) => <rect key={x} x={x} y="184" width="24" height="22" rx="2" />)}<rect x="240" y="188" width="14" height="14" rx="2" /><circle cx="247" cy="168" r="2.5" /><path className="faint" d="M66 162h150M66 168h150" /></>,
  'smart-tv-back': <><rect x="34" y="62" width="252" height="156" rx="6" className="solid" /><rect x="70" y="108" width="180" height="104" rx="6" /><path className="faint" d="M86 122h50M86 130h50M86 138h50M184 122h50M184 130h50M184 138h50" />{[[138, 140], [182, 140], [138, 184], [182, 184]].map(([x, y]) => <circle key={`${x}${y}`} cx={x} cy={y} r="4" />)}<rect x="222" y="150" width="20" height="10" /><rect x="222" y="166" width="20" height="10" /><rect x="222" y="182" width="20" height="10" /><rect x="198" y="196" width="14" height="12" /><path d="M80 196h20v10H80zM104 218l-12 30M216 218l12 30M80 248h26M214 248h26" /></>,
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

/** The outline alone, for drawings that add their own marks. */
export const Shell = ({ id }: { id: string }) => <g className="art">{shells[id]}</g>
export const hasShell = (id: string) => id in shells

export function DeviceArt({ device, xray = 'off', active, onPick, className = '' }: {
  device: Plan
  /** `hover` fades the case when an ancestor marked [data-xray] is hovered or focused. `bare` leaves it out. */
  xray?: 'off' | 'hover' | 'on' | 'bare'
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
