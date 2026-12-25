import { ask, ponder, right, wrong } from '@/content/write'
import { circuitKinds as kinds } from '../../electronics/parts'
import { board, experiment, linked, near, see, tuned, valueOf, wired } from '../write'

const joined = (b: Parameters<typeof linked>[0], x: string, y: string) => linked(b, kinds, x, y)
const value = (b: Parameters<typeof linked>[0], id: string, key: string) => valueOf(b, kinds, id, key) as number

const ledParts = board({ BAT1: ['battery', 40, 120, { volts: 9 }], R1: ['resistor', 140, 50, { ohms: 1000 }], LED1: ['led', 300, 120, { colour: 'red' }, 1] })
const ledDone = wired(ledParts, 'BAT1.p R1.a', 'R1.b LED1.a', 'LED1.k BAT1.n')
const ohm = board({ PSU1: ['supply', 40, 120, { volts: 5, limit: 1 }], R1: ['resistor', 220, 140, { ohms: 1000, rating: 0.25 }, 1] }, 'PSU1.p R1.a', 'R1.b PSU1.n')
const lampBank = board({
  BAT1: ['battery', 40, 100, { volts: 12 }], LAMP1: ['lamp', 120, 20, { ohms: 120, full: 1.2 }], LAMP2: ['lamp', 240, 20, { ohms: 120, full: 1.2 }],
  BAT2: ['battery', 440, 100, { volts: 12 }], LAMP3: ['lamp', 560, 100, { ohms: 120, full: 1.2 }, 1], LAMP4: ['lamp', 680, 100, { ohms: 120, full: 1.2 }, 1],
})
const lampsDone = wired(lampBank, 'BAT1.p LAMP1.a', 'LAMP1.b LAMP2.a', 'LAMP2.b BAT1.n', 'BAT2.p LAMP3.a', 'BAT2.p LAMP4.a', 'LAMP3.b BAT2.n', 'LAMP4.b BAT2.n')
const divider = board({ BAT1: ['battery', 40, 140, { volts: 9 }], R1: ['resistor', 220, 60, { ohms: 10000 }, 1], R2: ['resistor', 220, 200, { ohms: 10000 }, 1] })
const dividerDone = wired(divider, 'BAT1.p R1.a', 'R1.b R2.a', 'R2.b BAT1.n')
const switching = board({
  BAT1: ['battery', 40, 160, { volts: 9 }], SW1: ['switch', 120, 120], R1: ['resistor', 230, 120, { ohms: 10000 }], Q1: ['npn', 360, 100, { gain: 200 }], R2: ['resistor', 380, -80, { ohms: 470 }, 1], LED1: ['led', 380, 10, { colour: 'green' }, 1],
}, 'BAT1.p R2.a', 'R2.b LED1.a', 'LED1.k Q1.c')
const switchDone = tuned(wired(switching, 'BAT1.p SW1.a', 'SW1.b R1.a', 'R1.b Q1.b', 'Q1.e BAT1.n'), 'SW1', { on: true })
const signal = board({ GEN1: ['ac', 60, 100, { hertz: 1000, amplitude: 3 }], R1: ['resistor', 220, 100, { ohms: 1000 }, 1] }, 'GEN1.p R1.a', 'R1.b GEN1.n')
const charging = board({ BAT1: ['battery', 40, 140, { volts: 9 }], SW1: ['switch', 110, 60], R1: ['resistor', 220, 60, { ohms: 100000 }], C1: ['capacitor', 340, 120, { farads: 1e-5 }, 1], R2: ['resistor', 440, 120, { ohms: 1e6 }, 1] }, 'BAT1.p SW1.a', 'SW1.b R1.a', 'R1.b C1.a', 'C1.b BAT1.n', 'R2.a C1.a', 'R2.b C1.b')
const rectifier = board({ GEN1: ['ac', 40, 120, { hertz: 50, amplitude: 6 }], D1: ['diode', 140, 60], R1: ['resistor', 300, 120, { ohms: 1000, rating: 0.25 }, 1] })
const rectifierDone = wired(rectifier, 'GEN1.p D1.a', 'D1.k R1.a', 'R1.b GEN1.n')

export default [
  experiment<'circuit'>({
    id: 'led-circuit', sim: 'circuit', palette: ['battery', 'resistor', 'led', 'switch', 'joint'],
    intro: 'An LED lights up when current flows through it. It cannot decide how much it takes. Connected straight to a battery it takes far too much, and burns out within moments. You will build the smallest useful circuit there is: a battery, an LED, and one part that keeps the LED alive.',
    background: ['Current needs a complete loop. It leaves the plus side of the battery, passes every part, and comes back to the minus side.', 'An LED has a direction. Current can only enter at the anode, the longer leg, and leave at the cathode.', 'Once a red LED conducts, it holds about 2 V, almost whatever the current is. The [[resistance|resistor]] takes the rest.'],
    objectives: ['Build a closed loop from three parts', 'Choose a resistor for a safe current', 'Predict the current before you measure it'],
    parts: ['A 9 V battery', 'A red LED', 'A resistor'],
    start: { board: ledParts }, solution: { board: tuned(ledDone, 'R1', { ohms: 470 }) },
    steps: [
      { text: 'Join the plus side of the battery to one end of the resistor.', hint: 'Drag from the small ring on top of BAT1 to a ring on R1. You can also press one ring and then the other.', when: (_, c) => joined(c.board, 'BAT1.p', 'R1.a|R1.b') },
      { text: 'Join the other end of the resistor to the anode of the LED. That is the side the arrow starts from.', hint: 'The anode is the upper terminal of LED1.', when: (_, c) => joined(c.board, 'R1.a|R1.b', 'LED1.a') },
      { text: 'Close the loop: join the cathode of the LED to the minus side of the battery.', when: (_, c) => joined(c.board, 'LED1.k', 'BAT1.n') },
      { text: 'Switch the power on. Select the LED and read its current.', hint: 'If it stays dark, look at the message under the board.', when: (r) => r.on && (r.parts.LED1?.i ?? 0) > 0.002 },
      { text: 'About 7 mA flows. Choose a resistor that brings the current between 12 and 18 mA.', hint: 'The resistor must hold the voltage that the LED does not: about 9 − 2 = 7 V. Divide that by the current you want.', when: (r) => r.on && (r.parts.LED1?.i ?? 0) >= 0.012 && (r.parts.LED1?.i ?? 0) <= 0.018 },
    ],
    explanation: [
      'The battery pushes with 9 V. The LED keeps about 2 V for itself, so 7 V are left for the resistor. The resistor turns that voltage into a definite current, and since there is only one path, the same current flows through the LED.',
      { tex: 'I=\\frac{V_{battery}-V_{LED}}{R}=\\frac{9-2}{470}\\approx 15\\ \\text{mA}', where: [['V_{LED}', 'about 2 V for a red LED'], ['R', 'the resistor, in ohms']] },
      'The LED’s own curve is very steep. A tenth of a volt more could double its current several times over. That is why the resistor, and not the LED, has to set the current.',
    ],
    simplified: 'The LED follows an exponential curve fitted to 2.0 V at 20 mA. Real ones differ from piece to piece, change with temperature, and also have some resistance of their own. The warning at 30 mA stands for a typical 5 mm LED.',
    challenges: [
      { text: 'Make the LED burn out: lower the resistance until the bench warns you.', when: (r) => r.on && r.problems.some((p) => p.level === 'error' && p.at === 'LED1') },
      { text: 'Turn the LED round, and find out why nothing happens.', hint: 'Remove its two wires, and join them the other way round. Turning the drawing with R changes nothing, because the wires stay on their terminals.', when: (r) => r.on && (r.parts.LED1?.v ?? 0) < -0.5 },
      { text: 'Light a second LED in the same loop, with at least 5 mA through both.', when: (r, c) => r.on && c.board.items.filter((i) => i.kind === 'led' && (r.parts[i.id]?.i ?? 0) > 0.005 && r.parts[i.id].i < 0.03).length >= 2 },
    ],
    questions: [
      ask('q1', 'choice', 'Why does an LED need a resistor?', right('To limit the current to a safe value', 'The LED’s voltage hardly changes, so nothing else in the loop would limit the current.'), wrong('To lower the voltage of the battery', 'The battery stays at 9 V. The resistor takes a share of it, but only because current flows.'), wrong('To make the current flow in the right direction', 'A resistor works both ways. The direction comes from the battery and the LED.')),
      ask('q2', 'scenario', 'You replace the 9 V battery with a 5 V one, and keep the 470 Ω resistor. What happens to a red LED?', right('It gets dimmer, at about 6 mA', 'Now only 5 − 2 = 3 V are left for the resistor, and 3 / 470 is about 6.4 mA.'), wrong('It gets brighter', 'Less voltage remains for the resistor, so less current flows.'), wrong('It goes out', 'It needs about 2 V, and 5 V are enough.')),
      ponder('q3', 'concept', 'Does it matter whether the resistor comes before or after the LED?', 'No. In a single loop the current is the same everywhere, so the resistor limits it from either side.'),
    ],
    see: [see('Voltage, current and resistance', '/learn/voltage-current-resistance', 'The three quantities you just used.'), see('What is a semiconductor?', '/learn/what-is-a-semiconductor', 'Why an LED has a direction at all.')],
  }),
  experiment<'circuit'>({
    id: 'ohms-law', sim: 'circuit', palette: ['supply', 'resistor', 'switch', 'joint'],
    intro: 'Voltage, current and resistance are tied together so firmly that two of them always give you the third. Here you change one at a time and watch the others answer, until the rule is something you expect rather than something you look up.',
    background: ['[[voltage|Voltage]] is the push, [[current]] is how much charge passes each second, and [[resistance]] is how hard the path makes it.', 'A laboratory supply holds the voltage you set, as long as the current stays under its limit.', '[[power|Power]] is voltage times current. In a resistor all of it becomes heat.'],
    objectives: ['Find out how current depends on voltage and on resistance', 'Use a multimeter to measure both', 'See why resistors have a power rating'],
    parts: ['An adjustable DC supply', 'A resistor of 1 kΩ', 'A multimeter'],
    start: { board: ohm, meter: { mode: 'volts', red: 'R1.a', black: 'R1.b' } },
    steps: [
      { text: 'Switch on. The supply gives 5 V, and the resistor has 1 kΩ. Select the resistor and read its current: 5 mA.', when: (r) => r.on && near(r.parts.R1?.i, 0.005, 0.03) },
      { text: 'Double the voltage to 10 V. What happens to the current?', when: (r) => r.on && near(r.parts.R1?.v, 10, 0.03) && near(r.parts.R1?.i, 0.01, 0.04) },
      { text: 'Keep 10 V, and double the resistance to about 2 kΩ. The current is halved.', hint: 'Type 2k into the resistance field.', when: (r, c) => r.on && near(r.parts.R1?.v, 10, 0.03) && near(value(c.board, 'R1', 'ohms'), 2000, 0.12) },
      { text: 'Set 12 V. Then find the resistance that lets exactly 20 mA through.', hint: 'R = V / I. Twelve divided by 0.02 is 600.', when: (r) => r.on && near(r.parts.R1?.v, 12, 0.03) && near(r.parts.R1?.i, 0.02, 0.05) },
    ],
    explanation: [
      { tex: 'I=\\frac{V}{R}\\qquad V=I\\cdot R\\qquad R=\\frac{V}{I}', where: [['V', 'volts across the resistor'], ['I', 'amps through it'], ['R', 'ohms']] },
      'Twice the push gives twice the current. Twice the resistance gives half of it. The rule is a straight line through zero, and a part that follows it is called ohmic. Resistors do, and so do metals as long as their temperature stays the same. LEDs and transistors do not. Neither does a lamp filament, because it gets extremely hot.',
      { tex: 'P=V\\cdot I=\\frac{V^2}{R}', where: [['P', 'watts turned into heat']] },
      'Power grows with the square of the voltage. That is why the last step already came close to the 0.25 W that a small resistor can shed: 12 V × 20 mA is 0.24 W.',
    ],
    simplified: 'The resistor keeps its value at any temperature. Real ones drift slightly as they warm up, and have a tolerance of 1 to 5%. The meter has 10 MΩ inside, like most real ones, so it takes almost nothing.',
    challenges: [
      { text: 'Push the resistor past its power rating without changing the rating itself.', when: (r, c) => r.on && (r.parts.R1?.p ?? 0) > 0.25 && value(c.board, 'R1', 'rating') === 0.25 },
      { text: 'Make the supply reach its current limit. Watch what happens to its voltage.', when: (r) => r.on && r.parts.PSU1?.on === false },
      { text: 'Measure the resistance itself. The power has to be off for that.', when: (r) => !r.on && r.meterMode === 'ohms' && (r.meter?.value ?? 0) > 0 && r.meter!.value! < 1e7 },
    ],
    questions: [
      ask('q1', 'choice', 'A resistor has 6 V across it and carries 3 mA. What is its resistance?', right('2 kΩ', '6 V divided by 0.003 A is 2,000 Ω.'), wrong('18 Ω', 'That multiplies instead of dividing. 6 × 3 = 18 is a power in milliwatts.'), wrong('0.5 kΩ', 'That divides current by voltage, the wrong way round.')),
      ask('q2', 'scenario', 'The voltage across a heater falls from 230 V to 115 V. How much of its power is left, if its resistance stays the same?', right('A quarter', 'Half the voltage gives half the current, and half times half is a quarter.'), wrong('A half', 'The current falls as well as the voltage, so the loss counts twice.'), wrong('All of it, more slowly', 'Power is already a rate. Less power means less heat each second.')),
      ponder('q3', 'concept', 'Why can you not measure resistance while the circuit is switched on?', 'The meter sends a tiny known current through the part and measures the voltage it causes. Any other current adds its own voltage, and the result means nothing.'),
    ],
    see: [see('Voltage, current and resistance', '/learn/voltage-current-resistance', 'The same law with water as a picture.'), see('Simple circuit', '/lab/circuit', 'A quicker version with two sliders.')],
  }),
  experiment<'circuit'>({
    id: 'series-parallel', sim: 'circuit', palette: ['battery', 'lamp', 'resistor', 'switch', 'joint'],
    intro: 'Two lamps and one battery can be joined in two ways: one after the other, or side by side. The lamps are the same, and yet one arrangement is much brighter. Old Christmas lights used the first way, your home uses the second.',
    background: ['In a series circuit there is one path. Every part carries the same current.', 'In a parallel circuit each part has its own path. Every part has the same voltage.', 'A lamp glows by the power it takes: voltage times current.'],
    objectives: ['Build both arrangements', 'Measure how voltage and current are shared', 'Explain why homes are wired in parallel'],
    parts: ['Two 12 V batteries', 'Four equal lamps of 120 Ω'],
    start: { board: lampBank }, solution: { board: lampsDone },
    steps: [
      { text: 'On the left, build a series circuit: battery plus, LAMP1, LAMP2, battery minus.', when: (_, c) => !joined(c.board, 'BAT1.p', 'BAT1.n') && !(joined(c.board, 'BAT1.p', 'LAMP1.a|LAMP1.b') && joined(c.board, 'BAT1.p', 'LAMP2.a|LAMP2.b')) && joined(c.board, 'BAT1.p', 'LAMP1.a|LAMP1.b|LAMP2.a|LAMP2.b') && joined(c.board, 'LAMP1.a|LAMP1.b', 'LAMP2.a|LAMP2.b') && joined(c.board, 'BAT1.n', 'LAMP1.a|LAMP1.b|LAMP2.a|LAMP2.b') },
      { text: 'On the right, build a parallel circuit: both lamps from plus to minus, each with its own two wires.', when: (_, c) => joined(c.board, 'BAT2.p', 'LAMP3.a|LAMP3.b') && joined(c.board, 'BAT2.p', 'LAMP4.a|LAMP4.b') && joined(c.board, 'BAT2.n', 'LAMP3.a|LAMP3.b') && joined(c.board, 'BAT2.n', 'LAMP4.a|LAMP4.b') },
      { text: 'Switch on, and compare. The left lamps get 6 V each, the right ones 12 V each.', when: (r) => r.on && near(Math.abs(r.parts.LAMP1?.v ?? 0), 6, 0.05) && near(Math.abs(r.parts.LAMP2?.v ?? 0), 6, 0.05) && near(Math.abs(r.parts.LAMP3?.v ?? 0), 12, 0.05) && near(Math.abs(r.parts.LAMP4?.v ?? 0), 12, 0.05) },
      { text: 'Now remove one wire of LAMP1, as if it had burnt out. LAMP2 goes dark too.', hint: 'Press a wire, then Delete.', when: (r) => r.on && Math.abs(r.parts.LAMP2?.i ?? 1) < 1e-5 && (r.parts.LAMP4?.level ?? 0) > 0.5 },
      { text: 'Do the same with LAMP3. LAMP4 does not even notice.', when: (r) => r.on && Math.abs(r.parts.LAMP3?.i ?? 1) < 1e-5 && (r.parts.LAMP4?.level ?? 0) > 0.5 },
    ],
    explanation: [
      { tex: 'R_{series}=R_1+R_2\\qquad \\frac{1}{R_{parallel}}=\\frac{1}{R_1}+\\frac{1}{R_2}', where: [['R_1, R_2', 'resistance of each lamp']] },
      'In series the two lamps add up to 240 Ω, so only 50 mA flows, and each lamp takes 6 V × 50 mA = 0.3 W. In parallel each lamp has the full 12 V and takes 100 mA, so 1.2 W. That is four times as much power for each lamp.',
      'The battery feels the difference: it delivers 50 mA on the left, and 200 mA on the right. A second path never makes it harder for current to flow, it makes it easier. Parallel resistance is always smaller than the smallest branch.',
    ],
    simplified: 'The lamps are plain resistors. A real filament has a much lower resistance when it is cold, so its brightness would differ even more.',
    challenges: [
      { text: 'Add a third lamp in series on the left. How bright are they now?', when: (r, c) => r.on && c.board.items.filter((i) => i.kind === 'lamp' && near(Math.abs(r.parts[i.id]?.v ?? 0), 4, 0.05)).length >= 3 },
      { text: 'Build a mixed circuit: one lamp in series with two that are in parallel. Which one is brightest?', hint: 'The first lamp carries the current of both others.', when: (r, c) => r.on && c.board.items.some((i) => i.kind === 'lamp' && near(Math.abs(r.parts[i.id]?.v ?? 0), 8, 0.05)) && c.board.items.filter((i) => i.kind === 'lamp' && near(Math.abs(r.parts[i.id]?.v ?? 0), 4, 0.05)).length >= 2 },
    ],
    questions: [
      ask('q1', 'choice', 'What do all parts of a series circuit have in common?', right('The current', 'There is only one path, so whatever flows through one part flows through all.'), wrong('The voltage', 'The voltage is shared out. Its parts add up to the voltage of the battery.'), wrong('The power', 'Power depends on the voltage of each part, and those can differ.')),
      ask('q2', 'scenario', 'You plug a second lamp into the same double socket at home. What happens to the first one?', right('Nothing worth noticing, because both are in parallel', 'Each lamp has the full mains voltage. The supply simply delivers more current.'), wrong('It gets dimmer, because they share the current', 'They would only share if they were in series.'), wrong('It gets brighter, because the resistance is lower', 'The total resistance is lower, but the voltage at the first lamp stays the same.')),
      ponder('q3', 'practice', 'Two 100 Ω resistors are in parallel, and a third is in series with the pair. What is the total?', 'The pair counts as 50 Ω. With 100 Ω in series that makes 150 Ω.'),
    ],
    see: [see('What is electricity?', '/learn/what-is-electricity', 'Why the loop has to be closed.')],
  }),
  experiment<'circuit'>({
    id: 'voltage-divider', sim: 'circuit', palette: ['battery', 'resistor', 'pot', 'joint'],
    intro: 'A battery gives 9 V, and a sensor input wants 3. Two resistors can make one voltage out of another. It is one of the most used circuits of all, inside volume knobs, sensors and measuring instruments. It also has a weakness that surprises almost everyone once.',
    background: ['Two resistors in series carry the same current, so each takes a share of the voltage in proportion to its resistance.', 'The point between them is the output.', 'Whatever you connect to the output becomes part of the circuit.'],
    objectives: ['Build a divider and predict its output', 'Choose resistors for a wanted voltage', 'See how a load pulls the output down'],
    parts: ['A 9 V battery', 'Two resistors', 'A multimeter'],
    start: { board: divider, meter: { mode: 'volts' } }, solution: { board: tuned(tuned(dividerDone, 'R1', { ohms: 20000 }), 'R2', { ohms: 10000 }), meter: { mode: 'volts', red: 'R2.a', black: 'R2.b' } },
    steps: [
      { text: 'Build the divider: battery plus to R1, R1 to R2, R2 to battery minus.', when: (_, c) => joined(c.board, 'BAT1.p', 'R1.a|R1.b') && joined(c.board, 'R1.a|R1.b', 'R2.a|R2.b') && joined(c.board, 'R2.a|R2.b', 'BAT1.n') && !joined(c.board, 'BAT1.p', 'BAT1.n') },
      { text: 'Switch on, and measure across R2: red probe on its upper end, black probe on its lower end. Equal resistors give half: 4.5 V.', hint: 'Press Place beside the red probe, then the upper terminal of R2.', when: (r) => r.on && r.meterMode === 'volts' && near(r.meter?.value, 4.5, 0.03) },
      { text: 'Now make 3 V at the output, by changing one of the resistors.', hint: 'R2 has to be one third of the total. With R2 at 10 kΩ, R1 must be 20 kΩ.', when: (r) => r.on && near(r.meter?.value, 3, 0.03) },
      { text: 'Add a third resistor of about 10 kΩ from the output to battery minus, as a sensor input might be. The output drops well below 3 V.', when: (r, c) => r.on && c.board.items.filter((i) => i.kind === 'resistor').length >= 3 && (r.meter?.value ?? 9) < 2.6 && (r.meter?.value ?? 0) > 0.5 },
    ],
    explanation: [
      { tex: 'V_{out}=V_{in}\\cdot\\frac{R_2}{R_1+R_2}', where: [['V_{in}', 'the battery'], ['R_2', 'the resistor you measure across']] },
      'The two resistors carry one current, and the voltage is shared in proportion to their size. Only the ratio matters: 2 kΩ and 1 kΩ give the same 3 V as 20 kΩ and 10 kΩ.',
      'The load is in parallel with R2, so together they are smaller than R2 alone, and the output sinks. With 20 kΩ above and two times 10 kΩ below, the lower part counts as 5 kΩ, and only 1.8 V are left. A common rule is to make the load at least ten times larger than R2. For anything that needs real power, use a voltage regulator instead.',
    ],
    simplified: 'The battery is almost ideal, and the resistors are exact. With real 5% resistors the output would be off by a few per cent.',
    challenges: [
      { text: 'Make the loaded output less sensitive: keep the 10 kΩ load, and bring the output back to within 3% of 3 V by using smaller resistors.', hint: 'Try 1 kΩ and 2 kΩ, and then a little correction.', when: (r, c) => r.on && c.board.items.filter((i) => i.kind === 'resistor').length >= 3 && near(r.meter?.value, 3, 0.03) },
      { text: 'Replace both resistors by a potentiometer, and set 6 V with it.', when: (r, c) => r.on && c.board.items.some((i) => i.kind === 'pot' && near(r.pins[`${i.id}.w`], 6, 0.03) && Math.abs(r.parts[i.id]?.v ?? 0) > 8) },
    ],
    questions: [
      ask('q1', 'choice', 'A divider of 3 kΩ on top and 1 kΩ below stands on 12 V. What is its output?', right('3 V', 'One of four kilo-ohms is below, so one quarter of 12 V.'), wrong('4 V', 'That would need one third below: 2 kΩ on top.'), wrong('9 V', 'That is the share of the upper resistor.')),
      ask('q2', 'scenario', 'You want to run a small 3 V motor from 9 V, and build a divider for it. Why does that fail?', right('The motor is a heavy load, and pulls the output almost to zero', 'It is much smaller than the resistors, so the lower half of the divider nearly disappears.'), wrong('Dividers only work with alternating current', 'They work with both.'), wrong('The motor would get too much voltage', 'It gets far too little.')),
      ponder('q3', 'concept', 'Why does a light sensor made of one resistor that changes need a second, fixed resistor?', 'A microcontroller measures voltage, not resistance. The fixed resistor and the sensor form a divider, so a change of resistance becomes a change of voltage.'),
    ],
    see: [see('How sensors work', '/learn/how-sensors-work', 'Many sensors are half of a divider.'), see('Read an analog sensor', '/lab/microcontroller/read-analog', 'The same circuit, read by a program.')],
  }),
  experiment<'circuit'>({
    id: 'transistor-switch', sim: 'circuit', palette: ['battery', 'resistor', 'led', 'switch', 'npn', 'nmos', 'joint'],
    intro: 'A computer chip can move only a few milliamps, and yet it starts motors and lights lamps. Between the two stands a transistor: a switch without moving parts, operated by a tiny current. The same idea, repeated billions of times, is a processor.',
    background: ['An NPN [[transistor]] has three terminals: base, collector and emitter.', 'A small current into the base lets a much larger one flow from collector to emitter.', 'Between base and emitter there is a diode, so the base settles near 0.7 V and needs its own resistor.'],
    objectives: ['Switch a large current with a small one', 'Measure the gain', 'Recognise when a transistor is fully on'],
    parts: ['A 9 V battery', 'A switch and a 10 kΩ resistor for the base', 'An NPN transistor', 'An LED with its own resistor'],
    start: { board: switching }, solution: { board: switchDone },
    steps: [
      { text: 'The LED and its resistor already hang between plus and the collector. Join the emitter to battery minus.', hint: 'The emitter is the lower terminal of Q1.', when: (_, c) => joined(c.board, 'Q1.e', 'BAT1.n') },
      { text: 'Build the control path: battery plus to the switch, the switch to R1, R1 to the base.', when: (_, c) => joined(c.board, 'BAT1.p', 'SW1.a|SW1.b') && joined(c.board, 'SW1.a|SW1.b', 'R1.a|R1.b') && joined(c.board, 'R1.a|R1.b', 'Q1.b') },
      { text: 'Switch the power on, with the switch still open. The LED stays dark.', when: (r, c) => r.on && !value(c.board, 'SW1', 'on') && Math.abs(r.parts.LED1?.i ?? 1) < 1e-5 },
      { text: 'Close the switch by pressing it. The LED lights up, although its current never passes the switch.', when: (r, c) => r.on && !!value(c.board, 'SW1', 'on') && (r.parts.LED1?.i ?? 0) > 0.005 },
      { text: 'Compare: select R1 and read the small current, then Q1 and read the large one. Then raise R1 until the LED gets dimmer.', hint: 'Somewhere above 100 kΩ the base current becomes too small.', when: (r, c) => r.on && !!value(c.board, 'SW1', 'on') && value(c.board, 'R1', 'ohms') > 60000 && (r.parts.LED1?.i ?? 1) < 0.011 && (r.parts.LED1?.i ?? 0) > 0.0002 },
    ],
    explanation: [
      { tex: 'I_C=\\beta\\cdot I_B\\qquad\\text{until}\\qquad I_C=\\frac{V_{battery}-V_{LED}-V_{CE}}{R_2}', where: [['\\beta', 'the current gain, 200 here'], ['I_B', 'current into the base'], ['V_{CE}', 'what remains across the transistor']] },
      'With R1 at 10 kΩ, about 0.8 mA enters the base. Multiplied by 200 that would allow 160 mA, but the LED’s resistor lets only about 12 mA through. The transistor is then fully on, or saturated, and keeps only about a tenth of a volt for itself. That is what you want from a switch.',
      'With a very large R1 the base current becomes the limit. The transistor is half open, carries less, and holds more voltage. Now it works as an amplifier, and as a small heater. A switch should avoid this state.',
    ],
    simplified: 'The transistor follows the Ebers–Moll equations with a fixed gain. Real gains vary several times over between two pieces of the same type, which is why designers supply far more base current than the sum requires.',
    challenges: [
      { text: 'Replace the NPN transistor with an N-channel MOSFET. Its gate takes no steady current at all, but the LED must still light when the switch closes.', hint: 'Gate to R1, drain to the LED, source to minus.', when: (r, c) => r.on && c.board.items.some((i) => i.kind === 'nmos' && Math.abs(r.parts[i.id]?.i ?? 0) > 0.005) },
      { text: 'With the MOSFET in place, open the switch. The LED stays on: nothing takes the charge off the gate. Add a resistor from gate to minus, so that it goes out.', hint: 'About 100 kΩ is a common choice. In this model the open switch leaks just enough to hold the gate near 9 V. A real open gate is unpredictable.', when: (r, c) => r.on && !value(c.board, 'SW1', 'on') && Math.abs(r.parts.LED1?.i ?? 1) < 1e-5 && c.board.items.some((i) => i.kind === 'nmos' && joined(c.board, 'LED1.k', `${i.id}.d`) && joined(c.board, `${i.id}.s`, 'BAT1.n')) && c.board.items.filter((i) => i.kind === 'resistor').length >= 3 },
    ],
    questions: [
      ask('q1', 'choice', 'Where does the current that lights the LED come from?', right('From the battery, through the collector', 'The base only decides whether that path is open.'), wrong('From the base, made larger by the transistor', 'A transistor creates nothing. It controls a current that something else supplies.'), wrong('From energy stored in the transistor', 'It stores almost none.')),
      ask('q2', 'scenario', 'A transistor that switches a motor gets very hot, although the motor turns slowly. What is the likely cause?', right('Too little base current, so it is only half on', 'It then carries current and holds a large voltage at once, and the product is heat.'), wrong('Too much base current', 'That wastes a little power in the base, but keeps the voltage across the transistor low.'), wrong('The motor turns the wrong way', 'The direction does not matter to the transistor.')),
      ponder('q3', 'concept', 'Why does the base need a resistor?', 'Base and emitter form a diode. Once it conducts, its voltage hardly rises while its current explodes, exactly as in an LED. The resistor sets the base current.'),
    ],
    see: [see('What is a transistor?', '/learn/what-is-a-transistor', 'What happens inside, layer by layer.'), see('How logic gates work', '/learn/how-logic-gates-work', 'From one switch to a decision.')],
  }),
  experiment<'circuit'>({
    id: 'waveforms', sim: 'circuit', palette: ['ac', 'resistor', 'capacitor', 'joint', 'ground'],
    intro: 'A multimeter gives one number. An oscilloscope draws what the voltage does from moment to moment, and that is often the only way to see what is wrong. You will feed it from a signal generator, and learn to read frequency, period and amplitude from the screen.',
    background: ['Alternating voltage changes direction again and again. Its [[frequency]] counts the cycles in each second.', 'The period is the time for one cycle, and the amplitude is the largest distance from the middle.', 'The screen has squares. The settings say how much time and how many volts one square stands for.'],
    objectives: ['Connect an oscilloscope', 'Read frequency, period and amplitude', 'Know four common waveforms, and what an offset does'],
    parts: ['A signal generator', 'A resistor as a load', 'An oscilloscope and a multimeter'],
    start: { board: signal, scope: { time: 5e-4, volts: [2, 2] } }, solution: { board: tuned(signal, 'GEN1', { hertz: 5000, amplitude: 4, shape: 'square', offset: 0 }), scope: { one: 'GEN1.p', time: 5e-5, volts: [2, 2] } },
    steps: [
      { text: 'Place channel 1 of the oscilloscope on the output of the generator, and switch on.', hint: 'Press Place beside channel 1, then the upper terminal of GEN1.', when: (r, c) => r.on && !!r.scope?.one && c.scope?.one === 'GEN1.p' },
      { text: 'One cycle is two squares wide at 0.5 ms per square: a period of 1 ms. Set the generator to 5 kHz, and choose a time per square that shows a few whole cycles.', hint: 'At 5 kHz one cycle takes 200 µs. Try 50 or 100 µs per square.', when: (r, c) => r.on && near(r.scope?.one?.frequency, 5000, 0.02) && (c.scope?.time ?? 1) >= 1.9e-5 && (c.scope?.time ?? 1) <= 2.1e-4 },
      { text: 'Set the amplitude to 4 V, and check it on the screen.', when: (r) => r.on && near((r.scope?.one?.peakToPeak ?? 0) / 2, 4, 0.03) },
      { text: 'Go through the four shapes, and stop at the square wave.', when: (r, c) => r.on && value(c.board, 'GEN1', 'shape') === ('square' as never) },
      { text: 'Add an offset of 3 V. The whole wave moves up, and its average is no longer zero.', when: (r) => r.on && near(r.scope?.one?.mean, 3, 0.05) },
    ],
    explanation: [
      { tex: 'f=\\frac{1}{T}\\qquad T=\\frac{1}{5000\\ \\text{Hz}}=200\\ \\mu\\text{s}', where: [['f', 'frequency in hertz'], ['T', 'period in seconds']] },
      'The oscilloscope starts every picture at the same point of the wave, where it climbs through its middle. That is called triggering. Without it, the picture would jump about.',
      'A DC voltmeter shows only the average, so a clean sine reads zero. The AC setting measures the changing part instead. It gives the RMS value: the steady voltage that would heat a resistor just as much. For a sine that is about 71% of the amplitude, and for a square wave all of it.',
    ],
    simplified: 'The generator is ideal, with almost no internal resistance. Most real ones have 50 Ω inside. Fast signals are slowed down, often hundreds or thousands of times, so that you can watch them. The oscilloscope says by how much.',
    challenges: [
      { text: 'Set the offset back to 0 V, choose a sine, and compare the AC voltmeter with the amplitude: 4 V gives 2.83 V.', when: (r, c) => r.on && r.meterMode === 'ac' && near(r.meter?.value, value(c.board, 'GEN1', 'amplitude') * Math.SQRT1_2, 0.03) && value(c.board, 'GEN1', 'shape') === ('sine' as never) },
      { text: 'Add a capacitor in series with the resistor, put channel 2 between them, and find a frequency where the two waves are clearly shifted.', hint: 'With 1 kΩ and 1 µF, try 100 to 300 Hz.', when: (r) => r.on && Math.abs(r.scope?.phase ?? 0) > 15 },
    ],
    questions: [
      ask('q1', 'choice', 'One cycle covers 4 squares at 5 ms per square. What is the frequency?', right('50 Hz', 'The period is 20 ms, and 1 / 0.02 s is 50 Hz. This is the mains frequency in most of the world.'), wrong('20 Hz', '20 is the period in milliseconds.'), wrong('200 Hz', 'That uses one square instead of four.')),
      ask('q2', 'scenario', 'A DC voltmeter shows 0 V at a socket. Is it safe to touch?', right('No. The average of an alternating voltage is zero', 'The meter is on the wrong setting. The mains still swings hundreds of volts each way.'), wrong('Yes, zero volts means no danger', 'It means that the average is zero, and nothing more.'), wrong('Yes, if the meter is a good one', 'A good meter on the wrong setting gives the same misleading answer.')),
      ponder('q3', 'concept', 'What does an oscilloscope tell you that a multimeter cannot?', 'How the voltage changes over time: its shape, its timing, short disturbances, and how two signals are shifted against each other.'),
    ],
    see: [see('Signal scope', '/lab/signal', 'What happens when a computer samples such a wave.')],
  }),
  experiment<'circuit'>({
    id: 'rc-charging', sim: 'circuit', palette: ['battery', 'switch', 'resistor', 'capacitor', 'led', 'joint'],
    intro: 'A capacitor fills with charge the way a bath fills from a tap that slowly closes. It takes time, and that time can be chosen with two parts. Timers, filters, camera flashes and the debouncing of buttons all rest on this curve.',
    background: ['A [[capacitor]] stores [[charge]]. Its voltage can only change as fast as current brings charge.', 'The resistor limits that current. As the capacitor fills, less voltage is left for the resistor, so the current falls.', 'Resistance times capacitance gives a time in seconds, the time constant.'],
    objectives: ['Watch a capacitor charge and discharge', 'Find the time constant on the screen', 'Choose parts for a wanted delay'],
    parts: ['A 9 V battery and a switch', 'A 100 kΩ resistor and a 10 µF capacitor', 'A 1 MΩ resistor that empties the capacitor', 'An oscilloscope'],
    start: { board: charging, scope: { one: 'C1.a', time: 0.5, volts: [2, 2] } }, solution: { board: tuned(charging, 'SW1', { on: true }), scope: { one: 'C1.a', time: 0.5, volts: [2, 2] } },
    steps: [
      { text: 'Switch on the power, then close the switch by pressing it. The voltage of the capacitor climbs, quickly at first and then ever more slowly.', when: (r, c) => r.on && !!value(c.board, 'SW1', 'on') && (r.parts.C1?.v ?? 0) > 2 },
      { text: 'Wait until the curve is flat. It ends a little above 8 V, because the 1 MΩ resistor takes its share.', when: (r) => r.on && (r.parts.C1?.v ?? 0) > 7.9 },
      { text: 'Open the switch. The capacitor empties through the 1 MΩ resistor, which takes about ten times as long.', when: (r, c) => r.on && !value(c.board, 'SW1', 'on') && (r.parts.C1?.v ?? 9) < 7 && (r.parts.C1?.v ?? 0) > 0.5 },
      { text: 'Make it ten times faster: change C1 to 1 µF, and close the switch again.', when: (r, c) => r.on && value(c.board, 'C1', 'farads') < 1.3e-6 && (r.parts.C1?.v ?? 0) > 7.5 },
    ],
    explanation: [
      { tex: 'v(t)=V\\left(1-e^{-t/RC}\\right)\\qquad \\tau=R\\cdot C', where: [['\\tau', 'the time constant: 100 kΩ × 10 µF = 1 s'], ['V', 'the voltage it is heading for']] },
      'After one time constant the capacitor has reached 63% of its final voltage, after two 86%, and after five more than 99%. The curve never quite arrives, because the current that fills it depends on what is still missing.',
      'Here two resistors play a part. While charging, the capacitor sees 100 kΩ and 1 MΩ side by side, so the time constant is about 0.9 s and the end point 8.2 V. While discharging, only the 1 MΩ remains, and the time constant is 10 s.',
    ],
    simplified: 'The capacitor is ideal. Real electrolytic capacitors leak a little and differ from their printed value by up to 20%.',
    challenges: [
      { text: 'Choose another capacitor, so that it needs between 4 and 6 seconds to reach 63% of its final voltage. That is a time constant of about 5 s.', when: (r, c) => r.on && !!value(c.board, 'SW1', 'on') && near(1 / (1 / value(c.board, 'R1', 'ohms') + 1 / value(c.board, 'R2', 'ohms')) * value(c.board, 'C1', 'farads'), 5, 0.2) },
      { text: 'Watch the resistor too: place channel 2 between the switch and R1. It shows a steady 9 V. The gap between the two lines is the voltage across R1, and it shrinks.', when: (r, c) => r.on && !!c.scope?.two && joined(c.board, c.scope.two, 'R1.a') },
    ],
    questions: [
      ask('q1', 'choice', 'What is the time constant of 47 kΩ and 100 µF?', right('4.7 s', '47,000 × 0.0001 = 4.7.'), wrong('0.47 s', 'One zero too few. 100 µF is 0.0001 F.'), wrong('47 s', 'One zero too many.')),
      ask('q2', 'scenario', 'A device is unplugged, and you open it after five minutes. Why might a large capacitor inside still be dangerous?', right('Without a path to discharge, it can hold its voltage for a long time', 'Many devices have a discharge resistor. If it has failed, the charge stays.'), wrong('Capacitors make their own electricity', 'They only store what they were given.'), wrong('It cannot be, since the plug is out', 'The stored energy does not depend on the plug any more.')),
      ponder('q3', 'concept', 'Why does the charging slow down although the battery stays the same?', 'The current depends on the voltage across the resistor, which is the battery minus the capacitor. As the capacitor fills, that difference shrinks, and so does the current.'),
    ],
    see: [see('Design a low-pass filter', '/lab/circuit-design/design-filter', 'The same two parts, used on signals.')],
  }),
  experiment<'circuit'>({
    id: 'rectifier', sim: 'circuit', palette: ['ac', 'diode', 'resistor', 'capacitor', 'joint', 'ground'],
    intro: 'The mains delivers alternating current. Electronics needs direct current. Every charger bridges that gap, and its first step is a part that lets current pass one way only. Watch a diode cut a sine wave in half, and see what the missing half costs.',
    background: ['A [[diode]] conducts from anode to cathode, once it has about 0.6 to 0.7 V across it.', 'Against its direction it blocks almost completely.', 'Turning alternating into direct current is called rectifying.'],
    objectives: ['Build a half-wave rectifier', 'See the voltage that a diode keeps for itself', 'Compare the input and the output on two channels'],
    parts: ['A signal generator at 50 Hz', 'A silicon diode', 'A 1 kΩ resistor as the load'],
    start: { board: rectifier, scope: { time: 5e-3, volts: [2, 2] } }, solution: { board: rectifierDone, scope: { one: 'GEN1.p', two: 'R1.a', time: 5e-3, volts: [2, 2] } },
    steps: [
      { text: 'Join the generator to the anode of the diode, the cathode to R1, and R1 back to the generator.', when: (_, c) => joined(c.board, 'GEN1.p', 'D1.a') && joined(c.board, 'D1.k', 'R1.a|R1.b') && joined(c.board, 'R1.a|R1.b', 'GEN1.n') },
      { text: 'Put channel 1 on the generator and channel 2 on the cathode of the diode. Switch on.', when: (r, c) => r.on && !!c.scope?.one && !!c.scope?.two && joined(c.board, c.scope.one, 'GEN1.p') && joined(c.board, c.scope.two, 'D1.k') },
      { text: 'Compare the two peaks. The output is about 0.7 V lower than the input, and the lower half is gone.', when: (r) => r.on && (r.scope?.two?.min ?? -9) > -0.2 && near(r.scope?.two?.max, (r.scope?.one?.max ?? 0) - 0.65, 0.06) },
      { text: 'Turn the diode round. Now only the lower half passes.', hint: 'Remove its two wires, and join them the other way round.', when: (r, c) => r.on && joined(c.board, 'GEN1.p', 'D1.k') },
    ],
    explanation: [
      'While the generator is positive, it pushes current through the diode and the resistor. The diode keeps about 0.7 V, and the rest appears at the resistor. While the generator is negative, the diode blocks, no current flows, and the voltage at the resistor is zero.',
      'The output never changes direction any more, but it is far from steady: it pulses fifty times a second, with a gap after each pulse. A capacitor can fill these gaps, and four diodes in a bridge can use the other half too.',
    ],
    simplified: 'The diode follows the equation of a common small signal diode, without the short moment that real diodes need to stop conducting. The generator stands in for a transformer. Never connect a circuit like this to the mains. Large real capacitors usually have a plus and a minus side and a voltage limit, and can burst if either is ignored.',
    challenges: [
      { text: 'Add a capacitor across the resistor, large enough that the output never falls below 4 V.', hint: 'Try 47 µF first, and then more.', when: (r, c) => r.on && (r.scope?.two?.min ?? 0) > 4 && c.board.items.some((i) => i.kind === 'capacitor') },
      { text: 'Lower the amplitude to 0.5 V. Why does nothing arrive?', when: (r, c) => r.on && value(c.board, 'GEN1', 'amplitude') <= 0.5 && Math.abs(r.scope?.two?.peakToPeak ?? 1) < 0.15 },
    ],
    questions: [
      ask('q1', 'choice', 'Why is the output peak lower than the input peak?', right('The diode needs about 0.7 V to conduct', 'This voltage stays across the diode and turns into heat.'), wrong('The resistor uses it up', 'The resistor is where the output is measured.'), wrong('Half of the wave is missing', 'That explains the gaps, and not the height of the peak.')),
      ask('q2', 'scenario', 'A device must survive a battery that is put in the wrong way round. What does one diode in the supply line cost?', right('A little voltage and heat, all the time', 'About 0.7 V times the current. Better designs use a MOSFET, which drops much less.'), wrong('Nothing, diodes are ideal', 'They keep part of the voltage.'), wrong('Half of the battery’s energy', 'Half a wave is only lost with alternating current.')),
      ponder('q3', 'concept', 'What could you do with the half of the wave that this circuit throws away?', 'Four diodes in a bridge guide both halves through the load in the same direction. The gaps become shorter, and the capacitor can be smaller.'),
    ],
    see: [see('Design a power supply', '/lab/circuit-design/design-supply', 'Go on with the capacitor, and meet a specification.'), see('What is a semiconductor?', '/learn/what-is-a-semiconductor', 'Why the junction conducts one way.')],
  }),
]
