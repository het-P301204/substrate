import type { Lesson } from '../../types'
import { cite } from '../../sources'
import { ask, ponder, right, simply, technically, wrong } from '../../write'

export default {
  id: 'circuits-that-remember',
  intro: {
    what: 'Some circuits answer only according to what is at their inputs right now. Others remember. This lesson shows how a few gates can hold a bit, and how such bits become registers, counters and machines that follow a plan.',
    why: 'Without memory, a circuit cannot count, cannot wait, and cannot do one thing after another. Every process that has steps needs something that knows which step it is at.',
    problem: 'Gates let their input run straight through. To keep a value, a circuit must hold on to it after the input is gone. And thousands of such circuits must change at the same moment, or they will read half-finished results from one another.',
    where: 'In every register of a processor, in traffic lights, lifts, washing machines, and in the button of a lamp that is on after the first press and off after the second.',
    engineer: 'This is the other half of digital design. An ALU calculates, registers remember, and a state machine decides what comes next. With these three you can build any digital system.',
  },
  simple: [
    { type: 'statement', text: 'Two friends hold each other by the hand on a narrow wall. Push them to the left, and they stay on the left. Push them to the right, and they stay there. Nobody has to keep pushing.' },
    'Two gates can hold each other in the same way. Each one passes its output to the input of the other. Together they have two positions in which they are at rest. We call one of them 0 and the other 1. A short push changes the position, and then it stays. That is a circuit that remembers **one [[bit]]**.',
    'Now imagine a photographer who takes a picture of a street exactly once a second. Between two pictures, everybody can walk about. What counts is only where they stand when the shutter clicks. A **flip-flop** works like this camera. It looks at its input only at the click of a **[[clock]]**, keeps what it has seen, and ignores everything until the next click.',
    'Put eight flip-flops side by side on the same clock, and you have a **[[register]]** for one byte. Connect a register to a circuit that adds one, and you have a **counter**: at each click, the number goes up. Connect it to a circuit that decides what comes next, and you have a machine with a plan.',
    'A traffic light is such a machine. It remembers “I am red now”. When the time is up, it goes to the next state. It never needs to know what happened yesterday, only where it is now.',
  ],
  fundamentals: [
    { type: 'concepts', items: [
      { name: 'Latch', body: 'Holds a bit. While it is open, its output follows the input. When it closes, it keeps the last value.' },
      { name: 'Flip-flop', body: 'Takes over its input only at the edge of the clock, usually the moment when it rises. In between, it is deaf.' },
      { name: 'Register', body: 'Several flip-flops with a common clock. It holds one number.', term: 'register' },
      { name: 'Clock', body: 'A signal that goes up and down at a steady pace. It tells all flip-flops when to look.', term: 'clock' },
      { name: 'State', body: 'Everything a circuit remembers at a given moment. The next state depends on this one and on the inputs.' },
      { name: 'Counter', body: 'A register whose next state is its present one plus one.' },
    ] },
    'A circuit without memory is called **combinational**, and one with memory **sequential**. The two are used alternately: registers hold values, logic between them works out new ones, and at the next clock edge the new ones are stored. Then it starts again. Practically every digital chip is built in this rhythm.',
  ],
  inside: [
    'A flip-flop can be made from two latches, one behind the other, that are never open at the same time. Think of an air lock with two doors.',
    { type: 'walk', title: 'One bit passes the air lock', diagram: {
      label: 'A data bit passes a first latch, then a second one. The clock opens them alternately.',
      nodes: { data: ['Input D', 0, 0, 'logic'], first: ['First latch', 1, 0, 'logic'], second: ['Second latch', 2, 0, 'logic'], out: ['Output Q', 3, 0, 'logic'], clock: ['Clock', 1, 1, 'matter'], inverter: ['Inverted clock', 2, 1, 'matter'] },
      links: ['data>first', 'first>second', 'second>out', 'clock>first: open at 0', 'clock>inverter', 'inverter>second: open at 1'],
    }, steps: [
      { title: 'The clock is low', body: 'The first door is open, the second one closed. The input can enter, but gets no further. The output still shows the old value.', technical: 'The first latch is transparent. Its internal node follows D.', at: ['data', 'first', 'clock'] },
      { title: 'The input settles', body: 'Whatever happens at the input now is harmless. It only has to be calm shortly before the clock rises.', technical: 'This time is called the setup time. In a processor it is some picoseconds, in a single logic chip some nanoseconds.', at: ['data', 'first'] },
      { title: 'The clock rises', body: 'The first door closes and holds what it saw. At the same moment the second one opens and lets it through.', at: ['clock', 'inverter', 'first', 'second'] },
      { title: 'The output changes', body: 'A moment later the new value appears at the output. The input may change again: the first door is closed.', technical: 'The input must be held for a short hold time after the edge. The delay from clock edge to output is called clock-to-Q.', at: ['second', 'out'] },
      { title: 'The clock falls', body: 'The second door closes, the first one opens. The output keeps its value, and the next one is let in.', at: ['clock', 'first', 'second', 'out'] },
    ] },
    'The result is a circuit that looks for one brief instant in each clock cycle. That is exactly what we need so that thousands of them can change together.',
  ],
  deep: [
    ...simply(
      'With a register and a little logic, you can build any machine that goes through steps. First draw its **states** as circles and the ways between them as arrows. For a door with a lock there might be three: closed, open, alarm. At each arrow stands what has to happen. Then number the states, store the number in a register, and build a circuit that works out the next number from the present one and the inputs.',
      'The washing machine is like that: fill, heat, wash, drain, spin. So is a drinks machine. It does not remember which coins you put in, only how much credit you have now.',
      'Why does everything have to wait for the clock? Because some paths are longer than others. In an orchestra, the conductor does not make any sound, but without the beat the fast ones would be done before the slow ones had begun. The beat must be slow enough for the slowest.',
      { type: 'expand', title: 'What happens when someone changes the input exactly at the click?', text: 'Then the picture is blurred. The flip-flop may hang between 0 and 1 for a moment, like a pencil balanced on its tip, before it falls to one side. Nobody can say to which. Inside a chip, engineers make sure that this never happens. With a signal from outside, such as a button, they cannot. So they send it through two flip-flops in a row. The first may wobble, and the second takes its picture when the wobble is over.' },
    ),
    ...technically(
      'Data leaves one register, passes some logic and must arrive at the next one in time. That sets the shortest clock period:',
      { type: 'formula', tex: 'f_{max} = \\frac{1}{t_{cq} + t_{logic} + t_{setup}}', inputs: [
        { symbol: 'tcq', name: 'clock to output', unit: 's', min: 5e-12, max: 2e-8, value: 3e-11, log: true },
        { symbol: 'tlogic', name: 'slowest path through the logic', unit: 's', min: 2e-11, max: 1e-7, value: 2e-10, log: true },
        { symbol: 'tsetup', name: 'setup time', unit: 's', min: 5e-12, max: 1e-8, value: 2e-11, log: true },
      ], result: { symbol: 'fmax', name: 'fastest clock', unit: 'Hz', of: (v) => 1 / (v.tcq + v.tlogic + v.tsetup) }, say: (v, r) => `${r > 1e9 ? 'The range of a processor.' : r > 5e7 ? 'The range of a microcontroller.' : 'The range of separate logic chips.'} The logic takes ${Math.round((100 * v.tlogic) / (v.tcq + v.tlogic + v.tsetup))}% of the period. Only that part can be split by a further register.` },
      'There is a second condition that no slower clock can repair. The new value must not arrive **too early**: clock-to-output plus the shortest path has to be longer than the hold time of the next flip-flop. Violate it, and data races through two stages in one cycle.',
      '**A state machine**, formally: a next-state function and an output function around a state register. In a Moore machine the outputs depend on the state only, in a Mealy machine also on the inputs. Here is a pedestrian light in Verilog:',
      { type: 'code', language: 'verilog', title: 'Three states, one register', code: 'localparam RED = 2\'d0, GREEN = 2\'d1, BLINK = 2\'d2;\nreg [1:0] state;\n\nalways @(posedge clk)\n  if (reset) state <= RED;\n  else case (state)\n    RED:     if (button)  state <= GREEN;\n    GREEN:   if (timeout) state <= BLINK;\n    BLINK:   if (timeout) state <= RED;\n    default: state <= RED;\n  endcase\n\nassign walk = (state == GREEN) || (state == BLINK && tick);', notes: [
        { line: 4, text: 'Everything in this block becomes flip-flops that act on the rising edge.' },
        { line: 5, text: 'After power-on, a flip-flop holds 0 or 1 by chance. Reset gives it a known beginning.' },
        { line: 10, text: 'Two bits make four patterns, and only three are used. This line says what to do in the fourth.' },
      ] },
      'A **register file** collects registers under one roof. The usual one in a small processor has 32 registers, two read ports and one write port. Reading is a multiplexer for each port. For writing, a decoder enables one register, and the clock does the rest. Because writing happens at the edge, an instruction such as `add x5, x5, x6` can read and write the same register in one cycle.',
      'Registers also connect to **buses**: shared wires on which one sender at a time speaks and all others listen. Each source has an output that can be switched off, or, in modern chips, a multiplexer picks the source. For signals that cross from one clock to another, two flip-flops in series reduce the risk of **metastability** to one failure in many years. For several bits at once, that is not enough: they need a handshake or a queue.',
    ),
  ],
  world: [
    { type: 'examples', items: [
      { title: 'A clock on the wrist', body: 'A crystal swings 32,768 times a second. A counter with 15 bits divides that by two, fifteen times. What comes out ticks once a second.' },
      { title: 'A lift', body: 'It remembers its floor, its direction and the buttons that were pressed. All of it is state.' },
      { title: 'A strip of lights', body: 'A long chain of flip-flops passes bits from one to the next. With three wires you can control hundreds of lamps.', to: '/learn/uart-i2c-spi' },
      { title: 'An alarm system', body: 'Armed, waiting, alarm, silent: four states and a clear plan of what may follow what.', to: '/engineering/projects/buzzer-alarm' },
      { title: 'A processor', body: 'The [[program-counter]] is a counter that can also be loaded with a new value. That is all a jump is.', to: '/learn/how-a-cpu-executes-instructions' },
    ] },
  ],
  parts: [
    { type: 'explorer', diagram: {
      label: 'Next-state logic, state register and output logic in a loop, driven by a clock and a reset.',
      nodes: { inputs: ['Inputs', 0, 0, 'machines'], next: ['Next-state logic', 1, 0, 'logic'], register: ['State register', 2, 0, 'logic'], output: ['Output logic', 3, 0, 'logic'], clock: ['Clock', 2, 1, 'matter'], reset: ['Reset', 3, 1, 'matter'] },
      links: ['inputs>next', 'next<>register: next, present', 'register>output', 'clock>register: when', 'reset>register: beginning'],
    }, components: [
      { id: 'inputs', name: 'Inputs', purpose: 'Tell the machine what has happened.', how: 'Buttons, sensors, or signals from other circuits. If they come from outside, they pass two flip-flops first.', inputs: 'The world', outputs: 'Clean bits, in step with the clock', connects: 'Next-state logic', topic: 'finite-state-machines' },
      { id: 'next', name: 'Next-state logic', purpose: 'Works out where to go.', how: 'Gates without memory. They look at the present state and the inputs, and give the number of the next state.', technical: 'The present state is fed back from the register. For a counter, this block is simply “plus one”.', inputs: 'Present state and inputs', outputs: 'Next state', connects: 'State register', topic: 'combinational-circuits' },
      { id: 'register', name: 'State register', purpose: 'Remembers where we are.', how: 'Takes over the next state at the clock edge, and holds it for a whole cycle.', technical: 'n flip-flops give up to 2ⁿ states. Some designs use one flip-flop for each state, which costs more bits and makes the logic simpler.', inputs: 'Next state, clock, reset', outputs: 'Present state', connects: 'Both logic blocks', topic: 'flip-flops-registers' },
      { id: 'output', name: 'Output logic', purpose: 'Turns the state into actions.', how: 'In state “green”, switch on the green lamp.', inputs: 'Present state', outputs: 'Signals to lamps, motors or other circuits', connects: 'The world', topic: 'combinational-circuits' },
      { id: 'clock', name: 'Clock', purpose: 'Says when.', how: 'One signal reaches all flip-flops of a circuit at practically the same time.', technical: 'Spreading it evenly over a chip is a craft of its own, and can take a good part of the power.', inputs: 'A crystal and a multiplier', outputs: 'Edges', connects: 'Every flip-flop', topic: 'clock-signals' },
      { id: 'reset', name: 'Reset', purpose: 'Gives a known beginning.', how: 'Forces the register into the first state, whatever it held before.', inputs: 'Power-on, a button, or a watchdog', outputs: 'The first state', connects: 'State register', fails: 'Without it, the machine starts somewhere, and sometimes in a state that nobody planned', topic: 'sequential-circuits' },
    ] },
  ],
  system: [
    'Put together what you have now: an ALU that calculates, a register file that holds numbers, a program counter that counts, and a state machine that says what happens in each cycle. That **is** a simple processor.',
    { type: 'mermaid', label: 'Registers send values to logic, logic sends results back to registers, and each clock edge starts the next round.', caption: 'Registers, logic, registers: the heartbeat of every digital chip.', code: `flowchart LR
  R1["Registers"] --> L["Logic:<br/>ALU, selectors"]
  L --> R2["Registers"]
  R2 --> R1
  K["Clock edge"] -.-> R1
  K -.-> R2` },
    'If the logic between two registers is too slow, you can cut it in the middle and put another register there. Each step is then shorter, and the clock can be faster. This is the idea of the [[pipeline]].',
  ],
  security: [
    { type: 'concepts', items: [
      { name: 'The state nobody planned', body: 'Two bits have four patterns. If you use three, a disturbance can still put the register into the fourth. A lock that then does “nothing in particular” may stay open. Say what happens in every state, and choose the safe one.' },
      { name: 'A known beginning', body: 'A device that wakes up with random memory may skip a check. Reset has to bring all parts that matter into a defined state.' },
      { name: 'Disturbed on purpose', body: 'A very short dip in the supply or an extra clock edge can make a flip-flop take over a wrong value. Secure chips watch their voltage and clock, and make important decisions twice.' },
      { name: 'What a counter prevents', body: 'A counter that only goes up makes every message different. Then a recorded “open the garage” cannot be used a second time.' },
    ] },
  ],
  takeaways: [
    'Two gates that feed each other can hold one bit.',
    'A flip-flop looks at its input only at the clock edge. That lets thousands of them change together.',
    'Registers, counters and state machines are all flip-flops plus logic that decides the next value.',
    'The slowest path between two registers sets the fastest clock.',
    'Every machine with memory needs a reset, and an answer for states that should never occur.',
  ],
  check: { questions: [
    ask('latch-or-flop', 'choice', 'What is special about a flip-flop, compared with a latch?',
      right('It takes over its input only at the clock edge', 'A latch is open for a whole phase of the clock and lets every change through in that time.'),
      wrong('It can hold more than one bit', 'Both hold exactly one. Several of them make a register.'),
      wrong('It needs no clock', 'The opposite is true. The clock edge is what makes it a flip-flop.')),
    ask('faster', 'concept', 'A circuit works at 100 MHz, but not at 120 MHz. What limits it?',
      wrong('The number of flip-flops', 'They all change at the same time. Ten thousand are as fast as ten.'),
      right('The slowest path through the logic between two registers', 'Its result has to arrive before the next edge. Shorten that path, or cut it with a register.'),
      wrong('The hold time', 'That is about signals arriving too early. A slower or faster clock changes nothing about it.')),
    ask('button', 'scenario', 'A lamp should change with every press of a button. With a push button wired directly to the clock input of a flip-flop, it sometimes changes twice. What helps?',
      wrong('A faster flip-flop', 'It would catch the unwanted edges even more reliably.'),
      right('Sample the button with a slow, steady clock, and act on a clean change', 'The contact bounces for some milliseconds and makes several edges. If you look every ten or twenty milliseconds, you see only one.'),
      wrong('A brighter lamp', 'The flip-flop would still count the extra edges.')),
    ponder('count-states', 'concept', 'How many flip-flops does a counter need that counts from 0 to 59? What should happen with the patterns that are left over?', 'Six flip-flops give 64 patterns, five only 32, so you need six. The patterns 60 to 63 are left over. In normal use they never occur, but at power-on or after a disturbance they can. A good design sends them to 0 at the next clock edge, for example by testing for “59 or more” and not for “exactly 59”.'),
    ponder('draw-one', 'practice', 'Draw the states of a microwave oven: door open, ready, heating, finished. Which events lead from one to another? Which arrow must exist from every state?', 'Ready to heating: start is pressed and the time is not zero. Heating to finished: the time has run out. Finished to door open, and door open to ready, when the door is closed. The arrow that must exist from every state is the one to “door open” when the door is opened, above all from heating, and it has to switch off the power at once. In real ovens, this safety does not depend on the state machine alone: the door switches also cut the current directly.'),
  ] },
  related: [
    { label: 'Flip-flop, register and counter', to: '/visualizations/clocked-circuits', why: 'Change the input at the wrong moment, and see that nothing happens.' },
    { label: 'Count with flip-flops', to: '/lab/digital-logic/four-bit-counter', why: 'Build one yourself.' },
    { label: 'From gates to an ALU', to: '/learn/building-an-alu', why: 'The calculating half.' },
    { label: 'Pipelines and hazards', to: '/learn/pipelines-and-hazards', why: 'What happens when you cut a processor with registers.' },
  ],
  references: [
    cite('mitSequential', 'Latches, flip-flops, setup and hold time, and timing of sequential circuits.'),
    cite('mitBeta', 'A register file with two read ports and one write port.'),
    cite('hc00', 'Delays of a separate logic chip, in nanoseconds.'),
  ],
} satisfies Lesson
