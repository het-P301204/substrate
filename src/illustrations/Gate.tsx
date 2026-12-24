import type { GateType } from '@/lib/logic'

const and = 'M-30-24H0A24 24 0 0 1 0 24H-30Z'
const or = 'M-30-24Q-14 0-30 24H-8Q20 22 30 0 20-22-8-24Z'

export const gateOutput: Record<GateType, number> = { AND: 24, OR: 30, XOR: 30, NOT: 28, NAND: 34, NOR: 40, XNOR: 40 }

/** Standard gate symbols, centred on 0,0. Inputs meet at x = -30, y = ±12 (0 for NOT). */
export function GateShape({ type }: { type: GateType }) {
  const inverted = type === 'NAND' || type === 'NOR' || type === 'XNOR' || type === 'NOT'
  const body = type === 'NOT' ? 'M-22-20 18 0-22 20Z' : type === 'AND' || type === 'NAND' ? and : or
  return <>
    <path d={body} className="wash" />
    {(type === 'XOR' || type === 'XNOR') && <path d="M-38-24Q-22 0-38 24" />}
    {inverted && <circle cx={gateOutput[type] - 5} r={5} className="solid" />}
  </>
}
