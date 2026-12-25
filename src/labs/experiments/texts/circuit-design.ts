import { ask, ponder, right, wrong } from '@/content/write'
import { circuitKinds as kinds } from '../../electronics/parts'
import type { Board } from '../../engine/types'
import { board, experiment, linked, near, see, tuned, valueOf, wired } from '../write'

const joined = (b: Board, x: string, y: string) => linked(b, kinds, x, y)
const value = (b: Board, id: string, key: string) => valueOf(b, kinds, id, key) as number

const indicator = board({ BAT1: ['battery', 40, 140, { volts: 12 }], R1: ['resistor', 160, 40, { ohms: 330, rating: 0.25 }], LED1: ['led', 320, 60, { colour: 'red' }, 1], LED2: ['led', 320, 190, { colour: 'red' }, 1] }, 'BAT1.p R1.a', 'R1.b LED1.a', 'LED1.k LED2.a')
const filter = board({ GEN1: ['ac', 40, 100, { hertz: 100, amplitude: 1 }], R1: ['resistor', 160, 40, { ohms: 1000 }], C1: ['capacitor', 320, 100, { farads: 1e-8 }, 1] }, 'GEN1.p R1.a', 'R1.b C1.a', 'C1.b GEN1.n')
const relay = board({ BAT1: ['battery', 20, 160, { volts: 12 }], SW1: ['switch', 80, 260], R1: ['resistor', 190, 260, { ohms: 4700 }], Q1: ['npn', 320, 240, { gain: 200 }], K1: ['relay', 340, 60, { ohms: 240, henries: 0.2, pull: 0.03 }], BAT2: ['battery', 640, 80, { volts: 12 }], LAMP1: ['lamp', 520, 0, { ohms: 60, full: 2.4 }] }, 'BAT1.p K1.a', 'BAT2.p LAMP1.b', 'LAMP1.a K1.no', 'K1.com BAT2.n')
const supply = board({ GEN1: ['ac', 40, 120, { hertz: 50, amplitude: 12 }], D1: ['diode', 140, 60], C1: ['capacitor', 280, 120, { farads: 1e-5 }, 1], R1: ['resistor', 400, 120, { ohms: 470, rating: 1 }, 1] }, 'GEN1.p D1.a', 'D1.k C1.a', 'C1.a R1.a', 'R1.b C1.b', 'C1.b GEN1.n')

export default [
  experiment<'circuit'>({
    id: 'design-indicator', sim: 'circuit', palette: ['battery', 'resistor', 'led', 'switch', 'joint'],
    intro: 'You need a small red signal in a car: two LEDs, bright enough to see in daylight, and running for years. The supply is called 12 V, but while the engine runs it is closer to 14.4 V. A design is only good if it holds at both.',
    background: ['Two red LEDs in series hold about 4 V together, and one current flows through both.', 'Small LEDs are bright at 10 to 20 mA, and do not last above 30 mA.', 'A common resistor may turn 0.25 W into heat. Designers stay well below that.'],
    objectives: ['Turn a requirement into a resistor value', 'Check a design at both ends of its supply range', 'Keep the heat of a part within its rating'],
    parts: ['A battery that you can set between 11 and 14.4 V', 'Two red LEDs', 'One resistor'],
    start: { board: indicator }, solution: { board: tuned(tuned(wired(indicator, 'LED2.k BAT1.n'), 'R1', { ohms: 680 }), 'BAT1', { volts: 14.4 }) },
    steps: [
      { text: 'Close the loop from the second LED back to the battery, and switch on.', when: (r, c) => r.on && joined(c.board, 'LED2.k', 'BAT1.n') && (r.parts.LED2?.i ?? 0) > 0.001 },
      { text: 'At 12 V the current is about 24 mA. Choose R1 so that it lies between 10 and 15 mA.', hint: 'The resistor holds 12 − 4 = 8 V. Eight volts divided by 12 mA is about 670 Ω, and 680 Ω is a value you can buy.', when: (r, c) => r.on && near(value(c.board, 'BAT1', 'volts'), 12, 0.01) && (r.parts.LED1?.i ?? 0) >= 0.01 && r.parts.LED1.i <= 0.015 },
      { text: 'Now the engine runs: set the battery to 14.4 V. The current must stay below 20 mA, and R1 must take less than 0.2 W.', when: (r, c) => r.on && value(c.board, 'BAT1', 'volts') >= 14.4 && (r.parts.LED1?.i ?? 1) < 0.02 && (r.parts.LED1?.i ?? 0) > 0.01 && (r.parts.R1?.p ?? 1) < 0.2 },
    ],
    explanation: [
      { tex: 'R=\\frac{V_{supply}-2\\,V_{LED}}{I}', where: [['V_{supply}', '12 to 14.4 V'], ['V_{LED}', 'about 2 V for each red LED'], ['I', 'the current you want']] },
      'With 680 Ω about 12 mA flow at 12 V, and about 15 mA at 14.4 V. The supply rises by 20%, and the current by about 30%, because the LEDs keep their 4 V in both cases and the resistor gets the whole difference.',
      'Putting both LEDs in one loop uses the same current twice. Side by side, each would need its own resistor, and together they would take twice as much from the battery for the same light.',
    ],
    simplified: 'A real car battery line also carries short spikes far above 14.4 V, from motors and coils. A car part would need extra protection against those, and a fuse close to where it takes its power, because a car battery can set a shorted wire on fire.',
    challenges: [
      { text: 'Add a third LED in the same loop. Which resistor keeps 10 to 20 mA at 14.4 V?', when: (r, c) => r.on && value(c.board, 'BAT1', 'volts') >= 14.4 && c.board.items.filter((i) => i.kind === 'led' && (r.parts[i.id]?.i ?? 0) > 0.01 && r.parts[i.id].i < 0.02).length >= 3 },
      { text: 'How many blue LEDs could you put in one loop at 11 V, and still have 5 mA? Build it.', hint: 'A blue LED holds about 3 V.', when: (r, c) => r.on && near(value(c.board, 'BAT1', 'volts'), 11, 0.01) && c.board.items.filter((i) => i.kind === 'led' && i.set?.colour === 'blue' && (r.parts[i.id]?.i ?? 0) > 0.005 && r.parts[i.id].i < 0.03).length >= 3 },
    ],
    questions: [
      ask('q1', 'choice', 'Why check the design at 14.4 V when the battery is a 12 V type?', right('The supply rises while the engine charges the battery, and that is the worst case for heat and current', 'A design has to hold at the worst case, not at the name on the label.'), wrong('LEDs need 14.4 V to light', 'They need about 2 V each.'), wrong('To make the LEDs brighter', 'They do get brighter, and that is a side effect, not the reason.')),
      ask('q2', 'scenario', 'You run four red LEDs in one loop from 9 V, still with 680 Ω. What do you expect?', right('Very little light, because hardly any voltage is left for the resistor', 'Four LEDs want about 8 V. The last volt changes a lot when the battery weakens, so the current is hard to control.'), wrong('Four times the light of one', 'The voltage does not suffice for a proper current.'), wrong('A short circuit', 'The LEDs hold their voltage, so nothing is short-circuited.')),
      ponder('q3', 'practice', 'Calculate the resistor for one blue LED (3.2 V) at 5 V and 8 mA.', '5 − 3.2 = 1.8 V remain, and 1.8 V / 0.008 A = 225 Ω. The nearest common value is 220 Ω.'),
    ],
    see: [see('Build an LED circuit', '/lab/electronics/led-circuit', 'The same sum with one LED.')],
  }),
  experiment<'circuit'>({
    id: 'design-filter', sim: 'circuit', palette: ['ac', 'resistor', 'capacitor', 'inductor', 'joint', 'ground'],
    intro: 'A sensor cable picks up a high-pitched disturbance at 10 kHz. The signal itself changes slowly, at 100 Hz and below. One resistor and one capacitor can separate the two, if you place the border between them in the right spot.',
    background: ['A capacitor hardly lets slow changes through, and lets fast ones pass easily.', 'Placed from the output to the return wire, it swallows fast changes before they arrive.', 'The border is called the corner frequency. There the output has fallen to 71% of the input.'],
    objectives: ['Choose R and C for a wanted corner frequency', 'Measure a filter at several frequencies', 'See that a filter also delays the signal'],
    parts: ['A signal generator with 1 V amplitude', 'A resistor and a capacitor', 'An oscilloscope with two channels'],
    start: { board: filter, scope: { one: 'GEN1.p', two: 'C1.a', time: 2e-3, volts: [0.5, 0.5] } },
    solution: { board: tuned(tuned(filter, 'C1', { farads: 1.5e-7 }), 'GEN1', { hertz: 10000 }), scope: { one: 'GEN1.p', two: 'C1.a', time: 5e-5, volts: [0.5, 0.5] } },
    steps: [
      { text: 'Switch on. Channel 1 shows the input, channel 2 the output. At 100 Hz both look the same.', when: (r, c) => r.on && near(value(c.board, 'GEN1', 'hertz'), 100, 0.05) && near((r.scope?.two?.peakToPeak ?? 0) / 2, 1, 0.05) },
      { text: 'Set the generator to 10 kHz, and shorten the time per square to match. Most of the disturbance still passes, because the corner is far too high.', hint: 'Try 50 µs per square.', when: (r, c) => r.on && near(value(c.board, 'GEN1', 'hertz'), 10000, 0.05) && near(r.scope?.two?.frequency, 10000, 0.05) },
      { text: 'Change R1 or C1 so that at most 12% of the 10 kHz signal gets through.', hint: 'You need a corner near 1 kHz: with 1 kΩ, that is about 160 nF.', when: (r, c) => r.on && near(value(c.board, 'GEN1', 'hertz'), 10000, 0.05) && near(r.scope?.two?.frequency, 10000, 0.1) && (r.scope?.two?.peakToPeak ?? 2) / 2 < 0.12 },
      { text: 'Go back to 100 Hz with the same parts. At least 95% must still get through.', hint: 'If too much is lost, the corner is too low now.', when: (r, c) => r.on && near(value(c.board, 'GEN1', 'hertz'), 100, 0.05) && near(r.scope?.two?.frequency, 100, 0.1) && (r.scope?.two?.peakToPeak ?? 0) / 2 > 0.95 && 1 / (2 * Math.PI * value(c.board, 'R1', 'ohms') * value(c.board, 'C1', 'farads')) < 1250 },
    ],
    explanation: [
      { tex: 'f_c=\\frac{1}{2\\pi R C}\\qquad \\frac{V_{out}}{V_{in}}=\\frac{1}{\\sqrt{1+(f/f_c)^2}}', where: [['f_c', 'the corner frequency'], ['f', 'the frequency you send']] },
      'With 1 kΩ and 150 nF the corner lies at 1,060 Hz. The 10 kHz disturbance is almost ten times higher, so about a tenth of it is left. The 100 Hz signal is ten times lower, and loses less than one per cent.',
      'Look at the two waves near the corner: the output runs behind the input, by 45° at the corner itself. A filter always costs some delay. That matters in control systems, where a late measurement can make things unstable.',
    ],
    simplified: 'The generator and the oscilloscope are ideal, and the cable has no capacitance of its own. Whatever you connect to the output next would shift the corner a little.',
    challenges: [
      { text: 'Find the corner by experiment: set the frequency where the output is 71% of the input.', when: (r) => r.on && near((r.scope?.two?.peakToPeak ?? 0) / (r.scope?.one?.peakToPeak ?? 9), Math.SQRT1_2, 0.03) },
      { text: 'Swap R1 and C1 to make a high-pass filter. It should block at least 90% of 100 Hz.', hint: 'The output is again the point between the two parts.', when: (r, c) => r.on && near(value(c.board, 'GEN1', 'hertz'), 100, 0.05) && joined(c.board, 'GEN1.p', 'C1.a|C1.b') && !!c.scope?.two && joined(c.board, c.scope.two, 'C1.a|C1.b') && joined(c.board, c.scope.two, 'R1.a|R1.b') && (r.scope?.two?.peakToPeak ?? 2) / 2 < 0.1 },
    ],
    questions: [
      ask('q1', 'choice', 'Where is the corner frequency of 10 kΩ and 100 nF?', right('About 160 Hz', '1 / (2π × 10,000 × 0.0000001) is 159 Hz.'), wrong('About 1 kHz', 'That forgets the 2π.'), wrong('About 16 kHz', 'Check the prefixes: 100 nF is 10⁻⁷ F.')),
      ask('q2', 'scenario', 'A low-pass filter with its corner at 1 kHz should remove a whistle at 1,100 Hz. Will it?', right('Hardly. So close to the corner, about two thirds still pass', 'A single RC stage falls off gently. It takes several stages, or a different kind of filter, to separate frequencies that are close.'), wrong('Yes, everything above the corner is removed', 'It only gets weaker, and gradually.'), wrong('No, a low-pass filter only removes low tones', 'It is the other way round: low tones pass.')),
      ponder('q3', 'concept', 'Why is a capacitor often placed right next to the supply pins of a chip?', 'It supplies short bursts of current itself, and swallows fast disturbances on the supply line. Together with the resistance of the line it forms a low-pass filter.'),
    ],
    see: [see('Charge a capacitor', '/lab/electronics/rc-charging', 'The same two parts, seen in time instead of frequency.'), see('Signal scope', '/lab/signal', 'Why a converter needs a filter in front of it.')],
  }),
  experiment<'circuit'>({
    id: 'design-relay-driver', sim: 'circuit', palette: ['battery', 'switch', 'resistor', 'npn', 'nmos', 'relay', 'diode', 'lamp', 'joint'],
    intro: 'A control signal should switch a separate, larger circuit through a relay. The relay’s coil wants 50 mA, and that is more than the signal can give, so a transistor helps. Everything works, until you switch it off. Then the coil strikes back.',
    background: ['A relay is an electromagnet that moves a switch. The two circuits do not touch.', 'A coil is an inductor. Its current cannot stop at once.', 'When a switch forces it to stop, the voltage rises until the current finds a way.'],
    objectives: ['Drive a coil with a transistor', 'See the voltage spike of an inductor', 'Remove it with one diode in the right direction'],
    parts: ['Two separate 12 V batteries', 'A relay and a lamp', 'An NPN transistor with a base resistor', 'A switch that stands for the control signal'],
    start: { board: relay, scope: { one: 'Q1.c', time: 1e-3, volts: [20, 2] } },
    solution: { board: tuned({ items: [...wired(relay, 'K1.b Q1.c', 'Q1.e BAT1.n', 'BAT1.p SW1.a', 'SW1.b R1.a', 'R1.b Q1.b').items, { id: 'D1', kind: 'diode', x: 250, y: 90, turn: 3 }], wires: wired(relay, 'K1.b Q1.c', 'Q1.e BAT1.n', 'BAT1.p SW1.a', 'SW1.b R1.a', 'R1.b Q1.b', 'D1.a K1.b', 'D1.k K1.a').wires }, 'SW1', { on: true }), scope: { one: 'Q1.c', time: 1e-3, volts: [20, 2] } },
    steps: [
      { text: 'Finish the driver: coil to collector, emitter to battery minus, and from battery plus through SW1 and R1 to the base.', when: (_, c) => joined(c.board, 'K1.a|K1.b', 'Q1.c') && joined(c.board, 'Q1.e', 'BAT1.n') && joined(c.board, 'R1.a|R1.b', 'Q1.b') && joined(c.board, 'SW1.a|SW1.b', 'BAT1.p') && joined(c.board, 'SW1.a|SW1.b', 'R1.a|R1.b') },
      { text: 'Switch on the power, and close SW1. The relay pulls in, and the lamp in the other circuit lights up.', when: (r) => r.on && !!r.parts.K1?.on && (r.parts.LAMP1?.level ?? 0) > 0.5 },
      { text: 'Open SW1, and watch the message below the board and the oscilloscope. For a moment there is a very large voltage across the coil.', when: (r, c) => r.on && !value(c.board, 'SW1', 'on') && Math.max(Math.abs(r.parts.K1?.v ?? 0), r.scope?.one?.max ?? 0) > 100 },
      { text: 'Add a diode across the coil, with its cathode to battery plus. In normal use it blocks.', when: (_, c) => c.board.items.some((i) => i.kind === 'diode' && joined(c.board, `${i.id}.k`, 'BAT1.p') && joined(c.board, `${i.id}.a`, 'Q1.c')) },
      { text: 'Close SW1, and open it again. The spike is gone.', when: (r, c) => r.on && !value(c.board, 'SW1', 'on') && r.time > 0.02 && c.board.items.some((i) => i.kind === 'diode' && joined(c.board, `${i.id}.a`, 'Q1.c')) && (r.scope?.one?.max ?? 999) < 20 && (r.scope?.one?.max ?? 0) > 5 },
    ],
    explanation: [
      { tex: 'V=L\\cdot\\frac{\\Delta I}{\\Delta t}', where: [['L', 'the inductance of the coil, 0.2 H here'], ['\\Delta I / \\Delta t', 'how fast the current changes']] },
      'When the transistor stops the current within microseconds, the change per second is enormous, and so is the voltage. In a real circuit it grows until something gives way: the transistor breaks down, or a spark jumps across a contact.',
      'The diode gives the current a way out. The moment the transistor switches off, the current goes on through the diode, round and round, and dies away in the resistance of the coil. The voltage never rises more than 0.7 V above the battery. The price is that the relay lets go a few milliseconds later.',
    ],
    simplified: 'The transistor in this model survives any voltage, so the spike becomes far higher than it could in reality. The moving parts of the relay act at once. A real one needs 5 to 10 ms, and its contacts bounce.',
    challenges: [
      { text: 'Calculate the largest R1 that still keeps the transistor fully on, and try it: the coil must get at least 11.5 V.', hint: 'The coil takes 50 mA, and the gain is 200, so the base needs at least 0.25 mA. Designers use several times that.', when: (r, c) => r.on && !!r.parts.K1?.on && value(c.board, 'R1', 'ohms') >= 15000 && Math.abs(r.parts.K1?.v ?? 0) > 11.5 },
      { text: 'Join the diode the wrong way round. Why does the relay no longer pull in?', hint: 'The current takes the short way through the diode, past the coil. In reality this can destroy the diode or the transistor.', when: (r, c) => r.on && c.board.items.some((i) => i.kind === 'diode' && joined(c.board, `${i.id}.a`, 'BAT1.p') && joined(c.board, `${i.id}.k`, 'Q1.c')) },
    ],
    questions: [
      ask('q1', 'choice', 'Why does the diode not waste current while the relay is on?', right('It blocks, because its cathode is at the higher voltage', 'It only conducts in the short moment after the transistor switches off.'), wrong('It is too small to matter', 'A diode the wrong way round would carry a huge current here.'), wrong('The coil has a lower resistance', 'Current would still take both paths if the diode conducted.')),
      ask('q2', 'scenario', 'A microcontroller board resets itself every time a motor is switched off. What should you check first?', right('Whether there is a diode across the motor', 'A motor is a coil too. Its spike can disturb the supply of the whole board. The diode suits a DC motor that only runs one way. Drivers that can reverse need other protection.'), wrong('Whether the program has a mistake in its loop', 'Possible, but a fault that follows the motor points to the electrical side.'), wrong('Whether the motor is too slow', 'Speed does not reset a board.')),
      ponder('q3', 'concept', 'What is the advantage of a relay over a transistor for switching a lamp on the mains?', 'Its two circuits do not touch. A relay that is made for mains keeps them insulated from each other. It also switches alternating current without extra parts. In return it is slow, noisy, and wears out. Mains wiring is a job for people who are trained for it.'),
    ],
    see: [see('Switch with a transistor', '/lab/electronics/transistor-switch', 'The driver on its own.')],
  }),
  experiment<'circuit'>({
    id: 'design-supply', sim: 'circuit', palette: ['ac', 'diode', 'capacitor', 'resistor', 'joint', 'ground'],
    intro: 'Your circuit needs direct current: at least 9 V, and it must not sway by more than 1 V. What you have is alternating current with an amplitude of 12 V. A diode and a capacitor get you there, but how large does the capacitor have to be?',
    background: ['A diode lets only the upper half of the wave through.', 'A capacitor behind it fills up at every peak, and supplies the load in between.', 'What remains of the swaying is called ripple.'],
    objectives: ['Estimate a capacitor from the load and the frequency', 'Measure ripple', 'See what a second set of diodes brings'],
    parts: ['An AC source with 12 V amplitude at 50 Hz', 'A diode and a capacitor', 'A load of 470 Ω that takes about 23 mA'],
    start: { board: supply, scope: { one: 'GEN1.p', two: 'C1.a', time: 5e-3, volts: [5, 5] } },
    solution: { board: tuned(supply, 'C1', { farads: 1e-3 }), scope: { one: 'GEN1.p', two: 'C1.a', time: 5e-3, volts: [5, 5] } },
    steps: [
      { text: 'Switch on, and look at channel 2. The voltage falls almost to zero between the peaks.', when: (r) => r.on && (r.scope?.two?.peakToPeak ?? 0) > 5 },
      { text: 'Make C1 larger until the ripple is below 1 V.', hint: 'The load takes 23 mA for nearly 20 ms. Charge is current times time, and voltage is charge divided by capacitance.', when: (r) => r.on && r.time > 0.06 && (r.scope?.two?.peakToPeak ?? 9) < 1 && (r.scope?.two?.min ?? 0) > 9 },
      { text: 'Now the load grows: change R1 to 220 Ω. Is the ripple still below 1 V? If not, correct the capacitor.', when: (r, c) => r.on && r.time > 0.06 && value(c.board, 'R1', 'ohms') <= 225 && (r.scope?.two?.peakToPeak ?? 9) < 1 && (r.scope?.two?.min ?? 0) > 9 },
    ],
    explanation: [
      { tex: '\\Delta V\\approx\\frac{I\\cdot T}{C}', where: [['\\Delta V', 'the ripple'], ['I', 'current of the load, about 23 mA'], ['T', 'time between two peaks, 20 ms at 50 Hz'], ['C', 'the capacitance']] },
      'For a ripple of 1 V, 23 mA × 20 ms gives 460 µF. The next common value is 470 µF, and most designers take more, because large capacitors lose capacitance as they age. Twice the load needs twice the capacitor.',
      'The capacitor is only refilled near each peak, in short bursts. In these moments the diode carries many times the average current. A bridge of four diodes uses both halves of the wave, so the refills come twice as often, and half the capacitor is enough.',
    ],
    simplified: 'The source has almost no resistance, so the first charging pulse is unrealistically large. In reality the transformer limits it. Capacitors this large usually have a plus and a minus side. Fitted the wrong way round, or with a voltage limit that is too low, they can burst: here one for 25 V would be sensible. Never build this directly on the mains.',
    challenges: [
      { text: 'Build a bridge from four diodes, and reach less than 1 V of ripple with only 470 µF at 220 Ω. Measure with channel 2 at the upper end of the capacitor.', hint: 'Two diodes point to the plus side of the capacitor, and two come from its minus side. The minus side is no longer the return wire of the generator, so put a ground symbol on it. The oscilloscope measures from there.', when: (r, c) => r.on && r.time > 0.06 && (r.scope?.two?.peakToPeak ?? 9) < 1 && (r.scope?.two?.min ?? 0) > 9 && c.board.items.filter((i) => i.kind === 'diode').length >= 4 && value(c.board, 'C1', 'farads') <= 4.8e-4 && value(c.board, 'R1', 'ohms') <= 225 && (r.parts.R1?.i ?? 0) > 0.04 },
      { text: 'Set the source to 400 Hz, as in aircraft. How small can the capacitor be now?', when: (r, c) => r.on && r.time > 0.01 && near(value(c.board, 'GEN1', 'hertz'), 400, 0.05) && value(c.board, 'C1', 'farads') <= 1.5e-4 && (r.scope?.two?.peakToPeak ?? 9) < 1 && (r.scope?.two?.min ?? 0) > 9 },
    ],
    questions: [
      ask('q1', 'choice', 'What happens to the ripple when the capacitor is doubled?', right('It is halved', 'The same charge leaves a larger store, so the voltage falls half as much.'), wrong('It doubles', 'A larger store sways less, not more.'), wrong('It disappears', 'Some ripple always remains, as long as the load takes current.')),
      ask('q2', 'scenario', 'Phone chargers turn the mains into DC, chop that more than 50,000 times a second, and smooth it again. Why the detour?', right('Refilling so often allows a tiny capacitor and a tiny transformer', 'The time between refills shrinks a thousand times, and the needed capacitance with it.'), wrong('Phones run on alternating current', 'They run on direct current.'), wrong('It makes the charger safer to touch', 'Safety comes from the separation in the transformer, not from the frequency.')),
      ponder('q3', 'concept', 'The output still sways by 1 V. What comes next if a chip needs exactly 5 V?', 'A voltage regulator. It keeps comparing its output with a reference, and corrects the difference. The capacitor only has to keep its input high enough.'),
    ],
    see: [see('Turn AC into DC', '/lab/electronics/rectifier', 'The diode on its own.')],
  }),
]
