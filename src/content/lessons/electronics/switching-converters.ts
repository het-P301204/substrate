import type { Lesson } from '../../types'
import { cite } from '../../sources'
import { ask, ponder, right, simply, technically, wrong } from '../../write'

export default {
  id: 'switching-converters',
  intro: {
    what: 'A switching converter changes one DC voltage into another by turning a switch on and off, hundreds of thousands of times a second. A coil and a capacitor turn the pulses back into a steady voltage. It can go down, up, or both.',
    why: 'A regulator that burns off the surplus is simple, but every wasted watt is heat, and in a battery device it is lost time. A converter passes on 80 to 95 out of every 100 joules, and it can do something no resistor can: make a voltage higher.',
    problem: 'A phone has one battery of about 3.8 volts. Its processor wants less than 1 volt and a great deal of current. Its display lights want far more than 3.8. One source, many needs, and no room for heat.',
    where: 'In every charger, laptop, phone, LED lamp, solar system and electric car. It is probably the most common power circuit there is.',
    engineer: 'Here physics becomes practical. The equations are short, but the result depends on the coil you choose, the speed of your switch and a few millimetres of copper. Many boards that fail their first test fail here.',
  },
  simple: [
    { type: 'statement', text: 'Think of a child on a swing. You give a short push at the right moment, again and again, and the movement in between is smooth.' },
    'A converter works in the same way. A switch gives short pushes of current. A **coil** carries on between the pushes, because the current in a coil cannot stop suddenly. A **capacitor** catches what is left of the bumps. What comes out is almost perfectly steady.',
    'If the switch is closed for half of the time, about half of the input voltage arrives. For a quarter of the time, a quarter. This share is called the [[duty-cycle]]. It is the only thing the control circuit changes, and it changes it all the time, so that the output stays put when the battery sinks or the load grows.',
    'To go **up**, the same parts are arranged differently. First the switch fills the coil with energy while the output is cut off. Then it opens. The coil insists on keeping its current going, pushes against the output, and adds its own voltage to that of the source. You may have met a dangerous relative of this effect: a relay coil that is switched off without a diode can produce a spark of hundreds of volts. Here the same stubbornness is put to work.',
    'None of this creates energy. If the voltage doubles, the current halves, and a little is lost on the way.',
  ],
  fundamentals: [
    { type: 'concepts', items: [
      { name: 'Buck', body: 'Lowers a voltage. The switch sits at the input, the coil at the output.', term: 'buck' },
      { name: 'Boost', body: 'Raises a voltage. The coil sits at the input, the switch pulls its far end to ground.' },
      { name: 'Buck-boost', body: 'Does both. It is needed when the source starts above the output and ends below it, as a lithium cell does with 3.3 volts.' },
      { name: 'Inductor', body: 'The coil. It stores energy in a magnetic field while its current grows, and gives it back while the current falls.', term: 'inductor' },
      { name: 'Ripple current', body: 'The amount by which the current in the coil rises and falls in each cycle. A larger coil or a faster switch makes it smaller.' },
      { name: 'Synchronous', body: 'A converter that uses a second transistor where simpler ones have a diode. The transistor loses less, so most modern parts are built this way.' },
    ] },
    'The share of time that the switch is closed is called D. For a buck converter without losses, the output is simply the input times D. Try a phone battery and a processor.',
    { type: 'formula', tex: 'D = \\frac{V_{out}}{V_{in}}', inputs: [
      { symbol: 'V_in', name: 'input voltage', unit: 'V', min: 3, max: 48, step: 0.1, value: 12 },
      { symbol: 'V_out', name: 'output voltage', unit: 'V', min: 0.6, max: 24, step: 0.1, value: 5 },
    ], result: { symbol: 'D', name: 'share of time the switch is closed', unit: '%', of: (v) => Math.min(100, (v.V_out / v.V_in) * 100) }, say: (v, d) => (v.V_out > v.V_in ? 'A buck converter cannot do this. The output can never be higher than the input. You need a boost converter.' : d < 8 ? 'A very short pulse. Some converters cannot switch that briefly at a high frequency.' : d > 92 ? 'Almost always closed. Input and output are close, and a linear regulator might be simpler.' : 'A comfortable range.') },
    'In a real converter D is a few per cent larger, because the losses have to be delivered too.',
  ],
  inside: [
    'Follow one cycle of a buck converter that makes 5 volts from 12. At 500,000 cycles a second, all of this takes two millionths of a second.',
    { type: 'walk', title: 'One cycle', diagram: {
      label: 'An input capacitor feeds a high switch. The switch node leads through a coil to the output capacitor and the load. A low switch joins the switch node to ground. A controller drives both switches and measures the output.',
      nodes: { cin: ['Input capacitor', 0, 0, 'matter'], high: ['High switch', 1, 0, 'code'], coil: ['Coil', 2, 0, 'matter'], cout: ['Output capacitor', 3, 0, 'matter'], ground: ['Ground', 0, 1, 'matter'], low: ['Low switch', 1, 1, 'code'], control: ['Controller', 2, 1, 'logic'], load: ['Load, 5 V', 3, 1, 'machines'] },
      links: ['cin>high: pulses', 'high>coil', 'coil>cout: 1 A', 'cout>load', 'ground>low', 'low>coil', 'load>control: measured', 'control>high', 'control>low'],
    }, steps: [
      { title: 'Push', body: 'The high switch closes. The coil now has 12 volts on one side and 5 on the other. Its current grows steadily.', technical: 'v_L = V_in − V_out = 7 V, so the current rises at (V_in − V_out)/L. With 10 µH that is 0.7 A for each microsecond.', at: ['cin', 'high', 'coil'] },
      { title: 'Switch over', body: 'After about 40% of the cycle the high switch opens, and the low one closes. Between the two there is a tiny pause, so that they are never closed together.', technical: 'This dead time is some tens of nanoseconds. Overlap would short the input to ground: shoot-through. During the pause the current flows through the body diode of the low transistor.', at: ['high', 'low', 'control'] },
      { title: 'Coast', body: 'The coil keeps its current going. The current now comes round through the low switch and takes nothing from the input.', technical: 'v_L = −V_out, so the current falls at V_out/L, here 0.5 A for each microsecond. In a steady state the rise and the fall are equal. That is where D = V_out/V_in comes from.', at: ['low', 'coil', 'ground'] },
      { title: 'Smooth', body: 'The current through the coil goes up and down a little around its average. The capacitor takes the difference, so the load sees a steady voltage.', technical: 'The average coil current is the load current. The capacitor carries only the ripple, and its voltage moves by about ΔI/(8·f·C) plus ΔI·ESR.', at: ['coil', 'cout', 'load'] },
      { title: 'Measure and adjust', body: 'The controller compares the output with its reference. If it is a little low, the next push lasts a little longer.', technical: 'Most controllers also watch the coil current in every cycle. This makes the loop easier to stabilise and limits the current at once in a fault.', at: ['load', 'control', 'high'] },
    ] },
    'Notice what the input sees. It delivers a full amp for 40% of the time and nothing for the rest. Those sharp gulps come from the input capacitor, and they are the main source of noise in the whole circuit.',
  ],
  deep: [
    ...simply(
      'If the switch loses almost nothing, where do the missing 5 or 10 per cent go? Into three places. The switches and the coil are made of real metal and silicon, so they have a little **resistance**. Each time the switch changes over, it is **half open** for a moment, and in that moment it gets warm. And the controller needs some energy **for itself**.',
      'This explains two choices you will see everywhere. A faster converter can use a smaller coil, which is why phones have converters with coils the size of a grain of rice. But a faster converter also changes over more often and wastes more. Engineers look for the best place in between.',
      'When a device sleeps, the converter’s own needs become the largest loss. Good ones then change their habits. They give one push, stop completely, and wait until the output has sunk a little. That can make a faint whistle, if the pushes come at a frequency you can hear.',
      { type: 'expand', title: 'How does a charger get from the wall to 5 volts?', text: 'It first makes high-voltage DC with diodes and a capacitor. A switch then chops that at a high frequency, and the pulses go through a small transformer. Because the frequency is so high, the transformer can be tiny. The old, heavy adapters had to work at 50 or 60 hertz and needed a lot of iron. The transformer also keeps the mains apart from you. No wire crosses it. The message “a little more, please” goes back as light.' },
    ),
    ...technically(
      '**Three duty cycles.** In a steady state, the voltage across the coil must average zero over one cycle, or its current would grow without end. This volt-second balance gives the ideal relations for continuous current:',
      { type: 'equation', tex: '\\text{buck: } D = \\frac{V_{out}}{V_{in}} \\qquad \\text{boost: } D = 1 - \\frac{V_{in}}{V_{out}} \\qquad \\text{buck-boost: } D = \\frac{V_{out}}{V_{in}+V_{out}}', where: [{ symbol: 'D', meaning: 'share of the cycle in which the main switch is on' }, { symbol: 'V_{in}, V_{out}', meaning: 'input and output voltage, as positive numbers. The last formula is for the classic single-switch type, whose output is negative' }] },
      'Texas Instruments recommends including the estimated efficiency η from the start: D = V_out/(V_in·η) for a buck, and D = 1 − V_in·η/V_out for a boost.',
      '**Choosing the coil.** Decide on the ripple first. A usual choice is 20 to 40% of the largest output current. Then:',
      { type: 'formula', tex: '\\Delta I_L = \\frac{(V_{in}-V_{out})\\,V_{out}}{V_{in}\\, f\\, L}', inputs: [
        { symbol: 'V_in', name: 'input voltage', unit: 'V', min: 6, max: 48, step: 0.5, value: 12 },
        { symbol: 'V_out', name: 'output voltage', unit: 'V', min: 0.8, max: 5.5, step: 0.1, value: 5 },
        { symbol: 'f', name: 'switching frequency', unit: 'Hz', min: 100000, max: 3000000, value: 500000, log: true },
        { symbol: 'L', name: 'inductance', unit: 'H', min: 4.7e-7, max: 1e-4, value: 1.5e-5, log: true },
      ], result: { symbol: 'ΔI_L', name: 'ripple current, peak to peak', unit: 'A', of: (v) => ((v.V_in - v.V_out) * v.V_out) / (v.V_in * v.f * v.L) }, say: (_, d) => `For a load of 1 A that is ${Math.round(d * 100)}%. ${d > 2 ? 'The current would reach zero in every cycle.' : d > 0.4 ? 'More than usual. Take a larger coil or a higher frequency.' : d < 0.2 ? 'Less than needed. The coil could be smaller.' : 'Inside the usual 20 to 40%.'} The coil must carry a peak of ${(1 + d / 2).toFixed(2)} A without saturating.` },
      '**Saturation.** Above a certain current the core of a coil cannot take more magnetism. The inductance collapses, and the current shoots up. So compare the **peak**, I_out + ΔI/2, with the saturation current in the datasheet, and leave margin for heat and faults.',
      '**Continuous or not.** If the load current is less than half the ripple, the coil current reaches zero before the cycle ends. This is discontinuous mode. With a diode, D then depends on the load. A synchronous converter can let the current run backwards, which keeps D constant but wastes energy, or skip pulses, which saves it.',
      '**Losses.** Conduction loss grows with the square of the current: I²·R for transistors and coil. Switching loss grows with the frequency, roughly ½·V_in·I·(t_r + t_f)·f, plus the energy to charge the gates in every cycle. At light load the second kind dominates, at full load the first. That is why efficiency curves look like a hill.',
      '**The hot loop.** Input capacitor, high switch, low switch and back: this loop carries the full current as pulses with edges of a few nanoseconds. A single nanohenry gives V = L·dI/dt = 1 nH × 1 A/ns = 1 V of ringing. Put the ceramic input capacitor directly at the pins, on the same side of the board, over an unbroken [[ground-plane]]. Keep the switch node small, since it is an antenna, and lead the feedback trace away from it and from the coil.',
      '**From the mains.** Small chargers use a flyback converter, a buck-boost whose coil has become a transformer. Larger supplies add power factor correction in front: a boost converter that makes the input current follow the mains voltage, so that it is not drawn in narrow peaks.',
    ),
  ],
  world: [
    { type: 'examples', items: [
      { title: 'Smartphone', body: 'The battery feeds a chip with many small buck converters. The one for the processor changes its voltage all the time: more when you scroll, less when you read.', to: '/how-things-work/smartphone' },
      { title: 'Laptop', body: 'USB-C brings up to 20 volts, or more with newer chargers, and the battery pack has its own voltage. A buck-boost converter sits between them. Beside the processor, several buck converters work in turns to supply tens of amps at about 1 volt.', to: '/how-things-work/laptop' },
      { title: 'LED lamp', body: 'LEDs want a steady current, not a steady voltage. The converter in a lamp therefore measures its current and lets the voltage settle by itself.', to: '/how-things-work/smart-bulb' },
      { title: 'A sensor with a single cell', body: 'A boost converter makes 3.3 volts from one 1.5 volt cell, and continues until the cell is almost empty.', to: '/how-things-work/iot-sensor' },
    ] },
  ],
  parts: [
    { type: 'explorer', diagram: {
      label: 'The parts of a buck converter: controller, two transistors, coil, input and output capacitors, feedback divider and bootstrap capacitor.',
      nodes: { cin: ['Input capacitors', 0, 0, 'matter'], fets: ['Two transistors', 1, 0, 'code'], coil: ['Coil', 2, 0, 'matter'], cout: ['Output capacitors', 2, 1, 'matter'], control: ['Controller', 1, 1, 'logic'], divider: ['Feedback divider', 1, 2, 'connection'], boot: ['Bootstrap capacitor', 0, 1, 'matter'], load: ['Load', 2, 2, 'machines'] },
      links: ['cin>fets: pulses', 'fets>coil', 'coil>cout', 'cout>load', 'control>fets: on, off', 'boot>control', 'cout>divider', 'divider>control'],
      frames: [{ name: 'Often one chip', from: [1, 0], to: [1, 1] }],
    }, components: [
      { id: 'cin', name: 'Input capacitors', purpose: 'Supply the pulses of the high switch.', how: 'A small ceramic one right at the pins for the fast edges, a larger one nearby for the rest.', technical: 'RMS current is about I_out·√(D(1−D)), at most half the output current. Ceramic parts lose much of their capacitance under DC voltage.', inputs: 'A smooth current from the source', outputs: 'Current in pulses', connects: 'Input pin and ground pin, with the shortest possible copper', common: '10 to 47 µF ceramic', topic: 'capacitors-inductors' },
      { id: 'fets', name: 'Two transistors', purpose: 'Connect the coil to the input or to ground, in turn.', how: 'One is on while the other is off. In small converters both are inside the chip.', technical: 'Choose by on-resistance and gate charge. Halving one usually doubles the other, so the best size depends on current and frequency.', inputs: 'Gate signals', outputs: 'A square wave at the switch node', connects: 'Input, ground and coil', common: 'A few milliohms to 100 mΩ', topic: 'transistor-circuits' },
      { id: 'coil', name: 'Coil', purpose: 'Keeps the current flowing between pulses.', how: 'It stores energy while the switch is closed and delivers it while the switch is open.', technical: 'Three numbers matter: inductance, saturation current and wire resistance. A shielded type keeps its field to itself.', inputs: 'A square wave', outputs: 'A nearly steady current', connects: 'Switch node and output', common: '0.47 to 47 µH', topic: 'capacitors-inductors' },
      { id: 'cout', name: 'Output capacitors', purpose: 'Hold the voltage steady.', how: 'They take the ripple of the coil and help out when the load suddenly changes.', technical: 'The size is usually set by the load step, not by the ripple. Until the coil current has caught up, only the capacitors deliver.', inputs: 'Current with ripple', outputs: 'A steady voltage', connects: 'Coil, load and ground', common: '22 to several hundred µF', topic: 'capacitors-inductors' },
      { id: 'control', name: 'Controller', purpose: 'Decides how long each pulse lasts.', how: 'It compares the output with a reference and adjusts the duty cycle. It also starts softly, limits the current and watches its temperature.', inputs: 'The feedback voltage and the coil current', outputs: 'Gate signals', connects: 'Transistors and feedback divider', common: '0.1 to 3 MHz', topic: 'switching-converters' },
      { id: 'divider', name: 'Feedback divider', purpose: 'Sets the output voltage.', how: 'Two resistors pass a share of the output to the controller, which keeps that share equal to its reference.', technical: 'Place it beside the controller, and connect its upper end where the voltage matters: at the load.', inputs: 'The output voltage', outputs: 'About 0.6 to 1.2 V', connects: 'Output and feedback pin', common: '10 to 100 kΩ', topic: 'series-parallel' },
      { id: 'boot', name: 'Bootstrap capacitor', purpose: 'Lifts the gate of the high switch above the input.', how: 'An N-channel transistor needs a gate voltage higher than the input it switches. This small capacitor is charged while the low switch is on, then rides upwards with the switch node.', inputs: 'A few volts from the controller', outputs: 'The gate voltage of the high switch', connects: 'Boot pin and switch node', common: '100 nF', topic: 'transistor-circuits' },
      { id: 'load', name: 'Load', purpose: 'Uses the power.', how: 'A processor can go from almost nothing to full current in a microsecond. That moment is the real test of a converter.', inputs: 'A steady voltage', outputs: 'Work and heat', connects: 'Output capacitors', topic: 'power-regulation' },
    ] },
  ],
  system: [
    'Here is how a designer arrives at a converter from 12 to 5 volts for 1 amp, step by step.',
    ...simply('First they ask how often the switch should work, and pick a chip that suits the voltage and current. Then they choose a coil that is large enough to keep the current smooth, and strong enough for its highest point. Then come the capacitors, one on each side. Last comes the board, on which the loud parts are placed close together, so that their noise stays at home. You can do the same with sliders on the design page linked below.'),
    ...technically(
      { type: 'concepts', items: [
        { name: 'Duty cycle', body: '5/12 = 42%, or about 46% with an assumed efficiency of 90%.' },
        { name: 'Frequency', body: '500 kHz, a compromise between coil size and switching loss.' },
        { name: 'Coil', body: '30% of 1 A gives 0.3 A of ripple, so L = 7 V × 5 V/(12 V × 500 kHz × 0.3 A) = 19 µH. The next standard values are 15 and 22 µH. With 22 µH the ripple is 0.27 A.' },
        { name: 'Peak current', body: '1.13 A. Choose a saturation current of at least 1.5 A, better above the current limit of the chip.' },
        { name: 'Output capacitor', body: 'The ripple voltage is ΔI/(8·f·C). With 22 µF that is about 3 mV, plus the part from the ESR. A load step will ask for more.' },
        { name: 'Heat', body: 'At 90% efficiency 0.56 W are lost, shared by chip and coil. Give both some copper.' },
      ] },
      'Then build it, load it, and look at the switch node with a short ground spring on the probe. A clean square with a small overshoot is good. A tall ringing spike means that the hot loop is too large.',
    ),
  ],
  security: [
    'Converters handle real power, so their failures matter.',
    { type: 'concepts', items: [
      { name: 'High switch fails closed', body: 'Then the full input reaches the output, and 12 volts arrive at a 5 volt load. Where that would be dangerous, a separate protection watches the output.' },
      { name: 'Coil too small', body: 'It saturates under load or when warm, and the current jumps. The converter gets hot, whines or shuts down, often only in summer.' },
      { name: 'Noise', body: 'A poor layout disturbs radios, sensors and other devices. It is one of the most common reasons for failing the test that every product needs before it is sold.' },
      { name: 'A telltale current', body: 'The current that a device draws shows how hard its processor is working. For a chip that handles secret keys, that is a [[side-channel]]. Secure chips smooth or disguise their consumption.' },
    ] },
    'Boost converters can produce voltages well above their input. Before you touch a circuit that contains one, know the highest voltage in it. And leave everything that is connected to the mains to certified products.',
  ],
  takeaways: [
    'A converter switches fully on and fully off. The coil keeps the current going, and the capacitor smooths the voltage.',
    'The share of on-time sets the output: D = V_out/V_in for a buck, 1 − V_in/V_out for a boost.',
    'Power stays nearly the same. Lower voltage out means more current out than in.',
    'Choose the coil for 20 to 40% ripple, and check its saturation against the peak current.',
    'The loop of input capacitor and switches must be as small as possible. Layout decides whether the design works.',
  ],
  check: { questions: [
    ask('boost', 'choice', 'A boost converter without losses makes 5 V from 3 V. For what share of the cycle is its switch closed?',
      wrong('60%', 'That is 3 divided by 5, the formula of a buck turned round.'),
      right('40%', 'D = 1 − 3/5 = 0.4. The coil charges for 40% of the time and delivers for 60%.'),
      wrong('167%', 'A share can never be more than 100%.')),
    ask('current', 'concept', 'A buck converter with 90% efficiency delivers 2 A at 5 V from a 20 V source. How much current does the source supply?',
      right('About 0.56 A', 'The output is 10 W, so the input is about 11.1 W. Divided by 20 V that is 0.56 A.'),
      wrong('2 A', 'That would be true for a linear regulator, where the same current flows through everything.'),
      wrong('8 A', 'Voltage goes down, so current goes up on the way from input to output, not the other way round.')),
    ask('hot', 'scenario', 'A new converter works, but a radio on the same board loses its signal whenever the load is high. What do you look at first?',
      wrong('The software of the radio', 'It works when the load is low, so the software is an unlikely suspect.'),
      right('The placement of the input capacitor and the size of the switching loop', 'The current pulses in that loop grow with the load, and a large loop radiates like an antenna.'),
      wrong('The colour of the coil', 'What matters about the coil is whether it is shielded and where it stands.')),
    ponder('coil', 'practice', 'Choose a coil for a converter from 5 V to 3.3 V, 2 A and 1 MHz, with 30% ripple. Show your working.', 'The ripple is 0.6 A. L = (5 − 3.3) × 3.3/(5 × 1,000,000 × 0.6) = 5.61/3,000,000, which is about 1.9 µH. The standard value 2.2 µH gives 0.51 A of ripple. The peak current is 2 + 0.26 = 2.26 A, so the coil should saturate above roughly 3 A, and its wire resistance should be a few tens of milliohms so that it stays cool.'),
    ponder('faster', 'choice', 'Why not switch at 10 MHz and use a tiny coil everywhere?', 'Each change of state costs energy, because for a few nanoseconds there is both voltage and current in the transistor, and the gates must be charged. Ten times the frequency means about ten times that loss. Very short pulses are also hard to control when the output is much lower than the input. High frequencies pay off when space matters more than the last few per cent.'),
  ] },
  related: [
    { label: 'Plan a regulated supply', to: '/engineering/design/regulated-supply', why: 'Calculate duty cycle, coil and heat for your own voltages.' },
    { label: 'Inductor', to: '/engineering/handbook/inductor', why: 'What the numbers in a coil’s datasheet mean.' },
    { label: 'How basic components behave', to: '/visualizations/basic-parts', why: 'See why the current in a coil can only change slowly.' },
    { label: 'Power management IC', to: '/engineering/handbook/power-management-ic', why: 'Many converters, a charger and a referee on one chip.' },
  ],
  references: [
    cite('buckCalc', 'Duty cycle, ripple current, coil and capacitor of a buck converter.'),
    cite('boostCalc', 'The same calculation for a boost converter.'),
    cite('buckBoost', 'Why a four-switch converter has a buck mode and a boost mode.'),
    cite('lm2596', 'What a datasheet says about short, wide copper around a converter.'),
  ],
} satisfies Lesson
