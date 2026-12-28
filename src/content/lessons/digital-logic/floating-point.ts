import type { Lesson } from '../../types'
import { cite } from '../../sources'
import { ask, ponder, right, simply, technically, wrong } from '../../write'

export default {
  id: 'floating-point',
  intro: {
    what: 'Floating point is the usual way to store numbers with fractions. A number is kept as a sign, a few leading digits, and a power of two that says how large it is.',
    why: 'Whole numbers cannot hold 0.5, and a fixed number of decimal places cannot hold both the size of an atom and the distance to a star. Science, graphics and sound need both.',
    problem: 'There are endlessly many numbers between 0 and 1, and only so many patterns of bits. Most numbers therefore have no exact form and are rounded to a neighbour. The question is how to round so that the error stays small and predictable.',
    where: 'In spreadsheets, games, weather forecasts, navigation and neural networks. In JavaScript, every ordinary number is a floating-point number.',
    engineer: 'You will compare two results that ought to be equal, and they will differ in the last digit. Knowing why saves hours. It also tells you when not to use floating point, for example for money.',
  },
  simple: [
    { type: 'statement', text: 'Scientists write a very large number as 3.0 × 10⁸, and a very small one as 5.3 × 10⁻¹¹. A few digits, and a note about where the point belongs.' },
    'This is a clever bargain. You give up having **every** digit, and in return you can write numbers of any size on the same small piece of paper. The point is not in a fixed place. It moves, or **floats**, wherever the note says.',
    'A computer does the same, with twos in place of tens. It keeps a sign, some digits, and the note. Usually 32 or 64 [[bit|bits]] are enough for all three.',
    'But digits are limited, so most numbers do not fit exactly. You know this from school: one third is 0.3333…, and wherever you stop, a little is missing. In the binary system this also happens to numbers that look harmless to us. **One tenth** is one of them. In binary it goes on for ever, so the computer stores a number that is only very close to 0.1.',
    'That is why many programs say that 0.1 + 0.2 is 0.30000000000000004. Nothing is broken. You have just seen the last digit, where the rounding lives.',
  ],
  fundamentals: [
    { type: 'concepts', items: [
      { name: 'Sign', body: 'One bit: 0 for plus, 1 for minus.' },
      { name: 'Exponent', body: 'The note about size. It says by which power of two the digits are multiplied.' },
      { name: 'Fraction', body: 'The digits. In a normal number there is always a 1 before the point, so it is not even stored. That gives one more digit for free.' },
      { name: 'Rounding', body: 'Choosing the nearest number that has a pattern. If two are equally near, the one that ends in 0 is taken.' },
      { name: 'Precision', body: 'How many digits are kept. 32 bits hold about 7 decimal digits, 64 bits about 16.' },
      { name: 'Infinity and NaN', body: 'Special patterns. The first stands for “too large”, and the second, “not a number”, for sums without an answer, such as 0 ÷ 0.' },
    ] },
    'Two sizes are used nearly everywhere. **Single precision** has 32 bits: 1 for the sign, 8 for the exponent and 23 for the fraction. **Double precision** has 64: 1, 11 and 52. They are defined in a standard, IEEE 754, so that a sum gives the same result on a phone and on a supercomputer.',
    'The representable numbers are not evenly spread. Near zero they lie very close together, and far away the gaps grow. Between 1 and 2 there are exactly as many single-precision numbers as between 1,024 and 2,048. The **relative** error stays the same, and the absolute one does not.',
  ],
  inside: [
    'Let us store −6.5 in 32 bits, step by step.',
    { type: 'walk', title: 'From −6.5 to 32 bits', diagram: {
      label: 'The number is split into sign and size, written in binary, normalised, and packed into three fields.',
      nodes: { number: ['−6.5', 0, 0, 'machines'], binary: ['110.1', 1, 0, 'logic'], normal: ['1.101 × 2²', 2, 0, 'logic'], sign: ['Sign: 1', 0, 1, 'logic'], exponent: ['Exponent: 129', 2, 1, 'logic'], fraction: ['Fraction: 101…', 3, 1, 'logic'], word: ['0xC0D00000', 2, 2, 'connection'] },
      links: ['number>binary', 'binary>normal', 'number>sign', 'normal>exponent', 'normal>fraction', 'sign>word', 'exponent>word', 'fraction>word'],
    }, steps: [
      { title: 'Take the sign away', body: 'The number is negative, so the first bit is 1. From here on, only 6.5 matters.', at: ['number', 'sign'] },
      { title: 'Write it in binary', body: '6 is 110. Behind the point, the places are worth a half, a quarter, an eighth. 0.5 is one half, so 6.5 is 110.1.', at: ['number', 'binary'] },
      { title: 'Move the point', body: 'Move it to the left until only one digit stands before it: 1.101. That was two places, so we have to multiply by 2² again.', technical: 'This is called normalising. The leading digit of every number but zero is then 1. It carries no information, and is not stored.', at: ['binary', 'normal'] },
      { title: 'Store the exponent', body: 'The exponent is 2. The computer adds 127 first and stores 129. That way small numbers get small patterns, and negative exponents need no sign.', technical: '127 is the bias of single precision. 129 is 1000 0001 in binary. Thanks to the bias, positive floating-point numbers can be compared as if they were whole numbers.', at: ['normal', 'exponent'] },
      { title: 'Store the digits', body: 'What stands behind the point is 101, filled up with zeros to 23 places.', at: ['normal', 'fraction'] },
      { title: 'Put it together', body: 'Sign, exponent, fraction: 1, 10000001, 10100000000000000000000. In hexadecimal, C0D00000.', technical: 'Here nothing was rounded, because 6.5 is a sum of a few powers of two.', at: ['word', 'sign', 'exponent', 'fraction'] },
    ] },
    'Now the same for 0.1. In binary it is 0.000110011001100…, with 0011 repeating for ever. After 24 digits we have to stop and round. What gets stored is 0.100000001490116…, the closest neighbour. The pattern is 0x3DCCCCCD. You can see the repetition, and at the end the rounding: a D where a C would follow.',
  ],
  deep: [
    ...simply(
      'Three habits protect you from surprises.',
      { type: 'concepts', items: [
        { name: 'Do not ask whether two results are equal', body: 'Ask whether they are close enough. How close depends on what you measure.' },
        { name: 'Count money in whole cents', body: 'Then nothing is ever rounded behind your back. Banks use whole numbers or special decimal formats.' },
        { name: 'Round when you show, not in between', body: 'Show two decimals, but go on calculating with all of them.' },
      ] },
      'And sometimes a small number simply vanishes. In single precision, 16,777,216 + 1 is 16,777,216. The gap between neighbours is 2 up there, and there is no pattern for the number in between. A game that adds tiny time steps to a large clock will one day begin to stutter for exactly this reason.',
      { type: 'expand', title: 'Then why not use fractions like 1/10?', text: 'It can be done: keep two whole numbers, one above the line and one below. Some mathematics programs do. But with each sum the two numbers become longer, and soon everything is slow. And the square root of 2 is not a fraction at all. Floating point accepts small, known errors, and is fast in return.' },
    ),
    ...technically(
      'For a normal number with sign s, stored exponent E and fraction f, single precision means:',
      { type: 'equation', tex: 'x = (-1)^s \\cdot 1.f \\cdot 2^{\\,E-127}', where: [{ symbol: 's', meaning: 'the sign bit' }, { symbol: 'f', meaning: 'the 23 stored binary digits' }, { symbol: 'E', meaning: 'the stored exponent, from 1 to 254' }] },
      'E = 0 and E = 255 are reserved. E = 0 stands for zero and for **subnormal** numbers, which have a 0 before the point and fill the gap down to about 1.4 × 10⁻⁴⁵. E = 255 stands for infinity if the fraction is zero, and for NaN otherwise. Normal numbers reach from about 1.18 × 10⁻³⁸ to 3.40 × 10³⁸.',
      { type: 'formula', tex: '\\Delta = 2^{\\,\\lfloor \\log_2 x \\rfloor - p}', inputs: [
        { symbol: 'x', name: 'size of the number', unit: '', min: 1e-3, max: 1e16, value: 1e6, log: true },
        { symbol: 'p', name: 'bits of fraction', unit: '', min: 7, max: 52, step: 1, value: 23 },
      ], result: { symbol: 'Delta', name: 'gap to the next number', unit: '', of: (v) => 2 ** (Math.floor(Math.log2(v.x)) - v.p) }, say: (v, r) => (r > 1 ? 'Neighbours are more than 1 apart. Adding 1 may change nothing.' : v.p >= 50 ? 'Double precision. Enough for almost every measurement.' : v.p <= 10 ? 'A small format, as used in neural networks: rough, and fast.' : 'Single precision has 23. If this gap is a problem for you, use 52.') },
      'The gap at 1 is called **machine epsilon**: 2⁻²³ ≈ 1.19 × 10⁻⁷ for single, 2⁻⁵² ≈ 2.22 × 10⁻¹⁶ for double. Each basic operation returns the exact result rounded to nearest, so its relative error is at most half of epsilon. This guarantee is what IEEE 754 gives you. It does not hold for a chain of operations.',
      '**Cancellation** is the most common way to lose accuracy. Subtract two nearly equal numbers, and the leading digits vanish while the errors stay. The order counts as well: (10¹⁶ + 1) − 10¹⁶ is 0 in double precision, and (10¹⁶ − 10¹⁶) + 1 is 1. Addition is not associative, so a sum that is split among several cores can differ in the last digits from run to run.',
      { type: 'code', language: 'python', title: 'What the last digits do', code: '>>> 0.1 + 0.2\n0.30000000000000004\n>>> 0.1 + 0.2 == 0.3\nFalse\n>>> import math\n>>> math.isclose(0.1 + 0.2, 0.3, rel_tol=1e-9)\nTrue\n>>> 0.1 + 0.1 + 0.1 + 0.1 + 0.1 + 0.1 + 0.1 + 0.1 + 0.1 + 0.1\n0.9999999999999999\n>>> math.fsum([0.1] * 10)\n1.0', notes: [
        { line: 2, text: 'Three roundings: 0.1, 0.2 and their sum. The result is one step above the number closest to 0.3.' },
        { line: 6, text: 'Compare with a tolerance. Near zero, a relative one is useless: give an absolute one too.' },
        { line: 10, text: 'fsum keeps track of the lost digits and rounds only once, at the end.' },
      ] },
      '**NaN** is not equal to anything, not even to itself. Comparisons with it are false, except “not equal”, which is always true, and one NaN in a long calculation spreads to the end. That is on purpose, so that nobody mistakes the result for a number. **Infinity** behaves as you would expect: 1 ÷ 0 gives it, and 1 ÷ infinity is 0.',
      'Neural networks need range more than precision, so smaller formats have become common. **Half precision** has 5 bits of exponent and 10 of fraction, and ends at 65,504. **bfloat16** keeps the 8 exponent bits of single precision with only 7 of fraction: the same range, about two decimal digits. Half the bits mean half the memory traffic, and often that is what counts.',
    ),
  ],
  world: [
    { type: 'examples', items: [
      { title: 'A spreadsheet', body: 'Two columns that should cancel out leave 0.0000000000005. The program calculates correctly, only in binary.' },
      { title: 'A game', body: 'Far from the middle of a huge map, figures begin to tremble. Their coordinates are large, so the steps between possible positions are too.' },
      { title: 'A small microcontroller', body: 'Many have no unit for floating point. Each operation then becomes dozens of instructions, and engineers prefer whole numbers: 2,345 hundredths of a degree and not 23.45.', to: '/learn/c-for-microcontrollers' },
      { title: 'A graphics card', body: 'Thousands of small units that do little else than multiply and add floating-point numbers.', to: '/learn/inside-a-gpu' },
      { title: 'Navigation by satellite', body: 'Positions on Earth to the centimetre need more than seven digits. Single precision is not enough here.' },
    ] },
  ],
  parts: [
    { type: 'explorer', diagram: {
      label: 'The steps inside a floating-point adder: compare exponents, shift, add, normalise and round.',
      nodes: { fields: ['Unpack', 0, 0, 'logic'], align: ['Align', 1, 0, 'logic'], add: ['Add', 2, 0, 'logic'], normalise: ['Normalise', 2, 1, 'logic'], round: ['Round', 1, 1, 'logic'], pack: ['Pack', 0, 1, 'logic'] },
      links: ['fields>align', 'align>add', 'add>normalise', 'normalise>round', 'round>pack'],
    }, components: [
      { id: 'fields', name: 'Unpack', purpose: 'Separates sign, exponent and digits.', how: 'Puts the hidden 1 back in front, and looks for special cases such as zero, infinity and NaN.', inputs: 'Two numbers of 32 or 64 bits', outputs: 'Their three parts', connects: 'Registers', topic: 'number-conversions' },
      { id: 'align', name: 'Align', purpose: 'Makes both numbers speak of the same size.', how: 'The digits of the smaller one are shifted to the right until the exponents match, as you would write decimal points below each other.', technical: 'Three extra bits, called guard, round and sticky, remember what was shifted out, so that the final rounding is still exact.', inputs: 'Exponents and digits', outputs: 'Two rows of digits that fit together', connects: 'A shifter', fails: 'If the difference is too large, nothing of the smaller number remains', topic: 'combinational-circuits' },
      { id: 'add', name: 'Add', purpose: 'Adds or subtracts the digits.', how: 'An ordinary adder for whole numbers.', inputs: 'Aligned digits', outputs: 'A raw sum', connects: 'The next stage', topic: 'alu-control-unit' },
      { id: 'normalise', name: 'Normalise', purpose: 'Brings one digit back in front of the point.', how: 'After an addition, a shift by one place may be needed. After a subtraction, it can be many.', inputs: 'A raw sum', outputs: 'Digits in standard form, and a corrected exponent', connects: 'A counter for leading zeros', topic: 'combinational-circuits' },
      { id: 'round', name: 'Round', purpose: 'Chooses the nearest pattern.', how: 'Looks at what lies behind the last place. In a tie, it takes the even neighbour, so that errors do not all go the same way.', inputs: 'More digits than fit', outputs: 'Exactly as many as fit', connects: 'Sometimes back to normalising', topic: 'number-conversions' },
      { id: 'pack', name: 'Pack', purpose: 'Puts the three fields together again.', how: 'Hides the leading 1, and turns results that are too large into infinity.', inputs: 'Sign, exponent, digits', outputs: 'One number for a register', connects: 'Registers', topic: 'cpu-registers' },
    ] },
  ],
  system: [
    'Because it is more work than adding whole numbers, floating point has a unit of its own in larger processors, with its own registers. It takes a few clock cycles for each operation, but a [[pipeline]] can begin a new one in every cycle.',
    { type: 'mermaid', label: 'Choosing a number format: whole numbers for counting and money, single precision for graphics, double precision for science, small formats for neural networks.', caption: 'The format is a decision, and you can make it on purpose.', code: `flowchart TB
  Q{"What is it?"} -->|"a count, or money"| I["Whole number"]
  Q -->|"a measurement"| M{"More than<br/>7 digits?"}
  M -->|no| S["32 bits"]
  M -->|yes| D["64 bits"]
  Q -->|"a weight in a<br/>neural network"| H["16 bits or fewer"]` },
    'Vector instructions, or [[simd|SIMD]], do the same operation on 4, 8 or 16 such numbers at once. A graphics processor does it on thousands.',
  ],
  security: [
    { type: 'concepts', items: [
      { name: 'A value that passes every check', body: 'If an input can be NaN, then both “is it too large?” and “is it too small?” are answered with no. Ask the other way round: accept only what is clearly inside the limits.' },
      { name: 'Converting without looking', body: 'Turning a large floating-point number into a small whole one can fail or give nonsense. In 1996, the first Ariane 5 rocket was lost because of an unprotected conversion from 64 bits to a 16-bit whole number.' },
      { name: 'Money', body: 'Rounding errors of a fraction of a cent add up over millions of bookings, and can be exploited on purpose. Use whole cents, and define who gets the remainder.' },
      { name: 'Errors that grow', body: 'A clock that adds 0.1 seconds in binary drifts, slowly and surely. Count ticks in whole numbers, and convert only for display.' },
    ] },
  ],
  takeaways: [
    'A floating-point number has a sign, an exponent and a fraction, like scientific notation with twos.',
    'Most decimal fractions, 0.1 among them, have no exact binary form and are rounded.',
    'The gaps between neighbours grow with the size of the number. The relative error stays the same.',
    'Never ask whether two calculated numbers are equal. Ask whether they are close enough.',
    'Use whole numbers for counts and money, and choose the precision for everything else on purpose.',
  ],
  check: { questions: [
    ask('why-tenth', 'choice', 'Why is 0.1 + 0.2 not exactly 0.3 in most languages?',
      wrong('The processor makes small mistakes', 'It rounds each step exactly as the standard says, and would do the same every time.'),
      right('0.1, 0.2 and 0.3 have no exact binary form', 'Each is stored as its nearest neighbour, and the sum lands one step beside the neighbour of 0.3.'),
      wrong('The language rounds the output badly', 'The output is honest. It shows enough digits to tell the stored number from its neighbours.')),
    ask('gaps', 'concept', 'Where are the floating-point numbers closest together?',
      right('Near zero', 'Each step down by a factor of two halves the distance between neighbours.'),
      wrong('They are evenly spread', 'That is true for whole numbers. Here the spacing depends on the exponent.'),
      wrong('Near the largest number', 'There the gaps are enormous: about 2 × 10³¹ at the top of single precision.')),
    ask('invoice', 'scenario', 'A shop adds up thousands of invoices and finds the total wrong by a few cents. Prices are stored as 64-bit floating point. What is the best repair?',
      wrong('Use more decimals in the display', 'That only shows the error more clearly.'),
      wrong('Switch to 32 bits', 'That makes each error about 500 million times larger.'),
      right('Store prices as whole cents', 'Whole numbers are added without any rounding. Decide separately how to round taxes and discounts.')),
    ponder('nan', 'concept', 'Why is it sensible that NaN is not even equal to itself?', 'NaN says “there is no answer here”. Two missing answers are not the same answer: 0 ÷ 0 and the square root of −1 have nothing to do with each other. If NaN were equal to NaN, a program could conclude that two failed calculations agree. As it is, no comparison ever finds it equal, larger or smaller, and that is a sign that something went wrong earlier. It also gives a simple test: a value that differs from itself is NaN.'),
    ponder('try-it', 'practice', 'Open the console of a browser and type 0.1 + 0.2, then 0.5 + 0.25, then 1e16 + 1. Explain all three results.', '0.30000000000000004: neither 0.1 nor 0.2 is exact, and the sum is rounded once more. 0.75: a half and a quarter are powers of two, so everything is exact. 10000000000000000: at this size, neighbouring numbers in double precision are 2 apart, so the 1 falls exactly between two of them and is rounded away.'),
  ] },
  related: [
    { label: 'Floating point, bit by bit', to: '/visualizations/floating-point-bits', why: 'Flip bits of a small format, and see where its numbers lie.' },
    { label: 'Look at bytes in memory', to: '/systems/projects/binary-memory', why: 'Take a floating-point number apart with ten lines of Python.' },
    { label: 'Negative numbers', to: '/learn/negative-numbers', why: 'How whole numbers handle the sign, in a very different way.' },
  ],
  references: [
    cite('goldberg', 'Rounding error, IEEE 754, cancellation, NaN and infinity, and why 0.1 is not exact.'),
    cite('cudaModel', 'Processors made for doing the same sum with many numbers.'),
  ],
} satisfies Lesson
