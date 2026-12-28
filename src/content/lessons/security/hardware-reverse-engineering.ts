import type { Lesson } from '../../types'
import { cite } from '../../sources'
import { ask, ponder, right, simply, technically, wrong } from '../../write'

export default {
  id: 'hardware-reverse-engineering',
  intro: {
    what: 'Somebody puts a circuit board in front of you. There is no schematic, no manual, only the thing itself. This lesson shows how to find out what it does and how it is built: by looking, reading datasheets, measuring and drawing.',
    why: 'Repair begins like this, and so does every honest check of a product before it is used. You cannot judge the security of a board as long as you do not know which chip talks to which.',
    problem: 'A board with two hundred parts looks like a city from the air. Beginners stare at single houses. What you need is a map: the station, the power plant, the main roads.',
    where: 'In repair shops, in museums that keep old machines running, in test laboratories, in companies that need a spare part for a machine whose maker no longer exists.',
    engineer: 'It is detective work with a method. You collect facts, mark each guess as a guess, and stop when you can answer the question that you started with. Most of it is done with your eyes and a search field.',
  },
  simple: [
    { type: 'statement', text: 'You arrive in a foreign town without a map. You do not begin by reading door signs. You look for the river, the railway and the tower.' },
    'On a board, the **power plant** comes first. Where does the electricity come in? Next to it stand large parts: coils, fat capacitors, a chip with a cooling area. From there, thick roads run to all others.',
    'Then look for the **town hall**, the largest square chip in the middle with many legs or with none in sight. That is usually the processor. Close to it lie its **archive**, a small chip with eight legs that keeps the program, and a little metal box, the **clock**, which gives the beat.',
    'At the edge are the **gates**: sockets, antennas, plugs for cables. What goes in and out there tells you more about the purpose than anything in the middle.',
    'And now comes the step that surprises most people. You take a magnifier, read the tiny print on a chip, and type it into a search engine. Very often a document of 80 pages appears, in which the maker explains every single leg. This is no trick and no secret. It is a **datasheet**, and it is made to be read.',
    'With four or five such documents and a meter that beeps when two points are joined, you can draw a map. A box for each important chip, a line for each connection. The map need not be complete. It must be honest: solid lines for what you measured, dashed ones for what you suppose.',
    { type: 'note', title: 'Three rules before the first screw', text: 'The board belongs to you, or its owner agreed in writing. It is never connected to the wall socket while it is open, and nothing that plugs into the wall is opened at all: capacitors can hold a dangerous charge. And you stop where a lock begins. Reading a board is allowed for you. Getting round a protection may not be, and you do not need it here.' },
  ],
  fundamentals: [
    { type: 'concepts', items: [
      { name: 'Package', body: 'The case of a chip. Its form and number of legs already narrow down what it is.' },
      { name: 'Marking', body: 'Print on a part: maker’s sign, type, date, batch. Small parts carry only a short code.' },
      { name: 'Reference designator', body: 'The label beside a part on the board: U for chips, R for resistors, C for capacitors, L for coils, J for connectors, TP for test points, Y or X for crystals.' },
      { name: 'Rail', body: 'A supply voltage, such as 3.3 V, that feeds a part of the board.' },
      { name: 'Net', body: 'Everything that is joined by copper and therefore has the same voltage.' },
      { name: 'Test point', body: 'A bare pad on which a machine in the factory puts a needle. Engineers leave them where something is worth measuring.' },
      { name: 'Via and layer', body: 'Copper runs on several floors. A via is the staircase between them.', term: 'via' },
      { name: 'Block diagram', body: 'A drawing with one box for each function. It is the most useful result of all.' },
    ] },
    'The order of the whole work, once as a list: **permission, photos, power, main chips, datasheets, buses, connectors, block diagram, open questions.** Take photos of both sides before you touch anything. They have settled many arguments.',
    { type: 'table', id: 'bench-instruments' },
  ],
  inside: [
    'The board on the table comes from an invented weather station that the workshop of a school wants to repair. It has a display, a radio and a battery. Here is what an hour with it looks like.',
    { type: 'walk', title: 'An unknown board, in eight looks', diagram: {
      label: 'The weather station: battery, regulator, processor, flash, radio with antenna, display connector, sensor chip, and five pads in a row.',
      nodes: { battery: ['Battery connector J1', 0, 0, 'matter'], reg: ['Regulator U2', 1, 0, 'matter'], cpu: ['Large chip U1', 1, 1, 'code'], flash: ['Eight legs, U3', 2, 0, 'matter'], radio: ['Module with antenna, U4', 2, 1, 'connection'], display: ['Flat cable J2', 0, 1, 'machines'], sensor: ['Tiny chip with a hole, U5', 1, 2, 'machines'], pads: ['Five pads, TP1 to TP5', 0, 2, 'logic'], clock: ['Metal can Y1', 2, 2, 'matter'] },
      links: ['battery>reg', 'reg>cpu: 3.3 V', 'cpu<>flash: four signals', 'cpu<>radio', 'cpu>display', 'sensor<>cpu: two signals', 'pads<>cpu', 'clock>cpu'],
    }, steps: [
      { title: 'Photos and light', body: 'Both sides, straight from above, then once with light from the side. In slanting light the print on chips becomes readable.', at: ['battery', 'cpu', 'display'] },
      { title: 'Where does the power come from?', body: 'Two thick traces lead from J1 to a small chip with a coil beside it. Behind it, the meter shows 3.3 volts.', technical: 'Coil plus chip plus two larger capacitors: a switching regulator. Measure the rail at a capacitor, not at the chip, where a slip can do harm.', at: ['battery', 'reg'] },
      { title: 'The town hall', body: 'U1 carries a readable type number. The search leads to a microcontroller with a datasheet of 120 pages.', technical: 'Note the page with the pin table and the page with the boot pins. You will need both again and again.', at: ['cpu'] },
      { title: 'The archive', body: 'U3 has eight legs and a number that contains “32”. It is a flash with 32 megabits, or 4 megabytes.', technical: 'Four of its legs go to pins of U1 that the table names as SPI: clock, select, in, out. Bits divided by eight gives bytes. This mistake is made every day.', at: ['flash', 'cpu'] },
      { title: 'The gates', body: 'A silver module with a wavy trace at the edge: an antenna. J2 leads to the display.', technical: 'Certified radio modules carry a number of the authority on the lid. Under that number, photos and documents are often public.', at: ['radio', 'display'] },
      { title: 'The chip with a hole', body: 'A tiny case with an opening in the lid. Air has to get in, so it measures air: humidity, perhaps pressure.', technical: 'Two signals with a resistor to 3.3 V on each: that is I²C. The address on the bus would confirm the type.', at: ['sensor', 'cpu'] },
      { title: 'Five pads in a row', body: 'Unused, evenly spaced, near the processor. The meter shows ground at one and 3.3 volts at another. Two of the rest lead to pins that the table calls serial wire debug.', technical: 'That is the finding: a debug port is present. Whether it is locked is a question for the assessment, and it is noted, not tried out.', at: ['pads', 'cpu'] },
      { title: 'The map', body: 'Nine boxes, eight lines, two of them dashed. And the reason for the repair is on it as well: the rail is fine, but Y1 has a crack.', at: ['clock', 'cpu', 'reg', 'flash', 'radio', 'sensor'] },
    ] },
    'Try the same on a drawn board in the board explorer. It has layers that can be switched, and signals that can be followed.',
  ],
  deep: [
    ...simply(
      '**What do the shapes tell?** Large and flat with many legs: a processor or something similar. Eight legs beside it: memory. Three legs and a metal tab: a regulator or a power transistor. A shiny little can: a clock. A row of golden holes: an unused connector. A black drop of resin: a chip without a case, glued straight onto the board, common in cheap goods. That one keeps its name to itself, and then you write “unknown” in the box.',
      '**How do you follow a road?** With the meter on “beep”. The board is off, without battery. One tip on a leg of the first chip, the other one on the legs of the second, one after another. If it beeps, the two are joined. It takes patience and nothing else. If it beeps between supply and ground, stop: that is a short circuit, or a large capacitor that is just filling up.',
      '**What if a part has no readable name?** Then its neighbours help. What is it connected to? Which voltage does it get? How many legs are there? A chip between a USB socket and the serial pins of the processor is almost certainly a translator between the two. A guess, but a good one. It becomes a fact when a second observation fits.',
      '**When are you done?** When your question is answered. Not when everything has a name. For the repair it was enough to find the clock. For a safety check you need the ways in and out, the memory, and the locks.',
      { type: 'expand', title: 'Is this allowed?', text: 'Taking apart a thing that you own, in order to understand or repair it, is legal in many countries, and in some it is protected expressly, for example so that things work together. But the rules differ, contracts can say something else, and getting round a technical protection is a separate matter with its own laws. If in doubt, or if it is your job, ask somebody who knows the law of your country before you start. This lesson stays on the safe side: own boards, looking, measuring, reading public documents.' },
    ),
    ...technically(
      '**Identification in a fixed order.** Maker’s logo, type number, package and number of pins, then the environment. For small parts there are collections of the short codes. Several parts share a code, so check the package and the pin that gets the supply. Record for each chip: designator, marking, probable type, how sure you are, source.',
      { type: 'code', language: 'text', title: 'A page of the notebook (example)', code: 'ref  marking        type               sure   why                          source\nU1   readable       microcontroller    yes    type number, pin table fits   datasheet p. 14\nU2   code "A7K"     buck regulator     likely coil, 3.3 V at the output     -\nU3   "...32..."     SPI flash 32 Mbit  yes    8 pins, 4 of them to SPI      datasheet p. 6\nU4   module lid     2.4 GHz radio      yes    approval number on the lid    public photos\nU5   none           humidity sensor    likely hole in the lid, pull-ups    -\nTP2  -              SWDIO              yes    beeps to U1 pin 34            U1 pin table\n\nopen: which pressure range? is the debug port locked?', notes: [
        { line: 1, text: 'The column “sure” is the most important one. It keeps guesses from turning into facts overnight.' },
        { line: 4, text: '32 megabits are 4 megabytes: 32 divided by 8.' },
        { line: 7, text: 'Found with the continuity test, with the power off.' },
        { line: 9, text: 'Open questions are a result as well. The next person begins there.' },
      ] },
      '**Layers.** Two-layer boards can be read against the light. With four or more, supply and ground lie inside, and you see only the ends of a connection. Continuity then says more than looking. Photograph both sides, mirror the lower picture and lay it under the upper one: vias are the points at which they meet. Free programs for board design can draw a schematic from your list of nets.',
      '**Recognising a bus by its electricity.** Idle at 3.3 V, two lines with pull-up resistors: I²C. One line with a steady clock while others change, and a select line that goes low: SPI. A single line, idle high, with short groups of pulses: UART. A pair that always moves in opposite directions: CAN, USB or Ethernet. The lesson on the three buses explains the signals.',
      'For a UART the speed is unknown at first. It follows from the shortest pulse, which lasts one bit:',
      { type: 'formula', tex: 'B = \\frac{1}{t_{bit}}', inputs: [
        { symbol: 't', name: 'shortest pulse on the line', unit: 'µs', min: 1, max: 900, value: 8.7, log: true },
      ], result: { symbol: 'B', name: 'speed', unit: 'baud', of: (v) => 1e6 / v.t }, say: (_, b) => { const usual = [1200, 2400, 4800, 9600, 19200, 38400, 57600, 115200, 230400, 460800, 921600], near = usual.reduce((x, y) => (Math.abs(Math.log(y / b)) < Math.abs(Math.log(x / b)) ? y : x)); return `The nearest usual speed is ${near.toLocaleString('en-GB')} baud${Math.abs(near / b - 1) > 0.05 ? ', but it is not close. Measure again, or look for an even shorter pulse' : ''}.` } },
      'To read such a line, the instrument must look often enough: at least four times, better ten times, in each bit. For 115,200 baud a sampling rate of 1 to 2 million samples a second is ample. An SPI bus at 20 MHz asks for 100 million or more.',
      '**Measuring without breaking anything.** Continuity and resistance only with the power off. Voltages against ground, with the ground clip attached first. Set logic inputs to the right level: 1.8 V signals are not recognised reliably with the setting for 3.3 V, and 5 V may damage the instrument. Supply from a source with current limit. A thermal camera shows a short circuit within seconds, and also which part does the work.',
      '**From the map to security.** Mark the trust boundaries on it: which lines leave the case, which chips hold data without power, which connectors lead into the processor. Then each question of the assessment has a place. Reading the content of a memory chip or stopping a processor is a further step. It belongs only to your own devices, and into a plan with permission.',
    ),
  ],
  world: [
    { type: 'examples', items: [
      { title: 'A repair café', body: 'A radio is silent. The map has four boxes, and the third gets no voltage. A part for ten cents saves the radio.', to: '/learn/debugging-hardware' },
      { title: 'A machine without a maker', body: 'A plant needs a control board that has not been made for fifteen years. Somebody reconstructs the schematic, and a small series is built.', to: '/how-things-work/plc' },
      { title: 'Teardowns in public', body: 'Repair websites and journalists photograph new phones layer by layer. From their pictures, you can learn to recognise parts without opening anything.', to: '/how-things-work/case-studies/iphone-15' },
      { title: 'A development board', body: 'The best start: its schematic is public. Make your own map first, then compare. You see at once what you overlooked.', to: '/security/projects/map-esp32-board' },
    ] },
    'A worked mistake, invented and typical. Somebody maps a camera board and writes: “U7 encrypts the memory.”',
    { type: 'concepts', items: [
      { name: 'What was seen', body: 'A chip with eight legs between processor and flash. Its marking began with the same letters as a known crypto chip.' },
      { name: 'What it was', body: 'A level shifter, which translates between 1.8 and 3.3 volts. The first letters named only the maker.' },
      { name: 'What followed', body: 'The report praised a protection that did not exist. The flash was readable without any effort.' },
      { name: 'What would have prevented it', body: 'The column “sure”, and a second observation. A crypto chip usually hangs beside other parts on a bus, I²C or SPI. It rarely sits in the middle of the lines to the flash.' },
    ] },
  ],
  parts: [
    { type: 'explorer', diagram: {
      label: 'What to look for on a board, area by area: power, processor, memory, clock, radio, connectors, test points, inner layers.',
      nodes: { power: ['Power area', 0, 0, 'matter'], proc: ['Processor area', 1, 0, 'code'], memory: ['Memory', 2, 0, 'matter'], clock: ['Clock', 0, 1, 'matter'], layers: ['Inner layers', 1, 1, 'connection'], radio: ['Radio area', 2, 1, 'connection'], tests: ['Test points', 0, 2, 'logic'], edge: ['Connectors', 1, 2, 'machines'], sense: ['Sensors and outputs', 2, 2, 'machines'] },
      links: ['power>proc', 'proc<>memory', 'clock>layers', 'proc<>layers', 'layers<>radio', 'tests<>layers', 'layers<>edge', 'edge<>sense'],
    }, components: [
      { id: 'power', name: 'Power area', purpose: 'Turns the supply into the voltages that the chips need.', how: 'Coils, large capacitors, wide copper.', inputs: 'Battery or adapter', outputs: 'Rails', connects: 'Everything', topic: 'power-regulation', what: 'Look for coils, and measure at the capacitors.' },
      { id: 'proc', name: 'Processor area', purpose: 'Does the thinking.', how: 'The chip with the most connections, surrounded by many small capacitors.', inputs: 'All signals', outputs: 'All signals', connects: 'Memory, buses', topic: 'mpu-vs-mcu', what: 'Read the marking. Find the pin table of the datasheet.' },
      { id: 'memory', name: 'Memory', purpose: 'Keeps the program, and in larger devices working data.', how: 'Eight legs: usually flash. A dense chip close to the processor with wavy traces: working memory.', inputs: 'Data', outputs: 'Data', connects: 'Processor', topic: 'spi', what: 'Wavy traces make several lines equally long.' },
      { id: 'clock', name: 'Clock', purpose: 'Gives the beat.', how: 'A metal can or a small ceramic box beside two pins.', inputs: 'Power', outputs: 'A steady signal', connects: 'Processor, radio', topic: 'oscillators', what: 'The print is often the frequency.' },
      { id: 'layers', name: 'Inner layers', purpose: 'Carry supply, ground and hidden signals.', how: 'Copper inside the board, reached through vias.', inputs: 'Signals', outputs: 'Signals', connects: 'All areas', topic: 'pcb-fundamentals', what: 'Only the continuity test shows where a line comes out again.' },
      { id: 'radio', name: 'Radio area', purpose: 'Sends and receives.', how: 'A metal lid, a wavy or folded trace, or a tiny round socket.', inputs: 'Waves', outputs: 'Waves', connects: 'Processor', topic: 'antennas', what: 'An approval number leads to public documents.' },
      { id: 'tests', name: 'Test points', purpose: 'Let the factory measure.', how: 'Round bare pads, often in rows, sometimes with TP and a number.', inputs: 'Needles', outputs: 'Values', connects: 'Interesting nets', topic: 'debug-security', what: 'They show what the designers found worth measuring.' },
      { id: 'edge', name: 'Connectors', purpose: 'Lead outside.', how: 'Sockets, flat cables, unused rows of holes.', inputs: 'Cables', outputs: 'Cables', connects: 'The world', topic: 'attack-surfaces', what: 'Each one is an entry in the list of ways in.' },
      { id: 'sense', name: 'Sensors and outputs', purpose: 'Feel and act.', how: 'Holes for air, windows for light, thick traces for motors.', inputs: 'The world', outputs: 'The world', connects: 'Buses and pins', topic: 'iot-sensors-actuators', what: 'The shape follows what has to get in.' },
    ] },
  ],
  system: [
    'A map of the hardware is the first of three. The second is a map of the software: which programs run, which files are in the image. The third is a map of the conversations: with whom does the device speak? Together they give the drawing on which a threat model is built.',
    { type: 'mermaid', label: 'From a board to answers: permission, photos, parts, datasheets, connections, block diagram, then repair, documentation or assessment.', caption: 'The loop between parts and connections is walked several times.', code: `flowchart LR
  A["Permission"] --> B["Photos"] --> C["Parts"]
  C --> D["Datasheets"] --> E["Connections"]
  E -- "new questions" --> C
  E --> F["Block diagram"]
  F --> G["Repair"]
  F --> H["Documentation"]
  F --> I["Assessment,<br/>with a plan"]` },
    'The knowledge from other lessons comes together here: how a board is made tells you why test points exist, a datasheet tells you what a pin may do, and the buses tell you what kind of line you have in front of you.',
  ],
  security: [
    'Two views belong together: yours on a strange board, and that of others on a board of your own.',
    { type: 'concepts', items: [
      { name: 'Expect to be read', body: 'Whoever buys your product can make this map. A design whose safety depends on nobody doing so has none.' },
      { name: 'What a map gives away', body: 'Types of chips, buses, connectors. That is acceptable. What it must not give away is a key or an open door.' },
      { name: 'Ground-off markings', body: 'They cost a reader an afternoon and make your own repairs harder. Spend the effort on locks.' },
      { name: 'Buried lines', body: 'Sensitive buses on inner layers or inside one package make probing harder. A sensible addition, once the locks are in place.' },
      { name: 'Test points', body: 'The factory needs them. So the port behind them is locked after the test, and not the pad removed.' },
    ] },
    'And for yourself while working, in this order: ownership or written permission, no mains voltage, battery out before the continuity test, photos before every step, stop at a protection. Keep pictures of other people’s devices to yourself if serial numbers or personal data can be seen on them.',
    ...technically('Threat model for the reader, in brief: what is worth protecting is your health, the device, and the rights of others. Charged capacitors and lithium cells are the main danger, static electricity the most frequent one for chips. What remains is the risk of drawing a wrong conclusion, and against that only the second observation helps.'),
  ],
  takeaways: [
    'Look for the map first: power, processor, memory, clock, gates. Single parts come later.',
    'Read the marking, find the datasheet. Most of the work is reading public documents.',
    'Mark how sure you are. A guess becomes a fact only with a second observation.',
    'Test connections with the power off. Recognise buses by pull-ups, clocks and pairs.',
    'A block diagram with open questions is the result. Stop when your question is answered.',
    'Work on your own boards, and stop where a protection begins.',
  ],
  check: { questions: [
    ask('mbit', 'practice', 'A flash chip is marked with a type that stands for 64 Mbit. How large an image can it hold?',
      right('8 megabytes', '64 divided by 8. Makers of memory chips count in bits, files are counted in bytes.'),
      wrong('64 megabytes', 'That would be 512 Mbit. The unit makes the difference.'),
      wrong('6.4 megabytes', 'A byte has 8 bits, not 10.')),
    ask('i2c', 'choice', 'Two lines run from the processor to a tiny chip, each with a resistor to 3.3 V. What is it most likely?',
      wrong('UART', 'It needs no pull-up resistors, and its two lines go in opposite directions.'),
      right('I²C', 'Both lines are only pulled low by the chips. The resistors bring them up again.'),
      wrong('The power supply of the chip', 'Supply lines have no resistor to themselves, but capacitors to ground.')),
    ask('beep', 'scenario', 'With the battery removed, the meter beeps briefly between 3.3 V and ground, then falls silent. What does it mean?',
      wrong('A short circuit', 'A short would keep beeping.'),
      wrong('The meter is broken', 'It behaves exactly as it should.'),
      right('A capacitor is being charged by the meter', 'At first much current flows and it looks like a connection. When the capacitor is full, the resistance rises.')),
    ask('sure', 'concept', 'Why does the notebook have a column “sure”?',
      right('So that guesses are not taken for facts later', 'After two weeks nobody remembers which line was measured and which supposed. The level shifter in the example became a crypto chip in this way.'),
      wrong('So that one finishes faster', 'It takes a little longer. It saves the time of a wrong conclusion.'),
      wrong('Because datasheets are often wrong', 'They are rarely wrong. The match between part and datasheet is what may be.')),
    ponder('map', 'practice', 'Find a photo of a development board whose schematic is public, for example from its maker. Draw a block diagram from the photo alone. Then compare it with the schematic.', 'A good result has five to eight boxes: USB socket, translator from USB to serial, regulator, module with processor and radio, one or two buttons, a light, the rows of pins. Typical gaps: the two transistors that put the chip into programming mode, the protection diode at the USB socket, and which pins are used already. Note what you could not know from the photo, and which hint would have helped, such as the coil that is missing beside a linear regulator.'),
    ponder('own', 'concept', 'You design a product. A colleague says: “If we grind the markings off all chips, nobody can analyse it.” What do you answer?', 'It delays someone by some hours: package, pin count, supply and signals still give a good idea, and a processor often says who it is. At the same time our own service gets more expensive, and buyers cannot check anything. What we need is a design that stays safe when the map is known: unique keys in protected storage, locked debug port, signed updates, encrypted flash. If all that is done and money is left, we may talk about markings.'),
  ] },
  related: [
    { label: 'The board explorer', to: '/visualizations/board-explorer', why: 'An invented board with layers and signals to follow.' },
    { label: 'Debugging hardware', to: '/learn/debugging-hardware', why: 'The same instruments, looking for a fault.' },
    { label: 'Reading a datasheet', to: '/learn/reading-a-datasheet', why: 'The document that does most of the work.' },
    { label: 'UART, I²C and SPI', to: '/learn/uart-i2c-spi', why: 'What the signals on the lines mean.' },
    { label: 'Logic analysers', to: '/security/toolkit#logic-analyser', why: 'Which kinds there are, and what they cannot do.' },
    { label: 'Testing the security of a device', to: '/learn/testing-hardware-security', why: 'What comes after the map.' },
  ],
  references: [
    cite('sparkfunMeter', 'Measuring voltage and resistance, and following connections with the continuity test.'),
    cite('keysightScope', 'Bandwidth, sampling rate and other limits of an oscilloscope.'),
    cite('sparkfunSerial', 'How a serial line sends its bits, and the usual speeds.'),
    cite('sigrok', 'Free programs for recording and decoding signals.'),
    cite('usbif', 'Which buses the software of a logic analyser can translate.'),
    cite('etsi303645', 'Why debug interfaces of a finished product are disabled or protected.'),
  ],
} satisfies Lesson
