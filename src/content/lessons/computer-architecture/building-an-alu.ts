import type { Lesson } from '../../types'
import { cite } from '../../sources'
import { ask, ponder, right, simply, technically, wrong } from '../../write'

export default {
  id: 'building-an-alu',
  intro: {
    what: 'The arithmetic logic unit, or ALU, is the block in a processor that adds, subtracts, compares and combines numbers. It is made of nothing but logic gates, and a few control wires tell it which answer is wanted.',
    why: 'Gates can only answer tiny questions about ones and zeros. The ALU is the place where enough of them stand together that something appears which we would call calculating.',
    problem: 'A processor needs many different operations, but building a separate machine for each would waste space. The trick is to share: one adder for several jobs, and one selector that picks the result.',
    where: 'In every processor there is at least one. A large core has several, so that it can do several sums in the same moment.',
    engineer: 'The ALU is the best example of a pattern you will meet everywhere: a datapath that can do many things, and a controller that says which one. It also shows why a longer number needs more time, and what engineers do about it.',
  },
  simple: [
    { type: 'statement', text: 'Picture a kitchen in which four cooks receive the same ingredients. Each makes a different dish. A waiter takes only the plate that was ordered.' },
    'That sounds wasteful, but it has a charm: nobody has to wait for the order. By the time the waiter knows what the guest wants, all the dishes are ready.',
    'An ALU works like this. Two numbers arrive, and several small circuits set to work at once. One adds them, one compares them bit by bit for AND, one for OR. At the end sits a **selector**. A few wires tell it which result to let through. The others are simply ignored.',
    'The cooks are made of [[logic-gate|logic gates]], and the gates are made of [[transistor|transistors]]. So here is the whole ladder: a transistor is a switch, a few switches make a gate, a few gates add one column, many columns add a number, and with a selector behind them, this becomes a machine that can do whatever you ask for.',
    'Besides the result, the ALU leaves a few small notes for the next step, called **flags**: “the answer was zero”, “it was negative”, “something did not fit”. With their help a program can make decisions.',
  ],
  fundamentals: [
    { type: 'concepts', items: [
      { name: 'Operand', body: 'A number that goes in. The ALU has two inputs for them, called A and B.' },
      { name: 'Full adder', body: 'Five gates that add three bits: one from each number, and the carry from the column to the right.' },
      { name: 'Carry', body: 'What is passed on to the next column, as in school when a sum is more than nine.' },
      { name: 'Multiplexer', body: 'The selector. It lets one of several inputs through, chosen by its control wires.' },
      { name: 'Control signal', body: 'A wire that carries no data but an order, such as “subtract” or “let the AND through”.' },
      { name: 'Status flags', body: 'One-bit notes about the last result: zero (Z), negative (N), carry (C) and overflow (V).' },
    ] },
    'An ALU has no memory and no clock. It is **combinational**: change an input, and a moment later the output follows. It does not know what happened before. Keeping the inputs still until the result is ready, and storing it, is the job of the [[register|registers]] around it.',
  ],
  inside: [
    'We build one bit of an ALU that can do AND, OR, add and subtract. Everything larger is copies of this.',
    { type: 'walk', title: 'One bit, four operations', diagram: {
      label: 'Bits a and b go to an AND gate, an OR gate and a full adder. An XOR gate can invert b. A multiplexer selects the result. The wire from b to the AND gate is not drawn, to keep the picture clear.',
      nodes: { a: ['Bit a', 0, 1, 'logic'], b: ['Bit b', 0, 3, 'logic'], xor: ['Invert b?', 0, 2, 'logic'], and: ['AND', 1, 0, 'logic'], or: ['OR', 1, 1, 'logic'], add: ['Full adder', 1, 2, 'logic'], mux: ['Selector', 2, 1, 'logic'], out: ['Result bit', 3, 1, 'machines'], op: ['Control wires', 2, 0, 'code'], carry: ['Carry to next bit', 2, 2, 'matter'] },
      links: ['a>and', 'a>or', 'a>add', 'b>xor', 'xor>or', 'xor>add', 'and>mux', 'or>mux', 'add>mux', 'op>mux: which?', 'mux>out', 'add>carry'],
    }, steps: [
      { title: 'Two bits arrive', body: 'One from each number. Both go to every circuit at the same time. To keep the drawing clear, the wire from b to the AND gate is left out.', at: ['a', 'b'] },
      { title: 'Turn b around, or not', body: 'For a subtraction, b has to be inverted. One XOR gate can do that on demand.', technical: 'x XOR 0 = x, and x XOR 1 = NOT x. The same control wire also feeds the carry input of the lowest bit, which completes the two’s complement.', at: ['b', 'xor'] },
      { title: 'Everybody works', body: 'The AND gate, the OR gate and the adder all produce an answer. None of them knows whether it will be needed.', at: ['and', 'or', 'add'] },
      { title: 'The carry moves on', body: 'The adder passes its carry to the next bit on the left. This is the only connection between neighbouring bits.', technical: 'sum = a ⊕ b ⊕ c, and carry = ab + c(a ⊕ b).', at: ['add', 'carry'] },
      { title: 'One answer counts', body: 'Two control wires can choose among up to four results. Here there are three, because adding and subtracting share the adder. The chosen one leaves the ALU.', technical: 'A processor for 64-bit numbers has 64 of these slices, all with the same control wires.', at: ['op', 'mux', 'out'] },
    ] },
    'Now put four slices side by side and join carry to carry. You have an ALU for four-bit numbers. Add a gate that looks at all the result bits and says whether they are all zero, and you have the first flag.',
    { type: 'code', language: 'text', title: '6 − 6, and what the flags say', code: 'A          0110\nB          0110   inverted: 1001\ncarry in      1\nresult   1 0000\nflags    Z=1  N=0  C=1  V=0', notes: [
      { line: 3, text: 'Inverting and adding one: that is minus 6 in two’s complement.' },
      { line: 5, text: 'Z is 1, so the two numbers were equal. A comparison is a subtraction whose result nobody keeps.' },
    ] },
  ],
  deep: [
    ...simply(
      'Who sets the control wires? The **control unit**. It looks at the current instruction and turns its bits into orders: this register to input A, that one to input B, the selector on “add”, and store the result there. It calculates nothing itself. It is the conductor, and the ALU is the orchestra.',
      'For the instruction “add”, perhaps ten wires get a certain pattern of ones and zeros. For “subtract” it is the same pattern with one bit changed. So an instruction is, in the end, a compact note about how to set these wires.',
      'Adding also needs time, because the carry may have to run from the first column to the last, like a rumour passed along a row of people. In a sum such as 1111 + 1, every column has to wait for its neighbour. Clever adders look ahead and work out several carries at once.',
      { type: 'expand', title: 'And multiplication?', text: 'It is done as at school: one row for each digit, shifted, and then all rows are added. In binary each row is either the number itself or nothing, so making them is easy. Adding 64 rows is the work. Processors have a separate block for it, which takes about three or four clock cycles. Division is slower still, because each digit of the answer depends on the one before.' },
    ),
    ...technically(
      '**The critical path.** In a ripple-carry adder the carry passes two gates in each bit, so the delay grows with the width:',
      { type: 'formula', tex: 't \\approx 2\\,n\\,t_g', inputs: [
        { symbol: 'n', name: 'bits', unit: '', min: 4, max: 64, step: 4, value: 64 },
        { symbol: 'tg', name: 'delay of one gate', unit: 's', min: 2e-12, max: 1e-8, value: 1e-11, log: true },
      ], result: { symbol: 't', name: 'time until the last bit is right', unit: 's', of: (v) => 2 * v.n * v.tg }, say: (v, r) => (r < 2.5e-10 ? 'Fits into one cycle of a 4 GHz clock, with little to spare for anything else.' : v.tg > 1e-9 ? 'The scale of separate logic chips on a breadboard: hundreds of nanoseconds.' : 'Too slow for one cycle at 4 GHz. That is why fast adders work out carries in parallel.') },
      'A **carry-lookahead** or parallel-prefix adder computes for each bit whether it generates a carry (ab) or would propagate one (a ⊕ b), and combines these in a tree. Its delay grows with log₂ n. For 64 bits that is about 6 levels in place of 64, paid for with more gates and wires.',
      '**Flags** come almost free. N is the top bit of the result, Z the NOR of all bits, C the carry out of the top, and V the XOR of the last two carries. Signed “less than” is N ⊕ V. Not every instruction set stores flags: RISC-V has none, and compares two registers inside the branch itself.',
      '**Control logic.** The control unit maps [[opcode]] bits to control signals. For a small RISC processor this is a table with a row for each instruction:',
      { type: 'code', language: 'text', title: 'A few rows of a control table', code: 'instruction  ALU op  B from     write reg  memory  next PC\nadd          add     register   yes        -       +4\naddi         add     constant   yes        -       +4\nsub          sub     register   yes        -       +4\nlw           add     constant   yes        read    +4\nsw           add     constant   no         write   +4\nbeq          sub     register   no         -       +4 or target', notes: [
        { line: 5, text: 'A load uses the adder for the address: register plus constant.' },
        { line: 7, text: 'A branch subtracts and looks only at the zero flag. The result itself is thrown away.' },
      ] },
      'In a simple design this table is plain logic, or a small read-only memory indexed by the opcode. Processors with long, complicated instructions step through several rows for one instruction. That is **microcode**, and it can be corrected by an update at start-up. In a pipelined processor, the control signals travel along with their instruction from stage to stage.',
      'What an ALU leaves out matters as well. Shifts need a separate **barrel shifter**, a tree of multiplexers. Multiplication, division and [[floating-point]] have their own units with their own pipelines.',
    ),
  ],
  world: [
    { type: 'examples', items: [
      { title: 'A password check', body: 'Two values are compared by subtracting one from the other. The zero flag opens the door, or not.' },
      { title: 'An address in a list', body: 'To find the tenth element, a processor adds. Most of the additions in a program are about addresses and not about your numbers.', to: '/learn/text-and-byte-order' },
      { title: 'Chips for a breadboard', body: 'In the 1970s, whole ALUs for four bits were sold as separate chips, and computers were built from them. You can still build a small one from gates.', to: '/lab/digital-logic/simple-alu' },
      { title: 'Artificial intelligence', body: 'An accelerator is little more than thousands of simple units that multiply and add, with as much as possible of the control left out.', to: '/learn/inside-a-gpu' },
    ] },
  ],
  parts: [
    { type: 'explorer', diagram: {
      label: 'The ALU between the register file and the control unit, with its flags. The way of the result back to the register file is not drawn, to keep the picture clear.',
      nodes: { regs: ['Register file', 0, 0, 'logic'], pick: ['Input selector', 1, 0, 'logic'], alu: ['ALU', 2, 0, 'logic'], flags: ['Status flags', 2, 1, 'logic'], control: ['Control unit', 1, 1, 'code'], ir: ['Instruction', 0, 1, 'code'] },
      links: ['regs>pick', 'pick>alu: A and B', 'ir>control', 'control>pick', 'control>alu: which operation', 'alu>flags', 'flags>control: decide'],
    }, components: [
      { id: 'regs', name: 'Register file', purpose: 'Supplies two numbers and takes the result.', how: 'It can be read in two places at once, so both operands come in the same moment.', inputs: 'Register numbers', outputs: 'Their values', connects: 'Input selector', topic: 'cpu-registers' },
      { id: 'pick', name: 'Input selector', purpose: 'Decides where B comes from.', how: 'From a second register, or from a constant inside the instruction. One multiplexer makes both kinds of instruction possible.', inputs: 'A register, a constant, a control wire', outputs: 'Operand B', connects: 'The ALU', topic: 'multiplexers' },
      { id: 'alu', name: 'ALU', purpose: 'Calculates.', how: 'All its circuits work at the same time, and a selector picks one result.', technical: 'In a fast core, its result can be handed to the next instruction before it has been stored. This is called forwarding.', inputs: 'A, B and the operation', outputs: 'A result and the flags', connects: 'Registers, memory address, flags', common: 'Four or more in a large core', topic: 'alu-control-unit' },
      { id: 'flags', name: 'Status flags', purpose: 'Remember how the last calculation ended.', how: 'A handful of flip-flops that are written together with the result.', inputs: 'Signals from the ALU', outputs: 'Conditions', connects: 'The control unit, for the next jump', fails: 'An instruction in between that also sets flags destroys the note', topic: 'alu-control-unit' },
      { id: 'control', name: 'Control unit', purpose: 'Turns an instruction into orders.', how: 'Looks at the opcode and sets every selector and every write signal.', inputs: 'The instruction and the flags', outputs: 'Control signals', connects: 'Everything', topic: 'alu-control-unit' },
      { id: 'ir', name: 'Instruction', purpose: 'Says what is to be done.', how: 'A pattern of bits, divided into fields for operation, registers and constant.', inputs: 'Memory', outputs: 'Fields for the control unit and the registers', connects: 'Control unit', topic: 'instruction-sets' },
    ] },
  ],
  system: [
    'With the ALU, the ladder from a transistor to a processor is complete except for one thing: memory. Something has to hold the numbers still, and take the result at the right moment.',
    { type: 'mermaid', label: 'Transistors make gates, gates make adders and selectors, these make an ALU, and together with registers and control they make a processor.', caption: 'Each step uses only the one before it.', code: `flowchart LR
  T["Transistor"] --> G["Gate"]
  G --> A["Adder"]
  G --> M["Selector"]
  A --> U["ALU"]
  M --> U
  G --> R["Registers"]
  U --> P["Processor"]
  R --> P
  C["Control unit"] --> P` },
    'In every tick of the [[clock]], registers send their values, the ALU calculates, and at the next tick the result is stored. The slowest path through the ALU therefore helps to set the speed of the whole processor.',
  ],
  security: [
    'An ALU keeps no secrets, but it can give some away.',
    { type: 'concepts', items: [
      { name: 'Time tells', body: 'If a comparison stops at the first wrong character, its duration says how many were right. Code that handles secrets compares everything, always, and decides at the end.' },
      { name: 'Power tells', body: 'Each switching gate uses a little energy, so the power of a chip depends on the numbers in it. Chips for bank cards are designed to hide this.' },
      { name: 'Unnoticed overflow', body: 'The ALU sets a flag when a result does not fit. If the program does not look, a wrong number goes on as if it were right.' },
      { name: 'Silent faults', body: 'Very rarely, an aging or faulty ALU calculates wrongly without any alarm. Operators of large data centres test their processors for exactly this.' },
    ] },
  ],
  takeaways: [
    'An ALU is a set of small circuits that all work on the same two numbers, and a selector that picks one result.',
    'One bit of it can be copied side by side for any width. Only the carry joins the bits.',
    'Subtracting uses the same adder, with one number inverted and one added.',
    'Flags are short notes about a result. Comparisons and decisions are built on them.',
    'The control unit turns each instruction into settings for these wires. It decides, the ALU calculates.',
  ],
  check: { questions: [
    ask('selector', 'choice', 'What does the multiplexer at the end of an ALU do?',
      wrong('It adds the results of all circuits', 'The results belong to different operations. Adding them would make no sense.'),
      right('It lets the result of the wanted operation through', 'All circuits have calculated. The control wires choose which answer counts.'),
      wrong('It stores the result until the next clock tick', 'An ALU has no memory. Storing is the job of registers.')),
    ask('compare', 'concept', 'How does a processor find out whether two numbers are equal?',
      right('It subtracts them and looks at the zero flag', 'If nothing is left, they were equal. The result itself is not needed.'),
      wrong('It looks both up in a table', 'For 64-bit numbers, such a table would not fit into the universe.'),
      wrong('It adds them and looks at the carry', 'The carry of a sum says whether it was too large, and nothing about equality.')),
    ask('slow-adder', 'scenario', 'You build a 32-bit adder from separate gates on a breadboard. Small sums are right at once, but 4,294,967,295 + 1 takes noticeably longer to settle. Why?',
      wrong('Large numbers need more current', 'The number of bits and gates is the same for every sum.'),
      right('The carry has to run through all 32 columns', 'All bits are 1, so each column must wait for the carry of the one before. It is the worst case for a simple adder.'),
      wrong('The gates get tired', 'They have no wear in this sense. The path is just longer.')),
    ponder('why-all', 'concept', 'Why do all circuits in the ALU calculate, although only one result is used?', 'Waiting for the decision and then starting would take longer: first the selection, then the whole calculation. If all of them start at once, the result is there as soon as the slowest needed one is ready, and the selection happens on the way out. The price is energy for work that is thrown away. Chips that must save power therefore hold the inputs of unused blocks still, so that nothing in them switches.'),
    ponder('design-xor', 'practice', 'Extend the one-bit ALU by the operation XOR. What do you have to add? Is there anything you can reuse?', 'The straightforward way is a further gate, joined to the selector. So far the selector has three inputs, because adding and subtracting share the adder. A fourth one fits, and two control wires are still enough. But look into the full adder: it calculates a XOR b anyway, as the first half of the sum. If you keep its carry input at 0 for this operation, the sum output is a XOR b. Then you need no new gate, only one more control signal that holds back the carry.'),
  ] },
  related: [
    { label: 'From gates to an ALU', to: '/visualizations/gates-to-alu', why: 'One bit, then four, with every wire in view.' },
    { label: 'Build a simple ALU', to: '/lab/digital-logic/simple-alu', why: 'Four operations and a selector, wired by you.' },
    { label: 'Circuits that remember', to: '/learn/circuits-that-remember', why: 'The missing half of a processor.' },
  ],
  references: [
    cite('cmosGates', 'How gates are built from transistors.'),
    cite('mitBeta', 'Datapath, register file and control signals of a small processor.'),
    cite('felixX86', 'The flags that an addition sets on x86.'),
    cite('rv32i', 'Branches that compare registers without flags.'),
  ],
} satisfies Lesson
