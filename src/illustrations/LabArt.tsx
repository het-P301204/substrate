import type { ReactNode } from 'react'
import { domain, getLab, type LabId } from '@/content'
import { GateShape } from './Gate'

const samples = [0, 1, 2, 3, 4, 5, 6, 7, 8].map((i) => ({ x: 24 + i * 34, y: 90 - Math.sin(i * 0.98) * 52 }))

const art: Record<LabId, ReactNode> = {
  logic: <><path className="tone flow" d="M10 60h94M10 120h60V84h34" /><g transform="translate(134 72) scale(1.2)" className="tone"><GateShape type="XOR" /></g><path className="tone flow" d="M170 72h72" /><circle cx="264" cy="72" r="21" className="wash tone" /><circle cx="264" cy="72" r="10" className="fill" /><path className="faint" d="M10 150h300" /></>,
  circuit: <><path className="tone flow" d="M50 74V34h60M190 34h90v40M280 118v40H50v-46" /><path d="M110 34l7-12 13 24 13-24 13 24 13-24 13 24 8-12" /><path d="M30 78h40M38 90h24M30 102h40M38 112h24" /><circle cx="280" cy="96" r="22" className="wash tone" /><path d="M269 88h22l-11 17zM269 105h22" className="tone" /><circle cx="280" cy="96" r="34" className="tone breathe" /></>,
  signal: <><path className="faint" d="M14 90h296M14 30v126" /><path className="tone" d={`M${Array.from({ length: 73 }, (_, i) => `${24 + i * 3.8} ${(90 - Math.sin((i * 3.8 * 0.98) / 34) * 52).toFixed(1)}`).join('L')}`} />{samples.map((p) => <g key={p.x}><path className="faint" d={`M${p.x} 90V${p.y}`} /><circle cx={p.x} cy={p.y} r="5" className="fill" /></g>)}</>,
  cpu: <><rect x="20" y="24" width="86" height="50" rx="5" className="wash tone" /><rect x="20" y="108" width="86" height="50" rx="5" /><rect x="134" y="66" width="70" height="52" rx="5" /><rect x="232" y="24" width="74" height="134" rx="5" className="wash" />{[0, 1, 2, 3, 4, 5].map((i) => <path key={i} className={i === 2 ? 'tone' : 'faint'} strokeWidth={i === 2 ? 5 : 2} d={`M244 ${42 + i * 20}h50`} />)}<path className="tone flow" d="M106 42h126M232 140H106M63 108V74M106 122h28" /></>,
  packet: <>{[0, 1, 2, 3].map((i) => <rect key={i} x={40 + i * 24} y={22 + i * 18} width={240 - i * 48} height={136 - i * 36} rx={9 - i} className={i === 3 ? 'wash tone' : i % 2 ? 'faint' : ''} />)}<path className="tone" d="M132 88h56M132 98h36" /><path className="tone flow" d="M0 90h40M280 90h40" /></>,
  motherboard: <><rect x="50" y="14" width="220" height="152" rx="6" className="solid" /><rect x="92" y="36" width="56" height="56" rx="3" className="wash tone" /><rect x="106" y="50" width="28" height="28" />{[0, 1, 2, 3].map((i) => <rect key={i} x={174 + i * 13} y="30" width="7" height="72" className={i % 2 ? 'wash' : ''} />)}<rect x="72" y="118" width="110" height="9" /><rect x="72" y="140" width="110" height="9" /><rect x="206" y="116" width="40" height="34" rx="3" className="wash" /><path className="tone flow" d="M148 64h26M120 92v26M148 84h44v32" /><rect x="40" y="32" width="20" height="58" className="solid" /></>,
}

export function LabArt({ id }: { id: LabId }) {
  return <svg viewBox="0 0 320 180" className="art" data-tone={domain(getLab(id)!.domain).stratum} aria-hidden style={{ width: '100%', height: 'auto' }}>{art[id]}</svg>
}
