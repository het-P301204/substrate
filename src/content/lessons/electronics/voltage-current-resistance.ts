import type { Lesson } from '../../types'
import { cite } from '../../sources'
import { ask, ponder, right, simply, technically, wrong } from '../../write'

export default {
  id: 'voltage-current-resistance',
  intro: {
    what: 'Three quantities that describe what electricity is doing. [[voltage|Voltage]] is how hard charge is being pushed. [[current|Current]] is how much charge is passing. [[resistance|Resistance]] is how much is in the way.',
    why: 'You cannot see electricity, so you need numbers for it. These three are the smallest set that tells you what a circuit will do before you switch it on.',
    problem: 'Without them, every circuit is a guess. With them, you can work out whether a part will glow, stay dark or burn, using nothing more than one division.',
    where: 'On every charger, battery and datasheet. A label that says “5 V, 3 A” is telling you two of the three.',
    engineer: 'Almost every design question in electronics comes back to this triangle: is the push right, is the flow safe, and what sets the one from the other?',
  },
  simple: [
    { type: 'statement', text: 'Think of water in a hose. How hard the tap pushes, how much water comes out, and how narrow the hose is.' },
    'Open the tap further and more water flows. That is **more voltage, more current**. Put your thumb over the end and less water gets out. That is **more resistance, less current**. You already know how a circuit behaves.',
    'The important thing is which of the three you control. You choose the push, by choosing a battery. You choose the obstacle, by choosing the parts. The flow is the **result**. Nobody sets the current directly. It works itself out from the other two.',
    { type: 'note', title: 'Where the picture stops being true', text: 'Cut a hose and water pours out of the end. Cut a wire and nothing comes out, because charge needs a complete loop. And “voltage in one place” means nothing alone. It is always a difference between two places, like a difference in height.' },
  ],
  fundamentals: [
    { type: 'concepts', items: [
      { name: 'Voltage', body: 'The difference in push between two points, in **volts (V)**. A battery marked 1.5 V keeps its two ends 1.5 volts apart.', term: 'voltage' },
      { name: 'Current', body: 'The amount of charge passing a point each second, in **amperes (A)**, usually shortened to amps. Small electronics use milliamps: 1 mA is a thousandth of an amp.', term: 'current' },
      { name: 'Resistance', body: 'How strongly a part opposes current, in **ohms (Ω)**. A short copper wire has nearly none. A resistor is a part made to have a chosen amount.', term: 'resistance' },
      { name: 'Load', body: 'Whatever the circuit is there to drive: a lamp, a motor, a chip.' },
      { name: 'Ground', body: 'The point in a circuit that everyone agrees to call zero volts, so that other voltages can be compared with it.' },
    ] },
    'Voltage is measured **across** something, between two points. Current is measured **through** something, at one point. Engineers keep these two small words strictly apart, and it is worth copying them.',
    ...technically('More exactly, one volt is one joule of energy for each coulomb of [[charge]], and one ampere is one coulomb each second. Multiply them and the coulombs cancel, which leaves joules per second. That is a watt, and it is why power equals voltage times current.'),
    { type: 'formula', tex: 'I = \\frac{V}{R}', inputs: [
      { symbol: 'V', name: 'voltage', unit: 'V', min: 0, max: 24, step: 0.5, value: 5 },
      { symbol: 'R', name: 'resistance', unit: 'Ω', min: 10, max: 100000, value: 1000, log: true },
    ], result: { symbol: 'I', name: 'current', unit: 'A', of: ({ V, R }) => V / R }, say: ({ V, R }, I) => (I === 0 ? 'No push, no flow.' : `${I > 0.5 ? 'A lot for small parts.' : I > 0.03 ? 'Enough to destroy a small LED.' : I > 0.002 ? 'About right for a small LED.' : 'Only a trickle.'} The resistor turns ${((V * V) / R) < 0.001 ? 'under a thousandth of a watt' : `${((V * V) / R).toPrecision(2)} W`} into heat.`) },
    'This is Ohm’s law. Double the voltage and the current doubles. Double the resistance and it halves. Move the two knobs and check.',
  ],
  inside: [
    'What is resistance, really? Follow a crowd of [[electron|electrons]] through a resistor and it stops being a mystery.',
    { type: 'walk', title: 'Through a resistor', diagram: {
      label: 'A battery pushes current through a wire, a resistor and an LED, and back.',
      nodes: { battery: ['Battery, 5 V', 0, 0, 'matter'], wireA: ['Wire', 1, 0, 'matter'], resistor: ['Resistor', 2, 0, 'matter'], led: ['LED', 2, 1, 'machines'], wireB: ['Return wire', 1, 1, 'matter'], ground: ['Ground, 0 V', 0, 1, 'matter'] },
      links: ['battery>wireA: 5 V', 'wireA>resistor', 'resistor>led: 2 V left', 'led>wireB', 'wireB>ground: 0 V'],
    }, steps: [
      { title: 'The battery sets a height', body: 'It holds one side of the loop 5 volts above the other, like a pump that keeps a tank full on a hill.', technical: 'An ideal source holds its voltage whatever the current. A real one has internal resistance, so its voltage sags as the current rises.', at: ['battery', 'wireA'] },
      { title: 'The wire costs almost nothing', body: 'Electrons slip through copper easily, so nearly all 5 volts are still there at the other end.', technical: 'A few hundredths of an ohm at a few milliamps drops well under a millivolt. At tens of amps the same wire matters a great deal.', at: ['wireA'] },
      { title: 'The resistor makes them work', body: 'Its material is full of obstacles. Electrons keep bumping into atoms, and each bump turns a little of their energy into heat.', technical: 'Electrons are scattered by lattice vibrations and impurities. A steady electric field is needed to keep them drifting, and that field, added up along the part, is the voltage drop.', at: ['resistor'] },
      { title: 'The voltage is shared out', body: 'By the end of the resistor 3 of the 5 volts are gone. The LED gets the other 2, which is what it needs.', technical: 'Voltage drops around a loop add up to the source. This is Kirchhoff’s voltage law, and it is only conservation of energy: a charge that goes around once has gained exactly what it lost.', at: ['resistor', 'led'] },
      { title: 'The current is the same everywhere', body: 'Whatever goes in must come out. There is not more current before the resistor and less after it. The obstacle slows the whole loop, not only what follows.', technical: 'Charge does not accumulate in a steady circuit, so a series loop has one current. That is Kirchhoff’s current law.', at: ['battery', 'wireA', 'resistor', 'led', 'wireB', 'ground'] },
    ] },
  ],
  deep: [
    ...simply(
      'What decides how much resistance something has? Three things, and the hose helps with all of them. A **longer** path has more. A **thicker** one has less. And the **material** matters: copper is easy going, while the wire in a toaster is chosen to be difficult.',
      'Temperature joins in too. Hot metal resists more, because its atoms shake about and get in the way. A filament lamp has around ten times more resistance when it is glowing than when it is cold.',
      { type: 'expand', title: 'Is it the volts or the amps that hurt?', text: 'Current through the body does the harm, but voltage is what drives it there. A 12 V car battery can deliver hundreds of amps, yet it cannot push much through dry skin. Mains voltage can. So treat high voltage as dangerous because of the current it can cause, and remember that wet skin has far less resistance.' },
    ),
    ...technically(
      'Resistance belongs to a particular object. Resistivity, ρ, belongs to the material. They are connected by shape:',
      { type: 'formula', tex: 'R = \\rho\\,\\frac{L}{A}', inputs: [
        { symbol: 'L', name: 'length of copper wire', unit: 'm', min: 0.1, max: 100, value: 10, log: true },
        { symbol: 'A', name: 'cross-section', unit: 'mm²', min: 0.05, max: 10, value: 0.5, log: true },
      ], result: { symbol: 'R', name: 'resistance', unit: 'Ω', of: ({ L, A }) => (1.7e-8 * L) / (A * 1e-6) }, say: (_, R) => `At 2 A this wire would drop ${(2 * R).toPrecision(2)} V and give off ${(4 * R).toPrecision(2)} W of heat. ${2 * R > 0.5 ? 'Too much for a 5 V supply: use a thicker wire.' : 'Acceptable for a 5 V supply.'}` },
      'Ohm’s law is a good description of metals and resistors at a steady temperature. It is not a law of nature. A [[diode]] passes almost nothing until about 0.6 V and then conducts freely, and a [[transistor]] is useful precisely because its behaviour can be changed. For these, engineers draw a curve of current against voltage and work from its slope.',
      'Real parts also have limits. A resistor has a power rating as well as a value. A common quarter-watt resistor with 5 V across it must be at least 100 Ω, because P = V²/R, and with less resistance it would overheat.',
    ),
    { type: 'expand', title: 'Why does an LED need a resistor?', text: 'An LED hardly limits its own current. Once the voltage across it passes a certain point, the current rises steeply. The resistor takes up the difference between the supply and the LED, and so decides the current. For a 5 V supply, a 2 V LED and 10 mA, the resistor must drop 3 V, so it should be 300 Ω. The nearest common value is 330 Ω.' },
  ],
  world: [
    { type: 'examples', items: [
      { title: 'Laptop charging', body: 'A laptop needs far more power than a phone. Pushing a large current through a thin cable would heat it, so the charger and laptop agree on a higher voltage, up to 20 V or more, and keep the current modest.', to: '/how-things-work/laptop' },
      { title: 'Smartphone battery', body: 'The phone never measures “percent full” directly. It measures voltage and current, adds up the charge that has gone in and out, and estimates the rest.', to: '/how-things-work/smartphone' },
      { title: 'Industrial sensors', body: 'Many factory sensors report by current, from 4 to 20 mA, instead of voltage. Current is the same all along a loop, so a long cable does not spoil the reading. And 0 mA can only mean a fault, such as a broken wire.' },
      { title: 'Robot motors', body: 'A motor that is stuck draws several times its normal current. Robots watch the current to notice that they have hit something.', to: '/how-things-work/robot' },
    ] },
  ],
  parts: [
    { type: 'explorer', diagram: {
      label: 'A supply, a resistor and an LED in a loop, with a meter measuring across and through them.',
      nodes: { voltmeter: ['Voltmeter, across', 1, 0, 'connection'], supply: ['Supply', 0, 1, 'matter'], resistor: ['Resistor', 1, 1, 'matter'], led: ['LED', 2, 1, 'machines'], ammeter: ['Ammeter, in the loop', 2, 2, 'connection'], ground: ['Ground', 0, 2, 'matter'] },
      links: ['supply>resistor', 'resistor>led', 'led>ammeter', 'ammeter>ground', 'ground>supply', 'voltmeter<>resistor: across'],
    }, components: [
      { id: 'supply', name: 'Supply', purpose: 'Sets the voltage.', how: 'A battery or power adapter. It offers a push, and the circuit takes as much current as it needs.', technical: 'A “5 V, 3 A” adapter holds 5 V and can deliver up to 3 A. It does not force 3 A into anything.', inputs: 'Mains or chemical energy', outputs: 'A fixed voltage', connects: 'The top and bottom of the loop', common: 'USB adapters, batteries, bench supplies', topic: 'power-regulation' },
      { id: 'resistor', name: 'Resistor', purpose: 'Sets the current.', how: 'A small part with a chosen resistance. It wastes a little energy as heat in return for keeping other parts safe.', technical: 'Usually a thin film of carbon or metal. The value is marked with coloured bands or digits, with a tolerance of 1% or 5%.', inputs: 'Current, and voltage across it', outputs: 'The same current, less voltage, some heat', connects: 'In line with the part it protects', common: '100 Ω to 1 MΩ, quarter watt', topic: 'resistors-potentiometers' },
      { id: 'led', name: 'LED', purpose: 'Uses the energy.', how: 'Turns current into light. Bright or dim depends on the current, not directly on the voltage.', technical: 'A light-emitting diode has a nearly constant forward voltage: around 2 V for red and 3 V for blue or white.', inputs: 'Current in one direction', outputs: 'Light', connects: 'After the resistor', common: '5 to 20 mA indicator LEDs', topic: 'diodes-transistors' },
      { id: 'voltmeter', name: 'Voltmeter', purpose: 'Compares two points.', how: 'Its two probes touch either side of a part. It must take almost no current itself, or it would change what it measures.', technical: 'Input resistance is typically 10 MΩ, so it draws less than a microamp from most circuits.', inputs: 'Two points', outputs: 'The difference in volts', connects: 'Across a part', common: 'The V setting on a multimeter', topic: 'multimeters-oscilloscopes' },
      { id: 'ground', name: 'Ground', purpose: 'The zero that everything is measured from.', how: 'One point of the circuit that we agree to call 0 volts. Usually it is the − side of the battery.', technical: 'In products it is a whole layer of copper in the circuit board, because every current has to return through it, and a poor return path adds noise.', inputs: 'Returning current', outputs: 'A shared reference', connects: 'The − side of the supply, and every part', common: 'Marked GND on boards', topic: 'circuit-analysis' },
      { id: 'ammeter', name: 'Ammeter', purpose: 'Counts what passes.', how: 'It goes into the loop, so that all the current must pass through it. It must have almost no resistance of its own.', technical: 'It measures the small voltage across a tiny known resistor inside. Connect it across a supply by mistake and it is nearly a short circuit, which is why meters have a fuse.', inputs: 'The whole current', outputs: 'A reading in amps', connects: 'In line, with the loop opened to let it in', common: 'The A setting on a multimeter', topic: 'multimeters-oscilloscopes' },
    ] },
  ],
  system: [
    'These three quantities are also how circuits talk to each other. One part’s output voltage is another part’s input, and the current it can supply decides how many others it can drive.',
    { type: 'mermaid', label: 'A sensor changes resistance, which changes a voltage, which a converter turns into a number, which a microcontroller uses to switch a motor.', caption: 'One idea at each step: resistance becomes voltage, voltage becomes a number, a number becomes a decision, and a decision becomes a large current.', code: `flowchart LR
  A["Sensor<br/>resistance changes"] --> B["Voltage divider<br/>voltage changes"]
  B --> C["Converter<br/>a number"]
  C --> D["Microcontroller<br/>decides"]
  D --> E["Transistor<br/>small voltage, large current"]
  E --> F["Motor"]` },
    'Start with the sensor. A temperature sensor changes its resistance. With a fixed resistor beside it, that change becomes a change in voltage. A [[adc|converter]] turns the voltage into a number for a [[microcontroller]]. The microcontroller’s pin can supply only a few milliamps, far too little for a motor, so it controls a [[transistor]], which lets a large current through.',
  ],
  security: [
    'Most electrical damage is one of the three quantities going out of range.',
    { type: 'concepts', items: [
      { name: 'Too much voltage', body: 'Pushes through insulation that was thin on purpose. A chip made for 3.3 V can be destroyed by 5 V. Protection parts divert the excess to ground.' },
      { name: 'Too much current', body: 'Overheats whatever it passes through. Fuses and current limits break the loop before the wire does.' },
      { name: 'Unwanted resistance', body: 'A loose or dirty contact gets hot, because all the current must squeeze through a few points. It is a common cause of electrical fires.' },
      { name: 'Sagging supply', body: 'When the voltage dips, digital circuits can misread a one as a zero. Chips include a detector that holds them in reset until the supply is healthy.' },
    ] },
    ...technically('The current a chip draws depends slightly on the data it is handling. Measured carefully enough, that can reveal secret keys, a method called power analysis. Defences include balancing the work so that every value costs the same, and adding noise.'),
  ],
  takeaways: [
    'Voltage is the push between two points, current is the flow through one point, and resistance is what stands in the way.',
    'I = V / R. You choose the voltage and the resistance. The current is the result.',
    'Around a loop, the current is the same everywhere and the voltage is shared out among the parts.',
    'A label such as “5 V, 3 A” means the voltage it holds and the most current it can give.',
    'Ohm’s law describes resistors and metals well. Diodes and transistors follow curves of their own.',
  ],
  check: { questions: [
    ask('double', 'choice', 'You double the voltage across a resistor. What happens to the current?',
      right('It doubles', 'I = V / R. The obstacle is the same and the push is twice as strong, so twice as much flows.'),
      wrong('It stays the same', 'It would only stay the same if the resistance doubled too.'),
      wrong('It halves', 'That is what doubling the resistance would do.')),
    ask('charger', 'scenario', 'Your phone came with a 5 V, 1 A charger. You plug it into a 5 V, 3 A charger. What happens?',
      wrong('The phone is forced to take 3 A and is damaged', 'A supply does not push current into a device. It holds a voltage, and the device takes what it needs.'),
      right('The phone takes what it needs, up to 3 A', 'The voltage matches, so it is safe. The higher number is only a limit on what the charger can give.'),
      wrong('It charges three times slower', 'More available current never slows charging. It may even be faster, if the phone can use it.')),
    ask('series', 'choice', 'In a loop with a resistor and an LED, where is the current largest?',
      wrong('Before the resistor', 'It is tempting to think the resistor uses some up. It uses energy, not charge.'),
      wrong('After the LED', 'The LED takes energy from the charge, but the charge itself carries on.'),
      right('It is the same everywhere', 'Charge cannot pile up or vanish, so each part of a single loop carries the same current.')),
    ponder('across-through', 'concept', 'Why do we say voltage “across” but current “through”?', 'Voltage compares two places, so it only makes sense between them, across the part that separates them. Current counts charge passing one place, so it goes through the part. The words also tell you how to connect a meter: across for voltage, and in line for current.'),
    ponder('resistor-value', 'practice', 'You have a 9 V battery and an LED that needs 2 V at 10 mA. Which resistor should you use?', 'The resistor must take up the other 7 V while 10 mA passes. R = V / I = 7 / 0.01 = 700 Ω. The nearest common value above is 750 Ω, or 820 Ω to be gentle. Check your answer in the circuit lab.'),
  ] },
  related: [
    { label: 'Simple circuit lab', to: '/lab/circuit', why: 'Change voltage and resistance, and see the current, light and heat respond.' },
    { label: 'Ohm’s law', to: '/explore/electronics/ohms-law', why: 'The topic that puts this one rule to work.' },
  ],
  references: [
    cite('resistivity', 'How length, area and material set resistance, and the value for copper.'),
    cite('driftVelocity', 'Why electrons lose energy as they pass through a metal.'),
  ],
} satisfies Lesson
