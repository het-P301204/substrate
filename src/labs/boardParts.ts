export interface BoardPart {
  id: string
  name: string
  role: string
  talksTo: string[]
  why: string
  /** Centre x, z and size on a 10 x 8 board. */
  at: [number, number]
}

export const boardParts: BoardPart[] = [
  { id: 'cpu', name: 'Processor socket', role: 'Holds the processor and joins its contacts to the board.', talksTo: ['ram', 'gpu', 'chipset', 'vrm', 'ssd'], why: 'Near the centre, because almost everything needs a short path to it.', at: [-0.7, -1.4] },
  { id: 'ram', name: 'Memory slots', role: 'Hold memory modules, the processor’s fast working space.', talksTo: ['cpu'], why: 'Right beside the processor. At these speeds, even a few extra centimetres of copper matter.', at: [2.1, -1.4] },
  { id: 'vrm', name: 'Voltage regulators', role: 'Convert the supply’s 12 volts into the low, steady voltage the processor needs.', talksTo: ['cpu', 'power'], why: 'Wrapped around the socket. Current is very high at low voltage, so the path must be short and wide.', at: [-2.7, -1.6] },
  { id: 'gpu', name: 'Expansion slot', role: 'Connects a graphics card, or another fast device, over many parallel lanes.', talksTo: ['cpu'], why: 'The slot closest to the processor usually gets the most direct lanes.', at: [-0.8, 1.35] },
  { id: 'ssd', name: 'Solid-state drive', role: 'Keeps the operating system and files when the power is off.', talksTo: ['cpu'], why: 'Modern drives sit flat on the board and often have their own direct lanes to the processor.', at: [-0.7, 0.45] },
  { id: 'chipset', name: 'Chipset', role: 'Gathers slower connections and passes them to the processor over one shared link.', talksTo: ['cpu', 'io', 'sata'], why: 'Further away, because what it handles is less urgent.', at: [2.3, 1.75] },
  { id: 'io', name: 'Rear connections', role: 'USB, display, network and audio: the board’s contact with the outside world.', talksTo: ['chipset'], why: 'On the edge, so that the ports reach through the back of the case.', at: [-4.35, -1.7] },
  { id: 'power', name: 'Main power connector', role: 'Brings in several DC voltages from the power supply.', talksTo: ['vrm'], why: 'On the edge, to keep thick cables out of the airflow.', at: [4.45, -0.9] },
  { id: 'sata', name: 'Drive connectors', role: 'Attach larger, slower storage drives by cable.', talksTo: ['chipset'], why: 'On the edge nearest the drive bays.', at: [4.4, 1.9] },
  { id: 'battery', name: 'Coin cell', role: 'Keeps the clock running when the computer is unplugged.', talksTo: ['chipset'], why: 'Placed wherever there is room. It uses very little power and has no hurry.', at: [0.9, 2.9] },
]
