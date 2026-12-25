import { hasWebGL } from '@/components/diagrams/Stage3D'
import { getDevice } from '@/content'
import { layersOf } from '@/three/layers'
import { define, type ComponentMetadata, type VisualizationStep } from '../types'
import { circuitBoard, components, microcontroller, processor } from './bodies'
import { deviceScene, modelParameters, modelScene, modelState, type ModelState } from './ModelScene'

const still = { kind: 'still' as const, state: modelState }
const simplified = 'A simplified model. The order of the layers and the job of each part are right. Sizes, counts and positions are chosen so that you can see them.'
const colours = [{ tone: 'violet' as const, mark: 'fill' as const, text: 'Chosen part glows' }]

export const processorModel = define<ModelState>({
  id: 'processor-model', Scene: modelScene(processor), model: still, calm: true, legend: colours,
  look: 'A processor taken apart: four layers, from the contacts at the bottom to the metal lid on top.',
  together: 'The silicon does the work. Everything else serves it: the contacts bring power and data, the substrate spreads them out from the tiny chip to the large contacts, and the lid carries the heat away.',
  change: ['Pull it apart to see that the chip itself is only a small part of what you hold in your hand.', 'Show one layer alone to study it.'],
  limits: `${simplified} The blocks on the chip are a typical arrangement, not that of one product. Many processors have more than a thousand contacts.`,
  parameters: modelParameters(processor.layers, 1),
  components: [
    { id: 'spreader', name: 'Heat spreader', purpose: 'Carries heat from the small chip to a large area.', how: 'A lid of copper, plated with nickel. A cooler is pressed onto it.', fails: 'With a bad cooler the chip slows itself down, and in the end switches off.', topic: 'cooling-power' },
    { id: 'silicon', name: 'Silicon die', purpose: 'The processor itself.', how: 'A piece of crystal the size of a fingernail, with billions of transistors on it.', connects: 'It is often mounted face down, so that its contacts meet the substrate directly.', term: 'transistor', topic: 'chip-fabrication' },
    { id: 'cores', name: 'Cores', purpose: 'Carry out programs.', how: 'Each core fetches and executes its own instructions.', term: 'core', topic: 'cpu-architecture' },
    { id: 'cache', name: 'Shared cache', purpose: 'Keeps recent data close to the cores.', how: 'It often takes up as much area as the cores themselves.', term: 'cache', topic: 'cache-memory' },
    { id: 'graphics', name: 'Graphics', purpose: 'Draws the picture, if there is no separate graphics card.', how: 'Many small cores that do the same thing to many pixels.', topic: 'gpu-architecture' },
    { id: 'memory-control', name: 'Memory controller', purpose: 'Talks to the RAM modules.', how: 'It turns requests of the cores into the signals that RAM expects.', topic: 'bus-architecture' },
    { id: 'substrate', name: 'Substrate', purpose: 'Joins contacts that are micrometres apart to contacts that are a millimetre apart.', how: 'A small circuit board with many fine layers.', topic: 'pcb-fundamentals' },
    { id: 'capacitors', name: 'Capacitors', purpose: 'Hold charge for sudden needs.', how: 'When millions of transistors switch at once, the supply is too far away. These jump in.', term: 'capacitor', topic: 'capacitors-inductors' },
    { id: 'contacts', name: 'Contacts', purpose: 'Join the processor to the motherboard.', how: 'Many of them only carry power or ground, because a modern processor draws tens of amps.', fails: 'One bent pin or a grain of dirt can stop a computer from starting.', topic: 'motherboards-chipsets' },
  ],
  steps: [
    { title: 'What you hold in your hand', text: 'From outside there is only a metal lid. It protects the chip and spreads its heat.', set: { explode: 0 }, lit: ['spreader'] },
    { title: 'Under the lid', text: 'Pulled apart, the real processor appears: a thin piece of silicon in the middle.', lit: ['silicon'] },
    { title: 'A town on a chip', text: 'The die has districts. Cores do the work, the cache keeps data close, and the controller at the edge talks to memory.', set: { only: 'Silicon die' }, lit: ['cores'], offer: ['only'] },
    { title: 'Down to the board', text: 'The substrate leads fine wires from the die to the contacts below. Many of them carry power or ground.', lit: ['substrate'], offer: ['explode', 'only'] },
  ],
})

export const chipModel = define<ModelState>({
  id: 'microcontroller-model', Scene: modelScene(microcontroller), model: still, calm: true, legend: colours,
  look: 'A microcontroller in its black plastic body, opened up. It has pins on all four sides.',
  together: 'The chip sits on a metal pad. Hair-thin gold or copper wires lead from its edge to the pins. Plastic poured around everything holds it in place.',
  change: ['Pull it apart to see how small the chip is compared with its body.', 'Compare it with the processor: here memory and program storage are on the same piece of silicon.'],
  limits: `${simplified} The blocks on the chip are typical. Real chips often have 48, 64 or 100 pins.`,
  parameters: modelParameters(microcontroller.layers, 1),
  components: [
    { id: 'body', name: 'Plastic body', purpose: 'Protects the chip and its wires.', how: 'The small round mark shows where pin 1 is.', topic: 'mpu-vs-mcu' },
    { id: 'silicon', name: 'Chip', purpose: 'A whole small computer on one piece of silicon.', how: 'It is a few millimetres wide.', term: 'microcontroller', topic: 'mpu-vs-mcu' },
    { id: 'core', name: 'Processor core', purpose: 'Runs the program.', how: 'It is far simpler than the core of a PC, and needs far less energy.', term: 'core', topic: 'mpu-vs-mcu' },
    { id: 'flash', name: 'Flash', purpose: 'Keeps the program without power.', how: 'From some kilobytes to a few megabytes.', term: 'flash', topic: 'nand-flash' },
    { id: 'ram', name: 'RAM', purpose: 'Holds what the program is working on.', how: 'Often less than the flash, because it takes more area for each bit.', term: 'sram', topic: 'ram-rom' },
    { id: 'analog', name: 'Analog part', purpose: 'Measures voltages.', how: 'The converter sits apart from the digital blocks, because their switching disturbs it.', term: 'adc', topic: 'adc-dac' },
    { id: 'peripherals', name: 'Peripherals', purpose: 'Timers, serial ports and pin control.', how: 'They work alongside the core, which can sleep meanwhile.', term: 'peripheral', topic: 'timers-interrupts' },
    { id: 'wires', name: 'Bond wires', purpose: 'Join the chip to the pins.', how: 'They are thinner than a hair and welded at both ends.', fails: 'Heat and cold make them stretch and shrink. After many cycles a weld can break.', topic: 'chip-fabrication' },
    { id: 'pad', name: 'Metal pad', purpose: 'Carries the chip and takes heat away.', how: 'It is often soldered to the board from below.', topic: 'pcb-fundamentals' },
    { id: 'pins', name: 'Pins', purpose: 'The contacts to the outside.', how: 'Most can be used for several things. The program decides which.', term: 'gpio', topic: 'gpio' },
  ],
  steps: [
    { title: 'A black square', text: 'This is what a microcontroller looks like on a board: plastic, and a row of pins on each side.', set: { explode: 0 }, lit: ['body'] },
    { title: 'Very little silicon', text: 'Inside, the chip is much smaller than its body. The body has to be large enough for the pins, not for the chip.', lit: ['silicon'] },
    { title: 'Wires like hairs', text: 'Fine wires join each contact on the chip to its pin.', lit: ['wires'] },
    { title: 'A computer in one piece', text: 'Processor, memory, storage and helpers share the same silicon. A PC needs separate parts for each of these.', set: { only: 'Silicon and bond wires' }, lit: ['core'], offer: ['explode', 'only'] },
  ],
})

export const boardModel = define<ModelState>({
  id: 'circuit-board-model', Scene: modelScene(circuitBoard), model: still, calm: true, legend: colours,
  look: 'A circuit board with four layers of copper, pulled apart like the pages of a book.',
  together: 'Copper lines carry signals on the outside. Two full layers inside bring ground and power to every place. Plated holes, called vias, join the layers.',
  change: ['Pull it apart to see the layers that are invisible in a finished board.', 'Show one layer alone, and compare fine lines with full planes.'],
  limits: `${simplified} Real layers are a fraction of a millimetre thick. Simple boards have two, those in phones ten or more.`,
  parameters: modelParameters(circuitBoard.layers, 1),
  components: [
    { id: 'chip', name: 'Chip', purpose: 'Does the work.', how: 'Its pins are soldered to pads on the surface.', topic: 'system-on-chip' },
    { id: 'passives', name: 'Resistors and capacitors', purpose: 'Keep voltages steady and signals in shape.', how: 'They stand close to the chip, because at high speed every millimetre counts.', term: 'capacitor', topic: 'capacitors-inductors' },
    { id: 'connector', name: 'Connector', purpose: 'Leads to the outside.', how: 'It takes mechanical force, so it is anchored more strongly than the rest.', fails: 'Its solder joints are often the first to crack.', topic: 'pcb-fundamentals' },
    { id: 'mask', name: 'Solder mask', purpose: 'Keeps solder where it belongs.', how: 'A thin lacquer that leaves only the pads free. It gives boards their colour.', topic: 'pcb-fundamentals' },
    { id: 'traces', name: 'Traces', purpose: 'The wires of the board.', how: 'What is left after the unwanted copper has been etched away.', connects: 'Wide ones carry current, fine ones carry signals.', term: 'pcb', topic: 'pcb-fundamentals' },
    { id: 'pads', name: 'Pads', purpose: 'Places to solder parts to.', how: 'Bare copper, coated so that it does not tarnish.', topic: 'pcb-fundamentals' },
    { id: 'ground-plane', name: 'Ground layer', purpose: 'Gives every signal a short way back.', how: 'Almost a full sheet of copper. It also shields the signals above it.', fails: 'A cut in this layer makes signals take detours, and the board begins to send out interference.', topic: 'rf-fundamentals' },
    { id: 'power-plane', name: 'Power layer', purpose: 'Brings supply voltages to every part.', how: 'It is often divided into areas for different voltages.', topic: 'power-regulation' },
    { id: 'vias', name: 'Vias', purpose: 'Join one layer to another.', how: 'Drilled holes, plated with copper inside.', topic: 'pcb-fundamentals' },
    { id: 'base', name: 'Base material', purpose: 'Holds everything and insulates the layers.', how: 'Glass fibre in epoxy resin, known as FR-4.', term: 'insulator', topic: 'pcb-fundamentals' },
  ],
  steps: [
    { title: 'A finished board', text: 'From outside you see parts, a coloured lacquer, and a few lines shining through.', set: { explode: 0 }, lit: ['chip'] },
    { title: 'Four layers of copper', text: 'Pulled apart, there are two layers of fine lines and two full sheets between them.', lit: ['traces'] },
    { title: 'Sheets for ground and power', text: 'The inner layers are nearly solid. Current finds a wide path, and signals above have a calm surface below them.', set: { only: 'Ground layer' }, lit: ['ground-plane'], offer: ['only'] },
    { title: 'From layer to layer', text: 'A line that is in the way of another one dives through a via and goes on below.', lit: ['vias'], offer: ['explode', 'only'] },
  ],
})

const roles: Record<string, Partial<Record<string, string>>> = {
  resistor: { core: 'A ceramic rod with metal caps carries everything and leads heat away.', film: 'A thin film with a spiral cut into it. The longer and narrower the path, the higher the resistance.', coat: 'Lacquer. Coloured rings on it state the value.', leads: 'Wires to solder. Either way round is fine.' },
  capacitor: { core: 'The foils are rolled up around this middle.', film: 'Two aluminium foils with paper soaked in a conducting liquid between them. An extremely thin oxide layer insulates, which gives a large capacity.', coat: 'An aluminium can.', seal: 'Rubber keeps the liquid in. When it dries out after years, the capacitor fails.', leads: 'The longer one is +. The wrong way round it can burst.' },
  inductor: { core: 'Ferrite, a ceramic that conducts magnetism well. It makes the field many times stronger.', film: 'Copper wire with a thin lacquer, so that the turns do not touch each other electrically. More turns, more inductance.', leads: 'The two ends of the same wire.' },
  diode: { core: 'Two metal studs hold the chip between them.', film: 'The chip: a p-type and an n-type half. Current passes from p to n only.', coat: 'Glass or plastic.', mark: 'The ring marks the cathode, the − side.', leads: 'Here it matters which way round it goes.' },
  led: { core: 'The larger holder has a small reflector that throws the light forwards.', film: 'A crystal smaller than a grain of sand. It is the part that gives light.', wire: 'A gold wire joins the top of the crystal to the other lead.', coat: 'Clear plastic, shaped as a lens. The flat side marks the cathode.', leads: 'The longer one is +.' },
  transistor: { core: 'A metal plate that carries the chip. It is one of the three connections.', film: 'The chip, less than a millimetre wide.', wire: 'Two fine wires lead to the other two connections.', coat: 'Plastic, with a flat side that shows which lead is which.', leads: 'Three of them. Their order differs from type to type, so look it up.' },
}
const inside = (id: string, name: string, purpose: string, topic: string, term?: string): ComponentMetadata<ModelState> => ({ id, name, purpose, topic, term, how: 'Every kind of component solves this in its own way.', now: (_, p) => roles[p.kind as string][id] ?? `The ${components[p.kind as string].name.toLowerCase()} has no such part.` })
export const componentModels = define<ModelState>({
  id: 'component-models', Scene: modelScene((p) => components[p.kind as string]), model: still, calm: true, legend: [...colours, { tone: 'plain', mark: 'fill', text: 'See-through: the outer cover' }],
  look: 'The six most common electronic components, each with a see-through cover, so that you can look inside.',
  together: 'Every component has a working part, something that holds it, a cover, and leads that join it to the circuit. What differs is the working part.',
  change: ['Choose another component, and look for its working part.', 'Notice which ones have a direction: diode, LED, transistor and this kind of capacitor.'],
  limits: 'Typical through-hole types, simplified and not to scale. In modern devices most components are tiny blocks soldered flat on the board, with the same ideas inside.',
  parameters: [{ key: 'kind', name: 'Component', type: 'choice', value: 'resistor', options: Object.values(components).map((c): [string, string] => [c.id, c.name]) }, ...modelParameters()],
  says: (_, p) => ({ resistor: 'Opposes current and turns energy into heat.', capacitor: 'Stores charge, and smooths a voltage.', inductor: 'Stores energy in a magnetic field, and smooths a current.', diode: 'Lets current pass in one direction only.', led: 'A diode that gives light.', transistor: 'Lets a small signal control a larger current.' })[p.kind as string]!,
  components: [inside('film', 'Working part', 'Does what the component is there for.', 'resistors-potentiometers'), inside('core', 'Core or holder', 'Carries the working part.', 'capacitors-inductors'), inside('coat', 'Cover', 'Protects it, and often says what it is.', 'pcb-fundamentals'), inside('leads', 'Leads', 'Join it to the circuit.', 'pcb-fundamentals'), inside('wire', 'Fine wire', 'Joins a chip to a lead.', 'chip-fabrication'), inside('mark', 'Mark', 'Shows the direction.', 'diodes-transistors', 'diode'), inside('seal', 'Seal', 'Keeps the inside in.', 'capacitors-inductors', 'capacitor')],
  steps: [
    { title: 'Resistor', text: 'A ceramic rod with a thin film on it. A spiral is cut into the film, so that current has to take a long, narrow way.', lit: ['film'] },
    { title: 'Capacitor', text: 'Two long foils, rolled up. The more area they have, and the closer they lie together, the more charge they hold.', set: { kind: 'capacitor' }, lit: ['film'] },
    { title: 'Inductor', text: 'Just wire around a core. The current makes a magnetic field, and the core makes it stronger.', set: { kind: 'inductor' }, lit: ['film'] },
    { title: 'Diode', text: 'The working part is a tiny crystal with two halves. The ring on the body shows its − side.', set: { kind: 'diode' }, lit: ['mark'] },
    { title: 'LED', text: 'Also a diode. Its crystal sits in a small reflector, under a lens of clear plastic.', set: { kind: 'led' }, lit: ['film'] },
    { title: 'Transistor', text: 'Three leads for one small chip. Two of them carry the main current, the third is in control.', set: { kind: 'transistor' }, lit: ['film'], offer: ['kind'] },
  ],
})

/** A model of a device that already has its drawing and its parts in the device explorer. */
function fromDevice(id: string, device: string, text: { look: string; together: string; change: string[]; limits: string; more: Record<string, Partial<ComponentMetadata>>; steps: VisualizationStep[] }, inner = false) {
  const whole = getDevice(device)!, plan = inner ? whole.inner! : whole
  const layers = whole.scene && !inner ? undefined : layersOf(plan).map((l) => l.id)
  const { more, ...rest } = text
  return define<ModelState>({
    id, Scene: deviceScene(device, inner), model: still, calm: true, legend: colours, ...rest,
    parameters: whole.scene === 'robot' ? modelParameters() : modelParameters(layers?.length ? layers : [], 1).map((x) => (x.key === 'only' && x.type === 'choice' ? { ...x, options: [['', 'All of them'], ...layersOf(plan).map((l): [string, string] => [l.id, l.name])] as [string, string][] } : x)).filter((x) => x.key !== 'only' || !!layers).map((x) => (x.key === 'view' ? x : { ...x, when: (p) => p.view !== 'flat' && hasWebGL() })),
    components: plan.parts.map((p) => ({ id: p.id, name: p.name, purpose: p.role, how: 'It is explained in full on the page of the device.', topic: undefined, ...more[p.id] })),
  })
}
const layout = 'A general layout, not one product. Real devices place their parts differently, and their thickness is simplified here.'

export const phoneModel = fromDevice('smartphone-model', 'smartphone', {
  look: 'A smartphone, taken apart layer by layer, from the back to the display.', together: 'The display and the battery take most of the room. Everything that computes and communicates is squeezed onto one small board at the top.',
  change: ['Pull it apart to see the order of the layers.', 'Show one layer alone.'], limits: layout,
  more: {
    display: { how: 'An OLED display has no backlight: each point gives its own light. A grid of fine lines on top feels your finger.' }, battery: { how: 'Lithium-ion, charged with a carefully controlled current. A protection circuit cuts it off when something is wrong.', fails: 'It loses capacity with every charge. A swollen battery must not be used any longer.', topic: 'iot-power' },
    soc: { how: 'Processor cores, graphics, memory control, camera processing and more, on one chip.', term: 'soc', topic: 'system-on-chip' }, board: { how: 'Ten or more layers, with parts on both sides.', term: 'pcb', topic: 'pcb-fundamentals' }, radio: { how: 'Metal strips in the frame serve as antennas. Holding the phone can change how well they work.', term: 'antenna', topic: 'antennas' },
    coil: { how: 'A changing magnetic field in the pad makes a current flow in this coil.', term: 'nfc', topic: 'nfc-rfid' }, flash: { how: 'The same kind of memory as in an SSD, usually encrypted with a key that never leaves the main chip.', term: 'flash', topic: 'nand-flash', security: 'Without that key, the chip is useless to a thief who removes it.' }, pmic: { how: 'One chip makes a dozen or more supply voltages, and measures the battery.', topic: 'power-regulation' },
    camera: { how: 'Behind the lens is a chip with millions of light-sensitive points.', topic: 'smart-cameras' }, haptic: { how: 'A weight on springs, moved by a coil.', term: 'actuator', topic: 'actuators' }, speaker: { how: 'The coil moves in a magnet’s field and pushes a small membrane.', topic: 'actuators' }, port: { how: 'Phone and charger talk to each other first, and agree on a voltage.', topic: 'power-regulation', security: 'Data and power share one plug, so a phone asks before it lets an unknown computer in.' },
  },
  steps: [
    { title: 'A thin sandwich', text: 'Closed, a phone is a few millimetres of glass and metal.', set: { explode: 0 }, lit: ['display'] },
    { title: 'Mostly battery', text: 'Pulled apart, the battery is the largest part. Every other part has to live on what it stores.', lit: ['battery'] },
    { title: 'All the computing on one small board', text: 'The board at the top carries the main chip, the storage and the radios.', lit: ['soc'], offer: ['explode', 'only'] },
    { title: 'Many radios', text: 'Mobile network, Wi-Fi, Bluetooth, satellite navigation, contactless: each needs an antenna of a size that fits its wavelength.', lit: ['radio'], offer: ['only'] },
  ],
})
export const watchModel = fromDevice('smartwatch-model', 'smartwatch', {
  look: 'A smartwatch, from the sensor that lies on the skin up to the display.', together: 'Light from the back measures your pulse, the motion sensor counts steps, and the main chip wakes for a moment to deal with them. The radio passes the results to the phone.',
  change: ['Pull it apart to see how the parts are stacked.', 'Choose a part to find it in the model.'], limits: layout,
  more: {
    display: { how: 'Many watches use OLED, where black costs almost no energy.' }, battery: { how: 'Only a tenth or less of the energy of a phone battery.', topic: 'iot-power' }, soc: { how: 'A fast part for apps, and a small part that watches the sensors while the rest sleeps.', term: 'soc', topic: 'system-on-chip' },
    motion: { how: 'Microscopic weights on springs move when your arm does.', term: 'accelerometer', topic: 'sensor-integration' }, radio: { how: 'Bluetooth Low Energy: awake for milliseconds, asleep for most of the time.', term: 'bluetooth-le', topic: 'bluetooth-communication', security: 'Watch and phone share keys since their pairing, so others nearby cannot read along.' },
    heart: { how: 'Blood absorbs green light. With every beat a little less of it comes back.', topic: 'fitness-trackers' }, haptic: { how: 'A small weight is moved to and fro.', term: 'actuator', topic: 'actuators' },
  },
  steps: [
    { title: 'Light against the skin', text: 'The back is glass. Green LEDs shine into the skin, and a sensor measures what comes back.', lit: ['heart'] },
    { title: 'Little energy', text: 'The battery is tiny, so everything else is built to sleep as much as possible.', lit: ['battery'] },
    { title: 'Two brains', text: 'A small processor stays awake and listens to the sensors. It wakes the main one only when that is worth it.', lit: ['soc'], offer: ['explode'] },
    { title: 'A link to the phone', text: 'The radio sends short messages and then switches itself off.', lit: ['radio'], offer: ['explode'] },
  ],
})
export const routerModel = fromDevice('router-model', 'wifi-router', {
  look: 'The main board of a home router, with its chips, sockets and antennas.', together: 'Cables come in at the bottom, radio waves at the top. The main chip in the middle decides where each packet goes.',
  change: ['Pull it apart to separate the board from its parts.', 'Follow a packet: from a socket through the switch chip to the main chip, and out through a radio.'], limits: layout,
  more: {
    cpu: { how: 'It runs a small operating system, usually Linux, and forwards packets with special circuits.', term: 'router', topic: 'modems-routers' }, switch: { how: 'It learns which device is behind which socket.', topic: 'routing-switching' }, ram: { how: 'The table for address translation is kept here. It is empty after a restart.', term: 'ram', topic: 'ram-rom' },
    flash: { how: 'Firmware and settings survive a power cut.', term: 'flash', topic: 'firmware-vs-software', security: 'Keep it up to date. Old router firmware is a favourite way in.' }, 'radio-24': { how: 'Longer waves lose less in walls.', term: 'wifi', topic: 'wifi-standards' }, 'radio-5': { how: 'More room for data, over a shorter distance.', term: 'wifi', topic: 'wifi-standards' }, wan: { how: 'Everything between here and your devices passes the firewall of the router.', topic: 'firewalls', security: 'The settings page should never be reachable from this side.' },
    lan: { how: 'All four behave like one switch.', term: 'ethernet', topic: 'ethernet' }, phy: { how: 'Small transformers pass on the signal without an electrical connection.', topic: 'ethernet' }, power: { how: 'Switching regulators with coils.', topic: 'power-regulation' }, led: { how: 'Driven by the firmware through simple output pins.', term: 'gpio', topic: 'gpio' }, jack: { how: 'Usually 12 volts.', topic: 'power-regulation' }, board: { how: 'Copper areas keep the radio part and the power part from disturbing each other.', term: 'pcb', topic: 'pcb-fundamentals' },
    ...Object.fromEntries([1, 2, 3, 4].map((n) => [`ant-${n}`, { how: 'Sending the same signal from several antennas with small delays strengthens it in one direction.', term: 'antenna', topic: 'antennas' }])),
  },
  steps: [
    { title: 'One board, several devices', text: 'What we call a router is a router, a switch, an access point and a firewall in one box.', lit: ['cpu'] },
    { title: 'The wired side', text: 'Four sockets for your home share a switch chip. The fifth one leads to the internet, and is kept apart.', lit: ['wan'] },
    { title: 'The wireless side', text: 'One radio for 2.4 GHz and one for 5 GHz. Each uses several antennas.', lit: ['radio-5'] },
    { title: 'Memory', text: 'Flash keeps the firmware. RAM keeps the list of all current conversations, which is why a restart sometimes helps.', lit: ['flash'], offer: ['explode', 'only'] },
  ],
}, true)
export const armModel = fromDevice('robot-model', 'robot', {
  look: 'A robot arm with three driven joints, a turning base and a gripper.', together: 'The controller tells each motor where to go, and an encoder in every joint reports where it really is. Together the joints put the gripper anywhere within reach.',
  change: ['Turn the arm to see how the parts sit behind one another.', 'Open its page in the device explorer to move the joints yourself.'], limits: `${layout} Industrial arms usually have six joints, so that the gripper can reach a point from any direction.`,
  more: {
    controller: { how: 'Hundreds of times a second it compares wanted and measured angles, and corrects the motors.', term: 'microcontroller', topic: 'control-systems', security: 'Whoever controls it, controls a strong machine. It belongs in a separate network.' }, power: { how: 'Starting a movement takes several times the current of holding still.', topic: 'power-regulation' }, shoulder: { how: 'It has the longest lever against it, so it is the strongest motor.', term: 'actuator', topic: 'motors-servos', fails: 'Brakes hold the arm if the power goes.' },
    encoder: { how: 'It counts fine marks on a disc that turns with the joint.', term: 'encoder', topic: 'encoders', fails: 'Without it the controller is blind, and must stop at once.' }, elbow: { how: 'A gearbox makes the motor slower and stronger.', topic: 'mechanical-systems' }, wrist: { how: 'It carries little, and can be small and quick.', topic: 'kinematics' }, gripper: { how: 'It closes until the measured force is right, so it can hold an egg or a brick.', topic: 'robot-anatomy' },
  },
  steps: [
    { title: 'Joints and links', text: 'An arm is a chain: rigid pieces, joined by joints that turn. The shoulder carries everything that comes after it.', lit: ['shoulder'] },
    { title: 'Knowing where it is', text: 'An encoder in the joint measures the real angle. Without this feedback, small errors would add up.', lit: ['encoder'] },
    { title: 'The hand', text: 'The gripper is what the whole arm is for. It measures how firmly it holds.', lit: ['gripper'] },
    { title: 'The brain', text: 'The controller turns “go there” into angles for every joint, and watches them all the way.', lit: ['controller'] },
  ],
})
