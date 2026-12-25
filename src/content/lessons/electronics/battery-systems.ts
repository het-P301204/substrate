import type { Lesson } from '../../types'
import { cite } from '../../sources'
import { ask, ponder, right, simply, technically, wrong } from '../../write'

export default {
  id: 'battery-systems',
  intro: {
    what: 'A battery system is more than a cell. It is the cell, a charger that fills it correctly, a protection circuit that guards it, and a way to tell how full it is. In small devices all of this fits beside a coin.',
    why: 'Lithium cells store a lot of energy in little space, but they are strict. A little too much voltage, too much current or too much cold while charging, and they age quickly or become dangerous.',
    problem: 'Older rechargeable batteries forgave mistakes but were heavy and emptied themselves in a drawer. Lithium-ion made phones, earbuds and electric cars possible. The price is electronics that never look away.',
    where: 'In your phone, watch, laptop, toothbrush, drill and bicycle. A phone has one cell. An electric car has hundreds or thousands of them, each watched.',
    engineer: 'You will be asked two questions about every portable product: how long does it last, and can it burn? The first is arithmetic that you can do before anything is built. The second is a set of rules that you never bend.',
  },
  simple: [
    { type: 'statement', text: 'Picture a bookshelf on each side of a room, and a crowd of small visitors who move from one to the other.' },
    'The visitors are **lithium ions**. When the cell is full, they all sit in the shelf on one side. When you use the cell, they wander through the room to the other shelf. They cannot carry anything with them, so for each ion an electron has to take the long way round, through your device. That is the current you use.',
    'Charging pushes them back. You must not hurry them too much, or they pile up in front of the shelf instead of finding a place in it. And you must not push when the shelf is full. That is why charging has two halves. First the charger gives a **steady current**. When the cell reaches its highest voltage, the charger holds **that voltage** and the current slowly fades. When it is almost gone, the cell is full.',
    'It also explains something you have seen. The first half of a charge is quick, and the last few per cent take forever. Nothing is wrong. The visitors are looking for the last free places.',
    'A second circuit stands guard. It does nothing on a normal day. If the charger fails, the device shorts, or the cell is nearly empty, it simply disconnects the cell.',
  ],
  fundamentals: [
    { type: 'concepts', items: [
      { name: 'Cell and battery', body: 'A cell is one unit, about 3.6 volts for lithium-ion. A battery is one or more cells with their electronics.' },
      { name: 'Capacity', body: 'How much current for how long, in milliamp-hours. 500 mAh means 500 milliamps for one hour, or 5 milliamps for a hundred hours.' },
      { name: 'C-rate', body: 'Current compared with capacity. For a 500 mAh cell, 1C is 500 milliamps and 0.2C is 100. It lets you compare small cells with large ones.' },
      { name: 'Constant current, constant voltage', body: 'The two halves of charging, usually written CC/CV.' },
      { name: 'State of charge', body: 'How full it is, in per cent. It cannot be measured directly. It has to be estimated.' },
      { name: 'BMS', body: 'The electronics that watch voltage, current and temperature, and switch the battery off when something is out of range.', term: 'bms' },
    ] },
    'A typical lithium-ion cell is full at 4.2 volts and should not go below about 2.8 to 3.0. Its nominal 3.6 volts is an average in between. Other types have other limits, so the datasheet of the cell always decides.',
    'How long will a device run? Divide what the cell can really deliver by the average current. “Really” is important: cold, age and the last unusable bit take their share, so engineers count on perhaps 80%.',
    { type: 'formula', tex: 't = \\frac{k\\, Q}{I_{avg}}', inputs: [
      { symbol: 'Q', name: 'capacity', unit: 'mAh', min: 40, max: 5000, value: 500, log: true },
      { symbol: 'k', name: 'usable share', unit: '%', min: 50, max: 100, value: 80 },
      { symbol: 'I_avg', name: 'average current, in mA', unit: '', min: 0.01, max: 500, value: 2.5, log: true },
    ], result: { symbol: 't', name: 'running time', unit: 'days', of: (v) => (v.Q * v.k) / 100 / v.I_avg / 24 }, say: (_, d) => (d > 365 ? `About ${(d / 365).toFixed(1)} years. Over such a time the cell’s own losses and ageing count as well.` : d > 2 ? `About ${Math.round(d)} days.` : `About ${Math.max(1, Math.round(d * 24))} hours.`) },
  ],
  inside: [
    'Follow an empty cell through a complete charge. The charger is a small chip that does everything by itself.',
    { type: 'walk', title: 'From empty to full', diagram: {
      label: 'A USB port feeds a charger chip, which charges a cell through a protection circuit. The device is fed from a power path. A temperature sensor reports to the charger.',
      nodes: { usb: ['USB, 5 V', 0, 0, 'connection'], charger: ['Charger', 1, 0, 'logic'], protect: ['Protection', 2, 0, 'connection'], cell: ['Lithium cell', 2, 1, 'matter'], path: ['Power path', 1, 1, 'code'], temp: ['Temperature sensor', 3, 1, 'matter'], device: ['Device', 0, 1, 'machines'] },
      links: ['usb>charger: 5 V', 'charger>protect: 500 mA', 'protect<>cell', 'usb>path: 5 V', 'protect>path: without USB', 'path>device', 'cell>temp'],
    }, steps: [
      { title: 'Wake it gently', body: 'A very empty cell gets only a small current at first, until its voltage shows that it is healthy.', technical: 'Preconditioning at about 0.1C while the cell is below roughly 2.8 V. If the voltage does not rise within a set time, a good charger gives up and reports a fault.', at: ['charger', 'protect', 'cell'] },
      { title: 'Steady current', body: 'Now the full charging current flows, and the voltage climbs. This part fills most of the cell.', technical: 'Between 0.5C and 1C for many cells, set by one resistor. On the MCP73831 the range is 15 to 500 mA. A linear charger is hottest at the start of this phase, when the cell voltage is lowest.', at: ['usb', 'charger', 'protect', 'cell'] },
      { title: 'Steady voltage', body: 'At 4.2 volts the charger stops pushing harder. It holds the voltage, and the current falls by itself.', technical: 'The limit must be exact. The MCP73831 holds it to 0.75%, which is about 32 mV. A little less costs some capacity. A little more costs lifetime and, further up, safety.', at: ['charger', 'cell'] },
      { title: 'Stop', body: 'When only a small current is left, the charger switches off. It does not keep a lithium cell topped up for ever.', technical: 'Termination at 5 to 20% of the charging current, depending on the version. Charging starts again only when the voltage has fallen by a few per cent.', at: ['charger', 'protect'] },
      { title: 'All the while', body: 'A small sensor checks the temperature. Charging below freezing damages the cell for good, and a hot cell must be left alone.', technical: 'Below 0 °C lithium can plate as metal on the anode instead of moving into it. Typical limits for charging are 0 to 45 °C.', at: ['cell', 'temp', 'charger'] },
      { title: 'Use it while it charges', body: 'The device is fed from the USB port directly, so that the charger can see when the cell is really full.', technical: 'Without a power path, the load current adds to the charging current. The charger then never sees the current fall to its limit, and may never finish.', at: ['usb', 'charger', 'path', 'device'] },
    ] },
  ],
  deep: [
    ...simply(
      'Why do batteries wear out? Each time the ions move into a shelf and out again, the shelf swells and shrinks a little. Small cracks appear, and some lithium gets stuck in a crust. After some hundred full cycles, a cell holds perhaps 80% of what it did. Heat makes it worse, and so does sitting completely full. That is why some phones stop at 80% overnight and finish just before you wake up.',
      'How does a device know how full it is? In two ways. It can look at the **voltage**, like judging a tank by a dipstick. With lithium cells that is difficult, because the voltage hardly changes in the middle. Or it can **count** what goes in and out, like a shopkeeper. That works well, but small mistakes add up. Good devices do both. They count, and correct the count whenever the cell rests or is completely full.',
      'If you put several cells in a row, there is one more problem. They are never exactly alike. One is full a little earlier, and one is empty a little earlier. The electronics of a pack must therefore watch **every single cell**, and bleed off a little from those that run ahead. This is called balancing.',
      { type: 'expand', title: 'What should I do with a swollen battery?', text: 'Stop using and charging it at once. The swelling is gas from reactions that should not happen. Do not press it, pierce it or try to use it one last time. Put it somewhere that cannot catch fire, away from people, and take it to a collection point for batteries. A swollen cell is a warning that you were lucky to get.' },
    ),
    ...technically(
      '**Chemistry.** The common cells have graphite on one side and a metal oxide on the other, with nominal voltages of 3.6 to 3.7 V. Lithium iron phosphate cells have about 3.2 V, less energy for their weight, a longer life and more tolerance of heat. A charger for one type must not be used with the other: 4.2 V is too much for an iron phosphate cell, which is full at about 3.6 V.',
      '**Protection.** A separate chip drives two transistors in the line of the cell, one for each direction. As an example, the BQ29700 has these thresholds:',
      { type: 'concepts', items: [
        { name: 'Overcharge', body: '4.275 V for 1.25 seconds. Slightly above the charger’s limit, so it acts only when the charger has failed.' },
        { name: 'Over-discharge', body: '2.8 V for 144 milliseconds. It then goes to sleep and uses almost nothing.' },
        { name: 'Overcurrent', body: '0.1 V across the two transistors. Their on-resistance is the current sensor: with 20 mΩ in total that means 5 A.' },
        { name: 'Short circuit', body: '0.5 V for 250 microseconds. This one has to be fast.' },
      ] },
      'Protection is the **second** line. The charger and the firmware should keep the cell well inside these limits, so that the protection never acts in normal use.',
      '**Balancing.** In a series pack, the weakest cell limits everything. Passive balancing puts a resistor across cells that are ahead, near the end of the charge. It turns the difference into heat, which is acceptable for the few per cent involved. Active balancing moves the charge to other cells and is found where packs are large.',
      '**State of charge.** Counting integrates the current over time. An offset of 0.1 mA in the measurement adds up to 72 mAh in a month, which is a lot for a small cell. The open-circuit voltage corrects this, but only after a rest of minutes to hours. Fuel-gauge chips combine both with a model of the cell’s resistance.',
      '**Peak current.** A battery has internal resistance, often 50 to 200 mΩ for small cells, more when old or cold. A radio that takes 400 mA then drops the voltage by up to 80 mV. Near the end of the discharge that is enough to restart the device. Add capacitance near the radio, and test with a cold, half-empty cell.',
      '**A power budget** sums up every activity. The average current is the charge of all activities in a cycle, divided by the length of the cycle, plus the sleep current:',
      { type: 'formula', tex: 'I_{avg} = \\frac{Q_{act}}{T} + I_{sleep}', inputs: [
        { symbol: 'Q_act', name: 'charge for one activity, in mA·s', unit: '', min: 1, max: 1000, value: 90, log: true },
        { symbol: 'T', name: 'time between activities', unit: 's', min: 10, max: 86400, value: 600, log: true },
        { symbol: 'I_sleep', name: 'sleep current of the whole board', unit: 'A', min: 1e-6, max: 0.005, value: 2e-5, log: true },
      ], result: { symbol: 'I_avg', name: 'average current', unit: 'A', of: (v) => v.Q_act / v.T / 1000 + v.I_sleep }, say: (v, i) => { const days = 400 / (i * 1000) / 24, sleep = Math.round((v.I_sleep / i) * 100); return `A 500 mAh cell with 80% usable would last about ${days > 730 ? `${(days / 365).toFixed(1)} years` : `${Math.max(1, Math.round(days))} days`}. Sleep takes ${sleep}% of it, so ${sleep > 50 ? 'look for leaks on the sleeping board first' : 'shorten the activity, or do it less often'}.` } },
      'Measure the sleep current on the real board. A single indicator LED, a sensor that was never switched off or a regulator with a high quiescent current can be a hundred times larger than the chip’s own figure.',
    ),
  ],
  world: [
    { type: 'examples', items: [
      { title: 'Wireless earbuds', body: 'A tiny cell in each bud, and a larger one in the case that fills them up several times. Every tenth of a milliamp counts.', to: '/how-things-work/wireless-earbuds' },
      { title: 'Smartwatch', body: 'A few hundred milliamp-hours for a computer, a display and three radios. It works only because nearly everything sleeps nearly always.', to: '/how-things-work/smartwatch' },
      { title: 'Laptop', body: 'Several cells in a pack with its own small computer. It counts the charge, stores its own history and tells the laptop how worn it is.', to: '/how-things-work/laptop' },
      { title: 'Electric car', body: 'Around a hundred groups of cells in series, all measured many times a second, with heating for the winter and cooling for fast charging.', to: '/how-things-work/electric-car' },
    ] },
  ],
  parts: [
    { type: 'explorer', diagram: {
      label: 'A battery pack: cells, protection chip, two transistors, current sensor, temperature sensor, fuel gauge, charger and connector.',
      nodes: { cells: ['Cells', 0, 1, 'matter'], monitor: ['Protection chip', 1, 1, 'logic'], fets: ['Two transistors', 1, 0, 'code'], temp: ['Temperature sensor', 0, 2, 'matter'], gauge: ['Fuel gauge', 1, 2, 'logic'], shunt: ['Current sensor', 2, 1, 'matter'], charger: ['Charger', 3, 1, 'code'], plug: ['Connector', 3, 2, 'connection'] },
      links: ['cells<>fets', 'cells>monitor', 'monitor>fets: on, off', 'fets<>shunt', 'charger<>shunt', 'plug>charger: 5 V', 'temp>gauge', 'shunt>gauge', 'gauge>charger: data', 'cells>temp'],
      frames: [{ name: 'Inside the pack', from: [0, 0], to: [2, 2] }],
    }, components: [
      { id: 'cells', name: 'Cells', purpose: 'Store the energy.', how: 'Two electrodes, a thin separator that lets only ions through, and a liquid that carries them.', technical: 'The separator is a few hundredths of a millimetre thick or less. If it is damaged, the electrodes touch, and the stored energy turns into heat inside.', inputs: 'Charging current', outputs: 'About 3.0 to 4.2 V', connects: 'Through the transistors to the outside', common: '40 mAh in an earbud, 5,000 mAh in a phone', topic: 'battery-systems' },
      { id: 'monitor', name: 'Protection chip', purpose: 'Disconnects the cell in an emergency.', how: 'It compares voltage and current with fixed limits. No software is involved, so no software can fail.', inputs: 'Cell voltage and the voltage across the transistors', outputs: 'Two gate signals', connects: 'Cells and transistors', common: 'About 4 µA for itself', topic: 'circuit-protection' },
      { id: 'fets', name: 'Two transistors', purpose: 'Are the switch.', how: 'A single MOSFET can only block in one direction, because of the diode inside it. Two of them, back to back, block charging and discharging separately.', inputs: 'Gate signals', outputs: 'A path, or none', connects: 'The negative side of the cell', common: '10 to 50 mΩ together', topic: 'transistor-circuits' },
      { id: 'temp', name: 'Temperature sensor', purpose: 'Notices heat and frost.', how: 'A thermistor touches the cell. Its resistance falls when it gets warm.', inputs: 'Warmth', outputs: 'A resistance', connects: 'Fuel gauge or charger', common: '10 kΩ at 25 °C', topic: 'sensor-integration' },
      { id: 'gauge', name: 'Fuel gauge', purpose: 'Estimates how full and how healthy the cell is.', how: 'It counts charge, watches the voltage at rest and learns the resistance of the cell as it ages.', inputs: 'Current, voltage, temperature', outputs: 'Per cent, minutes left, health', connects: 'The device, over I²C', common: 'Within a few per cent', topic: 'i2c' },
      { id: 'shunt', name: 'Current sensor', purpose: 'Turns current into a voltage that can be measured.', how: 'A resistor of a few thousandths of an ohm in the main path.', technical: 'At 10 mΩ, 1 mA gives 10 µV. This is why small currents are hard to count.', inputs: 'The full battery current', outputs: 'Microvolts to millivolts', connects: 'Fuel gauge', common: '1 to 20 mΩ', topic: 'op-amps' },
      { id: 'charger', name: 'Charger', purpose: 'Fills the cell correctly.', how: 'Constant current, then constant voltage, then stop.', technical: 'Linear chargers are simple and warm, good up to about half an amp. Above that, a switching charger is used.', inputs: '5 V or more', outputs: 'Up to 4.2 V', connects: 'Connector and pack', common: '0.5C to 1C', topic: 'power-regulation' },
      { id: 'plug', name: 'Connector', purpose: 'Brings energy in.', how: 'A USB-C source starts at 5 volts. If both sides agree on more, they negotiate it first.', inputs: 'A cable that anybody may plug in', outputs: 'A supply that must be protected', connects: 'Charger', common: '5 V, up to 3 A without negotiation', topic: 'other-interfaces' },
    ] },
  ],
  system: [
    'Here is a room sensor that sends a reading every ten minutes. How is its battery system chosen?',
    ...simply(
      'First the designers list what the device does and how long each thing takes. Sleeping takes most of the time but little current. Sending takes little time but a lot of current. They add it up and find that the average is far less than a milliamp. A cell the size of a matchbox lid is then enough for months. They pick a protected cell, a charger that suits it, and a regulator that uses almost nothing for itself. Finally they measure a real board for a day, because lists are always too optimistic.',
    ),
    ...technically(
      'One activity: 1.5 s awake, of which 0.5 s at 120 mA for the radio and 1 s at 30 mA for the rest. That is 60 + 30 = 90 mA·s. Every 600 s this averages 0.15 mA. With 20 µA of sleep current, the total is 0.17 mA, and 500 mAh at 80% last 400/0.17 = 2,350 hours, a little over three months.',
      'What would help? Sending every 30 minutes brings the activity down to 0.05 mA and the running time to about eight months. Halving the sleep current saves only 0.01 mA. **Always improve the largest term first.** Then check the regulator: with a buck converter that is efficient at 20 µA, or a low-dropout regulator with about 1 µA of its own, the cell’s falling voltage is used down to the end.',
    ),
    { type: 'mermaid', label: 'States of a lithium charger: check the cell, precondition, constant current, constant voltage, done, and fault.', caption: 'The states of a charger. Every arrow is a measured condition.', code: 'stateDiagram-v2\n  [*] --> Check\n  Check --> Precondition: below about 2.8 V\n  Check --> ConstantCurrent: above\n  Precondition --> ConstantCurrent: voltage recovered\n  Precondition --> Fault: too slow\n  ConstantCurrent --> ConstantVoltage: 4.2 V reached\n  ConstantVoltage --> Done: current small\n  Done --> ConstantCurrent: voltage has fallen\n  ConstantCurrent --> Fault: too hot or too cold' },
  ],
  security: [
    'A lithium cell that is abused can go into **thermal runaway**: heat starts reactions that make more heat, until the cell vents burning gas. It does not need air to continue. Everything in a battery system exists so that this never begins.',
    { type: 'concepts', items: [
      { name: 'Never without protection', body: 'Use cells with a protection circuit, or build one in. Do not bypass it because the device “switches off too early”. That is its job.' },
      { name: 'Never solder on a cell', body: 'Heat damages it inside. Packs are made with spot-welded tabs. Buy cells with wires or tabs already attached.' },
      { name: 'Never charge unattended while testing', body: 'Work on a surface that does not burn, start with a low current, and feel for warmth. Discard cells that were deeply empty for a long time.' },
      { name: 'False packs', body: 'Cheap replacements may have no protection at all. Many devices ask the pack to identify itself with a secret key, so that they can refuse to charge an unknown one.' },
      { name: 'Draining as an attack', body: 'A device that wakes for every message can be kept awake on purpose until its battery is empty. Limit how often strangers can wake it.' },
    ] },
  ],
  takeaways: [
    'A lithium-ion cell is charged with a steady current, then a steady voltage of typically 4.2 volts, and then left alone.',
    'Protection is a separate circuit that disconnects the cell at too much or too little voltage, too much current, or a short.',
    'Cells in series must be watched and balanced one by one.',
    'Running time is usable capacity divided by average current. Improve the largest part of the average first.',
    'Cold while charging, heat and mechanical damage are the enemies. Never use a swollen or damaged cell.',
  ],
  check: { questions: [
    ask('phase', 'choice', 'Why does the charging current fall during the last part of a charge?',
      right('The charger holds the voltage, and the cell takes less and less', 'The difference between charger and cell shrinks, so the current fades. The charger does not have to reduce it.'),
      wrong('The charger gets tired and warm', 'Chargers can reduce their current when hot, but the falling current also appears when everything is cool.'),
      wrong('The USB port limits it', 'The port sets an upper limit for the whole charge, not for its end.')),
    ask('c-rate', 'concept', 'A cell has 1,200 mAh. What does “charge at 0.5C” mean?',
      wrong('Charge until it is half full', 'The C-rate describes a current, not how full the cell is.'),
      right('Charge with 600 mA', 'Half of 1,200 mAh per hour is 600 mA. At that rate, the steady-current part lasts a little under two hours.'),
      wrong('Charge at half a degree', 'The C stands for capacity here, not for Celsius.')),
    ask('cut', 'scenario', 'A robot switches off completely when its motors start, although its battery shows 60%. What is a likely cause?',
      wrong('The battery percentage is always wrong by half', 'Gauges can be off by some per cent, but that does not explain why it happens exactly when the motors start.'),
      right('The starting current is above the limit of the protection circuit', 'Motors take many times their normal current when they start. The protection sees something close to a short circuit and disconnects.'),
      wrong('The motors charge the battery', 'They can return energy when they brake, not when they start.')),
    ponder('budget', 'practice', 'A tracker sleeps at 15 µA. Once an hour it is awake for 20 seconds at 45 mA. How long does a 1,000 mAh cell last if 80% can be used? What would you improve?', 'One activity takes 20 × 45 = 900 mA·s. Divided by 3,600 seconds that is 0.25 mA. With 0.015 mA of sleep the average is 0.265 mA. 800 mAh divided by 0.265 mA is about 3,000 hours, or four months. The activity is 94% of the total, so shorten the 20 seconds or report less often. A better sleep mode would hardly help.'),
    ponder('two-lines', 'choice', 'The charger already stops at 4.2 volts. Why does the cell need a protection chip as well?', 'Because the charger itself can fail, and a short circuit or a deep discharge has nothing to do with the charger at all. The second circuit is independent, contains no software, and has limits just outside the normal range. Two things would have to fail at the same moment before the cell is in danger.'),
  ] },
  related: [
    { label: 'Battery-powered IoT device', to: '/engineering/projects/battery-sensor', why: 'Build a sensor that sleeps for ten minutes at a time, and measure its budget.' },
    { label: 'Power management IC', to: '/engineering/handbook/power-management-ic', why: 'Charger, regulators and power path on a single chip.' },
    { label: 'Wireless sensor, part by part', to: '/visualizations/wireless-sensor-architecture', why: 'See when a device is awake, and what each phase costs.' },
    { label: 'Power management in IoT', to: '/explore/iot/iot-power', why: 'Sleep modes and budgets for devices that run for years.' },
  ],
  references: [
    cite('lithium', 'Voltages of lithium-ion cells, the C-rate, and charging in three stages.'),
    cite('mcp73831', 'Charging current, accuracy of the voltage limit, and when a charger stops.'),
    cite('bq2970', 'Thresholds and delays of a single-cell protection chip.'),
    cite('usbPd', 'How a source and a device agree on a higher voltage.'),
  ],
} satisfies Lesson
