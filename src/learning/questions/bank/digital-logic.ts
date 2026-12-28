import type { BankQuestion, Choice } from '../../types'

const right = (text: string, why: string): Choice => ({ text, why, right: true })
const wrong = (text: string, why: string): Choice => ({ text, why })

export default [
  /* ---- Binary ---- */
  {
    id: 'bank:number-bases.three-ways', topic: 'number-bases', lesson: 'understanding-binary', level: 1, form: 'blanks',
    prompt: 'Read the binary number 0010 1101 in two other ways.',
    text: 'In decimal it is ___, and in hexadecimal it is ___.', gaps: [['45'], ['2D', '0x2D']],
    why: 'The places with a 1 are worth 32, 8, 4 and 1, which makes 45. For hexadecimal, take four bits at a time: 0010 is 2, and 1101 is 13, written D.',
  },
  {
    id: 'bank:number-bases.sort', topic: 'number-bases', lesson: 'understanding-binary', level: 1, form: 'order',
    prompt: 'These numbers are written in different bases. Put them in order, the smallest first.',
    items: ['1110 in binary', 'F in hexadecimal', '16 in decimal', '11 in hexadecimal', '10010 in binary'],
    why: 'In decimal they are 14, 15, 16, 17 and 18. The same digits “11” mean 17 in hexadecimal, 11 in decimal and 3 in binary, so a number needs its base.',
  },
  {
    id: 'bank:number-bases.one-more-bit', topic: 'number-bases', lesson: 'understanding-binary', level: 1, form: 'truefalse', right: false,
    prompt: 'If a counter gets nine bits instead of eight, it can hold one more value than before.',
    why: 'Each extra bit doubles the number of values, because every old pattern can now be combined with a 0 or a 1 in front. Eight bits give 256 values, nine give 512.',
  },
  /* ---- Negative numbers ---- */
  {
    id: 'bank:number-conversions.patterns', topic: 'number-conversions', lesson: 'negative-numbers', level: 2, form: 'match',
    prompt: 'Read these patterns as signed numbers of eight bits in two’s complement.',
    pairs: [['1000 0000', '−128'], ['1111 1111', '−1'], ['0111 1111', '127'], ['1111 0000', '−16']],
    why: 'The leftmost place is worth −128, all others count as usual. Alone it gives −128. With every other place added it gives −1. 1111 0000 is −128 + 64 + 32 + 16 = −16. And without it, 127 is the largest value.',
  },
  {
    id: 'bank:number-conversions.edge', topic: 'number-conversions', lesson: 'negative-numbers', level: 3, form: 'multi',
    prompt: 'A processor adds 1 to 0111 1111 in eight bits. Which statements are right?',
    answers: [
      right('Read as signed, the result has overflowed', '127 plus 1 would be 128, and the largest signed value is 127.'),
      right('Read as unsigned, the result is correct', '1000 0000 is 128, which fits into eight unsigned bits.'),
      wrong('The carry out of the top bit is 1', 'The carry runs into the top bit and stops there. Nothing leaves the byte.'),
      wrong('The result is 0000 0000', 'That comes from 1111 1111 plus 1, at the other edge.'),
    ],
    why: 'The result is 1000 0000. As an unsigned number that is 128 and right. As a signed number it is −128 and wrong. That is why a processor keeps two separate flags, carry and overflow.',
  },
  {
    id: 'bank:number-conversions.wide-byte', topic: 'number-conversions', lesson: 'negative-numbers', level: 3, form: 'trouble',
    prompt: 'A freezer reports 251 degrees. The sensor sends one byte in two’s complement, and the program keeps it in a variable of 32 bits.',
    tests: [{ do: 'Read an ordinary thermometer beside the sensor', shows: '−5 °C' }, { do: 'Look at the byte that arrives', shows: '1111 1011' }, { do: 'Look at the lowest 16 bits of the variable', shows: '0000 0000 1111 1011' }],
    answers: [
      wrong('The sensor measures a wrong temperature', '1111 1011 is −5 in two’s complement, which agrees with the thermometer.'),
      right('The byte was widened with zeros instead of its sign bit', 'With ones in the new places, the variable would hold −5 as well.'),
      wrong('Two bytes were swapped on their way to the program', 'Only one byte is sent, so there is nothing to swap.'),
      wrong('A sum in the program has overflowed', 'Nothing was added. The pattern arrives unchanged and is only read differently.'),
    ],
    why: 'To make a signed number wider, its sign bit has to be copied into all new places. In a program, that means telling it that the byte is signed before it is put into the larger variable.',
  },
  /* ---- Floating point ---- */
  {
    id: 'bank:number-conversions.exact', topic: 'number-conversions', lesson: 'floating-point', level: 2, form: 'truefalse', right: true,
    prompt: 'The number 0.75 can be stored exactly in binary floating point, although 0.7 cannot.',
    why: '0.75 is a half plus a quarter, so its binary form 0.11 ends. 0.7 cannot be made from halves, quarters, eighths and so on in a finite number of steps, and is rounded.',
  },
  {
    id: 'bank:number-conversions.two-and-a-half', topic: 'number-conversions', lesson: 'floating-point', level: 2, form: 'blanks',
    prompt: 'Store 2.5 as a 32-bit floating-point number. The exponent is kept with 127 added to it.',
    text: 'In binary, 2.5 is ___. Moved to one digit before the point, the exponent is 1, and ___ is what gets stored for it.', gaps: [['10.1'], ['128']],
    why: '2 is 10 in binary, and a half is the first place behind the point, so 2.5 is 10.1. That equals 1.01 × 2¹. The stored exponent is 1 + 127 = 128.',
  },
  {
    id: 'bank:number-conversions.jerky', topic: 'number-conversions', lesson: 'floating-point', level: 3, form: 'trouble',
    prompt: 'A game shows a picture every 16.7 milliseconds. It keeps the time since its start in seconds, as a 32-bit floating-point number. After ten hours all movements become jerky.',
    tests: [{ do: 'Look at the load of the processor and the use of memory', shows: 'Both are the same as at the start' }, { do: 'Print the difference between the times of two pictures', shows: '15.6 or 19.5 ms, never 16.7' }, { do: 'Restart the game', shows: 'It runs smoothly again' }],
    answers: [
      wrong('The processor no longer finishes a picture in time', 'Its load has not changed, and late pictures would give all kinds of differences, not just two.'),
      wrong('The game loses memory and the system moves pages', 'The use of memory has not grown.'),
      right('The gaps between representable numbers have become too large', 'Near 36,000 seconds, neighbouring numbers lie 3.9 ms apart, so every time is rounded to such a step.'),
    ],
    why: 'The gap between floating-point numbers grows with their size. Between 32,768 and 65,536 it is 2⁻⁸ of a second. Counting milliseconds in a whole number, or using 64 bits, removes the fault.',
  },
  /* ---- Text and byte order ---- */
  {
    id: 'bank:data-representation.little-end', topic: 'data-representation', lesson: 'text-and-byte-order', level: 2, form: 'blanks',
    prompt: 'A little-endian processor stores the 16-bit number 0x1234 at address 200.',
    text: 'At address 200 lies ___, and at address 201 lies ___.', gaps: [['0x34', '34'], ['0x12', '12']],
    why: 'Little-endian puts the smallest part first. The lower byte is 0x34, so it goes to the lower address. A big-endian processor would store the two the other way round.',
  },
  {
    id: 'bank:data-representation.first-bits', topic: 'data-representation', lesson: 'text-and-byte-order', level: 2, form: 'match',
    prompt: 'You look at one byte in a UTF-8 text. What do its first bits tell you?',
    pairs: [['0…', 'A character that stands alone'], ['110…', 'The first of two bytes'], ['1110…', 'The first of three bytes'], ['10…', 'A byte in the middle or at the end of a character']],
    why: 'The first byte of a character says how many bytes belong to it, and all following ones begin with 10. That is why you can start anywhere in a text and still find the next character.',
  },
  {
    id: 'bank:data-representation.bench-bytes', topic: 'data-representation', lesson: 'text-and-byte-order', level: 2, form: 'lab', experiment: 'riscv-bytes',
    prompt: 'Store a word in memory on the RISC-V bench, and read it back byte by byte. Which part of the number lies at the lowest address?',
    why: 'RISC-V stores words little-endian, so the lowest address holds the smallest part. Loading the whole word puts everything back in place, and only reading single bytes shows the order.',
  },
  /* ---- Gates ---- */
  {
    id: 'bank:logic-gates.which-lamp', topic: 'logic-gates', lesson: 'how-logic-gates-work', level: 2, form: 'diagram', right: 'second',
    prompt: 'Both switches are on. Which lamp is lit?',
    diagram: { label: 'Two switches feed an XOR gate and an AND gate, and each gate drives a lamp', nodes: { a: ['Switch A', 0, 0], b: ['Switch B', 0, 1], xor: ['XOR gate', 1, 0, 'logic'], and: ['AND gate', 1, 1, 'logic'], first: ['Upper lamp', 2, 0, 'matter'], second: ['Lower lamp', 2, 1, 'matter'] }, links: ['a>xor', 'b>xor', 'a>and', 'b>and', 'xor>first', 'and>second'] },
    why: 'XOR is 1 only when its inputs differ, so the upper lamp stays dark. AND is 1 when both are 1. Together the two gates add two bits: 1 + 1 = 10, with the lower lamp as the carry.',
  },
  {
    id: 'bank:logic-gates.when-one', topic: 'logic-gates', lesson: 'how-logic-gates-work', level: 2, form: 'multi',
    prompt: 'A circuit calculates Y = (A NAND B) AND (A OR B). For which inputs is Y equal to 1?',
    answers: [
      wrong('A = 0 and B = 0', 'NAND gives 1, but OR gives 0, so the AND at the end gives 0.'),
      right('A = 0 and B = 1', 'NAND gives 1 and OR gives 1.'),
      right('A = 1 and B = 0', 'NAND gives 1 and OR gives 1.'),
      wrong('A = 1 and B = 1', 'OR gives 1, but this is the one case in which NAND gives 0.'),
    ],
    why: 'Y is 1 exactly when the inputs differ. The three gates together make an XOR, the gate behind adding.',
  },
  {
    id: 'bank:logic-gates.side-by-side', topic: 'logic-gates', lesson: 'how-logic-gates-work', level: 2, form: 'truefalse', right: true,
    prompt: 'A chip can get twice as many gates and still keep its clock rate, as long as its longest chain of gates does not grow.',
    why: 'Gates side by side work at the same time. Only gates behind one another add up their delays, and the longest of these chains sets the shortest clock period.',
  },
  {
    id: 'bank:logic-gates.bench', topic: 'logic-gates', lesson: 'how-logic-gates-work', level: 2, form: 'lab', experiment: 'logic-gates',
    prompt: 'Wire up the gates on the bench and complete their truth tables. Which gate do you get when both inputs of a NAND are joined together?',
    why: 'With joined inputs only two rows of the table are left: 0 and 0 gives 1, 1 and 1 gives 0. That is a NOT gate, and the first step to building everything from NAND alone.',
  },
  /* ---- Memory ---- */
  {
    id: 'bank:flip-flops-registers.air-lock', topic: 'flip-flops-registers', lesson: 'circuits-that-remember', level: 2, form: 'order',
    prompt: 'A flip-flop is built from two latches, one behind the other. Follow one bit through it.',
    items: ['The input enters the first latch while the clock is low', 'Shortly before the clock edge, the input stops changing', 'The clock rises and the first latch closes', 'The new value appears at the output', 'The clock falls and the second latch holds the value'],
    why: 'The two latches are never open together. The rising edge takes the picture, and the output changes just after it. At the falling edge the second latch closes, and the first one opens for the next value.',
  },
  {
    id: 'bank:flip-flops-registers.fastest', topic: 'flip-flops-registers', lesson: 'circuits-that-remember', level: 2, form: 'blanks',
    prompt: 'Between two registers, the output needs 1 ns after the clock edge, the logic at most 7 ns, and the next register wants a calm input 2 ns before its edge.',
    text: 'The shortest clock period is ___ ns, which allows ___ MHz.', gaps: [['10'], ['100']],
    why: 'All three times have to fit between two edges: 1 + 7 + 2 = 10 ns. One divided by 10 ns is 100 MHz. Only the slowest path counts, however quick all others are.',
  },
  {
    id: 'bank:flip-flops-registers.rare-jump', topic: 'flip-flops-registers', lesson: 'circuits-that-remember', level: 3, form: 'trouble',
    prompt: 'A state machine reads a push button. About once in ten thousand presses it lands in a state that should never occur.',
    tests: [{ do: 'Watch the button signal on an oscilloscope', shows: 'One clean edge for each press' }, { do: 'Run the circuit at half the clock rate', shows: 'It still happens now and then' }, { do: 'Replace the button by a signal made with the same clock', shows: 'It never happens' }],
    answers: [
      wrong('The logic between the registers is too slow', 'At half the clock rate it would have twice the time, and the fault would be gone.'),
      wrong('The button bounces', 'The signal shows one clean edge for each press.'),
      right('The button sometimes changes right at the clock edge', 'The flip-flops then catch it in mid-change, and may disagree about it. A signal from the same clock can never do that.'),
    ],
    why: 'A signal from outside knows nothing of the clock. Two flip-flops in a row, before anything else sees it, let the first one settle. The machine should also have a way back from states that should not occur.',
  },
  {
    id: 'bank:flip-flops-registers.too-early', topic: 'flip-flops-registers', lesson: 'circuits-that-remember', level: 3, form: 'short',
    prompt: 'If the logic between two registers is too slow, a slower clock helps. If a new value arrives too early, a slower clock does not help. Explain the difference.',
    model: 'A value that is too late is needed at the next clock edge, and a slower clock moves that edge further away. A value that is too early disturbs the same edge at which it was sent: the next flip-flop still has to hold the old value for a moment. Both events belong to one edge, so the length of the period does not matter. Only a longer path, for example with extra gates, helps.',
    must: ['Too late is measured against the next edge', 'Too early is measured against the same edge', 'The remedy is more delay in the short path'],
    why: 'The setup condition contains the clock period, and the hold condition does not. That is why hold faults have to be removed in the design.',
  },
] satisfies BankQuestion[]
