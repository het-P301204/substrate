import type { Lesson } from '../../types'
import { cite } from '../../sources'
import { ask, ponder, right, simply, technically, wrong } from '../../write'

export default {
  id: 'understanding-binary',
  intro: {
    what: 'Binary is a way of writing numbers with only two digits, 0 and 1. Each digit is called a [[bit]]. It is not a code or a trick. It is ordinary counting, with fewer digits to choose from.',
    why: 'People count in tens because we have ten fingers. A circuit has no fingers. What it has is switches, and a switch has two positions.',
    problem: 'Telling ten different voltages apart, billions of times a second, on wires full of noise, is very hard. Telling “high” from “low” is easy. Binary lets a machine be reliable first, and clever second.',
    where: 'Every number, letter, photo and song in a computer is stored this way. You see traces of it when storage comes in 64, 128 or 256 gigabytes.',
    engineer: 'Registers, addresses, network masks and file permissions are all easier once you can read bits. Many bugs are simply a number that did not fit in the bits it was given.',
  },
  simple: [
    { type: 'statement', text: 'Think of the distance counter in an old car. When a wheel passes 9, it goes back to 0 and nudges the wheel to its left.' },
    'Now imagine the same counter with wheels that have only two marks, 0 and 1. It starts at 0. Add one: 1. Add one more, and the wheel is already at its last mark, so it goes back to 0 and nudges its neighbour: 10. That is **two**. Then 11 is three, and 100 is four.',
    'The rule is the same one you learned at school. What changes is how much each place is worth. In everyday numbers the places are worth 1, 10, 100, each ten times the last. In binary they are worth **1, 2, 4, 8, 16**, each double the last.',
    'So to read a binary number, add up the places that hold a 1. Take 1101. From the right, the places are 1, 2, 4 and 8. There is a 1 in the places for 8, 4 and 1. 8 + 4 + 1 = 13. That is all there is to it.',
  ],
  fundamentals: [
    { type: 'concepts', items: [
      { name: 'Bit', body: 'One binary digit. Short for “binary digit”.', term: 'bit' },
      { name: 'Byte', body: 'Eight bits kept together. A byte can hold any number from 0 to 255, which makes 256 different values.', term: 'byte' },
      { name: 'Place value', body: 'What a digit is worth because of where it stands. In binary, each place is worth twice the one to its right.' },
      { name: 'Highest and lowest bit', body: 'The leftmost bit is worth the most and the rightmost is worth 1. The lowest bit tells you at a glance whether a number is odd.' },
      { name: 'Hexadecimal', body: 'Counting in sixteens, with the letters A to F for ten to fifteen. One digit stands for exactly four bits, so it is a short way to write binary.', term: 'hexadecimal' },
    ] },
    { type: 'visual', visual: 'binary', caption: 'Each switch adds its place value when it is on. Try to make 100. Then press “Add 1” from 127 and watch what happens.' },
    ...simply('Did you notice 127? In binary it is 01111111. Add one and every wheel rolls over at once, leaving 10000000, which is 128.'),
    ...technically('Going the other way, from decimal to binary, divide by two again and again and keep the remainders. 13 ÷ 2 is 6 remainder 1, 6 ÷ 2 is 3 remainder 0, 3 ÷ 2 is 1 remainder 1, and 1 ÷ 2 is 0 remainder 1. Read the remainders from last to first: 1101.'),
  ],
  inside: [
    'How does a number become something physical? Follow the letter you press on a keyboard.',
    { type: 'walk', title: 'From a key to a screen', diagram: {
      label: 'A key press becomes a number, travels as voltages, is held in memory as charge, and is drawn on the screen.',
      nodes: { key: ['Key A', 0, 0, 'machines'], code: ['The number 65', 1, 0, 'logic'], wires: ['Eight bits, 01000001', 2, 0, 'logic'], memory: ['Memory cells', 2, 1, 'logic'], font: ['Shape of the letter', 1, 1, 'code'], screen: ['Pixels', 0, 1, 'machines'] },
      links: ['key>code: agreed list', 'code>wires: in binary', 'wires>memory: stored', 'memory>font: looked up', 'font>screen: drawn'],
    }, steps: [
      { title: 'A letter becomes a number', body: 'Long ago people agreed on a list: capital A is 65, B is 66, and so on. The computer never handles letters, only their numbers.', technical: 'The list is ASCII, now a part of Unicode. Unicode gives every character a number, and UTF-8 is a way of storing those numbers in one to four bytes. The first 128 are the same as in ASCII.', at: ['key', 'code'] },
      { title: 'The number becomes bits', body: '65 is 64 + 1, so the bits are 01000001.', at: ['code', 'wires'] },
      { title: 'Bits become voltages', body: 'Each bit is one wire, or one moment on a single wire. High means 1, low means 0.', technical: 'In parallel, eight wires carry a byte at once. In serial, one wire carries the bits one after another. Fast modern links are serial, because keeping many wires perfectly in step is hard at high speed.', at: ['wires'] },
      { title: 'Voltages become storage', body: 'In memory each bit is a tiny amount of charge, there or not there.', technical: 'Charge on a capacitor in [[dram|DRAM]], a loop of transistors in [[sram|SRAM]], and trapped charge in [[flash]].', at: ['wires', 'memory'] },
      { title: 'And back to a letter', body: 'To show it, the computer looks up what character 65 looks like and lights the right pixels. Each pixel’s colour is made of numbers too.', at: ['memory', 'font', 'screen'] },
    ] },
    'The bits 01000001 could mean the letter A, the number 65, or a dark shade of grey. Nothing in the bits says which. The meaning comes from the program that reads them.',
  ],
  deep: [
    ...simply(
      'How many different things can you count with a few bits? Each extra bit **doubles** the answer. One bit gives 2, two give 4, three give 8. Ten bits give just over a thousand, twenty give a million, and thirty give a billion. That doubling is why 64 bits is enough for almost anything.',
      'What happens when a number does not fit? The counter rolls over, just like the car’s. In eight bits, 255 plus 1 is 0. This is called **overflow**. It has broken games, and in 1996 a number too large for its 16 bits led to the loss of an Ariane 5 rocket.',
      { type: 'expand', title: 'How can bits hold a negative number?', text: 'By agreement. In the usual scheme the leftmost place counts as negative. In eight bits it is worth −128 instead of 128, so 11111111 is −128 + 127, which is −1. The good part is that the same adding circuit works for positive and negative numbers, with no special cases.' },
    ),
    ...technically(
      'With n bits there are 2ⁿ patterns:',
      { type: 'formula', tex: 'N = 2^{\\,n}', inputs: [{ symbol: 'n', name: 'number of bits', unit: 'bits', min: 1, max: 32, step: 1, value: 8 }],
        result: { symbol: 'N', name: 'different values', unit: '', of: ({ n }) => 2 ** n }, say: ({ n }) => `Unsigned, that is 0 to ${(2 ** n - 1).toLocaleString('en-GB')}. In two’s complement it is −${(2 ** (n - 1)).toLocaleString('en-GB')} to ${(2 ** (n - 1) - 1).toLocaleString('en-GB')}.` },
      '**Two’s complement** gives the top bit a negative weight. To negate a number, flip every bit and add one. Subtraction becomes addition, so one adder does both jobs.',
      '**Floating point** stores a sign, an exponent and a fraction, like scientific notation in base two. A 32-bit float has 1, 8 and 23 bits for them. Since 0.1 has no finite expansion in base two, it is stored as the nearest available value, and 0.1 + 0.2 comes out very slightly more than 0.3.',
      { type: 'code', language: 'c', title: 'Working with single bits', code: 'uint8_t flags = 0;\n\nflags |= (1 << 3);    // switch bit 3 on\nflags &= ~(1 << 3);   // switch bit 3 off\nflags ^= (1 << 0);    // flip bit 0\nif (flags & (1 << 3)) // is bit 3 on?\n    start_motor();', notes: [
        { line: 3, text: '1 << 3 is the number 8, a single 1 in the fourth place. OR leaves the other bits alone and forces this one on.' },
        { line: 4, text: 'The ~ flips every bit, giving a mask with a single 0 in it. AND then clears exactly that bit.' },
        { line: 5, text: 'XOR with 1 flips a bit. XOR with 0 leaves it as it was.' },
        { line: 6, text: 'The result is not zero only if bit 3 is on. Hardware settings are read and written like this all the time.' },
      ] },
    ),
  ],
  world: [
    { type: 'examples', items: [
      { title: 'Smartphone photos', body: 'Each pixel usually has one byte for red, one for green and one for blue. 256 × 256 × 256 makes about 16.8 million colours.', to: '/how-things-work/smartphone' },
      { title: 'Wi-Fi router', body: 'A setting such as 255.255.255.0 is a row of 24 ones followed by 8 zeros. The ones mark the part of an address that names the network.', to: '/how-things-work/wifi-router' },
      { title: 'Laptop storage', body: 'A “256” gigabyte drive appears smaller in some systems because the maker counts in thousands and the system counts in 1,024s, the nearest power of two.', to: '/how-things-work/laptop' },
      { title: 'Embedded settings', body: 'A microcontroller’s settings are packed into bytes, where each bit switches one feature on or off.' },
    ] },
  ],
  parts: [
    'Take one byte apart. Here is 11001010, which is 202 in decimal and CA in hexadecimal.',
    { type: 'explorer', diagram: {
      label: 'A byte is made of two groups of four bits, each of which is one hexadecimal digit.',
      nodes: { byte: ['Byte 1100 1010', 1, 0, 'logic'], high: ['High half 1100', 0, 1, 'logic'], low: ['Low half 1010', 2, 1, 'logic'], hexC: ['Hex digit C', 0, 2, 'code'], hexA: ['Hex digit A', 2, 2, 'code'], value: ['202', 1, 2, 'machines'] },
      links: ['byte>high', 'byte>low', 'high>hexC', 'low>hexA', 'byte>value'],
    }, components: [
      { id: 'byte', name: 'The byte', purpose: 'The unit that memory works in.', how: 'Eight bits that are always moved together. Memory gives each byte its own address.', technical: 'Processors usually move larger words of 4 or 8 bytes. Systems differ in whether the highest or lowest byte is stored first, which is called byte order.', inputs: 'Eight bits', outputs: 'One of 256 values', connects: 'Memory, files and networks', common: 'One plain letter, or one colour of a pixel', topic: 'data-representation' },
      { id: 'high', name: 'High half', purpose: 'The four bits worth most.', how: 'Here 128 + 64 = 192. The two zeros add nothing.', inputs: 'The four bits on the left', outputs: 'A value that is a multiple of 16', connects: 'The first hexadecimal digit', common: 'Also called the high nibble', topic: 'number-bases' },
      { id: 'low', name: 'Low half', purpose: 'The four bits worth least.', how: 'Here 8 + 2 = 10. The last bit is 0, so the whole number is even.', inputs: 'The four bits on the right', outputs: 'A value from 0 to 15', connects: 'The second hexadecimal digit', common: 'Also called the low nibble', topic: 'number-bases' },
      { id: 'hexC', name: 'Hex digit C', purpose: 'A short name for 1100.', how: '1100 is 8 + 4 = 12, and hexadecimal writes 12 as C.', inputs: 'Four bits', outputs: 'One digit, 0 to F', connects: 'Written first', common: 'Colours such as #CA3F10', topic: 'number-bases' },
      { id: 'hexA', name: 'Hex digit A', purpose: 'A short name for 1010.', how: '1010 is 8 + 2 = 10, and hexadecimal writes 10 as A.', inputs: 'Four bits', outputs: 'One digit, 0 to F', connects: 'Written second', common: 'Memory addresses, MAC addresses', topic: 'number-bases' },
      { id: 'value', name: 'The value', purpose: 'What it is worth as a plain number.', how: '192 + 10 = 202. Or from hexadecimal: 12 × 16 + 10 = 202.', technical: 'Read as two’s complement, the same bits mean −54. The bits do not say which reading is right. The type in the program does.', inputs: 'All eight bits', outputs: '202', connects: 'Whatever uses the number', common: 'Counters, sizes, measurements', topic: 'number-conversions' },
    ] },
  ],
  system: [
    'Binary is the meeting point of hardware and software. Below it are voltages, and above it is meaning.',
    { type: 'mermaid', label: 'Voltage levels are read as bits, bits are grouped into bytes, and bytes are read as numbers, text, pictures or instructions.', caption: 'The same bytes can be any of the four things at the end. Mixing them up by accident is a bug. Mixing them up on purpose is how many attacks work.', code: `flowchart LR
  V["Voltage<br/>high or low"] --> B["Bit<br/>1 or 0"]
  B --> Y["Byte"]
  Y --> N["A number"]
  Y --> T["Text"]
  Y --> P["Part of a picture"]
  Y --> I["An instruction"]` },
    'A [[logic-gate]] works on single bits. Eight or more side by side work on whole bytes. A [[register]] holds a word of them, and an [[instruction]] is itself a pattern of bits that the processor has been built to recognise.',
  ],
  security: [
    { type: 'concepts', items: [
      { name: 'Overflow', body: 'When a sum rolls over, a huge length can look like a tiny one, and a program may then copy far too much data. Careful code checks **before** adding.' },
      { name: 'Flipped bits', body: 'A stray particle or a weak memory cell can turn a 0 into a 1. Servers use error-correcting memory, which stores extra bits so that a single flip can be found and repaired.' },
      { name: 'Data mistaken for code', body: 'Since instructions are bytes too, an attacker may try to pass off data as a program. Processors can mark areas of memory as “never run this”.' },
      { name: 'Disguised text', body: 'Base64 and hexadecimal may look like secret writing. They are only other ways of writing the same bits. Anyone can turn them back, so they protect nothing.' },
    ] },
  ],
  takeaways: [
    'Binary is ordinary place-value counting, with places worth 1, 2, 4, 8 and so on.',
    'To read a binary number, add the places that hold a 1.',
    'Computers use two states because two are easy to tell apart, even with noise.',
    'Each extra bit doubles the number of values you can store. Eight bits make a byte, with 256 values.',
    'Bits have no meaning of their own. The program that reads them decides whether they are a number, a letter or a colour.',
  ],
  check: { questions: [
    ask('read', 'choice', 'What is 1010 in decimal?',
      right('10', 'The places are 8, 4, 2 and 1. There is a 1 in the places for 8 and 2, and 8 + 2 = 10.'),
      wrong('5', 'You may have read it from the wrong end. The rightmost place is the one worth 1.'),
      wrong('1,010', 'That reads the digits as if each place were worth ten times the last.')),
    ask('why-two', 'choice', 'Why do computers use two levels instead of ten?',
      wrong('Binary numbers are shorter to write', 'They are longer. 202 takes three digits in decimal and eight in binary.'),
      right('Two levels are easy to tell apart, even on a noisy wire', 'Each gate only has to decide “nearer high” or “nearer low”, so small disturbances do not matter.'),
      wrong('Ten levels cannot be used for arithmetic', 'They can, and a few early machines did. They were harder to build reliably.')),
    ask('rollover', 'scenario', 'A game stores your lives in one byte. You have 0 lives left, and a bug takes one more away. What might you see?',
      wrong('−1 lives', 'Only if the program reads the byte as a signed number. Many counters are not.'),
      right('255 lives', 'The counter rolls backwards from 00000000 to 11111111, which is 255.'),
      wrong('The byte grows to make room', 'A byte is always eight bits. Nothing grows by itself.')),
    ponder('meaning', 'concept', 'A friend says “the file contains the letter A”. Why is that not quite the whole story?', 'The file contains the byte 01000001. It becomes the letter A only because the program reading it uses the usual list of characters. Read as a number, the same byte is 65, and read as a pixel, it is a dark grey.'),
    ponder('fingers', 'practice', 'Count on one hand in binary. Thumb = 1, then 2, 4, 8 and 16. How high can you go?', 'With all five fingers up you have 16 + 8 + 4 + 2 + 1 = 31. Counting the closed fist as 0, that is 32 different values, which is 2⁵. Two hands reach 1,023.'),
  ] },
  related: [
    { label: 'Logic gates lab', to: '/lab/logic', why: 'Open the half adder and watch two bits being added.' },
    { label: 'Number systems and conversions', to: '/explore/digital-logic/number-conversions', why: 'The topic that takes negatives, fractions and overflow further.' },
  ],
  references: [
    cite('rv32i', 'Two’s complement whole numbers in a real processor’s design.'),
    cite('hc00', 'The voltages that a real chip accepts as high and low.'),
  ],
} satisfies Lesson
