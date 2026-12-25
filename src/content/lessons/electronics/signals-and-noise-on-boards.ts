import type { Lesson } from '../../types'
import { cite } from '../../sources'
import { ask, ponder, right, simply, technically, wrong } from '../../write'

export default {
  id: 'signals-and-noise-on-boards',
  intro: {
    what: 'When signals change very quickly, copper stops being a simple connection. A change needs time to travel, it can bounce back from the end, and it needs a return path right beside it. This lesson is about boards on which that matters.',
    why: 'A board can be connected perfectly and still fail. Bits arrive damaged, a radio goes deaf, or the product is not allowed to be sold because it disturbs others. The cause is nearly always the way currents travel and return.',
    problem: 'Chips became so fast that even slow-looking signals now have edges of a nanosecond or less. In one nanosecond, a signal covers about 17 centimetres of board. For such an edge, a long trace is a landscape, not a wire.',
    where: 'Beside every memory chip, USB plug, network socket, camera and antenna. In a laptop, thousands of traces are treated this way.',
    engineer: 'This separates a board that works on your table from one that works everywhere. The physics fits into three ideas: impedance, return path and loop area. Almost every rule you will ever read follows from them.',
  },
  simple: [
    { type: 'statement', text: 'Shake one end of a long rope, and a bump runs along it. If the other end is tied to a wall, the bump comes back.' },
    'A signal on a board is such a bump. It takes time to run, and if the far end is not made for it, part of it returns. While the echo runs back and forth, the voltage at the receiver jumps up and down, and the receiver may count one change as several.',
    'With a short rope you never notice. You shake slowly, and the whole rope simply moves with your hand. So the question is always: is the change **quick** compared with the time that the bump needs to travel? A thin garden rope and a slow hand give no trouble. A long rope and a sharp flick do.',
    'The second idea is the **way back**. A current always runs in a circle. If its way home lies right below the way out, the two almost cancel each other to the outside, like two people speaking opposite words at the same time. If the way home is far away, the circle is large, and a large circle of current is nothing but an **antenna**. It sends out noise and picks up noise from others.',
    'That is why there are two pieces of advice on every such board: keep circles small, and give fast signals an unbroken floor.',
  ],
  fundamentals: [
    { type: 'concepts', items: [
      { name: 'Edge, or rise time', body: 'How long a signal takes to change. It matters more than how often it changes. A slow clock with sharp edges is still a fast signal.' },
      { name: 'Reflection', body: 'The part of a signal that comes back when it meets a change in its path.' },
      { name: 'Impedance', body: 'What a travelling signal “feels” of a trace: how much current it must bring for its voltage. Typical values are 50 ohms.', term: 'impedance' },
      { name: 'Return path', body: 'The way the current takes back to its source. For fast signals it runs directly beneath the trace.' },
      { name: 'Crosstalk', body: 'Two neighbouring traces hear each other.' },
      { name: 'EMI and EMC', body: 'Interference is unwanted noise. Compatibility means that a device neither sends too much of it nor is confused by it.', term: 'emi' },
    ] },
    'When is a trace long? A useful rule: when the signal needs more than a sixth of its rise time to run along it. Below that, echoes are over before the edge is finished.',
    { type: 'formula', tex: '\\ell = \\frac{v\\, t_r}{6}', inputs: [
      { symbol: 't_r', name: 'rise time', unit: 's', min: 5e-11, max: 5e-8, value: 1e-9, log: true },
      { symbol: 'v', name: 'speed on the board, in mm for each ns', unit: '', min: 130, max: 180, value: 170 },
    ], result: { symbol: 'ℓ', name: 'length up to which a trace is just a wire', unit: 'm', of: (v) => (v.v * 1e6 * v.t_r) / 6 }, say: (_, l) => (l > 0.3 ? 'Longer than most boards. You can treat this signal as slow.' : l > 0.05 ? 'Most connections on a small board are shorter than this. Watch the long ones.' : 'Shorter than many connections on a board. Longer traces need a controlled impedance or a resistor at the source.') },
  ],
  inside: [
    'Follow a single edge from one chip to another, and its current back again.',
    { type: 'walk', title: 'An edge on its way', diagram: {
      label: 'A driver sends an edge through a series resistor along a trace to a receiver. The return current flows in the ground plane beneath the trace. A gap in the plane forces it to take a detour.',
      nodes: { driver: ['Sending chip', 0, 0, 'code'], resistor: ['Series resistor', 1, 0, 'matter'], trace: ['Trace', 2, 0, 'connection'], receiver: ['Receiving chip', 3, 0, 'code'], cap: ['Decoupling capacitor', 0, 1, 'matter'], plane: ['Ground plane', 1, 1, 'matter'], gap: ['Gap in the plane', 2, 1, 'machines'], back: ['Return via', 3, 1, 'matter'] },
      links: ['driver>resistor', 'resistor>trace: the edge', 'trace>receiver', 'receiver>back', 'back>gap', 'gap>plane: the way back', 'plane>cap', 'cap>driver: energy'],
    }, steps: [
      { title: 'The start', body: 'The chip pulls the trace up. It cannot see the far end yet. It only feels the first piece of trace and has to fill it with charge.', technical: 'The driver sees the characteristic impedance Z₀ = √(L′/C′) of the trace, not the load. A driver of 25 Ω on a line of 50 Ω starts with two thirds of its voltage.', at: ['driver', 'resistor', 'trace'] },
      { title: 'On the way', body: 'The edge runs along at about half the speed of light. Right beneath it, in the ground layer, an equal current runs the other way.', technical: 'v = c/√ε_eff. For a trace on the outside of a board, Texas Instruments calculates about 170 mm/ns, for one between two planes about 140.', at: ['trace', 'plane'] },
      { title: 'A gap', body: 'If the ground has a slot, the current below has to walk around it. The circle becomes large, and the board begins to radiate.', technical: 'At high frequencies, the return current takes the path of least inductance, directly beneath the trace. A slot adds inductance, a reflection, and coupling to every other signal that crosses the same slot.', at: ['trace', 'gap', 'plane'] },
      { title: 'The arrival', body: 'The input of the second chip hardly takes any current. The bump has nowhere to go, rises to double height for a moment, and runs back.', technical: 'Reflection coefficient ρ = (Z_L − Z₀)/(Z_L + Z₀), here nearly +1. In a simulation by Texas Instruments, a 3.3 V clock with a badly matched driver reaches about 4.4 V at the receiver.', at: ['trace', 'receiver'] },
      { title: 'The echo ends', body: 'A resistor at the start swallows the echo when it returns. After that, everything is calm.', technical: 'Series termination: choose R so that driver plus R equals Z₀. The first wave has half the height, doubles at the open end, and the returning wave is absorbed. It costs one resistor and no steady current.', at: ['resistor', 'driver'] },
      { title: 'The energy', body: 'All this current came from the small capacitor beside the first chip. That is one more reason why it must be close.', at: ['cap', 'driver', 'plane'] },
    ] },
  ],
  deep: [
    ...simply(
      'For very fast connections, engineers use **two wires for one signal**. One goes up while the other goes down, and the receiver looks only at the difference. If noise hits both, the difference stays the same. And since their currents are opposite, they cancel each other to the outside. USB, HDMI, Ethernet and the CAN bus in cars all work this way. The two traces must run side by side and have the same length, or one half arrives late.',
      'What about a radio on the board? Its trace to the antenna is a rope whose thickness has been chosen exactly, usually 50 ohms, and it should be short and straight. Around the antenna there must be nothing. And everything that switches quickly stays at the other end of the board.',
      'Before a product may be sold, it is tested in a chamber whose walls swallow all echoes. An antenna listens to how much noise the device makes. Then the test is turned round: the device is bathed in strong radio waves and must continue to work. Many first versions fail. The most common reasons are cables that act as antennas, and ground planes with holes.',
      { type: 'expand', title: 'What are the metal cans on phone boards for?', text: 'They are shields. A closed metal cover, soldered to ground all around, keeps the waves of one circuit in and those of its neighbours out. Look for the small openings: they are kept much shorter than the wavelength of the signals inside, so that nothing useful gets through. A shield is the last tool, not the first. A good layout needs fewer of them.' },
    ),
    ...technically(
      '**Impedance of a trace.** For a trace above a plane, a common approximation is:',
      { type: 'formula', tex: 'Z_0 \\approx \\frac{87}{\\sqrt{\\varepsilon_r + 1.41}}\\,\\ln\\!\\left(\\frac{5.98\\,h}{0.8\\,w + t}\\right)', inputs: [
        { symbol: 'h', name: 'height above the plane, in mm', unit: '', min: 0.1, max: 1.5, value: 0.2, step: 0.01 },
        { symbol: 'w', name: 'width, in mm', unit: '', min: 0.1, max: 0.6, value: 0.33, step: 0.01 },
        { symbol: 'ε_r', name: 'permittivity of the board', unit: '', min: 3, max: 5, value: 4.3, step: 0.1 },
      ], result: { symbol: 'Z₀', name: 'impedance', unit: 'Ω', of: (v) => Math.max(1, (87 / Math.sqrt(v['ε_r'] + 1.41)) * Math.log((5.98 * v.h) / (0.8 * v.w + 0.035))) }, say: (v, z) => `${v.w / v.h > 2 || v.w / v.h < 0.1 ? 'Outside the range in which the approximation is good (width between a tenth and twice the height). ' : ''}${Math.abs(z - 50) < 4 ? 'Close to the usual 50 Ω.' : z > 50 ? 'Above 50 Ω. A wider trace or a thinner layer lowers it.' : 'Below 50 Ω. A narrower trace raises it.'}` },
      'It is accurate to perhaps 5 to 10%. Use the calculator of your manufacturer for the final value, because it knows the real thickness of the layers. Notice the effect of h: on a two-layer board with 1.5 mm between trace and plane, 50 Ω needs a trace almost 3 mm wide. That is one reason why fast boards have four layers.',
      '**Differential pairs.** The usual targets are 90 Ω for USB and 100 Ω for Ethernet and HDMI. Keep the spacing constant, match the lengths within the pair near the place where they became different, and change layers together, with ground vias beside them.',
      '**Changing layers.** When a signal goes to another layer, its return current must change planes too. Put a ground via next to the signal via. If the new reference is a supply plane, a capacitor between supply and ground must carry the current.',
      '**Crosstalk** has a capacitive and an inductive part and grows with the length of the parallel run. Keep the gap at least twice the trace width, or bring the plane closer.',
      '**Power integrity.** A chip that changes its current by ΔI may shift its supply by no more than ΔV. That gives a target impedance: Z = ΔV/ΔI. With 5% of 1.0 V and 5 A it is 10 mΩ, from DC to hundreds of megahertz. The regulator covers the low end, bulk capacitors the kilohertz, ceramic ones the megahertz, and the thin gap between two planes the rest.',
      '**Radiation from a loop** grows with its area, with the current, and with the **square** of the frequency. Therefore slow down edges that need not be fast: choose the lowest drive strength, or add 22 to 47 Ω at the source. The strongest antenna is usually a cable, driven by a few millivolts of difference between two grounds. Filter each line where it leaves the board.',
      '**Heat.** Fast chips are hot chips. A field of vias under the thermal pad connects it to the inner planes, which spread the heat. Stitch planes with vias for heat and for return currents alike.',
    ),
  ],
  world: [
    { type: 'examples', items: [
      { title: 'Desktop PC', body: 'Look beside the memory slots. Some traces wind back and forth so that all of them have the same length, and all bits arrive together.', to: '/how-things-work/desktop-pc' },
      { title: 'Wi-Fi router', body: 'Radio parts sit under metal cans at one end, supply and network sockets at the other. A trace of exact width leads to each antenna.', to: '/how-things-work/wifi-router' },
      { title: 'Rack server', body: 'Links to drives and network cards run at tens of billions of bits a second. At that speed even a leftover piece of via, a millimetre long, must be drilled away.', to: '/how-things-work/rack-server' },
      { title: 'Car', body: 'Long cables, strong motors and safety computers in one metal box. Limits for noise are stricter here than in a living room.', to: '/how-things-work/electric-car' },
    ] },
  ],
  parts: [
    { type: 'explorer', diagram: {
      label: 'Elements of a fast board: controlled trace, differential pair, termination, ground via, planes, filter at the connector, shield and antenna feed.',
      nodes: { trace: ['Controlled trace', 0, 0, 'connection'], pair: ['Differential pair', 1, 0, 'connection'], term: ['Termination', 2, 0, 'matter'], planes: ['Pair of planes', 1, 1, 'matter'], stitch: ['Ground vias', 0, 1, 'matter'], filter: ['Filter at the plug', 2, 1, 'code'], feed: ['Antenna feed', 0, 2, 'connection'], shield: ['Shield', 1, 2, 'machines'], slow: ['Slower edges', 2, 2, 'logic'] },
      links: ['trace>planes', 'pair>term', 'pair>planes', 'stitch<>planes', 'filter>planes', 'feed>stitch', 'shield>planes', 'slow>filter'],
    }, components: [
      { id: 'trace', name: 'Controlled trace', purpose: 'Looks the same to the signal along its whole length.', how: 'Its width, its height above ground and the material are chosen together.', technical: 'The manufacturer adjusts the width slightly and proves the result on a test strip, usually to ±10%.', inputs: 'A fast edge', outputs: 'The same edge, a little later', connects: 'Driver and receiver', common: '50 Ω', topic: 'signal-integrity' },
      { id: 'pair', name: 'Differential pair', purpose: 'Carries one signal on two opposite wires.', how: 'Noise hits both alike, and the receiver only looks at the difference.', inputs: 'A signal and its mirror image', outputs: 'The difference', connects: 'USB, Ethernet, HDMI, PCIe', common: '90 or 100 Ω between the two', topic: 'can-bus' },
      { id: 'term', name: 'Termination', purpose: 'Swallows echoes.', how: 'A resistor whose value equals the impedance of the line.', technical: 'In series at the source for one receiver, or in parallel at the end for a bus. The CAN bus has 120 Ω at each end for this reason.', inputs: 'A returning wave', outputs: 'A little heat', connects: 'Start or end of the line', common: '22 to 47 Ω in series', topic: 'signal-integrity' },
      { id: 'planes', name: 'Pair of planes', purpose: 'Gives return paths and stores fast energy.', how: 'Supply and ground lie close together and form a large, very quick capacitor.', technical: 'With 0.1 mm of FR-4 between them, about 40 pF for each square centimetre.', inputs: 'Return currents', outputs: 'A calm supply', connects: 'All fast chips', topic: 'pcb-design' },
      { id: 'stitch', name: 'Ground vias', purpose: 'Join the ground of all layers.', how: 'Many of them, spread over the board, along its edges and beside every signal that changes layers.', inputs: 'Currents looking for a way back', outputs: 'A short way', connects: 'All ground areas', common: 'Every 5 to 10 mm, closer for radio', topic: 'pcb-design' },
      { id: 'filter', name: 'Filter at the plug', purpose: 'Keeps noise inside, and sparks outside.', how: 'Small capacitors, coils and protection diodes sit exactly where a cable begins.', inputs: 'A line that leaves the case', outputs: 'The useful part only', connects: 'Plug and circuit', topic: 'filters-resonance' },
      { id: 'feed', name: 'Antenna feed', purpose: 'Brings radio power to the antenna.', how: 'A short 50 ohm trace with three empty places for tuning parts.', technical: 'A pi network of two shunt and one series part. Its values are found by measurement on the finished board in its case.', inputs: 'A radio signal', outputs: 'The same, with little loss', connects: 'Radio chip and antenna', common: '50 Ω', topic: 'antennas' },
      { id: 'shield', name: 'Shield', purpose: 'Encloses a loud or a sensitive circuit.', how: 'A metal cover, soldered to ground all round.', inputs: 'Fields', outputs: 'Hardly any fields', connects: 'Ground, at many points', topic: 'interference' },
      { id: 'slow', name: 'Slower edges', purpose: 'Avoid the problem.', how: 'If a signal need not be fast, make it slower. Many chips let you choose.', inputs: 'A setting in software, or a resistor', outputs: 'Less high-frequency noise', connects: 'Every output pin', topic: 'gpio' },
    ] },
  ],
  system: [
    'How do you use this on a real board, a small device with USB, Wi-Fi and a converter?',
    { type: 'mermaid', label: 'Questions for each signal: is its edge fast compared with its length, does it leave the board, and does it carry a clock or a radio signal.', caption: 'Only a few signals need the full treatment. Find those first.', code: 'flowchart TD\n  A["Longer than a sixth of the rise time?"] -- "no" --> B["Ordinary trace over ground"]\n  A -- "yes" --> C["Controlled impedance, unbroken plane"]\n  C --> D["One receiver? Series resistor at the source"]\n  B --> E["Does it leave the board?"]\n  D --> E\n  E -- "yes" --> F["Filter and spark protection at the plug"]\n  E -- "no" --> G["Keep away from antenna and sensors"]' },
    ...simply('Three things on such a board get special care: the two USB lines, the trace to the antenna, and the small circle of the converter. All other signals just need the unbroken floor of ground under them. If you remember only one sentence, take this one: draw the way back as carefully as the way there.'),
    ...technically('Stack: signals and parts on top, an unbroken ground 0.2 mm below, supplies on the third layer, slow signals at the bottom. USB full speed is forgiving. At 480 Mbit/s the pair needs its 90 Ω and equal lengths. The antenna feed runs on top, its plane without a slot, with ground vias on both sides. Then measure: a small loop at the end of a coaxial cable, moved over the board and connected to a spectrum analyser or an [[oscilloscope]], shows where the noise comes from long before the expensive test.'),
  ],
  security: [
    'Bad signals produce the most annoying faults: rare, dependent on the weather, and different on every unit.',
    { type: 'concepts', items: [
      { name: 'Works on the table', body: 'A short USB cable works, a long one does not. A new batch of chips has sharper edges, and the old layout is suddenly too slow. Margin is what protects you.' },
      { name: 'Strong radio nearby', body: 'A mobile phone beside a sensor can shift its reading. Filters at the inputs and plausibility checks in software belong together.' },
      { name: 'What leaks out', body: 'Boards radiate in the rhythm of their work. For a device that handles keys, this is a [[side-channel]]. A quiet layout and a shield make it harder to listen in, and careful algorithms make listening useless.' },
      { name: 'The law', body: 'In most countries, a product may only be sold if it keeps within limits for emissions. Plan the test early and take a second version into account.' },
    ] },
  ],
  takeaways: [
    'What counts is the edge, not the clock rate. In one nanosecond a signal travels about 17 cm on a board.',
    'A trace longer than about a sixth of the rise time needs a controlled impedance and a proper ending.',
    'Each current returns. At high speed it flows directly beneath its trace, so never cut the ground there.',
    'Small loops radiate little. Large loops and cables are antennas.',
    'Differential pairs send a signal and its opposite. Noise that hits both cancels.',
  ],
  check: { questions: [
    ask('edge', 'choice', 'Which of these signals is most likely to cause trouble on a 10 cm trace?',
      wrong('A 10 MHz sine wave', 'It changes smoothly. Its rise takes tens of nanoseconds, far longer than the way across the board.'),
      right('A 1 MHz clock with edges of 0.5 ns', 'The edge is over before the signal arrives. The low clock rate does not help.'),
      wrong('A button that is pressed by hand', 'Its change takes far longer than any travel time, even with bouncing contacts.')),
    ask('slot', 'concept', 'A trace crosses a slot in the ground plane. What happens to its return current?',
      wrong('It jumps across the slot', 'Current cannot jump through insulating material at such voltages. A little gets across by capacitance, but far from all of it.'),
      right('It flows around the slot, which makes the loop larger', 'The larger loop radiates more, adds inductance and couples into other signals that use the same detour.'),
      wrong('It is no longer needed', 'There is no current without a return. That is true at every frequency.')),
    ask('ring', 'scenario', 'On the oscilloscope, a clock overshoots to 4.3 V and rings for some nanoseconds at the receiver. The trace is 12 cm long. What is the cheapest repair?',
      right('A resistor of about 33 Ω right at the sending chip', 'Together with the chip’s own output resistance it matches the line and absorbs the echo.'),
      wrong('A large capacitor at the receiver', 'It would slow the edge, but it also loads the driver and creates a new reflection.'),
      wrong('A higher supply voltage', 'That would make the overshoot even larger.')),
    ponder('critical', 'practice', 'A chip has edges of 2 ns. Up to which length can its traces be treated as ordinary wires? Which connections on a board of 60 × 40 mm need attention?', 'With 170 mm/ns the edge is 340 mm long, and a sixth of that is about 57 mm. On a board of 60 × 40 mm almost every connection is shorter, so ordinary routing over a good ground plane is enough. Only lines that run along the whole board, and everything that continues into a cable, deserve a second look.'),
    ponder('pair', 'choice', 'Why must the two traces of a differential pair have the same length?', 'The receiver subtracts one from the other. If one is longer, its edge arrives later, and for a short time both are high or both are low. The difference is then unclear, which reduces the safety margin. During that time the currents do not cancel either, so the pair radiates. At very high speeds even a millimetre counts.'),
  ] },
  related: [
    { label: 'Layers of a circuit board', to: '/visualizations/circuit-board-model', why: 'See where the ground layer lies, and why it is close to the signals.' },
    { label: 'A radio wave', to: '/visualizations/radio-wave', why: 'The connection between frequency and length.' },
    { label: 'USB', to: '/engineering/handbook/usb-interface', why: 'A fast differential pair that everybody uses.' },
    { label: 'Interference', to: '/explore/wireless/interference', why: 'What the noise of your board does to others.' },
  ],
  references: [
    cite('highSpeedLayout', 'Signal speed, reflections, return currents, crosstalk and split planes.'),
    cite('emiLayout', 'Loops as antennas, and how to lay out boards for low emissions.'),
    cite('esdLayout', 'Placing protection at a connector.'),
    cite('canTransceiver', 'A differential bus with resistors at both ends.'),
  ],
} satisfies Lesson
