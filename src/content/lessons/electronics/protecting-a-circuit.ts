import type { Lesson } from '../../types'
import { cite } from '../../sources'
import { ask, ponder, right, simply, technically, wrong } from '../../write'

export default {
  id: 'protecting-a-circuit',
  intro: {
    what: 'Protection is everything in a circuit that does nothing on a good day. It waits for the battery to be put in backwards, for a spark from a finger, for a cable that is crushed, and it takes the blow so that the rest survives.',
    why: 'A circuit on your desk leads a sheltered life. In the world, people plug in the wrong charger, walk across carpets, pull cables with the power on, and trip over them. The parts that see to this cost a few cents. A returned device costs far more.',
    problem: 'Every fault has its own speed and its own size. A fuse is no help against a spark that lasts a billionth of a second, and a spark catcher is no help against a short circuit that lasts all night. You need to match the guard to the thief.',
    where: 'At every connector, at every battery, at every cable that leaves the case, and in the distribution board of your home.',
    engineer: 'Beginners design for what should happen. Engineers also design for what will happen. A list of faults, with an answer to each, is part of the design and not a repair.',
  },
  simple: [
    { type: 'statement', text: 'A house has a lock, a smoke alarm, a lightning rod and a stopcock. Nobody would try to replace them all with one very good lock.' },
    'Circuits are the same. There are five visitors you must expect.',
    '**Too much current.** Something is short-circuited, and the wire glows. The answer is a **fuse**: a deliberately weak piece of wire that melts first. **The wrong way round.** Someone puts the battery in backwards. The answer is a one-way valve, a diode or a transistor that acts as one.',
    '**A spark.** You walk across a carpet, touch a socket, and several thousand volts jump over. The answer is a tiny part right at the socket that conducts only when the voltage is much too high, and leads the spark to ground. **Too much voltage** for longer, because someone used the wrong charger. The answer is a switch that opens. **The kick of a coil.** You know that one already: a diode across it.',
    'One more thing protects **people** and not parts, and it always comes first. Keep the voltage so low that it cannot hurt anyone, or keep the dangerous part behind insulation that nobody can open without a tool. Every project in this app stays with the first.',
  ],
  fundamentals: [
    'Before the guards, one word that causes more confusion than any other: **ground**. It has three meanings.',
    { type: 'concepts', items: [
      { name: 'Signal ground', body: 'The zero from which a circuit counts its voltages, and the way back for all its currents. A battery toy has one, and it touches no earth at all.' },
      { name: 'Chassis ground', body: 'The metal case. It shields what is inside and leads sparks away. It is joined to signal ground on purpose, usually near the connectors.' },
      { name: 'Protective earth', body: 'The green and yellow wire in the wall. It leads into the soil. If a live wire touches a metal case, the current takes this way, and the fuse or breaker switches off.' },
      { name: 'Fuse and resettable fuse', body: 'One melts and must be replaced. The other, called a PTC, gets hot, grows a large resistance, and recovers when it has cooled.' },
      { name: 'Transient suppressor', body: 'A [[zener|Zener-like]] diode made for sparks, called a TVS diode. It conducts within less than a nanosecond.' },
      { name: 'Inrush', body: 'The rush of current when an empty capacitor is connected. For a moment it looks like a short circuit.' },
    ] },
    'How much voltage is harmless? Dry skin protects you from low voltages. As a rule, bare parts may be touched in dry rooms only up to about 25 volts of alternating or 60 volts of direct current, and much less when things are wet. Up to 50 and 120 volts still counts as “extra-low voltage”, but then the parts must be covered. What injures is the **current** through the body: from about 10 milliamps muscles cramp and you may not be able to let go, and from about 30 the heart is in danger. This is why the safety switch in a home trips at 30.',
  ],
  inside: [
    'Follow a spark into a device with a USB socket. The whole story lasts a tenth of a microsecond.',
    { type: 'walk', title: 'Eight thousand volts at the socket', diagram: {
      label: 'A finger discharges into a connector. A suppressor diode beside the connector leads the current to the ground plane and case, before a series resistor and the chip.',
      nodes: { finger: ['Finger', 0, 0, 'machines'], connector: ['Socket', 1, 0, 'connection'], trace: ['Signal trace', 2, 0, 'connection'], tvs: ['TVS diode', 1, 1, 'matter'], resistor: ['Series resistor', 2, 1, 'matter'], chip: ['Chip', 2, 2, 'code'], ground: ['Ground plane and case', 1, 2, 'matter'] },
      links: ['finger>connector: 30 A', 'connector>trace', 'connector>tvs', 'tvs>ground', 'trace>resistor', 'resistor>chip'],
    }, steps: [
      { title: 'The jump', body: 'Your body is a small capacitor charged to thousands of volts. The spark leaps before you touch the metal.', technical: 'The usual test, IEC 61000-4-2 at level 4, uses 8 kV by contact. Its current reaches about 30 A with a rise time of 0.8 ns.', at: ['finger', 'connector'] },
      { title: 'The wave arrives', body: 'The current runs along every piece of metal it finds. The nearest way to ground gets most of it.', technical: 'A rise that quick makes even a millimetre of trace matter. One nanohenry, about a millimetre of thin trace, costs almost 40 V.', at: ['connector', 'trace'] },
      { title: 'The guard opens', body: 'The suppressor sits directly beside the socket. It ignores the normal 5 volts, but now it conducts hard and leads the current into the ground.', technical: 'It clamps, it does not short. At tens of amps the voltage across it may still be 10 to 20 V. The datasheet calls this the clamping voltage.', at: ['tvs', 'ground', 'connector'] },
      { title: 'What is left', body: 'A small rest runs on towards the chip. A resistor in the line holds it back, and the chip’s own tiny protection swallows it.', technical: 'Each pin of a chip has two diodes to its supplies. They are made for handling in the factory, not for sparks at a socket.', at: ['trace', 'resistor', 'chip'] },
      { title: 'As if nothing had happened', body: 'After 100 nanoseconds it is over. The device may restart, but it lives.', technical: 'Test standards distinguish between “carries on”, “recovers by itself”, “needs a restart” and “is dead”. Decide which one you accept.', at: ['ground', 'chip'] },
    ] },
    'The position matters more than the part. The same diode three centimetres away, behind the chip, does nothing. **Protect at the border.**',
  ],
  deep: [
    ...simply(
      'How do you choose a fuse? Not by “a bit more than it needs” alone. It has to carry the normal current for ever, survive the rush when you plug in, and melt before the **wire** behind it gets hot. A fuse protects the cable from burning. It is far too slow to save a chip.',
      'Against a battery put in backwards there are three ways. A diode in the line is simplest, but it costs 0.7 volts all the time, which is a lot if you have only 3. A transistor used as a valve costs almost nothing. Or the connector fits only one way, which costs nothing at all and never fails. Good designs often do the last **and** one of the others.',
      'When you plug a device into a live supply, its empty capacitors gulp. Hundreds of amps can flow for a few microseconds. Plug contacts burn, and other devices on the same supply restart. A small part that starts with a high resistance and lets go slowly calms that.',
      { type: 'expand', title: 'Why must I not simply bridge a blown fuse?', text: 'Because it has just told you something. Something drew too much current, and that something is still there. With foil in its place, the next weakest part melts, perhaps a cable inside a wall. Find the cause, then fit a new fuse of the same value. If it goes again, stop.' },
    ),
    ...technically(
      '**Reverse polarity**, in numbers. A 1N4001 in the line drops up to 1.1 V at 1 A, so it wastes about a watt, and a 3 V battery is useless behind it. A Schottky diode drops 0.3 to 0.5 V. A p-channel MOSFET in the plus line, with its drain towards the battery, its source towards the load and its gate at ground, conducts through its body diode first and then opens its channel. With 50 mΩ it wastes 50 mW at 1 A. Turned round, the gate is no longer below the source, and it stays off. The gate must not see more than its limit, often 12 or 20 V, so at higher supplies a Zener diode protects it.',
      '**An input that may see too much**, such as a 3.3 V pin on a 12 V line, is saved by a resistor and a clamp:',
      { type: 'formula', tex: 'I = \\frac{V_{in} - V_{clamp}}{R}', inputs: [
        { symbol: 'V_in', name: 'highest voltage at the terminal', unit: 'V', min: 3, max: 100, step: 1, value: 24 },
        { symbol: 'V_clamp', name: 'voltage at which the clamp holds', unit: 'V', min: 2, max: 6, step: 0.1, value: 3.6 },
        { symbol: 'R', name: 'series resistor', unit: 'Ω', min: 100, max: 1e6, value: 10000, log: true },
      ], result: { symbol: 'I', name: 'current into the clamp', unit: 'A', of: (v) => Math.max(0, v.V_in - v.V_clamp) / v.R }, say: (v, i) => { const p = i * i * v.R; return `${i === 0 ? 'Nothing flows. The clamp is at rest.' : i > 0.005 ? 'That is too much for the diodes inside a chip. Use a separate Zener or TVS diode, or a larger resistor.' : i > 0.001 ? 'Many chips tolerate this briefly. Check “injection current” in the datasheet.' : 'Safe for nearly every input.'} The resistor turns ${p >= 0.1 ? `${p.toFixed(2)} W` : `${(p * 1000).toFixed(1)} mW`} into heat.` } },
      'The same resistor slows the input: with 10 pF of pin capacitance and 10 kΩ it is only 0.1 µs, but a converter may need a lower source resistance or a capacitor beside it.',
      '**Fuses** are given by a current they carry for ever and a curve of time against current. Twice the rating may take seconds, ten times a few milliseconds. The energy they let through, I²t, must be more than your inrush and less than the wire can take. A PTC trips in seconds, keeps a trickle flowing, and its trip current falls when it is warm.',
      '**Overvoltage** that lasts cannot be clamped, because no small diode can swallow 12 V × 2 A for minutes. Here a comparator opens a MOSFET in series, or a *crowbar* shorts the supply on purpose so that the fuse blows. Ready-made chips, called load switches or electronic fuses, combine overvoltage, overcurrent, soft start and reverse blocking.',
      { type: 'expand', title: 'Ground loops', text: 'Two devices, each earthed, are also joined by the shield of a signal cable. Now there is a ring. Any difference between the two earths, or any magnetic field through the ring, drives a current along the shield, and you hear it as hum. The cures are one common earth point, a signal sent as the difference between two wires, or a gap crossed by light or magnetism, called galvanic isolation. The cure is **never** to remove the protective earth.' },
    ),
  ],
  world: [
    { type: 'examples', items: [
      { title: 'Smartphone', body: 'Each contact of the USB-C socket has a suppressor. The charging chip checks the voltage before it closes its switch, so that a faulty charger with 20 volts does no harm.', to: '/how-things-work/smartphone' },
      { title: 'Smart lock', body: 'Batteries are inserted by people, in the dark. A transistor behind the contacts forgives the wrong way round.', to: '/how-things-work/smart-lock' },
      { title: 'Security camera', body: 'A long cable outdoors is an antenna for lightning. Large gas-filled tubes take the first blow, and small diodes the rest.', to: '/how-things-work/security-camera' },
      { title: 'Voltage monitor', body: 'In this project a pin that survives 5 volts measures a 12 volt battery. Without the divider and a clamp it would last one second.', to: '/engineering/projects/voltage-monitor' },
    ] },
  ],
  parts: [
    'The way of the current into a well-protected device, from the socket to the regulator.',
    { type: 'explorer', diagram: {
      label: 'Power enters at a connector, passes a fuse, meets a suppressor to ground, a reverse polarity transistor, an inrush limiter with bulk capacitor, and reaches the regulator.',
      nodes: { connector: ['Connector', 0, 0, 'connection'], fuse: ['Fuse', 1, 0, 'matter'], tvs: ['TVS diode', 1, 1, 'matter'], reverse: ['Reverse protection', 2, 0, 'matter'], inrush: ['Soft start', 2, 1, 'matter'], bulk: ['Bulk capacitor', 2, 2, 'matter'], regulator: ['Regulator', 1, 2, 'code'], ground: ['Ground', 0, 1] },
      links: ['connector>fuse', 'fuse>reverse', 'fuse>tvs', 'tvs>ground', 'reverse>inrush', 'inrush>bulk', 'bulk>regulator'],
    }, components: [
      { id: 'connector', name: 'Connector', purpose: 'The border.', how: 'Its shape is the first protection. A plug that cannot be turned round cannot be wrong.', technical: 'In a good connector, ground touches first and leaves last.', inputs: 'Whatever the world offers', outputs: 'The same', connects: 'Fuse and suppressors', topic: 'circuit-protection' },
      { id: 'fuse', name: 'Fuse', purpose: 'Prevents fire.', how: 'It melts, or grows a high resistance, when too much current flows for too long.', technical: 'Place it as close to the source as possible, because it protects only what comes after it.', inputs: 'The supply current', outputs: 'The same, up to a limit', connects: 'Everything behind it', common: '1.5 to 2 times the normal current', topic: 'electrical-safety' },
      { id: 'tvs', name: 'TVS diode', purpose: 'Catches short spikes.', how: 'It blocks normal voltages and conducts within a nanosecond when it gets too high.', technical: 'Choose its standoff voltage just above your highest normal voltage, and its clamping voltage below the limit of what follows. Together with the fuse it also protects against longer faults: it is sacrificed, usually fails as a short circuit, and the fuse blows.', inputs: 'Spikes', outputs: 'Current into ground', connects: 'Line and ground, by the shortest way', common: 'One for each exposed line', topic: 'circuit-protection' },
      { id: 'reverse', name: 'Reverse protection', purpose: 'Forgives the wrong way round.', how: 'A diode, or a transistor that acts as a better one.', inputs: 'Plus or minus', outputs: 'Only plus', connects: 'Fuse and capacitor', common: 'p-channel MOSFET', topic: 'diodes-transistors' },
      { id: 'inrush', name: 'Soft start', purpose: 'Fills the capacitors slowly.', how: 'A resistor that gets out of the way when it is warm, or a transistor that is opened over some milliseconds.', technical: 'A capacitor from gate to drain of the MOSFET turns a sudden step into a ramp. The current is then C × dV/dt.', inputs: 'A sudden voltage', outputs: 'A gentle rise', connects: 'Bulk capacitor', common: 'Needed from some hundred microfarads', topic: 'transistor-circuits' },
      { id: 'bulk', name: 'Bulk capacitor', purpose: 'Rides through short gaps.', how: 'It keeps the voltage up when the supply blinks, and damps the ringing of a long cable.', inputs: 'Current', outputs: 'Current, a moment later', connects: 'Before the regulator', common: '10 to 1,000 µF', topic: 'capacitors-inductors' },
      { id: 'regulator', name: 'Regulator', purpose: 'The last instance.', how: 'It accepts more than it needs, limits its current, and switches off when it gets too hot.', technical: 'Its absolute maximum input is the number that everything before it must respect.', inputs: 'A roughly right voltage', outputs: 'An exactly right one', connects: 'The rest of the circuit', topic: 'power-regulation' },
      { id: 'ground', name: 'Ground', purpose: 'Where the energy goes.', how: 'A wide area of copper, joined to the case near the connector. A thin trace here would spoil everything.', inputs: 'Spark currents', outputs: 'The way home', connects: 'Case and board', topic: 'pcb-design' },
    ] },
  ],
  system: [
    'Protection is planned from a table, not from a feeling. Go round the device and ask at each opening: what can come in here, and what stops it?',
    { type: 'mermaid', code: 'flowchart TD\n  A[Every connector, button and battery] --> B{What can go wrong?}\n  B --> C[Too much current:\\nfuse, limit]\n  B --> D[Wrong polarity:\\nshape, MOSFET]\n  B --> E[Spark:\\nTVS at the border]\n  B --> F[Too much voltage:\\nseries switch, clamp]\n  B --> G[Own coils:\\ndiode]\n  C & D & E & F & G --> H[Can a person be hurt?]\n  H -- yes --> I[Low voltage, insulation, earth]\n  H -- no --> J[Test each one on purpose]', label: 'A flowchart from every opening of a device to possible faults and their protections, ending with the question whether a person can be hurt', caption: 'The last box matters. A protection that has never been tested is a hope.' },
    'Example: a garden sensor with a 5 volt USB supply and a 10 metre cable to a probe. At USB: a resettable fuse of 500 milliamps, a suppressor for 5 volts, ground first. At the probe cable: a suppressor on each wire beside the terminal, then 1 kilohm in series, then 100 nanofarads. No reverse protection is needed for USB, because the plug takes care of it. For the screw terminals of the probe it is, because there a human will mix up the wires sooner or later.',
  ],
  security: [
    { type: 'concepts', items: [
      { name: 'Hidden damage', body: 'A part that has taken a spark may work for months and then fail. A test at the end of production does not find it. Prevention is the only cure: wrist strap, mat, and bags that conduct.' },
      { name: 'Every opening is an invitation', body: 'A socket that lets sparks in also lets people in. The same list of connectors serves both the protection engineer and the security engineer.' },
      { name: 'Faults made on purpose', body: 'Short dips or spikes on the supply can make a chip skip an instruction. Good filtering, a supervisor that resets the chip at low voltage, and checks that are made twice raise the price of such an attack.' },
      { name: 'Protection that is removed', body: 'A bridged fuse, a cut earth wire, a battery pack without its protection board: most serious accidents begin with someone who removed a guard because it was in the way.' },
    ] },
  ],
  takeaways: [
    'Match the guard to the fault: fuses for minutes, clamps for nanoseconds, valves for wrong polarity.',
    'Protect at the border, with the shortest possible way to ground.',
    '“Ground” can mean the zero of a circuit, a metal case or the earth. Say which one you mean.',
    'A fuse protects the wiring from fire. It does not save chips.',
    'People first: low voltage, or insulation that needs a tool to open.',
    'Test each protection on purpose, once.',
  ],
  check: { questions: [
    ask('fuse-chip', 'choice', 'A 1 A fuse sits in front of a microcontroller. By mistake, 12 V instead of 5 V are connected. What happens?',
      wrong('The fuse blows and saves the chip', 'It reacts to current, and in milliseconds at best. The chip dies in microseconds.'),
      right('The chip dies, and then the fuse may blow', 'A broken chip often becomes a short circuit. Then the fuse prevents a fire, which is its job.'),
      wrong('Nothing, because the current is below 1 A', 'The voltage is what destroys the chip here, whatever the current.')),
    ask('where-tvs', 'choice', 'Where does the suppressor for a USB socket belong?',
      right('Directly beside the socket, with a short way to ground', 'It must be the first thing the spark meets. Each millimetre of trace adds volts.'),
      wrong('Directly beside the chip it protects', 'By then the spark has already run across the whole board and into its neighbours.'),
      wrong('Anywhere on the line, since it is all one wire', 'For a rise of less than a nanosecond, a wire is not one point.')),
    ask('three-volts', 'scenario', 'A sensor runs on two AA cells, 3 V in all, and stops working below 2.4 V. You add a 1N4001 against wrong polarity. What have you done?',
      wrong('Made it safe at no cost', 'The diode takes about 0.7 volts even at small currents.'),
      right('Cut its battery life to almost nothing', 'Only 2.3 volts arrive from fresh cells. A MOSFET, or a holder that fits only one way, protects without that loss.'),
      wrong('Doubled its current', 'A diode in series does not change the current much. It takes voltage.')),
    ponder('earth-pin', 'concept', 'A device in a metal case has a plug with an earth pin. Another one, all plastic, has a plug without. How can both be safe?', 'They follow two different plans. In the first, a fault inside may put mains on the case, but the earth wire then carries a large current, and the breaker switches off within a fraction of a second. In the second there is no metal to touch, and two layers of insulation separate you from the mains, so that one of them may fail. Such devices carry the sign of a square within a square. What would not be safe is a metal case with neither earth nor double insulation.'),
    ponder('own-list', 'practice', 'Take a device with at least two sockets or a battery. For each opening, write down one thing that can go wrong and the protection you would expect.', 'For example a small Bluetooth speaker. USB socket: spark from a finger, so a TVS diode at each contact. Wrong charger, so a charging chip that disconnects above about 6 volts. Audio socket: a spark, and a cable plugged into an amplifier, so TVS and a series capacitor or resistor. Battery: short circuit and overcharging, so a protection circuit on the cell and a fuse. Buttons: a spark through the gap, so a ground ring around them or a resistor to the chip.'),
  ] },
  related: [
    { label: 'Diode', to: '/engineering/handbook/diode', why: 'Forward voltage, speed and the reverse voltage that kills it.' },
    { label: 'Drive a relay safely', to: '/lab/circuit-design/design-relay-driver', why: 'See the kick of a coil, with and without its diode.' },
    { label: 'Working safely with electricity', to: '/explore/electronics/electrical-safety', why: 'The topic behind the most important part of this lesson.' },
  ],
  references: [
    cite('esdLayout', 'The current and rise time of an 8 kV discharge, and why the suppressor belongs at the connector.'),
    cite('reversePolarity', 'Diode and MOSFET against a reversed battery, and what each costs.'),
    cite('d1n4001', 'Forward voltage of a common rectifier diode at 1 A.'),
  ],
} satisfies Lesson
