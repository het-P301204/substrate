import type { Lesson } from '../../types'
import { cite } from '../../sources'
import { ask, ponder, right, simply, technically, wrong } from '../../write'

export default {
  id: 'what-is-a-microcontroller',
  intro: {
    what: 'A [[microcontroller]] is a complete small computer on a single chip. It has a processor, memory, storage for its program, and pins that can sense and control things in the real world.',
    why: 'A microwave oven does not need a keyboard, a screen full of windows or an operating system. It needs to read some buttons, keep time and switch a heater. One cheap chip can do all of that.',
    problem: 'Before microcontrollers, every machine needed its own custom circuit, and changing how it behaved meant changing the hardware. Now the behaviour is a program, and the same chip can be a thermostat or a toy.',
    where: 'In toasters, toothbrushes, car doors, thermometers, remote controls, bike lights and bank cards. A modern car has dozens.',
    engineer: 'This is where software meets the physical world. You have to think about volts, time and energy as well as code, and there is nobody else to restart the device if it gets stuck.',
  },
  simple: [
    { type: 'statement', text: 'Imagine a tiny worker sealed inside a machine, with one page of instructions and a few wires to watch and pull.' },
    'The worker’s whole life is a loop. **Look** at the wires coming in. **Decide**, using the page. **Act** on the wires going out. Then start again. If the button is pressed, turn on the motor. If it is too hot, turn off the heater. Thousands of times a second, for years, without a holiday.',
    'A laptop’s processor is more like the head chef of a large kitchen. It is far more capable, but it needs helpers all around it: memory chips, storage, cooling and a manager in the form of an operating system. The tiny worker brings a packed lunch. Everything needed is on the one chip.',
    'And when there is nothing to do, the worker **sleeps**. A sleeping microcontroller uses so little energy that a coin-sized battery can last for years.',
  ],
  fundamentals: [
    { type: 'concepts', items: [
      { name: 'Pin', body: 'A metal contact on the chip. Software can make it high or low, or ask whether something outside has done so.', term: 'gpio' },
      { name: 'Flash', body: 'Where the program lives. It stays there without power, so the chip starts working the moment it is switched on.', term: 'flash' },
      { name: 'RAM', body: 'The working space, usually a few kilobytes. That is a million times less than a phone has.', term: 'ram' },
      { name: 'Peripheral', body: 'A helper circuit on the chip that does one job alone, such as timing, measuring a voltage or sending messages.', term: 'peripheral' },
      { name: 'Interrupt', body: 'A tap on the shoulder. The processor stops what it is doing, deals with the event, and goes back.', term: 'interrupt' },
      { name: 'Firmware', body: 'The program inside a device like this. It is firmer than software because it is rarely changed.', term: 'firmware' },
    ] },
    'To get a feeling for the size, take the chip on a classic Arduino Uno board, the ATmega328P. It has 32 kilobytes of flash, 2 kilobytes of RAM, and runs at up to 20 megahertz. A single photo from your phone is around a hundred times larger than all of its storage. Yet it runs countless machines perfectly well.',
  ],
  inside: [
    'Follow a press of a button on a bicycle light, from finger to light.',
    { type: 'walk', title: 'A button press', diagram: {
      label: 'A button on an input pin raises an interrupt. The processor runs code from flash with data in RAM, sets a timer, and the timer drives an output pin and an LED.',
      nodes: { button: ['Button', 0, 0, 'machines'], input: ['Input pin', 1, 0, 'matter'], irq: ['Interrupt controller', 2, 0, 'code'], cpu: ['Processor', 2, 1, 'logic'], flash: ['Flash, the program', 1, 1, 'connection'], ram: ['RAM', 3, 1, 'connection'], timer: ['Timer', 2, 2, 'code'], output: ['Output pin', 1, 2, 'matter'], led: ['LED', 0, 2, 'machines'] },
      links: ['button>input: a voltage', 'input>irq: it changed', 'irq>cpu: wake up', 'flash>cpu: code', 'cpu<>ram', 'cpu>timer: 40% on', 'timer>output: pulses', 'output>led'],
    }, steps: [
      { title: 'Asleep', body: 'The light is off, and the processor’s clock is stopped. Only a tiny circuit is awake, watching the button’s pin.', technical: 'In a deep sleep mode, main clocks and most of the chip are off. RAM keeps its contents. The current is measured in microamps or less.', at: ['input', 'irq'] },
      { title: 'A change on a pin', body: 'Your finger joins two contacts, and the voltage on the pin changes.', technical: 'A pull-up resistor holds the pin high, and the button connects it to ground. The contacts bounce for a few milliseconds, so the firmware ignores further changes for a short time.', at: ['button', 'input'] },
      { title: 'Wake up', body: 'The change raises an [[interrupt]]. The clock starts, and the processor jumps to the piece of code written for this event.', technical: 'The interrupt controller supplies the address of the handler from a table, and the hardware saves the state to return to. This takes on the order of microseconds from light sleep.', at: ['irq', 'cpu'] },
      { title: 'Decide', body: 'The code asks: what mode were we in? It was off, so go to dim. The new mode is kept in RAM.', at: ['cpu', 'flash', 'ram'] },
      { title: 'Delegate', body: 'To dim the light, it has to be switched on and off quickly. The processor does not do that itself. It gives a timer the numbers and lets it get on with it.', technical: 'This is [[pwm|pulse-width modulation]]. The timer counts, compares and flips the pin in hardware, with perfect timing and no instructions at all.', at: ['cpu', 'timer', 'output', 'led'] },
      { title: 'Back to sleep', body: 'The work took a few thousandths of a second. The timer carries on by itself while the processor sleeps.', at: ['timer', 'output', 'led'] },
    ] },
    'This pattern of sleeping, waking for an event, handing work to a helper and sleeping again is the heart of good embedded design.',
  ],
  deep: [
    ...simply(
      'What is the program like? Most have two parts. A **setup** part runs once, when the power comes on. Then a **loop** runs for ever. There is no “exit”, because there is nowhere to go.',
      'What if the program gets stuck? A laptop has you to restart it. A machine in a field has nobody. So the chip includes a [[watchdog]]: a timer that must be reset regularly. If the program stops doing that, the watchdog assumes the worst and restarts the chip.',
      { type: 'expand', title: 'Is an Arduino a microcontroller?', text: 'An Arduino is a circuit board with a microcontroller on it, plus a USB connection, a voltage regulator and handy sockets. It also gives you friendly software to write programs with. In a finished product you would keep the chip and leave out the rest.' },
    ),
    ...technically(
      'Software controls hardware through **memory-mapped registers**: certain addresses are not memory at all, but switches and gauges inside a peripheral. This is what sits beneath a friendly call such as `digitalWrite`:',
      { type: 'code', language: 'c', title: 'Blinking a light on an ATmega328P', code: '#define F_CPU 16000000UL      // clock of the board, in Hz\n#include <avr/io.h>\n#include <util/delay.h>\n\nint main(void) {\n    DDRB |= (1 << PB5);       // pin PB5 is an output\n    while (1) {\n        PORTB ^= (1 << PB5);  // flip it\n        _delay_ms(500);\n    }\n}', notes: [
        { line: 1, text: 'The delay function needs to know the clock. Without this line it assumes 1 MHz, and the light blinks sixteen times too fast.' },
        { line: 6, text: 'DDRB is the data direction register for port B. Setting bit 5 makes that pin an output. No function call, just a write to a special address.' },
        { line: 7, text: 'Firmware never returns from main. There is no operating system to return to.' },
        { line: 8, text: 'PORTB holds the output levels. XOR with a single bit flips one pin and leaves the other seven alone.' },
        { line: 9, text: 'This wait burns energy by counting. A battery-powered product would sleep and let a timer wake it.' },
      ] },
      'Battery life is set by the **average** current. For a device that wakes for t seconds in every T:',
      { type: 'formula', tex: 'I_{avg} = I_{on}\\frac{t}{T} + I_{sleep}\\left(1 - \\frac{t}{T}\\right)', inputs: [
        { symbol: 'I_on', name: 'current while awake', unit: 'A', min: 0.001, max: 0.3, value: 0.08, log: true },
        { symbol: 't', name: 'time awake, each cycle', unit: 's', min: 0.001, max: 10, value: 0.5, log: true },
        { symbol: 'T', name: 'time between wake-ups', unit: 's', min: 10, max: 86400, value: 600, log: true },
        { symbol: 'I_sleep', name: 'current asleep', unit: 'A', min: 1e-7, max: 1e-3, value: 1e-5, log: true },
      ], result: { symbol: 'I_avg', name: 'average current', unit: 'A', of: (v) => v.I_on * Math.min(1, v.t / v.T) + v.I_sleep * (1 - Math.min(1, v.t / v.T)) }, say: (v, i) => { const days = 2.4 / i / 24; return `Two AA cells hold about 2,400 mAh, so this device could run for roughly ${days > 730 ? `${(days / 365).toFixed(0)} years, though the cells would age first` : days > 2 ? `${Math.round(days)} days` : `${Math.round(days * 24)} hours`}. ${v.I_sleep > v.I_on * (v.t / v.T) ? 'Most of the energy goes on sleeping, so improve the sleep current.' : 'Most of the energy goes on being awake, so be quicker or wake less often.'}`; } },
      'The defaults resemble an ESP32 that wakes every ten minutes to send a reading. Its datasheet gives about 10 µA in deep sleep and 180 to 240 mA while transmitting over Wi-Fi.',
      'Timing is the other discipline. A **real-time** system is not a fast one but a predictable one. An airbag controller must answer within its deadline every time. That is why critical work is done in hardware or in short interrupt handlers, and why larger firmware uses a small real-time operating system to give each task a priority.',
    ),
    { type: 'compare', id: 'mpu-mcu' },
  ],
  world: [
    { type: 'examples', items: [
      { title: 'Smartwatch', body: 'Many watches have a powerful processor for apps and a microcontroller beside it that counts steps and watches for a raised wrist while the big one sleeps.', to: '/how-things-work/smartwatch' },
      { title: 'Smart bulb', body: 'One chip holds the microcontroller and the radio. It listens for commands and pulses the LEDs.', to: '/how-things-work/smart-bulb' },
      { title: 'Laptop', body: 'A microcontroller handles the keyboard, fans and battery. It is awake even when the laptop looks switched off.', to: '/how-things-work/laptop' },
      { title: 'Industrial equipment', body: 'Motor drives, valves and meters each contain one, exchanging short messages over a shared cable with a central controller.' },
    ] },
  ],
  parts: [
    { type: 'explorer', diagram: {
      label: 'Inside a microcontroller: processor, flash, RAM, timers, converter, serial ports and pins around an internal bus.',
      nodes: { cpu: ['Processor core', 0, 0, 'logic'], flash: ['Flash', 1, 0, 'connection'], ram: ['RAM', 2, 0, 'connection'], bus: ['Internal bus', 1, 1, 'code'], timers: ['Timers', 0, 1, 'code'], adc: ['ADC', 2, 1, 'matter'], serial: ['Serial ports', 0, 2, 'connection'], gpio: ['Pins', 1, 2, 'matter'], clock: ['Clock and reset', 2, 2, 'matter'] },
      links: ['cpu<>bus', 'flash>bus', 'ram<>bus', 'timers<>bus', 'adc>bus', 'bus<>serial', 'bus<>gpio', 'clock>bus'],
      frames: [{ name: 'One chip', from: [0, 0], to: [2, 2] }],
    }, components: [
      { id: 'cpu', name: 'Processor core', purpose: 'Runs the program.', how: 'A small, simple processor. It follows one instruction after another, and usually does not guess ahead.', technical: 'Often an 8-bit AVR or a 32-bit Arm Cortex-M. The RP2040 has two Cortex-M0+ cores. Short pipelines and no large caches make the timing predictable.', inputs: 'Instructions and interrupts', outputs: 'Reads and writes to everything else', connects: 'The internal bus', common: 'From 1 to 600 MHz', topic: 'cpu-architecture' },
      { id: 'flash', name: 'Flash', purpose: 'Keeps the program.', how: 'Holds the firmware without power. It can be rewritten, but only in blocks and a limited number of times.', technical: 'Code usually runs directly from flash, through a small buffer or cache, because flash is slower than the core. A few chips, such as the RP2040, keep their flash in a separate package beside them.', inputs: 'New firmware, now and then', outputs: 'Instructions', connects: 'The bus', common: '32 KB to 2 MB', topic: 'ram-rom' },
      { id: 'ram', name: 'RAM', purpose: 'Holds what is changing.', how: 'Variables, buffers and the place to return to after each function. There is so little that programmers count bytes.', inputs: 'Values to keep', outputs: 'Values to use', connects: 'The bus', common: '2 KB to 512 KB of SRAM', topic: 'ram-rom' },
      { id: 'bus', name: 'Internal bus', purpose: 'Joins it all together.', how: 'A shared road inside the chip. Every part has its own range of addresses.', inputs: 'Addresses and data', outputs: 'The same, delivered to the right part', connects: 'Everything', common: 'A fast bus for memory and a slower one for peripherals', topic: 'bus-architecture' },
      { id: 'timers', name: 'Timers', purpose: 'Keep time without help.', how: 'Counters that tick by themselves. They can wake the processor, measure how long something took, or pulse a pin.', technical: 'Compare registers produce [[pwm|PWM]], and capture registers record the exact moment of an edge.', inputs: 'Clock ticks, or edges on a pin', outputs: 'Interrupts and pulses', connects: 'The bus and certain pins', common: 'Three to fourteen on one chip', topic: 'timers-interrupts' },
      { id: 'adc', name: 'Analog-to-digital converter', purpose: 'Measures voltages.', how: 'Turns the voltage on a pin into a number the program can use.', technical: 'Usually successive approximation, with 10 to 12 bits. The ATmega328P has 10 bits, and the RP2040 has 12.', inputs: 'A voltage between zero and a reference', outputs: 'A number', connects: 'Analog pins and the bus', common: '10 to 12 bits', topic: 'adc-dac' },
      { id: 'serial', name: 'Serial ports', purpose: 'Talk to other chips.', how: 'Send bits one after another over a few wires, at an agreed speed.', technical: 'UART for simple links, [[i2c]] for several slow devices on two wires, [[spi]] for speed.', inputs: 'Bytes', outputs: 'The same bytes on a wire', connects: 'Sensors, displays, radios', common: 'UART, I²C, SPI, CAN, USB', topic: 'uart' },
      { id: 'gpio', name: 'Pins', purpose: 'Reach the outside world.', how: 'Each can be an input or an output, chosen by software. A pin can drive an LED, but not a motor.', technical: 'Typically up to a few tens of milliamps each, with a lower limit for the whole chip. Larger loads need a [[transistor]].', inputs: 'Voltages from outside, or commands from software', outputs: 'Voltages, or a 0 or 1', connects: 'Buttons, lights, other chips', common: 'From 6 to over 100', topic: 'gpio' },
      { id: 'clock', name: 'Clock and reset', purpose: 'Start it properly and set the pace.', how: 'An oscillator gives the beat. A reset circuit holds the chip still until the supply is steady.', technical: 'Brown-out detection resets the chip when the supply sags, and the watchdog resets it when the software stops responding.', inputs: 'Power, and sometimes a crystal', outputs: 'A beat, and a clean start', connects: 'The whole chip', common: 'Built-in oscillator, or an external crystal for accuracy', topic: 'clock-signals' },
    ] },
  ],
  system: [
    'A microcontroller rarely works alone. Here is a plant monitor that waters itself and tells you about it.',
    { type: 'walk', title: 'From dry soil to your phone', diagram: {
      label: 'A soil sensor feeds a microcontroller, which switches a pump through a transistor and sends messages by Wi-Fi to a server and a phone.',
      nodes: { sensor: ['Soil sensor', 0, 0, 'matter'], mcu: ['Microcontroller', 1, 0, 'code'], transistor: ['Transistor', 1, 1, 'matter'], pump: ['Pump', 0, 1, 'machines'], wifi: ['Wi-Fi radio', 2, 0, 'connection'], server: ['Server', 2, 1, 'connection'], phone: ['Phone', 2, 2, 'machines'] },
      links: ['sensor>mcu: a voltage', 'mcu>transistor: 3.3 V', 'transistor>pump: 0.5 A', 'mcu<>wifi: message', 'wifi<>server: encrypted', 'server<>phone'],
    }, steps: [
      { title: 'Sense', body: 'Wet soil and dry soil give different voltages. The microcontroller’s converter turns that into a number.', at: ['sensor', 'mcu'] },
      { title: 'Decide', body: 'The firmware compares the number with a limit. Too dry. It also checks that it has not watered in the last hour, in case the sensor is wrong.', at: ['mcu'] },
      { title: 'Act', body: 'A pin goes high. It is too weak for a pump, so a transistor passes on the order with more muscle.', at: ['mcu', 'transistor', 'pump'] },
      { title: 'Report', body: 'The radio wakes, joins the Wi-Fi network and sends a few bytes. It is the hungriest part, so it is on for only a moment.', at: ['mcu', 'wifi', 'server'] },
      { title: 'Tell you', body: 'The server stores the reading and passes a message to your phone, wherever you are.', at: ['server', 'phone'] },
    ] },
  ],
  security: [
    'A small device can do real harm if it is taken over, because it controls real things. It may also stay in use for twenty years.',
    { type: 'concepts', items: [
      { name: 'Open debug port', body: 'The connection used to load firmware at the factory can also be used to read or replace it. Products should lock it before they ship.' },
      { name: 'Unchecked updates', body: 'If a device accepts any firmware, it will accept bad firmware. The chip should check a signature first. This is called [[secure-boot]].' },
      { name: 'Shared passwords', body: 'One password for every unit means that one leak opens them all. Each device needs its own key, stored where the program cannot simply print it.' },
      { name: 'Trusting inputs', body: 'Sensors break and wires come loose. Good firmware checks that a reading is possible before it acts on it, and picks a safe state when in doubt.' },
    ] },
    ...technically('National guidance for makers of connected products, such as the NIST IR 8259 series, asks for this at design time: unique identity, protected configuration, a secure update path, and a stated support period.'),
  ],
  takeaways: [
    'A microcontroller is a whole computer on one chip: processor, memory, program storage and pins.',
    'It usually runs one program for ever, in a loop of sensing, deciding and acting.',
    'Peripherals do routine work, such as timing and measuring, so that the processor can sleep.',
    'Battery life depends on the average current, and mostly on how well the device sleeps.',
    'A microprocessor is stronger but needs other chips around it. Choose by the job, not by the power.',
  ],
  check: { questions: [
    ask('difference', 'choice', 'What is the main difference between a microcontroller and a microprocessor?',
      wrong('A microcontroller has no processor', 'It has one. It also has everything around it.'),
      right('A microcontroller has its memory and peripherals on the same chip', 'A microprocessor relies on separate chips for main memory and storage.'),
      wrong('A microcontroller is always slower', 'Usually, but that is a result of its job, not what defines it. Some run faster than old desktop processors.')),
    ask('interrupt', 'choice', 'Why use an interrupt for a button instead of checking the pin again and again?',
      right('The processor can sleep until something happens', 'It saves energy, and a brief press will not be missed while the program is busy elsewhere.'),
      wrong('Checking a pin wears it out', 'Reading a pin does no harm. It only wastes time and energy.'),
      wrong('Buttons only work with interrupts', 'Checking in a loop works too. It is just less efficient.')),
    ask('battery', 'scenario', 'A sensor sleeps at 10 µA and wakes once an hour for a fifth of a second at 100 mA. Which change helps battery life most?',
      wrong('A faster processor', 'It is awake for so little time that there is hardly anything to save there.'),
      right('A lower sleep current', 'Averaged over the hour, being awake costs about 5.6 µA and sleeping costs 10 µA. Sleep is the larger part.'),
      wrong('Sending half as often', 'That saves about 2.8 µA. Halving the sleep current saves 5 µA.')),
    ponder('loop', 'concept', 'Why does firmware never finish?', 'There is nothing to go back to. On a laptop, a program ends and the operating system carries on. A microcontroller often has no operating system, and its device must respond for as long as it has power. If the program ended, the processor would run into whatever comes next in memory.'),
    ponder('find', 'practice', 'Find three things at home that probably contain a microcontroller. For each, name one input and one output.', 'For example: a kettle with a digital display (temperature sensor, heater), a remote control (buttons, infrared LED), an electric toothbrush (button, motor), or a thermostat (temperature, switch for the boiler). If it has a button that does different things at different times, there is almost certainly one inside.'),
  ] },
  related: [
    { label: 'IoT sensor', to: '/how-things-work/iot-sensor', why: 'A whole device built around one sleeping chip.' },
    { label: 'GPIO', to: '/explore/embedded/gpio', why: 'What a pin can do, and what it cannot.' },
  ],
  references: [
    cite('atmega328', 'Memory sizes, clock speed and converter of the ATmega328P.'),
    cite('rp2040', 'The two cores, memory and converter of a newer microcontroller.'),
    cite('esp32', 'Current used in deep sleep and while transmitting.'),
    cite('nistIot', 'What makers of connected devices are advised to build in.'),
  ],
} satisfies Lesson
