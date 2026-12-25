import type { Lesson } from '../../types'
import { cite } from '../../sources'
import { ask, ponder, right, simply, technically, wrong } from '../../write'

export default {
  id: 'from-schematic-to-board',
  intro: {
    what: 'A printed circuit board, or [[pcb|PCB]], holds the parts of a circuit and is also the wiring between them. This lesson follows one from a drawing of symbols to the files that a factory needs, using tools that cost nothing.',
    why: 'A circuit on a breadboard is a sketch. Wires slip out, contacts are poor, and nobody can build a second one exactly like it. A board is the finished version: small, sturdy, and the same every time.',
    problem: 'A modern chip has dozens or hundreds of connections, often less than half a millimetre apart. No hand could wire that. Printing the wires, all at once and in several layers, is the only way.',
    where: 'In everything electronic you own. Hobbyists use the same process as companies: draw, lay out, check, send files, and get five boards by post a week or two later.',
    engineer: 'A board is a promise in copper. A forgotten wire on a breadboard costs a minute. On a board it costs two weeks. So the workflow is built around checks, and learning the checks is as important as learning to draw.',
  },
  simple: [
    { type: 'statement', text: 'A schematic is like a family tree. It says who is related to whom. It does not say where anybody lives.' },
    'In a **schematic** each part is a symbol, and lines show what is connected. You draw it so that a person can understand it: power at the top, ground at the bottom, signals from left to right. Nothing in it has a real size or place.',
    'The **board layout** is the map of the town. Now each part has a real house, with real doors: the small copper areas where its legs are soldered. You decide where every house stands. Then you build the roads between them, in copper, and no two roads may cross. If they must, one of them dives through a hole and continues on another floor.',
    'The computer never lets you forget anything. As long as two points that belong together are not joined, it shows a thin line between them. When the last thin line is gone, and an automatic check finds no fault, you save a few files and send them to a factory.',
  ],
  fundamentals: [
    { type: 'concepts', items: [
      { name: 'Copper layers', body: 'Thin sheets of copper from which the wires are made. Simple boards have two, one on each side. Many devices use four, six or more.' },
      { name: 'Trace', body: 'A copper wire on the board. It can be thinner than half a millimetre.' },
      { name: 'Pad', body: 'A bare piece of copper to which a leg of a part is soldered.' },
      { name: 'Via', body: 'A small hole, plated with copper inside, that joins layers.', term: 'via' },
      { name: 'Solder mask', body: 'The coloured coat, often green. It covers everything except the pads, so that solder stays where it belongs.' },
      { name: 'Silkscreen', body: 'The printed letters and outlines, usually white. They tell people which part goes where.' },
      { name: 'Footprint', body: 'The set of pads that fits one kind of part.', term: 'footprint' },
    ] },
    'There are two families of parts. **Through-hole** parts have wires that go through the board and are soldered on the other side. They are easy to handle and hold well, which is good for plugs. **Surface-mount** parts sit flat on pads. They are smaller, cheaper to place by machine, and by now almost everything.',
    'The usual board is 1.6 millimetres thick and made from glass fibre and resin, a material called FR-4. The copper on it is usually 35 micrometres thick. The trade calls this “one ounce”, because one ounce of copper spread over a square foot has that thickness.',
    { type: 'formula', tex: 'R = \\rho\\,\\frac{L}{W\\,H}', inputs: [
      { symbol: 'L', name: 'length of the trace', unit: 'm', min: 0.005, max: 0.5, value: 0.05, log: true },
      { symbol: 'W', name: 'width', unit: 'm', min: 1e-4, max: 5e-3, value: 2.5e-4, log: true },
      { symbol: 'H', name: 'copper thickness', unit: 'm', min: 1.8e-5, max: 7e-5, value: 3.5e-5, log: true },
    ], result: { symbol: 'R', name: 'resistance of the trace', unit: 'Ω', of: (v) => (1.72e-8 * v.L) / (v.W * v.H) }, say: (_, r) => `At 1 A it would lose ${r >= 0.1 ? `${r.toFixed(2)} V` : `${(r * 1000).toFixed(1)} mV`}. ${r > 0.05 ? 'For a signal that does not matter. For a supply, make it wider.' : 'Low enough for most purposes.'}` },
  ],
  inside: [
    'These are the steps in KiCad, a free program that hobbyists and companies use. Other programs have the same steps under other names.',
    { type: 'walk', title: 'From idea to factory', diagram: {
      label: 'Schematic, rule check, footprints, board outline and placement, routing, design rule check, and output files that go to the factory.',
      nodes: { schematic: ['Schematic', 0, 0, 'logic'], erc: ['Electrical check', 1, 0, 'connection'], footprints: ['Footprints', 2, 0, 'matter'], update: ['Update board', 3, 0, 'code'], place: ['Placement', 3, 1, 'code'], route: ['Routing', 2, 1, 'code'], drc: ['Design rule check', 1, 1, 'connection'], files: ['Factory files', 0, 1, 'machines'] },
      links: ['schematic>erc', 'erc>footprints', 'footprints>update', 'update>place', 'place>route', 'route>drc', 'drc>files'],
    }, steps: [
      { title: 'Draw the schematic', body: 'Choose symbols from the library, place them, and join their pins. Give every part a value. The program numbers them: R1, R2, C1.', technical: 'Name important nets, such as VBUS, 3V3 or SDA. Mark pins that are meant to be open with a no-connect flag, otherwise the check will complain about them, and rightly so.', at: ['schematic'] },
      { title: 'Check the logic', body: 'The electrical rules check looks for pins that lead nowhere, two outputs joined together, or a supply pin that nothing feeds.', technical: 'ERC, the electrical rules check, knows only the types of pins. It cannot tell whether a resistor has the right value. A second person reading the schematic finds what it cannot.', at: ['schematic', 'erc'] },
      { title: 'Give every symbol a body', body: 'The same resistor symbol can be a tiny grain or a part with long wires. Assign the footprint of the part you will really buy.', technical: 'Compare pad sizes, spacing and pin numbers with the drawing in the datasheet. Print the board 1:1 on paper and lay the real parts on it. This finds errors that no program can.', at: ['footprints'] },
      { title: 'Move to the board', body: 'One command brings all parts into the layout editor, tied together by thin lines. Draw the outline of the board.', technical: '“Update PCB from schematic” can be repeated at any time. Always change the schematic first and update, never the other way round. The outline goes on the layer Edge.Cuts. Under Board Setup, enter the limits of your manufacturer.', at: ['update', 'place'] },
      { title: 'Place', body: 'First what must be in a fixed place: plugs, buttons, holes. Then the main chip. Then the small parts, close to the pins they serve.', technical: 'Most of the quality of a layout is decided here. Turn parts so that the thin lines cross as little as possible. Decoupling capacitors belong right at the supply pins.', at: ['place'] },
      { title: 'Route', body: 'Draw the copper. Short and direct for important signals, wide for power. Fill the free area with ground.', technical: 'Copper zones make the ground fill. Refill them after every change (the B key), because an old fill can hide a missing connection.', at: ['route'] },
      { title: 'Check the geometry', body: 'The design rule check measures every distance and lists every connection that is still missing. Do not stop before it reports nothing.', technical: 'DRC, the design rule check, covers clearance, minimum widths, holes and courtyards, and compares the board with the schematic.', at: ['drc'] },
      { title: 'Make the files', body: 'Export the layers, the holes and the lists of parts. Look at them in a viewer before you order. The factory builds exactly what is in them, mistakes included.', at: ['drc', 'files'] },
    ] },
  ],
  deep: [
    ...simply(
      'What do the factory files contain? Each layer is one file, like one colour in a print. There is a file for the copper on top, one for the copper below, two for the coloured coat, two for the letters, and one for the outline. Another file lists every hole and its size. They are usually [[gerber|Gerber files]], a format that every factory understands.',
      'If the factory should also put the parts on, it needs two lists. The **bill of materials** says what to buy: which part, how many, which number. The **placement file** says where each part goes and which way round. A machine reads it and sets the parts down, several every second.',
      'Beginners make a few mistakes again and again. A plug that points into the board. A chip whose pins are counted the wrong way round, because the footprint was seen from below. A mounting hole under a tall part. All of them can be seen in the three-dimensional view, if you take a minute to look.',
      { type: 'expand', title: 'Should I use the autorouter?', text: 'An autorouter draws the traces for you. For a simple board with few demands it can work. But it does not know that one line carries a sensitive signal and another a loud one. Most designers place and route the important parts by hand and use automatic help for the rest. While you learn, do it by hand. You will understand the board afterwards.' },
    ),
    ...technically(
      '**Layers in KiCad.** F.Cu and B.Cu are the outer copper layers, In1.Cu and so on the inner ones. F.Mask and B.Mask are drawn as negatives: what you draw there is an **opening**. F.Paste is used for the solder stencil. F.Silkscreen is printed. F.Courtyard marks the room a part needs, and F.Fab is documentation.',
      '**Stack-up.** With two layers, use the lower one as ground as far as possible. With four, the usual order is signals, ground, power, signals. The two inner planes sit close to the outer layers, so every trace has its return path right beneath it. For anything with a radio, USB or a fast converter, four layers are worth their small extra cost.',
      '**Rules from the manufacturer.** Enter them before you route. A typical low-cost process accepts traces and gaps of about 0.15 mm, or 6 mil, and drills from about 0.3 mm. That is the limit, not a goal. Use 0.2 to 0.25 mm where there is room, since it raises the yield and costs nothing.',
      '**Annular ring.** The ring of copper around a hole must survive a drill that is slightly off centre. A via with a 0.3 mm hole and a 0.6 mm pad leaves 0.15 mm on each side.',
      '**The output set:**',
      { type: 'concepts', items: [
        { name: 'Gerber', body: 'One file for each copper, mask, paste and silkscreen layer, and one for the outline. The modern version, X2, also says what each file is.' },
        { name: 'Drill', body: 'Position and diameter of every hole. Plated and unplated holes are kept apart.' },
        { name: 'BOM', body: 'Bill of materials: reference, value, package, manufacturer and part number, and an approved substitute.' },
        { name: 'Position file', body: 'Reference, x, y, rotation and side, for pick-and-place machines. Rotations differ between libraries, so check the assembler’s preview.' },
        { name: 'Netlist', body: 'What must be connected to what, for the electrical test of the bare board.' },
      ] },
      '**Version control.** KiCad files are text. Keep them in Git, tag the version that you order, and print that version on the silkscreen. When a board on your table misbehaves a year later, you will want to know which drawing it came from.',
    ),
  ],
  world: [
    { type: 'examples', items: [
      { title: 'A board of your own', body: 'The project library takes a small sensor board through all of these steps, up to the moment when you switch it on for the first time.', to: '/engineering/projects/sensor-pcb' },
      { title: 'Router', body: 'Open one and you see the ideas at once: plugs along one edge, chips under metal cans, and radio parts as far as possible from the supply.', to: '/how-things-work/wifi-router' },
      { title: 'Laptop', body: 'One large board with eight or more layers, shaped around fans and battery. It takes a team months to lay out.', to: '/how-things-work/laptop' },
      { title: 'Smartphone', body: 'Boards stacked on top of each other, with chips on both sides and holes thinner than a hair, made with lasers.', to: '/how-things-work/smartphone' },
    ] },
  ],
  parts: [
    { type: 'explorer', diagram: {
      label: 'What a finished board is made of, from the printed letters on top to the bottom copper.',
      nodes: { silk: ['Silkscreen', 0, 0, 'connection'], mask: ['Solder mask', 1, 0, 'machines'], finish: ['Surface finish', 2, 0, 'matter'], top: ['Top copper', 0, 1, 'matter'], core: ['Laminate', 1, 1, 'code'], via: ['Via', 2, 1, 'matter'], inner: ['Inner layers', 0, 2, 'matter'], bottom: ['Bottom copper', 1, 2, 'matter'], hole: ['Plated hole', 2, 2, 'matter'] },
      links: ['silk>mask', 'mask>finish', 'mask>top', 'top>core', 'core>via', 'core>inner', 'inner>bottom', 'via>hole'],
    }, components: [
      { id: 'silk', name: 'Silkscreen', purpose: 'Speaks to people.', how: 'Part numbers, plus signs, the name and version of the board. Mark pin 1 and the polarity where they can still be seen after assembly.', inputs: 'Your text', outputs: 'White ink', connects: 'On top of the mask, never on pads', common: 'Letters from 1 mm high', topic: 'pcb-fundamentals' },
      { id: 'mask', name: 'Solder mask', purpose: 'Keeps solder on the pads and air off the copper.', how: 'A thin layer of lacquer with openings.', technical: 'Between two fine pins a narrow web of mask must remain, usually at least about 0.1 mm, or solder will bridge them.', inputs: 'Light and lacquer', outputs: 'A colour and protection', connects: 'Over copper and laminate', common: '10 to 25 µm', topic: 'pcb-manufacturing' },
      { id: 'finish', name: 'Surface finish', purpose: 'Keeps the pads fit for soldering.', how: 'Bare copper goes dull within weeks. A coat of tin or gold prevents that.', technical: 'Tin (HASL) is cheap but uneven. Gold over nickel (ENIG) is flat, which fine pitches and large chips need.', inputs: 'Bare copper pads', outputs: 'Pads that take solder for months', connects: 'Pads and solder', common: 'HASL or ENIG', topic: 'pcb-manufacturing' },
      { id: 'top', name: 'Top copper', purpose: 'Carries parts and signals.', how: 'What is left of a full sheet after everything unnecessary has been etched away.', inputs: 'Currents', outputs: 'Connections', connects: 'Pads and vias', common: '35 µm', topic: 'pcb-design' },
      { id: 'core', name: 'Laminate', purpose: 'Carries everything and insulates.', how: 'Woven glass in epoxy resin. It is stiff, does not burn easily and hardly changes with moisture.', technical: 'Its relative permittivity is about 4 to 4.6, which decides how fast signals travel and how much capacitance traces have.', inputs: 'Mechanical load and heat', outputs: 'A stable shape', connects: 'All copper layers', common: 'FR-4, 1.6 mm in total', topic: 'pcb-fundamentals' },
      { id: 'via', name: 'Via', purpose: 'Joins layers.', how: 'A drilled hole whose wall has been plated with copper.', technical: 'A small via carries roughly an amp and has an inductance of about 1 nH. Use several in parallel for power and heat.', inputs: 'Current on one layer', outputs: 'Current on another', connects: 'Two or more copper layers', common: '0.3 mm hole, 0.6 mm pad', topic: 'pcb-design' },
      { id: 'inner', name: 'Inner layers', purpose: 'Give ground and power a whole sheet each.', how: 'They are etched first and pressed into the board afterwards.', inputs: 'Return currents', outputs: 'A calm reference for all signals', connects: 'Vias', common: '0, 2, 4 or more', topic: 'signal-integrity' },
      { id: 'bottom', name: 'Bottom copper', purpose: 'Takes what does not fit on top.', how: 'On a simple board, mostly ground, with a few short crossings.', inputs: 'Currents', outputs: 'Connections', connects: 'Vias and through-hole parts', common: '35 µm', topic: 'pcb-design' },
      { id: 'hole', name: 'Plated hole', purpose: 'Holds parts with legs.', how: 'The leg goes through, and solder fills the whole hole. This is much stronger than a pad on the surface.', inputs: 'A wire or pin', outputs: 'A strong joint on both sides', connects: 'Both outer layers', common: 'Leg diameter plus about 0.2 to 0.3 mm', topic: 'pcb-fundamentals' },
    ] },
  ],
  system: [
    'Boards are rarely right the first time. Professionals plan for that. They order a few, bring them to life step by step, note what is wrong, and order a second version.',
    { type: 'mermaid', label: 'The loop of making a board: schematic, layout, checks, order, assembly, tests, and back to the schematic with the corrections.', caption: 'Each arrow that points back is cheaper the earlier you take it.', code: 'flowchart LR\n  A["Schematic"] --> B["Layout"]\n  B --> C["Checks and review"]\n  C -- "faults" --> A\n  C --> D["Order"]\n  D --> E["Assemble"]\n  E --> F["First power-on, tests"]\n  F -- "corrections" --> A\n  F --> G["Release"]' },
    ...simply('Give yourself help for later. Add a few bare points where you can hold a probe: ground, every supply, the important signals. Leave space for a part that you may need. Print the name of each plug beside it. These things cost nothing on the drawing and save hours at the table.'),
    ...technically('For the first version, add zero-ohm links in the supply of each section, so that sections can be tested one by one, and test points on all rails, reset, clock and buses. Keep the debug connector. Before you order, hold a review with a fixed list: footprints against datasheets, polarity of every diode, pull-ups, unused inputs, connector pinouts, and the current in every supply trace.'),
  ],
  security: [
    'A board tells a story to anyone who looks at it. Names on the silkscreen, a row of holes labelled “RX, TX, GND”, a debug connector beside the processor: practical while you develop, and an invitation later.',
    { type: 'concepts', items: [
      { name: 'Decide on purpose', body: 'Which test points stay in the product? Which labels? Hiding them is no protection by itself, so the ports behind them must be locked in the chip.' },
      { name: 'Files are the design', body: 'Whoever has your factory files can copy your board. Send them only to partners you trust, and send no more than they need.' },
      { name: 'Wrong part, right marking', body: 'Substitutes can be put in during assembly. A clear parts list with approved sources makes that visible.' },
      { name: 'Electrical safety', body: 'If a board carries dangerous voltages, distances are not a matter of taste. Standards define them, and slots in the board help. Such designs need an experienced engineer.' },
    ] },
  ],
  takeaways: [
    'A schematic says what is connected. A layout says where everything is and how the copper runs.',
    'The order is always the same: schematic, electrical check, footprints, placement, routing, design rule check, files.',
    'Compare every footprint with the datasheet, and print the board at full size before you order.',
    'The factory needs Gerber files and drill files. For assembly it also needs a parts list and a position file.',
    'Plan for a second version: add test points, labels and a version number.',
  ],
  check: { questions: [
    ask('mask', 'choice', 'What does the solder mask do?',
      wrong('It conducts between pads', 'It insulates. The copper below does the conducting.'),
      right('It covers the copper except where parts are soldered', 'That keeps solder from joining neighbouring pads and protects the copper.'),
      wrong('It tells the machine where to place parts', 'That is the job of the position file.')),
    ask('erc', 'concept', 'Your schematic passes the electrical rules check. What do you know now?',
      wrong('The circuit works', 'The check does not know what you wanted to build. A wrong resistor value passes without a word.'),
      right('There are no obvious wiring faults such as open pins or joined outputs', 'It checks connections by type. Values and ideas remain your job.'),
      wrong('The board can be manufactured', 'That is what the design rule check on the layout is for.')),
    ask('late', 'scenario', 'After routing, you find that a sensor needs a pull-up resistor you forgot. What do you do?',
      right('Add it to the schematic, then update the board and route it', 'Both drawings stay the same, and the checks still mean something.'),
      wrong('Draw an extra pad directly on the board', 'The schematic would no longer match, and the next update could remove it.'),
      wrong('Order the board and solder the resistor by hand', 'It works for one prototype. The next person to order the board gets the same fault.')),
    ponder('test-points', 'practice', 'Look at a photo of any circuit board, or a real one. Find a plug, a via, a pad without a part, and some text on the silkscreen. What does each tell you?', 'For example: a plug at the edge shows where the outside world begins. Vias near a chip often lead to a ground layer. An empty pad may be an option for another version of the product, or a test point. The text can give the version, the polarity of a battery or the numbers of parts, which leads you to a similar schematic or datasheet.'),
    ponder('two-four', 'choice', 'When would you choose four layers for a small board, although two would fit?', 'When the board has a radio, a fast converter, USB or a sensitive sensor. With four layers, one inner layer can be an unbroken sheet of ground directly beneath the signals. That gives every signal a short way back, lowers noise and makes routing easier. For a simple board with slow signals, two layers with a good ground fill are enough.'),
  ] },
  related: [
    { label: 'Layers of a circuit board', to: '/visualizations/circuit-board-model', why: 'Pull a board with four layers apart in 3D.' },
    { label: 'Custom sensor PCB', to: '/engineering/projects/sensor-pcb', why: 'Go through every step with a real, small design.' },
    { label: 'The engineering lifecycle', to: '/engineering/lifecycle', why: 'See what comes before the schematic and after the board.' },
    { label: 'Placing and routing', to: '/explore/electronics/pcb-design', why: 'The decisions behind a good layout.' },
  ],
  references: [
    cite('kicad', 'The steps from schematic to board, with checks and copper zones.'),
    cite('kicadPcb', 'Layers, design rules and the files that KiCad produces.'),
    cite('gerber', 'What Gerber files contain.'),
    cite('makingPcb', 'What the factory does with these files.'),
  ],
} satisfies Lesson
