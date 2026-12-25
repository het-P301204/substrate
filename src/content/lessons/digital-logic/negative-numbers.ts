import type { Lesson } from '../../types'
import { cite } from '../../sources'
import { ask, ponder, right, simply, technically, wrong } from '../../write'

export default {
  id: 'negative-numbers',
  intro: {
    what: 'Computers write negative whole numbers in a form called two’s complement. It needs no minus sign. The leftmost bit simply counts as a negative amount.',
    why: 'Memory holds only ones and zeros. There is no third sign for “minus”. So the bits themselves have to say whether a number is below zero.',
    problem: 'A separate sign would need a separate circuit for subtraction, and it would give two zeros, one of them negative. Engineers wanted one adder that gets every case right by itself.',
    where: 'In every processor, in every programming language, in temperatures, account balances, coordinates and sound samples.',
    engineer: 'Many real bugs are a number that crossed the border between positive and negative without anyone noticing. If you can picture the ring of numbers, you see those bugs coming.',
  },
  simple: [
    { type: 'statement', text: 'Look at a clock face. Three hours forward from 11 brings you to 2. Nine hours back brings you to 2 as well.' },
    'On a clock, going **back** nine hours and going **forward** three hours is the same thing, because the numbers run in a ring. So if somebody could only turn the hand forward, they could still subtract: instead of nine back, they would go three forward.',
    'A computer counts in a ring too. With four [[bit|bits]] there are sixteen patterns, 0000 to 1111. After 1111 the counter returns to 0000, like the clock after twelve. Going back one from zero therefore lands on 1111. So let us simply **call that pattern minus one**. The one before it, 1110, is minus two. And so on.',
    'Now half of the ring means negative numbers, and the machine never has to subtract. To take 5 away, it adds the pattern for minus 5, and the ring does the rest.',
    'And how do you find the pattern for minus 5? Write 5, turn every bit around, and add one: 0101 becomes 1010, and then 1011. That is all. This is why it is called [[twos-complement|two’s complement]].',
  ],
  fundamentals: [
    { type: 'concepts', items: [
      { name: 'Unsigned number', body: 'A pattern read as zero or more. Eight bits reach from 0 to 255.' },
      { name: 'Signed number', body: 'The same pattern, read so that half of the values are negative. Eight bits reach from −128 to 127.' },
      { name: 'Two’s complement', body: 'The usual way to do that. The leftmost place counts as negative, all others as usual.', term: 'twos-complement' },
      { name: 'Sign bit', body: 'The leftmost bit. If it is 1, the number is negative. It is not a mere mark. It has a weight, like every other bit.' },
      { name: 'Overflow', body: 'The true result does not fit in the bits, and the ring has carried you to the wrong side.' },
      { name: 'Sign extension', body: 'Making a number wider without changing its value: fill the new places on the left with copies of the sign bit.' },
    ] },
    'The most useful way to read such a number is by **place value**. In eight bits, the places are worth 64, 32, 16, 8, 4, 2 and 1, as you know them. Only the first one is worth **−128** and not 128. The pattern 1111 1011 is therefore −128 + 64 + 32 + 16 + 8 + 2 + 1, which is −5.',
    'The pattern itself does not say how it is meant. 1111 1011 is 251 if the program treats it as unsigned, and −5 if it treats it as signed. The bits in memory are the same. Only the **integer type** in the program decides.',
  ],
  inside: [
    'Here is 7 − 5 in four bits, done the way a processor does it: by adding.',
    { type: 'walk', title: 'Subtracting by adding', diagram: {
      label: 'Two numbers go in. The second is inverted, one is added, the adder gives the sum, and the carry out is dropped.',
      nodes: { a: ['7 = 0111', 0, 0, 'logic'], b: ['5 = 0101', 0, 1, 'logic'], invert: ['Turn the bits', 1, 1, 'logic'], one: ['Add one', 2, 1, 'logic'], adder: ['Adder', 2, 0, 'logic'], result: ['2 = 0010', 3, 0, 'machines'], carry: ['Carry out', 3, 1, 'matter'] },
      links: ['a>adder: 0111', 'b>invert: 0101', 'invert>one: 1010', 'one>adder: carry in', 'adder>result: 0010', 'adder>carry: 1'],
    }, steps: [
      { title: 'Two numbers', body: 'We want 7 minus 5. The processor has only an adder.', at: ['a', 'b'] },
      { title: 'Turn every bit around', body: '0101 becomes 1010. That costs one gate for each bit.', technical: 'XOR gates do it: with their second input at 1 they invert, with 0 they pass the bit on. One control wire switches between adding and subtracting.', at: ['b', 'invert'] },
      { title: 'Add one', body: '1010 plus 1 is 1011, the pattern for −5.', technical: 'No extra adder is needed. The adder’s own carry input is set to 1 for a subtraction, so the “plus one” is free.', at: ['invert', 'one'] },
      { title: 'Add as usual', body: '0111 plus 1011 gives 1 0010. That is five bits, one more than there is room for.', at: ['a', 'one', 'adder'] },
      { title: 'Drop the extra bit', body: 'The four bits that remain are 0010, which is 2. The extra bit only says that we went once around the ring.', technical: 'It goes to the carry flag. After a subtraction, a carry of 1 means “no borrow” on ARM. x86 stores the opposite, so that 1 means borrow.', at: ['adder', 'result', 'carry'] },
    ] },
    'The same circuit works for every combination of signs. Nobody has to compare the two numbers first, or decide which one is larger. This is the whole reason for two’s complement.',
  ],
  deep: [
    ...simply(
      'What happens at the far side of the ring? In four bits, 7 is 0111. Add one, and you get 1000. That is the pattern for **−8**. From the largest number, one step forward leads to the smallest. A bank account that did this would turn a fortune into a debt.',
      'The machine does notice. It sets a small signal called the **overflow flag**. Whether anyone looks at it is up to the program. In many languages, nobody does.',
      { type: 'expand', title: 'Why is there one more negative number than positive ones?', text: 'With eight bits there are 256 patterns. One of them is zero, so 255 are left, and that cannot be split evenly. The spare one goes to the negative side, because its leftmost bit is 1. That is why the range is −128 to 127. It has a strange result: −128 turned around plus one is −128 again. Its opposite does not exist in eight bits.' },
    ),
    ...technically(
      'With n bits the value is the weighted sum below. The range is −2ⁿ⁻¹ to 2ⁿ⁻¹ − 1.',
      { type: 'equation', tex: 'x = -b_{n-1}\\,2^{\\,n-1} + \\sum_{i=0}^{n-2} b_i\\,2^{\\,i}', where: [{ symbol: 'bᵢ', meaning: 'the bit at place i, 0 or 1' }, { symbol: 'n', meaning: 'the number of bits' }] },
      { type: 'formula', tex: 'x_{max} = 2^{\\,n-1} - 1', inputs: [{ symbol: 'n', name: 'bits', unit: '', min: 2, max: 64, step: 1, value: 32 }], result: { symbol: 'xmax', name: 'largest signed number', unit: '', of: (v) => 2 ** (v.n - 1) - 1 }, say: (v) => (v.n === 32 ? 'Seconds since 1970, counted in 32 signed bits, run out on 19 January 2038.' : v.n < 9 ? 'Small sensors often deliver numbers like this.' : v.n < 17 ? 'Enough for one sample of music.' : v.n < 33 ? 'Large enough for most counts, but not for the number of people on Earth.' : 'Large enough for almost anything you could count.') },
      '**Carry and overflow are different questions.** Carry asks: did the unsigned result fit? Overflow asks: did the signed result fit? The adder answers both, because it does not know which reading you want.',
      { type: 'code', language: 'text', title: 'Two sums in eight bits, each read twice', code: '  0110 0100     100       100\n+ 0110 0100   + 100     + 100\n= 1100 1000   = 200     = -56   carry 0, overflow 1\n\n  1100 1000     200       -56\n+ 0110 0100   + 100     + 100\n= 0010 1100   =  44     =  44   carry 1, overflow 0', notes: [
        { line: 3, text: 'As unsigned numbers, 200 is right. As signed ones, two positive numbers have given a negative one: overflow.' },
        { line: 7, text: 'Unsigned, 300 did not fit and 44 is left. Signed, −56 + 100 = 44 is right.' },
      ] },
      'The rule for signed overflow is short: it has happened exactly when both inputs have the same sign and the result has the other one. In hardware it is the XOR of the carry into and the carry out of the top bit.',
      '**Sign extension.** To put −5 from 8 into 32 bits, copy the sign bit: 1111 1011 becomes 24 ones followed by 1111 1011. Fill with zeros instead, and you get 251. Processors have separate loads for the two cases, such as `lb` and `lbu` in RISC-V. An arithmetic shift to the right copies the sign bit too, and so divides by two, rounding down.',
      { type: 'code', language: 'c', title: 'The same bits, compared in two ways', code: 'int8_t  a = -5;\nint32_t wide = a;          // -5: the sign is copied\nuint8_t raw = (uint8_t)a;  // 251: same bits, other meaning\n\nif (-1 < 1u) puts("yes"); else puts("no");   // prints "no"', notes: [
        { line: 3, text: 'The byte in memory is 0xFB in both variables.' },
        { line: 5, text: 'C converts −1 to unsigned before it compares, and gets 4,294,967,295. For variables of different kinds, compilers can warn you, with -Wextra.' },
      ] },
      'In C, overflow of a signed integer is **undefined behaviour**: the compiler may assume that it never happens, and removes checks that rely on it. Unsigned arithmetic is defined to wrap around. Check before you add, not afterwards.',
    ),
  ],
  world: [
    { type: 'examples', items: [
      { title: 'A thermometer in winter', body: 'Many temperature sensors send two bytes in two’s complement. A driver that reads them as unsigned shows a very hot day as soon as it freezes.', to: '/engineering/projects/digital-thermometer' },
      { title: 'Sound', body: 'A sample of CD music is a signed 16-bit number, from −32,768 to 32,767. Silence is zero, and the wave swings to both sides.' },
      { title: 'A motor with a memory', body: 'A wheel counter goes up when the robot drives forward, and below zero when it drives back.', to: '/visualizations/encoder' },
      { title: 'The year 2038', body: 'Many old devices count the seconds since 1970 in a signed 32-bit number. On 19 January 2038 it jumps from the largest value to the smallest, and their clocks to 1901.' },
    ] },
  ],
  parts: [
    { type: 'explorer', diagram: {
      label: 'The four things that turn an adder into a machine for signed numbers.',
      nodes: { inverter: ['Row of XOR gates', 0, 0, 'logic'], carry: ['Carry input', 0, 1, 'logic'], adder: ['Adder', 1, 0, 'logic'], flags: ['Flags', 1, 1, 'logic'], extend: ['Sign extender', 2, 0, 'logic'] },
      links: ['inverter>adder: turned bits', 'carry>adder: plus one', 'adder>flags', 'extend>adder: wider number'],
    }, components: [
      { id: 'inverter', name: 'Row of XOR gates', purpose: 'Turns the second number around when it should be subtracted.', how: 'One control wire goes to all of them. At 1, every bit flips.', inputs: 'The second number and “subtract”', outputs: 'The number, or its opposite bits', connects: 'The adder', topic: 'combinational-circuits' },
      { id: 'carry', name: 'Carry input', purpose: 'Supplies the “plus one”.', how: 'The same control wire is joined to the lowest carry of the adder.', inputs: '“Subtract”', outputs: 'A 1 in the lowest place', connects: 'The adder', topic: 'combinational-circuits' },
      { id: 'adder', name: 'Adder', purpose: 'Adds, whatever the numbers mean.', how: 'Column by column, with a carry to the next. It has no idea of signs.', inputs: 'Two patterns and a carry', outputs: 'A pattern and a carry', connects: 'Flags and result register', topic: 'alu-control-unit' },
      { id: 'flags', name: 'Flags', purpose: 'Say what happened at the edges.', how: 'One bit each: result is negative, result is zero, carry, overflow.', technical: 'A signed “less than” is negative XOR overflow. An unsigned one looks at the carry. That is why processors have two sets of conditional branches.', inputs: 'The result and the top carries', outputs: 'Conditions for the next jump', connects: 'The control unit', topic: 'alu-control-unit' },
      { id: 'extend', name: 'Sign extender', purpose: 'Makes a short number long.', how: 'Copies the top bit into all the new places. It is only wire.', inputs: 'A number of 8, 12 or 16 bits', outputs: 'The same value in 32 or 64', connects: 'Memory, instruction and adder', topic: 'instruction-sets' },
    ] },
  ],
  system: [
    'An integer is a small agreement between three parties: the programmer chooses a type, the compiler chooses instructions, and the processor does the same sum either way.',
    { type: 'mermaid', label: 'A type in the program leads the compiler to signed or unsigned instructions. Both use the same adder and different flags.', caption: 'Adding is the same for both. Comparing, widening, dividing and shifting right are not.', code: `flowchart TB
  T["Type in the program"] --> C{"Signed?"}
  C -->|yes| S["Signed compare,<br/>copy the sign bit"]
  C -->|no| U["Unsigned compare,<br/>fill with zeros"]
  S --> A["The same adder"]
  U --> A
  A --> F["Flags: zero, negative,<br/>carry, overflow"]` },
    'The [[alu]] works with the numbers, a [[register]] holds them, and memory keeps them as bytes, in an order that is a topic of its own.',
  ],
  security: [
    'A length that turns negative, or a negative number that turns into a huge length: this pair is behind many holes in programs.',
    { type: 'concepts', items: [
      { name: 'The check that lets −1 through', body: 'A program checks “length less than 100”, and −1 passes. Then the length is passed to a function that expects an unsigned number, and −1 becomes more than four billion. Check both ends, or use an unsigned type from the beginning.' },
      { name: 'A size that wraps', body: 'Number of pieces times size of a piece can overflow, and give a small result. The program then reserves too little memory and writes past its end. Multiply with a function that reports overflow.' },
      { name: 'Checks that vanish', body: 'In C, a test such as “if a + 1 < a” may be removed by the compiler, because signed overflow is not allowed to happen. Compare with the limit before you add.' },
      { name: 'Counters that run out', body: 'A counter that must never repeat needs enough bits for the life of the device. 32 bits last four billion steps, 64 bits practically for ever.' },
    ] },
  ],
  takeaways: [
    'In two’s complement, the leftmost bit has a negative weight. All others count as usual.',
    'To change the sign, turn all bits around and add one.',
    'One adder handles all signs, because numbers in a computer run in a ring.',
    'Carry says that an unsigned result did not fit. Overflow says it of a signed one.',
    'The bits do not say whether a number is signed. The program does, and it must stay with its decision.',
  ],
  check: { questions: [
    ask('read-it', 'choice', 'Which number is 1111 1110, read as a signed 8-bit number?',
      wrong('254', 'That is the unsigned reading. For a signed one, the first place counts −128.'),
      right('−2', '−128 + 64 + 32 + 16 + 8 + 4 + 2 is −2. Or: it is two steps back from zero on the ring.'),
      wrong('−126', 'That would be a sign followed by 126. Two’s complement does not work like that.')),
    ask('why-ring', 'concept', 'What is the main advantage of two’s complement?',
      right('The same adder works for positive and negative numbers', 'Subtraction becomes addition, and the circuit needs no special cases.'),
      wrong('It can store larger numbers', 'The number of patterns is the same. The largest positive number is even smaller than without signs.'),
      wrong('It makes overflow impossible', 'Overflow happens as with any fixed number of bits. The machine can only report it.')),
    ask('sensor', 'scenario', 'A freezer reports 65,531 degrees. The sensor sends 16 bits in two’s complement. What was the real temperature?',
      wrong('The sensor is broken, so nobody can say', 'The number is quite reasonable once you read it properly. 65,536 is the size of the ring.'),
      right('−5', '65,531 − 65,536 = −5. The program read a signed value as an unsigned one.'),
      wrong('−65,531', 'That does not fit in 16 bits. The smallest value is −32,768.')),
    ponder('overflow-or-carry', 'concept', 'Two signed numbers are added, and the carry flag is set. Is the result wrong?', 'You cannot tell from the carry. For signed numbers, carry has no meaning of its own: −1 + 1 produces a carry in every size, and the result, 0, is right. What counts is the overflow flag. It is set only when two numbers of the same sign give a result of the other sign. Carry is the right question for unsigned numbers.'),
    ponder('by-hand', 'practice', 'Write −20 in eight bits. Then check it by adding 20.', '20 is 0001 0100. Turned around: 1110 1011. Plus one: 1110 1100. Check with place values: −128 + 64 + 32 + 8 + 4 = −20. And 1110 1100 + 0001 0100 = 1 0000 0000. The extra bit falls away, and zero remains, as it should.'),
  ] },
  related: [
    { label: 'Two’s complement', to: '/visualizations/twos-complement', why: 'The ring of sixteen numbers, to walk around in.' },
    { label: 'Subtract by adding', to: '/lab/digital-logic/binary-subtraction', why: 'Turn an adder into a subtractor with one more wire.' },
    { label: 'Floating point', to: '/learn/floating-point', why: 'What to do when whole numbers are not enough.' },
  ],
  references: [
    cite('rv32i', 'Loads with and without sign extension, and signed and unsigned branches in RISC-V.'),
    cite('felixX86', 'How an addition sets the carry flag and the overflow flag on x86.'),
  ],
} satisfies Lesson
