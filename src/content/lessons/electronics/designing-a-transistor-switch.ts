import type { Lesson } from '../../types'
import { cite } from '../../sources'
import { ask, ponder, right, simply, technically, wrong } from '../../write'

export default {
  id: 'designing-a-transistor-switch',
  intro: {
    what: 'A transistor switch lets a weak signal, such as the pin of a microcontroller, turn a strong load on and off. This lesson designs one from beginning to end, with a value and a reason for every part.',
    why: 'A pin gives perhaps 20 milliamps. A relay wants 80, a strip of lamps 2,000, a motor several times that when it starts. Something has to stand between them, and it is nearly always one transistor and three small helpers.',
    problem: 'A switch that is not quite on gets hot. A coil that is switched off strikes back with a hundred volts. A gate that nobody drives turns things on by itself. Each has a simple cure, once you know that it exists.',
    where: 'Behind every relay, fan, buzzer, bright lamp, pump and lock in every device around you.',
    engineer: 'This is the smallest complete design task there is. It has requirements, a choice between two technologies, worst-case sums and protection. Whoever can do this one properly can do larger ones.',
  },
  simple: [
    { type: 'statement', text: 'A child can open a sluice gate, if the gate has a good lever.' },
    'The pin of a small computer is the child. The river is the current through the motor. The transistor is the lever, and our job is to choose one that is strong enough and to make sure that it is pushed **all the way**.',
    'That is the first rule. A sluice that is open only a crack makes the water roar and shake the gate. A transistor that is only partly on has voltage across it **and** current through it, and it turns both into heat. So we push harder than strictly necessary, to be certain.',
    'The second rule concerns loads with a coil, such as motors and relays. A coil is like a heavy flywheel. Stop it suddenly and it pushes on, whatever is in the way. Give its current a side path, a single diode, and it runs down quietly.',
    'The third rule is about the moment when nobody is holding the lever. While the computer starts, its pins do nothing at all. A small resistor pulls the lever back to “closed”, so that the motor does not twitch each time you switch the device on.',
  ],
  fundamentals: [
    'There are two kinds of transistor to choose from. Both work. They ask for different things.',
    { type: 'concepts', items: [
      { name: 'Bipolar transistor', body: 'Controlled by **current** into its base. Cheap and easy. It takes something from the pin all the time, and loses a few tenths of a volt.', term: 'transistor' },
      { name: 'MOSFET', body: 'Controlled by **voltage** on its gate. Takes nothing while it is on, and with a good one almost nothing is lost. The first choice from about half an amp.', term: 'mosfet' },
      { name: 'Saturation', body: 'A bipolar transistor that gets more base current than it needs, and is therefore as far on as it can be.' },
      { name: 'Low side', body: 'The transistor sits between the load and ground. Simple, because the control voltage is measured from ground as well.' },
      { name: 'Flyback diode', body: 'The side path for the current of a coil. It sits backwards across the coil and does nothing until you switch off.', term: 'diode' },
      { name: 'Pull-down resistor', body: 'Holds the transistor off until something drives it on purpose.' },
    ] },
    'Which one? Up to a few hundred milliamps, take what you have in the drawer. Above that, or when a battery has to last, take a MOSFET, and check that its datasheet promises a low resistance **at the voltage of your pin**. Many popular ones need 10 volts, and with 3.3 volts they do nothing useful.',
  ],
  inside: [
    'The task: a 5 volt pin switches a small 12 volt pump that takes 150 milliamps. We use a P2N2222A, a small bipolar transistor that costs a few cents.',
    { type: 'walk', title: 'A design in six steps', diagram: {
      label: 'A pin drives the base of a transistor through a resistor. The transistor connects a pump to ground. A diode lies across the pump, and a second resistor holds the base down.',
      nodes: { pin: ['5 V pin', 0, 1, 'code'], rb: ['Base resistor', 1, 1, 'matter'], bjt: ['Transistor', 2, 1, 'connection'], pump: ['Pump, 150 mA', 2, 0, 'machines'], supply: ['12 V supply', 1, 0, 'matter'], diode: ['Diode', 3, 0, 'matter'], down: ['Pull-down', 1, 2, 'matter'], ground: ['Ground', 2, 2] },
      links: ['pin>rb: 16 mA', 'rb>bjt', 'supply>pump', 'pump>bjt: 150 mA', 'bjt>ground', 'pump<>diode', 'bjt<>down', 'down>ground'],
    }, steps: [
      { title: 'Can it survive?', body: 'The transistor may carry 600 milliamps and hold back 40 volts. We ask for 150 and 12. Plenty of room.', technical: 'Consider starting current too. A stalled motor draws several times its running current. Measure it or read it from the datasheet of the pump, and use that value.', at: ['supply', 'pump', 'bjt'] },
      { title: 'How much base current?', body: 'The datasheet promises a small loss, at most 0.3 volts, if the base gets one tenth of the load current. That is 15 milliamps.', technical: 'The gain is at least 100 at 10 V, so 1.5 mA would seem enough. But with little voltage across the transistor the gain falls. **Forced gain 10** is the condition under which saturation is specified, so use it.', at: ['pin', 'bjt'] },
      { title: 'Which resistor?', body: 'The pin gives 5 volts, and the base keeps about 1.2 in the worst case. The other 3.8 volts must drive 15 milliamps, so 253 ohms or less. We take the next lower standard value, 240 ohms.', technical: 'Check the best case as well: with 0.8 V at the base, 4.2 / 240 = 17.5 mA. The chip on an Arduino Uno is specified for 20 mA, but promises only 4.2 V at that current. Then 12.5 mA are left, which is still a forced gain of 12.', at: ['pin', 'rb', 'bjt'] },
      { title: 'How warm?', body: '0.3 volts times 150 milliamps is 45 milliwatts. The part may waste 625. You will not feel it.', technical: 'Add the base: 1 V × 16 mA is another 16 mW. With 200 °C/W the silicon is about 12 °C above the air.', at: ['bjt'] },
      { title: 'What about the coil?', body: 'The pump contains one. A diode across it, with its ring towards plus, catches the current when we switch off.', technical: 'The diode must carry the full load current for a moment, and block 12 V. A 1N4148 is rated for 300 mA continuously and would do. A 1N4001 with 1 A leaves more margin.', at: ['pump', 'diode'] },
      { title: 'And when nobody drives it?', body: 'A 10 kilohm resistor from base to ground keeps the pump off while the computer starts.', technical: 'It takes 0.1 mA away from the base when on, which does not matter. It also drains the leakage of the transistor when it is hot.', at: ['down', 'bjt', 'ground'] },
    ] },
    'Four parts, six sums. Notice where the numbers came from: every one of them is either a requirement or a line in a datasheet.',
  ],
  deep: [
    ...simply(
      'What changes for a larger load? Say a strip of lamps at 12 volts and 2 amps. A bipolar transistor would need 200 milliamps into its base, ten times what the pin can give. Now the MOSFET wins. Its gate takes no steady current at all.',
      'We need a **logic-level** type, one whose resistance is promised at 5 volts. The FQP30N06L promises 0.045 ohms at most. Two amps lose only 0.09 volts there, less than a fifth of a watt. A resistor of about 150 ohms goes between pin and gate, to calm the short rush when the gate fills, and 100 kilohms go from the gate to ground.',
      { type: 'note', title: 'Bright lamps want current, not voltage', text: 'An LED takes suddenly more current for a tiny bit more voltage, and it needs less voltage as it warms up. Feeding it a fixed voltage is asking for trouble. Small ones get a resistor. Bright ones get a circuit that measures the current and holds it steady.' },
      { type: 'expand', title: 'Why switch the minus side and not the plus?', text: 'Because the transistor compares its control voltage with its own lower end. If that is ground, 5 volts from the pin are 5 volts to the transistor. On the plus side, its lower end would rise with the load, and the pin could not keep up. Switching plus needs a p-channel MOSFET, or a chip that makes a higher voltage.' },
    ),
    ...technically(
      'The base resistor, with the numbers of your own load:',
      { type: 'formula', tex: 'R_B = \\frac{V_{pin} - V_{BE}}{I_C / \\beta_{forced}}', inputs: [
        { symbol: 'V_pin', name: 'voltage of the pin under load', unit: 'V', min: 1.8, max: 5, step: 0.1, value: 5 },
        { symbol: 'V_BE', name: 'base voltage, worst case', unit: 'V', min: 0.6, max: 1.3, step: 0.05, value: 1.2 },
        { symbol: 'I_C', name: 'load current', unit: 'A', min: 0.005, max: 0.6, value: 0.15, log: true },
        { symbol: 'β', name: 'forced gain', unit: '', min: 5, max: 50, step: 1, value: 10 },
      ], result: { symbol: 'R_B', name: 'largest base resistor', unit: 'Ω', of: (v) => (v.V_pin - v.V_BE) / (v.I_C / v.β) }, say: (v) => { const mA = (v.I_C / v.β) * 1000; return `The base needs ${mA.toFixed(1)} mA. ${mA > 20 ? 'That is more than most pins may give. Use a MOSFET, or two transistors in a row.' : mA > 10 ? 'An Arduino pin can do that. Many other chips cannot, so check the datasheet.' : 'Almost any pin can supply that.'} Round down to the next standard value.` } },
      'For a MOSFET, three checks replace this one. **Resistance:** loss is I² × R_DS(on), with the maximum at your gate voltage, and nearly double that when hot. For 2 A: 4 × 0.045 × 1.8 ≈ 0.32 W, a rise of about 20 °C without a heat sink. **Gate:** the peak current is at most V / R_G = 5 / 150 = 33 mA for a fraction of a microsecond, below the 40 mA that the pin can bear, and filling 20 nC takes about a microsecond. **Voltage:** 60 V rated for a 12 V system leaves room for spikes.',
      'Why does the coil strike back? Its voltage is L × di/dt. A relay coil with 100 mH and 80 mA, interrupted in 10 microseconds, asks for 800 V. It takes whatever it can get, usually the breakdown voltage of your transistor. With the diode, the voltage stays at one diode drop above the supply, and the current dies away with the time constant L/R. That slows a relay a little. When speed matters, a Zener diode in series lets the coil fight against a higher but safe voltage and stops sooner.',
      '**A constant current** needs one more resistor. Put R_E between emitter and ground and fix the base at V_B. The emitter sits about 0.7 V lower, so I = (V_B − 0.7) / R_E, whatever the load does, as long as some voltage is left across the transistor. With 3.3 V at the base and 130 Ω you get 20 mA, for one LED or for three in series on 12 V.',
      { type: 'expand', title: 'The same transistor as an amplifier', text: 'Do not saturate it, but hold it in the middle with two resistors at the base. Small changes at the base then become larger ones at the collector. With a resistor R_C at the collector and R_E at the emitter, the voltage gain is about −R_C / R_E, set by two resistors and hardly by the transistor. The minus means that the output falls when the input rises. For precise work you would use an operational amplifier, which is the same idea with twenty transistors.' },
    ),
  ],
  world: [
    { type: 'examples', items: [
      { title: 'Smart plug', body: 'A small transistor switches a relay coil, and the relay switches the mains. The diode across the coil is always there. Look for it if you ever see a picture of the inside.', to: '/how-things-work/smart-plug' },
      { title: 'Smart thermostat', body: 'It drives the valves and relays of a heating system through transistors, and must start with every one of them off.', to: '/how-things-work/smart-thermostat' },
      { title: 'Laptop fan', body: 'A MOSFET inside the fan or beside it is pulsed thousands of times a second. The coil and the diode smooth the current by themselves.', to: '/how-things-work/laptop' },
      { title: 'Buzzer alarm', body: 'A buzzer that takes more than a pin can give gets one transistor. In this project you design it and build it.', to: '/engineering/projects/buzzer-alarm' },
    ] },
  ],
  parts: [
    'The larger version, with a MOSFET. Six parts, each with one job.',
    { type: 'explorer', diagram: {
      label: 'A pin drives a MOSFET gate through a resistor, with a pull-down to ground. The MOSFET connects a load to ground, and a diode lies across the load.',
      nodes: { pin: ['Pin', 0, 1, 'code'], rg: ['Gate resistor', 1, 1, 'matter'], pull: ['Pull-down', 1, 2, 'matter'], fet: ['MOSFET', 2, 1, 'connection'], load: ['Load', 2, 0, 'machines'], diode: ['Flyback diode', 1, 0, 'matter'], ground: ['Shared ground', 2, 2] },
      links: ['pin>rg', 'rg>fet', 'fet<>pull', 'pull>ground', 'load>fet', 'diode<>load', 'fet>ground'],
    }, components: [
      { id: 'pin', name: 'Pin', purpose: 'Gives the order.', how: 'High is on, low is off. For a MOSFET only its voltage matters.', technical: 'Check the level under load, not the supply voltage. A pin that gives 20 mA may sag by half a volt or more.', inputs: 'A line of code', outputs: '3.3 or 5 V', connects: 'The gate resistor', common: '4 to 20 mA', topic: 'gpio' },
      { id: 'rg', name: 'Gate resistor', purpose: 'Calms the edge.', how: 'It limits the rush of current that fills the gate, and damps ringing.', technical: 'Too large makes switching slow and hot, too small makes it noisy. 10 to 220 Ω is the usual range.', inputs: 'The step from the pin', outputs: 'A slightly rounded step', connects: 'Pin and gate', common: '100 to 220 Ω', topic: 'resistors-potentiometers' },
      { id: 'pull', name: 'Pull-down resistor', purpose: 'Decides what happens when nobody does.', how: 'It empties the gate to ground whenever the pin is not driven.', technical: 'Put it on the pin side or the gate side. With 100 kΩ and 1 nF the gate is empty after a few tenths of a millisecond.', inputs: 'Leftover charge', outputs: 'A certain “off”', connects: 'Gate and ground', common: '10 to 100 kΩ', topic: 'gpio' },
      { id: 'fet', name: 'MOSFET', purpose: 'Opens and closes the way to ground.', how: 'Fully on it is a resistor of a few hundredths of an ohm.', technical: 'Choose by R_DS(on) at your gate voltage, then voltage, then package. The large current on the front page comes last.', inputs: 'Gate voltage', outputs: 'A path for the load', connects: 'Load and ground', common: '20 to 100 V, 5 to 100 mΩ', topic: 'transistor-circuits' },
      { id: 'load', name: 'Load', purpose: 'Does the work.', how: 'It is connected to plus all the time. We only decide whether its other end reaches ground.', inputs: 'Current from the supply', outputs: 'Light, motion or heat', connects: 'Supply and transistor', common: 'Lamps, motors, relays, valves', topic: 'actuators' },
      { id: 'diode', name: 'Flyback diode', purpose: 'Gives the coil’s current a way round.', how: 'Its ring points to plus, so normally it blocks. When the transistor opens, it conducts for a few milliseconds.', technical: 'At high pulse rates use a Schottky type. An ordinary rectifier such as the 1N4001 stops conducting too slowly.', inputs: 'The current that will not stop', outputs: 'The same current, back into the coil', connects: 'Across the load', common: 'Not needed for lamps or heaters', topic: 'diodes-transistors' },
      { id: 'ground', name: 'Shared ground', purpose: 'Makes “5 volts” mean the same to both sides.', how: 'The two supplies must be joined at minus. Forgetting this wire is the most common mistake of all.', technical: 'Lead the load current back to the supply by its own path, so that its voltage drop does not lift the ground of the controller.', inputs: 'Load current', outputs: 'One reference', connects: 'Both supplies', topic: 'circuit-protection' },
    ] },
  ],
  system: [
    'A transistor switch usually sits between a program and something that moves. Both ends have to agree on what “off” means.',
    { type: 'mermaid', code: 'sequenceDiagram\n  participant P as Program\n  participant T as Transistor\n  participant L as Pump\n  Note over P: Reset, the pin is not driven yet\n  Note over T: Held off by the pull-down\n  P->>P: Pin becomes an output, low\n  P->>T: Pin high\n  T->>L: 150 mA flow\n  P->>T: Pin low\n  Note over L: Current continues through the diode\n  Note over L: Stops after a few milliseconds', label: 'A sequence from reset to switching the pump on and off again, with the pull-down and the diode doing their work', caption: 'Two of the four helpers matter only in moments that the program never sees.' },
    'When it does not work, measure in this order. The voltage at the pin. The voltage at the base or gate. The voltage from collector or drain to ground, which should be close to zero when on. If the first two are right and the third is not, the transistor is not fully on, or it is dead.',
  ],
  security: [
    { type: 'concepts', items: [
      { name: 'Failing on', body: 'A transistor that dies of heat usually becomes a short circuit, so the load stays **on**. A heater or pump needs a second way to stop: a thermal cut-out, a fuse, or a relay in series.' },
      { name: 'Never the mains', body: 'This circuit is for low voltage. Its two sides share a ground, so mains on the load side would reach the controller and your hand. Mains is switched through a finished, enclosed relay module, or not at all.' },
      { name: 'Movement at start-up', body: 'Check on a scope or with a lamp what your output does while the board resets or is being programmed. A lock that opens for 50 milliseconds at each restart is not a lock.' },
      { name: 'Stuck software', body: 'If the program hangs with the pin high, the pump runs until the tank is empty. A [[watchdog]] and a time limit in hardware belong to every output that can do harm.' },
    ] },
  ],
  takeaways: [
    'Push the transistor fully on. For a bipolar one, plan with a gain of 10 and not with the gain on the front page.',
    'For a MOSFET, take one whose resistance is promised at the voltage of your pin.',
    'Every coil needs a diode, and every gate needs a resistor that holds it off.',
    'Join the grounds of both supplies.',
    'A failed transistor usually stays on. Dangerous loads need a second way to stop.',
  ],
  check: { questions: [
    ask('forced-gain', 'choice', 'A transistor has a gain of at least 100. The load takes 200 mA. How much base current do you plan?',
      wrong('2 mA, which is 200 divided by 100', 'That keeps it at the edge. With little voltage across it the gain is lower, and it would not be fully on.'),
      right('About 20 mA', 'A tenth of the load current is the condition under which the low saturation voltage is promised.'),
      wrong('200 mA', 'That would work, but it wastes as much current as the load uses, and no pin can give it.')),
    ask('no-diode', 'choice', 'A relay works well for a week without a diode. Then the transistor is dead. What killed it?',
      right('The voltage of the coil at every switch-off', 'Each spike exceeded what the transistor can bear. It took a little damage each time.'),
      wrong('Too much base current', 'That would have made it hot, not killed it after a week of normal use.'),
      wrong('The relay is worn out', 'A worn contact does not reach the transistor. The coil does.')),
    ask('three-volts', 'scenario', 'You move a working circuit from a 5 V board to a 3.3 V board. The MOSFET now gets hot. Its datasheet gives the resistance at 10 V and at 4.5 V. What is the best fix?',
      wrong('A smaller gate resistor', 'That changes how fast the gate fills, not to which voltage.'),
      wrong('A heat sink', 'It treats the symptom. The transistor is only partly on, and nobody has promised how far.'),
      right('A MOSFET specified at 2.5 V or 3.3 V', 'Then its low resistance is guaranteed with your gate voltage. A small driver stage that gives 5 V or more would do as well.')),
    ponder('half-on', 'concept', 'A lamp of 12 V and 1 A is switched by a transistor. Compare the heat in the transistor when it is off, fully on with 0.1 V across it, and exactly half on with 6 V across it.', 'Off: 12 volts, but no current, so no heat. Fully on: 0.1 volts times 1 amp is a tenth of a watt. Half on: 6 volts, and the lamp then takes perhaps half an amp, so 3 watts, thirty times as much as fully on. Both ends of the range are cool and the middle is hot. That is why dimming is done by switching quickly between the ends, and never by staying in between.'),
    ponder('own-design', 'practice', 'Design a switch for a 12 V relay with an 80 mA coil, driven from a 3.3 V pin that can give 12 mA. Give the transistor, the base resistor and the two protections.', 'A P2N2222A is enough: 600 mA and 40 V. A tenth of 80 mA is 8 mA, which the pin can give. With at most about 1.0 V at the base for this small current, the resistor is (3.3 − 1.0) / 0.008 = 288 ohms, so choose 270. A 1N4001 or 1N4148 goes across the coil with its ring to plus, and 10 kilohms from base to ground. The transistor wastes less than 0.3 V × 80 mA = 24 mW. Remember to join the grounds.'),
  ] },
  related: [
    { label: 'Switch with a transistor', to: '/lab/electronics/transistor-switch', why: 'Find out on the bench when the base current is not enough.' },
    { label: 'Drive a relay safely', to: '/lab/circuit-design/design-relay-driver', why: 'The same task with a coil, including what happens without the diode.' },
    { label: 'Transistor switch calculator', to: '/engineering/design/transistor-switch', why: 'Your own load, with standard values and heat.' },
  ],
  references: [
    cite('p2n2222', 'Gain, saturation voltage and the base current at which it is specified.'),
    cite('fqp30n06l', 'On-resistance at 5 V, gate charge and voltage rating of the MOSFET.'),
    cite('d1n4148', 'Current rating of the small diode.'),
    cite('gateDrive', 'What the gate resistor does.'),
    cite('atmega328', 'What a pin of the Arduino Uno still delivers at 20 mA.'),
  ],
} satisfies Lesson
