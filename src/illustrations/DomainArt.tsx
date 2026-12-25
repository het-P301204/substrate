import type { ReactNode } from 'react'
import { domain, type ArtId, type DomainId } from '@/content'
import { GateShape } from './Gate'
import s from './art.module.css'

const range = (n: number) => Array.from({ length: n }, (_, i) => i)
/** Stable pseudo-random values, so a drawing looks the same on every render. */
const noise = (i: number) => { const x = Math.sin(i * 127.1 + 11.7) * 43758.5453; return x - Math.floor(x) }
const wave = (x0: number, x1: number, y: number, amp: number, length: number) =>
  `M${range(Math.floor((x1 - x0) / 4) + 1).map((i) => `${x0 + i * 4} ${(y - Math.sin((i * 4 * Math.PI * 2) / length) * amp).toFixed(1)}`).join('L')}`

const net = [[60, 70], [150, 40], [130, 150], [220, 110], [90, 225], [230, 215], [310, 60], [330, 165]]
const netLinks = [[0, 1], [0, 2], [1, 3], [2, 3], [2, 4], [4, 5], [3, 5], [3, 6], [6, 7], [5, 7], [1, 6]]
const layers = [[70, [70, 140, 210]], [170, [45, 105, 165, 235]], [270, [70, 140, 210]], [345, [140]]] as [number, number[]][]

const drawings: Record<ArtId, ReactNode> = {
  physics: <>
    {[-105, -62, -28, 28, 62, 105].map((b) => <path key={b} className={Math.abs(b) < 40 ? 'tone flow' : 'tone faint'} d={`M118 140C160 ${140 + b * 1.35} 240 ${140 + b * 1.35} 282 140`} />)}
    <path className="tone flow" d="M118 140h164" />
    {range(8).map((i) => <path key={i} className="tone faint" d="M22 0h34" transform={`translate(100 140) rotate(${112 + i * 19.5})`} />)}
    {range(8).map((i) => <path key={i} className="tone faint" d="M22 0h34" transform={`translate(300 140) rotate(${-68 + i * 19.5})`} />)}
    <circle cx="100" cy="140" r="19" className="wash tone" /><path d="M92 140h16M100 132v16" />
    <circle cx="300" cy="140" r="19" className="solid" /><path d="M292 140h16" />
  </>,
  electricity: <>
    <path className="tone flow" d="M70 118V60h74M216 60h114v66M330 166v58H70v-68" />
    <path d="M144 60l6-12 12 24 12-24 12 24 12-24 12 24 6-12" />
    <path d="M48 118h44M56 130h28M48 143h44M56 156h28" />
    <path d="M306 126h48M306 166h48" className="faint" /><path d="M308 138h44M308 150h44" /><path d="M330 126v12M330 150v16" />
    <circle cx="200" cy="224" r="21" className="solid" /><path className="tone" d="M186 224q7-12 14 0t14 0" />
  </>,
  semiconductors: <>
    {range(5).map((r) => range(8).map((c) => {
      const x = 48 + c * 43 + (r % 2) * 10, y = 44 + r * 48
      const odd = r === 2 && c === 4
      return <g key={`${r}-${c}`}>
        {c < 7 && <path className="faint" d={`M${x + 9} ${y - 3}h25M${x + 9} ${y + 3}h25`} />}
        {r < 4 && <path className="faint" d={`M${x} ${y + 9}l${r % 2 ? -10 : 10} 30`} />}
        <circle cx={x} cy={y} r={odd ? 13 : 8} className={odd ? 'fill' : 'solid'} />
      </g>
    }))}
    <path className="tone flow" d="M230 140C262 108 292 170 330 118S372 92 388 84" /><circle cx="230" cy="140" r="24" className="tone breathe" />
  </>,
  'digital-logic': <>
    <path className="tone flow" d="M30 70h110M30 210h40V94h70M70 210h70" /><path d="M96 70v116h44" className="faint" /><circle cx="96" cy="70" r="3" className="fill" /><circle cx="70" cy="210" r="3" className="fill" />
    <g transform="translate(170 82)" className="tone"><GateShape type="XOR" /></g>
    <g transform="translate(170 198)" className="tone"><GateShape type="AND" /></g>
    <path className="tone flow" d="M200 82h58M194 198h30v-92h34" />
    <g transform="translate(288 94)" className="tone"><GateShape type="NAND" /></g>
    <path className="tone flow" d="M322 94h54" />
  </>,
  'computer-architecture': <>
    <rect x="80" y="20" width="240" height="240" rx="6" className="solid" /><rect x="70" y="10" width="260" height="260" rx="6" strokeDasharray="3 8" strokeWidth="6" strokeLinecap="butt" className="faint" />
    {range(4).map((i) => <g key={i} transform={`translate(${96 + (i % 2) * 58} ${36 + Math.floor(i / 2) * 58})`}><rect width="50" height="50" className="wash tone" /><path className="faint" d="M8 14h34M8 24h34M8 34h20" /><rect x="32" y="32" width="10" height="10" className="fill breathe" style={{ animationDelay: `${i * 0.45}s` }} /></g>)}
    <rect x="216" y="36" width="88" height="108" />{range(6).map((i) => <path key={i} className="faint" d={`M224 ${50 + i * 16}h72`} />)}
    <rect x="96" y="156" width="94" height="88" className="wash" />{range(24).map((i) => <rect key={i} x={102 + (i % 6) * 14.5} y={163 + Math.floor(i / 6) * 19} width="9" height="13" className="faint" />)}
    <rect x="200" y="156" width="104" height="38" /><rect x="200" y="204" width="104" height="40" /><path className="tone flow" d="M212 175h80M212 224h80" />
  </>,
  programming: <>
    {[70, 120, 96, 60, 112, 84, 44].map((w, i) => <path key={i} strokeWidth="5" className={i % 3 === 1 ? 'tone' : 'faint'} d={`M${40 + (i > 0 && i < 6 ? 18 : 0)} ${50 + i * 30}h${w}`} />)}
    <path className="tone flow" d="M190 140h50" /><path className="tone" d="M232 132l9 8-9 8" />
    <g>{range(48).map((i) => { const on = noise(i) > 0.52; return <rect key={i} x={262 + (i % 6) * 18} y={48 + Math.floor(i / 6) * 24} width="11" height="15" rx="1" className={on ? 'fill' : 'faint'} /> })}</g>
  </>,
  embedded: <>
    <rect x="130" y="70" width="140" height="140" rx="6" className="wash tone" /><circle cx="146" cy="86" r="4" /><rect x="166" y="106" width="68" height="68" rx="2" />
    {range(6).map((i) => <g key={i}><path d={`M130 ${88 + i * 21}h-24M270 ${88 + i * 21}h24M${148 + i * 21} 70V46M${148 + i * 21} 210v24`} /></g>)}
    <path className="tone flow" d="M294 109h22V79h20v30h20V79h20v30h14" /><path className="tone flow" d="M106 151H48" /><circle cx="34" cy="151" r="13" className="wash tone" /><path className="faint" d="M182 126h36M182 140h36M182 154h20" />
  </>,
  'operating-systems': <>
    {range(4).map((r) => <g key={r}><path className="faint" d={`M50 ${62 + r * 52}h310`} /><circle cx="36" cy={62 + r * 52} r="5" />
      {range(5).map((c) => { const x = 54 + c * 62 + noise(r * 7 + c) * 14, w = 22 + noise(r * 3 + c * 5) * 26; const lit = (r + c) % 4 === 0; return <rect key={c} x={x} y={48 + r * 52} width={w} height="28" rx="3" className={lit ? 'fill' : (r * 2 + c) % 3 ? 'solid' : 'wash tone'} /> })}</g>)}
    <path className="tone" d="M206 28v220" strokeDasharray="4 5" /><path d="M200 22h12l-6 9z" className="fill" />
  </>,
  networking: <>
    {netLinks.map(([a, b], i) => <path key={i} className={[0, 2, 7, 8].includes(i) ? 'tone flow' : 'faint'} d={`M${net[a]}L${net[b]}`} />)}
    {net.map(([x, y], i) => <g key={i}><circle cx={x} cy={y} r={i === 0 || i === 7 ? 15 : 10} className={i === 0 || i === 7 ? 'wash tone' : 'solid'} />{(i === 0 || i === 7) && <circle cx={x} cy={y} r="5" className="fill" />}</g>)}
  </>,
  wireless: <>
    {range(4).map((i) => <circle key={i} cx="110" cy="140" r="118" className="tone ripple" style={{ animationDelay: `${i * -0.75}s` }} />)}
    <path d="M110 140v96M88 236h44M110 140l-12 30M110 140l12 30" /><circle cx="110" cy="136" r="7" className="fill" />
    <path className="tone" d={wave(196, 316, 140, 24, 30)} /><rect x="330" y="96" width="46" height="88" rx="8" className="solid" /><path d="M346 174h14" />
  </>,
  'data-centres': <>
    {range(3).map((r) => <g key={r} transform={`translate(${60 + r * 98} ${30 + r * 6})`}>
      <path d="M0 14 26 0h64v206l-26 14H0z" className="solid" /><path d="M0 14h64v206M64 14 90 0" />
      {range(9).map((i) => <g key={i}><path className="faint" d={`M6 ${28 + i * 21}h52v14H6z`} /><circle cx="51" cy={35 + i * 21} r="2.2" className={`fill ${(i + r) % 3 ? '' : 'breathe'}`} style={{ animationDelay: `${(i * 0.37 + r * 0.6) % 2.4}s` }} /></g>)}
    </g>)}
  </>,
  security: <>
    {[112, 84, 56].map((r, i) => <circle key={r} cx="200" cy="140" r={r} className={i === 1 ? 'tone' : 'faint'} strokeDasharray={['50 14', '130 24', '8 6'][i]} />)}
    <rect x="166" y="106" width="68" height="68" rx="5" className="wash tone" />{range(4).map((i) => <path key={i} className="faint" d={`M${178 + i * 15} 106V94M${178 + i * 15} 174v12M166 ${118 + i * 15}h-12M234 ${118 + i * 15}h12`} />)}
    <circle cx="200" cy="133" r="9" /><path d="M196 141l-4 18h16l-4-18" /><path className="tone flow" d="M30 140h56M370 140h-56" /><path className="tone" d="M88 130v20M312 130v20" />
  </>,
  'smart-devices': <>
    {[0, 1, 2, 3, 4].map((i) => <g key={i} transform={`translate(200 ${216 - i * 38})`}><path d="M-104 0-12-42q12-5 24 0l92 42q8 4 0 8L12 50q-12 5-24 0l-92-42q-8-4 0-8z" className={i === 2 ? 'wash tone' : 'solid'} />{i === 2 && <path className="tone flow" d="M-50 4 0-19l50 23L0 27z" />}{i === 1 && <path className="faint" d="M-40 4 0-14 40 4 0 22z" />}</g>)}
  </>,
  iot: <>
    <path d="M160 88a30 30 0 0 1 56-22 26 26 0 0 1 38 30 22 22 0 0 1-6 42H156a25 25 0 0 1 4-50z" className="wash tone" />
    {[60, 130, 200, 270, 340].map((x, i) => <g key={x}><path className="tone flow" d={`M${x} 212Q${x} 172 ${176 + i * 12} 140`} style={{ animationDelay: `${i * -0.3}s` }} /><rect x={x - 17} y="212" width="34" height="34" rx="8" className="solid" /><circle cx={x} cy="229" r="4" className="fill breathe" style={{ animationDelay: `${i * 0.5}s` }} /></g>)}
  </>,
  robotics: <>
    <path d="M90 250h110l-14-40h-82z" className="solid" /><path d="M136 200 108 116l34-14 30 88zM128 92l110-44 13 30-106 46z" className="solid" />
    <circle cx="152" cy="200" r="21" className="wash tone" /><circle cx="126" cy="106" r="17" className="wash tone" /><circle cx="246" cy="62" r="13" className="wash tone" />
    <path d="M256 72l26 14M276 74l26-4v16M272 90l4 24 16 2" /><path className="tone flow" d="M322 90a150 150 0 0 1-90 140" /><path className="tone" d="M242 218l-11 12 16 4" /><path className="faint" d="M152 200h110M152 200l70-90" strokeDasharray="3 6" />
  </>,
  'ai-systems': <>
    {layers.slice(0, -1).map(([x, ys], l) => ys.map((y) => layers[l + 1][1].map((y2) => { const lit = noise(y * 3 + y2 + l * 17) > 0.72; return <path key={`${l}-${y}-${y2}`} className={lit ? 'tone flow' : 'faint'} strokeWidth={lit ? 1.6 : 0.8} d={`M${x} ${y}L${layers[l + 1][0]} ${y2}`} /> })))}
    {layers.map(([x, ys]) => ys.map((y, i) => <circle key={`${x}${y}`} cx={x} cy={y} r={x === 345 ? 17 : 11} className={x === 345 || i === 1 ? 'wash tone' : 'solid'} />))}
    <path className="tone" d="M338 140l5 5 9-10" />
  </>,
}

/** A domain shows its own drawing unless another is named. */
export function DomainArt({ id, art, className = '' }: { id: DomainId; art?: ArtId; className?: string }) {
  return (
    <svg viewBox="0 0 400 280" className={`art ${s.domain} ${className}`} data-tone={domain(id).stratum} aria-hidden>
      {drawings[art ?? domain(id).art]}
    </svg>
  )
}
