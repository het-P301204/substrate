import type { Lesson } from '../../types'
import { cite } from '../../sources'
import { ask, ponder, right, simply, technically, wrong } from '../../write'

export default {
  id: 'how-logic-gates-work',
  intro: {
    what: 'A [[logic-gate]] is a tiny circuit that answers one yes-or-no question about its inputs. An AND gate, for example, asks: are **both** of them on?',
    why: 'A [[transistor]] can switch, but it does not decide anything alone. Join a few in the right pattern and the output follows a rule. That rule is the smallest possible piece of reasoning.',
    problem: 'Machines need to act on combinations: start only if the door is shut **and** the button is pressed. Gates turn rules like that into hardware that answers in less than a billionth of a second.',
    where: 'In every digital chip. A processor is, almost entirely, gates and the wires between them.',
    engineer: 'Gates are the point where physics becomes logic. Below them you think in volts and currents. Above them you can forget the voltages and think in true and false.',
  },
  simple: [
    { type: 'statement', text: 'Picture two switches in a corridor, one after the other. The light comes on only when both are on.' },
    'You have just built an **AND** gate. Now put the two switches side by side, each with its own path to the light. Either one is enough. That is an **OR** gate.',
    'One more idea completes the set: **NOT**. It gives the opposite of what it is told. A fridge light is a NOT gate. Door shut, light off. Door open, light on.',
    'With AND, OR and NOT you can write any rule that has a yes-or-no answer. “Sound the alarm if it is armed AND (a window is open OR a door is open)” is three gates. Everything a computer decides, from which key you pressed to which move wins at chess, is built from rules like that one, just very many of them.',
    { type: 'note', title: 'Where the picture stops being true', text: 'You flip the switches in a corridor by hand. In a gate the switches are transistors, and they are flipped by the outputs of other gates.' },
  ],
  fundamentals: [
    { type: 'concepts', items: [
      { name: 'High and low', body: 'A wire near the supply voltage is called high, and one near zero is low. We agree to read high as 1 and low as 0. The circuit does not know about numbers. That is our reading of it.' },
      { name: 'Input and output', body: 'Inputs are the wires a gate looks at. The output is the wire it controls.' },
      { name: 'Truth table', body: 'A list of every combination of inputs, with the output for each. For a gate with two inputs there are only four rows, so you can know everything about it.', term: 'truth-table' },
      { name: 'NAND and NOR', body: 'AND and OR with the answer flipped. They look like oddities, but they are the ones that are easiest to build.' },
      { name: 'XOR', body: 'Exclusive or: on when the inputs **differ**. It is the gate behind adding.' },
    ] },
    { type: 'visual', visual: 'logic', caption: 'Flip the switches, or choose a row of the table. Try every single gate first, then open the half adder: two gates that add.' },
  ],
  inside: [
    'Here is the most important gate in the world, NAND, built from four transistors. The trick is to use two kinds. **n-type** transistors switch on when their input is high, and **p-type** ones switch on when it is low.',
    { type: 'walk', title: 'Inside a NAND gate', diagram: {
      label: 'Two p-type transistors side by side connect the output to the supply. Two n-type transistors in a row connect it to ground. Inputs A and B each drive one of both.',
      nodes: { supply: ['Supply (1)', 1, 0, 'matter'], pa: ['p, driven by A', 0, 1, 'logic'], pb: ['p, driven by B', 2, 1, 'logic'], out: ['Output', 1, 2, 'machines'], na: ['n, driven by A', 1, 3, 'connection'], nb: ['n, driven by B', 1, 4, 'connection'], ground: ['Ground (0)', 0, 4, 'matter'] },
      links: ['supply>pa', 'supply>pb', 'pa>out', 'pb>out', 'out>na', 'na>nb', 'nb>ground'],
    }, steps: [
      { title: 'Two paths up', body: 'The output can be joined to the supply by either of two p-type transistors. One is enough to pull it to 1.', technical: 'The pull-up network is two p-channel devices in parallel. Either conducts when its gate is low.', at: ['supply', 'pa', 'pb', 'out'] },
      { title: 'One path down', body: 'It can also be joined to ground, but only through two n-type transistors in a row. Both must be on.', technical: 'The pull-down network is two n-channel devices in series, the exact complement of the network above.', at: ['out', 'na', 'nb', 'ground'] },
      { title: 'A is 0', body: 'The p-type driven by A is on, so the output is pulled up to 1. The n-type driven by A is off, so the path down is broken, whatever B does.', at: ['supply', 'pa', 'out'] },
      { title: 'A and B are both 1', body: 'Both p-types are off, both n-types are on. The output is joined to ground and reads 0. This is the only case that gives 0, which is exactly the rule for NAND.', at: ['out', 'na', 'nb', 'ground'] },
      { title: 'Never both', body: 'In every case one side is connected and the other is broken. Current never runs straight from supply to ground, so a gate at rest uses almost no power.', technical: 'This complementary arrangement is [[cmos|CMOS]]. While inputs change there is a brief moment when both networks conduct a little, called short-circuit or crowbar current.', at: ['supply', 'pa', 'pb', 'out', 'na', 'nb', 'ground'] },
    ] },
    'Add one more pair of transistors that flips the answer, and NAND becomes AND. That is why AND costs six transistors and NAND only four. Designers who care about area think in NAND.',
  ],
  deep: [
    ...simply(
      'Why do computers use only two levels? Would ten not hold more? It would, but real wires are noisy. If you only need to tell “nearly full” from “nearly empty”, a little noise does no harm. And every gate **tidies up**: a slightly weak 1 goes in, and a clean, strong 1 comes out. A signal can pass through millions of gates without fading.',
      'Gates are quick but not instant. After an input changes, the output takes a moment to follow. Chain many gates and those moments add up. The longest chain in a chip decides how fast its clock may tick.',
      { type: 'expand', title: 'Can you really build everything from NAND?', text: 'Yes. Join both inputs of a NAND together and you have NOT. Put that NOT after a NAND and you have AND. Put a NOT on each input of a NAND and you have OR. From those three, everything else follows. Try it in the logic lab.' },
    ),
    ...technically(
      'Boolean algebra describes gates exactly. De Morgan’s laws are the pair that designers use daily, because they turn ANDs into ORs and back:',
      { type: 'equation', tex: '\\overline{A \\cdot B} = \\overline{A} + \\overline{B} \\qquad \\overline{A + B} = \\overline{A} \\cdot \\overline{B}', where: [{ symbol: 'A · B', meaning: 'A AND B' }, { symbol: 'A + B', meaning: 'A OR B' }, { symbol: 'bar', meaning: 'NOT' }] },
      'Voltages are read with margins. A family of chips guarantees that its outputs are further from the middle than its inputs require. The difference is the noise margin: how much interference a wire can pick up before a 1 might be misread.',
      '[[propagation-delay|Propagation delay]] is mostly the time taken to charge the wire and the gates it feeds. A classic 74HC00 chip, which holds four NAND gates, typically takes about 9 nanoseconds with a 4.5 V supply. A gate inside a modern processor takes a few picoseconds, because its transistors and wires are so much smaller.',
      { type: 'formula', tex: 'f_{max} = \\frac{1}{N\\,t_{gate} + t_{store}}', inputs: [
        { symbol: 'N', name: 'gates in the longest chain', unit: '', min: 2, max: 60, step: 1, value: 20 },
        { symbol: 't_gate', name: 'delay of each gate', unit: 's', min: 5e-12, max: 1e-8, value: 1e-11, log: true },
        { symbol: 't_store', name: 'time to store the result', unit: 's', min: 1e-11, max: 1e-9, value: 4e-11, log: true },
      ], result: { symbol: 'f_max', name: 'fastest clock', unit: 'Hz', of: (v) => 1 / (v.N * v.t_gate + v.t_store) }, say: (v) => `${Math.round((100 * v.N * v.t_gate) / (v.N * v.t_gate + v.t_store))}% of each tick is spent waiting for gates. Halve the chain by splitting the work in two, and the clock can go almost twice as fast.` },
      { type: 'expand', title: 'Why can a glitch appear on the output?', text: 'If two paths to the same gate have different delays, its inputs do not change together. For a moment the gate sees a combination that was never meant to exist, and its output may flicker. Synchronous design makes this harmless: results are stored only on the clock edge, after everything has settled.' },
    ),
  ],
  world: [
    { type: 'examples', items: [
      { title: 'Laptop', body: 'Holding down several keys together is detected by gates in the keyboard, and turned into one code for each combination.', to: '/how-things-work/laptop' },
      { title: 'Industrial press', body: 'Two buttons, placed far apart, must both be held before it moves. An AND gate keeps both hands out of the machine.' },
      { title: 'Server memory', body: 'XOR gates work out check bits for each word. If a stray particle flips a bit, the check no longer matches and the hardware corrects it.' },
      { title: 'Microcontroller', body: 'Before software runs at all, gates decide whether the chip may start: supply healthy AND reset not pressed.' },
    ] },
  ],
  parts: [
    'Two gates can add. This is the half adder, the seed of all arithmetic in a computer. It takes two bits and gives their sum and a carry.',
    { type: 'explorer', diagram: {
      label: 'Inputs A and B both feed an XOR gate, which gives the sum, and an AND gate, which gives the carry.',
      nodes: { a: ['Input A', 0, 0, 'matter'], b: ['Input B', 0, 1, 'matter'], xor: ['XOR gate', 1, 0, 'logic'], and: ['AND gate', 1, 1, 'logic'], sum: ['Sum', 2, 0, 'machines'], carry: ['Carry', 2, 1, 'machines'] },
      links: ['a>xor', 'b>xor', 'a>and', 'b>and', 'xor>sum', 'and>carry'],
    }, components: [
      { id: 'a', name: 'Input A', purpose: 'The first bit to add.', how: 'A wire that is high or low, set by whatever comes before it.', inputs: 'A 0 or a 1', outputs: 'The same value, to both gates', connects: 'XOR and AND', common: 'One bit of a register', topic: 'number-bases' },
      { id: 'b', name: 'Input B', purpose: 'The second bit to add.', how: 'Exactly like A. Adding does not care which comes first.', inputs: 'A 0 or a 1', outputs: 'The same value, to both gates', connects: 'XOR and AND', common: 'One bit of a register', topic: 'number-bases' },
      { id: 'xor', name: 'XOR gate', purpose: 'Finds the sum digit.', how: 'On when exactly one input is on. 0 + 1 is 1, and 1 + 0 is 1. For 1 + 1 the digit is 0, with one to carry.', technical: 'In CMOS an XOR takes from six to twelve transistors, depending on the design, which makes it slower and larger than NAND.', inputs: 'A and B', outputs: 'A XOR B', connects: 'The sum output, and the next stage in a full adder', common: 'Adders, checksums, encryption', topic: 'logic-gates' },
      { id: 'and', name: 'AND gate', purpose: 'Finds the carry.', how: 'On only when both are on, because only 1 + 1 is too big for one digit.', technical: 'Built as NAND followed by an inverter, six transistors in all.', inputs: 'A and B', outputs: 'A AND B', connects: 'The next column to the left', common: 'Enables, masks, address decoding', topic: 'logic-gates' },
      { id: 'sum', name: 'Sum', purpose: 'The digit to write down.', how: 'The answer in this column.', inputs: 'The XOR’s output', outputs: 'One bit of the answer', connects: 'A register that keeps the answer', common: 'One for each column', topic: 'combinational-circuits' },
      { id: 'carry', name: 'Carry', purpose: 'The one that moves over.', how: 'Just like carrying in school arithmetic, except that columns are worth 1, 2, 4 and 8 instead of 1, 10 and 100.', technical: 'Waiting for a carry to ripple through 64 columns would be slow, so fast adders work out carries for groups of columns in parallel.', inputs: 'The AND’s output', outputs: 'One bit for the next column', connects: 'The next adder', common: 'Ripple-carry or carry-lookahead', topic: 'combinational-circuits' },
    ] },
  ],
  system: [
    'Gates alone have no memory: change the input and the old answer is gone. Feed a gate’s output back to its own input, though, and it can hold a value. With gates that decide and gates that remember, you can build a processor.',
    { type: 'mermaid', label: 'Transistors make gates. Gates make adders and memory cells. Adders make the arithmetic unit and memory cells make registers. Together they make a processor.', caption: 'Two branches from one idea. On the left, answers that depend only on the present. On the right, circuits that remember.', code: `flowchart TB
  T["Transistors"] --> G["Logic gates"]
  G --> A["Adders and<br/>comparators"]
  G --> F["Flip-flops,<br/>which remember"]
  A --> U["Arithmetic logic unit"]
  F --> R["Registers"]
  U --> P["Processor"]
  R --> P` },
  ],
  security: [
    { type: 'concepts', items: [
      { name: 'A missing case', body: 'A gate does exactly what it was told, including in the case the designer forgot. Truth tables are a defence: they make you write down every combination.' },
      { name: 'Floating input', body: 'An input connected to nothing is neither 1 nor 0. It drifts, and the output flickers. Unused inputs are always tied high or low.' },
      { name: 'Fail-safe wiring', body: 'Alarm loops are wired so that “all is well” is a current flowing. Cut the wire and the loop reads as an alarm, not as peace and quiet.' },
    ] },
    ...technically('Gates draw a small pulse of current when their outputs change, so the power a chip uses hints at the data inside. Cryptographic hardware uses balanced or masked logic to hide that, and memory protection uses comparators and AND gates to block an access before it happens, whatever the software intended.'),
  ],
  takeaways: [
    'A gate’s output follows a fixed rule about its inputs. A truth table lists the whole rule.',
    'AND, OR and NOT can express any yes-or-no rule, and NAND alone can build all three.',
    'A CMOS gate uses pairs of opposite transistors, so one side is always off and it hardly uses power at rest.',
    'Every gate restores its signal to a clean 0 or 1, which is why digital information does not fade.',
    'Gates take a little time. The longest chain sets the speed of the chip.',
  ],
  check: { questions: [
    ask('nand', 'choice', 'When is the output of a NAND gate 0?',
      wrong('When either input is 0', 'Then the output is 1. NAND is the opposite of AND.'),
      right('Only when both inputs are 1', 'AND would say 1 in that case, and NAND flips it. The other three rows all give 1.'),
      wrong('When the inputs differ', 'That is the rule for XNOR, which is 0 when they differ.')),
    ask('power', 'choice', 'Why does a CMOS gate use almost no power while its inputs are steady?',
      right('One of its two networks is always off, so there is no path from supply to ground', 'Current flows only for the moment when the gate changes state.'),
      wrong('Its transistors are too small to use power', 'Small ones use less, but billions with a path to ground would melt the chip.'),
      wrong('It is disconnected from the supply until needed', 'It stays connected. It is the arrangement of transistors that blocks the path.')),
    ask('alarm', 'scenario', 'An alarm should sound when it is armed and either the door or the window is open. Which gates do you need?',
      wrong('Two ANDs', 'That would need the door and the window open at once.'),
      right('One OR and one AND', 'OR the door with the window, then AND the result with “armed”.'),
      wrong('Two ORs', 'Then arming the alarm would set it off even with everything shut.')),
    ponder('tidy', 'concept', 'Why can digital signals pass through millions of gates without getting worse, when a photocopy of a photocopy does?', 'Each gate only asks whether its input is nearer to high or low, then makes a fresh, full-strength output from its own supply. Small errors are thrown away at every step. A photocopier copies the errors along with the picture, so they build up.'),
    ponder('not-from-nand', 'practice', 'Open the logic lab and choose NAND. How could you turn it into a NOT gate?', 'Give both inputs the same value. With both at 0 the output is 1, and with both at 1 it is 0. That is NOT. In a real circuit you would simply join the two input wires together.'),
  ] },
  related: [
    { label: 'Logic gates lab', to: '/lab/logic', why: 'Go on to the full adder and the multiplexer.' },
    { label: 'Boolean algebra', to: '/explore/digital-logic/boolean-algebra', why: 'The rules behind the rules.' },
  ],
  references: [
    cite('cmosGates', 'How paired p-type and n-type transistors make NAND and other gates.'),
    cite('hc00', 'Supply range and typical delay of a real NAND gate chip.'),
  ],
} satisfies Lesson
