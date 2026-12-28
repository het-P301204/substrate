import type { Lesson } from '../../types'
import { cite } from '../../sources'
import { ask, ponder, right, simply, technically, wrong } from '../../write'

export default {
  id: 'filters-and-resonance',
  intro: {
    what: 'A filter lets some frequencies pass and holds others back. It takes only a resistor and a capacitor. Put a coil and a capacitor together and something new appears: a circuit that prefers **one** frequency, and rings when you strike it.',
    why: 'No signal arrives alone. The slow voltage of a temperature sensor carries the hum of the mains, the hiss of a switching supply and a local radio station. You want one of them and not the rest.',
    problem: 'You cannot separate mixed signals by looking at how large they are. But they differ in how **fast** they change, and capacitors and coils treat fast and slow changes differently. That difference is a sieve.',
    where: 'In front of every analog-to-digital converter, in every loudspeaker, in every power supply, and in every radio. The clock of nearly every computer begins with a resonance that is never allowed to die.',
    engineer: 'Filters appear whether you want them or not. Every trace has capacitance, and every wire has inductance. If you understand them, you can explain why an edge is rounded, why a supply rings, and why a sensor is slow.',
  },
  simple: [
    { type: 'statement', text: 'Hang a heavy ball on a string and wiggle your hand. Move slowly, and the ball follows. Move fast, and it hardly stirs.' },
    'The ball is a **low-pass filter**. Slow movements get through, and fast ones do not. A resistor and a capacitor do the same with voltage. The capacitor is a small tank that must be filled through a thin pipe. If the voltage changes slowly, the tank keeps up. If it wiggles quickly, the level in the tank barely moves, and what you read there is smooth.',
    'Swap the two parts, and you get the opposite, a **high-pass** filter. It ignores what stays the same and lets through only what changes. Loudspeakers use one so that the small tweeter gets the hiss of a cymbal and is spared the thump of the drum.',
    'Now replace the string with a spring. Push the ball, and it bounces up and down in its own rhythm. Push it gently in **exactly** that rhythm, as with a child on a swing, and it goes higher and higher. This is **resonance**. A coil and a capacitor do it with current: energy sloshes between them, and one frequency is favoured above all others.',
    'Tuning a radio used to mean exactly that. Turning the knob changed a capacitor, and with it the one frequency that the circuit would answer to. A hundred stations hit the antenna, and one makes the circuit swing.',
  ],
  fundamentals: [
    { type: 'concepts', items: [
      { name: 'Frequency', body: 'How many times a second something repeats, in hertz. A steady voltage has frequency zero.', term: 'frequency' },
      { name: 'Cutoff frequency', body: 'The border of a filter. Here the output still has about 71% of the voltage. It is a slope, not a cliff.', term: 'cutoff' },
      { name: 'Impedance', body: 'Resistance for signals that change. A capacitor’s gets smaller as the frequency rises, and a coil’s gets larger.', term: 'impedance' },
      { name: 'Time constant', body: 'Resistance times capacitance. After this time the capacitor has done about 63% of its way. After five of them it is practically there.' },
      { name: 'Resonance', body: 'The frequency at which a coil and a capacitor hand their energy back and forth.' },
      { name: 'Quality factor', body: 'Called Q. How long a resonance rings, and how picky it is. High Q means a pure tone and a narrow choice.' },
    ] },
    'A filter of one resistor and one capacitor needs one sum. Multiply the two values, multiply by 6.28, and take one divided by the result. With 1 kilohm and 100 nanofarads that gives about 1,600 hertz. Slower signals pass, and faster ones fade.',
    'How strongly do they fade? Ten times above the border, a tenth is left. A hundred times above, a hundredth. If you need more, put two filters in a row.',
  ],
  inside: [
    'Watch a low-pass filter deal with three signals that arrive together: a slow one from a sensor, the hum of the mains, and a fast whistle from a switching supply.',
    { type: 'walk', title: 'Three signals meet a filter', diagram: {
      label: 'A sensor signal mixed with 50 hertz hum and 100 kilohertz noise goes through a resistor to a capacitor that leads to ground, and from there to a converter.',
      nodes: { slow: ['Sensor, 1 Hz', 0, 0, 'connection'], hum: ['Hum, 50 Hz', 0, 1, 'matter'], fast: ['Noise, 100 kHz', 0, 2, 'matter'], r: ['Resistor, 10 kΩ', 1, 1, 'matter'], c: ['Capacitor, 100 nF', 1, 2, 'matter'], adc: ['Converter', 2, 1, 'code'], ground: ['Ground', 2, 2] },
      links: ['slow>r', 'hum>r', 'fast>r', 'r>adc', 'r<>c', 'c>ground: what is fast'],
    }, steps: [
      { title: 'Where is the border?', body: '10 kilohms and 100 nanofarads give a cutoff of 160 hertz.', technical: 'f_c = 1 / (2πRC) = 1 / (6.28 × 10⁴ × 10⁻⁷) = 159 Hz. The time constant is 1 ms.', at: ['r', 'c'] },
      { title: 'The slow signal', body: 'To something that changes once a second, the capacitor is a tank that is always full to the right level. It passes unchanged.', technical: 'At 1 Hz the capacitor’s impedance is 1.6 MΩ, against 10 kΩ of the resistor. The loss is about 0.002%.', at: ['slow', 'r', 'adc'] },
      { title: 'The fast noise', body: 'To something that changes a hundred thousand times a second, the capacitor is nearly a short circuit. The noise takes that way to ground. About one part in 600 is left.', technical: 'Its impedance is 16 Ω there. Signals above the cutoff also arrive late, by up to a quarter of a period.', at: ['fast', 'r', 'c', 'ground'] },
      { title: 'And the hum?', body: 'It lies below the border, so 95% of it gets through. This filter does not help against it.', technical: 'To cut 50 Hz by ten you need a cutoff at 5 Hz. The signal then needs about a sixth of a second to settle. A better way is to average in the program over whole periods of 20 ms.', at: ['hum', 'r', 'adc'] },
      { title: 'The price', body: 'A filter that keeps out more also reacts more slowly. You always trade quiet for speed.', at: ['r', 'c', 'adc'] },
    ] },
    'So before you choose a filter, write down two numbers: the fastest change you want to **keep**, and the slowest one you want to **lose**. The border goes in between. If they are close together, one resistor and one capacitor will not be enough.',
  ],
  deep: [
    ...simply(
      'What about coils? A coil behaves like a flywheel: it takes time to get a current going and time to stop it. A coil and a resistor also make a filter, and it is used where large currents flow and a resistor would waste too much, for example in power supplies.',
      'Coil and capacitor together are the ball on the spring. Energy goes from the electric field of the capacitor to the magnetic field of the coil and back. Resistance is the friction. With little friction, it rings for a long time.',
      'Ringing can be a nuisance. Many digital signals show a small shiver after each edge, because the wire is a tiny coil and the chip’s input a tiny capacitor. A small resistor in the line works like a hand laid on a bell.',
      'It can also be a treasure. A slice of **quartz crystal** is a bell of extraordinary purity. It bends when voltage is applied and gives voltage when it bends. Add an amplifier that gives it a tiny push in every swing, and it goes on for years, wrong by less than a minute a month. That is the clock in your watch.',
      { type: 'expand', title: 'Why does a crystal have two little capacitors beside it?', text: 'The frequency on the label is true only when the crystal sees a certain capacitance. The maker states it. The two small capacitors, together with a little that the board itself adds, provide exactly that. Without them the clock would run a bit fast, or not start at all.' },
    ),
    ...technically(
      'What is left of a signal behind a first-order low-pass:',
      { type: 'formula', tex: '\\frac{V_{out}}{V_{in}} = \\frac{1}{\\sqrt{1 + (2\\pi f R C)^2}}', inputs: [
        { symbol: 'f', name: 'frequency of the signal', unit: 'Hz', min: 0.1, max: 1e7, value: 1000, log: true },
        { symbol: 'R', name: 'resistor', unit: 'Ω', min: 10, max: 1e6, value: 1000, log: true },
        { symbol: 'C', name: 'capacitor', unit: 'F', min: 1e-12, max: 1e-4, value: 1e-7, log: true },
      ], result: { symbol: 'share', name: 'voltage that gets through', unit: '%', of: (v) => 100 / Math.sqrt(1 + (2 * Math.PI * v.f * v.R * v.C) ** 2) }, say: (v, s) => { const fc = 1 / (2 * Math.PI * v.R * v.C); return `The cutoff is at ${fc >= 1000 ? `${(fc / 1000).toPrecision(3)} kHz` : `${fc.toPrecision(3)} Hz`}. Your signal is ${v.f < fc ? 'below it and passes' : 'above it and fades'}, at ${(20 * Math.log10(s / 100)).toFixed(1)} dB.` } },
      'Swap R and C for a high-pass, with the same cutoff. For a coil and a resistor, the cutoff is R / (2πL), and the time constant L/R. One pole gives −20 dB per decade, and n poles −20n. Two RC stages in a row load each other, so an operational amplifier is put between them or inside them. Such **active filters** come in families: Butterworth for a flat passband, Bessel for clean edges, and Chebyshev for a steeper slope with some ripple.',
      'With a coil and a capacitor, the impedances have opposite signs. At one frequency they cancel:',
      { type: 'formula', tex: 'f_0 = \\frac{1}{2\\pi\\sqrt{LC}}', inputs: [
        { symbol: 'L', name: 'coil', unit: 'H', min: 1e-9, max: 0.1, value: 1e-4, log: true },
        { symbol: 'C', name: 'capacitor', unit: 'F', min: 1e-12, max: 1e-4, value: 2.5e-10, log: true },
        { symbol: 'R', name: 'resistance in series', unit: 'Ω', min: 0.01, max: 1000, value: 10, log: true },
      ], result: { symbol: 'f_0', name: 'resonant frequency', unit: 'Hz', of: (v) => 1 / (2 * Math.PI * Math.sqrt(v.L * v.C)) }, say: (v, f) => { const q = Math.sqrt(v.L / v.C) / v.R, w = f / q; return `Q = √(L/C) / R = ${q.toPrecision(3)}. ${q > 0.5 ? `It passes a band about ${w >= 1000 ? `${(w / 1000).toPrecision(2)} kHz` : `${w.toPrecision(2)} Hz`} wide and rings for roughly ${q < 1 ? 'less than one swing' : `${Math.round(q)} swings`}.` : 'With this much resistance it does not ring at all.'}` } },
      'The defaults are an old medium-wave radio at about 1 MHz. Q is the ratio of stored energy to energy lost per radian, and the bandwidth is f₀ / Q. An ordinary coil reaches a Q of 50 to 200. A quartz crystal has 10,000 to several hundred thousand, which is why it can keep time.',
      'An **oscillator** needs two things. Once round the loop the signal must come back in step, and it must come back at least as strong. A CMOS inverter inside the chip gives the strength, and the crystal picks the frequency at which the phase is right. The load capacitors follow from C = 2 (C_L − C_stray). For a crystal specified at 18 pF and about 5 pF from pins and traces, that is 26 pF each, so 27 pF.',
      { type: 'expand', title: 'The supply that rings', text: 'A long cable has about a microhenry per metre. Together with the ceramic capacitor at the input of your board it forms a resonant circuit with hardly any resistance. Plug in a live 12 volt supply, and the voltage at the board can swing to nearly 24 before it settles. Boards have died of this. An electrolytic capacitor beside the ceramic one damps it, because its inner resistance is friction.' },
    ),
  ],
  world: [
    { type: 'examples', items: [
      { title: 'Smart speaker', body: 'The digital amplifier switches hundreds of thousands of times a second. A coil and a capacitor behind it let only the music through to the loudspeaker.', to: '/how-things-work/smart-speaker' },
      { title: 'Smartwatch', body: 'A crystal cut like a tiny tuning fork swings 32,768 times a second. Halve that fifteen times and you have exactly one tick a second.', to: '/how-things-work/smartwatch' },
      { title: 'Contactless cards', body: 'The coil in the card and a capacitor are tuned to the reader’s frequency. That is how it gathers enough energy to run a chip without a battery.', to: '/visualizations/nfc-and-rfid' },
      { title: 'Buttons', body: 'A resistor and a capacitor at a button smooth away the bouncing of its contacts. It is the simplest useful filter you can build.', to: '/engineering/handbook/mechanical-switch' },
    ] },
  ],
  parts: [
    'Four basic arrangements. In each, ask what happens to a very slow and to a very fast signal, and you can tell them apart without a formula.',
    { type: 'explorer', diagram: {
      label: 'An input feeds four kinds of filter: low-pass, high-pass, band-pass and notch. A crystal is shown as an extremely narrow band-pass that sets a clock.',
      nodes: { input: ['Mixed signal', 1, 0, 'matter'], low: ['Low-pass', 0, 1, 'connection'], high: ['High-pass', 2, 1, 'connection'], band: ['Band-pass', 1, 1, 'connection'], notch: ['Notch', 3, 1, 'connection'], crystal: ['Crystal', 1, 2, 'machines'], clock: ['Clock', 2, 2, 'logic'] },
      links: ['input>low', 'input>high', 'input>band', 'input>notch', 'band>crystal: far narrower', 'crystal>clock'],
    }, components: [
      { id: 'input', name: 'Mixed signal', purpose: 'Everything at once.', how: 'Any signal can be seen as a sum of pure tones. A filter treats each of them separately.', technical: 'A square wave of 1 kHz contains 3, 5, 7 kHz and so on. That is why a low-pass rounds its corners.', inputs: 'The world', outputs: 'A sum of frequencies', connects: 'The filter', topic: 'analog-digital-signals' },
      { id: 'low', name: 'Low-pass', purpose: 'Keeps what is slow.', how: 'Resistor in the line, capacitor to ground. A coil in the line does the same without wasting power.', inputs: 'The mixture', outputs: 'The smooth part', connects: 'Sensors and converters', common: 'Before every converter', topic: 'filters-resonance' },
      { id: 'high', name: 'High-pass', purpose: 'Keeps what changes.', how: 'Capacitor in the line, resistor to ground. A steady voltage cannot pass a capacitor.', technical: 'Also called AC coupling. It removes the resting voltage between two amplifier stages.', inputs: 'The mixture', outputs: 'The changing part', connects: 'Audio stages, tweeters', common: '10 Hz to remove drift', topic: 'filters-resonance' },
      { id: 'band', name: 'Band-pass', purpose: 'Keeps one region.', how: 'A low-pass and a high-pass in a row, or a coil and a capacitor in resonance.', technical: 'Narrow ones use resonance, and the narrowness is given by Q.', inputs: 'The mixture', outputs: 'One band', connects: 'Radio receivers', common: 'One Wi-Fi band, one station', topic: 'radio-communication' },
      { id: 'notch', name: 'Notch', purpose: 'Removes one frequency.', how: 'The reverse of the band-pass. Everything passes except one tone.', technical: 'In software it is a few lines of code. Medical instruments use it against 50 or 60 Hz.', inputs: 'A signal with hum', outputs: 'The same without', connects: 'Sensitive amplifiers', common: '50 or 60 Hz', topic: 'filters-resonance' },
      { id: 'crystal', name: 'Crystal', purpose: 'Chooses one frequency with great precision.', how: 'A slice of quartz that vibrates and turns motion into voltage and back.', technical: 'Off by perhaps 10 to 50 parts per million. Twenty ppm are 1.7 seconds a day.', inputs: 'Small pushes from an amplifier', outputs: 'A steady swing', connects: 'Two load capacitors and the chip', common: '32.768 kHz, 8 to 40 MHz', topic: 'oscillators' },
      { id: 'clock', name: 'Clock', purpose: 'Gives a chip its beat.', how: 'The swing is squared up, then multiplied or divided to the speeds that the chip needs.', technical: 'A phase-locked loop compares a divided copy of a fast oscillator with the crystal and corrects it. It contains a low-pass filter of its own.', inputs: 'A clean tone', outputs: 'Square pulses', connects: 'Every register', common: 'A few MHz to several GHz', topic: 'clock-signals' },
    ] },
  ],
  system: [
    'A converter in a microcontroller looks at a signal only now and then. If something changes faster than half the rate at which it looks, it appears as a slow movement that was never there. This is [[aliasing]], and no program can remove it afterwards. The filter has to come **before**.',
    { type: 'mermaid', code: 'flowchart LR\n  A[What is the fastest change\\nthat matters?] --> B[Cutoff a little above it]\n  B --> C[Sample at least ten times\\nas fast as the cutoff]\n  C --> D{Is noise above half\\nthe sample rate small enough?}\n  D -- no --> E[Sample faster, or add a stage]\n  E --> C\n  D -- yes --> F[Average in the program\\nif it is still restless]', label: 'A flowchart for choosing the cutoff frequency and the sample rate together', caption: 'Hardware removes what the converter must never see. Software polishes the rest.' },
    'An example. A water tank changes over minutes, so a cutoff of 1 hertz is generous: 100 kilohms and 1.5 microfarads. Sample ten times a second, average ten values, and report once a second. The hum has shrunk to a fiftieth before the converter sees it. The average calms random noise, but not what is left of the hum: looked at exactly ten times a second, 50 hertz seems to stand still. If that matters, spread ten readings evenly over 20 milliseconds and average those.',
  ],
  security: [
    { type: 'concepts', items: [
      { name: 'Signals injected on purpose', body: 'Researchers have shown that strong radio or sound can move the readings of badly filtered sensors. A filter at the input, and a check that two different sensors agree, make this much harder.' },
      { name: 'Resonance that breaks things', body: 'Mechanics obeys the same mathematics. A machine that shakes at the natural frequency of its frame can tear itself apart. Motor controllers skip over such speeds.' },
      { name: 'A clock that is disturbed', body: 'If an attacker can speed up or stop the clock of a chip for an instant, it may skip a check. Secure chips therefore use their own internal oscillator and watch it.' },
      { name: 'Leaking to the neighbours', body: 'A supply without a filter sends its noise back into the cable, which works as an antenna. The law limits this, and the filter at the plug is the price of being allowed to sell.' },
    ] },
  ],
  takeaways: [
    'A filter sorts signals by how fast they change.',
    'For a resistor and a capacitor, the border is one divided by 6.28 times R times C.',
    'Ten times beyond the border, a single stage leaves a tenth.',
    'A coil and a capacitor resonate at one frequency. Little resistance means long ringing and a narrow choice.',
    'Filter before you sample. What the converter has misread cannot be repaired.',
    'Quieter always means slower.',
  ],
  check: { questions: [
    ask('swap', 'choice', 'A capacitor sits in the line and a resistor leads to ground. A steady 5 volts are applied. What comes out after a while?',
      right('Nothing', 'This is a high-pass. Once the capacitor is charged, no more current flows, and the resistor pulls the output to zero.'),
      wrong('5 volts', 'That would be the low-pass, with the resistor in the line.'),
      wrong('2.5 volts', 'The two parts do not share a steady voltage like two resistors. The capacitor takes all of it.')),
    ask('cutoff', 'choice', 'You double the resistor of an RC low-pass filter. What happens to the cutoff frequency?',
      wrong('It doubles', 'More resistance makes the tank fill more slowly, so the border moves down.'),
      right('It halves', 'The cutoff is one over 2πRC. Twice the resistance gives half the frequency.'),
      wrong('It stays, because only the capacitor matters', 'It is the product of both that counts.')),
    ask('ringing', 'scenario', 'On a scope, each edge of a fast signal overshoots and shivers for a few nanoseconds. The trace is 15 cm long. What is a sensible first try?',
      wrong('A capacitor of 1 µF at the end of the line', 'It would swallow the signal together with the ringing.'),
      right('A resistor of 22 to 47 Ω at the sending end', 'It is the friction that is missing. It calms the resonance of the trace and the input and hardly slows the signal.'),
      wrong('A longer trace, to give the signal time to settle', 'More length means more inductance, and it would ring more slowly and more strongly.')),
    ponder('swing', 'concept', 'Why does a circuit with little resistance choose one frequency more sharply than one with a lot?', 'A resonance builds up over many swings. Each push has to arrive in step with what is already moving. At exactly the right frequency all pushes add up. Slightly beside it, the pushes drift out of step after a number of swings and begin to brake. With little resistance the circuit remembers many swings, so even a small mismatch has time to cancel itself. With a lot of resistance each push is forgotten quickly, and nearly any frequency will do.'),
    ponder('design', 'practice', 'A sensor changes no faster than 10 times a second. A switching supply beside it adds noise at 150 kHz. Choose a resistor and a capacitor, and say what is left of the noise.', 'Put the cutoff well above 10 Hz and far below 150 kHz, for example at 160 Hz: 10 kilohms and 100 nanofarads. The signal loses only about 0.2 percent at 10 Hz. The noise is about 940 times above the cutoff, so about a thousandth of it is left. The settling time is about five milliseconds, which does not matter here. Check that the 10 kilohms are not too much for the input of your converter.'),
  ] },
  related: [
    { label: 'Design a low-pass filter', to: '/lab/circuit-design/design-filter', why: 'Build one on the bench and watch the noise disappear.' },
    { label: 'Charge a capacitor', to: '/lab/electronics/rc-charging', why: 'The time constant, seen as a curve.' },
    { label: 'Signal filter calculator', to: '/engineering/design/low-pass-filter', why: 'Standard values for your own signal and noise.' },
  ],
  references: [
    cite('lowPass', 'Orders of filters, and the Butterworth, Bessel and Chebyshev types.'),
    cite('crystal', 'How a crystal oscillator works, and its quality factor.'),
    cite('stOscillator', 'How to calculate the load capacitors of a crystal.'),
  ],
} satisfies Lesson
