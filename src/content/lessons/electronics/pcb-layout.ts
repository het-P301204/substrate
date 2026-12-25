import type { Lesson } from '../../types'
import { cite } from '../../sources'
import { ask, ponder, right, simply, technically, wrong } from '../../write'

export default {
  id: 'pcb-layout',
  intro: {
    what: 'Layout is the work of deciding where every part of a circuit board goes and how the copper between them runs. It turns a correct schematic into a board that also works in real life.',
    why: 'Two boards with the same schematic can behave quite differently. One is quiet and cool. The other resets when a motor starts and disturbs the radio. The difference lies only in where things are.',
    problem: 'A schematic pretends that wires are perfect. Real copper has resistance, takes up space, gets warm and passes noise to its neighbours. Layout is where you deal with everything the schematic left out.',
    where: 'On every board ever made. You will notice the pattern when you look: plugs at the edge, a tiny capacitor at every chip, wide copper for power, and one large quiet surface underneath.',
    engineer: 'Placement decides most of the result, before the first trace is drawn. If you learn the order of the decisions and the reasons behind them, your first board has a good chance of working.',
  },
  simple: [
    { type: 'statement', text: 'Think of planning a kitchen. The cooker, the sink and the fridge come first. Then you make the ways between them short.' },
    'In a good kitchen nobody carries a hot pan across the room. In a good layout no important signal wanders across the board. So you begin with what cannot move: the plug at the edge, the button under its hole in the case, the four screws. Then come the big pieces, and finally the small ones, each beside the part it helps.',
    'Then think about **roads**. A path for a few people can be narrow. A road for lorries must be wide. Copper is the same: a signal needs almost no width, but the supply of a motor needs a lot, or the copper gets warm.',
    'And think about the **way back**. Every current that goes somewhere must also return. Beginners draw the way there and forget the way back. The best return path is a complete sheet of copper, called a [[ground-plane]], that lies beneath everything. Then each current simply finds its own shortest way home.',
    'Last, keep loud and quiet things apart. You would not put the bed next to the washing machine.',
  ],
  fundamentals: [
    { type: 'concepts', items: [
      { name: 'Placement', body: 'Deciding where the parts go. Good placement makes routing easy. Bad placement cannot be repaired with clever routing.' },
      { name: 'Routing', body: 'Drawing the copper connections.' },
      { name: 'Trace width', body: 'How wide a connection is. It depends on current and on how warm the copper may get.' },
      { name: 'Clearance', body: 'The gap between two pieces of copper. The factory needs a minimum. High voltages need more.' },
      { name: 'Ground plane', body: 'A layer that is nearly all copper at zero volts.', term: 'ground-plane' },
      { name: 'Decoupling capacitor', body: 'A small capacitor right beside a chip. It supplies short bursts of current on the spot.', term: 'decoupling' },
      { name: 'Design rule check', body: 'The program measures every gap, width and hole against your limits.' },
    ] },
    'How wide must a trace be? Every trace has a little resistance, so it warms up when current flows. The wider it is, the cooler it stays. Move the knobs and find the width for your current.',
    { type: 'formula', tex: 'W = \\frac{1}{H}\\left(\\frac{I}{k\\,\\Delta T^{0.44}}\\right)^{1/0.725}', inputs: [
      { symbol: 'I', name: 'current', unit: 'A', min: 0.1, max: 10, value: 2, log: true },
      { symbol: 'ΔT', name: 'allowed warming', unit: '°C', min: 5, max: 40, value: 10 },
      { symbol: 'H', name: 'copper thickness', unit: 'm', min: 1.8e-5, max: 7e-5, value: 3.5e-5, log: true },
    ], result: { symbol: 'W', name: 'width of an outer trace', unit: 'm', of: (v) => ((v.I / (0.048 * v['ΔT'] ** 0.44)) ** (1 / 0.725) / (v.H / 2.54e-5)) * 2.54e-5 }, say: (_, metres) => { const w = metres * 1000; return `On an inner layer, where the heat cannot escape as easily, the same rule asks for ${(w * 2 ** (1 / 0.725)).toFixed(2)} mm. ${w > 3 ? 'Use a filled area of copper instead of a trace.' : w < 0.2 ? 'The factory’s minimum decides here, not the heat.' : 'Round up. Extra copper costs nothing.'}` } },
    'For a normal signal the current is so small that any width the factory can make is enough. Only supplies and motors need this calculation.',
  ],
  inside: [
    'Here is the order in which experienced designers work. The board is a small sensor with a USB plug, a regulator, a microcontroller with a radio, and a temperature sensor.',
    { type: 'walk', title: 'Placing a sensor board', diagram: {
      label: 'A plan of a board: USB plug and protection on the left, regulator beside them, microcontroller in the middle with its capacitors and crystal, antenna at the far edge, sensor in a quiet corner.',
      nodes: { usb: ['USB plug', 0, 0, 'connection'], protect: ['Protection', 1, 0, 'connection'], regulator: ['Regulator', 0, 1, 'matter'], caps: ['Capacitors', 1, 1, 'matter'], mcu: ['Microcontroller', 2, 1, 'code'], crystal: ['Crystal', 2, 0, 'logic'], antenna: ['Antenna', 3, 1, 'connection'], sensor: ['Temperature sensor', 3, 2, 'machines'], ground: ['Ground plane', 1, 2, 'matter'] },
      links: ['usb>protect', 'protect>regulator: 5 V', 'regulator>caps: 3.3 V', 'caps>mcu', 'crystal>mcu', 'mcu<>antenna', 'mcu<>sensor', 'ground>mcu'],
    }, steps: [
      { title: 'What cannot move', body: 'The plug goes to the edge. The antenna goes to the opposite edge, with nothing metallic around it. The holes come from the case.', technical: 'Import the outline and the holes from the mechanical drawing. Follow the module maker’s drawing for the antenna: no copper on any layer in the marked area.', at: ['usb', 'antenna'] },
      { title: 'The way of the power', body: 'Follow the energy from the plug: protection first, then the regulator, then its capacitors. Arrange them like stations on a line.', technical: 'The protection diode sits between plug and circuit, so that a spark meets it first. The input capacitor and the switches of a converter form the hot loop and stay within a few millimetres.', at: ['usb', 'protect', 'regulator', 'caps'] },
      { title: 'The main chip', body: 'The microcontroller goes to the middle, turned so that its pins face the parts they belong to.', technical: 'If two pins can do the same job, swap them in the schematic. Pin choice and placement are one task.', at: ['mcu'] },
      { title: 'Its closest friends', body: 'One small capacitor goes to each supply pin, as near as possible. The crystal goes right beside its two pins.', technical: 'Typical: 100 nF for each supply pin and one of 1 to 10 µF for each supply. The current should reach the capacitor before it reaches the pin. The crystal traces are high-impedance and carry a small signal, so keep them short, with ground around them and no other signal beneath.', at: ['mcu', 'caps', 'crystal'] },
      { title: 'The quiet corner', body: 'The temperature sensor goes far from the regulator and the processor, because they are warm and would falsify it.', technical: 'A slot milled in the board and thin traces reduce the heat that reaches it. Copper conducts heat about a thousand times better than FR-4.', at: ['sensor'] },
      { title: 'Route by importance', body: 'First the fast converter, then crystal and USB, then the supplies, then everything else. The ground fills what is left, and the lower layer stays almost empty.', technical: 'Route USB as a pair, with equal lengths and an unbroken plane beneath. If a signal must use the lower layer, make it short, so that the ground is not cut in two.', at: ['ground', 'mcu', 'regulator'] },
    ] },
  ],
  deep: [
    ...simply(
      'Why does a chip need a capacitor at its elbow? A chip switches in time with its clock, and at each tick it takes a tiny, very quick gulp of current. The regulator is several centimetres away. For so quick a gulp, that is too far, just as the water main is too far when you turn a tap for a split second. The small capacitor is a glass of water on the table.',
      'Why is one large sheet of ground better than many ground wires? Because wires share. If the motor and the sensor use the same thin wire home, the motor’s current shifts the “zero” of the sensor, and the sensor reads nonsense. On a wide sheet each current spreads out along its own way and hardly touches the others.',
      'The program that checks your design is patient but not clever. It knows that a gap is too small. It does not know that the capacitor for the processor is standing on the far side of the board. For that you need your own list, and ideally a friend who has not seen the board before.',
      { type: 'expand', title: 'Must I avoid corners of 90 degrees?', text: 'You will read this everywhere. At ordinary speeds a right-angled corner makes no measurable difference. Designers use 45 degrees mostly because it saves space and looks tidy, and because very old processes had trouble with sharp corners. It is a good habit, not a law of nature. Your time is better spent on the ground.' },
    ),
    ...technically(
      '**Where the width rule comes from.** The formula fits old measurements collected in the standard IPC-2221: I = k·ΔT^0.44·(W·H)^0.725, with W and H in thousandths of an inch and k = 0.048 for outer and 0.024 for inner layers. It is on the safe side for inner layers and knows nothing about neighbouring heat sources or planes. KiCad’s calculator uses the same source.',
      '**Heat is not the only limit.** Often the voltage drop decides. A trace of 0.8 mm and 35 µm has about 0.6 mΩ for each millimetre. At 2 A over 100 mm, that is 0.12 V, out and back twice as much. For a 3.3 V rail this may be too much, although the trace stays cool.',
      '**Clearance.** For low voltages, the process sets the limit, often 0.15 mm. Between 30 and 100 V use 0.6 mm or more on uncoated outer layers. For mains voltages, product safety standards ask for several millimetres, with separate rules for the distance through air and along the surface.',
      '**Decoupling, more exactly.** Above its own resonance a capacitor behaves like an inductor. What counts is the inductance of the complete loop from pin to capacitor to ground, some 1 to 2 nH with good placement, 5 nH and more with thin, long traces. So a 100 nF part in a small package at 1 mm beats a larger one at 10 mm. Ceramic capacitors also lose capacitance under DC voltage: a 10 µF part in a small case may keep only half of it at its rated voltage.',
      '**One ground, not two.** Old advice says to separate analog and digital ground. For most mixed designs one unbroken plane is better, with the **parts** grouped by function. Texas Instruments gives the same recommendation: use a continuous plane and arrange the blocks so that their return currents do not cross. A split plane that a signal crosses is worse than no split at all.',
      '**Heat.** A thermal pad under a chip needs a group of vias to a copper area on the other side. A few rules of thumb: about 0.3 mm holes at 1 to 1.2 mm distance, filled or covered so that solder does not drain away. For soldering the opposite is wanted. Pads in a plane get thermal reliefs, four thin spokes, so that the iron can heat them. Leave the spokes out where high current or heat must pass.',
      '**Constraints as rules.** Put your decisions into net classes: signal 0.2 mm, supply 0.5 mm, motor 2 mm, USB with its own width and gap. Then the design rule check guards not only the factory’s limits but also your own.',
    ),
  ],
  world: [
    { type: 'examples', items: [
      { title: 'IoT sensor', body: 'A small board with the antenna sticking out at one end. The empty space around it is not wasted. The radio needs it.', to: '/how-things-work/iot-sensor' },
      { title: 'Drone', body: 'Traces for the motors carry many amps, right beside motion sensors that feel the slightest disturbance. Wide copper, soft mounting and distance solve it.', to: '/how-things-work/drone' },
      { title: 'Smart plug', body: 'One board, two worlds: mains voltage on one side, the radio on the other, and a clear gap in between, often a slot in the board.', to: '/how-things-work/smart-plug' },
      { title: 'A motherboard', body: 'Bundles of traces with small wiggles beside the memory. The wiggles make all lines equally long, so that their bits arrive together.', to: '/visualizations/motherboard-explorer' },
    ] },
  ],
  parts: [
    { type: 'explorer', diagram: {
      label: 'The elements of a layout: supply pour, trace, via, ground plane, decoupling capacitor, thermal vias, test point, keep-out and mounting hole.',
      nodes: { pour: ['Supply area', 0, 0, 'matter'], decap: ['Decoupling capacitor', 1, 0, 'matter'], chip: ['Chip', 2, 0, 'code'], trace: ['Signal trace', 2, 1, 'connection'], plane: ['Ground plane', 1, 1, 'matter'], thermal: ['Thermal vias', 0, 1, 'matter'], keepout: ['Keep-out area', 2, 2, 'connection'], test: ['Test point', 1, 2, 'logic'], hole: ['Mounting hole', 0, 2, 'machines'] },
      links: ['pour>decap', 'decap>chip', 'chip>trace', 'plane<>decap', 'chip>plane', 'thermal>plane', 'trace>keepout', 'trace>test', 'hole<>plane'],
    }, components: [
      { id: 'pour', name: 'Supply area', purpose: 'Brings power with little loss.', how: 'A filled area instead of a line. It has less resistance and spreads heat.', inputs: 'Current from the regulator', outputs: 'The same voltage everywhere', connects: 'Regulator, capacitors, chips', common: 'As wide as possible', topic: 'power-regulation' },
      { id: 'decap', name: 'Decoupling capacitor', purpose: 'Feeds the chip’s quick gulps.', how: 'It sits at the supply pin with its own via to ground, close by.', technical: 'Place the vias at the side or end of the pads, never at the end of a long trace. The loop area sets the inductance.', inputs: 'Slow charging from the supply', outputs: 'Fast pulses', connects: 'Supply pin and ground plane', common: '100 nF for each pin', topic: 'capacitors-inductors' },
      { id: 'chip', name: 'Chip', purpose: 'Does the work.', how: 'It decides where its neighbours go. Its datasheet often contains a layout example. Copy it.', inputs: 'Power and signals', outputs: 'Signals and heat', connects: 'Everything', topic: 'component-datasheets' },
      { id: 'trace', name: 'Signal trace', purpose: 'Carries information.', how: 'Short, direct, and always above unbroken ground.', technical: 'Keep neighbours at least two trace widths apart where they run side by side for long.', inputs: 'A changing voltage', outputs: 'The same, a little later', connects: 'Two or more pins', common: '0.15 to 0.25 mm', topic: 'signal-integrity' },
      { id: 'plane', name: 'Ground plane', purpose: 'Gives every current its way back, and all parts the same zero.', how: 'A complete layer of copper. Each long trace across it is a wall that currents have to walk around.', inputs: 'Return currents', outputs: 'A steady reference', connects: 'Every ground pin, by its own via', common: 'The second of four layers, or the lower of two', topic: 'pcb-design' },
      { id: 'thermal', name: 'Thermal vias', purpose: 'Carry heat through the board.', how: 'Many small plated holes under a warm part lead heat to copper on the other side.', technical: 'One via with a 0.3 mm hole and 25 µm of plating has roughly 150 to 200 °C/W in a 1.6 mm board. Ten of them bring it below 20.', inputs: 'Heat from a pad', outputs: 'Heat spread over an area', connects: 'Thermal pad and plane', common: '5 to 25 for a power chip', topic: 'power-regulation' },
      { id: 'keepout', name: 'Keep-out area', purpose: 'Keeps copper away.', how: 'Around antennas, under some sensors and near screws nothing may run. The program enforces it.', inputs: 'Your decision', outputs: 'An empty area', connects: 'All layers', topic: 'antennas' },
      { id: 'test', name: 'Test point', purpose: 'Gives a probe somewhere to go.', how: 'A bare round pad, 1 to 1.5 mm wide, with a label.', inputs: 'A signal you will want to see', outputs: 'A place to measure', connects: 'Supplies, reset, clock, buses', common: 'At least one for each supply, and ground', topic: 'hardware-debugging' },
      { id: 'hole', name: 'Mounting hole', purpose: 'Holds the board in its case.', how: 'Leave room for the head of the screw and for the tool.', technical: 'Join it to ground or leave it isolated, but decide on purpose. It is a path for static electricity.', inputs: 'A screw', outputs: 'A board that does not move', connects: 'The case', common: '3.2 mm for an M3 screw', topic: 'mechanical-systems' },
    ] },
  ],
  system: [
    'Before you send a board away, go through a list. This one has caught many expensive mistakes.',
    { type: 'concepts', items: [
      { name: 'Fit', body: 'Does the print at 1:1 match the real parts? Do the plugs point outwards? Do screws and tall parts clear each other?' },
      { name: 'Power', body: 'Is every supply wide enough for its current? Is there a capacitor at every supply pin? Does each one have its own via to ground?' },
      { name: 'Ground', body: 'Look at the ground layer alone. Is it one piece? Is there a long cut under an important signal?' },
      { name: 'Loud and quiet', body: 'Are converter, motors and clocks away from antenna, sensors and microphones?' },
      { name: 'Heat', body: 'Where do the warm parts send their heat? Does anything sensitive sit beside them?' },
      { name: 'Service', body: 'Can you reach the debug plug and the test points when the board is in its case?' },
    ] },
    ...technically('Then run the design rule check once more with refilled zones, compare the netlist of the Gerber files with that of the schematic, and look at each layer in a separate viewer. If the board has a controlled impedance, tell the manufacturer the layer, the width and the target value.'),
    ...simply('Then wait a day and look again. It is astonishing what you see the next morning. Many professionals sleep on every board before they order it.'),
  ],
  security: [
    'Layout can prevent faults, and it can make a device harder to misuse.',
    { type: 'concepts', items: [
      { name: 'Copper too thin', body: 'A supply trace that is too narrow gets hot when something shorts. A fuse close to the plug should act before the copper does.' },
      { name: 'Static electricity', body: 'A spark at a plug takes the shortest way to ground. Put the protection part directly behind the plug, with a wide, short path to the plane, or the spark will pass through the chip.' },
      { name: 'Exposed buses', body: 'Lines that carry firmware or secrets between chips can run on inner layers, and need no labelled test points in the final version. This slows a curious person down. It does not replace encryption.' },
      { name: 'Distances for safety', body: 'Between dangerous voltages and parts that people touch, distances are fixed in standards. Leave such boards to people who know them.' },
    ] },
  ],
  takeaways: [
    'Place first, route later. Fixed parts, then power, then the main chip, then the small parts beside their pins.',
    'Width follows current: about 0.3 mm for 1 A and 0.8 mm for 2 A on an outer layer with 10 °C of warming.',
    'An unbroken ground plane is the best return path for every signal. Do not cut it.',
    'Every supply pin gets its own capacitor, within a few millimetres.',
    'The design rule check finds geometry faults. A checklist and a second pair of eyes find the rest.',
  ],
  check: { questions: [
    ask('order', 'choice', 'What do you place first?',
      wrong('The resistors, because there are so many', 'They go beside the parts they serve, so those parts need a place first.'),
      right('Plugs, holes and buttons, because the case fixes their position', 'Everything else can move. These cannot.'),
      wrong('The longest traces', 'Traces come after placement. Good placement makes most of them short.')),
    ask('decap', 'concept', 'Why does a decoupling capacitor lose its effect when it stands three centimetres from the chip?',
      wrong('Its capacitance shrinks with distance', 'The part stays the same wherever it stands.'),
      right('The copper between them has inductance, which slows the quick current', 'For pulses of a few nanoseconds, a few centimetres of trace are a real obstacle.'),
      wrong('It charges from the wrong side', 'The capacitor is charged slowly by the supply in both cases.')),
    ask('split', 'scenario', 'A sensor on your two-layer board reads noise whenever a motor runs. On the lower layer, a long trace cuts the ground area in two. What is the best repair in the next version?',
      right('Route that trace on top, so that the ground is whole again', 'Then the return currents of motor and sensor no longer have to share a detour.'),
      wrong('Add a second ground symbol to the schematic', 'A new name does not change where the current flows.'),
      wrong('Make the sensor trace wider', 'The sensor carries almost no current. Its problem is a zero that moves.')),
    ponder('width', 'practice', 'A 12 V LED strip takes 3 A through your board. The trace is 60 mm long, on the outer layer with 35 µm of copper. Use the formula above for 10 °C of warming, then estimate the voltage lost on the way there and back.', 'The formula gives about 1.4 mm, so choose 2 mm or a filled area. The resistance of 60 mm at 2 mm width is 1.72e-8 × 0.06/(0.002 × 35e-6), about 15 mΩ. At 3 A that is 44 mV, and the same again on the way back if the ground trace is equally narrow. A ground plane makes the way back almost free.'),
    ponder('one-ground', 'choice', 'An old guide tells you to split the ground plane into an analog and a digital half. When would you not follow it?', 'Nearly always. If a signal crosses the gap, its return current has to take a detour, and that loop radiates and picks up noise. It is better to keep one plane and to place the analog and the digital parts in different areas, so that their currents do not meet. A split only makes sense when the maker of a part demands it and no trace crosses the gap.'),
  ] },
  related: [
    { label: 'Size a circuit board trace', to: '/engineering/design/trace-width', why: 'Width, resistance and voltage drop with your own numbers.' },
    { label: 'Layers of a circuit board', to: '/visualizations/circuit-board-model', why: 'See planes, traces and vias in 3D.' },
    { label: 'Custom sensor PCB', to: '/engineering/projects/sensor-pcb', why: 'Place and route a board like the one in this lesson.' },
    { label: 'Select a capacitor', to: '/engineering/design/bulk-capacitor', why: 'How much capacitance is really left at your voltage.' },
  ],
  references: [
    cite('kicadCalc', 'The track width tool, which uses the formulas of IPC-2221.'),
    cite('highSpeedLayout', 'Decoupling, crosstalk, and why a ground plane should not be split.'),
    cite('emiLayout', 'Loops, grounding and capacitors around a microcontroller.'),
    cite('dcBias', 'How a ceramic capacitor loses capacitance under a DC voltage.'),
  ],
} satisfies Lesson
