import type { Lesson } from '../../types'
import { cite } from '../../sources'
import { ask, ponder, right, simply, technically, wrong } from '../../write'

export default {
  id: 'how-boards-are-made',
  intro: {
    what: 'This lesson follows a circuit board through two factories. The first makes the bare board: copper, glass fibre and thousands of tiny holes. The second puts the parts on and solders them, often without a human hand touching anything.',
    why: 'You can design a board without ever having seen a factory. But every rule in your design program comes from a machine, and once you know the machine, the rule makes sense.',
    problem: 'A phone board has over a thousand parts, some smaller than a grain of salt, and tens of thousands of holes. Making one by hand is impossible. Making a million of them identical is the real achievement.',
    where: 'Large factories work around the clock, mostly in Asia. Smaller ones all over the world make prototypes within days. A hobbyist can order from both kinds.',
    engineer: 'Most production faults are designed in, long before production. Two pads that are too close, a part in the shadow of another, a via in the wrong place: whoever knows the process avoids them for free.',
  },
  simple: [
    { type: 'statement', text: 'Making a board is like making a layered cake that you carve, press, drill and glaze, and then decorate at high speed.' },
    'It starts with a sheet of glass fibre that has copper on both sides, everywhere. The wires are not added. **Everything that is not a wire is taken away.** The factory covers the wires with a protective film, exposed like an old photograph, and washes the rest of the copper off with a chemical.',
    'For more than two layers, several such sheets are stacked with sticky glass mats in between and pressed under heat into one solid board. Then come the holes, up to thousands of them. Their walls are bare at first. The board bathes in copper until the walls conduct too, and so the floors are joined.',
    'At the end it gets a coloured coat, a thin layer of tin or gold on the bare spots, and white letters.',
    'In the second factory, a machine presses **solder paste** through a metal stencil, like cream through a pattern. The paste is grey and sticky: tiny balls of solder in a kind of glue. Another machine sets the parts into the paste, several every second. Then the whole board travels through a long oven. The paste melts, and here something beautiful happens. The liquid metal pulls each small part gently into its right place.',
  ],
  fundamentals: [
    { type: 'concepts', items: [
      { name: 'Laminate', body: 'The raw material: glass cloth and resin with copper on both sides.' },
      { name: 'Prepreg', body: 'Glass mats with resin that has not fully hardened yet. In the press it becomes the glue between the layers.' },
      { name: 'Etching', body: 'Dissolving unwanted copper with a chemical.' },
      { name: 'Plating', body: 'Growing copper on a surface with electric current, above all in the holes.' },
      { name: 'Solder paste', body: 'Tiny solder balls mixed with flux, which cleans the metal while it is heated.' },
      { name: 'Pick-and-place', body: 'The machine that takes parts from reels and sets them on the board.' },
      { name: 'Reflow', body: 'Melting all solder joints at once in an oven.', term: 'reflow' },
    ] },
    'Why is there so much checking? Because small chances add up. A board may have 2,000 solder joints. Suppose only one joint in 10,000 fails. Then nearly every fifth board has a fault. Try it.',
    { type: 'formula', tex: 'Y = (1 - d)^{n}', inputs: [
      { symbol: 'd', name: 'faulty joints per million', unit: 'ppm', min: 1, max: 1000, value: 100, log: true },
      { symbol: 'n', name: 'joints on the board', unit: '', min: 50, max: 10000, value: 2000, log: true },
    ], result: { symbol: 'Y', name: 'boards without a fault', unit: '%', of: (v) => 100 * (1 - v.d / 1e6) ** v.n }, say: (_, y) => `Of 1,000 boards, about ${Math.round(1000 - y * 10)} need repair. ${y < 90 ? 'That is expensive. Improve the process, or use fewer parts.' : y < 99 ? 'Normal for a start. Inspection has to find them all.' : 'A very good line.'}` },
  ],
  inside: [
    'First the bare board. This one has four layers.',
    { type: 'walk', title: 'From laminate to bare board', diagram: {
      label: 'Eight stations: inner layers, pressing, drilling, plating, outer layers, solder mask, surface finish, and electrical test.',
      nodes: { inner: ['Inner layers', 0, 0, 'matter'], press: ['Press', 1, 0, 'machines'], drill: ['Drill', 2, 0, 'machines'], plate: ['Plate the holes', 3, 0, 'matter'], outer: ['Outer layers', 3, 1, 'matter'], mask: ['Solder mask', 2, 1, 'connection'], finish: ['Surface finish', 1, 1, 'matter'], test: ['Electrical test', 0, 1, 'logic'] },
      links: ['inner>press', 'press>drill', 'drill>plate', 'plate>outer', 'outer>mask', 'mask>finish', 'finish>test'],
    }, steps: [
      { title: 'The inner layers', body: 'A light-sensitive film is laid on the copper. Light hardens it where the wires will be. The rest is washed off, and the bare copper is dissolved.', technical: 'Traces become slightly narrower during etching, because the liquid also attacks from the side. Thicker copper therefore needs wider gaps. A camera compares every core with the design data before it is hidden for ever.', at: ['inner'] },
      { title: 'Pressing', body: 'Finished cores, sticky mats and fresh copper foil are stacked and pressed under heat for an hour or two. Now it is one piece.', technical: 'The resin flows and fills the gaps between the traces. The layers must match to within some hundredths of a millimetre, which is why vias need a ring of copper with some spare width.', at: ['press'] },
      { title: 'Drilling', body: 'Fast drills make the holes. X-rays look for marks inside the board, so that every hole goes through the middle of its pad.', technical: 'Drills below about 0.15 mm break too easily. Smaller holes are made by laser and reach only from one layer to the next.', at: ['drill'] },
      { title: 'Plating', body: 'The walls of the holes get a hair-thin conducting coat, and then real copper in a bath with electric current.', technical: 'At Eurocircuits the first coat is carbon, followed by about 25 µm of copper. If a hole is more than about ten times deeper than wide, copper no longer reaches its middle well.', at: ['drill', 'plate'] },
      { title: 'The outer layers', body: 'The same trick with light again, but this time the wires are protected with tin while the rest is dissolved.', technical: 'The tracks first get another 25 to 30 µm of copper and a thin layer of tin as an etch resist. The tin is removed afterwards.', at: ['plate', 'outer'] },
      { title: 'The coat', body: 'A liquid lacquer covers everything. Light hardens it, except on the pads, where it is washed off.', at: ['mask'] },
      { title: 'The finish', body: 'Bare copper would tarnish. A layer of tin, or gold over nickel, keeps the pads fresh until they are soldered. Then the letters are printed.', technical: 'Gold over nickel, ENIG, is flat and suits fine pitches. Hot-air levelling, HASL, is cheaper, but leaves small domes.', at: ['finish'] },
      { title: 'The test', body: 'Two or more needles fly over the board and check each connection against your files: is it whole, and does it touch any other?', at: ['test'] },
    ] },
  ],
  deep: [
    ...simply(
      'Why does the solder pull the parts into place? Liquid metal wants to have as small a surface as possible, like a drop of water. If a tiny part stands slightly crooked, the liquid under it is stretched, and pulls it straight. The same force can go wrong. If one end melts sooner than the other, it pulls so hard that the part stands up like a **tombstone**. That is what the fault is called. The cure is in the design: both pads should be the same size and warm up at the same speed.',
      'Parts with long legs, such as strong plugs, do not fit into this process so well. They are put in afterwards, by hand or by a robot. Then the lower side of the board glides over a small wave of liquid solder that wets all legs at once.',
      'Chips do not like damp air. Their plastic soaks up a little water, and in the oven that water turns to steam. The chip can crack from the inside, with a sound that gave the fault its name: popcorning. That is why sensitive chips arrive in sealed bags with a small paper that shows how dry it is inside.',
      { type: 'expand', title: 'Can I do this at home?', text: 'Assembly, yes. Many hobbyists order boards with a stencil, spread the paste with a plastic card, place the parts with tweezers and melt everything on a small hot plate or in a converted oven. Do not use that oven for food any more, work with a window open, and wash your hands, above all with solder that contains lead. Making the bare board at home needs unpleasant chemicals and gives poor results. Ordering is cheaper.' },
    ),
    ...technically(
      '**Stencil and paste.** A steel sheet, usually 0.10 to 0.15 mm thick, has an opening for each pad. A squeegee presses the paste through. Most soldering faults begin here. The ratio of the area of an opening to the area of its walls should be above about 0.66, or the paste stays in the stencil. A machine often measures the height of every deposit before a single part is placed.',
      '**The oven profile.** Common lead-free solder of tin, silver and copper melts at about 217 °C. The board passes through four zones:',
      { type: 'concepts', items: [
        { name: 'Preheat', body: 'Up to about 150 °C, by 1 to 3 °C each second. Faster heating cracks ceramic capacitors and makes the paste spatter.' },
        { name: 'Soak', body: 'One to two minutes between 150 and 200 °C. The flux cleans the metal, and large and small parts reach the same temperature.' },
        { name: 'Reflow', body: 'Above 217 °C for 45 to 90 seconds, with a peak around 235 to 250 °C. The solder wets both sides and forms a thin joining layer.' },
        { name: 'Cooling', body: 'By 2 to 4 °C each second. This gives a fine grain and a strong joint.' },
      ] },
      'The datasheet of each part states the highest temperature and time it survives. The standard J-STD-020 defines classes for moisture: they say how long a part may lie in the open before it must be baked dry again.',
      '**Inspection.** Each method finds something else:',
      { type: 'concepts', items: [
        { name: 'AOI', body: 'Automated optical inspection. Cameras find missing, wrong, turned or crooked parts and bad visible joints.' },
        { name: 'X-ray', body: 'Looks through chips whose joints are hidden underneath, and shows bubbles and bridges.' },
        { name: 'ICT', body: 'In-circuit test. A bed of needles touches test points and measures each part. Fast, but it needs a fixture for each design, and test points on your board.' },
        { name: 'Boundary scan', body: 'Uses the JTAG port to test connections between chips from the inside.' },
        { name: 'Functional test', body: 'The board is powered, programmed and asked to do its job.' },
      ] },
      '**Design for manufacturing.** Boards travel in panels with rails at the edge. Give each panel and each chip with fine pitch small copper marks, fiducials, by which cameras align themselves. Keep parts about 3 to 5 mm away from edges that will be cut, all polarised parts in one direction if possible, and heavy parts on one side. No open via in a pad: it drinks the solder.',
      '**The price** follows area, layers, smallest hole and smallest gap, and number of different parts. Every new type of part occupies a feeder and costs set-up time, so ten equal resistors are cheaper than ten different ones.',
    ),
  ],
  world: [
    { type: 'examples', items: [
      { title: 'Smartphone', body: 'Boards built up layer by layer, with holes made by laser, and parts of 0.4 by 0.2 millimetres. Two boards are often soldered on top of each other like a sandwich.', to: '/how-things-work/smartphone' },
      { title: 'Smart bulb', body: 'Often a board of aluminium. The metal leads the heat of the LEDs to the housing.', to: '/how-things-work/smart-bulb' },
      { title: 'Wireless earbuds', body: 'Flexible boards, made of a thin plastic film, that are folded into the housing like origami.', to: '/how-things-work/wireless-earbuds' },
      { title: 'Five boards for yourself', body: 'Your files share a large panel with those of strangers. That is why a small two-layer board costs only a few euros.', to: '/engineering/projects/sensor-pcb' },
    ] },
  ],
  parts: [
    { type: 'explorer', diagram: {
      label: 'An assembly line: stencil printer, paste inspection, pick-and-place, reflow oven, optical inspection, X-ray, through-hole soldering, programming and test.',
      nodes: { printer: ['Stencil printer', 0, 0, 'machines'], spi: ['Paste inspection', 1, 0, 'logic'], place: ['Pick-and-place', 2, 0, 'machines'], oven: ['Reflow oven', 2, 1, 'matter'], aoi: ['Optical inspection', 1, 1, 'logic'], xray: ['X-ray', 0, 1, 'logic'], tht: ['Parts with legs', 0, 2, 'matter'], program: ['Programming', 1, 2, 'code'], test: ['Functional test', 2, 2, 'connection'] },
      links: ['printer>spi', 'spi>place', 'place>oven', 'oven>aoi', 'aoi>xray', 'xray>tht', 'tht>program', 'program>test'],
    }, components: [
      { id: 'printer', name: 'Stencil printer', purpose: 'Puts paste on every pad at once.', how: 'It lays the stencil on the board, draws a blade across and lifts the stencil off again.', inputs: 'Bare boards, paste', outputs: 'Boards with grey dots', connects: 'Paste inspection', common: '10 to 30 seconds for each board', topic: 'pcb-manufacturing' },
      { id: 'spi', name: 'Paste inspection', purpose: 'Finds the cheapest faults first.', how: 'It measures the height and volume of each deposit with light. A bad board is simply washed and printed again.', inputs: 'Printed boards', outputs: 'Good, or back', connects: 'Printer and placement', topic: 'hardware-testing' },
      { id: 'place', name: 'Pick-and-place', purpose: 'Sets the parts.', how: 'Suction nozzles take parts from reels, a camera looks at each one from below, and the head corrects position and angle in flight.', technical: 'Fast heads place tens of thousands of small parts an hour. Accuracy is a few hundredths of a millimetre.', inputs: 'Reels, position file', outputs: 'Parts in wet paste', connects: 'Oven', topic: 'pcb-design' },
      { id: 'oven', name: 'Reflow oven', purpose: 'Melts all joints.', how: 'A tunnel several metres long with zones of hot air. The speed of the belt and the zones form the profile.', technical: 'Sensors on a sample board record the real temperature at the largest and the smallest part. The profile is adjusted until both are within their limits.', inputs: 'Boards with parts', outputs: 'Soldered boards', connects: 'Optical inspection', common: '4 to 8 minutes', topic: 'pcb-manufacturing' },
      { id: 'aoi', name: 'Optical inspection', purpose: 'Compares every board with a good one.', how: 'Cameras look from above and at an angle. Software marks what is different.', inputs: 'Soldered boards', outputs: 'A list of suspicious places', connects: 'Repair, or X-ray', topic: 'computer-vision' },
      { id: 'xray', name: 'X-ray', purpose: 'Sees joints under chips.', how: 'Solder absorbs X-rays much more than plastic and silicon, so it appears dark.', inputs: 'Boards with hidden joints', outputs: 'Pictures of the joints', connects: 'Next step or repair', topic: 'hardware-testing' },
      { id: 'tht', name: 'Parts with legs', purpose: 'Adds plugs, large capacitors and transformers.', how: 'Put in by hand or robot, and soldered from below by a wave or by a small fountain that visits each joint.', inputs: 'Parts with wires', outputs: 'Strong joints', connects: 'Programming', topic: 'pcb-fundamentals' },
      { id: 'program', name: 'Programming', purpose: 'Gives the board its firmware and its identity.', how: 'Needles touch the debug port and load the program, a serial number and keys.', technical: 'This is the most delicate moment for security. Keys must come from a protected machine, and the debug port is locked afterwards.', inputs: 'Signed firmware, unique data', outputs: 'A device with a name', connects: 'Debug pads', topic: 'device-identity' },
      { id: 'test', name: 'Functional test', purpose: 'Proves that it works.', how: 'The board gets power. Its current is measured, its supplies checked, its radio and sensors asked.', inputs: 'A programmed board', outputs: 'Pass or fail, with a record', connects: 'Packing or repair', common: '10 to 60 seconds', topic: 'hardware-testing' },
    ] },
  ],
  system: [
    'Between your files and a parcel lies a conversation. The factory checks the files, asks when something is unclear, combines your board with others and only then starts.',
    { type: 'mermaid', label: 'The way from files to tested products, with the places where a fault leads back: file check, paste inspection, optical inspection and functional test.', caption: 'A fault that is found one station later costs roughly ten times as much.', code: 'flowchart LR\n  A["Your files"] --> B["File check"]\n  B -- "question" --> A\n  B --> C["Bare board"]\n  C --> D["Paste"]\n  D -- "wash, again" --> D\n  D --> E["Parts"]\n  E --> F["Oven"]\n  F --> G["Inspection"]\n  G -- "repair" --> G\n  G --> H["Program, test"]\n  H --> I["Ship"]' },
    ...simply('Before a factory makes ten thousand, it makes ten. Engineers examine them, cut some apart, heat and shake others, and change what has to be changed. Only then does the line start in earnest. When you order five boards for yourself, you do the same on a small scale.'),
    ...technically('For a first small series, agree on: the finish, the thickness and the layers, which impedances are controlled, who buys the parts, which substitutes are allowed, and what “tested” means. Ask for the results. Record a serial number with each board, together with its test values. When a unit comes back two years later, you can tell whether it left the factory in good health.'),
  ],
  security: [
    'Whoever makes your product holds it in their hands before anybody else does.',
    { type: 'concepts', items: [
      { name: 'Hidden faults', body: 'A joint that barely holds passes every test and fails after a winter in a car. Tests with heat, cold and vibration on samples bring such joints to light.' },
      { name: 'Parts you did not order', body: 'Shortages tempt people to use substitutes and counterfeits. Name approved makers, buy from authorised dealers, and test samples of each delivery.' },
      { name: 'More than ordered', body: 'A factory could build extra units and sell them. If each device needs a unique key that you issue one at a time, extra units stay useless.' },
      { name: 'People and the environment', body: 'The process uses acids, metals and much water. Good factories clean and recycle. Asking for their certificates is part of the job.' },
    ] },
    ...technically('NIST’s guide on supply-chain risk, SP 800-161, treats exactly these questions: who had access, which parts could be counterfeit, and how you would notice.'),
  ],
  takeaways: [
    'Wires on a board are what is left after the rest of the copper has been etched away.',
    'Layers are pressed together, then drilled. Plated holes join them.',
    'Assembly is paste, parts, oven. Liquid solder pulls small parts into place.',
    'Every inspection finds a different kind of fault, and early ones are cheap to repair.',
    'Most production faults can be prevented in the design: equal pads, enough distance, marks for cameras, test points.',
  ],
  check: { questions: [
    ask('etch', 'choice', 'How do the traces get onto the board?',
      wrong('A printer draws them with liquid copper', 'That exists for special purposes, but not for ordinary boards.'),
      right('The board starts fully covered, and the unwanted copper is dissolved', 'A protective layer keeps the wires safe while the rest is etched away.'),
      wrong('Thin wires are glued on', 'They would never be accurate enough, and there would be thousands of them.')),
    ask('tomb', 'concept', 'What makes a small part stand up in the oven?',
      right('One pad melts earlier, and its solder pulls the part up', 'Pads of equal size with equal copper around them melt at the same time.'),
      wrong('The oven’s fan blows it over', 'The air is gentle, and the sticky paste holds the parts.'),
      wrong('The part is too heavy', 'It happens to the lightest ones. Heavy parts stay down by their own weight.')),
    ask('bga', 'scenario', 'A new board has a chip whose joints are all underneath. The optical inspection finds nothing, but one board in twenty does not start. What helps to find the cause?',
      wrong('A better camera from above', 'No camera sees through a chip.'),
      right('X-ray, and boundary scan through the debug port', 'X-rays show the hidden joints, and boundary scan tests the connections electrically.'),
      wrong('A longer time in the oven', 'Changing the process before you know the fault can make other joints worse.')),
    ponder('yield', 'practice', 'Your board has 400 joints, and the line has 50 faults per million joints. How many of 1,000 boards will have a fault? What changes if you save 100 joints?', 'The share without a fault is (1 − 0.00005) to the power of 400, about 98%. So around 20 of 1,000 boards need repair. With 300 joints it is 98.5%, about 15 boards. Fewer parts are not only cheaper to buy. They are also fewer chances for something to go wrong.'),
    ponder('dfm', 'choice', 'A designer puts an open via into the pad of a small part to save space. What can happen, and what are the alternatives?', 'The liquid solder runs into the hole by capillary action. Too little remains on the pad, and the joint is weak or missing. Place the via beside the pad with a short trace and solder mask in between. If there is really no room, order filled and plated-over vias, which cost more but leave the pad flat.'),
  ] },
  related: [
    { label: 'Layers of a circuit board', to: '/visualizations/circuit-board-model', why: 'Pull the finished layers apart.' },
    { label: 'How chips are made', to: '/learn/how-chips-are-made', why: 'The same idea, light and etching, several thousand times smaller.' },
    { label: 'Custom sensor PCB', to: '/engineering/projects/sensor-pcb', why: 'Order and assemble a board of your own.' },
    { label: 'Testing hardware', to: '/learn/testing-hardware', why: 'What happens at the last station, and before it.' },
  ],
  references: [
    cite('makingPcb', 'The steps of making a multilayer board, with the thickness of the plating.'),
    cite('reflowStandard', 'Why parts are classified by moisture before they go through an oven.'),
    cite('gerber', 'The files that a factory works from.'),
    cite('supplyChain', 'Counterfeit parts and other risks in the supply chain.'),
  ],
} satisfies Lesson
