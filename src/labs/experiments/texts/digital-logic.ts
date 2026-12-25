import { ask, ponder, right, wrong } from '@/content/write'
import { asNumber, truthTable } from '../../digital-logic/logic'
import { logicKinds as kinds } from '../../digital-logic/parts'
import type { Board } from '../../engine/types'
import { board, experiment, has, linked, see, tuned, wired } from '../write'

const joined = (b: Board, x: string, y: string) => linked(b, kinds, x, y)
const on = (b: Board, id: string) => Boolean(b.items.find((i) => i.id === id)?.set?.on)
/** Runs the learner's circuit through every combination, and compares each row with what it should be. */
function works(b: Board, ins: string[], outs: string[], rule: (bits: number[]) => number[]) {
  if (![...ins, ...outs].every((id) => b.items.some((i) => i.id === id))) return false
  return truthTable(b, ins, outs).every((r) => { const want = rule(r.inputs.map(Number)); return r.outputs.every((o, n) => Number(o) === want[n]) })
}

const gates = board({ IN1: ['in', 40, 60], IN2: ['in', 40, 160], AND1: ['and', 220, 80], OUT1: ['out', 420, 90] })
const gatesDone = board({ IN1: ['in', 40, 60], IN2: ['in', 40, 200], AND1: ['and', 200, 60], NOT1: ['not', 340, 60], OR1: ['or', 200, 180], AND2: ['and', 480, 110], OUT1: ['out', 640, 120] }, 'IN1.y AND1.a', 'IN2.y AND1.b', 'AND1.y NOT1.a', 'IN1.y OR1.a', 'IN2.y OR1.b', 'NOT1.y AND2.a', 'OR1.y AND2.b', 'AND2.y OUT1.a')
const adder = board({ A0: ['in', 40, 40], B0: ['in', 40, 120], A1: ['in', 40, 240], B1: ['in', 40, 320], XOR1: ['xor', 200, 40], AND1: ['and', 200, 130], FA1: ['full', 380, 230], S0: ['out', 560, 50], S1: ['out', 560, 230], S2: ['out', 560, 300] })
const adderDone = wired(adder, 'A0.y XOR1.a', 'B0.y XOR1.b', 'XOR1.y S0.a', 'A0.y AND1.a', 'B0.y AND1.b', 'A1.y FA1.a', 'B1.y FA1.b', 'AND1.y FA1.ci', 'FA1.s S1.a', 'FA1.co S2.a')
const minus = board({ A0: ['in', 40, 20], B0: ['in', 40, 90], A1: ['in', 40, 220], B1: ['in', 40, 290], M: ['in', 40, 380], XOR1: ['xor', 200, 80], XOR2: ['xor', 200, 280], FA1: ['full', 400, 40], FA2: ['full', 400, 240], S0: ['out', 580, 40], S1: ['out', 580, 240], C: ['out', 580, 310] }, 'A0.y FA1.a', 'B0.y XOR1.a', 'A1.y FA2.a', 'B1.y XOR2.a', 'FA1.co FA2.ci', 'FA1.s S0.a', 'FA2.s S1.a', 'FA2.co C.a')
const minusDone = wired(minus, 'XOR1.y FA1.b', 'XOR2.y FA2.b', 'M.y XOR1.b', 'M.y XOR2.b', 'M.y FA1.ci')
const alu = board({ A: ['in', 40, 40], B: ['in', 40, 140], CI: ['in', 40, 330], AND1: ['and', 200, 0], OR1: ['or', 200, 80], XOR1: ['xor', 200, 160], FA1: ['full', 200, 260], MX1: ['mux4', 400, 100], S0: ['in', 260, 370], S1: ['in', 260, 430], Y: ['out', 560, 150], CO: ['out', 560, 280] }, 'A.y AND1.a', 'B.y AND1.b', 'A.y OR1.a', 'B.y OR1.b', 'A.y XOR1.a', 'B.y XOR1.b', 'A.y FA1.a', 'B.y FA1.b', 'CI.y FA1.ci', 'FA1.co CO.a', 'MX1.y Y.a')
const aluDone = wired(alu, 'AND1.y MX1.d0', 'OR1.y MX1.d1', 'XOR1.y MX1.d2', 'FA1.s MX1.d3', 'S0.y MX1.s0', 'S1.y MX1.s1')
const count = board({ CLK1: ['clock', 20, 60], FF1: ['dff', 140, 40], FF2: ['dff', 280, 40], FF3: ['dff', 420, 40], FF4: ['dff', 560, 40], DIG1: ['digit', 700, 180] })
const countDone = wired(count, 'CLK1.y FF1.clk', 'FF1.qn FF1.d', 'FF1.qn FF2.clk', 'FF2.qn FF2.d', 'FF2.qn FF3.clk', 'FF3.qn FF3.d', 'FF3.qn FF4.clk', 'FF4.qn FF4.d', 'FF1.q DIG1.d0', 'FF2.q DIG1.d1', 'FF3.q DIG1.d2', 'FF4.q DIG1.d3')
const store = board({ D0: ['in', 40, 20], D1: ['in', 40, 80], D2: ['in', 40, 140], D3: ['in', 40, 200], LD: ['in', 40, 270], CLK1: ['clock', 40, 330], REG1: ['register', 220, 120], DIG1: ['digit', 420, 130] }, 'D0.y REG1.d0', 'D1.y REG1.d1', 'D2.y REG1.d2', 'D3.y REG1.d3', 'LD.y REG1.ld', 'CLK1.y REG1.clk', 'REG1.q0 DIG1.d0', 'REG1.q1 DIG1.d1', 'REG1.q2 DIG1.d2', 'REG1.q3 DIG1.d3')
const traffic = board({ CLK1: ['clock', 20, 180], FF1: ['dff', 260, 40], FF2: ['dff', 260, 220], XOR1: ['xor', 120, 230], AND1: ['and', 440, 180], RED: ['out', 600, 40], AMBER: ['out', 600, 110], GREEN: ['out', 600, 190] }, 'CLK1.y FF1.clk', 'CLK1.y FF2.clk')
const trafficDone = wired(traffic, 'FF1.qn FF1.d', 'FF1.q XOR1.a', 'FF2.q XOR1.b', 'XOR1.y FF2.d', 'FF2.qn RED.a', 'FF1.q AMBER.a', 'FF2.q AND1.a', 'FF1.qn AND1.b', 'AND1.y GREEN.a')
const lights = (at: Record<string, boolean>) => [at['RED.a'], at['AMBER.a'], at['GREEN.a']].map(Number).join('')
const basic = ['in', 'out', 'and', 'or', 'not', 'nand', 'nor', 'xor', 'xnor']

export default [
  experiment<'logic'>({
    id: 'logic-gates', sim: 'logic', palette: basic,
    intro: 'A lift moves only when the door is closed AND a button is pressed. A light goes on when one switch OR the other is on. Every decision a computer makes is built from questions as small as these. Here you wire up the parts that answer them.',
    background: ['A signal has two values: 1 and 0, or true and false.', 'A [[logic-gate]] looks at its inputs and gives one output.', 'A [[truth-table]] lists the output for every combination of inputs. Two inputs have four.'],
    objectives: ['Connect gates and read their outputs', 'Fill a truth table by trying', 'Build one gate out of others'],
    parts: ['Two input switches', 'AND, OR, NOT and other gates', 'A lamp for the result'],
    start: { board: gates }, solution: { board: gatesDone },
    steps: [
      { text: 'Join both switches to the inputs of the AND gate, and its output to the lamp.', hint: 'Drag from ring to ring, or press one and then the other.', when: (_, c) => works(c.board, ['IN1', 'IN2'], ['OUT1'], ([a, b]) => [a & b]) },
      { text: 'Flip the switches until the lamp lights up. The truth table on the right shows where you are.', when: (r) => !!r.at['OUT1.a'] },
      { text: 'Replace the AND gate with an XOR gate. Now the lamp is on when the switches differ.', hint: 'Select the gate and press Delete, then add XOR from the list and wire it up.', when: (_, c) => works(c.board, ['IN1', 'IN2'], ['OUT1'], ([a, b]) => [a ^ b]) },
      { text: 'Build the same behaviour without any XOR gate, from AND, OR and NOT only.', hint: 'In words: at least one is on, AND NOT both are on.', when: (_, c) => !has(c.board, 'xor') && !has(c.board, 'xnor') && works(c.board, ['IN1', 'IN2'], ['OUT1'], ([a, b]) => [a ^ b]) },
    ],
    explanation: [
      { tex: 'A\\oplus B=(A\\lor B)\\land\\lnot(A\\land B)', where: [['\\oplus', 'exclusive or: exactly one'], ['\\lor,\\ \\land,\\ \\lnot', 'or, and, not']] },
      'The last step is the important one. You needed no new kind of gate, only a new arrangement. Any truth table, however large, can be built from AND, OR and NOT. In fact NAND alone is enough, which is why chips are full of it.',
      'Nothing in these gates knows about lifts or lamps. They follow their table. The meaning comes from what you connect to the inputs and what you do with the output.',
    ],
    simplified: 'Signals settle at once, and are exactly 0 or 1. In a real chip they are voltages, and each gate needs a little time.',
    challenges: [
      { text: 'Build XOR from four NAND gates and nothing else.', hint: 'Feed both inputs into the first NAND. Its output goes to the second and the third, each with one of the inputs. The fourth joins those two.', when: (_, c) => c.board.items.filter((i) => !['in', 'out'].includes(i.kind)).every((i) => i.kind === 'nand') && has(c.board, 'nand', 4) && works(c.board, ['IN1', 'IN2'], ['OUT1'], ([a, b]) => [a ^ b]) },
      { text: 'Add a third switch IN3, and make the lamp light when at least two of the three are on.', when: (_, c) => works(c.board, ['IN1', 'IN2', 'IN3'], ['OUT1'], (x) => [Number(x[0] + x[1] + x[2] >= 2)]) },
    ],
    questions: [
      ask('q1', 'choice', 'Which gate is 0 only when both inputs are 1?', right('NAND', 'It is the opposite of AND, which is 1 only in that case.'), wrong('NOR', 'NOR is 1 only when both inputs are 0.'), wrong('XOR', 'XOR is 0 whenever the inputs are equal, so also for two zeros.')),
      ask('q2', 'scenario', 'An alarm should sound when a window is open and the system is armed. Which gate do you need?', right('AND', 'Both conditions have to be true at once.'), wrong('OR', 'It would sound whenever a window is open, armed or not.'), wrong('XOR', 'It would fall silent exactly when both are true.')),
      ponder('q3', 'concept', 'How many rows does the truth table of a circuit with five inputs have?', '32. Every further input doubles the number, so five inputs give 2 × 2 × 2 × 2 × 2.'),
    ],
    see: [see('How logic gates work', '/learn/how-logic-gates-work', 'What a gate is made of.'), see('Logic gates', '/lab/logic', 'Every gate with its table, ready to flip.')],
  }),
  experiment<'logic'>({
    id: 'binary-adder', sim: 'logic', palette: [...basic, 'half', 'full', 'digit'],
    intro: 'Adding is a routine: add one column, write down the digit, carry the rest. In binary the routine becomes so simple that two gates can do a column. Chain the columns, and you have the circuit at the heart of every processor.',
    background: ['In binary there are only four sums for one column: 0+0, 0+1, 1+0 and 1+1.', '1+1 is 2, written as 10: digit 0, carry 1.', 'From the second column on, three bits have to be added: two digits and the carry.'],
    objectives: ['Build a half adder from two gates', 'Pass the carry on to the next column', 'Check a circuit against every possible input'],
    parts: ['Inputs A1 A0 and B1 B0, two binary numbers of two digits', 'An XOR and an AND gate', 'A full adder', 'Lamps S2 S1 S0 for the result'],
    start: { board: adder }, solution: { board: tuned(tuned(adderDone, 'A1', { on: true }), 'B0', { on: true }) },
    steps: [
      { text: 'Start with the right-hand column. The digit is 1 when exactly one input is 1: send A0 and B0 through the XOR gate to lamp S0.', when: (_, c) => works(c.board, ['A0', 'B0'], ['S0'], ([a, b]) => [a ^ b]) },
      { text: 'The carry is 1 when both are 1. Send A0 and B0 through the AND gate as well.', when: (_, c) => joined(c.board, 'A0.y', 'AND1.a|AND1.b') && joined(c.board, 'B0.y', 'AND1.a|AND1.b') },
      { text: 'Now the second column. Join A1, B1 and the carry from the AND gate to the full adder.', hint: 'CI is the carry in.', when: (_, c) => joined(c.board, 'A1.y', 'FA1.a|FA1.b') && joined(c.board, 'B1.y', 'FA1.a|FA1.b') && joined(c.board, 'AND1.y', 'FA1.ci') },
      { text: 'Join S of the full adder to S1, and its carry CO to S2. The bench checks all 16 sums.', when: (_, c) => works(c.board, ['A1', 'A0', 'B1', 'B0'], ['S2', 'S1', 'S0'], ([a1, a0, b1, b0]) => { const n = a1 * 2 + a0 + b1 * 2 + b0; return [n >> 2, (n >> 1) & 1, n & 1] }) },
      { text: 'Calculate 3 + 2: set A to 11 and B to 10. The lamps must show 101, which is 5.', when: (r, c) => on(c.board, 'A0') && on(c.board, 'A1') && on(c.board, 'B1') && !on(c.board, 'B0') && asNumber(r.at, ['S0.a', 'S1.a', 'S2.a']) === 5 },
    ],
    explanation: [
      { tex: 'S=A\\oplus B\\oplus C_{in}\\qquad C_{out}=(A\\land B)\\lor(C_{in}\\land(A\\oplus B))', where: [['S', 'the digit of this column'], ['C_{in},\\ C_{out}', 'carry in and carry out']] },
      'A half adder handles two bits, and a full adder three. A full adder is two half adders and an OR gate. With one for each column, this circuit grows to 8, 32 or 64 bits without a new idea.',
      'There is a catch: the last column has to wait for the carry of all the others. In a 64-bit adder built this way, a carry would ripple through 64 stages. Real processors work out the carries of several columns at once.',
    ],
    simplified: 'The carry arrives everywhere at once. In real hardware its path decides how fast the adder can be.',
    challenges: [
      { text: 'Replace the full adder with two half adders and an OR gate.', when: (_, c) => !has(c.board, 'full') && works(c.board, ['A1', 'A0', 'B1', 'B0'], ['S2', 'S1', 'S0'], ([a1, a0, b1, b0]) => { const n = a1 * 2 + a0 + b1 * 2 + b0; return [n >> 2, (n >> 1) & 1, n & 1] }) },
      { text: 'Show the result on a digit display.', hint: 'D0 is the lowest digit.', when: (_, c) => c.board.items.some((i) => i.kind === 'digit' && joined(c.board, `${i.id}.d0`, 'S0.a') && joined(c.board, `${i.id}.d1`, 'S1.a') && joined(c.board, `${i.id}.d2`, 'S2.a')) },
    ],
    questions: [
      ask('q1', 'choice', 'What do two binary digits 1 + 1 give in their own column?', right('Digit 0, and a carry of 1', 'Two is written as 10 in binary.'), wrong('Digit 2', 'There is no digit 2 in binary.'), wrong('Digit 1, and no carry', 'That would be the result of 1 + 0.')),
      ask('q2', 'scenario', 'An adder for 8 bits receives 255 + 1. What do its eight result lamps show?', right('All zeros, with a carry out of the last column', 'The true result, 256, needs a ninth bit. If nobody looks at the carry, the result looks like 0. This is called overflow.'), wrong('256', 'Eight lamps can only show up to 255.'), wrong('255, because it stops at the end', 'Ordinary adders do not stop. They wrap around.')),
      ponder('q3', 'concept', 'Why is XOR the right gate for the digit?', 'The digit of a sum is 1 when the number of ones is odd. For two inputs, odd means exactly one, and that is what XOR says.'),
    ],
    see: [see('Understanding binary', '/learn/understanding-binary', 'How to read the numbers on the lamps.')],
  }),
  experiment<'logic'>({
    id: 'binary-subtraction', sim: 'logic', palette: [...basic, 'full', 'digit'],
    intro: 'A processor has no separate circuit for minus. It turns the second number into its negative, and adds. With one extra signal, your adder can do both. The trick is over 200 years old, and it still saves space on every chip.',
    background: ['With a fixed number of digits, counting wraps around, like a clock.', 'In binary, the negative of a number is found by flipping every bit and adding one.', 'An XOR gate flips a bit when its other input is 1, and leaves it alone when it is 0.'],
    objectives: ['Turn an adder into an adder and subtractor', 'Understand the two’s complement', 'Read negative results'],
    parts: ['Two full adders, already chained', 'Two XOR gates', 'M, the mode: 0 for plus, 1 for minus'],
    start: { board: minus }, solution: { board: tuned(tuned(minusDone, 'A1', { on: true }), 'A0', { on: true }) },
    steps: [
      { text: 'B already reaches the two XOR gates. Join their outputs to input B of the two full adders. With M at 0, the circuit adds.', when: (_, c) => works(c.board, ['A1', 'A0', 'B1', 'B0'], ['S1', 'S0'], ([a1, a0, b1, b0]) => { const n = (a1 * 2 + a0 + b1 * 2 + b0) % 4; return [n >> 1, n & 1] }) },
      { text: 'Join M to the second input of both XOR gates. When M is 1, every bit of B is flipped.', when: (_, c) => joined(c.board, 'M.y', 'XOR1.b|XOR1.a') && joined(c.board, 'M.y', 'XOR2.b|XOR2.a') },
      { text: 'The “add one” is still missing. Find a free input where M can add it.', hint: 'The carry in of the first full adder is unused.', when: (_, c) => works(c.board, ['M', 'A1', 'A0', 'B1', 'B0'], ['S1', 'S0'], ([m, a1, a0, b1, b0]) => { const a = a1 * 2 + a0, b = b1 * 2 + b0, n = (m ? a - b + 4 : a + b) % 4; return [n >> 1, n & 1] }) },
      { text: 'Calculate 3 − 1. A is 11, B is 01, M is 1. The result must be 10.', when: (r, c) => on(c.board, 'M') && on(c.board, 'A1') && on(c.board, 'A0') && on(c.board, 'B0') && !on(c.board, 'B1') && !!r.at['S1.a'] && !r.at['S0.a'] },
    ],
    explanation: [
      { tex: 'A-B=A+\\overline{B}+1', where: [['\\overline{B}', 'B with every bit flipped']] },
      'Flipping all bits of a two-digit number gives 3 minus that number. Adding one makes it 4 minus the number. And since the circuit has only two result digits, a 4 falls off the end. So adding 4 − B is the same as taking B away.',
      'The carry out says whether the result went below zero: with M at 1, C is 1 when A was at least as large as B. If it is 0, the result has wrapped around, and has to be read as a negative number. Processors keep this bit, or its opposite, the borrow, as a flag.',
    ],
    simplified: 'Two digits can only show 0 to 3, or −2 to 1. Real processors use 32 or 64 digits, and the same circuit.',
    challenges: [
      { text: 'Calculate 1 − 2, and read the result as a negative number.', hint: 'The result is 11. Flip the bits and add one: 01. So it means −1.', when: (r, c) => on(c.board, 'M') && !on(c.board, 'A1') && on(c.board, 'A0') && on(c.board, 'B1') && !on(c.board, 'B0') && !!r.at['S1.a'] && !!r.at['S0.a'] && !r.at['C.a'] },
      { text: 'Add one more lamp as a zero flag. It lights when both result bits are 0. That is how a processor compares two numbers.', hint: 'Add a lamp and a NOR gate. NOR is 1 only when both of its inputs are 0.', when: (_, c) => c.board.items.filter((i) => i.kind === 'out' && !['S0', 'S1', 'C'].includes(i.id)).some((i) => works(c.board, ['M', 'A1', 'A0', 'B1', 'B0'], [i.id], ([m, a1, a0, b1, b0]) => { const a = a1 * 2 + a0, b = b1 * 2 + b0; return [Number((m ? a - b + 4 : a + b) % 4 === 0)] })) },
    ],
    questions: [
      ask('q1', 'choice', 'What is the two’s complement of 0101 (5) with four bits?', right('1011', 'Flip to 1010, add one: 1011. And 0101 + 1011 is 10000, whose last four digits are zero.'), wrong('1010', 'That is only the flipped number. One is still missing.'), wrong('1101', 'That puts a sign in front of 5. Computers rarely do it that way for whole numbers.')),
      ask('q2', 'scenario', 'A program compares two numbers. How can the subtractor help?', right('Subtract them, and look only at whether the result is zero or negative', 'That is what the compare instruction of a processor does.'), wrong('It cannot. Comparing needs its own circuit', 'A subtraction holds the answer already.'), wrong('Add them, and look at the carry', 'A sum does not say which number was larger.')),
      ponder('q3', 'concept', 'Why is it useful that the same circuit does plus and minus?', 'It saves space, energy and design work. All it costs is one XOR gate for each bit and one control signal.'),
    ],
    see: [see('Understanding binary', '/learn/understanding-binary', 'Negative numbers, step by step.')],
  }),
  experiment<'logic'>({
    id: 'simple-alu', sim: 'logic', palette: [...basic, 'full', 'mux', 'mux4', 'digit'],
    intro: 'A processor adds in one moment and compares in the next, with the same hardware. The secret is simple and a little wasteful: it always calculates everything, and then picks one result. You will build that choice for a single bit.',
    background: ['The arithmetic logic unit, or [[alu|ALU]], is the part of a processor that calculates.', 'A multiplexer passes one of several inputs on. Its select inputs say which.', 'Two select bits can name four operations.'],
    objectives: ['Let several operations work side by side', 'Select one with a multiplexer', 'Understand what an operation code is'],
    parts: ['AND, OR, XOR and a full adder, already fed with A and B', 'A multiplexer, 4 to 1', 'Select switches S1 and S0'],
    start: { board: alu }, solution: { board: tuned(tuned(tuned(aluDone, 'S0', { on: true }), 'S1', { on: true }), 'A', { on: true }) },
    steps: [
      { text: 'Join the four results to the multiplexer: AND to D0, OR to D1, XOR to D2, and S of the full adder to D3.', when: (_, c) => joined(c.board, 'AND1.y', 'MX1.d0') && joined(c.board, 'OR1.y', 'MX1.d1') && joined(c.board, 'XOR1.y', 'MX1.d2') && joined(c.board, 'FA1.s', 'MX1.d3') },
      { text: 'Join the switches S0 and S1 to the select inputs of the multiplexer.', when: (_, c) => works(c.board, ['S1', 'S0', 'A', 'B', 'CI'], ['Y'], ([s1, s0, a, b, ci]) => [[a & b, a | b, a ^ b, (a + b + ci) & 1][s1 * 2 + s0]]) },
      { text: 'Choose OR with the operation code 01, and set A to 1 and B to 0.', when: (r, c) => !on(c.board, 'S1') && on(c.board, 'S0') && on(c.board, 'A') && !on(c.board, 'B') && !!r.at['Y.a'] },
      { text: 'Leave A and B alone, and change only the code, to 00. The same inputs give another result.', when: (r, c) => !on(c.board, 'S1') && !on(c.board, 'S0') && on(c.board, 'A') && !on(c.board, 'B') && !r.at['Y.a'] },
      { text: 'Choose ADD, code 11, and add 1 + 1 with a carry of 1. Y and CO must both light up.', when: (r, c) => on(c.board, 'S1') && on(c.board, 'S0') && on(c.board, 'A') && on(c.board, 'B') && on(c.board, 'CI') && !!r.at['Y.a'] && !!r.at['CO.a'] },
    ],
    explanation: [
      'All four gates always work. The multiplexer lets one result through, and the others are thrown away. That sounds wasteful, but waiting to find out which one is needed would take longer than calculating them all.',
      'The two bits S1 and S0 are an operation code. In a real processor they come from the instruction itself: some of its bits lead, almost directly, to the select inputs of the ALU. That is the moment when a program becomes hardware.',
      'This is a slice for one bit. Put 64 of them side by side, chain the carries from one to the next, and give them all the same select signals, and you have the core of a 64-bit ALU.',
    ],
    simplified: 'One bit and four operations. Real ALUs also shift, compare and set flags, and switch off parts that are not needed, to save energy.',
    challenges: [
      { text: 'Make code 10 give NOT A instead of XOR.', when: (_, c) => works(c.board, ['S1', 'S0', 'A', 'B', 'CI'], ['Y'], ([s1, s0, a, b, ci]) => [[a & b, a | b, 1 - a, (a + b + ci) & 1][s1 * 2 + s0]]) },
      { text: 'Build the 4 to 1 multiplexer from three small ones.', hint: 'Two choose with S0, and the third chooses between them with S1.', when: (_, c) => !has(c.board, 'mux4') && has(c.board, 'mux', 3) && works(c.board, ['S1', 'S0', 'A', 'B', 'CI'], ['Y'], ([s1, s0, a, b, ci]) => [[a & b, a | b, a ^ b, (a + b + ci) & 1][s1 * 2 + s0]]) },
    ],
    questions: [
      ask('q1', 'choice', 'What does the multiplexer do in an ALU?', right('It picks which of the finished results leaves the unit', 'The operations run side by side. The select bits decide which result counts.'), wrong('It switches the unused gates off', 'They keep working. Only their results are ignored.'), wrong('It adds the results together', 'It passes exactly one of them on.')),
      ask('q2', 'scenario', 'A processor should know 13 operations. How many select bits does its ALU need?', right('Four', 'Three bits can name eight, and four bits can name sixteen.'), wrong('Thirteen', 'One wire for each would work, but numbers are shorter.'), wrong('Three', 'Three bits only reach eight.')),
      ponder('q3', 'concept', 'Where do the select bits come from in a running computer?', 'From the instruction. The control unit takes the bits that name the operation, and turns them into signals for the ALU and the registers.'),
    ],
    see: [see('Run a program', '/lab/computer-architecture/run-a-program', 'An ALU at work inside a small processor.'), see('What is a CPU?', '/learn/what-is-a-cpu', 'What surrounds the ALU.')],
  }),
  experiment<'logic'>({
    id: 'four-bit-counter', sim: 'logic', palette: ['clock', 'dff', 'counter', 'digit', 'in', 'out', 'and', 'or', 'not', 'xor'],
    intro: 'Gates forget. As soon as an input changes, the old output is gone. To count, a circuit has to remember where it was. Four flip-flops, each switching the next, are all it takes, and a watch does the same with a few more.',
    background: ['A flip-flop holds one [[bit]]. It copies its input D at the moment its [[clock]] input rises from 0 to 1.', 'QN is always the opposite of Q.', 'A flip-flop whose D comes from its own QN changes its mind on every beat.'],
    objectives: ['Make a flip-flop toggle', 'Chain flip-flops into a counter', 'Read a binary count and a timing diagram'],
    parts: ['A clock', 'Four D flip-flops', 'A digit display'],
    start: { board: count }, solution: { board: countDone },
    steps: [
      { text: 'Join the clock to CLK of the first flip-flop, and its own output QN back to its input D.', hint: 'CLK is the terminal with the small triangle.', when: (_, c) => joined(c.board, 'CLK1.y', 'FF1.clk') && joined(c.board, 'FF1.qn', 'FF1.d') },
      { text: 'Join Q of the first flip-flop to D0 of the display. Press “Half a beat” several times: the digit changes between 0 and 1 on every full beat.', when: (r, c) => joined(c.board, 'FF1.q', 'DIG1.d0') && r.ticks >= 2 },
      { text: 'The second flip-flop should toggle when the first one falls back to 0. At that moment QN rises, so join QN of FF1 to CLK of FF2. Let FF2 toggle too, and show its Q on D1.', when: (_, c) => joined(c.board, 'FF1.qn', 'FF2.clk') && joined(c.board, 'FF2.qn', 'FF2.d') && joined(c.board, 'FF2.q', 'DIG1.d1') },
      { text: 'Do the same with the third and the fourth.', when: (_, c) => joined(c.board, 'FF2.qn', 'FF3.clk') && joined(c.board, 'FF3.qn', 'FF3.d') && joined(c.board, 'FF3.q', 'DIG1.d2') && joined(c.board, 'FF3.qn', 'FF4.clk') && joined(c.board, 'FF4.qn', 'FF4.d') && joined(c.board, 'FF4.q', 'DIG1.d3') },
      { text: 'Clear the memory, run the clock, and wait until the display shows A. That is ten.', when: (r) => asNumber(r.at, ['DIG1.d0', 'DIG1.d1', 'DIG1.d2', 'DIG1.d3']) === 10 },
    ],
    explanation: [
      'The first flip-flop changes on every beat, the second on every second beat, the third on every fourth. That is how binary numbers count: each digit changes half as often as the one to its right. Look at the timing diagram, and read it from the bottom row, D0, upwards: each wave is twice as long as the one below it.',
      'Every stage halves the frequency. A quartz watch uses a crystal that swings 32,768 times a second. Fifteen halvings turn that into exactly one beat per second.',
      'This kind is called a ripple counter, because the change runs from one stage to the next. In real hardware the stages switch one after another, and for a few nanoseconds the count is wrong. Counters in fast circuits let all flip-flops share one clock instead.',
    ],
    simplified: 'All stages switch at once here, so you do not see the short wrong counts of a real ripple counter.',
    challenges: [
      { text: 'Make the counter start again after 9, so that it counts like a decimal digit.', hint: 'The number 10 is 1010. An AND gate can notice it, and clear every flip-flop through R.', when: (r, c) => ['FF1', 'FF2', 'FF3', 'FF4'].filter((f) => c.board.wires.some((w) => w.includes(`${f}.r`))).length >= 2 && r.ticks >= 10 && r.trace.rows.length > 20 && (() => { const seen = r.trace.rows.map((row) => row.slice(-4).reduce((n, b) => n * 2 + Number(b), 0)); return Math.max(...seen) === 9 && seen.every((n, k) => !k || seen[k - 1] !== 9 || n === 9 || n === 0) && seen.includes(0) })() },
      { text: 'Replace the four flip-flops with the ready-made counter, and let a switch start and stop it.', when: (r, c) => has(c.board, 'counter') && !has(c.board, 'dff') && r.ticks >= 3 && Object.keys(r.state).some((id) => id.startsWith('CNT') && r.state[id] > 0) },
    ],
    questions: [
      ask('q1', 'choice', 'When does a D flip-flop look at its input?', right('Only at the moment its clock rises', 'Before and after that, D can change without any effect.'), wrong('All the time', 'That would be a plain wire. The point of a flip-flop is that it does not follow.'), wrong('Whenever D changes', 'The clock decides, and not the data.')),
      ask('q2', 'scenario', 'A clock of 8 MHz passes through three toggling flip-flops. What comes out?', right('1 MHz', 'Each stage halves it: 4, 2, 1.'), wrong('24 MHz', 'Flip-flops divide, they do not multiply.'), wrong('2.7 MHz', 'Three stages divide by eight, not by three.')),
      ponder('q3', 'concept', 'How many flip-flops does a counter need to reach at least 1,000?', 'Ten. Nine reach 511, and ten reach 1,023.'),
    ],
    see: [see('What is a microcontroller?', '/learn/what-is-a-microcontroller', 'Timers are counters like this one.')],
  }),
  experiment<'logic'>({
    id: 'memory-register', sim: 'logic', palette: ['in', 'clock', 'register', 'dff', 'mux', 'digit', 'out', 'and', 'or', 'not'],
    intro: 'A processor works on a handful of numbers that it keeps right at hand, in registers. A register is stubborn on purpose: whatever happens at its inputs, it only listens on a clock edge, and only when it is told to.',
    background: ['A [[register]] is a row of flip-flops with one shared [[clock]].', 'LD means load. While it is 0, the register keeps its number.', 'The clock edge is a moment, not a period.'],
    objectives: ['Store a number, and keep it', 'Tell apart data, clock and permission', 'See why a shared clock keeps a computer in order'],
    parts: ['Four data switches, D3 to D0', 'LD, the permission to load', 'A clock, a register and a display'],
    start: { board: store }, solution: { board: tuned(tuned(tuned(store, 'D0', { on: true }), 'D2', { on: true }), 'LD', { on: true }) },
    steps: [
      { text: 'Set the data switches to 5, which is 0101: D2 and D0 on. The display does not care.', when: (r, c) => on(c.board, 'D0') && on(c.board, 'D2') && !on(c.board, 'D1') && !on(c.board, 'D3') && !r.state.REG1 },
      { text: 'Press “Half a beat” twice. Still nothing, because LD is 0.', when: (r) => r.ticks >= 1 && !r.state.REG1 },
      { text: 'Switch LD on, and give it another beat. Now the register holds 5.', when: (r) => r.state.REG1 === 5 },
      { text: 'Switch LD off. Set the data to 9, which is 1001, and run a few beats. The register still holds 5.', when: (r, c) => !on(c.board, 'LD') && on(c.board, 'D3') && on(c.board, 'D0') && !on(c.board, 'D2') && r.state.REG1 === 5 && r.ticks >= 4 },
    ],
    explanation: [
      'Three things have to come together: the data on the inputs, the permission on LD, and a rising clock edge. If one is missing, the register keeps what it has.',
      'Inside, each bit is a flip-flop with a small multiplexer in front of it. While LD is 0, the multiplexer feeds the old value back into the flip-flop. So the register does load on every beat. It just loads its own number again.',
      'The shared clock is what keeps a computer in order. Between two edges, signals run through gates, arrive at different times, and may even be wrong for a while. Nobody looks. At the next edge everything has settled, and all registers take their new values together.',
    ],
    simplified: 'Real flip-flops need their input to be steady for a short time before and after the edge. If it changes just then, they can hesitate between 0 and 1.',
    challenges: [
      { text: 'Add a second register that takes over the number of the first. After how many beats does a new number arrive there?', when: (r, c) => has(c.board, 'register', 2) && c.board.items.filter((i) => i.kind === 'register').every((i) => (r.state[i.id] ?? 0) > 0) },
      { text: 'Build a one-bit register with a load input from a flip-flop and a multiplexer.', hint: 'The multiplexer chooses between the old Q and the new data, and its output goes to D.', when: (_, c) => c.board.items.some((f) => f.kind === 'dff' && c.board.items.some((m) => m.kind === 'mux' && joined(c.board, `${m.id}.y`, `${f.id}.d`) && joined(c.board, `${m.id}.d0`, `${f.id}.q`))) },
    ],
    questions: [
      ask('q1', 'choice', 'LD is 1, and the data changes three times between two clock edges. What is stored?', right('The value that is there at the edge', 'Whatever happened before the edge is forgotten.'), wrong('The first of the three', 'Nobody looked at it.'), wrong('All three, one after another', 'One edge stores one value.')),
      ask('q2', 'scenario', 'A program sets a register to 7, and nothing touches it for an hour. What does it hold?', right('Still 7, as long as the power is on', 'A flip-flop holds its bit without any refreshing. Without power it forgets.'), wrong('Nothing, since it must be refreshed', 'That is true of DRAM, and not of flip-flops.'), wrong('Something random', 'It is stable while it has power.')),
      ponder('q3', 'concept', 'Why does a processor have only a few registers, and not millions?', 'Registers are fast because they are few and close to the ALU. Each one takes space, wires and energy, and an instruction needs bits to name it. Large amounts of data live in slower, denser memory.'),
    ],
    see: [see('What is RAM?', '/learn/what-is-ram', 'Memory that is larger, and slower.')],
  }),
  experiment<'logic'>({
    id: 'state-machine', sim: 'logic', palette: ['clock', 'dff', 'in', 'out', ...basic.slice(2), 'mux', 'decoder'],
    intro: 'Red, red and amber, green, amber, and red again. A traffic light always knows what comes next, and yet it contains no list and no program. Two flip-flops remember where it is, and a few gates decide where it goes. Such a circuit is called a finite state machine.',
    background: ['A state is everything a machine has to remember to know what to do next.', 'Two flip-flops can tell four states apart.', 'Gates work out the next state from the present one, and other gates turn the state into outputs.'],
    objectives: ['Describe a behaviour as states', 'Work out the next state with gates', 'Turn states into outputs'],
    parts: ['A clock and two flip-flops: FF1 for the low bit, FF2 for the high bit', 'An XOR and an AND gate', 'Three lamps'],
    start: { board: traffic }, solution: { board: trafficDone },
    steps: [
      { text: 'The four states are numbered 0 to 3, so the flip-flops must count. The low bit changes on every beat: join QN of FF1 to its D.', when: (_, c) => joined(c.board, 'FF1.qn', 'FF1.d') },
      { text: 'The high bit changes when the low bit is 1. Join Q of FF1 and Q of FF2 to the XOR gate, and its output to D of FF2.', when: (_, c) => joined(c.board, 'XOR1.y', 'FF2.d') && joined(c.board, 'FF1.q', 'XOR1.a|XOR1.b') && joined(c.board, 'FF2.q', 'XOR1.a|XOR1.b') },
      { text: 'Now the lamps. Red is on in states 0 and 1, so while the high bit is 0. Amber is on in states 1 and 3, so while the low bit is 1.', hint: '“The high bit is 0” is the same as QN of FF2.', when: (_, c) => joined(c.board, 'RED.a', 'FF2.qn') && joined(c.board, 'AMBER.a', 'FF1.q') },
      { text: 'Green is on in state 2 only: the high bit is 1 AND the low bit is 0.', when: (_, c) => joined(c.board, 'GREEN.a', 'AND1.y') && joined(c.board, 'FF2.q', 'AND1.a|AND1.b') && joined(c.board, 'FF1.qn', 'AND1.a|AND1.b') },
      { text: 'Run the clock, and watch a whole round: red, red and amber, green, amber.', when: (r) => { const seen = r.trace.names.indexOf('RED.a'); const rows = r.trace.rows.map((x) => x.slice(seen, seen + 3).map(Number).join('')); return ['100', '110', '001', '010'].every((x) => rows.includes(x)) && lights(r.at) !== '' } },
    ],
    explanation: [
      { tex: 'Q_0^{next}=\\overline{Q_0}\\qquad Q_1^{next}=Q_1\\oplus Q_0', where: [['Q_0', 'the low bit, in FF1'], ['Q_1', 'the high bit, in FF2']] },
      'On every beat the machine asks two questions. Where do I go from here? The XOR gate and the wire from QN answer that. What should I show here? The other gates answer that. Memory, next state, output: every state machine has these three parts.',
      'The numbering of the states was a free choice, and a clever one. Because red belongs to the states 0 and 1, it needs no gate at all. Another numbering could easily need more.',
    ],
    simplified: 'Every state lasts one beat. A real traffic light counts beats in each state, so that green lasts longer than amber, and has an independent circuit that puts it into a safe state, often flashing, if something fails. Many countries go from red straight to green.',
    challenges: [
      { text: 'Add a switch that stops the light in the state where it is.', hint: 'A multiplexer in front of each D can choose between the next state and the present one.', when: (r, c) => has(c.board, 'in') && has(c.board, 'mux', 2) && ['FF1', 'FF2'].every((f) => c.board.items.some((m) => m.kind === 'mux' && joined(c.board, `${m.id}.y`, `${f}.d`))) && r.ticks > 0 },
      { text: 'Leave out the state with red and amber together, as in many countries: red, green, amber.', hint: 'Three states. After 2, go back to 0.', when: (r) => { const n = r.trace.names.indexOf('RED.a'), rows = r.trace.rows.map((x) => x.slice(n, n + 3).map(Number).join('')); return r.ticks >= 7 && rows.length > 12 && rows.slice(4).every((x) => ['100', '001', '010'].includes(x)) && ['100', '001', '010'].every((x) => rows.includes(x)) } },
    ],
    questions: [
      ask('q1', 'choice', 'How many states can three flip-flops tell apart?', right('Eight', 'Each flip-flop doubles the number: 2 × 2 × 2.'), wrong('Three', 'That would be one state for each flip-flop, and wastes the combinations.'), wrong('Six', 'The combinations multiply, they do not add.')),
      ask('q2', 'scenario', 'A washing machine loses power and starts again from the beginning. What was lost?', right('Its state', 'The flip-flops or memory cells that said where it was in the programme were wiped. Some machines store the state in flash memory for this reason.'), wrong('Its gates', 'The circuit is unchanged. Only what it remembered is gone.'), wrong('Its clock', 'The clock starts again with the power.')),
      ponder('q3', 'practice', 'A door lock has a keypad, and opens after 1, 2, 3 in this order. Which states does it need?', 'Four: nothing right so far, 1 was right, 1 and 2 were right, and open. A wrong key leads back to the first state. If the wrong key is a 1, it leads to the second, since a new attempt may have begun.'),
    ],
    see: [see('Make an automatic night light', '/lab/microcontroller/automation-rule', 'The same way of thinking, written as a program.')],
  }),
]
