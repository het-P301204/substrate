import type { Lesson } from '../../types'
import { cite } from '../../sources'
import { ask, ponder, right, simply, technically, wrong } from '../../write'

export default {
  id: 'reading-a-datasheet',
  intro: {
    what: 'A [[datasheet]] is the document in which a manufacturer says what a part does, how much it can bear, and under which conditions those numbers hold. It may have four pages or a thousand, and you will read perhaps five percent of it.',
    why: 'Parts with the same name behave differently, and two copies from one bag do too. The datasheet tells you what every copy is guaranteed to do. A design that rests on that works for the thousandth unit as well as for the first.',
    problem: 'The front page is an advertisement. The large, attractive number at the top is usually true only under conditions you will never have. The limits that will really stop you are further back, in small print and with footnotes.',
    where: 'Before every part you choose, every substitute you accept, and every fault that appears only when it is hot. The makers publish them for free.',
    engineer: 'Reading datasheets is the skill that separates copying a circuit from designing one. It is also how you defend a decision: not “it worked on my desk”, but “it is guaranteed to, up to 70 degrees”.',
  },
  simple: [
    { type: 'statement', text: 'Think of the label inside a jacket. It tells you what it is made of, how to wash it, and what will ruin it.' },
    'A datasheet has the same three things. **What it is**: a short description and a drawing of its legs. **How to use it well**: the range in which it does what it promises. **What will ruin it**: limits that you must never pass, not even for a moment.',
    'The mistake nearly everyone makes is to mix up the last two. If a lift says “maximum 8 persons”, it does not mean that you should always ride with eight, and it certainly does not mean that nine is fine if you are quick. The ruin limits are cliffs. You plan your path well away from them.',
    'The second mistake is to believe the middle number. Many lines have three: at least, typically, at most. The **typical** one describes an average part on a pleasant day. Yours may not be average. When you depend on a number, take the one at the unfavourable end.',
    'And always look at the **conditions**. “Uses 1 watt” is worth nothing until you know at which voltage, at which temperature, and doing what. In a datasheet the conditions stand in the same row, a little to the left.',
  ],
  fundamentals: [
    { type: 'concepts', items: [
      { name: 'Absolute maximum ratings', body: 'Beyond these the part may be damaged for good. They are not a promise that it works there, only that it probably survives.' },
      { name: 'Recommended operating conditions', body: 'The range in which the rest of the datasheet is true. Your design should live here.' },
      { name: 'Electrical characteristics', body: 'The table of promises, with columns for minimum, typical and maximum, and the test conditions for each.' },
      { name: 'Typical characteristics', body: 'Graphs measured on sample parts. They show shapes and trends. They guarantee nothing.' },
      { name: 'Thermal resistance', body: 'How many degrees the inside gets warmer for each watt. It turns power into temperature.' },
      { name: 'Derating', body: 'Allowing less than the maximum when it is warm, or simply to live longer.' },
    ] },
    'Take the smallest example there is, an ordinary red lamp, the WP7113ID. Its table of limits says 30 milliamps of steady current, and 5 volts backwards. Its table of promises says that at 10 milliamps it needs typically 1.9 volts and at most 2.3.',
    'You need all four. The 30 tells you what never to do. The 1.9 tells you about how much current your resistor will give. The 2.3 tells you what happens with the least friendly lamp in the bag: a little less light. And the 5 volts backwards tells you that connecting it the wrong way round to a 9 volt battery is not harmless.',
  ],
  inside: [
    'Here is an order that works for any part. It takes ten minutes, and it saves boards.',
    { type: 'walk', title: 'Ten minutes with a datasheet', diagram: {
      label: 'The sections of a datasheet, in reading order: front page, absolute limits, promises, graphs, package and layout advice.',
      nodes: { front: ['Front page', 0, 0, 'code'], pins: ['Pins and package', 1, 0, 'connection'], limits: ['Absolute limits', 2, 0, 'matter'], table: ['Characteristics', 2, 1, 'logic'], graphs: ['Graphs', 1, 1, 'logic'], heat: ['Thermal data', 0, 1, 'matter'], notes: ['Application notes', 0, 2, 'code'], errata: ['Footnotes, revision', 1, 2], decision: ['Your decision', 2, 2, 'machines'] },
      links: ['front>pins', 'pins>limits', 'limits>table', 'table>graphs', 'graphs>heat', 'heat>notes', 'notes>errata', 'errata>decision'],
    }, steps: [
      { title: 'Is it the right document?', body: 'Check the exact part number, with every letter at the end. The letters choose the package, the voltage or the grade.', technical: 'Families share a sheet. The ordering table near the end decodes the suffix. Look for “obsolete” or “not recommended for new designs” as well.', at: ['front'] },
      { title: 'Which leg is which?', body: 'Look at the drawing, and read whether it shows the part from above or from below. Then compare it with the part in your hand.', technical: 'Two parts with the same name from two makers can have different pin orders. The 2N2222 family is famous for it.', at: ['pins'] },
      { title: 'Where are the cliffs?', body: 'Compare the absolute limits with the worst that your circuit can do, including the moment of switching on.', technical: 'Each limit holds alone. Reaching maximum voltage, current and temperature at the same time is far beyond what the part can take.', at: ['limits'] },
      { title: 'What is promised, and when?', body: 'Find the two or three lines your design depends on. Read the conditions. Take the unfavourable column.', technical: 'If your condition is not in the table, there is no promise. A MOSFET specified at 5 V on the gate says nothing about 3.3 V.', at: ['table'] },
      { title: 'How does it change?', body: 'The graphs show what happens with heat, current and time. Use them to see the direction, not to read off a guarantee.', technical: 'Check whether the axes are logarithmic. A straight line there is a power law, and a small distance can be a factor of ten.', at: ['graphs'] },
      { title: 'How hot will it get?', body: 'Work out the power, multiply by the thermal resistance, and add the temperature of its surroundings.', technical: 'Which thermal resistance? “Junction to ambient” holds without a heat sink, on the board described in a footnote. “Junction to case” is only the first part of the way.', at: ['heat', 'table'] },
      { title: 'What does the maker advise?', body: 'The last pages often contain a finished circuit, a layout and the reasons for both. Someone has already made the mistakes for you.', at: ['notes', 'errata', 'decision'] },
    ] },
  ],
  deep: [
    ...simply(
      'Now a real case. You want to switch a 3 amp motor and find a power transistor, the FQP30N06L. The front page shouts **32 amps, 60 volts**. Ten times what you need. Finished?',
      'Look again. The 32 amps hold while the metal back of the transistor is kept at 25 degrees. That takes a large block of metal and a fan. On its own in the air it can get rid of only about two watts. The real question is therefore not “how many amps” but “how much heat”.',
      'The table promises a resistance of at most 0.045 ohms with 5 volts on the gate. Three amps through that make 0.4 watts. Every watt warms it by up to 62.5 degrees, so it gets 25 degrees warmer than the air. Comfortable. The answer is yes, but for a different reason than the one on the front page.',
      { type: 'expand', title: 'What if my part has no datasheet?', text: 'Then you do not know what it is. Modules from marketplaces often have none. Look at the chips on them, read the markings with a magnifier, and look those up. If the maker cannot be found at all, use the part for learning and not for anything that must be safe.' },
    ),
    ...technically(
      'The temperature inside is the number that everything else depends on:',
      { type: 'formula', tex: 'T_J = T_A + P \\cdot R_{\\theta JA}', inputs: [
        { symbol: 'T_A', name: 'temperature around the part', unit: '°C', min: -20, max: 85, step: 1, value: 25 },
        { symbol: 'P', name: 'power turned into heat', unit: 'W', min: 0.01, max: 5, value: 0.405, log: true },
        { symbol: 'R_θ', name: 'thermal resistance, in degrees per watt', unit: '', min: 1, max: 400, value: 62.5, log: true },
      ], result: { symbol: 'T_J', name: 'temperature of the silicon', unit: '°C', of: (v) => v.T_A + v.P * v.R_θ }, say: (_, t) => (t > 175 ? 'Beyond the limit of nearly every silicon part. Expect it to fail. It needs less power or a heat sink.' : t > 150 ? 'Beyond the limit of most parts, which is 150 °C. Some power transistors allow 175 °C.' : t > 110 ? 'Allowed for many parts, but it will age quickly, and you will burn your finger.' : 'A comfortable temperature for silicon.') },
      'Turn it round to see what the front page really means. The FQP30N06L allows 175 °C inside. Without a heat sink in 25 °C air it may waste (175 − 25) / 62.5 = 2.4 W. With 0.045 Ω that corresponds to 7.3 A, and since the resistance itself rises to nearly double when hot, the honest figure is about 5 A. The headline said 32.',
      'A second example, for the difference between columns. The P2N2222A has a current gain that is given as 100 to 300 at 150 mA with 10 V across it. In the next line, with only 1 V across it, the minimum is 50. At 500 mA it is 40. Whoever designs with “gain 300, it says so” builds a switch that works with some transistors and not with others. The line for saturation is the one to use: 0.3 V at most, at 150 mA, **if** you provide 15 mA of base current.',
      { type: 'equation', tex: 'P_{max}(T) = P_{25} - k\\,(T - 25)', where: [{ symbol: 'P₍₂₅₎', meaning: 'power allowed at 25 °C, for the P2N2222A 625 mW' }, { symbol: 'k', meaning: 'derating factor, here 5 mW for each degree' }, { symbol: 'T', meaning: 'temperature around the part' }] },
      'At 70 °C inside a closed case, that leaves 625 − 5 × 45 = 400 mW. It is the same statement as a thermal resistance of 200 °C/W, written differently. Two ways to say one thing are a good chance to check your reading.',
      { type: 'expand', title: 'Characterised, tested or designed?', text: 'Look at the notes under the table. “Tested in production” means every part was measured. “Guaranteed by design” means that nobody measures it, but the maker is confident. “Typical” means neither. For a safety function, ask which one your number is.' },
    ),
  ],
  world: [
    { type: 'examples', items: [
      { title: 'A regulator that shuts down', body: 'A board works on the desk and fails in summer. The datasheet of its regulator explains it: at 150 °C inside, it switches itself off. The sum with the thermal resistance would have shown it before the board was ordered.', to: '/engineering/handbook/voltage-regulator' },
      { title: 'A sensor with four decimals', body: 'Resolution, accuracy and noise stand in three different lines. The BME280 reports temperature in hundredths of a degree, which says nothing about whether it is right.', to: '/engineering/handbook/temperature-sensor' },
      { title: 'A capacitor that is not there', body: 'Small ceramic capacitors lose capacitance when voltage is applied. The graph is in the datasheet. The number on the label is not wrong, only measured without voltage.', to: '/engineering/handbook/capacitor' },
      { title: 'Substitutes', body: 'When a part is sold out, the substitute is found by comparing datasheets line by line. The name of the package and the headline current are never enough.' },
    ] },
  ],
  parts: [
    'The table of characteristics is the heart of it. This is how one line is built, taken from the FQP30N06L.',
    { type: 'explorer', diagram: {
      label: 'One row of a characteristics table: symbol, parameter, conditions, minimum, typical, maximum and unit.',
      nodes: { symbol: ['R_DS(on)', 0, 0, 'code'], name: ['On-resistance', 1, 0, 'code'], cond: ['Gate 5 V, 16 A', 2, 0, 'matter'], min: ['Minimum: –', 0, 1], typ: ['Typical: 0.035', 1, 1, 'connection'], max: ['Maximum: 0.045', 2, 1, 'logic'], unit: ['Unit: Ω', 1, 2] },
      links: ['symbol>name', 'name>cond', 'cond>max', 'min>typ', 'typ>max', 'max>unit'],
    }, components: [
      { id: 'symbol', name: 'Symbol', purpose: 'A short name for the quantity.', how: 'The letters below the line say between which connections, and in which state.', technical: 'V_GS(th) is gate to source, at threshold. I_DSS is drain to source with the gate shorted to the source. Symbols differ a little between makers.', inputs: 'A convention', outputs: 'A name to search for', connects: 'The graphs use the same symbol', topic: 'component-datasheets' },
      { id: 'name', name: 'Parameter', purpose: 'Says in words what was measured.', how: 'Watch for “static”, “pulsed” or “per channel”. One word can change the number by a factor of ten.', inputs: 'What was measured', outputs: 'What you may compare', connects: 'Its symbol and its conditions', topic: 'component-datasheets' },
      { id: 'cond', name: 'Test conditions', purpose: 'Say when the number is true.', how: 'Here: 5 volts on the gate, 16 amps, and 25 degrees, which is written once above the table.', technical: 'Conditions are chosen for the tester, not for you. Large currents are applied as pulses, so that the part has no time to get warm.', inputs: 'Voltage, current, temperature', outputs: 'The limits of the promise', connects: 'Every number in its row', common: '25 °C, unless it says otherwise', topic: 'component-datasheets' },
      { id: 'min', name: 'Minimum', purpose: 'The least you can count on.', how: 'Empty here, because nobody minds a resistance that is lower than expected.', technical: 'For a gain or an output current, the minimum is the column you need.', inputs: 'Measurements of many parts', outputs: 'A guarantee', connects: 'Worst-case design', topic: 'component-datasheets' },
      { id: 'typ', name: 'Typical', purpose: 'What an average part does.', how: 'Good for a first estimate, and for judging how much margin the maker keeps.', inputs: 'Measurements of sample parts', outputs: 'An expectation, not a promise', connects: 'The graphs', topic: 'component-datasheets' },
      { id: 'max', name: 'Maximum', purpose: 'The most it will be.', how: 'No part they sell has more than 0.045 ohms, under these conditions.', technical: 'Here the maximum is about 30% above the typical value. For the threshold voltage, minimum and maximum are a factor of 2.5 apart.', inputs: 'The limit of the production test', outputs: 'A guarantee', connects: 'Worst-case design', topic: 'component-datasheets' },
      { id: 'unit', name: 'Unit', purpose: 'Tells milli from micro.', how: 'Read it twice. A table may change from nanoamps to microamps between two lines.', inputs: 'A prefix', outputs: 'A factor of a thousand', connects: 'Every number', topic: 'units-prefixes' },
    ] },
  ],
  system: [
    'Datasheets of several parts meet in your circuit, and the job is to make their promises fit together.',
    { type: 'mermaid', code: 'flowchart LR\n  R[What the circuit needs:\\nvoltage, current, speed, temperature] --> L[Compare with absolute limits:\\nkeep a margin]\n  L --> C[Compare with guaranteed values\\nat your conditions]\n  C --> H[Work out the heat]\n  H --> F{Everything fits?}\n  F -- no --> P[Next candidate]\n  P --> L\n  F -- yes --> W[Write down which three lines decided]', label: 'A flowchart for choosing a part by comparing needs with limits, guaranteed values and heat', caption: 'The last box is the one people skip. In two years somebody will ask why this part was chosen.' },
    'Two chips on one wire are the classic case. A 5 volt chip counts an input as high from perhaps 3 volts. A 3.3 volt chip promises at least 2.4 volts at its output. Each datasheet is fine alone. Together they do not guarantee anything, although it will probably work on your desk.',
    'For voltages and currents, a margin of 20 to 50 percent below the absolute limits is common practice. It allows for tolerances, warm days, and the spikes you have not measured.',
  ],
  security: [
    { type: 'concepts', items: [
      { name: 'Parts that lie', body: 'Counterfeit chips carry the right name and hold something else, or a rejected part. Buy from authorised distributors, and measure a few samples against the datasheet before you build a hundred.' },
      { name: 'Outdated documents', body: 'Datasheets are revised. The date is at the bottom of the page. A copy on some website can be ten years old, with a mistake that was corrected long ago.' },
      { name: 'What is not written', body: 'If a sheet does not say what happens below the minimum supply or when two inputs change at once, assume the worst. Attackers look for exactly these undefined states.' },
      { name: 'Protection features', body: 'For a microcontroller, search the sheet for “secure boot”, “read-out protection” and “debug”. What is not there cannot be added later.' },
    ] },
  ],
  takeaways: [
    'Absolute maximum ratings are cliffs, not targets. Design inside the recommended conditions.',
    'Take the guaranteed value at the unfavourable end, never the typical one, for anything that must work.',
    'A number without its test conditions means nothing.',
    'Headline currents assume perfect cooling. Work out the heat, then the temperature.',
    'Graphs show how things change. The table says what is promised.',
  ],
  check: { questions: [
    ask('abs-max', 'choice', 'A chip has an absolute maximum supply of 4.0 V and recommended conditions of 3.0 to 3.6 V. You have a fresh lithium cell with 4.2 V. What now?',
      wrong('Connect it. It is only 5% over', 'Beyond an absolute maximum there is no “only”. The part may die at once, or after a month.'),
      wrong('Connect it, once the cell has fallen below 4.0 V', 'It would survive, but between 3.6 and 4.0 volts nothing in the datasheet is promised.'),
      right('Put a regulator in between that keeps it within 3.0 to 3.6 V', 'That is the range in which the chip is guaranteed to work.')),
    ask('typical', 'choice', 'You design the current of an LED with its typical forward voltage. When is that acceptable?',
      right('When a little more or less light does not matter', 'With a few volts across the resistor, the current changes only slightly between the best and the worst lamp.'),
      wrong('Always, because typical means most parts', 'It means an average. For a safety lamp you would use the maximum.'),
      wrong('Never. Typical values are useless', 'They are good for estimates. They are just not promises.')),
    ask('hot-part', 'scenario', 'A small transistor with 350 °C/W has to waste 0.3 W inside a closed case at 50 °C. Its limit is 150 °C. What do you do?',
      wrong('Nothing, 0.3 W is very little', 'Times 350 it is 105 degrees. On top of 50 that makes 155 °C, beyond its limit.'),
      right('Choose another part or package, or waste less', 'It would reach 155 °C. A larger package with 100 °C/W would stay at 80 °C.'),
      wrong('Drill holes in the case', 'It may help a little, but you would be trusting luck with a part that is over its limit.')),
    ponder('conditions', 'concept', 'Two regulators both say “95% efficient” on the front page. Why can one of them still be twice as bad in your product?', 'Efficiency depends on input voltage, output voltage and load. The front page shows the best point, perhaps 1 amp from a voltage only a little higher than the output. If your product sleeps most of the time and uses 50 microamps, the regulator’s own consumption dominates, and one of the two may be at 90% there and the other at 40%. The graph of efficiency against load, at your voltages, is the honest comparison.'),
    ponder('find-it', 'practice', 'Open the datasheet of the P2N2222A from the sources below. Find its greatest collector current, its guaranteed gain at 150 mA, its saturation voltage, and how much power it may waste at 25 °C.', 'Collector current: 600 mA, in the table of maximum ratings. Gain at 150 mA: 100 to 300 with 10 V across it, but only 50 at least with 1 V. Saturation voltage: at most 0.3 V at 150 mA, if 15 mA flow into the base. Power: 625 mW in still air, and 5 mW less for each degree above 25. If you found all four with their conditions, you can read a datasheet.'),
  ] },
  related: [
    { label: 'Design a transistor switch', to: '/engineering/design/transistor-switch', why: 'Uses the saturation line and the thermal resistance you have just learned to find.' },
    { label: 'Handbook of components', to: '/engineering/handbook', why: 'For each kind of part, the few numbers that matter.' },
    { label: 'Design an indicator for 12 V', to: '/lab/circuit-design/design-indicator', why: 'Choose values that respect limits, and test them on a bench.' },
  ],
  references: [
    cite('fqp30n06l', 'Limits, on-resistance and thermal resistance of the example transistor.'),
    cite('p2n2222', 'Gain, saturation voltage and derating of a small transistor.'),
    cite('redLed', 'Forward voltage and limits of an ordinary red LED.'),
    cite('dcBias', 'Why a ceramic capacitor loses capacitance when voltage is applied.'),
  ],
} satisfies Lesson
