import type { Lesson } from '../../types'
import { cite } from '../../sources'
import { ask, ponder, right, simply, technically, wrong } from '../../write'

export default {
  id: 'inside-a-mosfet',
  intro: {
    what: 'A [[mosfet|MOSFET]] is a transistor whose control input, the gate, is insulated from everything else. This lesson opens it up: what resistance it really has, what its gate costs to move, and what happens when you join two of them.',
    why: 'Knowing that a transistor is a switch is enough to draw a circuit. Knowing how good a switch it is decides whether that circuit runs cool, runs hot or never quite turns on.',
    problem: 'No real switch is perfect. This one has a little resistance when it is on, leaks a little when it is off, and needs a gulp of charge to change its mind. Almost every design decision with a MOSFET is about one of those three.',
    where: 'As single parts in chargers, motor drivers and lamps. As pairs, called [[cmos|CMOS]], in practically every digital chip: processors, memory, microcontrollers and the camera in your phone.',
    engineer: 'Power design and chip design look like different professions. Both rest on the same small structure, and the same two numbers decide both: how much resistance is left, and how much charge must be moved.',
  },
  simple: [
    { type: 'statement', text: 'Picture a drawbridge raised and lowered by a magnet that never touches it.' },
    'The lesson on transistors showed the bridge going up and down. Here we ask the questions an engineer asks. How **wide** is the bridge when it is down? How much **effort** does it take to move it? And does anything still get across when it is up?',
    'The width of the bridge is the **on-resistance**. A narrow bridge lets traffic through, but only just, and it wears out in the queue. A wide one hardly notices. A transistor made for motors has thousands of tiny bridges side by side, so that its resistance is only a few hundredths of an ohm.',
    'The effort is the **gate charge**. To lower a bigger bridge you need more magnet. A large transistor carries more current, but its gate takes more charge to fill, so it is slower or needs a stronger push. You cannot have both for free.',
    'Now the trick that made modern chips possible. Build a second kind of bridge that works the other way round: down when the magnet is off. Join one of each to the same magnet. Whatever you do, one is open and the other is closed. That pair is an **inverter**, the smallest part of a processor.',
  ],
  fundamentals: [
    'You have met source, drain, gate and channel already. These are the words that go with real parts.',
    { type: 'concepts', items: [
      { name: 'Threshold voltage', body: 'The gate voltage at which a **trace** of current begins to flow. It is where the switch only begins to conduct, not where it is fully on.', term: 'threshold' },
      { name: 'On-resistance', body: 'What is left between drain and source when the gate is driven fully. Written R_DS(on), and always given for a certain gate voltage.', term: 'resistance' },
      { name: 'Gate charge', body: 'How much charge must be put on the gate to switch the transistor on. It decides how fast it can switch.', term: 'charge' },
      { name: 'Body diode', body: 'A diode that is part of the structure, whether you want it or not. It lets current through backwards, from source to drain, even with the gate off.', term: 'diode' },
      { name: 'n-channel and p-channel', body: 'Two mirror images. An n-channel transistor turns on when its gate is high. A p-channel one turns on when its gate is low, compared with its source.' },
      { name: 'CMOS', body: 'Circuits built from both kinds in pairs, so that one of them is always off.', term: 'cmos' },
    ] },
    'Take a real one. The FQP30N06L is a power transistor the size of a fingertip. Its datasheet promises at most 0.045 ohms with 5 volts on the gate. Send 3 amps through that and only 0.135 volts are lost across it, which makes about 0.4 watts of heat. Warm, but fine without any cooling.',
    'The same datasheet gives a threshold between 1.0 and 2.5 volts. Notice how wide that is. Two parts from the same box can differ by more than a volt, so a good design never relies on the threshold itself.',
  ],
  inside: [
    'Turning on is not one event. Watch the gate voltage while a constant current fills it, and you see it climb, stop, and climb again.',
    { type: 'walk', title: 'What the gate does during one switch', diagram: {
      label: 'A driver charges the gate. The gate forms the channel, the channel takes over the load current, the drain voltage falls, and the body diode sits alongside.',
      nodes: { driver: ['Driver or pin', 0, 0, 'code'], gate: ['Gate', 1, 0, 'matter'], supply: ['Supply', 2, 0, 'matter'], channel: ['Channel', 1, 1, 'connection'], load: ['Load', 2, 1, 'machines'], diode: ['Body diode', 0, 1, 'matter'], ground: ['Ground', 1, 2] },
      links: ['driver>gate: charge', 'gate>channel: field', 'supply>load', 'load>channel: current', 'channel>ground', 'diode<>ground', 'diode<>channel: drain side'],
    }, steps: [
      { title: 'Filling up to the threshold', body: 'Charge flows onto the gate and its voltage rises. Nothing else happens yet. The load is still off.', technical: 'The driver charges the input capacitance, mostly gate to source. The time until the threshold is reached is the turn-on delay in the datasheet.', at: ['driver', 'gate'] },
      { title: 'Current begins', body: 'The channel forms, and the load current starts to flow through it. The transistor still has nearly the full supply across it, so for a moment it works hard.', technical: 'Current rises from zero to the full load current while the drain voltage has hardly moved. Voltage and current are both high, and their product is heat.', at: ['gate', 'channel', 'load', 'supply'] },
      { title: 'The gate voltage stands still', body: 'Now the voltage across the transistor falls. While it does, the gate voltage stops rising, although charge is still being poured in.', technical: 'This is the **Miller plateau**. The falling drain pulls charge out of the gate through the gate-drain capacitance, so the whole gate current goes there. The FQP30N06L needs typically 8.5 of its 15 nC for this one part.', at: ['gate', 'channel'] },
      { title: 'Fully on', body: 'The gate climbs to its final voltage. The channel gets wider, and the resistance falls to its lowest value.', technical: 'More gate voltage means more carriers and a lower on-resistance. That is why the datasheet gives 0.035 Ω at 10 V, but 0.045 Ω at 5 V.', at: ['gate', 'channel', 'load', 'ground'] },
      { title: 'And backwards', body: 'If current ever wants to flow the other way, the body diode lets it, gate or no gate. In a motor driver that is useful. In a battery switch it is a trap.', technical: 'The diode is the p–n junction between body and drain. Its forward drop here is up to 1.5 V at 32 A, far worse than the open channel, so good designs turn the channel on as well.', at: ['diode', 'channel'] },
    ] },
    'Two lessons follow. Drive the gate **well above** the threshold, and drive it **quickly**, because the only time a good MOSFET gets hot is while it is halfway.',
  ],
  deep: [
    ...simply(
      'Now join two transistors, one of each kind, between plus and ground, with their gates tied together. A high input turns the lower one on and the upper one off, so the output is connected to ground: low. A low input does the opposite. The output is always the reverse of the input.',
      'Look at what is missing. In neither state is there a path straight from plus to ground. A chip full of these pairs uses almost no energy while nothing changes. The older way, a transistor and a resistor, burned energy half of the time just to hold a value.',
      'Put two such pairs together in a slightly different way, and you get a gate that answers a question about **two** inputs. A few of those add two bits. Thirty-two or sixty-four adders side by side make the calculating part of a processor. There is no point on the way where something new is added. It is the same pair, again and again, billions of times.',
      { type: 'expand', title: 'If nothing flows, why does a phone get warm?', text: 'Each change of an output fills or empties the gates that follow. The charge itself is tiny. A busy chip does it billions of times a second in millions of places. At rest a chip only leaks. That is one of the reasons, beside refreshing its memory and a radio that keeps listening, why even an idle phone slowly runs flat.' },
    ),
    ...technically(
      'How fast can you switch? Charge is current times time, so the switching time is about the gate charge divided by what your driver can supply.',
      { type: 'formula', tex: 't \\approx \\frac{Q_g}{I_{drive}}', inputs: [
        { symbol: 'Q_g', name: 'total gate charge', unit: 'C', min: 1e-10, max: 2e-7, value: 2e-8, log: true },
        { symbol: 'I_drive', name: 'current from the pin or driver', unit: 'A', min: 0.001, max: 4, value: 0.02, log: true },
      ], result: { symbol: 't', name: 'time to switch', unit: 's', of: (v) => v.Q_g / v.I_drive }, say: (_, t) => { const share = 2 * t * 20000; return share > 1 ? 'At 20,000 pulses a second it would never finish switching. Use a gate driver.' : `With 20,000 pulses a second the transistor spends ${(share * 100).toFixed(share < 0.01 ? 2 : 1)}% of its time between on and off. ${share > 0.03 ? 'That share is hot. A gate driver chip would help.' : 'That is a small share.'}` } },
      'The default is the FQP30N06L with its maximum of 20 nC, driven by a 20 mA pin: about a microsecond. A gate driver chip delivers amps and does it in nanoseconds.',
      'A CMOS inverter stacks a p-channel device on an n-channel one. Seen from the output, one of them is a resistor to the supply or to ground, and the other is an open circuit, so the levels are the full supply and zero, whatever the exact transistor values. In the middle of a transition both conduct for an instant. That **short-circuit** current, plus leakage, plus the charging of the next gates, is the whole power budget.',
      { type: 'formula', tex: 'P = \\alpha\\,C\\,V^2 f', inputs: [
        { symbol: 'α', name: 'share of the chip that switches in each cycle', unit: '', min: 0.01, max: 0.5, step: 0.01, value: 0.1 },
        { symbol: 'C', name: 'capacitance of all gates and wires', unit: 'F', min: 1e-10, max: 2e-7, value: 5e-8, log: true },
        { symbol: 'V', name: 'supply voltage', unit: 'V', min: 0.5, max: 5, step: 0.05, value: 0.8 },
        { symbol: 'f', name: 'clock frequency', unit: 'Hz', min: 1e6, max: 5e9, value: 3e9, log: true },
      ], result: { symbol: 'P', name: 'power used for switching', unit: 'W', of: (v) => v.α * v.C * v.V ** 2 * v.f }, say: (v, p) => `At ${(v.V * 0.8).toFixed(2)} V instead of ${v.V.toFixed(2)} V it would be ${(p * 0.64).toPrecision(2)} W. A fifth less voltage saves more than a third of the power, because voltage counts twice.` },
      'Logic gates follow directly. For NAND, put two n-channel transistors in series to ground and two p-channel ones in parallel to the supply. The output is low only when both inputs are high. Every CMOS gate has this form: a network that pulls down, and its mirror image that pulls up. An inverter takes 2 transistors, a two-input NAND 4, one bit of static memory usually 6. A processor is a floor plan of such cells, joined by many layers of wire.',
      { type: 'expand', title: 'Why both kinds are never equally strong', text: 'Holes move two to three times more slowly than electrons in silicon. A p-channel transistor must therefore be wider to carry the same current. In a power circuit the same fact makes p-channel parts dearer for a given resistance, so designers like to put an n-channel transistor on the ground side.' },
    ),
  ],
  world: [
    { type: 'examples', items: [
      { title: 'Laptop charger', body: 'One or two power MOSFETs chop the voltage a hundred thousand times a second or more. Their resistance and gate charge decide how warm the brick gets.', to: '/engineering/handbook/voltage-regulator' },
      { title: 'Smartphone processor', body: 'Billions of CMOS pairs at well under a volt. The phone lowers the voltage and the clock whenever it can, because both save power.', to: '/how-things-work/smartphone' },
      { title: 'Drone', body: 'Six transistors for each motor switch in turn. Their body diodes catch the current that the coils push back.', to: '/how-things-work/drone' },
      { title: 'Smart lighting controller', body: 'A microcontroller pin, one logic-level MOSFET and a 12 volt strip of lamps. This is a project you can build.', to: '/engineering/projects/smart-light' },
    ] },
  ],
  parts: [
    'The smallest useful CMOS circuit has only two transistors. Everything in a digital chip is a relative of this one.',
    { type: 'explorer', diagram: {
      label: 'A CMOS inverter: an input drives the gates of a p-channel transistor above and an n-channel transistor below. Their joined drains are the output, which feeds the gates of the next stage.',
      nodes: { vdd: ['Supply', 1, 0, 'matter'], input: ['Input', 0, 1, 'logic'], pmos: ['p-channel transistor', 1, 1, 'connection'], output: ['Output', 2, 1, 'logic'], nmos: ['n-channel transistor', 1, 2, 'connection'], next: ['Next gates', 2, 2, 'logic'], ground: ['Ground', 1, 3] },
      links: ['vdd>pmos', 'input>pmos', 'input>nmos', 'pmos>output: pulls up', 'nmos>output: pulls down', 'nmos>ground', 'output>next: charge'],
    }, components: [
      { id: 'vdd', name: 'Supply', purpose: 'Provides the charge that the output is filled with.', how: 'It delivers a short pulse of current every time an output goes high, and almost nothing in between.', technical: 'Each rising edge draws CV². Half becomes heat in the p-channel transistor, and half is stored and lost at the next falling edge.', inputs: 'Current from the regulator', outputs: 'Pulses of current', connects: 'The source of the p-channel transistor', common: '0.6 to 1.2 V inside a processor, 1.8 to 5 V at its pins', topic: 'power-regulation' },
      { id: 'input', name: 'Input', purpose: 'Decides the state.', how: 'One wire to two gates. It takes no steady current, only a gulp at each change.', technical: 'An input that floats near the middle turns both transistors partly on, and current flows straight through. Unused CMOS inputs must be tied high or low.', inputs: 'A voltage', outputs: 'The same voltage on both gates', connects: 'The output of an earlier stage', common: 'A few femtofarads inside a chip', topic: 'logic-gates' },
      { id: 'pmos', name: 'p-channel transistor', purpose: 'Connects the output to the supply.', how: 'It is on when the input is low.', technical: 'Made in an n-type well, with holes as carriers. Drawn wider than its partner to make both edges equally fast.', inputs: 'The gate voltage', outputs: 'A path to the supply', connects: 'Supply and output', common: 'Two to three times as wide as the n-channel one, in older processes', topic: 'diodes-transistors' },
      { id: 'nmos', name: 'n-channel transistor', purpose: 'Connects the output to ground.', how: 'It is on when the input is high.', inputs: 'The gate voltage', outputs: 'A path to ground', connects: 'Output and ground', common: 'The faster of the two', topic: 'diodes-transistors' },
      { id: 'output', name: 'Output', purpose: 'Gives the opposite of the input.', how: 'Always joined to one side and cut off from the other, so its level is clear.', technical: 'Because the output reaches the full supply or zero, a little noise on the input is not passed on. Each stage cleans the signal.', inputs: 'Charge from above, or a drain below', outputs: 'A clean high or low', connects: 'The next gates', common: 'One output drives a few inputs. More would make it slow', topic: 'logic-gates' },
      { id: 'next', name: 'Next gates', purpose: 'Carry the decision on.', how: 'Their gates are little buckets that this output must fill or empty.', technical: 'Together with the wires between them they are the C in the power formula. In modern chips the wires often weigh more than the gates.', inputs: 'Charge', outputs: 'Their own answers', connects: 'More of the same', common: 'One to a few', topic: 'combinational-circuits' },
      { id: 'ground', name: 'Ground', purpose: 'Takes the charge away again.', how: 'Every falling edge empties the output into it.', inputs: 'Used charge', outputs: 'The reference for all voltages', connects: 'The whole chip', common: 'Dozens or hundreds of pins on a large chip', topic: 'voltage-current-resistance' },
    ] },
  ],
  system: [
    'From one pair to a processor takes only a handful of steps, and each uses nothing but the step before.',
    { type: 'mermaid', code: 'flowchart LR\n  A[Two transistors:\\ninverter] --> B[Four transistors:\\nNAND gate]\n  B --> C[A few gates:\\nadder for one bit]\n  B --> D[Two gates in a ring:\\none stored bit]\n  C --> E[64 adders:\\ncalculating unit]\n  D --> F[64 stored bits:\\nregister]\n  E --> G[Core]\n  F --> G\n  G --> H[Processor]', label: 'From two transistors to gates, adders, registers, a core and a processor', caption: 'Two branches meet in the core. One calculates, and the other remembers.' },
    'The lesson on [[logic-gate|logic gates]] picks up the story at the second box, and the lesson on the processor at the last one. In between lies the work of thousands of engineers, but not a single new kind of part.',
  ],
  security: [
    { type: 'concepts', items: [
      { name: 'A gate that gives in', body: 'Most power MOSFETs allow at most 20 volts between gate and source. A long wire or a sudden jump at the drain can push the gate beyond that, and the insulator is pierced for good.' },
      { name: 'Turning on by itself', body: 'While a microcontroller starts, its pins are not driven. A gate left alone can drift up and switch the motor on. A resistor from gate to ground, often 10 to 100 kilohms, keeps it off.' },
      { name: 'Power that talks', body: 'A CMOS chip draws current when bits change. Someone who measures the supply closely can learn something about the data inside, even secret keys. This is a [[side-channel]], and secure chips are built to hide it.' },
      { name: 'Latch-up', body: 'The two kinds of transistor together contain a hidden four-layer switch. A voltage beyond the supply at a pin can trigger it, and the chip then shorts its own supply until the power goes. This is one more reason to protect inputs.' },
    ] },
  ],
  takeaways: [
    'The threshold is where a MOSFET begins to conduct. Read the on-resistance at your gate voltage instead.',
    'A good switch has little resistance and little gate charge. Making it larger improves one and worsens the other.',
    'A MOSFET gets hot while it is halfway, so drive the gate firmly and fast.',
    'The body diode conducts backwards even when the transistor is off.',
    'In a CMOS pair one transistor is always off, so energy is used mainly when something changes.',
    'Switching power grows with frequency, and with the square of the voltage.',
  ],
  check: { questions: [
    ask('threshold-trap', 'choice', 'A datasheet says “threshold 1.0 to 2.5 V”. Is 3.3 V on the gate enough for a 5 A motor?',
      wrong('Yes, 3.3 V is above the threshold', 'The threshold is measured at a tiny current, here a quarter of a milliamp. It says nothing about 5 amps.'),
      right('Only if the on-resistance is given for 3.3 V or less', 'What counts is the resistance promised at your gate voltage. If the lowest line in the table is 5 V, you have no promise.'),
      wrong('No, a MOSFET always needs 10 V', 'Logic-level types are made for 5 V or less. The table tells you which kind you have.')),
    ask('cmos-rest', 'choice', 'Why does a CMOS inverter use almost no power while its input stays the same?',
      right('One of its two transistors is always off', 'There is no path from supply to ground, only a little leakage.'),
      wrong('Its transistors have no resistance', 'They do have some. It does not matter while no current flows.'),
      wrong('It switches its supply off', 'The supply stays on. There is simply no route for the current.')),
    ask('hot-pwm', 'scenario', 'A MOSFET that dims a lamp stays cool at 500 pulses a second, and gets hot at 50,000. The current is the same. Why?',
      wrong('Its on-resistance rises with frequency', 'The resistance is the same at every pulse rate.'),
      right('It spends a larger share of its time between on and off', 'Each switch wastes the same small energy, and there are now a hundred times as many. A stronger gate drive or a slower rate helps.'),
      wrong('The lamp uses more power at high frequency', 'The average is set by the duty cycle, not by the rate.')),
    ponder('voltage-squared', 'concept', 'Phones lower the supply voltage of the processor when there is little to do. Why is that better than only slowing its clock?', 'Slowing the clock spreads the same work over a longer time. The energy for each operation stays the same, about C times V squared. Lowering the voltage reduces that energy itself, and because of the square a little goes a long way. A lower voltage also makes transistors slower, so the two go together: first slow down, then lower the voltage as far as that speed allows.'),
    ponder('nand', 'practice', 'Draw a NAND gate with four transistors. Then check all four input combinations: which path is open, and is there ever one from supply to ground?', 'Two n-channel transistors in series lead to ground, and two p-channel ones in parallel lead to the supply. With inputs 1 and 1 both lower transistors are on and both upper ones off, so the output is 0. In the other three cases at least one lower transistor is off, which cuts the way to ground, and at least one upper one is on, so the output is 1. There is never a complete path from supply to ground.'),
  ] },
  related: [
    { label: 'From transistors to gates', to: '/visualizations/transistors-to-gates', why: 'Switch the inputs of an inverter, a NAND and a NOR, and watch which transistors conduct.' },
    { label: 'MOSFET in the handbook', to: '/engineering/handbook/mosfet', why: 'The numbers to compare when you choose one.' },
    { label: 'Transistor switch', to: '/visualizations/transistor-switch', why: 'A MOSFET and two bipolar transistors, doing the same job.' },
  ],
  references: [
    cite('fqp30n06l', 'Threshold, on-resistance at two gate voltages, gate charge and body diode of a real part.'),
    cite('gateDrive', 'What happens to the gate during a switch, and the Miller plateau.'),
    cite('cmosGates', 'How inverters and NAND gates are built from pairs of transistors.'),
  ],
} satisfies Lesson
