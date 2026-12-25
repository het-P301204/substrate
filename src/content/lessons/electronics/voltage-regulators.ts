import type { Lesson } from '../../types'
import { cite } from '../../sources'
import { ask, ponder, right, simply, technically, wrong } from '../../write'

export default {
  id: 'voltage-regulators',
  intro: {
    what: 'A [[regulator|voltage regulator]] takes a voltage that wanders and gives back one that stays put. Its input may be a battery that is running down or a charger that ripples. Its output is, for example, 3.3 volts, all day long.',
    why: 'Chips are fussy. A processor that is made for 3.3 volts may forget what it was doing at 2.7, and may be destroyed at 5. Hardly any source of power delivers exactly what a chip wants.',
    problem: 'Batteries sag as they empty. Wall adapters rise when the load is light. Motors pull the supply down each time they start. Without something in between, every one of those events would reach the chip.',
    where: 'Beside every processor, inside every charger, and on almost every circuit board. A laptop contains a dozen or more, each feeding a different part.',
    engineer: 'The supply is the part of a design that fails most quietly. You choose between two families, one simple and warm, one efficient and busy, and the choice sets the heat, the noise and the battery life of the whole product.',
  },
  simple: [
    { type: 'statement', text: 'Imagine filling a glass from a tap whose pressure keeps changing, while the water in the glass must stay exactly at the line.' },
    'You have two ways to do it. In the first, you keep your hand on the tap and turn it a little all the time. When the pressure rises, you close it a bit. When somebody drinks, you open it. The level never moves. This is a **linear** regulator. It works like a resistor that adjusts itself, and like every resistor it gets warm: the extra pressure is turned into heat.',
    'In the second way you do not hold the tap half open. You open it fully for a moment, close it completely, and open it again, very quickly. A bucket in between evens out the splashes. By changing how long the tap stays open you set the level. This is a **switching** regulator. A tap that is fully open or fully closed wastes almost nothing.',
    'So why does anybody use the first way? Because it is simple, cheap and quiet. The second way splashes. If you only need a few drops, or the pressure is already nearly right, a hand on the tap is the better answer.',
  ],
  fundamentals: [
    { type: 'concepts', items: [
      { name: 'Input and output voltage', body: 'What arrives, and what the regulator promises. The input is a range, such as 3.0 to 4.2 volts from one lithium cell. The output is one number with a tolerance.' },
      { name: 'Dropout', body: 'How much higher the input must be than the output. A regulator with 1.2 volts of dropout needs at least 4.5 volts to make 3.3. Below that, the output sinks together with the input.' },
      { name: 'LDO', body: 'A linear regulator with a small dropout, often a few tenths of a volt. It is made for batteries, where every tenth counts.', term: 'ldo' },
      { name: 'Buck converter', body: 'The common switching regulator that lowers a voltage. A switch, a coil and a capacitor do the work.', term: 'buck' },
      { name: 'Ripple', body: 'The small wave that is left on the output. A linear regulator leaves very little. A switching one always leaves some.', term: 'ripple' },
      { name: 'Quiescent current', body: 'What the regulator uses for itself. It matters little in a lamp and very much in a sensor that sleeps for months.' },
    ] },
    'The heat of a linear regulator is easy to work out. The full load current flows through it, and the regulator has to hold back the difference between input and output. **Heat is that difference times the current.** Turn the knobs and see how quickly it stops being harmless.',
    { type: 'formula', tex: 'P = (V_{in} - V_{out})\\, I', inputs: [
      { symbol: 'V_in', name: 'input voltage', unit: 'V', min: 5, max: 24, step: 0.5, value: 12 },
      { symbol: 'V_out', name: 'output voltage', unit: 'V', min: 1, max: 5, step: 0.1, value: 5 },
      { symbol: 'I', name: 'load current', unit: 'A', min: 0.001, max: 1, value: 0.5, log: true },
    ], result: { symbol: 'P', name: 'heat in the regulator', unit: 'W', of: (v) => Math.max(0, v.V_in - v.V_out) * v.I }, say: (v, p) => `Of every 100 joules from the source, ${Math.round((Math.min(v.V_out, v.V_in) / v.V_in) * 100)} reach the load. ${p > 1.5 ? 'This needs a heat sink, or a switching regulator.' : p > 0.4 ? 'A small package will get noticeably hot. Check it.' : 'A small package can cope with this.'}` },
  ],
  inside: [
    'A linear regulator is a feedback loop with four parts. Follow what it does when a chip suddenly wants more current.',
    { type: 'walk', title: 'Keeping 3.3 volts', diagram: {
      label: 'A pass transistor between input and output, a divider that measures the output, an error amplifier that compares it with a reference and steers the transistor.',
      nodes: { input: ['Input, 5 V', 0, 0, 'matter'], pass: ['Pass transistor', 1, 0, 'matter'], output: ['Output, 3.3 V', 2, 0, 'machines'], load: ['Chip', 3, 0, 'logic'], amp: ['Error amplifier', 1, 1, 'code'], divider: ['Divider', 2, 1, 'matter'], cap: ['Output capacitor', 3, 1, 'matter'], ref: ['Reference', 0, 1, 'connection'] },
      links: ['input>pass', 'pass>output', 'output>load', 'output>divider: a share', 'divider>amp', 'ref>amp: 1.25 V', 'amp>pass: more, less', 'cap<>load'],
    }, steps: [
      { title: 'All calm', body: 'The transistor is partly open. It lets through exactly what the chip uses and holds back the other 1.7 volts as heat.', technical: 'The pass element works in its linear region. At 100 mA it dissipates 1.7 V × 0.1 A = 0.17 W.', at: ['input', 'pass', 'output', 'load'] },
      { title: 'The chip wakes up', body: 'It needs ten times the current, at once. The regulator is not that quick. For a few millionths of a second the capacitor supplies the difference.', technical: 'The loop has a bandwidth of some tens or hundreds of kilohertz. Until it reacts, the dip is about I·t/C plus I·ESR.', at: ['load', 'cap'] },
      { title: 'The output sinks a little', body: 'Two resistors pass a fixed share of the output to an amplifier. That share is now slightly too small.', technical: 'With a 1.25 V reference, the output is 1.25 V × (1 + R1/R2). The feedback resistors set the voltage.', at: ['output', 'divider', 'amp'] },
      { title: 'Compare', body: 'The amplifier compares it with a reference: a small voltage that is the same whether it is hot or cold.', technical: 'Usually a band-gap reference. It adds two effects of a silicon junction whose changes with temperature cancel each other.', at: ['ref', 'amp', 'divider'] },
      { title: 'Correct', body: 'It opens the transistor further. More current gets through, the output rises, and the correction stops by itself when the share is right again.', technical: 'This is negative feedback. The output capacitor and its resistance are part of the loop, so an unsuitable capacitor can make a regulator oscillate.', at: ['amp', 'pass', 'output'] },
    ] },
    'A switching regulator has the same reference, divider and amplifier. Only the last step is different. The amplifier does not open a transistor halfway. It decides **how long** a switch stays closed in each cycle. A coil and a capacitor then turn the pulses into a steady voltage.',
  ],
  deep: [
    ...simply(
      'How does chopping lower a voltage without wasting it? Think of a heavy flywheel that you push for a moment, then let run, then push again. It turns steadily although you push in bursts. The **coil** in a switching regulator is that flywheel: its current does not like to change. When the switch opens, the coil keeps the current going, and the energy that was stored in it goes to the output and not into heat.',
      'This has a surprising result. A charger that gives 5 volts and 1 amp takes only about half an amp from 12 volts. The power is nearly the same on both sides, so when the voltage goes down, the available current goes up. A linear regulator cannot do that. One amp out means one amp in.',
      'And the wall socket? Its voltage is far too high and changes direction fifty or sixty times a second. A charger first turns it into a steady high voltage with diodes and a capacitor. A fast switch and a small transformer then bring it down, and keep the dangerous side apart from the side you touch.',
      { type: 'expand', title: 'Why are there so many voltages on one board?', text: 'Each part has its own favourite. A modern processor core runs at about 1 volt, because less voltage means less heat. Memory wants a little more, sensors and flash often 1.8 or 3.3 volts, and a USB port must supply 5. So a board has several regulators, one for each [[voltage]]. Engineers call each of these supplies a rail.' },
    ),
    ...technically(
      '**Efficiency.** A linear regulator can never be better than V_out/V_in. From 5 V to 3.3 V that is 66%, from 12 V to 3.3 V only 28%. From 3.6 V to 3.3 V it is 92%, as good as many converters. That is why an LDO on a nearly matching voltage is no compromise.',
      '**Dropout.** The LM1117, found on countless hobby boards, needs typically 1.2 V at 800 mA. From a lithium cell between 4.2 and 3.0 V it cannot hold 3.3 V at all, not even when the cell is full. An LDO built around a PMOS transistor behaves like a small resistor when it is fully open, so its dropout is R_on × I and shrinks with the load.',
      '**Temperature.** What matters in the end is the temperature of the silicon. Every package has a thermal resistance from chip to surrounding air, in degrees for each watt:',
      { type: 'formula', tex: 'T_J = T_A + P\\, R_{\\theta JA}', inputs: [
        { symbol: 'T_A', name: 'air around it', unit: '°C', min: 0, max: 85, value: 40 },
        { symbol: 'P', name: 'heat', unit: 'W', min: 0.01, max: 3, value: 0.85, log: true },
        { symbol: 'R_θJA', name: 'thermal resistance, °C for each watt', unit: '', min: 20, max: 250, value: 61.6, step: 0.1 },
      ], result: { symbol: 'T_J', name: 'temperature of the chip', unit: '°C', of: (v) => v.T_A + v.P * v['R_θJA'] }, say: (_, t) => (t > 125 ? 'Above 125 °C, the usual limit. The regulator will shut itself down or age quickly.' : t > 100 ? 'Within the limit of 125 °C, but with little margin for a warm day in a closed case.' : 'Comfortable.') },
      'The defaults are an LM1117 in its SOT-223 package, for which the datasheet gives 61.6 °C/W, making 3.3 V from 5 V at half an amp. The figure holds for a standard test board. A smaller copper area makes it worse.',
      '**Stability.** The same datasheet asks for at least 10 µF at the output if a tantalum capacitor is used, and gives a range for its [[esr|series resistance]]. Older regulators need that resistance to stay stable, so replacing the part with a modern ceramic one can make them oscillate. Always read this line.',
      '**From AC.** A rectifier and a capacitor give a voltage near the peak of the sine wave, 1.41 times its effective value, less one or two diode drops. Between the peaks the capacitor alone feeds the load. Its ripple is roughly ΔV = I/(2·f·C) for a full-wave rectifier. A regulator then needs its dropout **below the lowest point of the ripple**, not below the average.',
      '**A common pair.** For sensitive circuits, engineers use both. A buck converter lowers 12 V to 3.6 V efficiently, and an LDO makes a quiet 3.3 V from it. The ability of the LDO to hold back ripple, its PSRR, is large at low frequencies and falls at higher ones, so check it at the switching frequency.',
    ),
  ],
  world: [
    { type: 'examples', items: [
      { title: 'A development board', body: 'The small three-legged part beside the USB socket makes 3.3 volts from 5. It is usually a linear regulator, and it is the reason why the board gets warm when you connect too much.', to: '/engineering/handbook/voltage-regulator' },
      { title: 'Smartphone', body: 'One power management chip contains many regulators of both kinds. Buck converters feed the hungry processor, LDOs the quiet camera and radio circuits.', to: '/how-things-work/smartphone' },
      { title: 'Smartwatch', body: 'The converter must be efficient when almost nothing is happening. Parts for this job use less than a millionth of an amp for themselves.', to: '/how-things-work/smartwatch' },
      { title: 'Electric car', body: 'A converter turns the high voltage of the traction battery into about 12 volts for lights, locks and computers.', to: '/how-things-work/electric-car' },
    ] },
    'You can try the first half of the journey yourself. The lab has an experiment in which you turn AC into DC and decide how smooth is smooth enough, with a real calculation behind every curve.',
  ],
  parts: [
    { type: 'explorer', diagram: {
      label: 'A small supply: adapter, protection, input capacitor, buck converter, output capacitor, LDO, and three loads.',
      nodes: { source: ['Adapter, 12 V', 0, 0, 'matter'], protect: ['Protection', 1, 0, 'connection'], cin: ['Input capacitor', 2, 0, 'matter'], buck: ['Buck, 5 V', 2, 1, 'code'], ldo: ['LDO, 3.3 V', 1, 1, 'matter'], supervisor: ['Supervisor', 0, 1, 'logic'], motor: ['Motor', 2, 2, 'machines'], mcu: ['Microcontroller', 1, 2, 'code'] },
      links: ['source>protect', 'protect>cin', 'cin>buck', 'buck>ldo: 5 V', 'buck>motor', 'ldo>mcu: 3.3 V', 'ldo>supervisor', 'supervisor>mcu: reset'],
    }, components: [
      { id: 'source', name: 'Adapter', purpose: 'Provides the energy.', how: 'It says 12 volts, but means a range. Plan for its worst values, and for somebody plugging in the wrong one.', inputs: 'Mains', outputs: 'About 12 V DC', connects: 'The protection', common: '5, 9, 12, 19 or 24 V', topic: 'ac-dc' },
      { id: 'protect', name: 'Protection', purpose: 'Stops wrong polarity, surges and short circuits.', how: 'A fuse, a transistor or diode against reversed wires, and a part that short-circuits brief spikes.', technical: 'Place it first. Everything behind it can then be chosen for normal conditions.', inputs: 'Whatever arrives', outputs: 'Only what is allowed', connects: 'Adapter and input capacitor', common: 'Fuse, P-channel MOSFET, TVS diode', topic: 'circuit-protection' },
      { id: 'cin', name: 'Input capacitor', purpose: 'Delivers the current pulses of the converter.', how: 'A buck converter does not draw a steady current. It takes gulps. The capacitor must sit right beside it.', technical: 'Check its ripple current rating, and for ceramic parts the capacitance that is left at 12 V.', inputs: 'A steady current', outputs: 'Pulses', connects: 'The switch of the converter', common: '10 to 100 µF', topic: 'capacitors-inductors' },
      { id: 'buck', name: 'Buck converter', purpose: 'Lowers 12 V to 5 V with little loss.', how: 'It chops the input at a high frequency and smooths the pulses with a coil.', technical: 'The LM2596, an old and slow example at 150 kHz, reaches typically 80% at 12 V in, 5 V out and 3 A. Modern synchronous parts exceed 90%.', inputs: '12 V', outputs: '5 V with a little ripple', connects: 'Motor and LDO', common: '0.1 to 3 MHz', topic: 'switching-converters' },
      { id: 'ldo', name: 'LDO', purpose: 'Makes a quiet 3.3 V for the logic.', how: 'It burns off 1.7 volts, which is acceptable because the microcontroller needs little current.', inputs: '5 V', outputs: '3.3 V', connects: 'Microcontroller and supervisor', common: '100 to 500 mA', topic: 'power-regulation' },
      { id: 'supervisor', name: 'Supervisor', purpose: 'Holds the chip in reset until the supply is good.', how: 'It watches the voltage. If it sinks below a limit, it stops the processor before the processor starts to make mistakes.', technical: 'Often built in, as brown-out detection. Its threshold must lie above the lowest voltage at which the chip still works at its present clock.', inputs: 'The 3.3 V rail', outputs: 'A reset signal', connects: 'The reset pin', common: 'A threshold around 2.9 V for a 3.3 V rail', topic: 'hardware-debugging' },
      { id: 'motor', name: 'Motor', purpose: 'Uses most of the power.', how: 'It starts with a large gulp and sends noise back. Give it its own path from the converter.', inputs: '5 V and a control signal', outputs: 'Movement', connects: 'The converter, not the LDO', topic: 'actuators' },
      { id: 'mcu', name: 'Microcontroller', purpose: 'Decides.', how: 'It needs a clean, steady 3.3 V and a small capacitor at every supply pin.', inputs: '3.3 V and a clean start', outputs: 'Decisions', connects: 'Everything', common: '1.8 to 3.6 V', topic: 'mpu-vs-mcu' },
    ] },
  ],
  system: [
    'How do engineers choose? With a list of rails, and five questions for each. How low can the input fall? What current is needed, on average and at the peak? How much heat follows? How much noise may remain? And how much may the regulator use while the device sleeps?',
    { type: 'mermaid', label: 'A decision tree for choosing between a linear regulator, a buck converter, a boost converter and a buck-boost converter.', caption: 'A first choice. The datasheet has the last word.', code: 'flowchart TD\n  A["Is the input always higher than the output?"] -- "no, always lower" --> B["Boost converter"]\n  A -- "sometimes" --> C["Buck-boost converter"]\n  A -- "yes" --> D["Heat = difference × current. More than about 0.5 W?"]\n  D -- "yes" --> E["Buck converter"]\n  D -- "no" --> F["Battery device that is awake for long?"]\n  F -- "yes" --> E\n  F -- "no" --> G["Linear regulator or LDO"]\n  E --> H["Sensitive load? Add an LDO behind it"]' },
    ...technically('The order in which rails appear can matter too. Many processors ask for the core voltage before the input and output voltage, and power down in reverse. A chain of “power good” outputs, each enabling the next regulator, is the simple way. A power management chip does the same with a stored sequence.'),
    ...simply('Take the drawing above. The motor is fed directly from the converter, because it needs strength and does not mind noise. The microcontroller gets the quiet supply. That is the whole art of it: give each part what it needs, and do not let the loud ones disturb the quiet ones.'),
  ],
  security: [
    'A supply can fail in ways that look like something else. A program that crashes only when the motor starts is usually not a software fault.',
    { type: 'concepts', items: [
      { name: 'Brown-out', body: 'The voltage sinks for a moment, not far enough to switch off, but far enough to confuse the processor. A supervisor turns this into a clean restart.' },
      { name: 'Overheating', body: 'Most regulators switch themselves off when they are too hot, then cool down and try again. The device blinks on and off for no visible reason. Touching the part, carefully, tells you a lot.' },
      { name: 'A short at the output', body: 'A good regulator limits its current. The feedback parts are worth a thought as well: if the upper resistor of the divider breaks, the regulator believes that its output is zero and rises to nearly its full input voltage.' },
      { name: 'Deliberate dips', body: 'A very short, planned dip can make a chip skip an instruction, perhaps the one that checks a password. Chips for payment and locks watch their own supply and stop when it looks wrong.' },
    ] },
    'Everything here stays on the low-voltage side. The part of a charger that is connected to the mains is dangerous even after it has been unplugged. Buy that part finished and approved.',
  ],
  takeaways: [
    'A regulator holds a voltage steady while its input and its load change. It does so by measuring, comparing and correcting.',
    'A linear regulator turns the difference into heat: input minus output, times current.',
    'A switching regulator chops and smooths. It wastes little, but it makes noise and needs more parts.',
    'The input must stay above the output by at least the dropout, even at the lowest point of the ripple or battery.',
    'Many designs use both kinds: a converter for efficiency, and a linear regulator behind it for quiet.',
  ],
  check: { questions: [
    ask('heat', 'choice', 'A linear regulator makes 5 V from 9 V for a load of 0.5 A. How much heat does it produce?',
      wrong('2.5 W', 'That is what the load receives: 5 V times 0.5 A.'),
      right('2 W', 'The regulator holds back 4 V at 0.5 A.'),
      wrong('4.5 W', 'That is the total power taken from the 9 V source. Only part of it stays in the regulator.')),
    ask('dropout', 'scenario', 'A sensor runs from one lithium cell, between 4.2 and 3.0 V, through a 3.3 V regulator with a dropout of 1.1 V. After an hour it starts to misbehave. Why?',
      right('The cell never reaches the 4.4 V that the regulator needs, so the output is not regulated', 'The regulator needs 3.3 plus 1.1 volts, and even a full cell has only 4.2. The output follows the battery down.'),
      wrong('The regulator is too hot', 'With so little voltage across it there is hardly any heat. A lack of voltage is the problem here.'),
      wrong('The battery is too strong', 'A cell only gives the current that the load asks for. A larger one lasts longer and does no harm.')),
    ask('switching', 'concept', 'Why does a switching regulator waste less than a linear one?',
      wrong('It uses a lower current', 'The load gets the same current from both. What differs is where the surplus goes.'),
      wrong('Its transistor is larger', 'Size helps a little. The main reason is how the transistor is used.'),
      right('Its transistor is either fully on or fully off', 'Fully on there is hardly any voltage across it, fully off there is no current through it. Either way the product, the heat, is small.')),
    ponder('choose', 'practice', 'Your device has a 12 V supply. It needs 3.3 V for a microcontroller that uses 30 mA, and 5 V for a strip of lights that uses 2 A. Plan the regulators and give your reasons.', 'For the lights: 7 V times 2 A would be 14 W of heat in a linear regulator, so use a buck converter from 12 to 5 V. For the microcontroller: from 12 V a linear regulator would lose 8.7 V times 30 mA, about 0.26 W, which is possible but warm. From the 5 V rail it loses only 1.7 V times 30 mA, about 50 mW. So put a small LDO behind the converter. It also keeps the ripple away from the microcontroller.'),
    ponder('ldo-good', 'choice', 'A colleague says linear regulators are out of date. Give one case where they are the better choice.', 'When input and output are close together or the current is small. From 3.6 to 3.3 V a linear regulator is about 92% efficient, needs two capacitors and makes no switching noise. For a few milliamps, the heat does not matter either. Sensitive circuits such as microphones, radios and precise converters like the quiet supply.'),
  ] },
  related: [
    { label: 'Plan a regulated supply', to: '/engineering/design/regulated-supply', why: 'Enter your voltages and current, and compare both kinds with real numbers.' },
    { label: 'Design a small power supply', to: '/lab/circuit-design/design-supply', why: 'Turn AC into DC in the lab, and choose how smooth it must be.' },
    { label: 'Voltage regulator', to: '/engineering/handbook/voltage-regulator', why: 'What to look for in the datasheet, and how regulators fail.' },
    { label: 'Turn AC into DC', to: '/lab/electronics/rectifier', why: 'What a diode does to a sine wave, on a working oscilloscope.' },
  ],
  references: [
    cite('lm1117', 'Dropout voltage, thermal resistance and the capacitor an LM1117 needs.'),
    cite('lm7805', 'How a classic fixed regulator limits its current and its temperature.'),
    cite('lm2596', 'Switching frequency and typical efficiency of a simple buck converter.'),
    cite('tps62840', 'How little current a modern converter for wearables uses for itself.'),
  ],
} satisfies Lesson
