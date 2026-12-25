export interface DesignSummary { id: string; title: string; question: string; summary: string; topics: string[] }
type Row = [id: string, title: string, question: string, summary: string, topics: string[]]
const rows: Row[] = [
  ['led-resistor', 'Drive an LED', 'Which resistor, and can the pin supply it?', 'Resistor, power and pin current for one LED, or a transistor when it is too much.', ['ohms-law', 'transistor-circuits']],
  ['voltage-divider', 'Calculate a voltage divider', 'Which two resistors make 3 volts out of 12?', 'Two standard values, the real output, and what the load does to it.', ['resistors-potentiometers', 'series-parallel']],
  ['transistor-switch', 'Design a transistor switch', 'How much base current is enough?', 'Base resistor, saturation, heat and a diode for coils.', ['transistor-circuits', 'component-datasheets']],
  ['sensor-interface', 'Connect a resistive sensor', 'Which second resistor gives the best reading?', 'A thermistor, a divider and a converter: how many steps is one degree?', ['sensor-integration', 'adc-dac']],
  ['bulk-capacitor', 'Select a capacitor', 'How much is needed to ride out a burst?', 'Size, voltage rating and what a ceramic part really has left.', ['capacitors-inductors', 'pcb-design']],
  ['low-pass-filter', 'Design a signal filter', 'How do you keep noise out of a measurement?', 'One resistor and one capacitor, and what they do to signal, noise and speed.', ['filters-resonance', 'adc-dac']],
  ['regulated-supply', 'Plan a regulated supply', 'Linear or switching?', 'Heat, efficiency and margin for both, and the values of a buck converter.', ['power-regulation', 'switching-converters']],
  ['trace-width', 'Size a circuit board trace', 'How wide must the copper be?', 'Width, resistance and voltage drop for a given current and warming.', ['pcb-design', 'pcb-fundamentals']],
]
export const designs: DesignSummary[] = rows.map(([id, title, question, summary, topics]) => ({ id, title, question, summary, topics }))
export const getDesignSummary = (id: string) => designs.find((x) => x.id === id)
export const designHref = (x: Pick<DesignSummary, 'id'>) => `/engineering/design/${x.id}`
