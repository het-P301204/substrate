import type { Lesson } from '../../types'
import { cite } from '../../sources'
import { ask, ponder, right, simply, technically, wrong } from '../../write'

export default {
  id: 'op-amps-and-comparators',
  intro: {
    what: 'An [[op-amp|operational amplifier]] multiplies the difference between its two inputs by an enormous number. With two resistors around it, that wild number becomes any gentle gain you like. A [[comparator]] is its relative that only ever answers “higher” or “lower”.',
    why: 'Many sensors whisper. A load cell or a thermocouple gives a few thousandths of a volt, and the converter in a microcontroller sees volts in steps of several thousandths. Without an amplifier, the whole signal would fit between two steps.',
    problem: 'A single transistor amplifies too, but its gain changes with temperature and from part to part. An op-amp gives that job to two resistors, and resistors are cheap, exact and patient.',
    where: 'In kitchen scales, microphones, thermometers, chargers, audio equipment, motor controllers, and in the cheap board that switches on a lamp at dusk.',
    engineer: 'The op-amp is where you meet **feedback**, the most useful idea in engineering: compare what you have with what you want, and let the difference do the correcting. Motors, ovens and drones are controlled in the same way.',
  },
  simple: [
    { type: 'statement', text: 'Imagine a very eager assistant who watches two needles and turns a wheel until both show the same.' },
    'That is all an op-amp does. It has two inputs, called plus and minus, and one output. If plus is a hair higher than minus, it pushes its output up. If plus is a hair lower, it pulls its output down. It pushes with enormous force and never gives up.',
    'Alone it is useless, because the smallest difference sends it straight to one end. The trick is to connect the output back to the minus input. Now its own pushing changes the needle it is watching. It pushes until both needles agree, and stops exactly there.',
    'If the way back passes through two resistors that let only one tenth of the output through, the output has to climb **ten times** as high before the needles agree. You have an amplifier with a gain of ten. The assistant does not know that. It is only trying to make two needles equal.',
    'Leave the way back out, and you have the other device. Is it warmer than the limit? Is the battery below 11 volts? The output jumps to one end or the other. That is a comparator: a judge, not an amplifier.',
  ],
  fundamentals: [
    { type: 'concepts', items: [
      { name: 'Gain', body: 'By how much the output is larger than the input. A gain of 50 turns 20 millivolts into 1 volt.' },
      { name: 'Negative feedback', body: 'A part of the output is led back to the minus input, where it works against the change that caused it. It makes things calm and exact.' },
      { name: 'First golden rule', body: 'With negative feedback, the op-amp moves its output until both inputs are at the same voltage.' },
      { name: 'Second golden rule', body: 'Almost no current flows into the inputs, so they do not disturb what they measure.' },
      { name: 'Rail', body: 'The supply voltages. The output can never go beyond them, and ordinary types do not even reach them.' },
      { name: 'Hysteresis', body: 'Two limits instead of one: switch on below the lower, off above the higher. It stops a comparator from chattering.' },
    ] },
    'The two golden rules are enough to work out almost any circuit. Try it on the most common one. The signal goes to plus. From the output, a resistor of 9 kilohms leads to minus, and from minus another of 1 kilohm leads to ground.',
    'Both inputs must be equal, so minus sits at the signal voltage, say 0.2 volts. Then 0.2 milliamps flow through the 1 kilohm to ground. They cannot come out of the input, so they come through the 9 kilohms, which takes 1.8 volts. The output is 0.2 + 1.8 = 2 volts. Ten times the input. The rule: one plus the upper resistor divided by the lower.',
  ],
  inside: [
    'Follow a change through the loop, in slow motion. The input is the voltage of a sensor.',
    { type: 'walk', title: 'How the loop settles', diagram: {
      label: 'A sensor drives the plus input of an amplifier. The output goes to a converter and also through a divider of two resistors back to the minus input.',
      nodes: { sensor: ['Sensor', 0, 0, 'matter'], plus: ['Plus input', 1, 0, 'logic'], amp: ['Amplifier', 2, 0, 'connection'], minus: ['Minus input', 1, 1, 'logic'], divider: ['Two resistors', 2, 1, 'matter'], adc: ['Converter', 3, 0, 'code'], ground: ['Ground', 1, 2] },
      links: ['sensor>plus: 20 mV', 'plus>amp', 'minus>amp', 'amp>divider: 1 V', 'divider>minus: 20 mV', 'divider>ground', 'amp>adc'],
    }, steps: [
      { title: 'At rest', body: 'Both inputs show 20 millivolts, and the output is at 1 volt. The difference is practically zero, so nothing moves.', technical: 'Not exactly zero. With an open-loop gain of 100,000, an output of 1 V needs a difference of 10 µV.', at: ['sensor', 'plus', 'minus', 'amp'] },
      { title: 'The sensor moves', body: 'It gets a little warmer, and plus rises to 21 millivolts. For a moment minus is still at 20.', at: ['sensor', 'plus'] },
      { title: 'The amplifier pushes', body: 'One millivolt of difference is a huge error to it. The output climbs as fast as it can.', technical: 'As fast as it can means the **slew rate**, for the LM358B about half a volt per microsecond. For small steps, the bandwidth sets the pace instead.', at: ['plus', 'minus', 'amp'] },
      { title: 'The way back', body: 'The divider passes a fiftieth of the output to minus. When the output reaches 1.05 volts, minus arrives at 21 millivolts.', technical: 'β = R_g / (R_f + R_g) is the feedback fraction, here 1/50. The gain is 1/β as long as the open-loop gain is much larger.', at: ['amp', 'divider', 'minus'] },
      { title: 'Balance', body: 'The needles agree, the pushing stops, and the converter reads 1.05 volts. The whole thing took a few dozen microseconds.', technical: 'The feedback must not arrive too late, or the loop overshoots and may ring for ever. Long wires and capacitors at the output are the usual causes.', at: ['minus', 'plus', 'adc'] },
    ] },
    'Notice who decides the gain. The amplifier is only strong. The **resistors** say where it stops. Exchange the chip for another, and nothing changes.',
  ],
  deep: [
    ...simply(
      'Real op-amps have limits, and three of them catch every beginner.',
      '**They cannot leave their supply.** With 5 volts, the popular LM358 gets up to about 3.5 volts and no further. If your circuit asks for 4, the top of your signal is cut off flat.',
      '**They are slightly wrong.** The two needles may differ by a few thousandths of a volt when the assistant thinks they are equal. That error is amplified with the signal. With a gain of 50, an error of 3 millivolts becomes 150 at the output.',
      '**They get slower as they amplify more.** An amplifier has a certain amount of speed to give away. If you spend it on gain, less is left for quick signals.',
      { type: 'expand', title: 'Why does my night lamp flicker at dusk?', text: 'The comparator sees the light hover exactly at its limit, with a little noise on top. It switches a hundred times. The cure is hysteresis: a resistor from the output back to plus, which moves the limit a little whenever the output changes. Now the light must rise clearly above the point where the lamp came on before it goes off again.' },
    ),
    ...technically(
      'A design. A bridge sensor gives 0 to 50 mV. The converter wants 0 to 2.5 V, so the gain is 50. With R_g = 1 kΩ, R_f must be 49 kΩ. The nearest 1% value is 48.7 kΩ, which gives 49.7. The program corrects the last half percent.',
      { type: 'formula', tex: 'V_{out} = V_{in}\\left(1 + \\frac{R_f}{R_g}\\right)', inputs: [
        { symbol: 'V_in', name: 'input voltage', unit: 'V', min: 0.001, max: 2, value: 0.05, log: true },
        { symbol: 'R_f', name: 'resistor from output to minus', unit: 'Ω', min: 100, max: 1e6, value: 48700, log: true },
        { symbol: 'R_g', name: 'resistor from minus to ground', unit: 'Ω', min: 100, max: 1e5, value: 1000, log: true },
      ], result: { symbol: 'V_out', name: 'output, if the supply allows it', unit: 'V', of: (v) => v.V_in * (1 + v.R_f / v.R_g) }, say: (v, o) => { const g = 1 + v.R_f / v.R_g; return `Gain ${g.toPrecision(3)}. An LM358B has a gain-bandwidth product of about 1.2 MHz, so this would follow signals up to about ${1.2e6 / g >= 1000 ? `${(1200 / g).toPrecision(2)} kHz` : `${(1.2e6 / g).toFixed(0)} Hz`}. ${o > 3.5 ? 'On a 5 V supply it cannot get that high. It would stop at about 3.5 V.' : 'On a 5 V supply it has room for that.'}` } },
      'Now check the chip, with the LM358B. **Offset**: at most 3 mV at room temperature. Times 50 that is 150 mV, or 6% of the range. It can have either sign. If it is positive, measure it with the input at zero and subtract it. If it is negative, the output would have to go below ground, so it stays at zero and the first millivolts of the signal are lost. Lift the zero of the signal a little on purpose, or choose a precision type with microvolts of offset. **Bandwidth**: 1.2 MHz / 50 = 24 kHz, more than enough for a scale. **Output**: at 5 V supply it stays about 1.5 V below the positive rail, so 2.5 V is safe. Towards ground it gets within a few millivolts to about a tenth of a volt, depending on how much current it has to sink.',
      'Three more circuits follow from the golden rules. A **follower**: output straight to minus, gain 1. It copies a voltage without loading the source. The **inverting** amplifier: signal through R_g into minus, plus at ground, gain −R_f/R_g. Minus stays at zero without being connected to it, a *virtual ground*. And the **difference** amplifier with four resistors, which removes what both wires have in common. For sensor bridges it exists ready-made as an instrumentation amplifier.',
      'For a comparator with hysteresis, connect plus to a reference through R₁ and to the output through R₂. If the output swings from 0 to V_CC, the two limits lie V_CC × R₁ / (R₁ + R₂) apart. With 5 V, 10 kΩ and 220 kΩ that is 0.22 V.',
      { type: 'expand', title: 'Can I use an op-amp as a comparator?', text: 'It works, but badly. An op-amp is built to be calm inside a loop. Driven to its end it takes many microseconds to come back, and its output levels may not suit a digital input. A comparator such as the LM393 answers in about a microsecond, and its output is an open collector: it can only pull down. A resistor to any supply you like pulls it up, which makes it easy to connect 12 volt circuits to 3.3 volt pins.' },
      { type: 'code', language: 'cpp', title: 'The program’s share of the work', code: 'const float GAIN = 49.7;      // 1 + 48.7k / 1k\nconst float VREF = 5.0;\nint zero = 0;\n\nvoid setup() {\n  Serial.begin(9600);\n  zero = analogRead(A0);      // nothing on the scale yet, must be above 0\n}\n\nvoid loop() {\n  int raw = analogRead(A0) - zero;\n  float sensor = raw * VREF / 1024.0 / GAIN;\n  Serial.println(sensor * 1000.0);   // millivolts\n  delay(500);\n}', notes: [
        { line: 1, text: 'The real gain of your resistors. Better still, measure it once with a known input and write the result here.' },
        { line: 7, text: 'The offset of the amplifier and of the sensor is removed in one go, by reading the output with no load. This works only if that reading is above 0. If it is exactly 0, a negative offset may be hiding below ground.' },
        { line: 12, text: 'Undo the converter, then undo the amplifier. What is left is the voltage of the sensor itself.' },
      ] },
    ),
  ],
  world: [
    { type: 'examples', items: [
      { title: 'Kitchen scale', body: 'Four strips of metal foil give about a millivolt for each kilogram. An amplifier and a converter, often on one chip, turn that into grams.', to: '/engineering/handbook/load-cell' },
      { title: 'Fitness tracker', body: 'The light that returns from your skin changes by about a percent with each heartbeat. An amplifier removes the steady part and enlarges the rest.', to: '/how-things-work/fitness-tracker' },
      { title: 'Wireless earbuds', body: 'A microphone signal of a few millivolts is amplified before anything else happens to it, because every later stage adds noise.', to: '/how-things-work/wireless-earbuds' },
      { title: 'Automatic night lamp', body: 'A light sensor, a limit and hysteresis. In this project the program does what a comparator would do.', to: '/engineering/projects/night-lamp' },
    ] },
  ],
  parts: [
    { type: 'explorer', diagram: {
      label: 'A non-inverting amplifier: sensor, input filter, operational amplifier, feedback resistor, ground resistor, supply and output.',
      nodes: { signal: ['Signal', 0, 0, 'matter'], filter: ['Input resistor', 0, 1, 'matter'], opamp: ['Op-amp', 1, 1, 'connection'], supply: ['Supply and capacitor', 1, 0, 'matter'], rf: ['Feedback resistor', 2, 0, 'matter'], rg: ['Ground resistor', 1, 2, 'matter'], output: ['Output', 2, 1, 'logic'] },
      links: ['signal>filter', 'filter>opamp: plus', 'supply>opamp', 'opamp>output', 'output>rf', 'rf>opamp: minus', 'opamp<>rg'],
    }, components: [
      { id: 'signal', name: 'Signal', purpose: 'The small voltage you care about.', how: 'It must stay between the limits the inputs accept, not only between the supplies.', technical: 'The LM358 accepts inputs from ground to about 1.5 V below its positive supply. This is the common-mode range.', inputs: 'Heat, light, force', outputs: 'Microvolts to volts', connects: 'The input resistor', topic: 'sensor-integration' },
      { id: 'filter', name: 'Input resistor', purpose: 'Protects the input and keeps noise out.', how: 'It limits the current if something goes wrong outside. With a small capacitor it also removes radio noise.', technical: 'Input bias current flows through it. At 35 nA, 10 kΩ add 0.35 mV of error, so do not make it larger than needed.', inputs: 'The raw signal', outputs: 'A cleaner one', connects: 'Signal and plus input', common: '1 to 10 kΩ and a few nanofarads', topic: 'filters-resonance' },
      { id: 'opamp', name: 'Operational amplifier', purpose: 'Moves its output until both inputs agree.', how: 'About twenty transistors or more: a pair that compares, a stage that amplifies, and a strong output.', technical: 'Choose by supply range, input and output range, offset, gain-bandwidth product and noise. Two or four fit in one package.', inputs: 'Two voltages', outputs: 'One voltage', connects: 'Everything here', common: 'LM358 for simple tasks, rail-to-rail types for 3.3 V', topic: 'op-amps' },
      { id: 'supply', name: 'Supply and capacitor', purpose: 'Feeds the amplifier and keeps it quiet.', how: 'A 100 nanofarad capacitor directly at its pins supplies the quick bursts of current.', technical: 'Noise on the supply reaches the output weakly at low frequencies and more strongly at high ones.', inputs: '3 to 30 V, depending on type', outputs: 'The limits of the output', connects: 'The supply pins', topic: 'power-regulation' },
      { id: 'rf', name: 'Feedback resistor', purpose: 'Leads the output back.', how: 'Larger means more gain.', technical: 'Keep it between a few kilohms and a few hundred. Very large ones pick up noise and react with stray capacitance.', inputs: 'The output voltage', outputs: 'Current to the minus node', connects: 'Output and minus', common: '1% metal film', topic: 'resistors-potentiometers' },
      { id: 'rg', name: 'Ground resistor', purpose: 'Completes the divider.', how: 'Smaller means more gain. Leave it out, and the gain is one.', inputs: 'Current from the feedback resistor', outputs: 'The voltage that minus sees', connects: 'Minus and ground', common: '1 kΩ', topic: 'resistors-potentiometers' },
      { id: 'output', name: 'Output', purpose: 'Delivers the larger copy.', how: 'It can drive a converter or a few milliamps, not a motor.', technical: 'A capacitor directly at the output can make the loop oscillate. Put a resistor of about 50 to 100 Ω in between.', inputs: 'The amplifier’s effort', outputs: 'A strong, low-resistance signal', connects: 'Converter and feedback', common: '10 to 40 mA at most', topic: 'adc-dac' },
    ] },
  ],
  system: [
    'Between a sensor and a number there is usually a chain, and each link prepares the signal for the next. Engineers call it the *analog front end*.',
    { type: 'mermaid', code: 'flowchart LR\n  S[Sensor:\\n0 to 50 mV] --> F[Filter:\\nremoves radio noise]\n  F --> A[Amplifier:\\ntimes 50]\n  A --> L[Low-pass:\\nremoves what the converter\\ncannot follow]\n  L --> D[Converter:\\n0 to 1023]\n  D --> P[Program:\\nsubtract zero, scale]\n  A --> C{Comparator:\\nabove the limit?}\n  C --> E[Emergency stop,\\nwithout software]', label: 'A chain from sensor through filter, amplifier and low-pass to a converter and program, with a comparator branch that can stop the machine', caption: 'The lower branch reacts within microseconds and works even if the program has crashed.' },
    'Amplify early. Whatever noise is added later is then small compared with the signal. And use as much of the converter’s range as you can without ever hitting the top.',
  ],
  security: [
    { type: 'concepts', items: [
      { name: 'Inputs beyond the supply', body: 'A sensor cable that picks up a spike, or a sensor that is powered while the amplifier is not, pushes current into the inputs. A series resistor keeps it below a milliamp, which the inputs usually survive.' },
      { name: 'Radio that becomes a reading', body: 'A phone beside a badly filtered amplifier can move the measurement, because the input stage turns radio waves into a small steady voltage. Medical and measuring devices are tested for this.' },
      { name: 'Saturated means blind', body: 'An amplifier at its limit shows the same number for “a bit too much” and “dangerously much”. The program should treat the topmost value as a fault and not as a measurement.' },
      { name: 'A judge without software', body: 'Protection against overcurrent or overheating belongs in a comparator that switches off directly. A program can be updated, hacked or stuck. A comparator cannot.' },
    ] },
  ],
  takeaways: [
    'With negative feedback, an op-amp moves its output until its two inputs are equal.',
    'Two resistors set the gain. The chip only supplies the strength.',
    'Check offset times gain, bandwidth divided by gain, and how close the output gets to the supply.',
    'A comparator answers yes or no. Give it hysteresis, or it chatters.',
    'Amplify early, filter before the converter, and treat the end of the range as a fault.',
  ],
  check: { questions: [
    ask('gain', 'choice', 'The feedback resistor is 20 kΩ and the resistor to ground is 10 kΩ. The signal goes to the plus input. What is the gain?',
      wrong('2', 'That would be the size of the gain for an inverting amplifier. Here you must add one.'),
      right('3', 'One plus 20 divided by 10. The output must be three times the input before the divider returns the same voltage.'),
      wrong('0.5', 'You have divided the wrong way round. This circuit can never have a gain below one.')),
    ask('no-loop', 'choice', 'An op-amp has no connection from output to minus. Plus is 1 mV above minus. What is the output?',
      right('As high as it can go', 'Its own gain of about a hundred thousand would ask for 100 volts, so it stops near the supply.'),
      wrong('1 mV', 'A copy needs feedback from the output to the minus input.'),
      wrong('Zero, because the difference is so small', 'To an op-amp without feedback, a millivolt is a large difference.')),
    ask('flat-top', 'scenario', 'Your amplifier runs on 3.3 V with an LM358. Readings are right up to about 1.8 V at the output, and then stay there, however strong the signal. What do you change?',
      wrong('The gain resistors, to get more gain', 'More gain reaches the ceiling even earlier.'),
      wrong('The converter, to one with more bits', 'It reports correctly what it sees. The voltage really stays at 1.8.'),
      right('The op-amp, to a rail-to-rail type', 'The LM358 stays about 1.5 volts below its supply. A type made for low voltages gets within a few hundredths.')),
    ponder('follower', 'concept', 'A follower has a gain of exactly one. Why would anyone use a part that does not amplify?', 'Because it changes who has to do the work. A voltage divider made of 100 kilohm resistors gives the right voltage as long as nobody takes current from it. Connect a converter or a cable, and the voltage sags. A follower takes almost no current from the divider and can give milliamps at its output, at the same voltage. It copies the voltage and adds strength.'),
    ponder('threshold', 'practice', 'Design a low-battery warning: an LED must light when a 12 V battery falls below 11 V, and go out only above 11.5 V. Which parts do you need, and what does each do?', 'A divider brings the battery voltage down, for example by four, so that the limits become 2.75 and 2.875 V. A reference, such as a small regulator or a Zener diode, gives a steady voltage of about 2.8 V. A comparator such as the LM393 looks at both. A resistor from its output back to its plus input adds the hysteresis of 0.125 V. Its open collector can sink the current of an LED with a resistor to the supply, so that it lights when the output pulls down.'),
  ] },
  related: [
    { label: 'A transistor as an amplifier', to: '/visualizations/transistor-amplifier', why: 'What gain looks like, and what happens when there is no room left.' },
    { label: 'Operational amplifier', to: '/engineering/handbook/operational-amplifier', why: 'The numbers to compare, and how it fails.' },
    { label: 'Open, closed and PID control', to: '/visualizations/feedback-control', why: 'The same idea of feedback, with a motor instead of a voltage.' },
  ],
  references: [
    cite('lm358', 'Offset, gain-bandwidth product, slew rate, input range and output range of a common op-amp.'),
    cite('lm393', 'Response time and open-collector output of a common comparator.'),
    cite('opAmps', 'The non-inverting, inverting, follower and difference circuits.'),
  ],
} satisfies Lesson
