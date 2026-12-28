import type { BankQuestion, Choice } from '../../types'

const right = (text: string, why: string): Choice => ({ text, why, right: true })
const wrong = (text: string, why: string): Choice => ({ text, why })

export default [
  /* ---- Charge ---- */
  {
    id: 'bank:electric-charge.wire-neutral', topic: 'electric-charge', lesson: 'what-is-electricity', level: 1, form: 'truefalse', right: false,
    prompt: 'While current flows through a copper wire, the wire is negatively charged, because it is full of moving electrons.',
    why: 'The wire stays neutral. Electrons enter one end as fast as they leave the other, and the nuclei in the metal balance every one of them. What changes is that the electrons move, not how many there are.',
  },
  {
    id: 'bank:electric-charge.torch-order', topic: 'electric-charge', lesson: 'what-is-electricity', level: 1, form: 'order',
    prompt: 'You switch on a torch with a filament lamp. Put the events in order.',
    items: ['The switch closes and completes the loop', 'The push of the battery reaches every part of the loop', 'Electrons everywhere in the loop begin to drift', 'Electrons hand energy to the atoms of the filament', 'The filament is hot enough to glow'],
    why: 'Without a complete loop there is no push along the wire, without a push no drift, and without drifting electrons nothing heats the filament. Glowing comes last because the metal first has to get hot.',
  },
  /* ---- Voltage, current, resistance ---- */
  {
    id: 'bank:voltage-current-resistance.led-at-12', topic: 'voltage-current-resistance', lesson: 'voltage-current-resistance', level: 1, form: 'blanks',
    prompt: 'Choose the resistor for a white LED on a 12 V supply. The LED holds 3 V, and 20 mA should flow.',
    text: 'The resistor has to take ___ V. At 20 mA that needs a resistance of ___ Ω.', gaps: [['9'], ['450']],
    why: 'The supply gives 12 V and the LED keeps 3 V, so 9 V are left for the resistor. Ohm’s law then gives 9 V / 0.02 A = 450 Ω.',
  },
  {
    id: 'bank:voltage-current-resistance.dark-led', topic: 'voltage-current-resistance', lesson: 'voltage-current-resistance', level: 2, form: 'trouble',
    prompt: 'A 5 V battery, a closed switch, a resistor and an LED are joined in one loop. The LED stays dark. You measure voltages with the power on.',
    tests: [{ do: 'Measure across the battery', shows: 'The full 5.0 V' }, { do: 'Measure across the closed switch', shows: 'A steady 0 V' }, { do: 'Measure across the resistor', shows: 'A steady 0 V' }, { do: 'Measure across the LED', shows: 'The full 5.0 V' }],
    answers: [
      wrong('The battery is empty', 'An empty battery would not hold 5.0 V.'),
      wrong('The switch makes no contact', 'Then the full 5 V would stand across the switch, because the gap would be there.'),
      right('The LED is broken or the wrong way round', 'No current flows, so the resistor takes nothing, and the whole voltage stands across the place where the loop is interrupted.'),
      wrong('The resistor is broken inside', 'Then the 5 V would be found across the resistor and not across the LED.'),
    ],
    why: 'In a loop without current, every whole part shows 0 V, and the full voltage appears across the gap. Here the gap is in the LED.',
  },
  {
    id: 'bank:voltage-current-resistance.bench-led', topic: 'voltage-current-resistance', lesson: 'voltage-current-resistance', level: 1, form: 'lab', experiment: 'led-circuit',
    prompt: 'Build the LED circuit on the bench, and find a resistor that lets between 12 and 18 mA flow from the 9 V battery. Predict the value before you try it.',
    why: 'A red LED keeps about 2 V, so the resistor takes about 7 V. For 15 mA that means roughly 470 Ω. The resistor sets the current, because the voltage of the LED hardly changes.',
  },
  /* ---- Semiconductors ---- */
  {
    id: 'bank:semiconductor-materials.what-it-does', topic: 'semiconductor-materials', lesson: 'what-is-a-semiconductor', level: 2, form: 'match',
    prompt: 'What does each of these do to silicon?',
    pairs: [['A little phosphorus', 'Leaves spare electrons that can move'], ['A little boron', 'Leaves bonds with an electron missing'], ['A border between p-type and n-type', 'Lets current through in one direction only'], ['Heat in pure silicon', 'Shakes some electrons out of their bonds']],
    why: 'Phosphorus brings five outer electrons, one more than the bonds need. Boron brings three, one too few. At the border the two kinds of carrier cancel out and leave an empty zone that opens for one direction. Heat frees a few electrons even without doping.',
  },
  {
    id: 'bank:semiconductor-materials.heat-opposite', topic: 'semiconductor-materials', lesson: 'what-is-a-semiconductor', level: 2, form: 'truefalse', right: true,
    prompt: 'Warming a piece of pure silicon makes it conduct better, while warming a piece of copper makes it conduct worse.',
    why: 'Copper already has all the free electrons it will ever have, and heat only gets in their way. Pure silicon has hardly any, and heat sets more of them free.',
  },
  {
    id: 'bank:semiconductor-materials.reverse-zone', topic: 'semiconductor-materials', lesson: 'what-is-a-semiconductor', level: 2, form: 'diagram', right: 'zone',
    prompt: 'A diode is connected the wrong way round: plus on the n side. Which part of the drawing grows wider and stops the current?',
    diagram: { label: 'A p–n junction between two connections, with plus on the n side', nodes: { minus: ['Minus connection', 0, 0, 'matter'], p: ['p-type silicon', 1, 0, 'logic'], zone: ['Empty zone', 2, 0], n: ['n-type silicon', 3, 0, 'connection'], plus: ['Plus connection', 4, 0, 'matter'] }, links: ['minus<>p', 'p<>zone', 'zone<>n', 'n<>plus'] },
    why: 'Holes are pulled towards minus and electrons towards plus, both away from the border. The strip without free charge gets wider, and with nothing to carry it no current flows.',
  },
  /* ---- Transistors ---- */
  {
    id: 'bank:diodes-transistors.switching-on', topic: 'diodes-transistors', lesson: 'what-is-a-transistor', level: 2, form: 'order',
    prompt: 'An n-channel MOSFET is switched on. Put the steps in order.',
    items: ['The gate is made positive', 'Holes under the gate are pushed away', 'Electrons gather under the insulator', 'A channel joins source and drain', 'Current flows through the load'],
    why: 'The field of the gate first clears the holes away and then draws electrons in. Only when that layer reaches both source and drain is there a path, and only then can the load get its current.',
  },
  {
    id: 'bank:diodes-transistors.two-kinds', topic: 'diodes-transistors', lesson: 'what-is-a-transistor', level: 2, form: 'multi',
    prompt: 'Which statements about a MOSFET and a bipolar transistor are right?',
    answers: [
      right('Both let a small signal control a larger current', 'That is what makes both of them transistors.'),
      right('A bipolar transistor needs a base current for as long as it is on', 'Its base takes a steady current, a fraction of the load current.'),
      right('A MOSFET holds its state with almost no current into the gate', 'The gate is insulated and works by its field.'),
      wrong('The gate of a MOSFET touches the channel and feeds electrons into it', 'An insulator lies between them. The electrons of the channel come from the silicon.'),
      wrong('The energy for the load arrives through the gate or the base', 'It comes from the supply. The control connection only decides about it.'),
    ],
    why: 'Both are controlled switches or amplifiers. They differ in how they are controlled: a bipolar transistor by a current, a MOSFET by a voltage. In neither does the control signal supply the load.',
  },
  {
    id: 'bank:diodes-transistors.bench-base', topic: 'diodes-transistors', lesson: 'what-is-a-transistor', level: 2, form: 'lab', experiment: 'transistor-switch',
    prompt: 'Build the transistor switch on the bench. Then make the base resistor larger, step by step, and find out from which value on the LED gets darker.',
    why: 'The transistor passes on its base current multiplied by its gain. While that is more than the LED branch can take, the transistor is fully on. Once the base current is too small, the transistor itself limits the current, and takes part of the voltage.',
  },
  {
    id: 'bank:diodes-transistors.backwards', topic: 'diodes-transistors', lesson: 'inside-a-mosfet', level: 3, form: 'trouble',
    prompt: 'A single n-channel MOSFET is meant to separate a battery from its charger. It is switched off, but the battery is still being charged.',
    tests: [{ do: 'Measure the voltage between gate and source', shows: 'A steady 0 V' }, { do: 'Measure the voltage across the transistor while the current flows', shows: 'About 0.7 V' }, { do: 'Turn the transistor round and try again', shows: 'No current from the charger to the battery' }],
    answers: [
      wrong('The transistor has melted and is a short circuit', 'A short would show almost no voltage, and would conduct in both directions.'),
      wrong('Nothing holds the gate, so it drifts and opens the channel', 'The gate was measured at a firm 0 V, so there is no channel.'),
      right('The body diode conducts from source to drain', '0.7 V is typical of a silicon diode, and turning the part round turns the diode as well.'),
      wrong('The threshold voltage of this part is very low', 'With 0 V on the gate the channel of an ordinary enhancement type is off, however low its threshold.'),
    ],
    why: 'Every such MOSFET contains a diode between source and drain that no gate can switch off. Battery protection therefore uses two transistors, one for each direction.',
  },
  {
    id: 'bank:diodes-transistors.on-loss', topic: 'diodes-transistors', lesson: 'inside-a-mosfet', level: 2, form: 'blanks',
    prompt: 'A MOSFET has an on-resistance of 0.02 Ω at your gate voltage, and carries 5 A.',
    text: 'The voltage across it is ___ V, and it turns ___ W into heat.', gaps: [['0.1', '.1'], ['0.5', '.5', '1/2']],
    why: 'Voltage is resistance times current: 0.02 × 5 = 0.1 V. Power is voltage times current: 0.1 × 5 = 0.5 W. This holds while it is fully on. During each change it loses more.',
  },
  {
    id: 'bank:diodes-transistors.half-voltage', topic: 'diodes-transistors', lesson: 'inside-a-mosfet', level: 2, form: 'truefalse', right: true,
    prompt: 'If a CMOS chip ran at the same clock rate with half the supply voltage, its switching power would fall to about a quarter.',
    why: 'Switching power is proportional to C × V² × f. Half the voltage gives a quarter of the square. In practice a chip at a lower voltage also has to run more slowly, which saves even more.',
  },
  /* ---- Circuit analysis ---- */
  {
    id: 'bank:circuit-analysis.split', topic: 'circuit-analysis', lesson: 'kirchhoff-laws', level: 3, form: 'blanks',
    prompt: 'A 10 V source feeds a resistor of 100 Ω. Behind it the path splits into 150 Ω and 300 Ω, which meet again and return to the source.',
    text: 'The source delivers ___ mA, and ___ V stand across the two branches.', gaps: [['50'], ['5']],
    why: '150 Ω and 300 Ω side by side act like 100 Ω. With the 100 Ω in front that makes 200 Ω, so 10 V / 200 Ω = 50 mA. The first resistor takes 5 V, and 5 V are left. The branches carry 33.3 and 16.7 mA, which add up to 50.',
  },
  {
    id: 'bank:circuit-analysis.minus', topic: 'circuit-analysis', lesson: 'kirchhoff-laws', level: 3, form: 'truefalse', right: true,
    prompt: 'If a current comes out negative at the end of a circuit calculation, it flows against the direction that you assumed at the beginning.',
    why: 'The direction you draw at the start is only a guess. The laws hold for either choice, and the sign tells you which way it really goes. A supply with a negative current is being fed by another one.',
  },
  {
    id: 'bank:circuit-analysis.brightest', topic: 'circuit-analysis', lesson: 'kirchhoff-laws', level: 3, form: 'diagram', right: 'a',
    prompt: 'Four equal lamps hang on one battery. Which of them shines brightest?',
    diagram: { label: 'A battery feeds one lamp, behind which the path splits: one branch with two lamps, one with a single lamp', nodes: { bat: ['Battery', 0, 0, 'matter'], a: ['Lamp A', 1, 0], b: ['Lamp B', 2, 0], d: ['Lamp D', 3, 0], c: ['Lamp C', 2, 1], back: ['Way back', 4, 1, 'matter'] }, links: ['bat>a', 'a>b', 'b>d', 'a>c', 'd>back', 'c>back'] },
    why: 'The whole current passes through lamp A before it splits. Lamp C then gets about two thirds of it, and B and D share the smaller rest, because their branch has twice the resistance.',
  },
  {
    id: 'bank:circuit-analysis.bench-load', topic: 'circuit-analysis', lesson: 'kirchhoff-laws', level: 3, form: 'lab', experiment: 'voltage-divider',
    prompt: 'Build the divider from two equal resistors on the bench and measure its middle. Then connect a load to the middle, and explain the new voltage with the current law.',
    why: 'Without a load, both resistors carry the same current and share the 9 V equally. The load takes current from the joint, so the upper resistor carries more than the lower one and takes more voltage. The middle sinks.',
  },
  {
    id: 'bank:circuit-analysis.hidden-source', topic: 'circuit-analysis', lesson: 'kirchhoff-laws', level: 3, form: 'short',
    prompt: 'An output shows 5.0 V with nothing connected, and 4.0 V with a load of 100 Ω. What does that say about the inside of the output? What would a load of 25 Ω get?',
    model: 'The output behaves like a source of 5.0 V with a resistance in series. At 4.0 V, the load of 100 Ω takes 40 mA, and 1.0 V is lost inside, so the inner resistance is 1.0 V / 40 mA = 25 Ω. With a load of 25 Ω, the two resistances are equal and share the voltage, so the load gets 2.5 V.',
    must: ['It acts like one voltage source with one series resistance', 'The missing volt at 40 mA gives 25 Ω', 'The load of 25 Ω gets half, 2.5 V'],
    why: 'Any network of sources and resistors looks like one source and one resistor from its two terminals. Two measurements are enough to find both.',
  },
  /* ---- Regulators ---- */
  {
    id: 'bank:power-regulation.radio-reset', topic: 'power-regulation', lesson: 'voltage-regulators', level: 3, form: 'trouble',
    prompt: 'A microcontroller with a radio is fed from 5 V through a 3.3 V linear regulator with a dropout of 1.2 V. It restarts whenever the radio begins to send.',
    tests: [{ do: 'Watch the input of the regulator on an oscilloscope during sending', shows: 'It stays at 5.0 V' }, { do: 'Watch the output at the same moment', shows: 'It dips to 2.6 V for 15 microseconds, then recovers' }, { do: 'Draw the same current steadily, with a resistor in place of the radio', shows: 'The output holds 3.3 V' }, { do: 'Touch the regulator after ten minutes', shows: 'It is barely warm' }],
    answers: [
      wrong('The regulator overheats and switches itself off', 'A part that is barely warm is far from its limit, and switching off would last much longer than microseconds.'),
      wrong('The input falls below what the regulator needs', 'The input stays at 5.0 V, and 4.5 V would be enough.'),
      right('There is too little capacitance at the output', 'The regulator needs some microseconds to answer. Until then only the capacitor can supply the sudden current.'),
      wrong('A linear regulator cannot supply a radio', 'With a steady load of the same size it holds 3.3 V, so it can deliver the current.'),
    ],
    why: 'A regulator corrects only after it has noticed a change. The short dip shows the time before the correction, and a larger capacitor close to the chip bridges it.',
  },
  {
    id: 'bank:power-regulation.less-heat', topic: 'power-regulation', lesson: 'voltage-regulators', level: 3, form: 'multi',
    prompt: 'A linear regulator makes 3.3 V from 12 V and gets too hot. The load needs its current. Which changes reduce the heat in the regulator?',
    answers: [
      right('Feed it from 5 V instead of 12 V', 'It then holds back 1.7 V instead of 8.7 V, and stays above its dropout if that is small enough.'),
      right('Put a buck converter in its place', 'A switch that is fully on or fully off loses little, whatever the difference.'),
      wrong('Choose a linear type with a smaller dropout', 'Dropout is what it needs at least. The 8.7 V that are really there still have to be held back.'),
      wrong('Use a larger capacitor at the output', 'That smooths fast changes. The average current and voltage stay the same, and so does the heat.'),
    ],
    why: 'The heat is the difference between input and output, times the current. Only a smaller difference, a smaller current or another principle helps.',
  },
  {
    id: 'bank:power-regulation.bench-supply', topic: 'power-regulation', lesson: 'voltage-regulators', level: 3, form: 'lab', experiment: 'design-supply',
    prompt: 'Design the small power supply on the bench, with less than one volt of ripple. Find out what happens to the ripple when the load takes more current.',
    why: 'Between two peaks of the input, the capacitor alone feeds the load, and its voltage sinks. More current makes it sink faster, and more capacitance makes it sink more slowly. A regulator behind it has to live with the lowest point of the ripple.',
  },
  /* ---- Board basics ---- */
  {
    id: 'bank:pcb-fundamentals.steps', topic: 'pcb-fundamentals', lesson: 'from-schematic-to-board', level: 3, form: 'order',
    prompt: 'Put the steps from an idea to a finished order in the usual sequence.',
    items: ['Draw the schematic', 'Give every symbol its footprint', 'Place the parts on the board', 'Route the copper', 'Run the design rule check', 'Export the files for the factory'],
    why: 'Each step uses the result of the one before. Parts need a body before they can be placed, copper can only join parts that have a place, and the geometry can only be checked when the copper is there. The electrical rules check belongs to the schematic, before or after the footprints, but always before the layout.',
  },
  {
    id: 'bank:pcb-fundamentals.words', topic: 'pcb-fundamentals', lesson: 'from-schematic-to-board', level: 2, form: 'match',
    prompt: 'What is each of these on a circuit board?',
    pairs: [['Via', 'A plated hole that joins copper layers'], ['Solder mask', 'A coat that keeps solder away from the copper'], ['Silkscreen', 'Printed letters and outlines for people'], ['Footprint', 'The set of pads that fits one kind of part']],
    why: 'The four are easily confused because all of them surround the parts. Only the via and the pads of the footprint carry current. Mask and silkscreen are there for the solder and for people.',
  },
  /* ---- Datasheets ---- */
  {
    id: 'bank:component-datasheets.inside-temperature', topic: 'component-datasheets', lesson: 'reading-a-datasheet', level: 3, form: 'blanks',
    prompt: 'A small regulator wastes 0.4 W in a case where the air has 40 °C. Its datasheet gives a thermal resistance of 120 °C/W from chip to air.',
    text: 'The chip gets ___ °C warmer than the air and reaches about ___ °C.', gaps: [['48'], ['88']],
    why: 'Each watt warms the chip by 120 °C, so 0.4 W add 48 °C. Together with the 40 °C of the air that is 88 °C, which you then compare with the limit in the datasheet.',
  },
  {
    id: 'bank:component-datasheets.trust', topic: 'component-datasheets', lesson: 'reading-a-datasheet', level: 3, form: 'multi',
    prompt: 'You design a circuit that has to work with every part from the box. On which figures may you build?',
    answers: [
      right('The maximum on-resistance at your gate voltage', 'A limit in the table, with conditions that match yours, is a promise.'),
      right('The minimum current gain at your collector current', 'The unfavourable end of a guaranteed range covers every part.'),
      wrong('The value that a typical curve shows at your current', 'Curves come from sample parts. They show a trend and promise nothing.'),
      wrong('The current printed in large letters on the front page', 'It usually assumes perfect cooling of the case at 25 °C.'),
    ],
    why: 'Only guaranteed limits under stated conditions hold for every part. Typical values, curves and headlines describe some parts, or conditions that you do not have.',
  },
  {
    id: 'bank:component-datasheets.maximum', topic: 'component-datasheets', lesson: 'reading-a-datasheet', level: 3, form: 'truefalse', right: false,
    prompt: 'As long as a chip stays just below its absolute maximum ratings, all values in its table of electrical characteristics are guaranteed.',
    why: 'The absolute maximum only says where damage may begin. The promises in the table hold within the recommended operating conditions, or under the conditions written beside each value.',
  },
  /* ---- Transistor circuits ---- */
  {
    id: 'bank:transistor-circuits.base-resistor', topic: 'transistor-circuits', lesson: 'designing-a-transistor-switch', level: 3, form: 'blanks',
    prompt: 'A 3.3 V pin switches a load of 60 mA through a bipolar transistor. Plan with a gain of 10, and with 0.8 V between base and emitter.',
    text: 'The base needs ___ mA. The base resistor may be at most ___ Ω, rounded to a whole number.', gaps: [['6'], ['417', '416', '416.7']],
    why: 'A tenth of 60 mA is 6 mA. The resistor takes 3.3 − 0.8 = 2.5 V, and 2.5 V / 6 mA is about 417 Ω. You would take the next lower standard value, 390 Ω, and check that the pin can supply the current.',
  },
  {
    id: 'bank:transistor-circuits.glow-at-start', topic: 'transistor-circuits', lesson: 'designing-a-transistor-switch', level: 3, form: 'trouble',
    prompt: 'A microcontroller switches a lamp through a MOSFET. Each time the power comes on, the lamp glows weakly for about a second, and then goes out as it should.',
    tests: [{ do: 'Measure the gate during that second', shows: 'It wanders between 1 V and 2 V' }, { do: 'Measure the gate afterwards', shows: 'Exactly 0 V, and the lamp is dark' }, { do: 'Read the first line of the program', shows: 'It sets the pin to output, low' }],
    answers: [
      wrong('The MOSFET is damaged and always lets some current through', 'Afterwards the lamp is completely dark, so the MOSFET can close.'),
      right('Nothing holds the gate before the program sets the pin', 'Until then the pin is an input. A resistor from gate to ground would hold it at zero.'),
      wrong('The program switches the lamp on by mistake', 'Then the gate would stand firmly at the supply voltage, and not wander.'),
    ],
    why: 'A gate is a tiny capacitor without a way out. While no pin drives it, it takes up any stray charge. The pull-down resistor covers the time before the program runs.',
  },
  {
    id: 'bank:transistor-circuits.bench-relay', topic: 'transistor-circuits', lesson: 'designing-a-transistor-switch', level: 3, form: 'lab', experiment: 'design-relay-driver',
    prompt: 'Drive the relay on the bench. Compare the voltage at the transistor at the moment of switching off, with and without the diode across the coil.',
    why: 'The current of a coil cannot stop at once. Without a side path it drives the voltage up until something gives way, usually the transistor. The diode gives it a loop in which it can fade.',
  },
  /* ---- Op-amps ---- */
  {
    id: 'bank:op-amps.gain', topic: 'op-amps', lesson: 'op-amps-and-comparators', level: 3, form: 'blanks',
    prompt: 'In a non-inverting amplifier, 47 kΩ lead from the output to the minus input, and 1 kΩ from there to ground. The sensor gives 25 mV.',
    text: 'The gain is ___, and the output shows ___ V.', gaps: [['48'], ['1.2']],
    why: 'The gain is one plus the upper resistor divided by the lower one: 1 + 47 = 48. Forgetting the one gives 47. The output is 48 × 25 mV = 1.2 V.',
  },
  {
    id: 'bank:op-amps.who-decides', topic: 'op-amps', lesson: 'op-amps-and-comparators', level: 3, form: 'diagram', right: 'div',
    prompt: 'You exchange the amplifier chip for another type, and the gain stays the same. Which box decides about it?',
    diagram: { label: 'A sensor feeds the plus input of an op-amp. Its output goes to a converter, and through a resistor divider back to the minus input', nodes: { sensor: ['Sensor', 0, 0, 'machines'], amp: ['Op-amp', 1, 0, 'matter'], out: ['Output node', 2, 0], adc: ['Converter', 3, 0, 'logic'], div: ['Resistor divider', 2, 1, 'matter'] }, links: ['sensor>amp: plus input', 'amp>out', 'out>adc', 'out>div', 'div>amp: minus input'] },
    why: 'The op-amp pushes until the divided output equals the input. How far the output has to go for that depends only on the share the divider passes back, and so on its two resistors.',
  },
  {
    id: 'bank:op-amps.circuits', topic: 'op-amps', lesson: 'op-amps-and-comparators', level: 3, form: 'match',
    prompt: 'Which circuit fits which job?',
    pairs: [['Follower', 'Copy a voltage without loading its source'], ['Comparator with hysteresis', 'Switch a lamp at dusk without flickering'], ['Instrumentation amplifier', 'Amplify a small difference and ignore what both wires share'], ['Non-inverting amplifier', 'Turn 0 to 50 mV into 0 to 2.5 V']],
    why: 'A follower has a gain of one and takes almost no current. Hysteresis gives two limits, so noise at one of them does no harm. The instrumentation amplifier answers only to the difference. For a plain gain of 50, two resistors are enough.',
  },
  /* ---- Filters ---- */
  {
    id: 'bank:filters-resonance.raise-cutoff', topic: 'filters-resonance', lesson: 'filters-and-resonance', level: 3, form: 'multi',
    prompt: 'A low-pass filter made of one resistor and one capacitor also cuts off part of the signal you want. Which changes move its cutoff frequency up?',
    answers: [
      right('A resistor of half the value', 'The cutoff is one divided by 2π × R × C, so it doubles.'),
      right('A capacitor of half the value', 'R and C count equally, so this doubles the cutoff as well.'),
      wrong('A second, equal stage behind the first', 'That makes the slope steeper, and weakens the wanted signal even more.'),
      wrong('Resistor and capacitor exchanged in their places', 'That gives a high-pass with the same cutoff.'),
    ],
    why: 'Only the product of R and C sets the border. A smaller product means a faster filter with a higher cutoff.',
  },
  {
    id: 'bank:filters-resonance.numbers', topic: 'filters-resonance', lesson: 'filters-and-resonance', level: 3, form: 'blanks',
    prompt: 'A low-pass filter has 1.6 kΩ and 1 µF.',
    text: 'Its cutoff lies at about ___ Hz, to the nearest ten. Of noise at ten times that frequency, about ___ percent of the voltage is left.', gaps: [['100'], ['10', '9.95']],
    why: '1 / (6.28 × 1,600 × 0.000001) is about 99.5 Hz. Far above the border, a single stage weakens in proportion to the frequency, so ten times beyond it a tenth is left.',
  },
  {
    id: 'bank:filters-resonance.bench-filter', topic: 'filters-resonance', lesson: 'filters-and-resonance', level: 3, form: 'lab', experiment: 'design-filter',
    prompt: 'Design the low-pass filter on the bench. Then compare a tone well below your cutoff with one ten times above it.',
    why: 'To the slow tone the capacitor is nearly open, so it passes. To the fast one the capacitor is nearly a short circuit, and most of the voltage is lost across the resistor.',
  },
  /* ---- Protection ---- */
  {
    id: 'bank:circuit-protection.guards', topic: 'circuit-protection', lesson: 'protecting-a-circuit', level: 3, form: 'match',
    prompt: 'Which guard answers which fault best?',
    pairs: [['A spark from a finger at a USB socket', 'Suppressor diode right at the socket'], ['A crushed cable that heats up', 'Fuse at the start of the line'], ['A battery put in backwards', 'P-channel MOSFET in the plus line'], ['A live wire that touches a metal case', 'Protective earth, together with the breaker']],
    why: 'A spark lasts nanoseconds, so only a clamp is quick enough. An overloaded cable takes seconds to heat, and a fuse is made for that. Wrong polarity lasts and needs a valve that stays shut. The earth wire makes the breaker trip before anybody touches the case.',
  },
  {
    id: 'bank:circuit-protection.blows-at-plug', topic: 'circuit-protection', lesson: 'protecting-a-circuit', level: 3, form: 'trouble',
    prompt: 'A device has a 1 A fuse. About every tenth time it is plugged in, the fuse blows at once.',
    tests: [{ do: 'Measure the current while the device is working', shows: '0.4 A, at most 0.5 A' }, { do: 'Measure the resistance behind the fuse, without power', shows: 'It rises slowly to several kilohms' }, { do: 'Record the current while plugging in', shows: '35 A for about 300 microseconds' }],
    answers: [
      wrong('There is a short circuit behind the fuse', 'A short would show almost no resistance, and the fuse would blow every time.'),
      wrong('The device needs more current than the fuse allows', 'In operation it takes at most half of what the fuse carries for ever.'),
      right('The rush into the empty capacitors is too much for this fuse', 'For a moment the capacitors look like a short. The energy of that rush is close to what melts this fuse.'),
    ],
    why: 'A fuse has to survive the inrush as well as the normal current. A slow type of the same rating, or a part that limits the rush, solves it. A fuse of a much higher rating would no longer protect the wire.',
  },
  /* ---- Layout ---- */
  {
    id: 'bank:pcb-design.order', topic: 'pcb-design', lesson: 'pcb-layout', level: 3, form: 'order',
    prompt: 'You lay out a small sensor board with a USB plug, a regulator and a microcontroller with a radio. Put the work in the order that the lesson recommends.',
    items: ['Place plug, holes and antenna', 'Place protection, regulator and their capacitors along the way of the power', 'Turn and place the microcontroller', 'Set a capacitor at each of its supply pins', 'Route converter, crystal and USB', 'Route the rest and fill with ground'],
    why: 'What the case fixes comes first. Then the power is arranged like stations on a line, the chip takes the middle, and its helpers stand beside its pins. The sensitive connections get the best ways, and everything else takes what is left.',
  },
  {
    id: 'bank:pcb-design.what-drc-sees', topic: 'pcb-design', lesson: 'pcb-layout', level: 3, form: 'multi',
    prompt: 'Which faults does the design rule check of a layout program find by itself?',
    answers: [
      right('Two traces that are closer together than the factory allows', 'Distances are exactly what it measures.'),
      right('A connection of the schematic that has no copper yet', 'It compares the copper with the list of connections.'),
      wrong('A supply capacitor three centimetres from its chip', 'The connection exists and the gaps are right. That it is too far away needs a person to notice.'),
      wrong('A temperature sensor beside the warm regulator', 'The program knows nothing about heat or about the purpose of a part.'),
    ],
    why: 'The check compares geometry with limits and copper with the schematic. Whether a placement makes sense is outside its knowledge, so a checklist and another pair of eyes stay necessary.',
  },
  {
    id: 'bank:pcb-design.voltage-drop', topic: 'pcb-design', lesson: 'pcb-layout', level: 3, form: 'blanks',
    prompt: 'A trace of 0.8 mm width has about 0.6 mΩ for each millimetre. It carries 2 A to a load 50 mm away, and an equal trace leads back.',
    text: 'One way loses ___ mV, and both together lose ___ mV.', gaps: [['60'], ['120']],
    why: '50 mm × 0.6 mΩ makes 30 mΩ, and 30 mΩ × 2 A makes 60 mV. The way back counts as much as the way there. A wide ground area as return path would save most of the second half.',
  },
  /* ---- Signal integrity ---- */
  {
    id: 'bank:signal-integrity.return', topic: 'signal-integrity', lesson: 'signals-and-noise-on-boards', level: 4, form: 'truefalse', right: true,
    prompt: 'The return current of a fast signal flows mostly right beneath its trace, even where a straight line through the ground plane would be shorter.',
    why: 'At high speed the current takes the way with the smallest loop, because that has the least inductance. The way with the least resistance only decides at low frequencies.',
  },
  {
    id: 'bank:signal-integrity.short-enough', topic: 'signal-integrity', lesson: 'signals-and-noise-on-boards', level: 4, form: 'blanks',
    prompt: 'On your board a signal travels 17 cm in a nanosecond. Use the rule of one sixth of the rise time.',
    text: 'With edges of 3 ns, traces up to ___ cm behave like ordinary wires. With edges of 0.6 ns the limit is only ___ cm.', gaps: [['8.5'], ['1.7']],
    why: 'In 3 ns the edge covers 51 cm, and a sixth of that is 8.5 cm. With edges five times as fast, the limit is a fifth: 1.7 cm. The clock rate does not appear in the sum at all.',
  },
  {
    id: 'bank:signal-integrity.fails-the-chamber', topic: 'signal-integrity', lesson: 'signals-and-noise-on-boards', level: 4, form: 'trouble',
    prompt: 'A device without a radio sends out too much noise in the test chamber, at a multiple of its clock.',
    tests: [{ do: 'Run it from its battery, with the USB cable pulled out', shows: 'The noise falls far below the limit' }, { do: 'Look at the layout beneath the clock trace', shows: 'The ground plane is whole, without a slot' }, { do: 'Plug the cable in again, with the far end connected to nothing', shows: 'The noise is back' }],
    answers: [
      wrong('The return current of the clock has to go round a gap', 'The ground beneath the trace is whole, and the cable would make no difference to it.'),
      right('Noise from the board gets onto the cable, which acts as an antenna', 'The noise comes and goes with the cable, whatever is at its other end.'),
      wrong('The computer at the other end of the cable makes the noise', 'It is still there when the far end is connected to nothing.'),
    ],
    why: 'A cable is far longer than anything on the board, so a small unwanted voltage at the socket is enough to make it radiate. The cure is at the socket: a good ground connection and a filter right there.',
  },
  /* ---- Making boards ---- */
  {
    id: 'bank:pcb-manufacturing.bare-board', topic: 'pcb-manufacturing', lesson: 'how-boards-are-made', level: 3, form: 'order',
    prompt: 'Put the steps of making a bare board with four layers in order.',
    items: ['Etch the inner layers', 'Press all layers into one piece', 'Drill the holes', 'Plate the walls of the holes with copper', 'Etch the outer layers', 'Apply the solder mask', 'Test every connection with needles'],
    why: 'The inner layers must be finished before they disappear inside. Holes can only join layers that are already pressed together, and only plating makes them conduct. The mask goes on top of finished copper, and the test comes last.',
  },
  {
    id: 'bank:pcb-manufacturing.faults', topic: 'pcb-manufacturing', lesson: 'how-boards-are-made', level: 3, form: 'match',
    prompt: 'What causes each of these faults in assembly?',
    pairs: [['A small part stands on one end', 'The solder on one pad melts earlier'], ['A chip cracks from the inside', 'Water in the plastic turns to steam'], ['A ceramic capacitor has a hairline crack', 'The board was heated too quickly'], ['The paste does not leave the stencil', 'The opening is small compared with its walls']],
    why: 'Surface tension pulls on the side that is liquid first. Moisture needs room when it boils. Ceramic cannot follow quick changes of temperature. And paste sticks to the walls of an opening when their area is large compared with the opening itself.',
  },
  /* ---- Converters ---- */
  {
    id: 'bank:switching-converters.duty', topic: 'switching-converters', lesson: 'switching-converters', level: 3, form: 'blanks',
    prompt: 'Work out the share of on-time for two converters without losses.',
    text: 'A buck converter from 12 V to 3 V closes its switch for ___ percent of the cycle. A boost converter from 5 V to 20 V closes its switch for ___ percent.', gaps: [['25'], ['75']],
    why: 'For a buck the share is output divided by input: 3 / 12 = 25%. For a boost it is one minus input divided by output: 1 − 5 / 20 = 75%. The coil has to charge longer the further the voltage has to climb.',
  },
  {
    id: 'bank:switching-converters.coasting', topic: 'switching-converters', lesson: 'switching-converters', level: 3, form: 'diagram', right: 'low',
    prompt: 'In this buck converter, the switch towards the input has just opened. The current in the coil goes on. Which box has to begin to conduct now, so that this current can come round?',
    diagram: { label: 'A synchronous buck converter: input capacitor, two switches, coil, output capacitor and load', nodes: { cin: ['Input capacitor', 0, 0, 'matter'], high: ['High switch', 1, 0, 'logic'], low: ['Low switch', 1, 1, 'logic'], node: ['Switching node', 2, 0], coil: ['Coil', 3, 0, 'matter'], cout: ['Output capacitor', 4, 0, 'matter'], load: ['Load', 5, 0, 'machines'], gnd: ['Ground', 3, 1] }, links: ['cin>high', 'high>node', 'low>node', 'node>coil', 'coil>cout', 'cout>load', 'load>gnd', 'gnd>low'] },
    why: 'The current of a coil cannot stop at once. With the way from the input closed, it comes round from ground through the lower switch, and takes nothing from the input during this time.',
  },
  {
    id: 'bank:switching-converters.faster', topic: 'switching-converters', lesson: 'switching-converters', level: 3, form: 'truefalse', right: true,
    prompt: 'If a buck converter keeps its coil and its voltages, but switches twice as often, the ripple current in the coil is halved.',
    why: 'In each half as long cycle the current has only half the time to rise and fall. That is why faster converters can use smaller coils. The price is more switching losses.',
  },
  /* ---- Batteries ---- */
  {
    id: 'bank:battery-systems.charge', topic: 'battery-systems', lesson: 'battery-systems', level: 3, form: 'order',
    prompt: 'A very empty lithium-ion cell is charged. Put the phases in order.',
    items: ['A small current tests whether the cell recovers', 'The full charging current flows and the voltage climbs', 'The cell reaches 4.2 V and the charger holds it there', 'The current falls by itself', 'The charger switches off'],
    why: 'First the cell must show that it is healthy. Then steady current does most of the work, until the voltage limit is reached. From there on the voltage is held, and the shrinking current shows how full the cell is.',
  },
  {
    id: 'bank:battery-systems.how-long', topic: 'battery-systems', lesson: 'battery-systems', level: 3, form: 'blanks',
    prompt: 'A sensor takes 4 mA on average from a cell of 2,000 mAh. Count on 80% of the capacity.',
    text: 'You can use ___ mAh, and the sensor runs for about ___ hours.', gaps: [['1600', '1,600', '1 600'], ['400']],
    why: '80% of 2,000 mAh are 1,600 mAh. Divided by 4 mA that gives 400 hours, a little over two weeks. Halving the average current helps as much as doubling the cell.',
  },
  {
    id: 'bank:battery-systems.what-harms', topic: 'battery-systems', lesson: 'battery-systems', level: 3, form: 'multi',
    prompt: 'What harms a lithium cell, or shortens its life?',
    answers: [
      right('Charging it at five degrees below zero', 'Charging below freezing damages the cell for good.'),
      right('Leaving it full in a hot car all summer', 'Heat and a full charge together make it age quickly.'),
      right('Charging an iron phosphate cell to 4.2 V', 'That type is full at about 3.6 V, so this is a serious overcharge.'),
      wrong('Charging it again while it is still half full', 'Lithium cells have no such memory. Shallow cycles are gentler than deep ones.'),
      wrong('Feeding the device straight from the USB port during charging', 'That is how good designs do it, so that the charger can see when the cell is full.'),
    ],
    why: 'Cold while charging, heat, a high voltage for a long time, and a charger for the wrong chemistry do the harm. Topping up a half-full cell does not.',
  },
] satisfies BankQuestion[]
