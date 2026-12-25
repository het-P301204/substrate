import type { Lesson } from '../../types'
import { cite } from '../../sources'
import { ask, ponder, right, simply, technically, wrong } from '../../write'

export default {
  id: 'gpio-pins',
  intro: {
    what: 'A [[gpio]] pin is a metal leg of a chip that your program can control. As an output, it can be switched between the supply voltage and ground. As an input, it tells the program whether the voltage outside is high or low.',
    why: 'Software lives in numbers, and the world lives in voltages. A pin is the door between them. It is the simplest peripheral of all, and nearly every project begins with one.',
    problem: 'A pin that is connected to nothing does not read as 0. It reads as whatever happens to be in the air: your hand, the mains cable, the pin beside it. Beginners lose hours to this. So do professionals, once.',
    where: 'Every button, every indicator light, every relay and every “ready” signal between two chips ends at such a pin. A microwave has a dozen in use, and a car hundreds.',
    engineer: 'Pins are where designs get damaged. Too much voltage or too much current destroys a chip in a moment. Knowing the limits, and three or four standard circuits, prevents nearly all of it.',
  },
  simple: [
    { type: 'statement', text: 'Think of a door with a very light handle. If nobody holds it, every draught moves it.' },
    'A pin that listens is extremely sensitive. It needs almost no current to decide between high and low. That is useful, because it does not disturb what it measures. But it also means that an open wire, with nothing at its end, flutters. The program sees 0, 1, 1, 0, although nobody pressed anything. We say that the pin is **floating**.',
    'The cure is a gentle spring. A resistor connects the pin to the supply voltage. With nobody at the door, the spring holds it in one place, and the pin reads **high**. When you press a button that connects the pin to ground, your hand is much stronger than the spring, and the pin reads **low**. That resistor is called a [[pull-up]].',
    'It may feel upside down: pressed is 0, and not pressed is 1. You get used to it within a day. Most buttons in the world are wired like this.',
    'A pin that speaks is a small switch. It can give a little current, enough for an indicator light. It cannot run a motor. For that it gives the order to a [[transistor]], which does the heavy work.',
  ],
  fundamentals: [
    { type: 'concepts', items: [
      { name: 'High and low', body: 'The two answers a pin can give. High is near the supply voltage, low is near ground. In between lies a zone where the answer is not guaranteed.' },
      { name: 'Input', body: 'The pin only listens. It takes almost no current.' },
      { name: 'Output', body: 'The pin drives the wire, high or low, whatever anybody else wants.' },
      { name: 'Floating', body: 'An input with nothing that decides its voltage. Its reading means nothing.' },
      { name: 'Pull-up and pull-down', body: 'A resistor that decides the voltage while nobody else does. Up holds it high, down holds it low. Most chips have weak ones inside that you can switch on.', term: 'pull-up' },
      { name: 'Bounce', body: 'The contacts of a button spring open and shut for a few milliseconds before they rest. One press can look like ten.', term: 'debounce' },
    ] },
    'With an Arduino, three lines are enough. Switch on the pull-up inside the chip, connect the button between the pin and ground, and read.',
    { type: 'code', language: 'cpp', title: 'A button and a light', code: `void setup() {
  pinMode(2, INPUT_PULLUP);      // button to ground
  pinMode(13, OUTPUT);           // LED on the board
}

void loop() {
  bool pressed = digitalRead(2) == LOW;
  digitalWrite(13, pressed ? HIGH : LOW);
}`, notes: [
      { line: 2, text: 'INPUT_PULLUP makes pin 2 an input and switches on the resistor inside the chip. No extra part is needed.' },
      { line: 3, text: 'OUTPUT lets the pin drive the light.' },
      { line: 7, text: 'Pressed means LOW, because the button connects the pin to ground.' },
      { line: 8, text: 'The question mark chooses: HIGH if pressed, otherwise LOW.' },
    ] },
  ],
  inside: [
    'What is behind one pin? More than you would expect. Follow a button press through it.',
    { type: 'walk', title: 'One press, from finger to program', diagram: {
      label: 'A button pulls a pad to ground against a pull-up resistor. Protection diodes guard the pad. An input buffer turns the voltage into a bit in a register, which the program reads, and which can raise an interrupt. An output driver can drive the same pad.',
      nodes: { button: ['Button', 0, 0, 'machines'], pad: ['Pad', 1, 0, 'matter'], pull: ['Pull-up resistor', 1, 1, 'matter'], diodes: ['Protection diodes', 0, 1, 'matter'], buffer: ['Input buffer', 2, 0, 'logic'], register: ['Input register', 3, 0, 'code'], irq: ['Edge detector', 3, 1, 'code'], driver: ['Output driver', 2, 1, 'logic'] },
      links: ['button>pad: to ground', 'pull>pad: holds it high', 'diodes>pad', 'pad>buffer: a voltage', 'buffer>register: 0 or 1', 'register>irq', 'driver>pad'],
    }, steps: [
      { title: 'At rest', body: 'Nobody presses. The pull-up holds the pad at the supply voltage. The program would read 1.', technical: 'Inside the ATmega328P this resistor is between 20 and 50 kΩ. In the STM32F411 it is 30 to 50 kΩ, typically 40. Such wide ranges are normal: it is a weak helper, not a precision part.', at: ['pad', 'pull'] },
      { title: 'The press', body: 'The button connects the pad to ground. A tiny current flows through the pull-up, and the voltage falls to nearly zero.', technical: 'With 5 V and 35 kΩ that is about 0.14 mA. It flows only while the button is held, which matters for a battery device with a switch that stays closed.', at: ['button', 'pad', 'pull'] },
      { title: 'Voltage becomes a bit', body: 'The input buffer compares the voltage with two limits. Clearly low, so it reports 0.', technical: 'The buffer has hysteresis: the level that counts as rising is higher than the level that counts as falling. A slow or noisy signal therefore does not flicker between the two.', at: ['pad', 'buffer', 'register'] },
      { title: 'The bounce', body: 'The metal contacts spring apart and touch again several times. The bit changes with every bounce.', technical: 'The bouncing usually lasts from under one to some ten milliseconds, depending on the switch. The processor is fast enough to see each one.', at: ['button', 'buffer', 'register'] },
      { title: 'Somebody notices', body: 'Either the program reads the register again and again, or the edge detector raises an [[interrupt]] at the first change.', technical: 'Pins can usually report a rising edge, a falling edge or both, and often a level. In deep sleep only some pins can still wake the chip.', at: ['register', 'irq'] },
      { title: 'The other direction', body: 'If the pin is set as an output, the driver connects the pad to the supply or to ground by itself.', technical: 'Two transistors do this. Never connect two outputs that may disagree: one pulls up, the other pulls down, and the current between them is limited only by the transistors.', at: ['driver', 'pad'] },
    ] },
  ],
  deep: [
    ...simply(
      '**What about the bounce?** The program has to be patient. It accepts a new state only if it has stayed the same for a moment, say 20 milliseconds. You cannot feel such a short delay, and the contacts have come to rest by then.',
      '**What about voltage?** A chip has a supply voltage, often 3.3 volts. Its pins must not see much more than that. If a 5 volt sensor talks to a 3.3 volt chip, two resistors that divide the voltage, or a small level-shifter chip, must sit in between.',
      '**What about current?** One pin can feed one indicator light, through a resistor. It cannot feed a motor, a relay or a strip of lights. If you try, the pin gets hot and dies, and sometimes the whole chip goes with it.',
      { type: 'expand', title: 'Why is there a resistor in front of an LED?', text: 'An LED does not limit its own current. Without a resistor it takes whatever the pin can give, and both suffer. With 5 volts, a red LED that needs about 2 volts and a 330 ohm resistor, roughly 9 milliamps flow. That is bright and safe.' },
    ),
    ...technically(
      'The levels that count as high and low belong to the datasheet of each chip. On the ESP32, high begins at 75% of the supply and low ends at 25%. On the STM32F411, a high level is guaranteed from 70%. On the ATmega328P it is 60%, which is 3.0 V at a 5 V supply. A 3.3 V output into such an input therefore works, but with little margin.',
      { type: 'concepts', items: [
        { name: 'Push-pull', body: 'The normal output. One transistor pulls up, another pulls down.' },
        { name: 'Open drain', body: 'The pin can only pull down or let go. A resistor pulls up. Several chips can share such a line without fighting, which is what [[i2c]] and shared alarm lines rely on.' },
        { name: 'High impedance', body: 'Neither transistor conducts. This is what an input is, and what every pin is during reset.' },
        { name: 'Alternate function', body: 'The pin is handed over to a peripheral such as a timer or a serial port.' },
        { name: 'Analog', body: 'The digital buffer is switched off, and the converter sees the raw voltage.' },
      ] },
      'How strong should a pull-up be? A small resistor holds the line firmly but wastes current whenever the line is low. A large one saves current but lets noise win.',
      { type: 'formula', tex: 'I = \\frac{V}{R}', inputs: [
        { symbol: 'V', name: 'supply voltage', unit: 'V', min: 1.8, max: 5, value: 3.3, step: 0.1 },
        { symbol: 'R', name: 'pull-up resistor', unit: 'Ω', min: 1000, max: 1e6, value: 45000, log: true },
      ], result: { symbol: 'I', name: 'current while the line is held low', unit: 'A', of: (v) => v.V / v.R }, say: (v, i) => i > 1e-3 ? 'Strong, and good for a fast bus or a long cable. In a battery device, avoid it on a switch that stays closed.' : i > 3e-5 ? 'A usual choice for a button on the same board.' : `Very weak. An input leakage of 1 µA through this resistor already shifts the voltage by ${(v.R * 1e-6).toFixed(2)} V, and touch or radio noise may flip the reading.` },
      'Here is debouncing without waiting. The function is called every millisecond and gives an answer at once, so the rest of the program keeps running.',
      { type: 'code', language: 'c', title: 'A button that counts once', code: `#include <stdbool.h>
#include <stdint.h>

#define STABLE_MS 20

/* Call once every millisecond. True once for each press. */
bool button_pressed(bool raw_low)
{
    static bool state = false;     /* the state we believe */
    static uint8_t same = 0;       /* how long it disagreed */

    if (raw_low == state) { same = 0; return false; }
    if (++same < STABLE_MS) return false;

    state = raw_low;
    same = 0;
    return state;
}`, notes: [
        { line: 9, text: 'static keeps the value between calls. This is the state after debouncing.' },
        { line: 12, text: 'The pin agrees with what we believe, so the counter starts again. Every bounce ends up here.' },
        { line: 13, text: 'The pin says something new, but not for long enough yet.' },
        { line: 15, text: 'It has been stable for 20 milliseconds. Now we believe it.' },
        { line: 17, text: 'True only when the new state is “pressed”. Releasing the button returns false.' },
      ] },
      'Current has three limits, and people tend to check only the first. **Per pin:** 40 mA is the absolute maximum on the ATmega328P and 25 mA on the STM32F411. These are limits of survival, not working values. **For the whole chip:** 200 mA through the supply pins of the ATmega328P, and 120 mA for all pins of the STM32F411 together. **Voltage under load:** the harder a pin works, the further its high level sinks. On the RP2040 you choose the drive strength yourself, from 2 to 12 mA.',
      'Voltage is stricter still. Most pins have protection diodes to both supplies, and they start to conduct a few tenths of a volt outside. Some pins are built to accept 5 V on a 3.3 V chip. The STM32F411 has up to 77 of them, and the datasheet marks each one. If a pin is not marked, assume that it is not.',
    ),
  ],
  world: [
    { type: 'examples', items: [
      { title: 'Smart lock', body: 'A contact in the frame reports whether the door is shut. The input has a pull-up, so that a cut wire reads as “open” and raises the alarm.', to: '/how-things-work/smart-lock' },
      { title: 'Smart plug', body: 'One pin switches a relay through a transistor, one reads the button and one drives the light.', to: '/how-things-work/smart-plug' },
      { title: 'Laptop keyboard', body: 'Over eighty keys share about two dozen pins. The controller pulls one row low at a time and reads all the columns.', to: '/how-things-work/laptop' },
      { title: 'Robot', body: 'Bump switches at the front stop the motors at once, through an interrupt. That must not depend on what the program is doing.', to: '/how-things-work/mobile-robot' },
    ] },
    'Try it without breaking anything: in the lab, build a button without a pull-up first and watch the reading wander.',
  ],
  parts: [
    { type: 'explorer', diagram: {
      label: 'The parts of one pin: pad, protection diodes, pull resistors, input buffer, output driver, mode register, data registers and edge detector.',
      nodes: { pad: ['Pad', 0, 1, 'matter'], diodes: ['Protection diodes', 0, 0, 'matter'], pull: ['Pull resistors', 1, 0, 'matter'], buffer: ['Input buffer', 1, 1, 'logic'], driver: ['Output driver', 1, 2, 'logic'], mode: ['Mode register', 2, 0, 'code'], data: ['Data registers', 2, 1, 'code'], edge: ['Edge detector', 2, 2, 'code'] },
      links: ['diodes>pad', 'pull>pad', 'pad>buffer', 'driver>pad', 'mode>pull', 'buffer>data', 'data>driver', 'data>edge'],
      frames: [{ name: 'Inside the chip', from: [1, 0], to: [2, 2] }],
    }, components: [
      { id: 'pad', name: 'Pad', purpose: 'The metal contact where the outside begins.', how: 'A wire thinner than a hair joins it to the leg of the package.', inputs: 'Any voltage you connect', outputs: 'The same voltage, inside', connects: 'Your circuit', common: 'About 5 pF of capacitance', topic: 'gpio' },
      { id: 'diodes', name: 'Protection diodes', purpose: 'Catch short sparks of static electricity.', how: 'They lead a voltage above the supply, or below ground, away from the delicate gate.', technical: 'They are meant for nanoseconds, not for steady current. A signal on a chip without power can even feed the whole chip through them, with strange results.', inputs: 'Overvoltage', outputs: 'Current into the supply rail or ground', connects: 'Pad and both supplies', topic: 'circuit-protection' },
      { id: 'pull', name: 'Pull resistors', purpose: 'Give an unconnected input a definite level.', how: 'Weak resistors that the program can switch on, upwards or downwards.', technical: 'Some chips only have pull-ups, such as the ATmega328P. On the ESP32, the input-only pins have none at all, so they need an external one.', inputs: 'A bit in a register', outputs: 'A gentle pull', connects: 'Supply or ground', common: '20 to 50 kΩ', topic: 'resistors-potentiometers' },
      { id: 'buffer', name: 'Input buffer', purpose: 'Decides between 0 and 1.', how: 'It compares the voltage with its limits and ignores small wobbles.', inputs: 'The voltage of the pad', outputs: 'One bit', connects: 'Input register, peripherals', topic: 'logic-gates' },
      { id: 'driver', name: 'Output driver', purpose: 'Pulls the pad to the supply or to ground.', how: 'Two transistors, of which only one conducts at a time.', technical: 'In open-drain mode the upper one is never used. The edge speed can often be set: slower edges cause less radio noise.', inputs: 'A bit in the output register', outputs: 'Up to some milliamps', connects: 'Supply, ground, pad', common: '2 to 25 mA', topic: 'diodes-transistors' },
      { id: 'mode', name: 'Mode register', purpose: 'Chooses what the pin is.', how: 'A few bits select input, output, a peripheral or analog.', technical: 'After reset, nearly all pins are inputs. Your circuit must be safe in that state, before any program runs.', inputs: 'A write from the program', outputs: 'Settings for all other parts', connects: 'The internal bus', topic: 'embedded-c' },
      { id: 'data', name: 'Data registers', purpose: 'Hold what is read and what is sent.', how: 'One bit for each pin. The program reads one register and writes another.', inputs: 'Bits', outputs: 'Bits', connects: 'The internal bus', topic: 'flip-flops-registers' },
      { id: 'edge', name: 'Edge detector', purpose: 'Calls the processor when something changes.', how: 'It compares the pin with its state a moment ago.', inputs: 'The input bit', outputs: 'An interrupt request', connects: 'Interrupt controller', topic: 'timers-interrupts' },
    ] },
  ],
  system: [
    'When you connect something to a pin, go through four questions, always in the same order. They take a minute and save the board.',
    { type: 'concepts', items: [
      { name: '1. Voltage', body: 'Can the voltage ever exceed the supply of the chip, or fall below ground? If so, divide it, shift it or clamp it.' },
      { name: '2. Current', body: 'How much does the load take? Above a few milliamps, use a transistor.' },
      { name: '3. Rest', body: 'What is the level when the cable is pulled out, or while the chip is starting? Choose the resistor so that this state is safe.' },
      { name: '4. Coils and cables', body: 'A motor or relay needs a diode against its voltage kick. A cable that leaves the case needs protection against static.' },
    ] },
    ...technically('Shifting levels: two resistors are enough from 5 V to 3.3 V for slow signals in one direction. For I²C, where both ends talk, a small MOSFET with two pull-ups does it. For fast signals use a level-shifter chip, because the resistors and the pin capacitance together round off the edges.'),
    ...simply('If you are unsure whether two boards may be connected directly, look for the supply voltage on both. If the numbers are equal, a direct wire is usually fine. If they differ, put a level shifter in between.'),
  ],
  security: [
    'Pins are also the way in for people with a screwdriver. A device that trusts every pin can be fooled with a piece of wire.',
    { type: 'concepts', items: [
      { name: 'A cut wire must not mean “all well”', body: 'Wire alarm contacts so that a broken cable reads the same as an open door.' },
      { name: 'Strapping pins', body: 'Some chips read certain pins at reset to choose how they start. The ESP32 has five of them. Whoever can hold one down may get into the loading mode, so protect or disable that path.' },
      { name: 'Safe before the program runs', body: 'During reset, a pin floats. If it drives a lock or a heater, a resistor must keep that output off until the firmware takes over.' },
      { name: 'Forgotten test pins', body: 'An input that starts a hidden service mode will be found. Remove it from the firmware before you ship.' },
    ] },
  ],
  takeaways: [
    'An input that is connected to nothing floats. Its reading means nothing until a resistor decides.',
    'With a pull-up and a button to ground, pressed reads as 0.',
    'Buttons bounce for milliseconds. Accept a change only after it has been stable for a while.',
    'Check voltage first, then the current of the pin, then the current of the whole chip.',
    'Design for the moment before the program starts: every pin is then an input.',
  ],
  check: { questions: [
    ask('float', 'choice', 'A button connects a pin to ground. There is no pull-up. What does the program read while nobody presses?',
      wrong('Always 1', 'Nothing connects the pin to the supply, so nothing holds it at 1.'),
      wrong('Always 0', 'It is connected to ground only while the button is pressed.'),
      right('Sometimes 0 and sometimes 1', 'The pin floats. Noise in the air decides.')),
    ask('level', 'scenario', 'A distance sensor sends 5 V pulses. Your ESP32 runs at 3.3 V. What do you do?',
      right('Divide the voltage with two resistors', 'About 3.2 V arrives. That is clearly high, and safe for the pin.'),
      wrong('Connect it directly, because pulses are short', 'The limit applies at every moment. Short pulses still push current through the protection diodes.'),
      wrong('Switch on the internal pull-down', 'It is far too weak to lower a voltage that a sensor drives.')),
    ask('open-drain', 'concept', 'Why do several chips share an alarm line with open-drain outputs?',
      wrong('Open drain is faster', 'It is slower, because a resistor has to pull the line up.'),
      right('No chip ever drives the line high, so they cannot fight', 'Each one can only pull it low. If any does, everybody sees it.'),
      wrong('It saves the resistor', 'It needs one. Without the pull-up the line would float.')),
    ask('sum', 'choice', 'Ten LEDs take 15 mA each from the pins of an STM32F411. Each pin may give 25 mA. Is that fine?',
      right('No, together they exceed the limit of the chip', 'That is 150 mA. The datasheet allows 120 mA for all pins together.'),
      wrong('Yes, every pin is below its limit', 'The pin limit is respected, but the limit for the whole chip is not.'),
      wrong('Yes, if they blink', 'While they are on, the current is still too high. Blinking lowers the average only.')),
    ponder('rest', 'practice', 'Your board switches a small pump through a transistor. For half a second after power-on, the pump jerks. Explain why, and cure it.', 'During reset and the first moments of the program, the pin is an input and floats, so the transistor may partly conduct. A resistor of about 10 kΩ from the gate to ground keeps the pump off until the firmware sets the pin as an output. As a second step, write the output value before switching the pin to output mode, so that it never starts high.'),
  ] },
  related: [
    { label: 'Read a button in the lab', to: '/lab/microcontroller/read-button', why: 'Build it, watch it float, then cure it.' },
    { label: 'Project: button-controlled LED', to: '/engineering/projects/button-led', why: 'The same idea with real parts, and debouncing in the program.' },
    { label: 'Handbook: switches and buttons', to: '/engineering/handbook/mechanical-switch', why: 'Contacts, bounce and lifetime.' },
    { label: 'Design a transistor switch', to: '/engineering/design/transistor-switch', why: 'For everything a pin is too weak for.' },
  ],
  references: [
    cite('atmega328', 'Pull-up range, 40 mA per pin and 200 mA for the supply pins.'),
    cite('stm32f411', 'Pull resistors, input levels, current per pin and in total, and 5 V tolerant pins.'),
    cite('esp32', 'Input levels, input-only pins without pull resistors, and strapping pins.'),
    cite('rp2040', 'Selectable drive strength from 2 to 12 mA.'),
    cite('arduinoDebounce', 'Why a pushbutton needs debouncing, with a sketch.'),
  ],
} satisfies Lesson
