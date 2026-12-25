import type { Lesson } from '../../types'
import { cite } from '../../sources'
import { ask, ponder, right, simply, technically, wrong } from '../../write'

export default {
  id: 'can-bus',
  intro: {
    what: 'The Controller Area Network, or [[can|CAN]], is a pair of twisted wires that many small computers share. Every message has a number, and when several want to talk at once, the lowest number wins without any loss of time.',
    why: 'A car has dozens of controllers: engine, brakes, doors, windows, lights. A wire from each to each would weigh as much as a passenger. Two wires for all of them are lighter, cheaper and easier to repair.',
    problem: 'A shared wire needs a rule for who may speak. On most networks, two that start together destroy each other’s message and have to try again. In a car, the message “brake” cannot wait for luck. CAN lets the most urgent one through, always, at the first attempt.',
    where: 'In almost every car and lorry built in the last decades, and in tractors, lifts, ships, wheelchairs, hospital beds, factory machines and electric bicycles.',
    engineer: 'CAN shows how a clever electrical rule replaces a lot of software. It also teaches a hard lesson: a bus that was designed for trust, and never asks who is speaking, has to be protected by everything around it.',
  },
  simple: [
    { type: 'statement', text: 'Imagine a dark room full of people. Each has a number. They all begin to call out their numbers at once, digit by digit, and yet nobody ever has to repeat anything.' },
    'The rule in this room is odd but simple. There are two digits, 0 and 1. A 0 is **shouted** and a 1 is **silence**. While you call your number, you also listen. If you are silent, and hear somebody shouting, then somebody with a lower number is speaking. You stop at once and wait. The one with the lowest number never notices that anybody else had tried.',
    'That is CAN. The shouted digit is called **dominant**, the silent one **recessive**. A dominant bit always covers a recessive one. The number at the front of each message says two things at once: what the message is about, and how urgent it is.',
    'And there is a second trick. Nobody addresses anybody. A controller does not say “dear dashboard”. It says “engine speed: 2,400”, and everybody hears it. Whoever needs the number takes it. So a new device can be added without telling the others.',
    'The two wires always carry opposite signals. A disturbance hits both in the same way, and the receiver looks only at the **difference** between them. So the noise cancels, even beside an ignition coil.',
  ],
  fundamentals: [
    { type: 'concepts', items: [
      { name: 'CAN high and CAN low', body: 'The two wires. For a dominant bit they move apart. For a recessive bit they rest at the same voltage.' },
      { name: 'Dominant', body: 'A logical 0. It wins against a 1, because it is driven and the other is only a state of rest.' },
      { name: 'Recessive', body: 'A logical 1. Nobody drives the wires, and resistors bring them together.' },
      { name: 'Identifier', body: 'The number at the front of a message. It says what is inside. The lower it is, the more urgent.' },
      { name: 'Arbitration', body: 'The contest at the start, in which all but one withdraw.' },
      { name: 'Node', body: 'One device on the bus.' },
      { name: 'Termination', body: 'A resistor of 120 ohms at each end of the cable. It swallows the signal, so that no echo comes back.' },
    ] },
    'A message carries up to eight bytes. That is little, but enough for “wheel speeds, all four”. Short messages are the point. No urgent one ever waits long for a boring one to end.',
    'The classic version of CAN runs at up to one million bits a second on a cable of 40 metres. Slower means longer: the first bits must have time to reach the far end and come back before the next one is sent.',
  ],
  inside: [
    'Three controllers want to send at the same instant. The brakes have number 2A0, the engine 2A4 and the air conditioning 310, written in [[hexadecimal]].',
    { type: 'walk', title: 'A contest of three', diagram: {
      label: 'Brake, engine and climate controllers are joined to the same two wires, with a terminating resistor at each end and a dashboard that listens.',
      nodes: { brake: ['Brakes, 2A0', 0, 0, 'machines'], engine: ['Engine, 2A4', 1, 0, 'machines'], climate: ['Climate, 310', 2, 0, 'machines'], left: ['120 Ω', 0, 1, 'matter'], bus: ['CAN high, CAN low', 1, 1, 'connection'], rightEnd: ['120 Ω', 2, 1, 'matter'], dash: ['Dashboard', 0, 2, 'machines'], other: ['Everybody else', 2, 2, 'machines'] },
      links: ['brake<>bus', 'engine<>bus', 'climate<>bus', 'left<>bus', 'bus<>rightEnd', 'bus>dash', 'bus>other'],
    }, steps: [
      { title: 'All see a quiet bus', body: 'The wires have been at rest for a moment. All three begin with the same dominant bit. It means “start”, and sets everybody’s watch.', at: ['brake', 'engine', 'climate', 'bus'] },
      { title: 'Two bits alike', body: 'In binary, the numbers are 010 1010 0000 for the brakes, 010 1010 0100 for the engine and 011 0001 0000 for the climate. The first two bits, 0 and 1, are the same for all. Nobody notices anything.', at: ['brake', 'engine', 'climate', 'bus'] },
      { title: 'The third bit', body: 'Brakes and engine send 0. The climate sends 1, so it stays silent and listens. It hears a 0. It has lost, and stops.', technical: 'A node compares every bit it sends with what it reads back. During the identifier, a recessive bit that reads as dominant is not an error. It means: somebody more urgent is here.', at: ['climate', 'bus'] },
      { title: 'Five bits alike', body: 'Brakes and engine go on. Bits four to eight are the same.', at: ['brake', 'engine', 'bus'] },
      { title: 'The ninth bit', body: 'The brakes send 0, the engine sends 1. The engine withdraws. The brakes have won, and their message was never disturbed.', technical: 'This is why it is called non-destructive arbitration. Not a single bit time was lost. Unlike on early Ethernet, a full bus still delivers the most urgent messages on time.', at: ['engine', 'brake', 'bus'] },
      { title: 'The message, and a “got it”', body: 'Now the content follows, and a checksum. In one bit near the end the sender is silent, and everybody who received it correctly fills in a 0. One confirmation is enough.', technical: 'The acknowledge bit says that at least one node received a valid frame. It does not say that the right one did.', at: ['brake', 'bus', 'dash', 'other'] },
      { title: 'The next contest', body: 'As soon as the bus is free, engine and climate try again by themselves. Now the engine wins.', at: ['engine', 'climate', 'bus'] },
    ] },
  ],
  deep: [
    ...simply(
      'What happens when something goes wrong? CAN is unusually strict. Every device checks every message, even those it does not need. If one of them finds an error, it shouts six 0s in a row. That never occurs in a normal message, so everybody throws the message away, and the sender repeats it at once.',
      'But what if a broken device finds errors everywhere and disturbs every message? For that, each device counts its own mistakes. If there are too many, it first becomes quiet, and finally cuts itself off from the bus. The others can work on. It is like a guest who notices that he is the only one complaining, and leaves.',
      'And why the resistors at the ends? A quick signal runs along the cable like a wave in a rope. At an open end it is thrown back. The echo would mix with the next bits. The resistor takes up the wave, as if the cable went on for ever.',
      { type: 'expand', title: 'Is the plug under my steering wheel a CAN connection?', text: 'In most cars of recent years, yes. The diagnostic socket has CAN on two of its pins. A garage tester asks questions there, and the controllers answer with stored faults and measured values. In newer cars a gateway sits in between and decides which questions may pass.' },
    ),
    ...technically(
      'At rest, both wires lie at about 2.5 V. For a dominant bit, CAN high goes to about 3.5 V and CAN low to 1.5 V, so the difference is 2 V. A disturbance of several volts on **both** wires leaves this difference as it was.',
      'The two resistors of 120 Ω are in parallel, so a healthy bus without power measures 60 Ω between the wires. This is the first thing to check with a multimeter. 120 Ω means that one end is missing, 40 Ω that there is one too many.',
      'How full is the bus? A frame with an 11-bit identifier and n data bytes has 47 + 8n bits, including the gap before the next one. After five equal bits, the sender inserts an opposite one, so that the receivers can keep in step. That can add up to a fifth more.',
      { type: 'formula', tex: 'L = \\frac{m\\,\\left(47 + 8n + s\\right)}{f}, \\qquad s = \\left\\lfloor \\frac{33 + 8n}{4} \\right\\rfloor', inputs: [
        { symbol: 'm', name: 'messages each second', unit: '', min: 10, max: 8000, value: 1200, log: true },
        { symbol: 'n', name: 'data bytes in each', unit: '', min: 0, max: 8, value: 8, step: 1 },
        { symbol: 'f', name: 'bit rate', unit: 'bit/s', min: 125000, max: 1e6, value: 500000, step: 125000 },
      ], result: { symbol: 'L', name: 'load in the worst case', unit: '%', of: (v) => (100 * v.m * (47 + 8 * v.n + Math.floor((33 + 8 * v.n) / 4))) / v.f }, say: (v, l) => { const bits = 47 + 8 * v.n + Math.floor((33 + 8 * v.n) / 4); return `One message takes at most ${bits} bits, which is ${Number(((bits / v.f) * 1e6).toPrecision(3))} µs. ${l > 100 ? 'This does not fit. Messages with high numbers would never get through.' : l > 60 ? 'It fits, but unimportant messages will wait for a long time. Many teams stay below 50 to 60%.' : 'There is room to spare.'}` } },
      'The most urgent message waits at most for one frame that has already begun. All others wait for everybody more urgent than themselves. This can be calculated in advance, and that is what makes CAN suitable for control.',
      'A receiver should not wake its processor for every message. The hardware compares the identifier with a filter and a mask:',
      { type: 'code', language: 'c', title: 'Filter first, then decode', code: 'typedef struct { uint32_t id; uint8_t len, data[8]; } frame_t;\n\n/* A 1 in the mask means: this bit must match. */\nbool wanted(uint32_t id, uint32_t filter, uint32_t mask) {\n    return ((id ^ filter) & mask) == 0;\n}\n\n/* Made-up message 0x2A4: engine speed in quarter turns a minute */\nbool engine_speed(const frame_t *f, uint16_t *rpm) {\n    if (f->id != 0x2A4 || f->len < 2) return false;\n    uint16_t raw = (uint16_t)((f->data[0] << 8) | f->data[1]);\n    if (raw == 0xFFFF) return false;\n    *rpm = raw / 4;\n    return true;\n}', notes: [
        { line: 5, text: 'With filter 0x2A0 and mask 0x7F0, all sixteen messages from 2A0 to 2AF pass.' },
        { line: 10, text: 'Check the length before you read. Never trust that a message is as long as it should be.' },
        { line: 11, text: 'Which byte comes first is a decision of the designers. It is written in the message table of the project.' },
        { line: 12, text: 'Many systems reserve a value for “not available”. Do not show it as a speed.' },
      ] },
      'A 29-bit version of the identifier exists for systems that need more numbers. A newer version, CAN FD, sends up to 64 data bytes and switches to a higher speed after the contest is over. Old and new controllers cannot be mixed on one bus without care.',
      'On the board you need two parts. The **controller**, often inside the microcontroller, handles frames, contest and errors. The **transceiver**, such as the SN65HVD230, turns its logic levels into the two opposite voltages and withstands what happens on long wires.',
    ),
  ],
  world: [
    { type: 'examples', items: [
      { title: 'Car', body: 'Several buses, joined by a gateway: a fast one for engine and brakes, a slower one for doors and seats.', to: '/how-things-work/electric-car' },
      { title: 'Factory', body: 'Drives, valves and sensors from many makers talk over CANopen or DeviceNet, which add agreed meanings to the numbers.', to: '/how-things-work/plc' },
      { title: 'Robot arm', body: 'One pair of wires runs through all joints. Each motor controller takes the messages with its own number.', to: '/how-things-work/robot' },
      { title: 'Tractor and lorry', body: 'Plough and tractor understand each other because both follow the same list of 29-bit identifiers.' },
    ] },
  ],
  parts: [
    { type: 'explorer', diagram: {
      label: 'One node on the bus: program, controller, transceiver, protection, and the twisted pair with its terminating resistors.',
      nodes: { app: ['Program', 0, 0, 'code'], ctrl: ['CAN controller', 1, 0, 'logic'], filter: ['Filters and mailboxes', 2, 0, 'logic'], trx: ['Transceiver', 1, 1, 'matter'], esd: ['Protection', 2, 1, 'matter'], pair: ['Twisted pair', 1, 2, 'connection'], term: ['Termination', 0, 2, 'matter'], stub: ['Branch to a node', 2, 2, 'connection'] },
      links: ['app<>ctrl', 'ctrl<>filter', 'ctrl<>trx: TXD, RXD', 'trx<>pair', 'esd<>stub', 'pair<>term', 'pair<>stub'],
    }, components: [
      { id: 'app', name: 'Program', purpose: 'Decides what is sent and what the numbers mean.', how: 'It puts messages into the controller and reacts to those it was waiting for.', technical: 'Send important values in a fixed rhythm. A receiver can then notice when they stop.', inputs: 'Received messages', outputs: 'Messages to send', connects: 'The controller', common: 'A new value every 10 to 100 ms', topic: 'firmware-architecture' },
      { id: 'ctrl', name: 'CAN controller', purpose: 'Knows the rules of the bus.', how: 'It does the contest, the checksum, the confirmation and the repeats without the program.', technical: 'Two counters for errors decide its state: active, passive, or bus-off. Leaving bus-off should be a deliberate act, not an endless loop.', inputs: 'Messages and bits', outputs: 'Bits and messages', connects: 'Program and transceiver', common: 'Built into many microcontrollers', topic: 'can-bus' },
      { id: 'filter', name: 'Filters and mailboxes', purpose: 'Keep uninteresting messages away from the processor.', how: 'They compare the number of each message with a pattern.', inputs: 'Every message on the bus', outputs: 'Only the wanted ones', connects: 'Inside the controller', topic: 'can-bus' },
      { id: 'trx', name: 'Transceiver', purpose: 'Speaks and hears on the two wires.', how: 'It drives them apart for a 0 and lets go for a 1.', technical: 'The SN65HVD230 works from 3.3 V at up to 1 Mbit/s. One pin sets how steep the edges are: gentler ones disturb radios less.', inputs: 'One logic level', outputs: 'Two opposite voltages', connects: 'Controller and cable', common: 'A chip with eight legs', topic: 'can-bus', fails: 'If it dies with the wires pulled apart, the whole bus is blocked.' },
      { id: 'esd', name: 'Protection', purpose: 'Survives static and mistakes.', how: 'Two fast diodes at the connector catch voltages that do not belong there.', technical: 'Choose low capacitance. Every picofarad on the wires slows the edges.', inputs: 'Surges', outputs: 'A little heat', connects: 'Connector and ground', topic: 'circuit-protection' },
      { id: 'pair', name: 'Twisted pair', purpose: 'Carries the signal and shrugs off noise.', how: 'Each twist swaps the places of the wires, so both catch the same disturbance.', technical: 'A characteristic impedance of 120 Ω. The bus is one line, not a star.', inputs: 'A difference of voltage', outputs: 'The same, at the other end', connects: 'All nodes', common: 'Up to 40 m at 1 Mbit/s', topic: 'signal-integrity' },
      { id: 'term', name: 'Termination', purpose: 'Stops echoes.', how: 'A resistor at each end that is as large as the resistance the wave feels.', technical: 'Exactly two, at the ends. Never inside a device that can be unplugged.', inputs: 'The end of the wave', outputs: 'Heat', connects: 'CAN high and CAN low', common: '120 Ω at each end, 60 Ω in total', topic: 'signal-integrity' },
      { id: 'stub', name: 'Branch to a node', purpose: 'Joins one device to the line.', how: 'It has to be short, because its end is open and gives an echo.', technical: 'At 1 Mbit/s, at most 0.3 m.', inputs: 'The signal', outputs: 'The same', connects: 'Line and device', topic: 'signal-integrity' },
    ] },
  ],
  system: [
    'What happens between your foot and the brake lights? In many cars, a few numbers on two wires.',
    { type: 'mermaid', label: 'Sequence: the brake controller broadcasts pedal position; lights, engine and dashboard each react; the engine message waits.', caption: 'One message, three listeners. The brake controller does not know who they are.', code: 'sequenceDiagram\n  participant B as Brakes\n  participant W as Two wires\n  participant L as Rear lights\n  participant E as Engine\n  participant D as Dashboard\n  B->>W: 2A0, pedal pressed\n  W->>L: light on\n  W->>E: less power\n  W->>D: show it\n  E->>W: 2A4, engine speed\n  W->>D: move the needle\n  Note over B,D: If 2A0 stays away for 100 ms, everybody assumes a fault' },
    'The last line is the important one. On a shared bus, silence is also a message. Every receiver watches for values that no longer arrive and has a safe answer ready.',
  ],
  security: [
    'CAN was designed in the 1980s for a closed box with trusted parts. A message says what it is about, but not **who** sent it. Whoever reaches the wires can say anything.',
    { type: 'concepts', items: [
      { name: 'No sender', body: 'If somebody adds a device that sends the number of the brakes, the others cannot tell the difference. The identifier is a topic, not a signature.' },
      { name: 'No secrets', body: 'Everybody hears everything. Never send keys or personal data in the clear.' },
      { name: 'Easy to drown', body: 'A device that keeps sending the number 0 wins every contest. The others fall silent.' },
      { name: 'The answer: walls', body: 'A gateway separates the radio and the phone from the brakes, and lets only known messages through, in one direction where possible.' },
      { name: 'The answer: proof', body: 'Newer systems add a counter and a short cryptographic code to important messages, so that a receiver can recognise forged and repeated ones.' },
    ] },
    ...technically('With eight bytes there is little room for a full signature, so the code is shortened and combined with a counter. Longer frames in CAN FD make this easier. In many countries, vehicle makers must now show that they manage such risks before a car is approved. Never experiment on the bus of a vehicle that is used on the road.'),
  ],
  takeaways: [
    'CAN joins many controllers with two twisted wires and short messages of up to eight bytes.',
    'A dominant 0 covers a recessive 1. So the lowest number wins the bus, and no time is lost.',
    'The identifier says what a message is about and how urgent it is, not who sent it or who should read it.',
    'Two wires with opposite signals cancel noise. Two resistors of 120 ohms stop echoes.',
    'Every device checks every message. One that makes too many errors takes itself off the bus.',
    'There is no proof of the sender. Gateways and authenticated messages have to add it.',
  ],
  check: { questions: [
    ask('winner', 'choice', 'Messages 1F0, 1E8 and 2A0 start at the same instant. Which one gets through first?',
      wrong('2A0, because it is the largest', 'It is the other way round. A 1 is recessive and loses.'),
      right('1E8, because it is the smallest', 'At the first bit in which they differ, it sends a dominant 0 where another sends a recessive 1.'),
      wrong('None, all three must repeat', 'That is how it goes on other networks. On CAN the winner is not disturbed.')),
    ask('ohms', 'scenario', 'A bus without power measures 120 ohms between the two wires, and the devices report many errors. What is likely?',
      right('One of the two terminating resistors is missing', 'Two of 120 ohms in parallel give 60. With one, echoes disturb the bits.'),
      wrong('Everything is fine, the resistors have 120 ohms', 'Each has, but there must be two of them in parallel.'),
      wrong('The two wires touch each other', 'That would measure close to zero.')),
    ask('sender', 'choice', 'How does the dashboard know that a message really came from the engine?',
      wrong('The identifier is the address of the engine', 'The identifier names the topic. Any device could send it.'),
      wrong('The checksum proves it', 'It finds accidental errors. Everybody can calculate a correct one.'),
      right('With classic CAN alone, it does not', 'That proof has to be added: with gateways, or with a counter and a cryptographic code in the message.')),
    ponder('noise', 'concept', 'Why do two wires with opposite signals resist noise better than one wire and ground?', 'A disturbance reaches both wires of a twisted pair almost equally, because they lie close together and keep changing places. Both voltages rise or fall together. The receiver subtracts one from the other, so what is equal disappears and only the wanted difference stays. With a single wire, the noise would be added to the signal, and differences between two grounds as well.'),
    ponder('plan', 'practice', 'Give identifiers to four messages of an electric bicycle: battery temperature, brake lever, pedal force and light switch. Explain the order.', 'The brake lever gets the lowest number, for example 010, because the motor must stop at once. Pedal force follows, say 020, since the motor reacts to it many times a second. The light switch can be 100: a tenth of a second does not matter. Battery temperature gets 200, because it changes slowly. Leave gaps between the numbers for later messages, and let the brake message repeat regularly, so that its absence is noticed.'),
  ] },
  related: [
    { label: 'UART, SPI or I2C?', to: '/learn/uart-i2c-spi', why: 'The connections for chips on one board.' },
    { label: 'CAN in the handbook', to: '/engineering/handbook/can-interface', why: 'Wires, speeds and limits on one page.' },
    { label: 'Electric car', to: '/how-things-work/electric-car', why: 'Which controllers share the wires.' },
  ],
  references: [
    cite('can', 'Arbitration, frame fields, error handling, voltages, termination, cable length and stub length.'),
    cite('canTransceiver', 'A 3.3 V transceiver for up to 1 Mbit/s with adjustable slopes.'),
    cite('vehicleSecurity', 'Cyber security as a condition for the approval of vehicles.'),
  ],
} satisfies Lesson
