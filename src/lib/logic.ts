export type GateType = 'NOT' | 'AND' | 'OR' | 'NAND' | 'NOR' | 'XOR' | 'XNOR'

export const gateRules: Record<GateType, { rule: string; eval: (inputs: boolean[]) => boolean }> = {
  NOT: { rule: 'On when its input is off.', eval: ([a]) => !a },
  AND: { rule: 'On only when both inputs are on.', eval: (i) => i.every(Boolean) },
  OR: { rule: 'On when at least one input is on.', eval: (i) => i.some(Boolean) },
  NAND: { rule: 'Off only when both inputs are on. Any other gate can be built from these.', eval: (i) => !i.every(Boolean) },
  NOR: { rule: 'On only when both inputs are off.', eval: (i) => !i.some(Boolean) },
  XOR: { rule: 'On when the inputs differ.', eval: (i) => i.filter(Boolean).length % 2 === 1 },
  XNOR: { rule: 'On when the inputs match.', eval: (i) => i.filter(Boolean).length % 2 === 0 },
}

export interface LogicCircuit {
  id: string
  name: string
  blurb: string
  inputs: { id: string; label: string; y: number }[]
  /** Listed so that every gate comes after the ones feeding it. */
  gates: { id: string; type: GateType; x: number; y: number; in: string[] }[]
  outputs: { id: string; label: string; y: number }[]
}

const single = (type: GateType): LogicCircuit => ({
  id: type,
  name: type,
  blurb: gateRules[type].rule,
  inputs: type === 'NOT' ? [{ id: 'a', label: 'A', y: 170 }] : [{ id: 'a', label: 'A', y: 110 }, { id: 'b', label: 'B', y: 230 }],
  gates: [{ id: 'g', type, x: 330, y: 170, in: type === 'NOT' ? ['a'] : ['a', 'b'] }],
  outputs: [{ id: 'g', label: 'Out', y: 170 }],
})

export const gateCircuits = (Object.keys(gateRules) as GateType[]).map(single)

export const builtCircuits: LogicCircuit[] = [
  {
    id: 'half-adder', name: 'Half adder', blurb: 'Adds two bits. XOR gives the sum digit, AND gives the carry.',
    inputs: [{ id: 'a', label: 'A', y: 90 }, { id: 'b', label: 'B', y: 250 }],
    gates: [{ id: 'sum', type: 'XOR', x: 360, y: 100, in: ['a', 'b'] }, { id: 'carry', type: 'AND', x: 360, y: 240, in: ['a', 'b'] }],
    outputs: [{ id: 'sum', label: 'Sum', y: 100 }, { id: 'carry', label: 'Carry', y: 240 }],
  },
  {
    id: 'full-adder', name: 'Full adder', blurb: 'Adds two bits and the carry from the column before. Chain these to add numbers of any size.',
    inputs: [{ id: 'a', label: 'A', y: 60 }, { id: 'b', label: 'B', y: 150 }, { id: 'c', label: 'Carry in', y: 280 }],
    gates: [
      { id: 'x1', type: 'XOR', x: 210, y: 80, in: ['a', 'b'] },
      { id: 'sum', type: 'XOR', x: 400, y: 80, in: ['x1', 'c'] },
      { id: 'a1', type: 'AND', x: 330, y: 185, in: ['x1', 'c'] },
      { id: 'a2', type: 'AND', x: 330, y: 280, in: ['a', 'b'] },
      { id: 'carry', type: 'OR', x: 460, y: 232, in: ['a1', 'a2'] },
    ],
    outputs: [{ id: 'sum', label: 'Sum', y: 80 }, { id: 'carry', label: 'Carry', y: 232 }],
  },
  {
    id: 'multiplexer', name: 'Multiplexer', blurb: 'Select chooses which input reaches the output. Off passes A, on passes B.',
    inputs: [{ id: 'a', label: 'A', y: 60 }, { id: 'b', label: 'B', y: 190 }, { id: 's', label: 'Select', y: 285 }],
    gates: [
      { id: 'n', type: 'NOT', x: 210, y: 130, in: ['s'] },
      { id: 'pa', type: 'AND', x: 330, y: 90, in: ['a', 'n'] },
      { id: 'pb', type: 'AND', x: 330, y: 240, in: ['b', 's'] },
      { id: 'o', type: 'OR', x: 460, y: 165, in: ['pa', 'pb'] },
    ],
    outputs: [{ id: 'o', label: 'Out', y: 165 }],
  },
]

export type Signals = Record<string, boolean>

export function evaluate(circuit: LogicCircuit, inputs: Signals): Signals {
  const signals: Signals = {}
  for (const input of circuit.inputs) signals[input.id] = Boolean(inputs[input.id])
  for (const gate of circuit.gates) signals[gate.id] = gateRules[gate.type].eval(gate.in.map((id) => signals[id]))
  return signals
}

export function truthTable(circuit: LogicCircuit) {
  const count = circuit.inputs.length
  return Array.from({ length: 2 ** count }, (_, row) => {
    const inputs = Object.fromEntries(circuit.inputs.map((input, i) => [input.id, Boolean((row >> (count - 1 - i)) & 1)]))
    return { inputs, signals: evaluate(circuit, inputs) }
  })
}
