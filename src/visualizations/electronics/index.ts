import { batteryCharging, boardMaking, buckConverter, chipMaking, filterResponse, opAmpGain } from './engineering'
import { si } from '@/lib/units'
import { boardModel, componentModels } from '../components'
import { define, type SimulationParameter, type Visualization } from '../types'
import { amplifier, cmos, DROP, flow, junction, junctions, ohm, pair, response, SWITCHED, transistor, type CmosGate, type Junction, type PartKind, type TransistorKind } from './models'
import { AmplifierScene, CmosScene, FlowScene, JunctionScene, OhmScene, PairScene, PartsScene, TransistorCurve, TransistorScene } from './scenes'

const volts = (value: number, min = 0, max = 12, name = 'Battery voltage'): SimulationParameter => ({ key: 'volts', name, type: 'range', value, min, max, step: 0.5, show: (v) => `${v.toFixed(1)} V` })
const ohms = (key: string, name: string, value: number, min: number, max: number, step = 10): SimulationParameter => ({ key, name, type: 'range', value, min, max, step, show: (v) => si(v, 'Ω') })

const ohmsLaw = define<ReturnType<typeof ohm>>({
  id: 'ohms-law', size: [860, 380], Scene: OhmScene,
  look: 'One battery, one switch, one resistor and a meter, joined in a loop. The chart shows which current belongs to every voltage.',
  together: 'The battery pushes, the resistor opposes, and the current is the result. It is the same everywhere in the loop, because charge has only one way to go. The current is the voltage divided by the resistance: I = V ÷ R.',
  change: ['Twice the voltage gives twice the current. The point on the chart moves along a straight line.', 'Twice the resistance gives half the current. The line on the chart becomes flatter.', 'Open the switch, and the current stops everywhere at once, while the battery still pushes.'],
  limits: 'Wires, meter and battery are perfect here. Real batteries sag under load, and a real resistor changes a little as it warms. The moving dashes show how much current flows. Real electrons drift far more slowly, about a millimetre a second or less.',
  parameters: [volts(9), ohms('ohms', 'Resistance', 300, 50, 1000), { key: 'closed', name: 'Switch closed', type: 'switch', value: true }],
  model: { kind: 'still', state: (p) => ohm(p.volts as number, p.ohms as number, p.closed as boolean) },
  readings: (s) => [['Voltage', si(s.volts, 'V')], ['Current', si(s.amps, 'A')], ['Resistance', si(s.ohms, 'Ω')], ['Power', si(s.watts, 'W')]],
  says: (s) => !s.closed ? 'The loop is broken, so nothing flows.' : s.volts === 0 ? 'No push, no current.' : `${si(s.volts, 'V')} ÷ ${si(s.ohms, 'Ω')} = ${si(s.amps, 'A')}. ${s.watts > 0.25 ? 'That is more heat than a common quarter-watt resistor can take.' : 'A common quarter-watt resistor can take that.'}`,
  legend: [{ tone: 'amber', mark: 'dash', text: 'Current, faster means more' }, { tone: 'plain', mark: 'line', text: 'Wire without current' }],
  components: [
    { id: 'battery', name: 'Battery', purpose: 'Keeps up a difference in electrical push between its two ends.', how: 'Chemistry inside moves charge to its two terminals. The [[voltage]] is the same whether something is connected or not.', connects: 'Its + side leads to the switch, its − side takes the charge back.', fails: 'An old battery cannot keep its voltage up when much current is drawn.', term: 'voltage', topic: 'voltage-current-resistance', now: (s) => `Pushes with ${si(s.volts, 'V')}` },
    { id: 'switch', name: 'Switch', purpose: 'Opens or closes the only path.', how: 'Closed, it is a piece of wire. Open, it is a gap of air, and air does not conduct at these voltages.', connects: 'It works the same anywhere in the loop.', fails: 'Worn contacts add resistance and get warm.', topic: 'relays-switches', now: (s) => (s.closed ? 'Closed, so current can pass' : `Open, with the whole ${si(s.volts, 'V')} across the gap`) },
    { id: 'resistor', name: 'Resistor', purpose: 'Sets how much current flows.', how: 'Moving electrons keep bumping into the material and give up energy as heat. More [[resistance]] means fewer pass each second.', connects: 'All of the battery’s voltage is across it, because nothing else in the loop opposes the current.', fails: 'Too much heat discolours it, changes its value, and can finally burn it open.', term: 'resistance', topic: 'resistors-potentiometers', now: (s) => `Turns ${si(s.watts, 'W')} into heat` },
    { id: 'ammeter', name: 'Ammeter', purpose: 'Counts how much charge passes each second.', how: 'It sits inside the loop, so everything that flows goes through it. A good one adds almost no resistance.', connects: 'It could stand anywhere in the loop, and would show the same.', fails: 'Connected straight across a battery, it is a short circuit.', term: 'current', topic: 'multimeters-oscilloscopes', now: (s) => `Reads ${si(s.amps, 'A')}` },
    { id: 'wire', name: 'Wires', purpose: 'Give charge an easy path.', how: 'Copper has electrons that belong to no atom in particular. Any push sets all of them drifting at almost the same moment.', connects: 'They close the loop from the + side back to the − side.', term: 'conductor', topic: 'conductors-insulators', now: (s) => `${si(s.amps, 'A')} at every point` },
  ],
  steps: [
    { title: 'A closed loop', text: 'The battery pushes, and charge goes round. The dashes run from the + side through the loop to the − side. That direction is called conventional current.', lit: ['battery', 'wire'], set: { volts: 6 } },
    { title: 'An open loop', text: 'The switch is open. The battery still pushes, but there is no way round, so nothing flows anywhere. A circuit works only when it is closed.', set: { closed: false }, lit: ['switch'], offer: ['closed'] },
    { title: 'Push harder', text: 'Now the battery gives 12 volts, twice as much as at the start. The meter shows twice the current. Move the slider and watch the point on the chart: it follows a straight line.', set: { volts: 12 }, lit: ['battery', 'ammeter'], offer: ['volts'] },
    { title: 'Resist more', text: 'The same 12 volts, with twice the resistance. Only half as much charge gets through each second. The line on the chart is flatter now.', technical: 'The slope of the line is 1/R, the conductance. At 600 Ω it is 1.67 mA for each volt.', set: { volts: 12, ohms: 600 }, lit: ['resistor', 'ammeter'], offer: ['ohms'] },
    { title: 'Three numbers, one rule', text: 'Voltage is current times resistance: V = I × R. Know two of them, and you have the third. Set any voltage and resistance, work out the current first, and then compare with the meter.', technical: 'Power follows from the same numbers: P = V × I = I² × R = V² ÷ R.', lit: ['battery', 'resistor', 'ammeter'], offer: ['volts', 'ohms'] },
  ],
})

const seriesParallel = define<ReturnType<typeof pair>>({
  id: 'series-parallel', size: [800, 390], Scene: PairScene,
  look: 'Two resistors, each with its own switch, joined to one battery. They stand one after the other, or side by side. The bars show how the voltage is shared.',
  together: 'In series there is one path, so both parts carry the same current and share the voltage. In parallel each part has its own path, so both get the full voltage, and their currents add up in the battery.',
  change: ['In series, a larger resistor takes a larger share of the voltage.', 'In parallel, a smaller resistor takes more current, and the other one does not notice.', 'Open one switch: in series everything stops, in parallel the other part goes on.'],
  limits: 'The battery is perfect: it keeps its voltage however much is drawn. Lamps would behave a little differently, because their resistance rises as they get hot.',
  parameters: [{ key: 'way', name: 'Joined', type: 'choice', value: 'series', options: [['series', 'In series'], ['parallel', 'In parallel']] }, volts(12, 0, 12), ohms('r1', 'First resistor', 200, 100, 1000), ohms('r2', 'Second resistor', 400, 100, 1000), { key: 's1', name: 'First switch closed', type: 'switch', value: true }, { key: 's2', name: 'Second switch closed', type: 'switch', value: true }],
  model: { kind: 'still', state: (p) => pair(p as never) },
  readings: (s) => [['First', `${si(s.v1, 'V')}, ${si(s.i1, 'A')}`], ['Second', `${si(s.v2, 'V')}, ${si(s.i2, 'A')}`], ['Battery', si(s.total, 'A')]],
  says: (s) => s.way === 'series'
    ? s.s1 && s.s2 ? `One path: ${si(s.volts, 'V')} ÷ (${si(s.r1, 'Ω')} + ${si(s.r2, 'Ω')}) = ${si(s.total, 'A')} everywhere. The two voltages add up to the battery’s.` : 'The only path is broken, so both parts are without current.'
    : `${s.s1 && s.s2 ? 'Two paths' : s.s1 || s.s2 ? 'One path is left' : 'Both paths are broken'}: ${si(s.i1, 'A')} + ${si(s.i2, 'A')} = ${si(s.total, 'A')} from the battery.`,
  legend: [{ tone: 'amber', mark: 'dash', text: 'Current, faster means more' }, { tone: 'mint', mark: 'fill', text: 'Voltage across the part' }],
  components: [
    { id: 'battery', name: 'Battery', purpose: 'Pushes charge through everything that is joined to it.', how: 'It gives as much current as all paths together ask for.', connects: 'In parallel, every new path makes it work harder.', fails: 'Too many paths draw more than it, or the wires, can carry. A fuse is there for that moment.', term: 'voltage', topic: 'voltage-current-resistance', now: (s) => `Gives ${si(s.total, 'A')}` },
    { id: 'r1', name: 'First resistor', purpose: 'Stands for any device: a lamp, a heater, a charger.', how: 'What it gets depends on how it is joined to the other one.', connects: 'In series it shares the voltage. In parallel it has all of it.', term: 'resistance', topic: 'series-parallel', now: (s) => `${si(s.v1, 'V')} across it, ${si(s.i1, 'A')} through it` },
    { id: 'r2', name: 'Second resistor', purpose: 'The second device.', how: 'Change its value and see whether the first one notices. In series it does. In parallel it does not.', connects: 'The same battery as the first.', term: 'resistance', topic: 'series-parallel', now: (s) => `${si(s.v2, 'V')} across it, ${si(s.i2, 'A')} through it` },
    { id: 'drop', name: 'Voltage drops', purpose: 'Show how much of the push is used up in each part.', how: 'Around any loop, the drops add up to what the battery gives. This is Kirchhoff’s voltage law. With a switch open, the whole voltage is across the gap.', connects: 'In parallel, both bars are as long as the battery’s voltage.', topic: 'circuit-analysis', now: (s) => (s.way === 'series' ? `${si(s.v1, 'V')} + ${si(s.v2, 'V')}` : `${si(s.v1, 'V')} and ${si(s.v2, 'V')}, side by side`) },
    { id: 'wire', name: 'Wires', purpose: 'Decide whether there is one path or several.', how: 'Where a wire splits, the current splits too, and nothing is lost: what goes in comes out. This is Kirchhoff’s current law.', connects: 'The wires next to the battery carry the sum of all paths.', term: 'current', topic: 'circuit-analysis' },
  ],
  steps: [
    { title: 'One after the other', text: 'In series, the same current goes through both. The larger resistor needs more push to pass it, so it takes the larger share of the voltage.', lit: ['r1', 'r2', 'drop'] },
    { title: 'Break one', text: 'The first switch is open. There was only one path, so both parts stop. Old strings of fairy lights went dark this way when one bulb failed.', set: { s1: false }, lit: ['r1'], offer: ['s1', 's2'] },
    { title: 'Side by side', text: 'In parallel, each part has its own path to the battery and gets the full voltage. The battery now gives the sum of both currents.', set: { way: 'parallel' }, lit: ['r1', 'r2', 'wire'] },
    { title: 'Break one again', text: 'The first switch is open, and the second part does not notice. This is how the sockets in a home are joined.', set: { way: 'parallel', s1: false }, lit: ['r2'], offer: ['s1', 's2'] },
    { title: 'More paths, more current', text: 'Make a resistor smaller and watch the battery. Every path adds to its load. Too many devices on one circuit draw too much, and the fuse or breaker opens.', technical: 'In parallel, 1/R = 1/R₁ + 1/R₂, so the total is always smaller than the smallest part. In series, R = R₁ + R₂.', set: { way: 'parallel', r1: 100 }, lit: ['battery', 'wire'], offer: ['r1', 'r2'] },
  ],
})

const electronFlow = define<ReturnType<typeof flow>>({
  id: 'electron-flow', size: [760, 420], Scene: FlowScene,
  look: 'A piece of copper wire, enlarged. The atoms stay where they are. The dots are electrons that are free to move.',
  together: 'The supply makes one end positive and the other negative. Electrons are negative, so they drift towards the + side. The direction that engineers draw, conventional current, points the other way, from + to −. Both describe the same flow.',
  change: ['More voltage makes the electrons drift faster.', 'With alternating current, the direction changes again and again. The electrons swing back and forth, and get nowhere.', 'Swap the two ways of drawing it: the lamp at the end would not care.'],
  limits: 'Only the average drift is drawn. Real electrons also rush about at random, many millions of times faster than they drift. The swing here happens once every two seconds. In a wall socket it happens 50 or 60 times a second.',
  parameters: [{ key: 'kind', name: 'Supply', type: 'choice', value: 'dc', options: [['dc', 'DC'], ['ac', 'AC']] }, volts(3, 0, 5, 'Voltage'), { key: 'show', name: 'Show', type: 'choice', value: 'both', options: [['both', 'Both'], ['electrons', 'Electrons'], ['conventional', 'Convention']] }],
  model: { kind: 'clock', state: (p, t) => flow(p.kind === 'ac', p.volts as number, t), length: 8, rate: 1, loop: true, step: 0.25, show: (t) => `${t.toFixed(1)} s` },
  readings: (s) => [['Push now', si(s.level, 'V')], ['Average', si(s.average, 'V')], ['Heats like', `${si(s.effective, 'V')} DC`]],
  says: (s) => s.ac ? `The push swings between +${s.volts} and −${s.volts} V. Its average is zero, and it still heats a resistor as much as a steady ${si(s.effective, 'V')}.` : 'A steady push in one direction, as from a battery.',
  legend: [{ tone: 'cyan', mark: 'dot', text: 'Electron, negative' }, { tone: 'amber', mark: 'line', text: 'Conventional current, + to −' }],
  components: [
    { id: 'wire', name: 'Copper wire', purpose: 'Lets charge move.', how: 'Each copper atom gives up one electron to a shared crowd. What remains is a positive ion, fixed in its place.', connects: 'The wire is full of electrons before anything is switched on.', term: 'conductor', topic: 'conductors-insulators' },
    { id: 'electrons', name: 'Electrons', purpose: 'The charge that really moves in a metal.', how: 'They drift slowly, but all together. A lamp lights at once because the push travels along the wire close to the speed of light.', connects: 'They leave the supply at its − side and return at the + side.', term: 'electron', topic: 'electric-charge', now: (s) => (s.level > 0.05 ? 'Drifting to the left' : s.level < -0.05 ? 'Drifting to the right' : 'Turning round') },
    { id: 'conventional', name: 'Conventional current', purpose: 'The direction used in every circuit diagram.', how: 'It was agreed on before electrons were known, as the way positive charge would move. All rules and symbols are built on it.', connects: 'It is always opposite to the electrons in a metal.', term: 'current', topic: 'voltage-current-resistance', now: (s) => (s.level > 0.05 ? 'To the right' : s.level < -0.05 ? 'To the left' : 'Zero for a moment') },
    { id: 'source', name: 'Supply', purpose: 'Decides which side is +.', how: 'A battery keeps its sides. A generator turns a magnet past a coil, so its sides swap with every half turn.', connects: 'AC suits transformers and long lines. Electronics needs DC, so chargers convert it.', topic: 'ac-dc', now: (s) => `${si(s.level, 'V')}` },
  ],
  steps: [
    { title: 'Electrons drift', text: 'The left end is positive. Electrons are negative, so they are pulled to the left, all at the same time.', set: { show: 'electrons' }, lit: ['electrons'] },
    { title: 'The arrow points the other way', text: 'Engineers draw current from + to −. The choice was made long before anyone knew about electrons. It does no harm: negative charge going left does the same as positive charge going right.', lit: ['conventional'] },
    { title: 'Push harder', text: 'More voltage, faster drift, more charge past any point each second. That is what a larger current means.', set: { volts: 5 }, offer: ['volts'], lit: ['electrons'] },
    { title: 'Alternating current', text: 'Now the two ends swap again and again. The electrons swing on the spot. They carry energy anyway, just as your hands do when you rub them together.', technical: 'The mains has a sine shape with 50 or 60 cycles a second. The stated voltage is the effective one: the peak divided by √2.', set: { kind: 'ac', volts: 5 }, lit: ['source', 'electrons'], offer: ['kind', 'volts'] },
  ],
})

const kinds: [PartKind, string][] = [['resistor', 'Resistor'], ['capacitor', 'Capacitor'], ['inductor', 'Inductor'], ['diode', 'Diode'], ['led', 'LED']]
const about: Record<PartKind, [purpose: string, how: string]> = {
  resistor: ['Opposes current.', 'Its voltage and its current rise and fall together, without delay.'],
  capacitor: ['Stores charge on two plates.', 'It fills quickly at first and then ever more slowly, because its own voltage pushes back. It gives the charge back later.'],
  inductor: ['Stores energy in a magnetic field.', 'A coil resists any change of its current. It lets current build up slowly, and keeps it going when the supply is taken away.'],
  diode: ['Lets current pass one way only.', 'Forwards it conducts, and keeps about 0.7 V for itself. Backwards it blocks.'],
  led: ['A diode that gives light.', 'It keeps about 2 V for itself if it is red. Backwards it blocks and stays dark.'],
}
const basicParts = define<ReturnType<typeof response> & { t: number }>({
  id: 'basic-parts', size: [860, 370], Scene: PartsScene,
  look: 'A test circuit: a battery, a changeover switch, a 1 kΩ resistor, and one part of your choice. The charts show its voltage and its current over time.',
  together: 'The switch first joins the part to the battery, and at 5 it takes the battery away and closes the loop with a wire. The resistor limits the current, so you can see how each part reacts to being switched on and off.',
  change: ['Resistors and diodes react at once. Capacitors and inductors need time.', 'A capacitor holds on to its voltage, an inductor holds on to its current.', 'Turn a diode or an LED round, and it blocks.'],
  limits: 'Ideal parts. The diodes use a fixed voltage when they conduct. Time is counted in time constants: for the 1,000 µF capacitor one of them is a second, for the 1 H coil a millisecond.',
  parameters: [{ key: 'kind', name: 'Part', type: 'choice', value: 'capacitor', options: kinds }, volts(9, 3, 9), { key: 'reversed', name: 'Turned round', type: 'switch', value: false, when: (p) => p.kind === 'diode' || p.kind === 'led' }],
  model: { kind: 'clock', state: (p, t) => ({ ...response(p.kind as PartKind, p.volts as number, p.reversed as boolean, t), t }), length: 10, rate: 1.25, loop: true, step: 0.5, show: (t) => t.toFixed(1) },
  readings: (s) => [['Across the part', si(s.v, 'V')], ['Through it', si(s.i, 'A')], ['Switch', s.charging ? 'to the battery' : 'to the wire']],
  says: (s, p) => { const k = p.kind as PartKind; return k === 'capacitor' ? (s.charging ? 'It is filling. After one time constant it has 63% of the voltage, after five it is practically full.' : 'It is giving its charge back, so the current runs the other way.') : k === 'inductor' ? (s.charging ? 'Its magnetic field is building up, and the current with it.' : 'The battery is gone, and the coil still pushes the current on in the same direction.') : p.reversed && (k === 'diode' || k === 'led') ? s.charging ? 'Turned round, it blocks. The whole voltage is across it, and nothing flows.' : 'No battery, no voltage, no current.' : s.charging ? `It conducts at once${k === 'resistor' ? '' : `, and keeps ${DROP[k as 'led']} V for itself`}.` : 'No battery, no current. Nothing was stored.' },
  legend: [{ tone: 'amber', mark: 'dash', text: 'Current' }, { tone: 'mint', mark: 'line', text: 'Voltage across the part' }],
  components: [
    { id: 'source', name: 'Battery', purpose: 'The supply for the test.', how: 'It is connected for the first half of the run only.', term: 'voltage', topic: 'voltage-current-resistance' },
    { id: 'switch', name: 'Changeover switch', purpose: 'Joins the circuit to the battery, or to a plain wire.', how: `At ${SWITCHED} it takes the battery away. The loop stays closed, so that anything stored can flow out again.`, topic: 'relays-switches', now: (s) => (s.charging ? 'Joined to the battery' : 'Joined to the wire') },
    { id: 'series', name: 'Series resistor', purpose: 'Limits the current.', how: 'Together with a capacitor it sets the time constant R × C. With a coil it is L ÷ R.', term: 'resistance', topic: 'resistors-potentiometers' },
    { id: 'part', name: 'The part being tested', purpose: 'Change it in the settings, and compare the curves.', how: 'Each kind of part has its own rule for how voltage and current belong together.', fails: 'A capacitor in a power supply can stay charged after switching off. A coil that is cut off suddenly makes a high voltage.', term: 'capacitor', topic: 'capacitors-inductors', now: (s, p) => `${about[p.kind as PartKind].join(' ')} Now: ${si(s.v, 'V')} and ${si(s.i, 'A')}.` },
  ],
  steps: [
    { title: 'A resistor has no memory', text: 'Switch on, and its current is there at once. Switch off, and it is gone at once.', set: { kind: 'resistor' }, lit: ['part'] },
    { title: 'A capacitor needs time', text: 'It fills like a tank through a thin pipe: fast at first, then slower and slower. When the battery is taken away, the charge flows back out, in the other direction.', technical: 'v = V × (1 − e^(−t/RC)). After one time constant it reaches 63%, after five more than 99%.', set: { kind: 'capacitor' }, lit: ['part'] },
    { title: 'An inductor is stubborn', text: 'A coil builds a magnetic field, and that takes time. When the battery is taken away, the field collapses and keeps the current going in the same direction.', technical: 'v = L × di/dt. Cut the current off suddenly, and the voltage becomes very high. That is why relays get a diode across their coil.', set: { kind: 'inductor' }, lit: ['part'] },
    { title: 'A diode has a direction', text: 'Forwards it conducts and keeps about 0.7 volts. Turn it round, and it blocks.', set: { kind: 'diode' }, lit: ['part'], offer: ['reversed'] },
    { title: 'An LED gives light', text: 'It is a diode too, and it needs about 2 volts if it is red. The resistor is not optional: without it, a little too much voltage means far too much current.', set: { kind: 'led' }, lit: ['part', 'series'], offer: ['reversed', 'volts'] },
  ],
})

const pnJunction = define<ReturnType<typeof junction>>({
  id: 'pn-junction', size: [890, 400], Scene: JunctionScene,
  look: 'A crystal made of two halves. One half has spare holes, the other has spare electrons. A supply and a 100 Ω resistor are connected to it.',
  together: 'Where the halves meet, electrons fall into holes and an empty zone is left, with fixed charges that push others back. A supply can make this barrier lower, so that current flows, or higher, so that nothing does.',
  change: ['Forwards, the empty zone shrinks. Close to the voltage of the junction, the current rises steeply.', 'Backwards, the empty zone grows, and only a tiny leak is left.', 'In an LED, each electron that falls into a hole gives up its energy as a grain of light. More energy means bluer light.'],
  limits: 'The diode equation at room temperature, with typical voltages for each kind. Breakdown, which every real diode shows at some backward voltage, is left out. LEDs often allow only about 5 V backwards. The width of the empty zone is drawn far too large.',
  parameters: [{ key: 'kind', name: 'Junction', type: 'choice', value: 'silicon', options: (Object.keys(junctions) as Junction[]).map((k) => [k, junctions[k].name.replace(' diode', '')]) }, { key: 'supply', name: 'Supply', type: 'range', value: 0, min: -5, max: 5, step: 0.1, show: (v) => `${v.toFixed(1)} V` }],
  model: { kind: 'still', state: (p) => junction(p.kind as Junction, p.supply as number) },
  readings: (s) => [['Junction', si(s.v, 'V')], ['Current', Math.abs(s.i) < 1e-9 ? 'almost 0 A' : si(s.i, 'A')], ...(s.photon ? [['Light', `${junctions[s.kind].nm} nm, ${s.photon.toFixed(2)} eV`] as [string, string]] : [])],
  says: (s) => s.supply < 0 ? 'Reverse: the supply pulls both kinds of charge away from the middle. The empty zone is wide, and the diode blocks.' : s.i < 1e-4 ? 'The barrier still holds. Almost nothing gets across.' : `Forward: the barrier is low, and ${si(s.i, 'A')} flows. The junction keeps ${si(s.v, 'V')}, and the resistor takes the rest.${s.glows ? ' It gives light.' : ''}`,
  legend: [{ tone: 'violet', mark: 'dot', text: 'Hole, acts as positive' }, { tone: 'cyan', mark: 'dot', text: 'Free electron' }, { tone: 'amber', mark: 'dash', text: 'Conventional current' }],
  components: [
    { id: 'p', name: 'p-type side', purpose: 'Has holes that can move.', how: 'A few atoms of an element such as boron were added. Each one leaves a bond with a missing electron, a [[hole]].', connects: 'It is the + side of a diode, the anode.', term: 'hole', topic: 'semiconductor-materials' },
    { id: 'n', name: 'n-type side', purpose: 'Has electrons that can move.', how: 'A few atoms of an element such as phosphorus were added. Each one brings a spare electron.', connects: 'It is the − side of a diode, the cathode, marked with a ring or a line.', term: 'doping', topic: 'semiconductor-materials' },
    { id: 'zone', name: 'Empty zone', purpose: 'The barrier that makes a diode a diode.', how: 'Near the border the free charges have cancelled each other. Fixed ions are left: negative on the p side, positive on the n side. Their field pushes others back.', connects: 'It is called the depletion region. The supply makes it narrower or wider.', topic: 'diodes-transistors', now: (s) => (s.supply < 0 ? 'Wide' : s.i > 1e-3 ? 'Very narrow' : 'As the crystal made it, or a little narrower') },
    { id: 'light', name: 'Light', purpose: 'What an LED is for.', how: 'An electron that falls into a hole gives up energy. In some materials that energy leaves as light, and the size of the [[band-gap]] sets the colour.', connects: 'Silicon gives it off as heat instead.', term: 'band-gap', topic: 'semiconductor-materials', now: (s) => (s.glows ? `${junctions[s.kind].nm} nanometres` : 'None') },
    { id: 'supply', name: 'Supply', purpose: 'Pushes charge towards the border, or pulls it away.', how: 'With + on the p side it pushes both kinds to the middle. With + on the n side it pulls them apart.', term: 'voltage', topic: 'diodes-transistors', now: (s) => si(s.supply, 'V') },
    { id: 'limit', name: 'Resistor', purpose: 'Keeps the current within limits.', how: 'Beyond its forward voltage a diode opposes almost nothing. The resistor takes what is left of the voltage.', fails: 'Without it, a small LED is destroyed within moments.', term: 'resistance', topic: 'ohms-law', now: (s) => `Takes ${si(s.supply - s.v, 'V')}` },
  ],
  steps: [
    { title: 'Two halves meet', text: 'On the left there are holes, on the right free electrons. Around the border they have found each other and cancelled out. What is left is an empty zone with nothing to carry current.', lit: ['p', 'n', 'zone'] },
    { title: 'Forwards', text: 'The + side of the supply is on the p-type half. It pushes holes and electrons towards the border. The zone shrinks, and charge crosses it.', set: { supply: 3 }, lit: ['zone', 'supply'], offer: ['supply'] },
    { title: 'Backwards', text: 'The supply is turned round. It pulls both kinds away from the border. The zone grows, and nothing crosses. This is why a diode conducts one way only.', set: { supply: -5 }, lit: ['zone', 'supply'], offer: ['supply'] },
    { title: 'Not a straight line', text: 'Move the supply slowly up from zero. For a while nothing happens, and then the current rises steeply. A diode does not follow Ohm’s law.', technical: 'I = Iₛ × (e^(V/nV_T) − 1). At room temperature, about 60 mV more gives ten times the current in an ideal junction.', set: { supply: 1 }, offer: ['supply'] },
    { title: 'Light', text: 'In an LED, electrons give up energy as light when they fall into holes. Blue light carries more energy than red, so a blue LED needs more voltage. Try the colours.', technical: 'The energy of a photon in electronvolts is about 1240 divided by the wavelength in nanometres.', set: { kind: 'blue', supply: 5 }, lit: ['light', 'zone'], offer: ['kind', 'supply'] },
  ],
})

const inputName = 'Input voltage'
const transistorSwitch = define<ReturnType<typeof transistor>>({
  id: 'transistor-switch', size: [860, 400], Scene: TransistorScene, Beside: TransistorCurve,
  look: 'A lamp on 5 volts, with a transistor in its path. The input on the left is weak, and it decides whether the lamp lights. On the right, the same transistor is cut open.',
  together: 'The lamp and the main path of the transistor stand in series. A small voltage or current at the input opens that path. So a signal too weak to light a lamp can switch one.',
  change: ['Raise the input of an NPN transistor beyond about 0.7 volts, and the lamp begins to glow.', 'Between off and fully on, the transistor takes part of the voltage and gets warm. Switches avoid that range, amplifiers use it.', 'A PNP transistor works the other way round: a low input switches it on.', 'A MOSFET needs voltage at its gate, and practically no current.'],
  limits: 'Simple textbook models: a gain of 100 for the bipolar transistors, 0.2 V left when fully on, and a MOSFET that begins to open at 1.5 V. The lamp counts as a fixed 100 Ω resistor. Real parts vary a lot, even within one type.',
  parameters: [{ key: 'kind', name: 'Transistor', type: 'choice', value: 'npn', options: [['npn', 'NPN'], ['pnp', 'PNP'], ['mosfet', 'MOSFET']] }, { key: 'input', name: inputName, type: 'range', value: 0, min: 0, max: 5, step: 0.05, show: (v) => `${v.toFixed(2)} V` }],
  model: { kind: 'still', state: (p) => transistor(p.kind as TransistorKind, p.input as number) },
  readings: (s) => [['Lamp', si(s.amps, 'A')], [s.kind === 'mosfet' ? 'Gate' : 'Base', s.kind === 'mosfet' ? 'about 0 A' : si(s.control, 'A')], ['Left across it', si(s.left, 'V')], ['Heat in it', si(s.heat, 'W')]],
  says: (s) => s.region === 'off' ? (s.kind === 'pnp' ? 'Off. The input is too close to the supply, so nothing flows out of the base.' : 'Off. The input is too low to open the path.') : s.region === 'on' ? 'Fully on. The transistor keeps very little of the voltage, so it stays cool.' : `Half open. ${s.kind === 'mosfet' ? 'The channel is still thin' : `The lamp gets about 100 times the base current`}, and the transistor turns ${si(s.heat, 'W')} into heat.`,
  legend: [{ tone: 'violet', mark: 'line', text: 'Input: weak, and in control' }, { tone: 'amber', mark: 'dash', text: 'Main current through the lamp' }, { tone: 'cyan', mark: 'fill', text: 'n-type' }],
  components: [
    { id: 'input', name: 'Input', purpose: 'The weak signal that is in control.', how: 'It could come from a sensor or from a pin of a microcontroller. For bipolar transistors a resistor limits the base current.', connects: 'It leads to the base or the gate.', fails: 'Left unconnected, the gate of a MOSFET picks up stray charge, and the lamp does what it likes.', topic: 'gpio', now: (s) => `${s.input.toFixed(2)} V${s.kind === 'mosfet' ? '' : `, ${si(s.control, 'A')}`}` },
    { id: 'transistor', name: 'Transistor', purpose: 'Opens and closes the main path.', how: 'It has three terminals. Between two of them runs the main current. The third one controls it.', connects: 'Between lamp and ground for NPN and MOSFET, between supply and lamp for PNP.', fails: 'Too much current or heat often leaves it stuck on.', term: 'transistor', topic: 'diodes-transistors', now: (s) => `${{ off: 'Off', between: 'Partly open', on: 'Fully on' }[s.region]}, with ${si(s.left, 'V')} across it` },
    { id: 'lamp', name: 'Lamp', purpose: 'The load: whatever should be switched.', how: 'It needs up to 50 mA, more than many chips can give from a pin.', connects: 'In series with the transistor, so both carry the same current.', topic: 'actuators', now: (s) => `${Math.round(s.light * 100)}% of full current` },
    { id: 'inside', name: 'Inside the transistor', purpose: 'Shows why it works.', how: 'A bipolar transistor is a sandwich with a very thin middle, the base. Charge that enters the base opens the way for about a hundred times as much. In a MOSFET, a voltage on the insulated gate gathers electrons below it, and they form a bridge, the channel.', connects: 'The same trick, billions of times on one chip, makes a processor.', term: 'mosfet', topic: 'semiconductor-materials', now: (s) => (s.region === 'off' ? 'No path through the middle' : `${si(s.amps, 'A')} passes`) },
  ],
  steps: [
    { title: 'Off', text: 'The input is at 0 volts. The path through the transistor is closed, so the lamp stays dark, although the 5 volts are always there.', lit: ['input', 'transistor'] },
    { title: 'A small current', text: 'At 1.6 volts a tiny current flows into the base. It lets about a hundred times as much through the lamp, which glows a little.', technical: 'I_C = β × I_B, with β = 100 here. The base current is (1.6 V − 0.7 V) ÷ 4.7 kΩ = 0.19 mA.', set: { input: 1.6 }, lit: ['input', 'inside'], offer: ['input'] },
    { title: 'Fully on', text: 'More input does not help any further: the lamp already gets almost all of the 5 volts. This is how a transistor is used as a switch: either off, or fully on.', technical: 'This is saturation. The lamp limits the current, not the transistor, and V_CE falls to about 0.2 V.', set: { input: 4 }, lit: ['lamp', 'transistor'], offer: ['input'] },
    { title: 'Upside down: PNP', text: 'A PNP transistor stands above the lamp. It switches on when its input is low, because then current can flow out of its base.', set: { kind: 'pnp', input: 0 }, lit: ['transistor', 'inside'], offer: ['input'] },
    { title: 'Voltage alone: MOSFET', text: 'The gate is insulated, so no steady current is needed at all. Enough voltage gathers electrons under the gate, and they form a channel. Nearly every transistor in a chip is of this kind.', set: { kind: 'mosfet', input: 3.3 }, lit: ['inside'], offer: ['input'] },
    { title: 'From one switch to a processor', text: 'Off and on can stand for 0 and 1. A few such switches make a logic gate, a few gates can add, and some billion of them make a processor.', lit: ['transistor'], set: { kind: 'mosfet', input: 5 }, offer: ['kind', 'input'] },
  ],
})

const amplifierStage = define<ReturnType<typeof amplifier>>({
  id: 'transistor-amplifier', size: [860, 300], Scene: AmplifierScene,
  look: 'A small wave goes into one transistor stage, and a larger one comes out. The stage runs on 9 volts.',
  together: 'The transistor is held half open. The input opens it a little more or a little less, and the current through the upper resistor follows. That turns a small change of voltage into a large one. It is also turned upside down, because more current means less voltage left over.',
  change: ['More gain makes the output larger, until it hits the supply or the ground.', 'What hits a limit is cut off flat. You would hear it as distortion.', 'Rest the output in the middle, and it has the same room above and below.'],
  limits: 'An idealised stage with exact gain and hard limits. Real stages bend the wave a little before they clip, and they are slower at high frequencies.',
  parameters: [{ key: 'signal', name: 'Input wave', type: 'range', value: 200, min: 10, max: 500, step: 10, show: (v) => `±${v} mV` }, { key: 'gain', name: 'Gain', type: 'range', value: 10, min: 2, max: 30, show: (v) => `${v} times` }, { key: 'rest', name: 'Output at rest', type: 'range', value: 4.5, min: 1, max: 8, step: 0.5, show: (v) => `${v.toFixed(1)} V` }],
  model: { kind: 'clock', state: (p, t) => amplifier(p.signal as number, p.gain as number, p.rest as number, t), length: 3, rate: 0.5, loop: true, step: 0.05, show: (t) => `${t.toFixed(2)} cycles` },
  readings: (s) => [['Input', si(s.input, 'V')], ['Output', si(s.output, 'V')], ['Swing', `±${si(s.swing, 'V')}`]],
  says: (s) => s.high || s.low ? `The wave needs more room than there is, so it is cut off at the ${s.high && s.low ? 'top and the bottom' : s.high ? 'top' : 'bottom'}.` : `${s.millivolts} mV × ${s.gain} = ${si(s.swing, 'V')}. It fits between ground and 9 V, so the shape stays the same.`,
  legend: [{ tone: 'violet', mark: 'line', text: 'Input' }, { tone: 'amber', mark: 'line', text: 'Output' }, { tone: 'rose', mark: 'dash', text: 'What was cut off' }],
  components: [
    { id: 'input', name: 'Input wave', purpose: 'A weak signal, from a microphone or an antenna for example.', how: 'It carries the information, and hardly any energy.', topic: 'analog-digital-signals', now: (s) => si(s.input, 'V') },
    { id: 'stage', name: 'Transistor stage', purpose: 'Lets the weak signal steer the energy of the supply.', how: 'The transistor works between off and fully on. The two resistors set how strongly the output follows the input.', connects: 'The energy in the output comes from the 9 V supply. A transistor makes nothing out of nothing.', fails: 'Resting too high or too low, it clips one half of the wave.', term: 'transistor', topic: 'diodes-transistors', now: (s) => `Enlarges ${s.gain} times, upside down` },
    { id: 'output', name: 'Output wave', purpose: 'The same shape, larger.', how: 'It moves around its resting voltage, and can never leave the range between ground and supply.', topic: 'analog-digital-signals', now: (s) => si(s.output, 'V') },
  ],
  steps: [
    { title: 'Larger, and upside down', text: 'The input moves by 200 millivolts. The output moves by 2 volts, ten times as much. When the input goes up, the output goes down.', lit: ['input', 'output'] },
    { title: 'Where the energy comes from', text: 'The input does not become stronger. It only steers how much of the supply’s energy reaches the output.', lit: ['stage'] },
    { title: 'Too much', text: 'With a gain of 30 the output would need more than 9 volts. It hits the limits, and the tops and bottoms are cut off.', set: { gain: 30 }, lit: ['output'], offer: ['gain', 'signal'] },
    { title: 'Find the middle', text: 'Here the output rests at 2 volts. There is little room below, so only one side is cut off. Move it until the whole wave fits.', set: { rest: 2, gain: 20 }, lit: ['stage', 'output'], offer: ['rest'] },
  ],
})

const gateRule: Record<CmosGate, string> = { not: 'NOT turns its input round.', nand: 'NAND gives 0 only when both inputs are 1.', nor: 'NOR gives 1 only when both inputs are 0.' }
const toGates = define<ReturnType<typeof cmos>>({
  id: 'transistors-to-gates', size: [830, 420], Scene: CmosScene,
  look: 'A logic gate made of transistors. The upper ones can join the output to the supply, the lower ones to ground. The table on the right shows every case.',
  together: 'The upper and the lower transistors are opposites. A 0 closes an upper switch and opens a lower one, a 1 does the reverse. So the output is always joined to one side and never to both.',
  change: ['Flip an input, and one switch opens as its partner closes.', 'In a NAND gate the lower two stand in series, so both must conduct to pull the output down.', 'In a NOR gate the upper two stand in series, so both inputs must be 0 to pull it up.'],
  limits: 'Transistors are drawn as perfect switches. In a real gate both conduct for a brief moment while they change over, and charging the wires takes time and energy. That is where most of the heat of a processor comes from.',
  parameters: [{ key: 'gate', name: 'Gate', type: 'choice', value: 'not', options: [['not', 'NOT'], ['nand', 'NAND'], ['nor', 'NOR']] }, { key: 'a', name: 'Input A', type: 'switch', value: false }, { key: 'b', name: 'Input B', type: 'switch', value: false, when: (p) => p.gate !== 'not' }],
  model: { kind: 'still', state: (p) => cmos(p.gate as CmosGate, p.a as boolean, p.b as boolean) },
  readings: (s) => [['Output', String(Number(s.out))], ['To the supply', s.up ? 'joined' : 'open'], ['To ground', s.down ? 'joined' : 'open']],
  says: (s) => `${gateRule[s.gate]} Now there is a path from the output to ${s.up ? 'the supply, so it is 1' : 'ground, so it is 0'}.`,
  legend: [{ tone: 'mint', mark: 'line', text: 'Joined to where the output gets its value' }, { tone: 'plain', mark: 'line', text: 'No path' }],
  components: [
    { id: 'inputs', name: 'Inputs', purpose: 'The questions put to the gate.', how: 'Each input goes to two gates at once: one of an upper and one of a lower transistor.', term: 'bit', topic: 'logic-gates' },
    { id: 'p', name: 'Upper transistors, p-type', purpose: 'Pull the output up to 1.', how: 'They conduct when their input is 0. The small circle on the symbol says “reversed”.', connects: 'Between the supply and the output.', term: 'mosfet', topic: 'diodes-transistors', now: (s) => (s.up ? 'They join the output to the supply' : 'No path to the supply') },
    { id: 'n', name: 'Lower transistors, n-type', purpose: 'Pull the output down to 0.', how: 'They conduct when their input is 1.', connects: 'Between the output and ground.', term: 'mosfet', topic: 'diodes-transistors', now: (s) => (s.down ? 'They join the output to ground' : 'No path to ground') },
    { id: 'supply', name: 'Supply', purpose: 'Stands for 1.', how: 'About one volt in a modern processor.', topic: 'power-regulation' },
    { id: 'ground', name: 'Ground', purpose: 'Stands for 0.', how: 'The common return for every gate on the chip.', topic: 'logic-gates' },
    { id: 'output', name: 'Output', purpose: 'The answer.', how: 'It drives the inputs of the next gates. As those are insulated, it only has to charge and discharge them.', term: 'cmos', topic: 'logic-gates', now: (s) => `It is ${Number(s.out)}` },
  ],
  steps: [
    { title: 'Two switches make NOT', text: 'The input is 0. The upper transistor conducts and joins the output to the supply. The lower one is open. So 0 becomes 1.', lit: ['p', 'output'], offer: ['a'] },
    { title: 'Never both', text: 'Now the input is 1, and the two have swapped roles. One of them is always open, so no current runs straight from the supply to ground. That is why chips with billions of transistors do not melt at rest.', technical: 'The pairing is called [[cmos]]. Power is spent mostly when gates switch: P = α × C × V² × f.', set: { a: true }, lit: ['n', 'output'], offer: ['a'] },
    { title: 'Four switches make NAND', text: 'The lower two stand one after the other, so both inputs must be 1 to reach ground. In every other case at least one upper transistor holds the output at 1.', set: { gate: 'nand', a: true, b: true }, lit: ['n', 'output'], offer: ['a', 'b'] },
    { title: 'From here to a processor', text: 'Every other gate can be built from NAND gates alone. Gates make adders, adders make an arithmetic unit, and with memory and a clock it becomes a processor.', set: { gate: 'nand', a: true }, lit: ['output'], offer: ['gate', 'a', 'b'] },
  ],
})

export const visualizations: Visualization[] = [ohmsLaw, seriesParallel, electronFlow, basicParts, pnJunction, transistorSwitch, amplifierStage, toGates, componentModels, boardModel, filterResponse, opAmpGain, buckConverter, batteryCharging, chipMaking, boardMaking]
