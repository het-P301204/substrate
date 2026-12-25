import { buildPipeline, canArbitration, raceCondition, rtosScheduler, sensorCalibration } from './engineering'
import { chipModel } from '../components'
import { systemScene, type SystemState } from '../diagrams/SystemScene'
import { define, type SystemPlan, type Visualization } from '../types'
import { chain, inside, lineNames, measureChain, pulses, reaction, send, SPAN, type Pulses, type Reaction, type Slot, type Task, type Wire } from './models'
import { PulseScene, ReactionScene, SerialScene } from './scenes'

const chip: SystemPlan = {
  groups: [{ name: 'Microcontroller', box: [150, 12, 560, 436] }, { name: 'Outside', box: [724, 12, 146, 436] }, { name: 'Outside', box: [10, 12, 126, 436] }],
  nodes: [
    { id: 'cpu', name: 'Core', at: [250, 84], size: [140, 66], tone: 'violet' }, { id: 'flash', name: 'Flash', at: [430, 84], size: [120, 58], tone: 'cyan', note: 'program' }, { id: 'ram', name: 'RAM', at: [610, 84], size: [130, 58], tone: 'cyan', note: 'variables' },
    { id: 'bus', name: 'Bus', at: [430, 196], size: [510, 36], tone: 'plain' },
    { id: 'adc', name: 'ADC', at: [232, 316], size: [92, 60], tone: 'amber' }, { id: 'timer', name: 'Timer', at: [330, 316], size: [84, 60], tone: 'amber' }, { id: 'gpio', name: 'GPIO', at: [424, 316], size: [84, 60], tone: 'mint' }, { id: 'pwm', name: 'PWM', at: [516, 316], size: [80, 60], tone: 'mint' }, { id: 'i2c', name: 'I²C', at: [590, 316], size: [60, 60], tone: 'mint' }, { id: 'radio', name: 'Wi-Fi radio', at: [664, 316], size: [76, 60], tone: 'cyan' },
    { id: 'sensor', name: 'Sensor', at: [73, 316], size: [104, 60], tone: 'amber' }, { id: 'led', name: 'LED', at: [797, 412], size: [122, 48], tone: 'amber' }, { id: 'driver', name: 'Motor driver', at: [797, 246], size: [122, 60], tone: 'amber' }, { id: 'display', name: 'Display', at: [797, 158], size: [122, 54] }, { id: 'router', name: 'Router', at: [797, 330], size: [122, 54], tone: 'cyan' },
  ],
  connections: [
    { from: 'cpu', to: 'bus' }, { from: 'flash', to: 'bus' }, { from: 'ram', to: 'bus' }, ...['adc', 'timer', 'gpio', 'pwm', 'i2c', 'radio'].map((id) => ({ from: 'bus', to: id })),
    { from: 'sensor', to: 'adc', tone: 'amber' }, { from: 'gpio', to: 'led', path: 'M424 346L424 412L736 412', tone: 'amber' }, { from: 'pwm', to: 'driver', path: 'M516 346L516 384L716 384L716 246L736 246', tone: 'amber' }, { from: 'i2c', to: 'display', path: 'M600 286L600 246L700 246L700 158L736 158' }, { from: 'radio', to: 'router', path: 'M702 330L736 330' },
    { from: 'adc', to: 'cpu', path: 'M200 286L200 236L166 236L166 84L180 84', tone: 'amber' }, { from: 'timer', to: 'cpu', path: 'M330 286L330 252L158 252L158 70L180 70', tone: 'amber' }, { from: 'radio', to: 'cpu', path: 'M664 346L664 432L142 432L142 60L180 60', tone: 'amber' }, { from: 'i2c', to: 'cpu', path: 'M590 346L590 424L150 424L150 98L180 98', tone: 'amber' },
  ],
}
const architecture = define<SystemState>({
  id: 'microcontroller-architecture', size: [880, 460], Scene: systemScene(chip),
  look: 'The inside of a microcontroller in the style of an ESP32, as a plan. The core and the memories are at the top, and the helpers for the outside world at the bottom.',
  together: 'The core runs the program and gives orders over the bus. Helper circuits, the peripherals, do the slow and exact work: measuring, timing, sending. When they are done they call the core with an interrupt.',
  change: ['Choose another task, and other helpers take part.', 'Watch how often the core has nothing to do. That is when it can sleep and save energy.'],
  limits: 'A simplified plan with one core, one bus and one unit of each kind. A real ESP32 has two cores in many versions, several buses, and pins that can be joined to almost any unit. The numbers in the stories are examples.',
  parameters: [{ key: 'task', name: 'Task', type: 'choice', value: 'blink', options: [['blink', 'Switch an LED'], ['sensor', 'Read a sensor'], ['motor', 'Run a motor'], ['wifi', 'Send over Wi-Fi'], ['i2c', 'Talk to a display']] }],
  model: { kind: 'frames', frames: (p) => inside(p.task as Task), pace: 2600 },
  legend: [{ tone: 'cyan', mark: 'dot', text: 'Data' }, { tone: 'violet', mark: 'dot', text: 'Address' }, { tone: 'amber', mark: 'dot', text: 'Voltage outside, interrupt inside' }, { tone: 'mint', mark: 'dot', text: 'Result, or confirmation' }],
  components: [
    { id: 'cpu', name: 'Core', purpose: 'Runs the program.', how: 'It does one instruction after another, and can sleep between tasks.', connects: 'It reaches everything over the bus. Interrupt lines lead straight to it.', fails: 'If the program hangs, a [[watchdog]] restarts it.', term: 'core', topic: 'mpu-vs-mcu' },
    { id: 'flash', name: 'Flash', purpose: 'Keeps the program when the power is off.', how: 'The core reads its instructions from here. On many ESP32 boards it is a separate chip in the same metal can.', security: 'Without encryption, anyone who holds the board can read it out, with every password inside.', term: 'flash', topic: 'nand-flash' },
    { id: 'ram', name: 'RAM', purpose: 'Holds variables and messages.', how: 'Some hundred kilobytes, thousands of times less than in a phone.', fails: 'A program that asks for more than there is crashes or misbehaves.', term: 'sram', topic: 'ram-rom' },
    { id: 'bus', name: 'Bus', purpose: 'Joins everything.', how: 'Every register of every helper has an address. Writing to it gives an order, reading from it gets an answer.', term: 'bus', topic: 'bus-architecture' },
    { id: 'adc', name: 'ADC, analog-to-digital converter', purpose: 'Turns a voltage into a number.', how: 'It compares the voltage with a reference in steps. With 12 bits there are 4,096 of them.', connects: 'To pins that sensors are joined to.', term: 'adc', topic: 'adc-dac' },
    { id: 'timer', name: 'Timer', purpose: 'Counts time without the core.', how: 'A counter driven by the clock. When it reaches a set value, it raises an interrupt.', term: 'interrupt', topic: 'timers-interrupts' },
    { id: 'gpio', name: 'GPIO, pin control', purpose: 'Switches pins on and off, and reads them.', how: 'Two transistors join a pin to 3.3 volts or to ground.', fails: 'More than some tens of milliamps, or 5 volts on a 3.3 volt pin, destroys it.', term: 'gpio', topic: 'gpio' },
    { id: 'pwm', name: 'PWM unit', purpose: 'Makes regular pulses.', how: 'Once set up, it runs without the core.', term: 'pwm', topic: 'pwm' },
    { id: 'i2c', name: 'I²C unit', purpose: 'Talks to chips over two wires.', how: 'It makes the clock and moves the bits. UART and SPI units work in a similar way.', term: 'i2c', topic: 'i2c' },
    { id: 'radio', name: 'Radio', purpose: 'Sends and receives over Wi-Fi and Bluetooth.', how: 'It has its own circuits for timing and encryption.', connects: 'It takes the most power of all, over 100 milliamps while sending.', term: 'wifi', topic: 'esp32' },
    { id: 'sensor', name: 'Sensor', purpose: 'Turns something physical into a voltage.', how: 'Here it gives 10 millivolts for each degree.', topic: 'sensor-integration' },
    { id: 'led', name: 'LED', purpose: 'Shows a state.', how: 'It needs a resistor, so that the pin is not overloaded.', topic: 'gpio' },
    { id: 'driver', name: 'Motor driver', purpose: 'Switches the large current of a motor.', how: 'Transistors that follow the weak pulses of the pin.', topic: 'motor-drivers' },
    { id: 'display', name: 'Display', purpose: 'Shows letters.', how: 'It has a small chip of its own that listens for its address.', topic: 'i2c' },
    { id: 'router', name: 'Router', purpose: 'The door to the network.', how: 'It confirms each frame that arrives undamaged.', term: 'router', topic: 'wifi-communication' },
  ],
  steps: [
    { title: 'Switch on an LED', text: 'Even this takes several moves: fetch the instruction, understand it, write to the register of a pin.', frames: [0, 3] },
    { title: 'Sleep, and be woken', text: 'Waiting in a loop would waste energy. A timer counts instead, and wakes the core when it is time.', frames: [4, 5] },
    { title: 'Read a sensor', text: 'The converter turns a voltage into a number. The core only has to start it and fetch the result.', set: { task: 'sensor' }, frames: [0, -1] },
    { title: 'Run a motor', text: 'One order to the PWM unit, and pulses go out until the core says otherwise.', set: { task: 'motor' }, frames: [0, -1] },
    { title: 'Send a message', text: 'The radio fetches the data from memory by itself, sends it, and reports back.', set: { task: 'wifi' }, frames: [0, -1] },
    { title: 'Talk to another chip', text: 'Two wires are enough for many chips, because each has an address.', set: { task: 'i2c' }, frames: [0, -1], offer: ['task'] },
  ],
})

const sensorPlan: SystemPlan = {
  groups: [{ name: 'Microcontroller', box: [306, 60, 322, 270] }],
  nodes: [
    { id: 'room', name: 'Room', at: [76, 140], size: [116, 66], tone: 'amber' }, { id: 'sensor', name: 'Temperature sensor', at: [226, 140], size: [128, 72], tone: 'amber' }, { id: 'adc', name: 'ADC', at: [382, 140], size: [116, 66], tone: 'violet' }, { id: 'cpu', name: 'Program', at: [548, 140], size: [124, 66], tone: 'violet' },
    { id: 'radio', name: 'Wi-Fi radio', at: [548, 272], size: [124, 60], tone: 'cyan' }, { id: 'fan', name: 'Fan', at: [738, 140], size: [120, 66], tone: 'mint' }, { id: 'app', name: 'App on a phone', at: [738, 272], size: [120, 66], tone: 'cyan' },
  ],
  connections: [{ from: 'room', to: 'sensor', tone: 'amber' }, { from: 'sensor', to: 'adc', tone: 'amber' }, { from: 'adc', to: 'cpu' }, { from: 'cpu', to: 'fan', tone: 'amber' }, { from: 'cpu', to: 'radio' }, { from: 'radio', to: 'app' }],
}
const sensorToChip = define<SystemState>({
  id: 'sensor-to-microcontroller', size: [820, 350], Scene: systemScene(sensorPlan),
  look: 'The way of one measurement: from the warmth of a room to a number, a decision and a message. Every value is worked out from the temperature you set.',
  together: 'Each part translates for the next one. Warmth becomes a voltage, the voltage becomes a number, and the number becomes a decision. Each translation can lose a little.',
  change: ['Move the temperature, and every value along the way changes with it.', 'Fewer bits mean wider steps. With 6 bits, 18 and 22 degrees give the same number.', 'Put the limit close to the temperature, and a rounding error can decide whether the fan runs.'],
  limits: 'The sensor behaves like a TMP36, and the converter is perfect. Real converters add noise and are not quite straight, so programs average several readings and correct them.',
  parameters: [{ key: 'celsius', name: 'Temperature', type: 'range', value: 24, min: -10, max: 60, step: 0.5, show: (v) => `${v.toFixed(1)} °C` }, { key: 'bits', name: 'Bits of the converter', type: 'range', value: 10, min: 6, max: 12, show: (v) => `${v} bits` }, { key: 'limit', name: 'Fan runs above', type: 'range', value: 26, min: 0, max: 50, show: (v) => `${v} °C` }],
  model: { kind: 'frames', frames: (p) => chain(p as never), pace: 2600 },
  readings: (_, p) => { const x = measureChain(p as never); return [['Voltage', `${(x.volts * 1000).toFixed(0)} mV`], ['Number', String(x.code)], ['One step', `${x.degrees.toFixed(2)} °C`], ['Read as', `${x.seen.toFixed(1)} °C`]] },
  legend: [{ tone: 'amber', mark: 'dot', text: 'Physical: heat, voltage' }, { tone: 'cyan', mark: 'dot', text: 'Digital: numbers' }],
  components: [
    { id: 'room', name: 'Room', purpose: 'What we want to know something about.', how: 'The sensor feels only the air right next to it, and its own warmth.', topic: 'sensor-integration' },
    { id: 'sensor', name: 'Temperature sensor', purpose: 'Turns warmth into a voltage.', how: 'It uses the fact that the voltage across a silicon junction changes with temperature, in a very regular way.', fails: 'Placed next to a warm chip, it measures the chip.', term: 'calibration', topic: 'sensor-integration' },
    { id: 'adc', name: 'Converter', purpose: 'Turns the voltage into a whole number.', how: 'It rounds down to the next step. The number of bits decides how fine the steps are.', term: 'resolution', topic: 'adc-dac' },
    { id: 'cpu', name: 'Program', purpose: 'Turns the number into degrees, and decides.', how: 'It multiplies, compares with the limit, and sets a pin.', fails: 'Close to the limit a fan would switch on and off all the time. Good programs use two limits, a little apart.', term: 'microcontroller', topic: 'firmware-development' },
    { id: 'radio', name: 'Radio', purpose: 'Sends the value out.', how: 'A few characters of text, wrapped and encrypted.', term: 'wifi', topic: 'esp32', security: 'Send it encrypted. Even a temperature tells strangers whether someone is at home.' },
    { id: 'fan', name: 'Fan', purpose: 'Acts on the decision.', how: 'A transistor switches it, because a pin is too weak.', term: 'actuator', topic: 'actuators' },
    { id: 'app', name: 'App', purpose: 'Shows the value to a person.', how: 'It gets text, and draws a chart from it.', topic: 'device-to-cloud' },
  ],
  steps: [
    { title: 'Warmth becomes a voltage', text: 'A computer cannot feel. The sensor translates the temperature into a voltage that follows a simple rule.', frames: [0, 1] },
    { title: 'A voltage becomes a number', text: 'The converter counts how many small steps fit into the voltage. What lies between two steps is lost.', frames: [2, 3] },
    { title: 'A number becomes a decision', text: 'The program turns the number back into degrees, compares it with a limit, and acts.', frames: [4, 5], offer: ['celsius'] },
    { title: 'And a message', text: 'The same value travels over Wi-Fi to an app.', frames: [6, 6] },
    { title: 'Too few steps', text: 'With 6 bits, each step is about 5 degrees wide. The room has 24 degrees, and the program believes 22.2. Try other settings.', set: { bits: 6 }, frames: [0, -1], offer: ['celsius', 'bits', 'limit'] },
  ],
})

const pwmDac = define<Pulses>({
  id: 'pwm-and-dac', size: [800, 400], Scene: PulseScene,
  look: 'How a chip that knows only on and off can dim a lamp. A counter, a limit, the pin, and what is left after smoothing.',
  together: 'A timer counts up again and again. The pin is on while the count is below the limit. A higher limit means longer pulses, and more on average. A lamp or a motor feels only the average.',
  change: ['Raise the duty cycle, and the pulses become wider. Their height stays 3.3 volts.', 'More smoothing turns the pulses into an almost steady voltage.', 'A DAC gives the steady voltage directly, but few pins have one.'],
  limits: 'A counter with 16 steps, so that you can see it. Real ones have 256 or more, and run hundreds or thousands of times a second. The motor simply follows the average here.',
  parameters: [{ key: 'way', name: 'Method', type: 'choice', value: 'pwm', options: [['pwm', 'PWM'], ['dac', 'DAC']] }, { key: 'duty', name: 'On for', type: 'range', value: 50, min: 0, max: 100, step: 6.25, show: (v) => `${Math.round(v)}%` }, { key: 'smooth', name: 'Smoothing', type: 'range', value: 1, min: 0, max: 5, step: 0.25, show: (v) => (v === 0 ? 'none' : `${v} periods`), when: (p) => p.way === 'pwm' }],
  model: { kind: 'clock', state: (p, t) => pulses(p.duty as number, p.way as 'pwm', p.smooth as number, t), length: 40, rate: 0.6, loop: true, step: 1 / 16, show: (t) => `count ${Math.floor((t % 1) * 16)}` },
  readings: (s) => [['Pin', s.out > 0 && s.way === 'pwm' ? '3.3 V' : `${s.out.toFixed(2)} V`], ['Average', `${s.average.toFixed(2)} V`], ['On for', `${Math.round(s.share * 100)}%`]],
  legend: [{ tone: 'violet', mark: 'line', text: 'Counter' }, { tone: 'amber', mark: 'line', text: 'Voltage at the pin' }, { tone: 'mint', mark: 'line', text: 'After smoothing' }],
  components: [
    { id: 'counter', name: 'Counter and limit', purpose: 'Decide when the pin switches.', how: 'The timer counts clock ticks. A comparator checks whether the count is below the limit.', connects: 'The program sets the limit, and the rest runs by itself.', topic: 'timers-interrupts', now: (s) => (s.way === 'pwm' ? `Count ${s.counter}, limit ${s.limit}` : 'Not used') },
    { id: 'pin', name: 'Pin', purpose: 'Gives the pulses.', how: 'It is always fully on or fully off, so its transistor hardly gets warm.', term: 'pwm', topic: 'pwm', now: (s) => `${s.out.toFixed(2)} V` },
    { id: 'average', name: 'Smoothing', purpose: 'Turns pulses into a steady voltage.', how: 'A resistor and a capacitor are enough. The inertia of a motor, or your eye, does the same.', term: 'capacitor', topic: 'capacitors-inductors', now: (s) => `${s.soft.toFixed(2)} V` },
    { id: 'led', name: 'LED', purpose: 'Looks dimmer when it is on for less of the time.', how: 'Your eye cannot follow more than about a hundred flashes a second, and sees the average. It judges brightness unevenly: half the light looks like more than half.', topic: 'pwm' },
    { id: 'motor', name: 'Motor', purpose: 'Turns at a speed that follows the average.', how: 'Its rotor is too heavy to stop and start with every pulse.', topic: 'motor-drivers' },
  ],
  steps: [
    { title: 'On for half the time', text: 'The counter runs from 0 to 15. The pin is on while the count is below 8. On average that is half of 3.3 volts.', lit: ['counter', 'pin'] },
    { title: 'Dim it', text: 'Move the limit down to a quarter. The pulses become shorter, and the LED looks darker, although it always gets the full voltage while it is on.', set: { duty: 25 }, lit: ['pin', 'led'], offer: ['duty'] },
    { title: 'Smooth it', text: 'With a resistor and a capacitor, the pulses melt into a nearly steady voltage.', set: { smooth: 4 }, lit: ['average'], offer: ['smooth', 'duty'] },
    { title: 'Without pulses', text: 'A digital-to-analog converter makes the voltage directly. It is used for sound, where pulses could be heard.', set: { way: 'dac' }, lit: ['pin', 'average'], offer: ['way', 'duty'] },
  ],
})

const interrupts = define<Reaction>({
  id: 'interrupts', size: [820, 340], Scene: ReactionScene,
  look: 'One button press, and a processor that is busy with other things. The bars show what it does over a third of a second.',
  together: 'The program goes round in a loop: read, calculate, draw. With polling it asks for the button once in every round. With an interrupt the button calls the processor, which stops what it is doing, reacts, and carries on.',
  change: ['With polling, the wait depends on when you press. At worst it is a whole round.', 'With an interrupt the answer comes at once, wherever the program is.'],
  limits: 'Times are chosen to be easy to see. A real processor reacts to an interrupt within about a microsecond, and a good handler takes only a few more.',
  parameters: [{ key: 'way', name: 'Method', type: 'choice', value: 'poll', options: [['poll', 'Ask'], ['interrupt', 'Interrupt']] }, { key: 'press', name: 'Button pressed at', type: 'range', value: 50, min: 5, max: 200, step: 5, show: (v) => `${v} ms` }],
  model: { kind: 'clock', state: (p, t) => ({ ...reaction(p.way as 'poll', p.press as number), t }), length: SPAN, rate: 70, step: 10, show: (t) => `${Math.round(t)} ms` },
  readings: (s) => [['Pressed at', `${s.press} ms`], ['Noticed at', `${Math.round(s.answered)} ms`], ['Wait', `${Math.round(s.delay)} ms`]],
  legend: [{ tone: 'violet', mark: 'fill', text: 'Ordinary work' }, { tone: 'amber', mark: 'fill', text: 'Asking for the button' }, { tone: 'mint', mark: 'fill', text: 'Reacting to it' }],
  components: [
    { id: 'button', name: 'Button', purpose: 'Something that happens at its own time.', how: 'It could also be a finished measurement, a received byte or a full timer.', topic: 'gpio' },
    { id: 'core', name: 'Core', purpose: 'Can do only one thing at a time.', how: 'For an interrupt it saves where it was, runs a short handler, and returns to exactly that place.', fails: 'A long handler blocks everything else. Do only what is urgent in it, and leave the rest to the main loop.', term: 'interrupt', topic: 'timers-interrupts' },
    { id: 'delay', name: 'Wait', purpose: 'Time from the press to the reaction.', how: 'For a lamp 100 ms may do. For a brake or a motor it may not.', topic: 'rtos', now: (s) => `${Math.round(s.delay)} ms` },
  ],
  steps: [
    { title: 'Ask in every round', text: 'The button is pressed while the program is calculating. Nobody looks until the next round begins.', lit: ['core', 'delay'] },
    { title: 'Bad timing', text: 'Pressed right after the question, it waits for nearly the whole round. If you let go before that, the press is missed altogether.', set: { press: 5 }, lit: ['delay'], offer: ['press'] },
    { title: 'Be called instead', text: 'Now the button raises an interrupt. The processor drops its work for a moment, reacts, and goes on where it stopped.', set: { way: 'interrupt' }, lit: ['core', 'button'], offer: ['way', 'press'] },
  ],
})

const letters: [string, string][] = [['A', 'A'], ['K', 'K'], ['7', '7'], ['?', '?']]
const serial = define<{ slots: Slot[]; at: number; wire: Wire; letter: string }>({
  id: 'serial-buses', size: [810, 360], Scene: SerialScene,
  look: 'One letter on its way from chip to chip, bit by bit, in three different ways. The lines show the voltage on each wire.',
  together: 'All three send bits one after another. They differ in how the receiver knows when to look, and for whom a message is meant.',
  change: ['UART needs one wire for each direction and no clock. Both sides must keep the same time.', 'SPI has a clock wire and a select wire for each chip. It is the fastest of the three.', 'I²C uses two wires for many chips. The price is an address in front of every message.'],
  limits: 'One byte in one direction, with clean edges. SPI is shown in mode 0. On a real I²C bus the lines rise slowly, because resistors pull them up.',
  parameters: [{ key: 'wire', name: 'Method', type: 'choice', value: 'uart', options: [['uart', 'UART'], ['spi', 'SPI'], ['i2c', 'I²C']] }, { key: 'letter', name: 'Letter', type: 'choice', value: 'A', options: letters }],
  model: { kind: 'frames', pace: 1100, frames: (p) => { const slots = send(p.wire as Wire, p.letter as string); return slots.map((x, at) => ({ text: x.text, lit: ['data', 'slots', ...(p.wire !== 'uart' ? ['clock'] : []), ...(x.name === 'select' || x.name === 'release' ? ['select'] : [])], state: { slots, at, wire: p.wire as Wire, letter: p.letter as string } })) } },
  readings: (s) => [['Wires shown', String(lineNames[s.wire].length)], ['Moments', String(s.slots.length)], ['Bits of the letter', '8']],
  legend: [{ tone: 'cyan', mark: 'fill', text: 'Data bit' }, { tone: 'violet', mark: 'fill', text: 'Address bit' }, { tone: 'mint', mark: 'fill', text: 'Confirmation' }, { tone: 'plain', mark: 'fill', text: 'Beginning and end' }],
  components: [
    { id: 'data', name: 'Data line', purpose: 'Carries the bits.', how: 'High means 1, low means 0.', topic: 'uart', now: (s) => `Now: ${s.slots[s.at].name}` },
    { id: 'clock', name: 'Clock line', purpose: 'Says when to look at the data line.', how: 'With a clock, the two sides need not agree on a speed. UART has none, and counts time from the start bit.', term: 'clock', topic: 'spi', now: (s) => (s.wire === 'uart' ? 'UART has no clock line' : 'Data is read when it rises') },
    { id: 'select', name: 'Select line', purpose: 'Chooses one chip.', how: 'Only SPI has it: one wire for each chip. I²C uses addresses instead.', topic: 'spi', now: (s) => (s.wire === 'spi' ? 'Low while the chip is chosen' : 'Not used here') },
    { id: 'slots', name: 'Meaning of each bit', purpose: 'Shows what a bit is for.', how: 'Not every bit is data. Start, stop, address and confirmation cost time too.', topic: 'i2c' },
  ],
  steps: [
    { title: 'UART: agree on the speed', text: 'The line falls, and eight bits follow, lowest first. The receiver counts time by itself. If the speeds differ by more than a few percent, it reads garbage.', frames: [0, -1] },
    { title: 'SPI: here is the clock', text: 'A separate wire says when each bit is ready. That allows very high speeds.', set: { wire: 'spi' }, frames: [0, -1] },
    { title: 'I²C: call by name', text: 'First the address, then the data, and after every byte a short “received”. Dozens of chips can share the two wires.', set: { wire: 'i2c' }, frames: [0, -1], offer: ['wire', 'letter'] },
  ],
})

export const visualizations: Visualization[] = [architecture, sensorToChip, pwmDac, interrupts, serial, chipModel, sensorCalibration, buildPipeline, raceCondition, rtosScheduler, canArbitration]
