import type { Lesson } from '../../types'
import { cite } from '../../sources'
import { ask, ponder, right, simply, technically, wrong } from '../../write'

export default {
  id: 'what-is-a-transistor',
  intro: {
    what: 'A [[transistor]] is a switch worked by electricity instead of a finger. It has three connections. A small signal on one of them decides how much current passes between the other two.',
    why: 'Before it, electronic switches were glowing glass tubes or clicking metal contacts. Both wore out, and both were slow and large. In December 1947 a team at Bell Labs showed that a small crystal could do the job.',
    problem: 'To build something that computes, you need switches that can **control other switches**, quickly, cheaply and without wearing out. A transistor’s output is an electrical signal, exactly what the next transistor needs as its input.',
    where: 'Everywhere. A phone’s main chip has billions. In 1971 the first commercial microprocessor had about 2,250, and by 2020 Apple’s M1 laptop chip had 16 billion. Larger single ones drive motors, dim lamps, charge batteries and amplify sound.',
    engineer: 'It does two jobs that nothing else does as well: switching and amplifying. Every digital circuit is the first, and most analog circuits are the second.',
  },
  simple: [
    { type: 'statement', text: 'Think of a garden tap. You turn the handle gently, and a strong flow of water starts or stops.' },
    'Your hand does not provide the water. It only **controls** it. A small effort on the handle decides what happens to a large flow in the pipe. That is a transistor: one connection is the handle, and the other two are the ends of the pipe.',
    'Turn the handle fully one way or the other and you have a **switch**. Computers use transistors like this, always fully on or fully off. Turn it part way, following a tune, and the flow follows the tune too, only much stronger. That is an **amplifier**, and it is how a whisper from a microphone becomes a voice in a loudspeaker.',
    'Now the step that made computers possible. The flow from one tap can turn the handle of the next. Taps controlling taps controlling taps, billions of them, with no hands anywhere.',
    { type: 'note', title: 'Where the picture stops being true', text: 'Turning a tap takes a steady effort from your hand. In the most common kind of transistor, holding the switch on takes almost nothing. Electricity is needed only to change it from off to on, or back again.' },
  ],
  fundamentals: [
    'There are several kinds. This lesson uses the [[mosfet|MOSFET]], because nearly every transistor ever made is one. The name is short for metal-oxide-semiconductor field-effect transistor, and each word will make sense shortly.',
    { type: 'concepts', items: [
      { name: 'Source', body: 'The connection where the moving charge starts.' },
      { name: 'Drain', body: 'The connection where it leaves.' },
      { name: 'Gate', body: 'The handle. It sits above the silicon, separated by an extremely thin layer of insulator, so no current flows into it.' },
      { name: 'Channel', body: 'The path between source and drain. It exists only when the gate calls it into being.' },
      { name: 'Threshold voltage', body: 'The gate voltage at which the channel begins to form. Often between a third of a volt and a few volts.', term: 'threshold' },
      { name: 'Doped regions', body: 'The transistor is built from n-type and p-type [[semiconductor|silicon]]: silicon with spare electrons, and silicon with spare holes.', term: 'doping' },
    ] },
    { type: 'visual', visual: 'mosfet', caption: 'A cross-section, not to scale. In a modern chip the whole drawing would be a few dozen nanometres wide, thousands of times thinner than a hair. Raise the gate voltage slowly and look for the moment the two islands join.' },
  ],
  inside: [
    'The gate never touches the silicon. It works through an electric field, which is where “field-effect” comes from.',
    { type: 'walk', title: 'Switching on', diagram: {
      label: 'The gate sits above the oxide and the p-type body, with n-type source and drain on either side and a load above the drain.',
      nodes: { gate: ['Gate', 1, 0, 'matter'], oxide: ['Oxide insulator', 1, 1], source: ['Source, n-type', 0, 2, 'connection'], channel: ['Channel', 1, 2, 'connection'], drain: ['Drain, n-type', 2, 2, 'connection'], load: ['Load and supply', 2, 1, 'matter'] },
      links: ['gate>oxide: field', 'oxide>channel: attracts', 'source>channel: electrons', 'channel>drain', 'drain>load'],
    }, steps: [
      { title: 'Off', body: 'Source and drain are two islands of n-type silicon in a sea of p-type. Between them there is nothing to carry electrons, so nothing flows.', technical: 'Each island forms a p–n junction with the body, and the drain junction is reverse biased. Only leakage flows.', at: ['source', 'drain'] },
      { title: 'A voltage on the gate', body: 'The gate is made positive. Positive attracts negative, so electrons in the silicon below are drawn up towards it. They cannot reach it, because the insulator is in the way.', technical: 'The gate, oxide and silicon form a capacitor. Charging it takes a brief current, and after that the gate draws essentially none.', at: ['gate', 'oxide'] },
      { title: 'The surface fills up', body: 'First the holes are pushed away. Then electrons gather in a thin layer right under the gate.', technical: 'At the [[threshold]] voltage the electron density at the surface matches the hole density deep in the body. This is called strong inversion: the surface has become n-type.', at: ['oxide', 'channel'] },
      { title: 'The islands join', body: 'That layer of electrons touches both islands. There is now a path from one to the other, and current flows through the load.', technical: 'With a small drain voltage the channel acts as a resistor set by the gate. With a larger one, it pinches off near the drain and the current saturates.', at: ['source', 'channel', 'drain', 'load'] },
      { title: 'Off again', body: 'Remove the gate’s charge and the electrons drift apart. The path is gone, in well under a billionth of a second in a modern chip.', technical: 'Switching speed is limited by how quickly the gate capacitance can be charged and discharged through the resistance of whatever drives it.', at: ['gate', 'source', 'drain'] },
    ] },
    'So the input is a voltage on the gate, and the output is a path between source and drain. Almost no energy passes from one to the other. The energy for the load comes from the supply.',
  ],
  deep: [
    ...simply(
      'If there is an n-channel transistor, is there a p-channel one? Yes, a mirror image. It switches on when its gate is **low** instead of high. Put one of each together, one above the other, and connect their gates. Whatever the input, exactly one of them is on. That pairing is called [[cmos|CMOS]], and it is how nearly all chips are built, because at rest almost no current flows.',
      'Then why do chips get hot? Because they are rarely at rest. Each time a transistor switches, a tiny amount of charge is moved and its energy becomes heat. A tiny amount, times billions of transistors, times billions of times a second, is enough to fry an egg.',
      { type: 'expand', title: 'What does “3 nanometre” mean?', text: 'It used to be a real measurement of the transistor’s gate. Today it is a name for a generation of manufacturing, like a model number, and no part of the transistor is exactly that size. Smaller numbers still mean more transistors in the same area.' },
    ),
    ...technically(
      'A useful first model of the current in saturation is the square law, where k collects the transistor’s geometry and material:',
      { type: 'formula', tex: 'I_D = \\tfrac{1}{2}\\,k\\,(V_{GS}-V_T)^2', inputs: [
        { symbol: 'V_GS', name: 'gate to source voltage', unit: 'V', min: 0, max: 5, step: 0.05, value: 2 },
        { symbol: 'V_T', name: 'threshold voltage', unit: 'V', min: 0.3, max: 3, step: 0.05, value: 0.7 },
        { symbol: 'k', name: 'transistor gain, in A/V²', unit: 'A/V²', min: 0.0005, max: 0.5, value: 0.002, log: true },
      ], result: { symbol: 'I_D', name: 'drain current', unit: 'A', of: (v) => 0.5 * v.k * Math.max(0, v.V_GS - v.V_T) ** 2 }, say: (v, i) => (i === 0 ? 'Below threshold the model says zero. A real transistor still leaks a little, and in a chip with billions of them that adds up.' : `The gate is ${(v.V_GS - v.V_T).toFixed(2)} V above threshold. Because of the square, doubling that would give four times the current.`) },
      'Modern short-channel transistors depart from the square law, because the carriers reach a top speed. The trend it shows, more overdrive for more current, still guides design.',
      'Switching energy sets the power of a digital chip. Each full swing of a node with capacitance C moves energy CV² from the supply, so dynamic power is roughly αCV²f, where α is the fraction of nodes that switch in each cycle and f is the [[clock]] frequency. The square is why lowering the supply voltage was the main route to efficient chips, and why progress slowed when the voltage could not fall much further without leakage taking over.',
      { type: 'expand', title: 'From flat to fins to sheets', text: 'As channels got shorter, a gate on top could no longer switch them off fully. The answer was to surround the channel. FinFETs stand the channel up as a thin fin with gate on three sides. Gate-all-around designs stack thin sheets with gate on every side.' },
    ),
    { type: 'expand', title: 'What about the other kind, the bipolar transistor?', text: 'The bipolar junction transistor came first and is still common in small circuits and amplifiers. Its three connections are the base, collector and emitter. A small current into the base controls a larger one from collector to emitter, often a hundred times larger. It needs a steady input current, and a MOSFET does not. For billions of switches, that difference decides everything.' },
  ],
  world: [
    { type: 'examples', items: [
      { title: 'Smartphone', body: 'The main chip has billions of transistors as switches. A few larger ones in the radio act as amplifiers, making a signal strong enough to reach a mast.', to: '/how-things-work/smartphone' },
      { title: 'Laptop', body: 'Beside the processor, a row of power transistors switches hundreds of thousands of times a second to turn battery voltage into the volt or so that the processor needs.', to: '/how-things-work/laptop' },
      { title: 'Robot arm', body: 'Four transistors in an “H” shape let a small chip drive a motor forwards or backwards by choosing which pair to switch on.', to: '/how-things-work/robot' },
      { title: 'Smart bulb', body: 'One transistor for each colour, switched on and off faster than you can see.', to: '/how-things-work/smart-bulb' },
    ] },
  ],
  parts: [
    { type: 'explorer', diagram: {
      label: 'The regions of a MOSFET: gate, oxide, source, channel, drain and body.',
      nodes: { gate: ['Gate', 1, 0, 'matter'], oxide: ['Gate oxide', 1, 1], source: ['Source', 0, 2, 'connection'], channel: ['Channel', 1, 2, 'connection'], drain: ['Drain', 2, 2, 'connection'], body: ['Body', 1, 3, 'logic'] },
      links: ['gate>oxide', 'oxide>channel', 'source>channel', 'channel>drain', 'body<>channel'],
    }, components: [
      { id: 'gate', name: 'Gate', purpose: 'The control input.', how: 'A small plate above the silicon. Its voltage decides whether there is a path below.', technical: 'Metal in modern chips, polysilicon in older ones. Electrically it is one plate of a capacitor.', inputs: 'A voltage', outputs: 'An electric field', connects: 'Whatever is in control: another transistor, or a chip’s pin', common: 'Driven at 0.7 to 1 V inside a chip, 3 to 15 V for a separate part', topic: 'diodes-transistors' },
      { id: 'oxide', name: 'Gate oxide', purpose: 'Keeps the gate apart from the silicon.', how: 'An insulator only a few atoms thick. The field passes through it, but current does not.', technical: 'Originally silicon dioxide. Below about 2 nm electrons tunnel through it, so modern chips use hafnium-based materials that can be thicker for the same effect.', inputs: 'The gate’s field', outputs: 'The same field, in the silicon', connects: 'Gate above, channel below', common: 'Silicon dioxide, hafnium oxide', topic: 'semiconductor-materials' },
      { id: 'source', name: 'Source', purpose: 'Supplies the electrons.', how: 'An island of n-type silicon with plenty of free electrons.', inputs: 'Electrons from ground', outputs: 'Electrons into the channel', connects: 'Ground, in most n-channel circuits', common: 'Heavily doped n-type silicon', topic: 'semiconductor-materials' },
      { id: 'channel', name: 'Channel', purpose: 'The path that comes and goes.', how: 'A thin layer of electrons that the gate gathers at the surface. No gate voltage, no channel.', technical: 'Only a few nanometres deep. A wider channel carries more current, and a shorter one switches faster, so designers set width and length for each job.', inputs: 'Electrons from the source', outputs: 'Electrons to the drain', connects: 'Source and drain', common: 'Flat, fin-shaped or stacked sheets', topic: 'diodes-transistors' },
      { id: 'drain', name: 'Drain', purpose: 'Collects them.', how: 'The second island. The load is usually connected between the drain and the supply.', inputs: 'Electrons from the channel', outputs: 'Current through the load', connects: 'The load', common: 'In power transistors, the metal tab on the back', topic: 'diodes-transistors' },
      { id: 'body', name: 'Body', purpose: 'The silicon everything is built in.', how: 'Its p-type material keeps the two islands apart when the switch is off.', technical: 'Usually tied to the source. That creates a “body diode” from source to drain, which conducts if the drain goes below the source, and which designers of motor drivers have to allow for.', inputs: 'A fixed voltage', outputs: 'Isolation between the islands', connects: 'Often joined to the source inside the package', common: 'The wafer itself, or a doped well in it', topic: 'semiconductor-materials' },
    ] },
  ],
  system: [
    'A pin on a [[microcontroller]] can supply only a few milliamps. A small motor needs a hundred times more. The transistor stands between them.',
    { type: 'walk', title: 'A tiny signal runs a motor', diagram: {
      label: 'A microcontroller pin drives the gate of a transistor, which switches current from a battery through a motor.',
      nodes: { mcu: ['Microcontroller pin', 0, 0, 'code'], resistor: ['Gate resistor', 1, 0, 'matter'], fet: ['Transistor', 1, 1, 'matter'], motor: ['Motor', 2, 1, 'machines'], battery: ['Battery', 2, 0, 'matter'], diode: ['Diode', 2, 2, 'matter'], ground: ['Ground', 1, 2] },
      links: ['mcu>resistor: 3.3 V', 'resistor>fet: gate', 'battery>motor: 1 A', 'motor>fet: drain', 'fet>ground: source', 'motor<>diode'],
    }, steps: [
      { title: 'Software decides', body: 'A line of code sets a pin high. That is 3.3 volts and almost no current.', at: ['mcu', 'resistor'] },
      { title: 'The gate charges', body: 'The resistor limits the brief rush of current as the gate fills with charge.', at: ['resistor', 'fet'] },
      { title: 'The motor runs', body: 'The channel forms, and a whole amp flows from the battery, through the motor and the transistor to ground. The pin never sees it.', at: ['battery', 'motor', 'fet', 'ground'] },
      { title: 'Switching off safely', body: 'A motor is a coil, and a coil resists any change in its current. When the transistor opens, the coil pushes hard and would destroy it. The diode gives that current a harmless way round.', at: ['motor', 'diode'] },
    ] },
    'Inside a chip the same thing happens in miniature. One transistor’s output charges the gate of the next. Arrange them so that the output depends on two inputs, and you have a [[logic-gate]].',
  ],
  security: [
    { type: 'concepts', items: [
      { name: 'Static damage', body: 'The gate’s insulator is a few atoms thick. A spark you cannot feel can punch a hole in it, and sometimes the part fails only months later. Chips add protection at each pin, and workshops use grounded mats.' },
      { name: 'Overheating', body: 'A power transistor that is only half on has both voltage across it and current through it, so it wastes a lot of power. Drivers switch quickly to spend as little time there as possible.' },
      { name: 'Ageing', body: 'Years of strong fields slowly shift the threshold voltage. Chips are given spare speed at the factory so that they still meet their rating years later.' },
      { name: 'Trapped charge', body: 'Flash memory is a transistor with an isolated plate that can hold charge for years. That charge leaks slowly, which is why a drive left in a drawer should not be your only copy.' },
    ] },
  ],
  takeaways: [
    'A transistor lets a small signal control a larger current, as a switch or as an amplifier.',
    'In a MOSFET the gate is insulated. It works by its electric field, and draws almost no steady current.',
    'Above the threshold voltage, electrons gather under the gate and join source to drain.',
    'Transistors can drive other transistors. That is what makes logic, memory and computers possible.',
    'Digital chips use energy mainly when transistors switch, so speed and heat go together.',
  ],
  check: { questions: [
    ask('gate-current', 'choice', 'How much steady current flows into the gate of a MOSFET that is switched on?',
      wrong('About the same as flows from source to drain', 'Then the transistor would be no help. The point is that a tiny signal controls a large flow.'),
      right('Almost none', 'The gate is insulated from the silicon. It needs a brief gulp of charge to switch, then only its voltage matters.'),
      wrong('Half of the drain current', 'The two are separate circuits, linked only by a field.')),
    ask('threshold', 'choice', 'The gate is at 0.4 V and the threshold voltage is 0.7 V. What is the transistor doing?',
      right('It is off, apart from a little leakage', 'Too few electrons have gathered to join the source to the drain.'),
      wrong('It is a little more than half on', 'The change is not in proportion. Below the threshold there is no channel to speak of.'),
      wrong('It is being damaged', 'A low gate voltage is harmless. Too high a voltage is the danger.')),
    ask('hot-driver', 'scenario', 'A transistor that switches a heater is getting very hot. You measure 1.5 V on its gate, and its datasheet asks for 4.5 V. What is wrong?',
      right('It is only partly on, so it wastes power itself', 'With a thin channel it acts as a resistor in the path of a large current. Drive the gate harder, or choose a transistor made for low gate voltages.'),
      wrong('The heater is using too little current', 'Less current would make the transistor cooler, not hotter.'),
      wrong('The gate is drawing too much current', 'A healthy gate draws almost nothing, whatever its voltage.')),
    ponder('why-transistor', 'concept', 'Computers could be built from relays, and once were. What did transistors change?', 'A relay moves a piece of metal, so it takes milliseconds, wears out, and is as big as a fingertip. A transistor moves only charge. It switches in a fraction of a billionth of a second, has nothing to wear out mechanically, and is small enough that billions fit on a fingernail. The logic is the same. The scale is not.'),
    ponder('spot', 'practice', 'Name something in your home that uses a transistor as a switch and something that uses one as an amplifier.', 'Switch: a phone charger, a dimmable LED lamp, any computer. Amplifier: a loudspeaker, a radio, a hearing aid, headphones with a volume control. Many devices use both. A smart speaker computes with switches and plays sound through amplifiers.'),
  ] },
  related: [
    { label: 'Logic gates lab', to: '/lab/logic', why: 'See what a handful of these switches can decide.' },
    { label: 'Inside a processor', to: '/lab/cpu', why: 'Watch thousands of them do one job, step by step.' },
  ],
  references: [
    cite('firstTransistor', 'The date and place of the first transistor.'),
    cite('appleM1', 'A real example of a chip with billions of transistors.'),
    cite('intel4004', 'The first commercial microprocessor, for comparison.'),
  ],
} satisfies Lesson
