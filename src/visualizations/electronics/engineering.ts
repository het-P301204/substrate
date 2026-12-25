import { si } from '@/lib/units'
import { define } from '../types'
import { amplifier, buckAt, chargeCurve, decibels, filter, makeBoard, makeChip, MINUTES, PERIOD, type Amp, type AmpKind, type BoardFault, type Buck, type Charging, type ChipFault, type Filter, type FilterKind, type Work } from './engineering-models'
import { AmpScene, BuckScene, ChargeScene, FilterScene, LayerScene } from './engineering-scenes'

const percent = (n: number) => `${(n * 100).toFixed(n < 0.1 ? 1 : 0)}%`
export const filterResponse = define<Filter>({
  id: 'filter-response', size: [870, 390], Scene: FilterScene, calm: true,
  look: 'A filter made of two or three parts. On the left, how much of each frequency gets through. On the right, the circuit, and one frequency before and after it.',
  together: 'A resistor treats all frequencies alike. A capacitor lets fast changes through more easily, a coil slow ones. Joined as a divider, their share depends on the frequency.',
  change: ['Move the frequency, and watch the lower wave shrink and shift.', 'Make resistor or capacitor larger, and the whole curve moves to lower frequencies.', 'In the band-pass, a smaller resistor makes the peak narrower.'],
  limits: 'Ideal parts, a source without resistance and nothing connected to the output. Real coils have resistance, and real capacitors some inductance.',
  parameters: [
    { key: 'kind', name: 'Kind', type: 'choice', value: 'low', options: [['low', 'Low-pass'], ['high', 'High-pass'], ['band', 'Band-pass']] }, { key: 'freq', name: 'Frequency', type: 'range', value: 3, min: 1, max: 6, step: 0.02, show: (v) => si(10 ** v, 'Hz') },
    { key: 'r', name: 'Resistor', type: 'range', value: 3, min: 1, max: 5, step: 0.05, show: (v) => si(10 ** v, 'Ω') }, { key: 'c', name: 'Capacitor', type: 'range', value: -7, min: -9, max: -5, step: 0.05, show: (v) => si(10 ** v, 'F') }, { key: 'l', name: 'Coil', type: 'range', value: -2, min: -4, max: -1, step: 0.05, show: (v) => si(10 ** v, 'H'), when: (p) => p.kind === 'band' },
  ],
  model: { kind: 'still', state: (p) => filter(p.kind as FilterKind, 10 ** (p.freq as number), 10 ** (p.r as number), 10 ** (p.c as number), 10 ** (p.l as number)) },
  readings: (x) => [[x.kind === 'band' ? 'Centre' : 'Corner', si(x.corner, 'Hz')], ['Gets through', percent(x.gain)], ['In decibels', `${decibels(x.gain).toFixed(1)} dB`], ['Shift', `${((x.phase * 180) / Math.PI).toFixed(0)}°`], ...(x.kind === 'band' ? [['Quality Q', String(Number(x.quality.toPrecision(2)))] as [string, string]] : [])],
  says: (x) => { const near = Math.abs(Math.log10(x.hertz / x.corner)) < 0.06; return x.kind === 'band' ? (near ? 'Resonance: coil and capacitor cancel each other, and only the resistor is left.' : `Away from ${si(x.corner, 'Hz')}, either the coil or the capacitor stands in the way.`) : near ? 'This is the corner: half of the power gets through, and 71% of the voltage.' : (x.hertz < x.corner) === (x.kind === 'low') ? 'This frequency gets through almost untouched.' : 'This frequency is held back. Ten times further away, only a tenth of it is left.' },
  legend: [{ tone: 'mint', mark: 'line', text: 'What gets through' }, { tone: 'plain', mark: 'dash', text: 'Before the filter' }, { tone: 'cyan', mark: 'line', text: 'After the filter' }],
  components: [
    { id: 'curve', name: 'Frequency response', purpose: 'Shows every frequency at once.', how: 'Both axes count in ratios: each step to the right is ten times the frequency, and 20 dB less is a tenth of the voltage. Engineers call this a Bode plot.', term: 'cutoff', topic: 'filters-resonance', now: (x) => `${decibels(x.gain).toFixed(1)} dB at ${si(x.hertz, 'Hz')}` },
    { id: 'circuit', name: 'Circuit', purpose: 'A voltage divider with a mind of its own.', how: 'The output lies across the lower part. In a low-pass this is the capacitor, which short-circuits fast changes to ground.', term: 'capacitor', topic: 'capacitors-inductors' },
    { id: 'waves', name: 'Before and after', purpose: 'One single frequency, as an oscilloscope would show it.', how: 'The shape stays a sine. Only its size and its position in time change.', topic: 'multimeters-oscilloscopes', now: (x) => `${percent(x.gain)} of the size` },
  ],
  steps: [
    { title: 'Slow passes, fast does not', text: 'With 1 kΩ and 100 nF the corner lies at 1.6 kHz. At 1 kHz most of the signal is still there.', technical: 'f = 1 ÷ (2πRC) = 1.59 kHz. At 1 kHz the share is 1 ÷ √(1 + 0.63²) = 85%.', offer: ['freq'] },
    { title: 'Noise is held back', text: 'At 100 kHz only one or two percent are left. This is how a sensor signal is cleaned.', set: { freq: 5 }, lit: ['waves', 'curve'], offer: ['freq', 'r'] },
    { title: 'Swap the two parts', text: 'Now fast changes pass and slow ones do not. This removes a steady voltage from a sound signal.', set: { kind: 'high', freq: 2 }, lit: ['circuit', 'curve'], offer: ['freq'] },
    { title: 'Add a coil', text: 'Coil and capacitor swing together at one frequency. Everything else is held back. This is how an old radio finds one station.', technical: 'f₀ = 1 ÷ (2π√(LC)). The quality Q = √(L ÷ C) ÷ R says how narrow the peak is.', set: { kind: 'band', freq: 3.7, r: 2 }, offer: ['freq', 'r', 'l'] },
  ],
})

export const opAmpGain = define<Amp>({
  id: 'op-amp-gain', size: [870, 380], Scene: AmpScene,
  look: 'An operational amplifier with its resistors, and a chart of what goes in and what comes out. Everything swings around 2.5 volts, the middle of the supply.',
  together: 'The amplifier raises or lowers its output until both inputs are equal. A part of the output is fed back through two resistors, and their ratio decides how far it has to go.',
  change: ['Change the ratio of the resistors, and the output grows with it.', 'Make the signal too large, and its tops are cut off: there is no more voltage to give.', 'Choose the comparator: without feedback to the minus input, it knows only high and low.'],
  limits: 'An ideal amplifier that reaches both ends of its supply. Offset, speed and the current it can deliver are left out. The comparator has a little hysteresis of 0.2 volts.',
  parameters: [
    { key: 'kind', name: 'Circuit', type: 'choice', value: 'plus', options: [['plus', 'Non-inverting'], ['minus', 'Inverting'], ['compare', 'Comparator']] }, { key: 'ratio', name: 'R₂ ÷ R₁', type: 'range', value: 4, min: 0, max: 50, step: 1, show: (v) => String(v), when: (p) => p.kind !== 'compare' },
    { key: 'size', name: 'Size of the input', type: 'range', value: 0.3, min: 0, max: 2, step: 0.02, show: (v) => si(v, 'V') },
  ],
  model: { kind: 'clock', state: (p, t) => amplifier(p.kind as AmpKind, p.size as number, p.ratio as number, t), length: 2, rate: 0.35, loop: true, step: 0.05, show: (t) => `${t.toFixed(2)} periods` },
  readings: (x) => [['Input', `${x.input.toFixed(2)} V`], ['Output', `${x.output.toFixed(2)} V`], ['Gain', x.kind === 'compare' ? 'as much as it has' : String(x.gain)]],
  says: (x) => x.kind === 'compare' ? (x.output > 2.5 ? 'The plus input is higher, so the output is high.' : 'The minus input is higher, so the output is low.') : x.clipped ? `It should be ${x.ideal.toFixed(1)} volts, but the supply ends here. The signal is cut off.` : x.kind === 'plus' ? `The output swings ${x.gain} times as far as the input.` : 'The output swings the other way: up when the input goes down.',
  legend: [{ tone: 'cyan', mark: 'line', text: 'Input' }, { tone: 'mint', mark: 'line', text: 'Output' }, { tone: 'plain', mark: 'dash', text: 'What it should be' }, { tone: 'rose', mark: 'line', text: 'Cut off' }],
  components: [
    { id: 'input', name: 'Input', purpose: 'The small signal.', how: 'Into the plus input flows almost no current, so even a weak sensor is not disturbed. In the inverting circuit the source has to feed R₁.', topic: 'sensor-integration', now: (x) => `${x.input.toFixed(2)} V` },
    { id: 'amp', name: 'Amplifier', purpose: 'Compares its two inputs.', how: 'It has a gain of a hundred thousand and more. The slightest difference moves the output, and feedback makes the difference disappear.', term: 'op-amp', topic: 'op-amps', fails: 'Without feedback it runs to one end of the supply and stays there.' },
    { id: 'feedback', name: 'Feedback resistors', purpose: 'Decide the gain.', how: 'Non-inverting: 1 + R₂ ÷ R₁. Inverting: −R₂ ÷ R₁. Resistors are exact and steady, so the gain is too.', topic: 'resistors-potentiometers' },
    { id: 'output', name: 'Output', purpose: 'Drives what comes next.', how: 'It can deliver current that the sensor could not. It can never go beyond the supply.', topic: 'op-amps', now: (x) => (x.clipped ? 'At the end of the supply' : `${x.output.toFixed(2)} V`) },
    { id: 'chart', name: 'Chart', purpose: 'Input and output over time.', how: 'The dashed line shows what an amplifier without limits would do.', topic: 'multimeters-oscilloscopes' },
  ],
  steps: [
    { title: 'Five times as much', text: 'With R₂ four times R₁, the output swings five times as far as the input.', technical: 'Both inputs are equal, so the divider must deliver the input: V_in = V_out × R₁ ÷ (R₁ + R₂). Hence the gain 1 + R₂ ÷ R₁.', offer: ['ratio'] },
    { title: 'No room left', text: 'With a gain of 21, the same signal would need more than 5 volts. Its tops are cut off.', set: { ratio: 20 }, lit: ['output', 'chart'], offer: ['ratio', 'size'] },
    { title: 'Upside down', text: 'Feed the signal into the other side, and up becomes down. This circuit is handy for adding several signals.', set: { kind: 'minus' }, offer: ['ratio'] },
    { title: 'Yes or no', text: 'Without feedback to the minus input, the smallest difference decides. A comparator turns a wave into a square.', set: { kind: 'compare', size: 1 }, lit: ['amp', 'chart'], offer: ['size'] },
  ],
})

export const buckConverter = define<Buck>({
  id: 'buck-converter', size: [860, 400], Scene: BuckScene,
  look: 'A converter that lowers a voltage. The switch opens and closes 100,000 times a second, here slowed down about 400,000 times. Below are the voltage behind the switch and the current in the coil.',
  together: 'While the switch is closed, the current in the coil grows, and energy goes into its magnetic field. When it opens, the coil keeps the current flowing through the diode. The capacitor fills the small gaps.',
  change: ['Close the switch for a larger share of the time, and the output rises.', 'Take less current, and the coil runs empty before the next pulse. Then the output rises above its rule.', 'The input changes nothing about the rule: output is input times share.'],
  limits: 'The switch is ideal and the output has no ripple. The coil has 47 µH. Losses are a rough estimate. A real converter measures its output and corrects the share by itself. Here you do that.',
  parameters: [{ key: 'input', name: 'Input', type: 'range', value: 12, min: 6, max: 24, step: 1, show: (v) => `${v} V` }, { key: 'duty', name: 'Switch closed for', type: 'range', value: 42, min: 10, max: 90, step: 1, show: (v) => `${v}%` }, { key: 'load', name: 'Load current', type: 'range', value: 1, min: 0.05, max: 3, step: 0.05, show: (v) => si(v, 'A') }],
  model: { kind: 'clock', state: (p, t) => buckAt(p.input as number, (p.duty as number) / 100, p.load as number, t), length: PERIOD * 3, rate: 2.5, loop: true, step: 0.5, show: (t) => `${t.toFixed(1)} µs` },
  readings: (x) => [['Output', `${x.output.toFixed(2)} V`], ['Ripple of the coil', si(x.ripple, 'A')], ['Highest coil current', si(x.peak, 'A')], ['Efficiency, about', percent(x.efficiency)]],
  says: (x) => (x.steady ? '' : 'The load is so small that the coil runs empty in every period. The output is higher than input times share. ') + (x.path === 'switch' ? 'Closed: the coil takes in energy, and its current grows.' : x.path === 'diode' ? 'Open: the coil gives energy back, and its current falls.' : 'The coil is empty. Only the capacitor feeds the load.'),
  legend: [{ tone: 'amber', mark: 'dash', text: 'Current' }, { tone: 'amber', mark: 'line', text: 'Voltage behind the switch' }, { tone: 'cyan', mark: 'line', text: 'Coil current' }, { tone: 'mint', mark: 'line', text: 'Average' }],
  components: [
    { id: 'switch', name: 'Switch', purpose: 'Lets energy in, in portions.', how: 'In reality a MOSFET. Fully on or fully off, it gets much less warm than a transistor that is half open.', fails: 'Every change costs a little energy. Switching faster allows smaller coils, but costs more.', topic: 'transistor-circuits', now: (x) => (x.path === 'switch' ? 'Closed' : 'Open') },
    { id: 'diode', name: 'Diode', purpose: 'Gives the coil a way when the switch is open.', how: 'Modern converters use a second MOSFET here, because it loses less.', term: 'diode', topic: 'diodes-transistors', now: (x) => (x.path === 'diode' ? 'Conducts' : 'Blocks') },
    { id: 'coil', name: 'Coil', purpose: 'Stores energy between two pulses.', how: 'Its current can never jump. It climbs with the voltage across it, and falls with the opposite one.', fails: 'If its core is full, the current shoots up and the switch dies.', term: 'inductor', topic: 'capacitors-inductors', now: (x) => si(x.amps, 'A') },
    { id: 'capacitor', name: 'Capacitor', purpose: 'Keeps the output still.', how: 'It takes what the coil gives too much, and gives what is missing.', term: 'capacitor', topic: 'capacitors-inductors' },
    { id: 'load', name: 'Load', purpose: 'The device that wants a steady voltage.', how: 'It sees only the average.', topic: 'power-regulation', now: (x) => `${x.output.toFixed(2)} V, ${si(x.load, 'A')}` },
    { id: 'node', name: 'Voltage behind the switch', purpose: 'Jumps between input and almost zero.', how: 'This point makes the most radio noise. Its copper should be small, and the loop around it short.', topic: 'signal-integrity' },
    { id: 'ripple', name: 'Coil current', purpose: 'A triangle around the load current.', how: 'The slope up is (input − output) ÷ L, the slope down is output ÷ L.', term: 'ripple', topic: 'switching-converters', now: (x) => `Between ${si(x.low, 'A')} and ${si(x.peak, 'A')}` },
  ],
  steps: [
    { title: 'Five volts from twelve', text: 'The switch is closed for 42% of the time, and 42% of 12 volts is 5 volts. Hardly anything is burned off.', technical: 'In a steady state the coil gains as much as it loses in each period: (V_in − V_out) · D = V_out · (1 − D), so V_out = D · V_in.', offer: ['duty'] },
    { title: 'Energy in, energy out', text: 'Follow the current. It runs through the switch while the coil fills, and through the diode while it empties. It never stops.', lit: ['switch', 'diode', 'coil'] },
    { title: 'A lighter load', text: 'At 0.1 amperes the coil is empty before the next pulse. The rule no longer holds, and the output climbs. A real converter would shorten its pulses.', set: { load: 0.1 }, lit: ['coil', 'ripple', 'load'], offer: ['load', 'duty'] },
  ],
})

export const batteryCharging = define<Charging>({
  id: 'battery-charging', size: [860, 380], Scene: ChargeScene,
  look: 'A lithium-ion cell on a charger, over five hours. On the left the cell, on the right its voltage and the current that flows into it.',
  together: 'First the charger holds the current steady, and the voltage climbs. When it reaches 4.2 volts, the charger holds that instead, and the current fades. When little flows any more, it stops.',
  change: ['Charge faster, and the first part gets shorter. The slow end remains.', 'Try it below 0 °C: a good charger refuses.', 'A larger cell takes the same time at the same rate, with more current.'],
  limits: 'A typical curve, not that of one product. Heat, ageing and the exact limits of your cell are left out. Its datasheet decides, not this picture.',
  parameters: [
    { key: 'rate', name: 'Charging rate', type: 'range', value: 0.5, min: 0.2, max: 1, step: 0.05, show: (v) => `${v.toFixed(2)} C` }, { key: 'capacity', name: 'Capacity', type: 'range', value: 2, min: 0.1, max: 5, step: 0.1, show: (v) => `${Math.round(v * 1000).toLocaleString('en-GB')} mAh` },
    { key: 'start', name: 'Charge at the start', type: 'range', value: 5, min: 0, max: 90, step: 1, show: (v) => `${v}%` }, { key: 'celsius', name: 'Temperature', type: 'range', value: 22, min: -10, max: 60, step: 1, show: (v) => `${v} °C` },
  ],
  model: { kind: 'clock', state: (p, t) => chargeCurve(p.capacity as number, p.rate as number, (p.start as number) / 100, p.celsius as number)[Math.min(MINUTES, Math.round(t))], length: MINUTES, rate: 24, step: 10, show: (t) => `${Math.floor(Math.round(t) / 60)} h ${String(Math.round(t) % 60).padStart(2, '0')}` },
  readings: (x) => [['Voltage', `${x.volts.toFixed(2)} V`], ['Current', si(x.amps, 'A')], ['Charge', `${Math.round(x.charge * 100)}%`]],
  says: (x) => ({ refused: 'Too cold or too hot. Charging now could damage the cell for good, so the charger waits.', gentle: 'A very empty cell is woken with a tenth of the current.', current: 'The current is held steady, and the voltage climbs by itself.', voltage: 'At 4.2 volts the charger holds the voltage. The current shrinks as the cell fills.', done: 'Little current flows any more, so the charger stops. It does not trickle on.' })[x.phase],
  legend: [{ tone: 'cyan', mark: 'line', text: 'Voltage' }, { tone: 'amber', mark: 'line', text: 'Current' }],
  components: [
    { id: 'cell', name: 'Cell', purpose: 'Stores energy by moving lithium between two layers.', how: 'Charging pushes the ions into the graphite side. Too fast or too cold, and they settle on its surface as metal instead.', fails: 'Metal needles can grow through the thin separator and short the cell inside. That is how fires start.', topic: 'battery-systems', now: (x) => `${Math.round(x.charge * 100)}%` },
    { id: 'charger', name: 'Charger', purpose: 'Controls current first, then voltage.', how: 'It also watches the temperature and the time. Separate from it, a protection circuit disconnects the cell in an emergency.', term: 'bms', topic: 'battery-systems', now: (x) => si(x.amps, 'A') },
    { id: 'voltage', name: 'Voltage', purpose: 'Must never pass the limit of the cell.', how: 'For most cells 4.2 volts, to within about one percent. A tenth of a volt too much shortens the life of the cell and can be dangerous.', topic: 'battery-systems', now: (x) => `${x.volts.toFixed(2)} V` },
    { id: 'current', name: 'Current', purpose: 'Decides how fast it goes.', how: 'Written as a multiple of the capacity: 0.5 C is 1 ampere for a cell of 2 ampere-hours.', topic: 'power-energy', now: (x) => si(x.amps, 'A') },
  ],
  steps: [
    { title: 'Steady current', text: 'The charger pushes 1 ampere into a cell of 2 ampere-hours. The voltage climbs slowly.', technical: 'The voltage at the terminals is that of the rested cell plus current times inner resistance.', lit: ['current', 'cell'], offer: ['rate'] },
    { title: 'Steady voltage', text: 'At 4.2 volts the charger holds the voltage. The last part takes long, because less and less current flows.', time: 110, lit: ['voltage', 'current'] },
    { title: 'Twice as fast?', text: 'With 1 C the first part is over in less than an hour. The full charge still takes more than half the time.', set: { rate: 1 }, offer: ['rate', 'capacity'] },
    { title: 'Not in the cold', text: 'Below freezing point, lithium would settle as metal. A good charger waits until the cell is warm.', set: { celsius: -5 }, lit: ['cell', 'charger'], offer: ['celsius'] },
  ],
})

const making = { size: [900, 430] as [number, number], pace: 3200 }
export const chipMaking = define<Work>({
  id: 'chip-making', size: making.size, Scene: LayerScene(),
  look: 'One transistor while it is being made, cut through from the side. The layers are drawn far too thick, so that you can see them.',
  together: 'Every layer is made in the same way: cover the whole wafer, print a picture with light, and take away what is not covered. Then the next layer follows, lined up exactly with the one below.',
  change: ['Let a speck of dust fall on the mask, and follow what becomes of it.', 'Shift one mask, and see which layers no longer meet.'],
  limits: 'Eleven steps in place of many hundreds, and a simple flat transistor. Modern ones stand up like fins or are stacked as sheets, and light with a wavelength of 13.5 nm needs mirrors in place of lenses.',
  parameters: [{ key: 'fault', name: 'What goes wrong', type: 'choice', value: 'none', options: [['none', 'Nothing'], ['dust', 'Dust on the mask'], ['shift', 'Mask not lined up']] }],
  model: { kind: 'frames', pace: making.pace, frames: (p) => makeChip(p.fault as ChipFault) },
  legend: [{ tone: 'violet', mark: 'fill', text: 'Gate' }, { tone: 'cyan', mark: 'fill', text: 'Doped silicon' }, { tone: 'amber', mark: 'fill', text: 'Metal' }, { tone: 'rose', mark: 'fill', text: 'Light-sensitive film' }],
  components: [
    { id: 'silicon', name: 'Silicon', purpose: 'The ground everything stands on.', how: 'One single crystal, sliced and polished. Impurities are counted in parts per billion.', term: 'wafer', topic: 'semiconductor-materials' },
    { id: 'oxide', name: 'Gate oxide', purpose: 'Insulates the gate.', how: 'So thin that electrons would leak through plain glass. Modern chips use other materials that can be thicker.', topic: 'diodes-transistors' },
    { id: 'gate', name: 'Gate', purpose: 'Will switch the transistor.', how: 'Its width decides how fast the transistor is.', term: 'mosfet', topic: 'diodes-transistors' },
    { id: 'resist', name: 'Light-sensitive film', purpose: 'Carries the picture from the mask to the wafer.', how: 'Where light falls, it can be washed away. There are also films that work the other way round.', term: 'photolithography', topic: 'chip-fabrication' },
    { id: 'mask', name: 'Mask', purpose: 'Holds the picture of one layer.', how: 'A chip needs dozens of them. A set for a modern process costs millions.', term: 'photolithography', topic: 'chip-fabrication', fails: 'One speck of dust repeats itself on every chip that is printed with it.' },
    { id: 'doped', name: 'Doped regions', purpose: 'Source and drain.', how: 'Ions are shot into the crystal. Heat then lets them settle into its lattice.', term: 'doping', topic: 'semiconductor-materials' },
    { id: 'insulator', name: 'Insulator', purpose: 'Keeps the wires apart.', how: 'It is polished flat before the next layer, or the pictures on top would be out of focus.', topic: 'chip-fabrication' },
    { id: 'metal', name: 'Contacts and wires', purpose: 'Join billions of transistors.', how: 'More than ten layers lie on top of each other, thin at the bottom and thick at the top, where they carry the supply.', topic: 'chip-fabrication' },
  ],
  steps: [
    { title: 'Prepare', text: 'Pure silicon, a film of glass, and the material of the gate.', frames: [0, 2] },
    { title: 'Print with light', text: 'A film that reacts to light takes on the picture of the mask.', frames: [3, 5] },
    { title: 'Take away', text: 'What is not covered is etched off. A gate remains.', frames: [6, 7] },
    { title: 'Dope and connect', text: 'The gate itself serves as a stencil for source and drain. Then come contacts and wires.', frames: [8, 10] },
    { title: 'One speck of dust', text: 'Go through it again with dust on the mask. A tiny shadow ends up as a dead transistor.', set: { fault: 'dust' }, frames: [4, 10], offer: ['fault'] },
  ],
})

export const boardMaking = define<Work>({
  id: 'board-making', size: making.size, Scene: LayerScene({ mask: 'solder mask' }),
  look: 'A circuit board with two layers, cut through from the side, from the raw sheet to a soldered part. Thickness is not to scale.',
  together: 'The factory starts with copper everywhere and removes what is not needed. Then solder is printed on, parts are placed, and an oven melts all joints at once.',
  change: ['Block an opening of the stencil, and look at the joint.', 'Shift the stencil, and find the short circuit.'],
  limits: 'Ten steps for one board with two layers. Boards with more layers are pressed together first. Plating and etching follow each other in several ways, depending on the factory.',
  parameters: [{ key: 'fault', name: 'What goes wrong', type: 'choice', value: 'none', options: [['none', 'Nothing'], ['paste', 'Paste is missing'], ['shift', 'Stencil not lined up']] }],
  model: { kind: 'frames', pace: making.pace, frames: (p) => makeBoard(p.fault as BoardFault) },
  legend: [{ tone: 'amber', mark: 'fill', text: 'Copper' }, { tone: 'mint', mark: 'fill', text: 'Solder mask' }, { tone: 'plain', mark: 'fill', text: 'Solder' }, { tone: 'violet', mark: 'fill', text: 'Part' }],
  components: [
    { id: 'laminate', name: 'Glass fibre and resin', purpose: 'Carries everything and insulates.', how: 'Usually a type called FR-4, about 1.6 mm thick.', topic: 'pcb-fundamentals' },
    { id: 'copper', name: 'Copper', purpose: 'Traces, pads and planes.', how: 'Mostly 35 µm thick, thinner than a hair.', term: 'conductor', topic: 'pcb-fundamentals' },
    { id: 'via', name: 'Via', purpose: 'Joins the two sides.', how: 'A drilled hole with copper on its wall.', term: 'via', topic: 'pcb-fundamentals', fails: 'If the wall is too thin, it cracks when the board warms up and cools down again and again.' },
    { id: 'mask', name: 'Solder mask', purpose: 'Keeps solder where it belongs.', how: 'A lacquer with openings over the pads. It gives boards their colour.', topic: 'pcb-manufacturing' },
    { id: 'finish', name: 'Finish', purpose: 'Keeps the pads fresh until they are soldered.', how: 'Tin is cheap. Nickel and gold are flat, which small parts need.', topic: 'pcb-manufacturing' },
    { id: 'paste', name: 'Solder paste, then solder', purpose: 'Holds the parts first, then joins them.', how: 'Its amount is set by the stencil: its thickness and the size of its openings.', term: 'reflow', topic: 'pcb-manufacturing', fails: 'Most faults in assembly begin with too much or too little paste.' },
    { id: 'part', name: 'Part', purpose: 'Here a resistor or capacitor.', how: 'It has a metal cap at each end. In the liquid solder it swims and centres itself.', topic: 'pcb-manufacturing' },
  ],
  steps: [
    { title: 'Drill and plate', text: 'A sheet with copper on both sides, a hole, and copper on its wall.', frames: [0, 2] },
    { title: 'Etch and protect', text: 'Everything that is not a trace is removed. A lacquer covers the rest, except for the pads.', frames: [3, 5] },
    { title: 'Print, place, melt', text: 'Paste through a stencil, parts from a machine, and one trip through an oven.', frames: [6, 9] },
    { title: 'A blocked opening', text: 'Without paste there is no joint. A camera finds it in a fraction of a second.', set: { fault: 'paste' }, frames: [6, 9], offer: ['fault'] },
  ],
})
