import { define } from '../types'
import { alu, readByte, readHalf, ring, toHalf, type AluOp, type AluState, type ByteState, type HalfState, type RingState } from './numbers-models'
import { AluScene, ByteScene, HalfScene, RingScene } from './numbers-scenes'

export const numberConverter = define<ByteState>({
  id: 'number-converter', size: [860, 400], Scene: ByteScene, calm: true,
  look: 'Eight switches, each worth twice as much as the one to its right. Below them the same pattern is read in four ways.',
  together: 'The pattern never says what it means. The number, the hexadecimal digits and the letter are all readings of the same eight bits. The program that uses them decides which one is right.',
  change: ['Flip a single switch, and see all four readings change.', 'Switch on only the leftmost bit. The number is 128, or −128.', 'Look for your first letter.'],
  limits: 'One byte only. Larger numbers use two, four or eight bytes, and most letters of the world need more than one byte in UTF-8.',
  parameters: [{ key: 'n', name: 'The number', type: 'range', value: 77, min: 0, max: 255, step: 1, show: (v) => String(v) }],
  model: { kind: 'still', state: (p) => readByte(p.n as number) },
  readings: (x) => [['Binary', x.bits.join('')], ['Decimal', String(x.n)], ['Hexadecimal', x.hex]],
  says: (x) => `${x.bits.join('')} is ${x.n}, or ${x.hex} in hexadecimal${x.letter ? `, or the letter “${x.letter}”` : ''}.`,
  components: [
    { id: 'weights', name: 'What each place is worth', purpose: 'Tell how much a 1 counts here.', how: 'Each place is worth twice its right neighbour, just as each decimal place is worth ten times its right neighbour.', topic: 'number-bases' },
    { id: 'bits', name: 'Bits', purpose: 'Hold the pattern.', how: 'A bit is on or off. Eight together are a byte.', connects: 'Every reading below comes from these eight.', term: 'bit' },
    { id: 'hex', name: 'Hexadecimal digits', purpose: 'Write four bits with one sign.', how: 'Four bits have sixteen patterns: 0 to 9, then A to F for 10 to 15. So a byte always has exactly two digits.', term: 'hexadecimal', topic: 'number-bases' },
    { id: 'sum', name: 'The sum', purpose: 'Turn binary into decimal.', how: 'Add up what the places with a 1 are worth. The others count nothing.', topic: 'number-conversions' },
    { id: 'number', name: 'Without a sign', purpose: 'Count from 0 to 255.', how: 'All eight places are added.', topic: 'number-conversions' },
    { id: 'signed', name: 'As two’s complement', purpose: 'Make room for negative numbers.', how: 'The leftmost place counts −128 in place of +128. That is the only difference.', term: 'twos-complement' },
    { id: 'letter', name: 'As a letter', purpose: 'Show the byte as text.', how: 'ASCII is a table with 128 places. Capital A is 65, and small a is 97: the same bits, with one more switched on.', topic: 'data-representation', security: 'Programs that take text for commands, or the other way round, are a classic way in.' },
  ],
  steps: [
    { title: 'Only switches', text: 'Eight switches. The four that are on are worth 64, 8, 4 and 1. Together that is 77.', set: { n: 77 }, lit: ['weights', 'bits', 'sum'] },
    { title: 'Four bits, one digit', text: 'Hexadecimal is not a different number. It is a shorter way to write the bits: 0100 is 4, and 1101 is D.', set: { n: 77 }, lit: ['hex'] },
    { title: 'Large and small letters', text: 'With 32 more, M turns into m. In ASCII, one bit makes the difference between large and small.', set: { n: 109 }, lit: ['letter', 'bits'], offer: ['n'] },
    { title: 'The same bits, a negative number', text: 'All switches on: 255. Or −1, if the program reads the byte as a number with a sign.', technical: 'The hardware adds both in the same way. Only comparing, dividing and widening need to know whether there is a sign.', set: { n: 255 }, lit: ['number', 'signed'], offer: ['n'] },
  ],
  legend: [{ tone: 'mint', mark: 'fill', text: 'Switched on' }, { tone: 'cyan', mark: 'fill', text: 'Hexadecimal' }, { tone: 'amber', mark: 'fill', text: 'As a number' }, { tone: 'violet', mark: 'fill', text: 'As a letter' }],
})

const plus = (v: number) => (v < 0 ? `−${-v}` : String(v))
export const twosComplement = define<RingState>({
  id: 'twos-complement', size: [860, 420], Scene: RingScene, calm: true,
  look: 'All sixteen patterns of four bits, arranged in a ring. Outside stands the pattern, inside the number that it means.',
  together: 'Adding goes round the ring clockwise. To take 5 away, you can go 5 back, or 11 forward: you arrive at the same place. That is why one adder is enough for both.',
  change: ['Add a negative number, and see the arrow go back.', 'Go past 7, and land at −8.', 'Compare the dropped fifth bit with a real overflow. They are not the same.'],
  limits: 'Four bits, so that all numbers fit on the screen. A computer uses 8, 16, 32 or 64, with the same rule and a much larger ring.',
  parameters: [{ key: 'a', name: 'First number', type: 'range', value: 3, min: -8, max: 7, step: 1, show: plus }, { key: 'b', name: 'Second number', type: 'range', value: -5, min: -8, max: 7, step: 1, show: plus }],
  model: { kind: 'still', state: (p) => ring(p.a as number, p.b as number) },
  readings: (x) => [['Exact sum', plus(x.exact)], ['On the ring', plus(x.sum)], ['Overflow', x.overflow ? 'yes' : 'no']],
  says: (x) => (x.overflow ? `${plus(x.a)} plus ${plus(x.b)} is ${plus(x.exact)}, but four bits give ${plus(x.sum)}.` : `${plus(x.a)} plus ${plus(x.b)} is ${plus(x.sum)}.`),
  components: [
    { id: 'ring', name: 'Ring of numbers', purpose: 'Give each pattern one number.', how: 'Patterns that begin with 0 are 0 to 7. Those that begin with 1 are −8 to −1. To turn a number into its negative, turn all bits round and add 1.', term: 'twos-complement', topic: 'number-conversions' },
    { id: 'edge', name: 'The seam', purpose: 'The one place where neighbours are not neighbours.', how: 'Between 7 and −8 the pattern grows by one as everywhere, but the meaning jumps.', fails: 'Crossing it gives a wrong sign. Counters in real programs have done that.' },
    { id: 'sum', name: 'Adding the patterns', purpose: 'What the hardware does.', how: 'Column by column, as with any binary numbers. The adder does not know that there are signs.', topic: 'combinational-circuits' },
    { id: 'carry', name: 'The fifth bit', purpose: 'Shows that the patterns together passed sixteen.', how: 'It is dropped, because there are only four places. For numbers with a sign this is no mistake: 5 − 3 gives one, and the result is right.', topic: 'alu-control-unit' },
    { id: 'overflow', name: 'Overflow', purpose: 'Warns that the result is wrong.', how: 'It happens only if two numbers with the same sign give one with the other sign. A processor has a flag for it.', security: 'A length that overflows can turn negative or small, and then a check passes that should have failed.', topic: 'alu-control-unit' },
  ],
  steps: [
    { title: '3 − 5', text: 'Five steps back from 3 lead to −2. The hardware adds the patterns 0011 and 1011, and gets 1110. That is −2.', set: { a: 3, b: -5 }, lit: ['ring', 'sum'] },
    { title: 'A dropped bit that does no harm', text: 'With 5 − 3 a fifth bit comes out and is thrown away. The result is still right.', set: { a: 5, b: -3 }, lit: ['carry', 'sum'] },
    { title: 'Over the edge', text: '7 + 1 is 8, but there is no 8 here. The next pattern means −8.', technical: 'The carry into the last place differs from the carry out of it. That is exactly how a processor finds overflow.', set: { a: 7, b: 1 }, lit: ['edge', 'overflow'], offer: ['a', 'b'] },
    { title: 'One more on the negative side', text: 'There is a −8 but no +8, because zero takes a place among the positive ones. So −8 has no opposite.', set: { a: -8, b: -8 }, lit: ['ring', 'overflow'], offer: ['a', 'b'] },
  ],
  legend: [{ tone: 'violet', mark: 'fill', text: 'First number' }, { tone: 'cyan', mark: 'line', text: 'Way to go' }, { tone: 'mint', mark: 'fill', text: 'Result' }, { tone: 'rose', mark: 'fill', text: 'Overflow' }],
})

export const floatingPointBits = define<HalfState>({
  id: 'floating-point-bits', size: [860, 400], Scene: HalfScene, calm: true,
  look: 'A number in 16 bits, the format called half precision. One bit for the sign, five for the size, ten for the digits. Below is its place on the line of numbers.',
  together: 'The exponent chooses how large the number is, and with that how far apart its neighbours are. The fraction chooses one of 1,024 places in between.',
  change: ['Click single bits.', 'Move the slider slowly near 1, then near 1000, and compare the distances.', 'Set all five bits of the exponent to 1.'],
  limits: 'Half precision, so that all bits fit on the screen. Ordinary programs use 32 bits (8 for the exponent, 23 for the fraction) or 64 bits (11 and 52). The idea is the same, and the gaps are far smaller.',
  parameters: [{ key: 'word', name: 'Go through all patterns', type: 'range', value: toHalf(0.1), min: 0, max: 65535, step: 1, show: (v) => v.toString(16).toUpperCase().padStart(4, '0') }],
  model: { kind: 'still', state: (p) => readHalf(p.word as number) },
  readings: (x) => [['Pattern', x.word.toString(16).toUpperCase().padStart(4, '0')], ['Exponent', `${x.e} − 15`], ['Fraction', `${x.f} ÷ 1024`]],
  components: [
    { id: 'sign', name: 'Sign', purpose: 'Plus or minus.', how: 'A bit of its own. So there is a +0 and a −0, and they count as equal.', topic: 'number-conversions' },
    { id: 'exponent', name: 'Exponent', purpose: 'Says how large the number is.', how: 'Take away 15, and you get the power of two. 0 and 31 have special meanings: very small numbers, and infinity.', term: 'floating-point', topic: 'number-conversions' },
    { id: 'fraction', name: 'Fraction', purpose: 'Holds the digits.', how: 'In front of it stands an invisible “1.”, because every number except the smallest can be written that way. That saves one bit.', topic: 'number-conversions' },
    { id: 'value', name: 'The number', purpose: 'What the pattern means.', how: 'Sign times 1.fraction times two to the power of the exponent.' },
    { id: 'gap', name: 'Neighbours', purpose: 'Show what cannot be written.', how: 'Whatever falls between two marks is rounded to the nearer one. The gap doubles each time the exponent grows by one.', fails: 'Adding something smaller than half a gap changes nothing at all.' },
  ],
  steps: [
    { title: '0.1 is not there', text: 'This is the nearest that the format can come to 0.1. The real 0.1 lies between this number and the next. In binary it would need endlessly many digits, like one third in decimal.', set: { word: toHalf(0.1) }, lit: ['value', 'gap'] },
    { title: 'Exactly 1', text: '1 has a pattern of its own: exponent 15, which means two to the power of 0, and a fraction of 0.', set: { word: toHalf(1) }, lit: ['exponent', 'fraction'] },
    { title: 'Large numbers have large gaps', text: 'At 2,048 the next number is 2,050. Here, 2,048 + 1 is still 2,048.', technical: 'The gap is 2^(exponent − 15 − 10). In 64 bits the same happens at 2^53, which is 9,007,199,254,740,992.', set: { word: toHalf(2048) }, lit: ['gap'], offer: ['word'] },
    { title: 'Beyond the largest', text: '65,504 is the largest. What lies further becomes infinity, which has a pattern of its own. Zero divided by zero gives “not a number”.', set: { word: 0x7c00 }, lit: ['exponent', 'value'], offer: ['word'] },
  ],
  legend: [{ tone: 'rose', mark: 'fill', text: 'Sign' }, { tone: 'amber', mark: 'fill', text: 'Exponent' }, { tone: 'cyan', mark: 'fill', text: 'Fraction' }, { tone: 'mint', mark: 'fill', text: 'The number' }],
})

const four = (v: number) => `${v} (${v.toString(2).padStart(4, '0')})`
export const gatesToAlu = define<AluState>({
  id: 'gates-to-alu', size: [860, 400], Scene: AluScene, calm: true,
  look: 'At the top four equal slices, one for each bit. Below, one of them is opened: an adder, three gates, and a switch that chooses one of the answers.',
  together: 'All parts of a slice calculate at the same time, whether they are asked or not. A few control wires decide which answer goes out. For sums, each slice hands a carry to its left neighbour.',
  change: ['Choose another operation, and see which path is used.', 'Click a slice to open it.', 'Take 5 from 5, and look at the zero flag.'],
  limits: 'Four bits, and signals that arrive at once. In a real ALU the carry takes time to pass through all slices, so fast ones calculate it ahead. Shifting is done by another block.',
  parameters: [
    { key: 'a', name: 'a', type: 'range', value: 6, min: 0, max: 15, step: 1, show: four }, { key: 'b', name: 'b', type: 'range', value: 3, min: 0, max: 15, step: 1, show: four },
    { key: 'op', name: 'Operation', type: 'choice', value: 'add', options: [['add', 'Add'], ['sub', 'Subtract'], ['and', 'AND'], ['or', 'OR'], ['xor', 'XOR']] }, { key: 'bit', name: 'Open slice', type: 'range', value: 1, min: 0, max: 3, step: 1, show: (v) => `bit ${v}` },
  ],
  model: { kind: 'still', state: (p) => ({ ...alu(p.a as number, p.b as number, p.op as AluOp), bit: p.bit as number }) },
  readings: (x) => [['Result', String(x.result)], ['As a signed number', String(x.result > 7 ? x.result - 16 : x.result)]],
  components: [
    { id: 'slices', name: 'Four slices', purpose: 'Handle one bit each.', how: 'They are all alike. For 64 bits, put 64 of them in a row.', topic: 'alu-control-unit' },
    { id: 'invert', name: 'Turn b round', purpose: 'Makes a subtraction out of an addition.', how: 'XOR with 1 turns a bit round, XOR with 0 lets it pass. Together with a first carry of 1, that gives a − b.', term: 'twos-complement', topic: 'combinational-circuits' },
    { id: 'adder', name: 'Full adder', purpose: 'Adds two bits and a carry.', how: 'Five gates. It gives a sum bit and a new carry for the next slice.', topic: 'combinational-circuits' },
    { id: 'gates', name: 'AND, OR, XOR', purpose: 'Combine the two bits.', how: 'One gate each. No carry is needed, so all bits are ready at the same time.', term: 'logic-gate', topic: 'logic-gates' },
    { id: 'mux', name: 'Choice of the answer', purpose: 'Lets one of four answers out.', how: 'A multiplexer. Its control wires come from the control unit, which got them from the instruction.', topic: 'multiplexers' },
    { id: 'result', name: 'Result', purpose: 'Goes back to a register.', how: 'The four output bits, side by side.', topic: 'cpu-registers' },
    { id: 'flags', name: 'Flags', purpose: 'Remember what kind of result it was.', how: 'Zero, negative, carry and overflow. The next instruction can decide by them. When subtracting, a carry of 1 means that a was not smaller than b.', topic: 'alu-control-unit' },
  ],
  steps: [
    { title: 'Adding', text: '6 is 0110, and 3 is 0011. In slice 1 both have a 1. The sum bit there is 0, and a carry goes to the left.', set: { a: 6, b: 3, op: 'add', bit: 1 }, lit: ['slices', 'adder'] },
    { title: 'Subtracting with the same adder', text: 'Now b is turned round, and a 1 comes in from the right. The adder does what it always does, and the result is 6 − 3.', set: { a: 6, b: 3, op: 'sub', bit: 0 }, lit: ['invert', 'adder'] },
    { title: 'A different answer is chosen', text: 'For AND, the adder is still working, but nobody listens. The choice at the end lets the gate through.', set: { a: 6, b: 3, op: 'and', bit: 1 }, lit: ['gates', 'mux'], offer: ['op'] },
    { title: 'Comparing', text: 'To find out whether two numbers are equal, a processor subtracts them and looks at the zero flag.', technical: 'A compare instruction is a subtraction whose result is thrown away. Only the flags are kept.', set: { a: 5, b: 5, op: 'sub', bit: 0 }, lit: ['flags', 'result'], offer: ['a', 'b', 'op'] },
  ],
  legend: [{ tone: 'mint', mark: 'line', text: 'Carries a 1' }, { tone: 'plain', mark: 'line', text: 'Carries a 0' }, { tone: 'violet', mark: 'fill', text: 'Adder, in use' }, { tone: 'amber', mark: 'fill', text: 'Turns b round, chooses' }],
})
export const numbers = [numberConverter, twosComplement, floatingPointBits, gatesToAlu]
